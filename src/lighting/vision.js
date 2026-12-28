import * as T from 'three'

// Same shoulder as the native HDR resolve. WebGL writes an eight-bit
// target, so compress bright values before storage and sRGB conversion.
export const filmShader=`
  vec3 film(vec3 colour){
    vec3 rgb=max(vec3(0.),colour);
    float peak=max(rgb.r,max(rgb.g,rgb.b));
    if(peak<=.5)return rgb;
    float mapped=1.-.25/peak;
    float chroma=1./(1.+.14*(peak-mapped));
    return mix(vec3(mapped),rgb*(mapped/peak),chroma);
  }
`

// The history holds the compressed scene. Undo the shoulder on the peak
// only, so exposure can change without clipping or tinting bright stone.
export const vision=`
  uniform sampler2D pupil;
  uniform float night;
  float eyeStops(vec2 encoded){return 4.*(encoded.x+encoded.y/255.)-2.;}
  float scenePeak(float peak){return peak>.5?.25/max(.001,1.-peak):peak;}
  vec3 eyeResponse(vec3 c){
    vec3 state=texelFetch(pupil,ivec2(0),0).rgb;
    float gain=exp2(eyeStops(state.xy));
    if(night>0.){
      // Warm reds grow dimmer, bluish detail persists. A visible flame
      // retains its own colour.
      float light=dot(c,vec3(.2126,.7152,.0722));
      float rods=night*(1.-smoothstep(.001,.036,light));
      float grey=dot(c,vec3(.085,.694,.221));
      c=mix(c,grey*vec3(.88,.97,1.09),rods*.79);
    }
    float peak=max(c.r,max(c.g,c.b));
    if(max(peak,peak*gain)>.5){
      float exposed=scenePeak(peak)*gain;
      gain=(exposed>.5?1.-.25/exposed:exposed)/peak;
    }
    return c*gain+night*state.z*.00076;
  }
`

export function adaptation({night,flash,daypart,cycling},direct){
  let next=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  let last=next.clone(),time=0,copy,lastDay
  const pupil={value:null},image={value:null},elapsed={value:0}
  const depth={value:null},uniforms={night,flash,pupil,image,depth,elapsed}
  const vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'
  function pass(shader){
    return new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,
      fragmentShader:vision+`
        uniform sampler2D image;
        vec3 readScene(vec2 uv){
          vec4 s=texture2D(image,uv);
          return ${direct?'sRGBTransferEOTF(s)':'s'}.rgb;
        }
      `+shader})
  }
  // Only one fragment runs this loop. The eye stays on the GPU even
  // when the drawing buffer changes size. Exclude short lightning pulses.
  const meter=pass(`
    uniform float elapsed;
    uniform vec4 flash;
    uniform sampler2D depth;
    void main(){
      vec3 sum=vec3(0.);
      vec3 limits=mix(vec3(.008,.56,1.3),vec3(.00016,.17,.65),night);
      for(int y=0;y<8;y++)for(int x=0;x<16;x++){
        vec2 uv=(vec2(x,y)+.5)/vec2(16.,8.);
        vec3 scene=readScene(uv);
        float peak=max(scene.r,max(scene.g,scene.b));
        float light=dot(scene,vec3(.2126,.7152,.0722));
        if(peak>.5)light*=scenePeak(peak)/peak;
        float w=1.-dot(uv-.5,uv-.5);
        ${direct?'':'if(texture2D(depth,uv).r==1.)w*=.18;'}
        sum+=w*vec3(log2(clamp(light,limits.x,1.8)),1.,smoothstep(limits.y,limits.z,light));
      }
      float level=sum.x/sum.y;
      float bright=sum.z/sum.y;
      float day=${direct?'0.':'clamp((log2(.18)-level)*.28-.30*smoothstep(.03,.34,bright),-.47,.9)'};
      float glare=smoothstep(.002,.12,bright);
      float dark=clamp(.38*(log2(.0045)-level)-1.1*glare,-1.55,1.6);
      float desired=mix(day,dark,night);
      vec3 old=elapsed<0.?vec3(.5,0.,0.):texelFetch(pupil,ivec2(0),0).rgb;
      float stops=eyeStops(old.xy);
      float rate=desired<stops?3.8:mix(1.55,.38,night);
      float t=elapsed<0.?1.:(1.-exp(-rate*elapsed))*(1.-clamp(flash.w,0.,1.));
      // Two bytes let slow dark adaptation cross each stop smoothly.
      float encoded=(mix(stops,desired,t)+2.)*63.75;
      gl_FragColor=vec4(floor(encoded)/255.,fract(encoded),mix(old.z,glare,t),1.);
    }`)
  const finish=direct?pass(`
    void main(){
      vec2 uv=gl_FragCoord.xy/vec2(textureSize(image,0));
      gl_FragColor=vec4(eyeResponse(readScene(uv)),1.);
      #include <colorspace_fragment>
    }`):null
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),meter)
  const screen=new T.OrthographicCamera()
  quad.frustumCulled=false
  let warmed=false
  return {
    pupil,
    prepare(renderer){
      if(warmed)return
      warmed=true
      quad.material=meter
      renderer.setRenderTarget(next)
      renderer.compile(quad,screen)
      renderer.setRenderTarget(null)
      if(finish){
        quad.material=finish
        renderer.compile(quad,screen)
      }
    },
    draw(renderer,texture,sceneDepth){
      if(direct&&night.value<=0.){
        time=0
        return
      }
      if(direct){
        // Performance draws straight into the sRGB canvas. Capture only
        // at night; retaining that path avoids new city shader variants.
        const {width,height}=renderer.domElement
        if(copy?.image.width!==width||copy?.image.height!==height){
          copy?.dispose()
          copy=new T.FramebufferTexture(width,height)
        }
        renderer.copyFramebufferToTexture(copy)
        texture=copy
      }
      const now=performance.now()
      if(lastDay!==daypart.value&&!cycling.value)time=0
      lastDay=daypart.value
      elapsed.value=time?Math.min(.1,(now-time)*.001):-1
      time=now
      image.value=texture
      depth.value=sceneDepth
      pupil.value=last.texture
      quad.material=meter
      renderer.setRenderTarget(next)
      renderer.render(quad,screen)
      pupil.value=next.texture
      ;[last,next]=[next,last]
      if(direct){
        quad.material=finish
        renderer.setRenderTarget(null)
        renderer.render(quad,screen)
      }
    },
    dispose(){
      next.dispose()
      last.dispose()
      copy?.dispose()
      quad.geometry.dispose()
      meter.dispose()
      finish?.dispose()
    }
  }
}
