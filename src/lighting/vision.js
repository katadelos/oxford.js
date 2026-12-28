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
    float stops=eyeStops(state.xy);
    float gain=exp2(stops);
    // Under a roof the bright opening and the display both remain in
    // view. Extend the toe as the pupil opens, leaving highlights alone.
    float local=dot(c,vec3(.2126,.7152,.0722))*gain;
    gain*=1.+.77*(1.-night)*smoothstep(.13,1.12,stops)*(.072/(.072+local));
    float peak=max(c.r,max(c.g,c.b));
    if(max(peak,peak*gain)>.5){
      float exposed=scenePeak(peak)*gain;
      gain=(exposed>.5?1.-.25/exposed:exposed)/peak;
    }
    c*=gain;
    if(night<=0.)return c;
    // A saturating rod response adds contrast below the cone range.
    // Evaluate after adaptation. No signal stays black, even beside a
    // bright window. Preserve the gas mantle's own colour above it.
    float light=dot(c,vec3(.2126,.7152,.0722));
    float grey=dot(c,vec3(.085,.694,.221));
    vec3 blueGrey=grey*vec3(.84,.98,1.18);
    float rods=night*(1.-smoothstep(.001,.045,light));
    return mix(c,blueGrey,.74*rods)+blueGrey*(night*.030/((.0027+grey)*(1.+5.*light)));
  }
`

export function adaptation({night,flash,daypart,cycling},direct){
  let next=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  let last=next.clone(),time=0,lastDay
  const pupil={value:null},image={value:null},elapsed={value:0}
  const depth={value:null},uniforms={night,flash,pupil,image,depth,elapsed}
  const vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'
  function pass(shader){
    return new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,
      fragmentShader:vision+`
        uniform sampler2D image;
        vec3 readScene(vec2 uv){
          return texture2D(image,uv).rgb;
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
        if(texture2D(depth,uv).r==1.)w*=.18;
        sum+=w*vec3(log2(clamp(light,limits.x,1.8)),1.,smoothstep(limits.y,limits.z,light));
      }
      float level=sum.x/sum.y;
      float bright=sum.z/sum.y;
      // Let the eye open in a sustained low field, but hold exposure
      // when a significant part of the frame is the sunlit street.
      float shade=(1.-smoothstep(-5.6,-3.4,level))*(1.-smoothstep(.015,.11,bright));
      float day=clamp((log2(.18)-level)*.28-.30*smoothstep(.03,.34,bright),-.47,.9)+.64*shade;
      float glare=smoothstep(.002,.12,bright);
      float dark=clamp(.36*(log2(.0055)-level)-.60*glare,-1.5,1.8);
      float desired=mix(day,dark,night);
      vec3 old=elapsed<0.?vec3(.5,0.,0.):texelFetch(pupil,ivec2(0),0).rgb;
      float stops=eyeStops(old.xy);
      float rate=desired<stops?3.8:mix(1.55,.38,night);
      float t=elapsed<0.?1.:(1.-exp(-rate*elapsed))*(1.-clamp(flash.w,0.,1.));
      // Two bytes let slow dark adaptation cross each stop smoothly.
      float encoded=(mix(stops,desired,t)+2.)*63.75;
      gl_FragColor=vec4(floor(encoded)/255.,fract(encoded),0.,1.);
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
      quad.geometry.dispose()
      meter.dispose()
      finish?.dispose()
    }
  }
}
