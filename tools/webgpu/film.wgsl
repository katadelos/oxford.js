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
    let luminance=dot(textureLoad(scene,p,0).rgb,vec3f(.2126,.7152,.0722));
    let sky=textureLoad(depth,p,0)==0.;
    let weight=(1.-dot(uv-.5,uv-.5))*select(1.,.18,sky);
    // Track bright surfaces independently of the geometric mean. A single
    // glint has little influence, a broad sunlit wall has considerable area.
    reading+=weight*vec3f(log2(clamp(luminance,.002,1.8)),1.,smoothstep(.56,1.3,luminance));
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
    let key=mix(log2(.18),log2(.012),u.camera.y);
    let bright=readings[0].z/readings[0].y;
    let stops=clamp((key-level)*.31-.24*smoothstep(.03,.34,bright),-.47,.92-.40*u.camera.y);
    let desired=exp2(stops);
    let rate=select(1.55,3.8,desired<eyeState.w);
    let weight=select((1.-exp(-rate*u.camera.x))*(1.-saturate(u.camera.z)),1.,eyeState.w==0.||u.camera.w>0.);
    // Partial chromatic adaptation to the incident daylight. The horizon
    // is independent of pans past warm stone and painted shop fronts.
    let reference=max(u.horizon,vec3f(.015));
    let white=dot(reference,vec3f(.2126,.7152,.0722));
    let correction=clamp(white/reference,vec3f(.65),vec3f(1.45));
    let balance=mix(vec3f(1.),correction,.25-.17*u.dusk);
    eyeState=mix(eyeState,vec4f(balance,1.)*desired,weight);
  }
}

// Meter and bloom do not feed back into TAA or the river. Four bilinear
// taps cover a 4x4 footprint. Only HDR highlights scatter into neighbours.
fn luminous(uv:vec2f)->vec3f{
  let c=textureSampleLevel(history,linearSampler,uv,0.).rgb*exposure.rgb;
  let brightness=dot(c,vec3f(.2126,.7152,.0722));
  let knee=clamp(brightness-.58,0.,.6);
  return c*(clamp(max(brightness-.88,knee*knee/1.2),0.,6.)/max(.001,brightness));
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

// Neutral photographic shoulder. Preserve mid-tone material ratios,
// then converge softly to white at very high luminance.
fn film(c:vec3f)->vec4f{
  let rgb=max(vec3f(0.),c);
  let peak=max(rgb.r,max(rgb.g,rgb.b));
  if(peak<=.47){return vec4f(rgb,1.);}
  let mapped=1.-.53*.53/(peak+.06);
  let chroma=1./(1.+.20*(peak-mapped));
  return vec4f(mix(vec3f(mapped),rgb*(mapped/peak),chroma),1.);
}
@fragment fn develop(@builtin(position) pos:vec4f)->@location(0) vec4f{
  let light=textureSampleLevel(bloom,linearSampler,pos.xy*u.pixel,0.).rgb;
  return film(illuminate(vec2i(pos.xy))*exposure.rgb+.072*light);
}
@fragment fn direct(@builtin(position) pos:vec4f)->@location(0) vec4f{
  return film(textureLoad(scene,vec2i(pos.xy),0).rgb*exposure.rgb);
}
