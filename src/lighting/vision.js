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
  float eyeStops(vec2 encoded){return 8.*(encoded.x+encoded.y/255.)-4.;}
  float scenePeak(float peak){return peak>.5?.25/max(.001,1.-peak):peak;}
  vec3 eyeResponse(vec3 c){
    vec3 state=texelFetch(pupil,ivec2(0),0).rgb;
    float stops=eyeStops(state.xy);
    float gain=exp2(stops);
    // Under a roof the bright opening and the display both remain in
    // view. Extend the toe as the pupil opens, leaving highlights alone.
    float local=dot(c,vec3(.2126,.7152,.0722))*gain;
    gain*=1.+.77*smoothstep(.13,1.12,stops)*(.072/(.072+local));
    float peak=max(c.r,max(c.g,c.b));
    if(max(peak,peak*gain)>.5){
      float exposed=scenePeak(peak)*gain;
      gain=(exposed>.5?1.-.25/exposed:exposed)/peak;
    }
    c*=gain;
    if(night<=0.)return c;
    // Lose colour discrimination in dim light without raising luminance.
    float light=dot(c,vec3(.2126,.7152,.0722));
    return mix(c,vec3(light),.34*night*(1.-smoothstep(0.,.025,light)));
  }
`

// Match filterEdge in the WebGPU viewer. Opposite neighbours must
// agree before we share coverage across a thin, axis-aligned bar.
export const edgeFilter=`
  vec3 filterEdge(vec3 fresh,vec3 a,vec3 b,vec3 c,vec3 d,float span){
    const vec3 luma=vec3(.2126,.7152,.0722);
    float edge=smoothstep(.02,.10,span);
    vec2 slope=abs(vec2(dot(a-b,luma),dot(c-d,luma)));
    float diagonal=min(slope.x,slope.y)/max(max(slope.x,slope.y),.0001);
    vec3 along=slope.x>slope.y?a+b:c+d;
    vec2 pair=abs(vec2(dot(.5*(a+b)-fresh,luma),dot(.5*(c+d)-fresh,luma)));
    vec2 isolation=pair-.5*slope;
    float thin=smoothstep(.18,.85,max(isolation.x,isolation.y)/max(span,.0001));
    vec3 across=isolation.y>isolation.x?c+d:a+b;
    vec3 line=mix(fresh,.5*along,.48*edge*diagonal);
    return mix(line,.5*across,.34*edge*thin);
  }
`

// Only the final display pass samples along the car's projected travel.
// Keep stationary parts of the car and discontinuities in depth sharp.
export const roadBlur=`
  uniform vec4 shutter;
  vec3 roadBlur(sampler2D source,sampler2D sceneDepth,vec2 uv,vec3 c,vec2 zw){
    if(shutter.w==0.)return c;
    float z=zw.y/(2.*texture2D(sceneDepth,uv).r-1.+zw.x);
    if(z<=shutter.w||z>=72.)return c;
    vec2 size=vec2(textureSize(source,0));
    vec2 span=(shutter.xy-(uv-.5)*shutter.z)*size/z;
    float reach=length(span);
    if(reach<=.35)return c;
    vec2 shift=span/size*min(1.,2./reach);
    float weight=.26*smoothstep(.35,1.3,reach)*smoothstep(shutter.w,shutter.w+1.,z);
    vec3 colour=c;
    for(int i=-1;i<=1;i+=2){
      vec2 q=uv+float(i)*shift;
      float d=2.*texture2D(sceneDepth,q).r-1.+zw.x;
      if(abs(d*z/zw.y-1.)<.1)colour+=weight*(texture2D(source,q).rgb-c);
    }
    return colour;
  }
`

export function adaptation({darkAdaptation:night,flash,daypart,cycling},direct){
  let next=new T.WebGLRenderTarget(1,1,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  let last=next.clone(),time=0,lastDay
  const pupil={value:null},image={value:null},elapsed={value:0}
  const shutter={value:new T.Vector4()},depthLens={value:new T.Vector2()}
  const depth={value:null},uniforms={night,flash,pupil,image,depth,elapsed,shutter,depthLens}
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
      vec4 sum=vec4(0.);
      vec3 limits=mix(vec3(.008,.56,1.3),vec3(.00016,.17,.65),night);
      for(int y=0;y<8;y++)for(int x=0;x<16;x++){
        vec2 uv=(vec2(x,y)+.5)/vec2(16.,8.);
        vec3 scene=readScene(uv);
        float peak=max(scene.r,max(scene.g,scene.b));
        float light=dot(scene,vec3(.2126,.7152,.0722));
        if(peak>.5)light*=scenePeak(peak)/peak;
        float w=1.-dot(uv-.5,uv-.5);
        if(texture2D(depth,uv).r==1.)w*=.18;
        float sampleLight=clamp(light,limits.x,1.8);
        sum+=w*vec4(log2(sampleLight),1.,smoothstep(limits.y,limits.z,light),sqrt(sampleLight));
      }
      float level=sum.x/sum.y;
      float bright=sum.z/sum.y;
      // Let the eye open in a sustained low field, but hold exposure
      // when a significant part of the frame is the sunlit street.
      float shade=(1.-smoothstep(-5.6,-3.4,level))*(1.-smoothstep(.015,.11,bright));
      float day=clamp((log2(.18)-level)*.28-.30*smoothstep(.03,.34,bright),-.47,.9)+.64*shade;
      // A square-root mean responds to lit facades and discounts bare flames.
      float field=2.*log2(sum.w/sum.y);
      float dark=clamp(.62*(log2(.006)-field),-3.5,2.8);
      float desired=mix(day,dark,night);
      vec3 old=elapsed<0.?vec3(.5,0.,0.):texelFetch(pupil,ivec2(0),0).rgb;
      float stops=eyeStops(old.xy);
      float rate=desired<stops?3.8:mix(1.55,.38,night);
      float t=elapsed<0.?1.:(1.-exp(-rate*elapsed))*(1.-clamp(flash.w,0.,1.));
      // Two bytes let slow dark adaptation cross each stop smoothly.
      float encoded=(mix(stops,desired,t)+4.)*31.875;
      gl_FragColor=vec4(floor(encoded)/255.,fract(encoded),0.,1.);
    }`)
  const finish=direct?pass(`
    ${edgeFilter}
    ${roadBlur}
    uniform sampler2D depth;
    uniform vec2 depthLens;
    void main(){
      vec2 uv=gl_FragCoord.xy/vec2(textureSize(image,0));
      vec3 fresh=readScene(uv);
      vec3 a=textureOffset(image,uv,ivec2(1,0)).rgb;
      vec3 b=textureOffset(image,uv,ivec2(-1,0)).rgb;
      vec3 c=textureOffset(image,uv,ivec2(0,1)).rgb;
      vec3 d=textureOffset(image,uv,ivec2(0,-1)).rgb;
      vec3 lo=min(fresh,min(min(a,b),min(c,d)));
      vec3 hi=max(fresh,max(max(a,b),max(c,d)));
      vec3 colour=filterEdge(fresh,a,b,c,d,dot(hi-lo,vec3(.2126,.7152,.0722)));
      gl_FragColor=vec4(eyeResponse(roadBlur(image,depth,uv,colour,depthLens)),1.);
      #include <colorspace_fragment>
    }`):null
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),meter)
  const screen=new T.OrthographicCamera()
  quad.frustumCulled=false
  let warmed=false
  return {
    pupil,shutter,depthLens,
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
    draw(renderer,texture,sceneDepth,still=false){
      const now=performance.now()
      if(still||lastDay!==daypart.value&&!cycling.value)time=0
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
