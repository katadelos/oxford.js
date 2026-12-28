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

// Near the eye the horizon survey is supplemented by five sky lobes
// from the actual cuts, including the inclined roof sheets. Sample on
// the free side of each receiver. The rim absorbs a 6 m survey scroll.
struct Aperture {roof:f32, leaf:f32, closed:f32, towards:vec2f, returned:vec4f}
fn overhead(p:vec3f,axis:vec3f,d:f32)->Aperture{
  if(d>=23.||view.streetOrigin.w==0.){return Aperture();}
  let site=p-view.streetOrigin.xyz+.72*axis;
  let field=textureSampleLevel(streetSteps,glassSampler,site.xz/64.,0.);
  let top=32.*field.b/max(field.g,.01);
  let broad=smoothstep(.24,.96,field.g)*smoothstep(.15,1.65,top-site.y);
  let leaf=field.a*(1.-smoothstep(5.,12.,site.y))*(1.-.85*view.weather.x);
  let fade=view.streetOrigin.w*(1.-smoothstep(10.,23.,d));
  let weight=smoothstep(0.,1.,site.y)*(1.-smoothstep(12.,15.,site.y));
  let uv=vec3f(site.xz,128.5+clamp(site.y,0.,15.))/vec3f(128.,64.,144.);
  let lobes=textureSampleLevel(frontages,glassSampler,uv,0.);
  let returned=textureSampleLevel(frontages,glassSampler,uv+vec3f(.5,0.,0.),0.);
  let roof=mix(broad,lobes.x,.82*weight);
  let high=smoothstep(.32,.86,returned.a)*smoothstep(.015,.29,lobes.w)*weight;
  return Aperture(roof*fade,leaf*fade,(1.-lobes.w)*fade*weight,
    (lobes.yz-128./255.)*(255./127.*fade*weight),vec4f(returned.rgb*(fade*weight),high));
}

// Discount angular coverage shared with the skyline. A wall facing the
// bright end of a passage receives more than the back of the same pier.
fn localBlock(a:Aperture,n:vec3f,overlap:f32)->f32{
  let opening=dot(a.towards,.42*n.xz+.57*exposure[0].xy);
  let side=saturate(a.closed-opening);
  return mix(.30*side*(1.-overlap),.28+.48*side-.27*a.returned.a,a.roof)*(1.-.42*overlap);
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

// The same low sun, cloud projection and scattering as the sky, without
// marching the clouds again for each reflected ray. Leave the solar
// disc to the material's specular lobe.
fn reflectedSky(p:vec3f,ray:vec3f,clarity:f32)->vec3f{
  let h=saturate(ray.y);
  let transmission=exp2(-(.15+.35*view.solar.w)*(1.-h)/(h+.022));
  let air=skyHorizon(saturate(dot(ray,view.solar.xyz)),solarStrength());
  var sky=scatteredSky(ray,mix(air,view.zenith.rgb,transmission),clarity);
  if(clarity>.02&&h>.04){
    if(view.ambient.w>0.){sky+=northernLights(ray)*clarity;}
    if(view.zenith.w>.14&&view.zenith.w<.78){
      let cover=smoothstep(.43,.64,cloudBank(cloudBase(p,ray,view.weather.w)).x);
      sky=mix(sky,view.horizon.rgb*1.18,cover*clarity*smoothstep(.04,.19,h));
    }
  }
  return sky;
}

// Gather a tetrahedron about the first hit. Its alpha gradient gives the
// opposite face normal, its premultiplied colour averages a wider patch
// for a rougher receiver. Fade inside the area common to successive grids.
fn streetImage(result:vec3f,p:vec3f,ray:vec3f,clarity:f32,width:f32,cloud:f32)->vec3f{
  var weight=clarity*view.streetOrigin.w*(1.-smoothstep(15.,24.,length(p-view.eye.xyz)));
  if(weight<=.02){return result;}
  var reach=1.;
  let hit=streetRay(p,ray,24.,&reach);
  if(hit.a==0.){return result;}
  let point=p+ray*reach;
  let site=point-view.streetOrigin.xyz;
  let edge=length(point.xz-view.eye.xz);
  weight*=hit.a*(1.-smoothstep(21.,26.,edge))*(1.-smoothstep(19.,24.,reach));
  let offset=vec2f(.22,-.22)*(1.+min(1.2,width*reach));
  let a=frontageAt(site+offset.xxx);
  let b=frontageAt(site+offset.xyy);
  let c=frontageAt(site+offset.yxy);
  let d=frontageAt(site+offset.yyx);
  let sum=a+b+c+d;
  let axis=(b.a+c.a+d.a-a.a)-2.*vec3f(b.a,c.a,d.a);
  let normal=normalize(axis-ray*(.42+max(0.,dot(axis,ray))));
  let tint=(sum.rgb+hit.rgb)/(sum.a+1.);
  let face=site+.68*normal;
  let uv=vec3f(clamp(face.xz,vec2f(.5),vec2f(63.5)),128.5+clamp(face.y,0.,15.))/vec3f(128.,64.,144.);
  let lobes=textureSampleLevel(frontages,glassSampler,uv,0.);
  let access=1.-lobes.r*(.71-.42*lobes.a)*(1.-smoothstep(12.,15.,face.y));
  let sunward=saturate(dot(normal,view.sun.xyz));
  var beam=cloud*sunward;
  if(beam>0.){
    let q=(view.light*vec4f(point+.24*normal,1.)).xyz;
    let shadow=textureSampleCompareLevel(street,compare,q.xy*vec2f(.5,-.5)+.5,q.z-.00065);
    beam*=mix(shadow,1.,shadowBorder(q));
  }
  let incident=view.ambient.rgb*(.72*access)+view.direct.rgb*(.78*beam);
  return mix(result,tint*incident,weight);
}
