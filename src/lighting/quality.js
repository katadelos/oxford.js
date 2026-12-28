import {contactShade} from './contact.js'
import {adaptation,vision} from './vision.js'
import {visibilityBuffer,visibilityTarget} from '../core/visibilityBuffer.js'
import * as T from 'three'
import {mobile} from '../core/device.js'
import {boxDepth,streamMaterial} from '../core/visible.js'
import {recordSample,mixedRecords} from '../core/staticInstances.js'

// Distances scale independently of adaptive resolution. Brief frame drops
// shouldn't strip the windows or chimneys from the far side of a street.
const modes={
  'Performance (fast)':{pixels:mobile?480000:850000,ratio:mobile?1:1.25,floor:.67,minRatio:0,range:mobile?.36:.46,shadow:mobile?512:1024,street:74,town:0,samples:0},
  // Resizing the mobile surface pass replaces four half-float attachments
  // and a depth texture at once. Keep them stable across slow frames.
  Performance:{pixels:mobile?850000:2073600,ratio:mobile?1:1.5,floor:mobile?1:.65,minRatio:0,range:1,shadow:mobile?1024:2048,street:mobile?76:95,town:0,samples:0},
  High:{pixels:mobile?1350000:3686400,ratio:2,floor:.8,minRatio:1,range:1.6,shadow:mobile?2048:4096,street:119,town:460,samples:6},
  Ultra:{pixels:mobile?2073600:8294400,ratio:2.5,floor:1,minRatio:1.25,range:2.25,shadow:mobile?2048:4096,street:96,town:660,samples:10}
}

export function graphics(renderer,air,resize,surfaces,gpu){
  const select=document.getElementById('quality')
  for(const name in modes)select.add(new Option(name))
  select.value=mobile?'Performance':'High'
  // Keep one complete prior view for the river, shopfronts and puddles
  // even without temporal antialiasing. The meter also reads this pair
  // before exposure, so no copy or readback from the canvas is needed.
  const frames=gpu?.city?null:[0,1].map(()=>new T.WebGLRenderTarget(1,1,{
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1)
  }))
  const direct=surfaces||!frames?null:forwardPrograms(renderer,frames[0],false)
  let mode,finish,eye
  const position=new T.Vector3(),orientation=new T.Quaternion()
  let lastFrame=0,lastNear,lastWeather,lastDay
  function reset(){
    gpu?.city?.reset()
    finish?.reset()
    if(frames&&!finish)clearReflection(air.uniforms)
    lastFrame=0
  }
  function choose(){
    mode=modes[select.value]
    air.quality(mode)
    finish?.dispose()
    eye?.dispose()
    eye=gpu?.city?null:adaptation(air.uniforms,!mode.samples)
    if(mode.samples){
      surfaces?.release()
      frames?.forEach(target=>target.dispose())
    }
    finish=mode.samples&&!gpu?.city?temporal(renderer,mode.samples,air.uniforms,gpu,eye):null
    reset()
  }
  choose()
  renderer.domElement.addEventListener('webglcontextrestored',reset)
  select.onchange=()=>{
    // Both Performance settings share the same shader layouts.
    const temporalPass=!!finish
    choose()
    resize(temporalPass||!!finish)
  }
  return {
    reset,
    get range(){return mode.range},
    *prepare(scene,camera,meshes){
      if(gpu?.city)return
      eye.prepare(renderer)
      const pass=finish??direct
      if(!pass&&!meshes)return surfaces.preparePerformance(camera)
      // District jobs can span a context restore. Three replaces the
      // program list then, invalidating every outstanding link query.
      const programs=renderer.info.programs
      const work=pass?pass.prepare(scene,camera,meshes):surfaces.prepareDistrict(camera,meshes)
      for(const step of work){
        yield step
        if(programs!==renderer.info.programs)return
      }
    },
    resolution(width,height){
      const {pixels,ratio,floor,minRatio}=mode
      const max=Math.min(Math.max(minRatio,devicePixelRatio),ratio,Math.sqrt(pixels/(width*height)))
      // Keep smaller windows crisp. On large displays allow the buffer
      // to back off under load while retaining at least 1.2 MP on High.
      const minimum=Math.min(minRatio,Math.sqrt(1200000/(width*height)))
      return [Math.min(max,Math.max(minimum,max*floor)),max]
    },
    render(scene,camera,desktop){
      if((mode.samples||frames)&&air.sun.castShadow){
        const now=performance.now(),u=air.uniforms
        const weather=u.snow.value-u.wetness.value
        // Cuts, disjoint depth ranges and resuming a suspended tab break
        // correspondence. Continuous walking, turning and solar motion do not.
        if(now-lastFrame>400||lastNear!==camera.near||position.distanceToSquared(camera.position)>64||
           Math.abs(orientation.dot(camera.quaternion))<.95||Math.abs(weather-lastWeather)>.2||
           lastDay!==u.daypart.value&&!u.cycling.value)reset()
        position.copy(camera.position)
        orientation.copy(camera.quaternion)
        lastNear=camera.near;lastWeather=weather;lastDay=u.daypart.value;lastFrame=now
      }else if(lastFrame)reset()
      if(gpu?.city&&air.sun.castShadow){
        return gpu.city.draw(scene,camera,desktop,gpu.city.size,air,mode.samples)
      }
      if(gpu&&(!finish||!air.sun.castShadow))gpu.prepare(renderer,false)
      if(!air.sun.castShadow){
        finish?.reset()
        renderer.render(scene,camera)
      }else if(finish)finish.draw(scene,camera,surfaces?.forward??desktop)
      else{
        const {width,height}=renderer.domElement
        const target=frames[0]
        if(width!==target.width||height!==target.height){
          clearReflection(air.uniforms)
          for(const frame of frames)frame.setSize(width,height)
        }
        renderer.setRenderTarget(target)
        if(surfaces)surfaces.render(camera)
        else if(desktop)desktop.render(camera,renderer)
        else renderer.render(scene,camera)
        eye.draw(renderer,target.texture,target.depthTexture)
        reflectionView(air.uniforms,camera,0)
        air.uniforms.riverDepth.value=target.depthTexture
        air.uniforms.riverScene.value=target.texture
        frames.reverse()
      }
      if(gpu&&(!finish||!air.sun.castShadow))gpu.present(renderer.domElement)
    }
  }
}

