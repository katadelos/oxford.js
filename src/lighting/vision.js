import * as T from 'three'

// The world is pre-exposed. Meter relative to the night road, in stops,
// independently of the daylight conversion. Store fractional stops in two
// bytes so a slow dark adaptation can't stall at a quantisation boundary.
export const vision=`
  uniform sampler2D pupil;
  uniform float night;
  float eyeStops(vec2 encoded){return 4.*(encoded.x+encoded.y/255.)-2.;}
  vec3 nightVision(vec3 c){
    if(night<=0.)return c;
    vec3 state=texelFetch(pupil,ivec2(0),0).rgb;
    float gain=exp2(night*eyeStops(state.xy));
    float light=dot(c,vec3(.2126,.7152,.0722));
    // Approximate the shift from cones to rods. Warm reds grow dimmer,
    // bluish detail persists. A visible flame retains its own colour.
    float rods=night*(1.-smoothstep(.001,.036,light));
    float grey=dot(c,vec3(.085,.694,.221));
    vec3 response=mix(c,grey*vec3(.88,.97,1.09),rods*.79);
    // Broad bright areas veil nearby dark detail. Local halos are drawn
    // around the lanterns separately, before the eye adapts.
    return response*gain+night*state.z*.00076;
  }
`

export function adaptation({night,flash},direct){
  let next=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  let last=next.clone(),time=0,copy
  const pupil={value:null},image={value:null},elapsed={value:0}
  const uniforms={night,flash,pupil,image,elapsed}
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
    void main(){
      vec3 sum=vec3(0.);
      for(int y=0;y<8;y++)for(int x=0;x<16;x++){
        vec2 uv=(vec2(x,y)+.5)/vec2(16.,8.);
        float light=dot(readScene(uv),vec3(.2126,.7152,.0722));
        float w=1.-dot(uv-.5,uv-.5);
        sum+=w*vec3(log2(clamp(light,.00016,1.)),1.,smoothstep(.17,.65,light));
      }
      float level=sum.x/sum.y;
      float glare=smoothstep(.002,.12,sum.z/sum.y);
      float desired=clamp(.38*(log2(.0045)-level)-1.1*glare,-1.55,1.6);
      vec3 old=elapsed<0.?vec3(.5,0.,0.):texelFetch(pupil,ivec2(0),0).rgb;
      float stops=eyeStops(old.xy);
      float rate=desired<stops?3.8:.38;
      float t=(1.-exp(-rate*max(0.,elapsed)))*(1.-clamp(flash.w,0.,1.));
      float encoded=(mix(stops,desired,t)+2.)*63.75;
      gl_FragColor=vec4(floor(encoded)/255.,fract(encoded),mix(old.z,glare,t),1.);
    }`)
  const finish=direct?pass(`
    void main(){
      vec2 uv=gl_FragCoord.xy/vec2(textureSize(image,0));
      gl_FragColor=vec4(nightVision(readScene(uv)),1.);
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
    draw(renderer,texture){
      if(night.value<=0.){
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
      elapsed.value=time?Math.min(.1,(now-time)*.001):-1
      time=now
      image.value=texture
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
