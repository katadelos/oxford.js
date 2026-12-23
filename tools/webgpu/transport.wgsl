@group(0) @binding(28) var lightField:texture_3d<f32>;
@group(0) @binding(29) var<storage,read> lightPages:array<u32>;
struct Probe {sky:f32, blocker:vec2f, albedo:vec3f, occlusion:f32}

fn transportProbe(p:vec3f,n:vec3f)->Probe{
  let clearSky=Probe(1.,vec2f(0.),vec3f(0.),0.);
  // Sample outside the facade. Each 128 m page contains 1, 4 or 16
  // contiguous atlas slots, sharing the last row and column of probes.
  let q=(p.xz+1.25*n.xz)/128.;
  let page=vec2i(floor(q))+256;
  if(any(page<vec2i(0))||any(page>=vec2i(512))){return clearSky;}
  let entry=lightPages[page.y*512+page.x];
  if(entry==0u){return clearSky;}
  let scale=entry>>24u;
  let local=fract(q)*f32(scale);
  let slot=(entry&0xffffffu)+u32(local.x)+u32(local.y)*scale;
  let origin=vec2f(vec2u(slot&31u,(slot>>5u)&31u))*9.;
  let uv=(origin+.5+fract(local)*8.)/288.;
  let h=max(0.,(p.y-ground(p.xz)-1.)/7.);
  if(h>=3.){return clearSky;}
  let z=f32(slot>>10u)*6.+min(h,2.)+.5;
  let scaleZ=1./f32(textureDimensions(lightField).z);
  var visibility=textureSampleLevel(lightField,glassSampler,vec3f(uv,z*scaleZ),0.);
  var irradiance=textureSampleLevel(lightField,glassSampler,vec3f(uv,(z+3.)*scaleZ),0.);
  if(h>=2.){
    let fade=smoothstep(2.,3.,h);
    visibility=mix(visibility,vec4f(1.,.5,.5,0.),fade);
    irradiance*=1.-fade;
  }
  return Probe(visibility.x,visibility.yz-.5,irradiance.rgb/max(irradiance.a,.004),visibility.w);
}

fn indirectLight(probe:Probe,n:vec3f,ambient:vec3f)->vec3f{
  let blocked=clamp(1.-probe.sky+dot(n.xz,probe.blocker),0.,1.);
  let sky=ambient*(1.-.65*blocked-.14*probe.occlusion);
  // The visible blockers face back towards this probe. A wall facing the
  // sun contributes more bounced sunlight than one on the shaded side.
  let sunward=clamp(.28-dot(view.sun.xz,probe.blocker)*1.6,0.,1.);
  let direct=view.direct.rgb*sunward*smoothstep(0.,.25,view.sun.y);
  let reflectance=mix(probe.albedo,vec3f(.76),.16*view.weather.x);
  return sky+blocked*reflectance*(ambient*.44+direct*.36);
}