function clearReflection({riverLens,riverScene,riverDepth}){
  riverLens.value.set(0,0,0)
  riverScene.value=riverDepth.value=null
}

// The projection includes any subpixel offset used to draw depth.
// Keep the eye separate for ripples far from the world origin.
function reflectionView({riverClip,riverEye,riverLens},camera,occlusion){
  const m=camera.projectionMatrix.elements
  riverClip.value.copy(camera.matrixWorldInverse).setPosition(0,0,0).premultiply(camera.projectionMatrix)
  riverEye.value.copy(camera.position)
  riverLens.value.set(m[10],m[14],occlusion)
}

// Compile against the actual output colour space and shadow count.
function forwardPrograms(renderer,colour,primeDepth=true){
  let seen=new WeakMap(),owner=renderer.info.programs
  let disposed=false
  return {
    *prepare(scene,camera,meshes,programs=[]){
      if(owner!==renderer.info.programs){
        owner=renderer.info.programs
        seen=new WeakMap()
      }
      // Include hidden vehicles and one example per material and layout.
      const pending=[],depth=[]
      function sample(mesh,material,list=pending){
        const bit=1<<((mesh.isInstancedMesh?2:0)+(mesh.instanceColor?1:0))
        const flags=seen.get(material)??0
        if(flags&bit)return
        seen.set(material,flags|bit)
        const proxy=Object.create(mesh)
        proxy.children=[]
        proxy.material=material
        list.push(proxy)
      }
      function visit(mesh){
        if(!mesh.isMesh&&!mesh.isSprite&&!mesh.isPoints&&!mesh.isLine)return
        sample(mesh,mesh.material)
        const stream=mesh.userData.levels&&streamMaterial(mesh)
        if(stream)sample(mesh,stream)
        const page=recordSample(mesh)
        if(page){
          sample(page,page.material)
          if(!mobile&&mesh.material.defines.BOND===undefined)for(let kind=0;kind<mixedRecords;kind++){
            const variant=recordSample(mesh,kind)
            sample(variant,variant.material)
            const prime=primeDepth&&boxDepth(variant.material)
            if(prime)sample(variant,prime,depth)
          }
        }
        if(primeDepth&&!mobile&&mesh.isInstancedMesh){
          const stream=page??mesh,material=boxDepth(stream.material)
          if(material)sample(stream,material,depth)
        }
      }
      if(meshes){
        for(let i=0;i<meshes.length;i++){
          visit(meshes[i])
          if(i%256===255)yield
        }
      }else scene.traverse(visit)
      if(!pending.length&&!depth.length&&!programs.length)return
      // Only the lights and fog are needed from the target scene. Avoid
      // traversing the whole city for each new packet.
      const lights=new T.Scene(),samples=new T.Scene()
      if(depth.length){
        samples.children=depth
        const start=renderer.info.programs.length
        renderer.setRenderTarget(colour)
        renderer.compile(samples,camera,lights)
        renderer.setRenderTarget(null)
        programs.push(...renderer.info.programs.slice(start))
        yield
      }
      lights.fog=scene.fog
      lights.children=scene.children.filter(o=>o.isLight)
      for(let i=0;i<pending.length;i+=24){
        if(disposed)return
        samples.children=pending.slice(i,i+24)
        const start=renderer.info.programs.length
        renderer.setRenderTarget(colour)
        renderer.compile(samples,camera,lights)
        renderer.setRenderTarget(null)
        programs.push(...renderer.info.programs.slice(start))
        yield
      }
      for(const program of programs){
        // A jump can retire the last material while its shader is linking.
        // Three clears the handle, but isReady still closes over the old one.
        while(!disposed&&program.program&&!program.isReady())yield true
        if(disposed)return
        if(!program.program)continue
        program.getUniforms()
        yield
      }
    },
    dispose(){disposed=true}
  }
}

