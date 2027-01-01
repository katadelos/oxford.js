// One workgroup meters the linear frame. Keep exposure on the device
// across changes in resolution, with faster adaptation to bright light.
// RGB holds the white-balanced gain, W the exposure in isolation.
@group(0) @binding(6) var<storage,read_write> eyeState:vec4f;
@group(0) @binding(7) var<storage,read> exposure:vec4f;
@group(0) @binding(8) var highlights:texture_2d<f32>;
@group(0) @binding(9) var bloom:texture_2d<f32>;
var<workgroup> readings:array<vec4f,128>;

@compute @workgroup_size(16,8)
fn meter(@builtin(local_invocation_index) i:u32,@builtin(local_invocation_id) id:vec3u){
  var reading=vec4f(0.);
  for(var k=0u;k<4u;k++){
    let grid=id.xy*2u+vec2u(k&1u,k>>1u);
    let uv=(vec2f(grid)+.5)/vec2f(32.,16.);
    let p=vec2i(uv*vec2f(textureDimensions(scene)));
    let luminance=dot(sceneLight(p),vec3f(.2126,.7152,.0722));
    let sky=textureLoad(depth,p,0)==0.;
    let weight=(1.-dot(uv-.5,uv-.5))*select(1.,.18,sky);
    // Track bright surfaces independently of the geometric mean. A single
    // glint has little influence, a broad sunlit wall has considerable area.
    let limits=mix(vec3f(.008,.56,1.3),vec3f(.00016,.17,.65),u.camera.y);
    let sampleLight=clamp(luminance,limits.x,1.8);
    reading+=weight*vec4f(log2(sampleLight),1.,smoothstep(limits.y,limits.z,luminance),sqrt(sampleLight));
  }
  readings[i]=reading;
  for(var n=64u;n>0u;n>>=1u){
    workgroupBarrier();
    if(i<n){readings[i]+=readings[i+n];}
  }
  if(i==0u){
    let level=readings[0].x/readings[0].y;
    // Keep night dark and snow bright. Thunder flashes are shorter
    // than adaptation and must not cause a dark frame afterwards.
    let bright=readings[0].z/readings[0].y;
    // Limit the pull of unlit openings. A bright court seen through a
    // gateway keeps its modelling as the dark surround fills the frame.
    let shade=(1.-smoothstep(-5.6,-3.4,level))*(1.-smoothstep(.015,.11,bright));
    let daylight=clamp((log2(.18)-level)*.28-.30*smoothstep(.03,.34,bright),-.47,.9)+.64*shade;
    // A square-root mean responds to lit facades and discounts bare flames.
    let field=2.*log2(readings[0].w/readings[0].y);
    let dark=clamp(.62*(log2(.006)-field),-3.5,2.8);
    let stops=mix(daylight,dark,u.camera.y);
    // Interpolate in stops so equal changes in either direction subtend
    // the same ratio. Compress the much slower dark recovery for play.
    let previous=log2(max(.0001,eyeState.w));
    let rate=select(mix(1.55,.38,u.camera.y),3.8,stops<previous);
    let reset=eyeState.w==0.||u.camera.w>0.;
    let weight=select((1.-exp(-rate*u.camera.x))*(1.-saturate(u.camera.z)),1.,reset);
    let gain=exp2(mix(previous,stops,weight));
    // Partial chromatic adaptation to the incident daylight. The horizon
    // is independent of pans past warm stone and painted shop fronts.
    let reference=max(u.horizon,vec3f(.015));
    let white=dot(reference,vec3f(.2126,.7152,.0722));
    let correction=clamp(white/reference,vec3f(.65),vec3f(1.45));
    let balance=mix(vec3f(1.),correction,.25-.17*u.dusk);
    let oldBalance=eyeState.rgb/max(.0001,eyeState.w);
    eyeState=vec4f(mix(oldBalance,balance,weight),1.)*gain;
  }
}

