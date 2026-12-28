// One workgroup meters the linear frame. Keep exposure on the device
// across changes in resolution, with faster adaptation to bright light.
// RGB holds the white-balanced gain, W the exposure in isolation.
@group(0) @binding(6) var<storage,read_write> eyeState:vec4f;
@group(0) @binding(7) var<storage,read> exposure:vec4f;
@group(0) @binding(8) var highlights:texture_2d<f32>;
@group(0) @binding(9) var bloom:texture_2d<f32>;
var<workgroup> readings:array<vec3f,128>;

@compute @workgroup_size(16,8)
fn meter(@builtin(local_invocation_index) i:u32,@builtin(local_invocation_id) id:vec3u){
  var reading=vec3f(0.);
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
    reading+=weight*vec3f(log2(clamp(luminance,limits.x,1.8)),1.,smoothstep(limits.y,limits.z,luminance));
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
    let glare=smoothstep(.002,.12,bright);
    let dark=clamp(.36*(log2(.0055)-level)-.60*glare,-1.5,1.8);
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
  let c=sceneColour*(1.+.77*(1.-u.camera.y)*shade*(.072/(.072+local)));
  if(u.camera.y<=0.){return c;}
  let light=dot(c,vec3f(.2126,.7152,.0722));
  let rods=u.camera.y*(1.-smoothstep(.001,.045,light));
  let grey=dot(c,vec3f(.085,.694,.221));
  let blueGrey=grey*vec3f(.84,.98,1.18);
  // Saturating rod response after adaptation. Local hue and contrast
  // follow the incident light even where the cones give little signal.
  return mix(c,blueGrey,.74*rods)+blueGrey*(u.camera.y*.030/((.0027+grey)*(1.+5.*light)));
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
@fragment fn develop(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let light=textureSampleLevel(bloom,linearSampler,pos.xy*u.pixel,0.).rgb;
  return film(eyeResponse(illuminate(vec2i(pos.xy))*exposure.rgb)+(.072+.04*u.camera.y)*light);
}
@fragment fn direct(@builtin(position) pos:vec4f)->@location(0) vec4f{
  return film(eyeResponse(sceneLight(vec2i(pos.xy))*exposure.rgb));
}