// Sample a different point within each pixel each frame. The history
// holds linear-light colour (sRGB storage) and contact shade in alpha.
// Neither the scene nor its depth buffer needs multisample storage.
export const pixelOffsets=[[-3,1],[1,-3],[3,3],[-1,-1],[3,-1],[-1,3],[-3,-3],[1,1]]
function temporal(renderer,samples,air,gpu,eye){
  const {horizon,haze,dusk,cloud,snow,wetness,night,riverDepth,riverScene}=air
  // Fresh colour is only ever read at pixel centres. Only reprojected
  // history needs bilinear filtering between adjacent samples.
  const colour=new T.WebGLRenderTarget(1,1,{
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1),
    minFilter:T.NearestFilter,magFilter:T.NearestFilter
  })
  const visibility=visibilityBuffer?visibilityTarget(colour):null
  // The river reads last frame's resolved colour and its matching depth.
  // Rotate just the depth attachment, leaving the raw colour target in place.
  let previousDepth=new T.DepthTexture(1,1)
  let current=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,depthBuffer:false})
  let previous=current.clone()
  const lastView=new T.Matrix4()
  let frame=0,lastCloud,lastDusk
  const uniforms={
    horizon,haze,dusk,cloud,snow,wetness,night,pupil:eye?.pupil,image:{value:colour.texture},depth:{value:colour.depthTexture},
    history:{value:null},resolved:{value:null},reproject:{value:new T.Matrix4()},phase:{value:0},weight:{value:0},
    pixel:{value:new T.Vector2()},lens:{value:new T.Vector4()},
    priorDepth:{value:null},priorOffset:{value:new T.Vector2()}
  }
  const vertexShader=`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `
  const common=`
    varying vec2 coord;
    uniform sampler2D depth;
    uniform vec2 pixel;
    uniform vec4 lens;
    float distanceAt(vec2 uv){
      return lens.w/(2.*texture2D(depth,uv).r-1.+lens.z);
    }
    vec3 point(vec2 uv){
      return vec3((2.*uv-1.)*lens.xy,-1.)*distanceAt(uv);
    }
  `
  function pass(fragment){
    return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:common+fragment,depthTest:false,depthWrite:false})
  }
  const accumulate=pass(`
    uniform sampler2D image,history,priorDepth;
    uniform vec2 priorOffset;
    uniform mat4 reproject;
    uniform float phase,weight,snow,wetness;
    float metresPerPixel(vec3 p){return -2.*lens.y*pixel.y*p.z;}
    ${contactShade(samples)}
    void main(){
      vec3 p=point(coord);
      vec4 fresh=contactLight(p,texture2D(image,coord).rgb);
      gl_FragColor=fresh;
      vec4 clip=reproject*vec4(p,1.);
      if(weight==0.||clip.w<=0.||any(greaterThan(abs(clip.xy),clip.ww)))return;
      vec2 uv=.5+.5*clip.xy/clip.w;
      vec4 old=texture2D(history,uv);
      // The resolved colour lives at pixel centres. Previous depth,
      // like the river's reflection, lives on the shifted raster.
      float z=.5+.5*clip.z/clip.w;
      float previous=texture2D(priorDepth,uv+priorOffset*pixel).r;
      float tolerance=max(2.e-7,.012*(1.-z));
      float mismatch=smoothstep(tolerance,tolerance*4.,abs(previous-z));
      // Reject stale detail where moving objects or the camera expose
      // new surfaces. Only colours still present locally can survive.
      vec3 a=textureOffset(image,coord,ivec2(1,0)).rgb;
      vec3 b=textureOffset(image,coord,ivec2(-1,0)).rgb;
      vec3 c=textureOffset(image,coord,ivec2(0,1)).rgb;
      vec3 d=textureOffset(image,coord,ivec2(0,-1)).rgb;
      vec3 lo=min(fresh.rgb,min(min(a,b),min(c,d)));
      vec3 hi=max(fresh.rgb,max(max(a,b),max(c,d)));
      // Clip along the colour vector. Independent RGB clamps leave
      // false colours when glazing moves across a bright stone reveal.
      vec3 centre=.5*(lo+hi),extent=.5*(hi-lo)+.001;
      vec3 delta=old.rgb-centre;
      vec3 outside=abs(delta)/extent;
      float excess=max(outside.r,max(outside.g,outside.b));
      old=vec4(centre+delta/max(1.,excess),clamp(old.a,fresh.a-.25,fresh.a+.25));
      float motion=length((uv-coord)/pixel);
      float keep=weight*(1.-.28*smoothstep(.25,4.,motion)-.22*smoothstep(4.,42.,motion));
      float pivot=length(reproject[3].xyw);
      float edge=smoothstep(.02,.10,length(hi-lo));
      float coverage=edge*(1.-smoothstep(.0001,.008,pivot));
      keep*=1.-mismatch*(1.-.75*coverage);
      // A stale sample on a newly revealed surface can be in range
      // for one channel. Discard its weight before reusing contact shade.
      float reject=smoothstep(1.2,3.,excess);
      keep*=1.-reject*smoothstep(.02,.15,length(delta));
      // Fast bright streaks and flakes change independently of depth.
      float flash=max(0.,fresh.g-max(max(a.g,b.g),max(c.g,d.g)));
      keep*=1.-.85*max(snow,wetness)*smoothstep(.035,.18,flash);
      gl_FragColor=mix(fresh,old,keep);
    }
  `)
  const composite=pass(`
    ${vision}
    uniform sampler2D resolved;
    uniform float cloud;
    void main(){
      ivec2 centre=ivec2(gl_FragCoord.xy);
      vec4 sampleHere=texelFetch(resolved,centre,0);
      vec3 c=sampleHere.rgb;
      float z=distanceAt(coord);
      if(z<420.){
        // Keep the contact edge sharp where a thin shelf meets the wall.
        float sum=2.*sampleHere.a,weight=2.;
        float scale=1./(.008+4.*pixel.y*lens.y*z);
        ivec2 edge=textureSize(resolved,0)-1;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          if(i==0&&j==0)continue;
          ivec2 tap=clamp(centre+ivec2(i,j),ivec2(0),edge);
          float d=lens.w/(2.*texelFetch(depth,tap,0).r-1.+lens.z);
          float dz=(d-z)*scale;
          float w=1./(1.+dz*dz);
          sum+=texelFetch(resolved,tap,0).a*w;
          weight+=w;
        }
        c*=1.-sum/weight;
      }
      // Average the jittered cloud samples only within the sky.
      if(z>20000. && cloud>.2 && cloud<.55){
        vec3 sum=c;
        float weight=1.;
        for(int j=-1;j<=1;j+=2)for(int i=-1;i<=1;i+=2){
          vec2 uv=coord+vec2(i,j)*pixel;
          if(distanceAt(uv)>20000.){
            sum+=texture2D(resolved,uv).rgb;
            weight+=1.;
          }
        }
        c=sum/weight;
      }
      gl_FragColor=vec4(eyeResponse(c),1.);
      #include <colorspace_fragment>
    }
  `)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),accumulate)
  quad.frustumCulled=false
  const screen=new T.OrthographicCamera()
  const forward=forwardPrograms(renderer,colour)
  let warmed=false
  return {
    *prepare(scene,camera,meshes){
      const programs=[]
      // Neither full-screen pass belongs to the city scene. Start both
      // links before mobile Safari draws the first street.
      if(!warmed&&!gpu){
        warmed=true
        const start=renderer.info.programs.length
        quad.material=accumulate
        renderer.setRenderTarget(current)
        renderer.compile(quad,screen)
        quad.material=composite
        renderer.setRenderTarget(null)
        renderer.compile(quad,screen)
        programs.push(...renderer.info.programs.slice(start))
      }
      yield* forward.prepare(scene,camera,meshes,programs)
    },
    reset(){
      frame=0
      clearReflection(air)
    },
    draw(scene,camera,forward){
      const {width,height}=gpu?gpu.prepare(renderer,true):renderer.domElement
      const resized=colour.width!==width||colour.height!==height
      if(resized)previousDepth.dispose()
      if(resized||Math.abs(cloud.value-lastCloud)>.08||Math.abs(dusk.value-lastDusk)>.08)this.reset()
      lastCloud=cloud.value
      lastDusk=dusk.value
      visibility?.setSize(width,height)
      colour.setSize(width,height)
      if(!gpu){
        previous.setSize(width,height)
        current.setSize(width,height)
      }
      uniforms.pixel.value.set(1/width,1/height)
      const m=camera.projectionMatrix.elements
      uniforms.lens.value.set(1/m[0],1/m[5],m[10],m[14])
      // Jitter only the colour pass. Reprojection and controls use the
      // original pixel centres, even when changing the field of view.
      const [x,y]=pixelOffsets[frame%pixelOffsets.length],left=m[8],top=m[9]
      const [px,py]=pixelOffsets[(frame+pixelOffsets.length-1)%pixelOffsets.length]
      uniforms.priorOffset.value.set((x-px)/8,(y-py)/8)
      m[8]=x/(4*width)
      m[9]=y/(4*height)
      renderer.setRenderTarget(colour)
      try{
        if(forward)forward.render(camera,renderer,true,visibility)
        else renderer.render(scene,camera)
        if(!gpu)reflectionView(air,camera,1)
      }finally{
        m[8]=left
        m[9]=top
      }
      uniforms.reproject.value.multiplyMatrices(lastView,camera.matrixWorld)
      lastView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      uniforms.phase.value=frame*.618034%1
      uniforms.weight.value=Math.min(.84,frame/(frame+1))
      if(gpu){
        gpu.resolve(renderer,colour,uniforms,samples)
        frame++
        return
      }
      uniforms.history.value=previous.texture
      uniforms.priorDepth.value=frame?previousDepth:colour.depthTexture
      quad.material=accumulate
      renderer.setRenderTarget(current)
      renderer.render(quad,screen)
      uniforms.resolved.value=current.texture
      eye.draw(renderer,current.texture,colour.depthTexture)
      quad.material=composite
      renderer.setRenderTarget(null)
      renderer.render(quad,screen)
      ;[previous,current]=[current,previous]
      ;[previousDepth,colour.depthTexture]=[colour.depthTexture,previousDepth]
      if(visibility)visibility.depthTexture=colour.depthTexture
      uniforms.depth.value=colour.depthTexture
      riverDepth.value=previousDepth
      riverScene.value=previous.texture
      frame++
    },
    dispose(){
      this.reset()
      forward.dispose()
      visibility?.dispose()
      colour.dispose()
      previousDepth.dispose()
      previous.dispose()
      current.dispose()
      quad.geometry.dispose()
      accumulate.dispose()
      composite.dispose()
    }
  }
}