// Meter and bloom do not feed back into TAA or the river. Four bilinear
// taps cover a 4x4 footprint. Only HDR highlights scatter into neighbours.
fn luminous(uv:vec2f)->vec3f{
  let c=textureSampleLevel(history,linearSampler,uv,0.).rgb*exposure.rgb;
  let brightness=dot(c,vec3f(.2126,.7152,.0722));
  let edge=mix(1.08,.32,u.camera.y);
  let knee=clamp(brightness-edge+.30,0.,.6);
  return c*(clamp(max(brightness-edge,knee*knee/1.2),0.,6.)/max(.001,brightness));
}
@fragment fn extract(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let uv=pos.xy/ceil(vec2f(textureDimensions(history))*.25);
  let a=u.pixel;
  let b=a*vec2f(-1.,1.);
  return vec4f(.25*(luminous(uv-a)+luminous(uv+a)+luminous(uv-b)+luminous(uv+b)),1.);
}
@fragment fn scatter(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let size=vec2f(textureDimensions(highlights));
  let uv=pos.xy/ceil(.5*size);
  var light=vec3f(0.);
  for(var y=-1;y<=1;y++){
    for(var x=-1;x<=1;x++){
      // Keep the core compact. Spend the four low-weight diagonal taps
      // on a wider halo without adding another downsample level.
      let outer=x!=0&&y!=0;
      let weight=select(select(.13,.36,x==0&&y==0),.03,outer);
      let radius=select(1.45,2.65,outer);
      light+=weight*textureSampleLevel(highlights,linearSampler,uv+vec2f(f32(x),f32(y))*radius/size,0.).rgb;
    }
  }
  return vec4f(light,1.);
}

fn eyeResponse(sceneColour:vec3f)->vec3f{
  // Extend the toe as the pupil opens, preserving the bright opening
  // beyond the shaded stock. Like the meter, this is outside history.
  let local=max(0.,dot(sceneColour,vec3f(.2126,.7152,.0722)));
  let shade=smoothstep(.13,1.12,log2(max(.0001,exposure.w)));
  let c=sceneColour*(1.+.77*shade*(.072/(.072+local)));
  if(u.camera.y<=0.){return c;}
  let light=dot(c,vec3f(.2126,.7152,.0722));
  // Lose colour discrimination in dim light without raising luminance.
  return mix(c,vec3f(light),.34*u.camera.y*(1.-smoothstep(0.,.025,light)));
}
// Hold the linear scale through middle grey and pale masonry. Above
// half scale, join with unit slope and retain colour in sunlit edges.
fn film(c:vec3f)->vec4f{
  let rgb=max(vec3f(0.),c);
  let peak=max(rgb.r,max(rgb.g,rgb.b));
  if(peak<=.5){return vec4f(rgb,1.);}
  let mapped=1.-.25/peak;
  let chroma=1./(1.+.14*(peak-mapped));
  return vec4f(mix(vec3f(mapped),rgb*(mapped/peak),chroma),1.);
}
// Use the unblurred image for temporal history. Reject taps across the
// dashboard, car and building silhouettes in this final display pass.
fn roadBlur(source:texture_2d<f32>,p:vec2i,c:vec3f,z:f32)->vec3f{
  if(u.shutter.w==0.||z<=u.shutter.w||z>=72.){return c;}
  let uv=(vec2f(p)+.5)*u.pixel;
  let span=(u.shutter.xy*vec2f(1.,-1.)-(uv-.5)*u.shutter.z)/(u.pixel*z);
  let reach=length(span);
  if(reach<=.35){return c;}
  let shift=span*min(1.,2./reach);
  let weight=.26*smoothstep(.35,1.3,reach)*smoothstep(u.shutter.w,u.shutter.w+1.,z);
  var colour=c;
  for(var i=-1;i<=1;i+=2){
    let q=clamp(p+vec2i(round(f32(i)*shift)),vec2i(0),vec2i(textureDimensions(depth))-1);
    let d=textureLoad(depth,q,0)+u.lens.z;
    if(abs(d*z/u.lens.w-1.)<.1){
      colour+=weight*(textureSampleLevel(source,linearSampler,uv+f32(i)*shift*u.pixel,0.).rgb-c);
    }
  }
  return colour;
}
@fragment fn develop(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let light=textureSampleLevel(bloom,linearSampler,pos.xy*u.pixel,0.).rgb;
  return film(eyeResponse(illuminate(vec2i(pos.xy))*exposure.rgb)+(.072+.04*u.camera.y)*light);
}
@fragment fn direct(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let p=vec2i(pos.xy);
  let last=vec2i(textureDimensions(scene))-1;
  let fresh=sceneLight(p);
  let a=sceneLight(min(last,p+vec2i(1,0)));
  let b=sceneLight(max(vec2i(0),p-vec2i(1,0)));
  let c=sceneLight(min(last,p+vec2i(0,1)));
  let d=sceneLight(max(vec2i(0),p-vec2i(0,1)));
  let lo=min(fresh,min(min(a,b),min(c,d)));
  let hi=max(fresh,max(max(a,b),max(c,d)));
  let colour=filterEdge(fresh,a,b,c,d,dot(hi-lo,vec3f(.2126,.7152,.0722)));
  if(u.shutter.w==0.){return film(eyeResponse(colour*exposure.rgb));}
  let z=u.lens.w/(textureLoad(depth,p,0)+u.lens.z);
  return film(eyeResponse(roadBlur(scene,p,colour,z)*exposure.rgb));
}
