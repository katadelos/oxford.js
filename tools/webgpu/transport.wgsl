@group(0) @binding(28) var lightField:texture_3d<f32>;
@group(0) @binding(29) var<storage,read> lightPages:array<u32>;
struct Probe {sky:f32, blocker:vec2f, albedo:vec3f, occlusion:f32, access:f32, skyline:vec3f, height:f32}

fn transportProbe(p:vec3f,n:vec3f)->Probe{
  let clearSky=Probe(1.,vec2f(0.),vec3f(0.),0.,1.,vec3f(0.),0.);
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
  let layer=f32(slot>>10u)*7.;
  let z=layer+min(h,2.)+.5;
  let scaleZ=1./f32(textureDimensions(lightField).z);
  var visibility=textureSampleLevel(lightField,glassSampler,vec3f(uv,z*scaleZ),0.);
  var irradiance=textureSampleLevel(lightField,glassSampler,vec3f(uv,(z+3.)*scaleZ),0.);
  if(h>=2.){
    let fade=smoothstep(2.,3.,h);
    visibility=mix(visibility,vec4f(1.,128./255.,128./255.,0.),fade);
    irradiance*=1.-fade;
  }
  let bounce=saturate(irradiance/max(1.-visibility.x,1./255.));
  return Probe(visibility.x,visibility.yz-128./255.,bounce.rgb,visibility.w,saturate(bounce.w),vec3f(uv,(layer+6.5)*scaleZ),h);
}

// The 4–16 m horizon grid sees facing walls but cannot resolve a roof
// over an open passage. Sample the local column survey on the free side
// of the face. Fade it inside the margin kept during a six-metre scroll.
fn overhead(p:vec3f,axis:vec3f,d:f32)->vec2f{
  if(d>=23.||view.streetOrigin.w==0.){return vec2f(0.);}
  let site=p-view.streetOrigin.xyz;
  let uv=(site.xz+.64*axis.xz)/64.;
  let field=textureSampleLevel(streetSteps,glassSampler,uv,0.);
  let top=32.*field.b/max(field.g,.01);
  let roof=smoothstep(.24,.96,field.g)*smoothstep(.15,1.65,top-site.y);
  let leaf=field.a*(1.-smoothstep(5.,12.,site.y))*(1.-.85*view.weather.x);
  return vec2f(roof,leaf)*view.streetOrigin.w*(1.-smoothstep(14.,23.,d));
}

fn indirectLight(probe:Probe,n:vec3f,ambient:vec3f)->vec3f{
  // The first moment of the horizon is signed. An opening behind a
  // wall cannot illuminate its front, nor should the wall shade itself.
  let blocked=saturate(1.-probe.sky+dot(n.xz,probe.blocker));
  let sky=ambient*(1.-.78*blocked-.08*probe.occlusion);
  // Facing walls return sunlight from the hemisphere in front of the
  // receiver. Sky exchange survives when the beam is under cloud.
  let sunward=saturate(.32*length(view.sun.xz)-dot(view.sun.xz,probe.blocker+.28*n.xz));
  let direct=view.direct.rgb*sunward*smoothstep(0.,.32,view.sun.y)*probe.access;
  let reflectance=mix(probe.albedo,vec3f(.76),.16*view.weather.x);
  return sky+blocked*reflectance*(ambient*(.56-.23*probe.occlusion)+direct*.44);
}

// The detailed street volume handles sharp local reflections. A broader
// directional probe keeps wet paving and distant panes under the skyline.
fn skylineMask(probe:Probe,ray:vec3f,blur:f32)->f32{
  if(probe.skyline.z==0.){return 0.;}
  let roof=textureSampleLevel(lightField,glassSampler,probe.skyline,0.);
  let pair=select(roof.zw,roof.xy,ray.xz>=vec2f(0.));
  let weights=ray.xz*ray.xz;
  let height=dot(pair,weights)/max(.001,weights.x+weights.y);
  let top=height*(1.-smoothstep(0.,2.6,probe.height));
  return smoothstep(.02,.24,top)*(1.-smoothstep(top-blur,top+blur,ray.y));
}
