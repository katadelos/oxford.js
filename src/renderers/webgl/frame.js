import {contactShade} from '../../lighting/contact.js'
import {adaptation,vision,edgeFilter,roadBlur} from '../../lighting/vision.js'
import {visibilityBuffer,visibilityTarget} from '../../core/visibilityBuffer.js'
import * as T from 'three'
import {profile} from '../../engine/profile.js'
import {pixelOffsets} from '../sampling.js'
import {boxDepth,streamMaterial} from '../../core/visible.js'
import {recordSample,mixedRecords} from '../../core/staticInstances.js'

export function framePasses(renderer,air,surfaces){
  // Keep one complete prior view for the river, shopfronts and puddles
  // even without temporal antialiasing. The meter also reads this pair
  // before exposure, so no copy or readback from the canvas is needed.
  const frames=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1)
  }))
  const direct=profile.compact?null:forwardPrograms(renderer,frames[0],false)
  let finish,eye
  return {
    // Performance still reflects the previous frame in the river.
    keepHistory:true,
    quality({samples}){
      finish?.dispose()
      eye?.dispose()
      eye=adaptation(air.uniforms,!samples)
      if(samples){
        surfaces?.release()
        for(const target of frames)target.dispose()
      }
      finish=samples?temporal(renderer,samples,air.uniforms,eye):null
    },
    reset(){
      if(finish)finish.reset()
      else clearReflection(air.uniforms)
    },
    *prepare(scene,camera,meshes){
      eye.prepare(renderer)
      // WebKit retains the linked variants for every hidden street and
      // vehicle. On compact devices compile only what reaches a draw.
      if(profile.compact)return
      const pass=finish??direct
      // District jobs can span a context restore. Three replaces the
      // program list then, invalidating every outstanding link query.
      const programs=renderer.info.programs
      const work=pass.prepare(scene,camera,meshes)
      for(const step of work){
        yield step
        if(programs!==renderer.info.programs)return
      }
    },
    draw(scene,camera,forward,mode,shutter){
      const m=camera.projectionMatrix.elements
      eye.shutter.value.copy(shutter)
      eye.depthLens.value.set(m[10],m[14])
      if(finish)finish.draw(scene,camera,surfaces?.forward??forward)
      else{
        const {width,height}=renderer.domElement
        const target=frames[0]
        if(width!==target.width||height!==target.height){
          clearReflection(air.uniforms)
          for(const frame of frames)frame.setSize(width,height)
        }
        renderer.setRenderTarget(target)
        if(surfaces)surfaces.render(camera)
        else if(forward)forward.render(camera,renderer)
        else renderer.render(scene,camera)
        eye.draw(renderer,target.texture,target.depthTexture)
        reflectionView(air.uniforms,camera,0)
        air.uniforms.riverDepth.value=target.depthTexture
        air.uniforms.riverScene.value=target.texture
        frames.reverse()
      }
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
          if(!profile.compact&&mesh.material.defines.BOND===undefined)for(let kind=0;kind<mixedRecords;kind++){
            const variant=recordSample(mesh,kind)
            sample(variant,variant.material)
            const prime=primeDepth&&boxDepth(variant.material)
            if(prime)sample(variant,prime,depth)
          }
        }
        if(primeDepth&&!profile.compact&&mesh.isInstancedMesh){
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
function temporal(renderer,samples,air,eye){
  const {horizon,haze,dusk,cloud,snow,wetness,darkAdaptation,riverDepth,riverScene}=air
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
    horizon,haze,dusk,cloud,snow,wetness,night:darkAdaptation,pupil:eye.pupil,image:{value:colour.texture},depth:{value:colour.depthTexture},
    history:{value:null},resolved:{value:null},reproject:{value:new T.Matrix4()},phase:{value:0},weight:{value:0},
    pixel:{value:new T.Vector2()},lens:{value:new T.Vector4()},shutter:eye.shutter,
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
    ${edgeFilter}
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
      // Parallax in pixels between the current surface and the old
      // depth sample. A foreground crossing must reject the old colour,
      // but a window bar and its reveal can travel together for many steps.
      vec4 translation=reproject[3];
      float shift=length((translation.xy-clip.xy/clip.w*translation.w)/pixel);
      float separation=shift*max(abs(previous-z),.04*(1.-z))/abs(lens.w);
      float span=dot(hi-lo,vec3(.2126,.7152,.0722));
      float coverage=smoothstep(.02,.10,span)*(1.-smoothstep(.15,1.,separation));
      vec3 filtered=filterEdge(fresh.rgb,a,b,c,d,span);
      fresh.rgb=mix(filtered,fresh.rgb,max(coverage,.75*weight*(1.-mismatch)));
      float moving=1.-.28*smoothstep(.25,4.,motion)-.22*smoothstep(4.,42.,motion);
      float keep=weight*mix(moving,.94,coverage);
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
    ${roadBlur}
    uniform sampler2D resolved;
    uniform float cloud;
    void main(){
      ivec2 centre=ivec2(gl_FragCoord.xy);
      vec4 sampleHere=texelFetch(resolved,centre,0);
      vec3 c=roadBlur(resolved,depth,coord,sampleHere.rgb,lens.zw);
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
      if(!warmed){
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
      const {width,height}=renderer.domElement
      const resized=colour.width!==width||colour.height!==height
      if(resized)previousDepth.dispose()
      if(resized||Math.abs(cloud.value-lastCloud)>.08||Math.abs(dusk.value-lastDusk)>.08)this.reset()
      lastCloud=cloud.value
      lastDusk=dusk.value
      visibility?.setSize(width,height)
      colour.setSize(width,height)
      previous.setSize(width,height)
      current.setSize(width,height)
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
        reflectionView(air,camera,1)
      }finally{
        m[8]=left
        m[9]=top
      }
      uniforms.reproject.value.multiplyMatrices(lastView,camera.matrixWorld)
      lastView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      uniforms.phase.value=frame*.618034%1
      uniforms.weight.value=Math.min(.84,frame/(frame+1))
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
