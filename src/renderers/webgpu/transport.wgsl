@group(0) @binding(28) var lightField:texture_3d<f32>;
@group(0) @binding(29) var<storage,read> lightPages:array<u32>;
struct Probe {sky:f32, blocker:vec2f, albedo:vec3f, occlusion:f32, access:f32, skyline:vec3f, height:f32}

fn transportProbe(p:vec3f,n:vec3f,aboveGround:f32)->Probe{
  let clearSky=Probe(1.,vec2f(0.),vec3f(0.),0.,1.,vec3f(0.),0.);
  // Sample outside the facade. Each 128 m page contains 1, 4, 16 or 64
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
  let h=max(0.,(aboveGround-1.)/7.);
  if(h>=3.){return clearSky;}
  let layer=f32(slot>>10u)*10.;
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
  let projected=textureSampleLevel(lightField,glassSampler,vec3f(uv,(z+6.)*scaleZ),0.);
  let facing=select(projected.zw,projected.xy,view.sun.xz>=vec2f(0.));
  let sunward=dot(facing,view.sun.xz*view.sun.xz)/(max(.001,length(view.sun.xz))*max(3.*(1.-visibility.r),.012));
  let access=saturate(sunward-.22*dot(n.xz,view.sun.xz))*smoothstep(max(0.,bounce.a-.12),bounce.a+.25,view.sun.y);
  return Probe(visibility.x,visibility.yz-128./255.,bounce.rgb,visibility.w,access,vec3f(uv,(layer+9.5)*scaleZ),h);
}

// The last 25 layers of the light texture hold the local solver's two
// 6 m levels. The first two tile rows give sky, diffuse and solar return
// respectively; the third carries both halves of the reflection field.
fn localWeight(p:vec3f)->f32{
  let edge=abs(p-view.localOrigin.xyz-vec3f(12.,6.,12.));
  return view.localOrigin.w*(1.-smoothstep(8.,11.5,max(edge.x,edge.z)))*(1.-smoothstep(5.,5.75,edge.y));
}
fn localHit(p:vec3f)->vec4f{
  let q=clamp((p.xzy-view.localOrigin.xzy)*4.,vec3f(.5),vec3f(95.5,95.5,47.5));
  let halfGrid=step(24.5,q.z);
  let layers=f32(textureDimensions(lightField).z);
  let uv=(q+vec3f(96.*halfGrid,192.,layers-25.-24.*halfGrid))/vec3f(288.,288.,layers);
  return textureSampleLevel(lightField,glassSampler,uv,0.);
}
// Each channel holds a vertical column of six blockers and two shared
// boundary samples. Four columns span a quarter-metre transport site.
fn detailBlock(p:vec3f)->f32{
  let cell=vec2i(p.xz*4.);
  let y=p.y*12.;
  let slice=i32(y)/6;
  let tile=vec2i(select(192,240,slice<6||slice>=12),select(192,240,slice>=6));
  let z=(slice%6)*4+cell.x/48+2*(cell.y/48);
  let address=vec3i(tile+cell%vec2i(48),i32(textureDimensions(lightField).z)-25+z);
  let bits=vec4u(textureLoad(lightField,address,0)*255.+.5)>>vec4u(u32(y)%6u);
  let block=.5*(vec4f((bits>>vec4u(1u))&vec4u(1u))+
    mix(vec4f(bits&vec4u(1u)),vec4f((bits>>vec4u(2u))&vec4u(1u)),fract(y)));
  let t=mix(vec2f(.5),fract(p.xz*4.),.68);
  return dot(mix(block.xy,block.zw,t.y),vec2f(1.-t.x,t.x));
}
fn apertureShade(p:vec3f,axis:vec3f,moment:vec2f)->f32{
  let side=vec3f(moment.x,0.,moment.y)/(.075+length(moment));
  let base=.64*axis+.72*(side-axis*min(0.,dot(side,axis)));
  var across=vec3f(-base.z,0.,base.x);
  if(length(across)>.05){across=normalize(across);}else{across=vec3f(1.,0.,0.);}
  var shade=0.;
  for(var i=-1;i<=1;i++){
    let ray=normalize(base+vec3f(0.,select(.42,.94,i==0),0.)+f32(i)*.71*across);
    var block=detailBlock(p+.085*ray);
    block=max(block,.94*detailBlock(p+.192*ray));
    block=max(block,.78*detailBlock(p+.34*ray));
    block=max(block,.54*detailBlock(p+.535*ray));
    shade+=select(.28,.44,i==0)*block;
  }
  return shade;
}
fn nearIrradiance(p:vec3f,axis:vec3f,n:vec3f,d:f32,ambient:vec3f,hemisphere:vec3f,cloud:f32)->vec3f{
  if(d>=10.){return ambient;}
  let receiver=p+.216*axis;
  let fade=localWeight(receiver)*(1.-smoothstep(5.,10.,d));
  if(fade<=0.){return ambient;}
  let q=(receiver.xzy-view.localOrigin.xzy)*4.;
  let halfGrid=step(24.5,q.z);
  let layers=f32(textureDimensions(lightField).z);
  let uv=(q+vec3f(0.,96.*halfGrid,layers-25.-24.*halfGrid))/vec3f(288.,288.,layers);
  let sky=textureSampleLevel(lightField,glassSampler,uv,0.);
  let scatter=textureSampleLevel(lightField,glassSampler,uv+vec3f(1./3.,0.,0.),0.);
  let solar=textureSampleLevel(lightField,glassSampler,uv+vec3f(2./3.,0.,0.),0.);
  let gradient=(sky.gb-128./255.)*(255./127.);
  let side=sky.a+dot(gradient,.34*n.xz+.12*view.sun.xz);
  let open=saturate(mix(side,sky.r,.34+.66*max(n.y,0.)));
  // Discount the adjacent surface itself. Two or more neighbours
  // shape the contact beneath a shelf or at the foot of a pier.
  let contact=saturate(scatter.a*1.7-.19);
  let incident=hemisphere*(open*(1.-.56*contact)+.24*scatter.rgb)+view.direct.rgb*(.31*cloud)*solar.rgb;
  let covered=smoothstep(.04,.52,1.-sky.r+contact);
  var result=mix(ambient,incident,fade*(.19+.36*covered)*(1.-.78*solar.a));
  let origin=p-view.localOrigin.xyz+.095*axis;
  let penumbra=(1.-smoothstep(5.8,7.6,d))*(1.-smoothstep(.22,.68,sky.r))*fade;
  if(penumbra>.01&&axis.y>-.4&&origin.y>.6&&origin.y<8.4){
    let foot=.60*max(axis.y,0.)*max(contact-.07,0.);
    result*=1.-penumbra*min(.72,.46*apertureShade(origin,axis,gradient)+foot);
  }
  return result;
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
  let uv=vec3f(site.xz,128.5+clamp(site.y,0.,15.))/vec3f(128.,64.,163.);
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
  let direct=view.direct.rgb*probe.access;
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

// The previous resolve stores paired linear radiance and eye depth at
// alternate pixels. A storage buffer leaves the texture slots available
// for real surface finishes and the directional light field.
@group(0) @binding(34) var<storage,read> streetView:array<vec2u>;
fn viewSample(pixel:vec2i,size:vec2i)->vec4f{
  let p=clamp(pixel,vec2i(0),size-1);
  let data=streetView[p.x+size.x*p.y];
  return vec4f(unpack2x16float(data.x),unpack2x16float(data.y));
}

fn glassReturn(cosine:f32,insideCos:f32)->f32{
  let waves=vec2f(cosine,1.52*cosine);
  let through=vec2f(1.52*insideCos,insideCos);
  let amplitude=(waves-through)/(waves+through);
  return .5*dot(amplitude,amplitude);
}
fn plateReturn(c:f32)->f32{
  let r=glassReturn(c,sqrt(1.-(1.-c*c)/(1.52*1.52)));
  return 2.*r/(1.+r);
}
// Facing shop cases can see one another. The previous eye sees the far
// sheet at a different angle from the incident ray. If its return was
// stronger, replace just the excess with the opaque goods from the field:
// L(new) = L(old) R(new)/R(old) + L(stock) (1 - R(new)/R(old)).
fn plateTransfer(point:vec3f,ray:vec3f)->f32{
  let fade=localWeight(point);
  if(fade<=0.){return 1.;}
  let p=point-view.localOrigin.xyz;
  let address=vec3i(192+vec2i(p.xz*4.),i32(textureDimensions(lightField).z)-1);
  let plate=textureLoad(lightField,address,0);
  if(plate.a==0.){return 1.;}
  let n=(plate.rg*255.-128.)/127.;
  let prior=dot(n,normalize(view.previousEye.xyz-point).xz);
  let next=-dot(n,ray.xz);
  if(prior<=0.||next<=prior){return 1.;}
  let inset=min(p.y-12.*plate.b,12.*plate.a-p.y);
  return mix(1.,plateReturn(next)/plateReturn(prior),fade*smoothstep(-.05,.08,inset));
}

// Project from the actual point of reflection into the last completed
// lens. A wheel in front of the contact patch cannot be a hit. A failed
// depth crossing or a hit off frame leaves the solid field in charge.
fn reflectedScene(p:vec3f,ray:vec3f,width:f32,pane:bool)->vec4f{
  if(view.previousLens.z==0.||distance(view.eye.xyz,view.previousEye.xyz)>3.){return vec4f(0.);}
  let start=view.previousClip*vec4f(p-view.previousEye.xyz,1.);
  let slope=view.previousClip*vec4f(ray,0.);
  if(start.w<=0.||slope.w<=.075){return vec4f(0.);}
  let pixels=round(1./view.size.xy);
  let size=(vec2i(pixels)+1)/2;
  let origin=start.xy/start.w;
  // A shop plate can carry the image of an entire cab between two
  // ordinary depth steps. Projected speed is sweep / q.w² pixels/m.
  let plate=pane&&width<.004;
  var sweep=0.;
  if(plate){sweep=.5*length((slope.xy-origin*slope.w)*pixels)*start.w;}
  var low=0.;
  var high=0.;
  var t=.12;
  var centre=vec4f(0.);
  var sampleAt=vec2f(0.);
  var gap=0.;
  var refine=0;
  for(var i=0;i<select(22,44,plate);i++){
    let q=start+t*slope;
    let ndc=q.xy/q.w;
    if(t>36.||any(abs(ndc)>=vec2f(1.))){break;}
    let at=(.5+vec2f(.5,-.5)*ndc)*pixels;
    let seen=viewSample(vec2i(.5*at+.25),size);
    if(q.w>=seen.w&&seen.w>start.w+.064){
      centre=seen;
      sampleAt=at;
      gap=q.w-seen.w;
      high=t;
    }else{low=t;}
    if(high>0.){
      if(refine>=5){break;}
      refine++;
      t=.5*(low+high);
    }else if(plate&&t>1.){
      // Shorter steps only while traversing detail on screen. Land
      // just beyond a visible surface instead of jumping over it.
      let stride=max(.105*t+.065,9.*q.w*q.w/max(.001,sweep));
      var advance=min(.37*t+.13,stride);
      if(seen.w>q.w){advance=min(advance,max(.065,(seen.w-q.w+.022)/slope.w));}
      t+=advance;
    }else{t=t*1.37+.13;}
  }
  if(high==0.){return vec4f(0.);}
  let uv=sampleAt*view.size.xy;
  let travel=length((uv-.5-vec2f(.5,-.5)*origin)*pixels);
  let margin=max(abs(uv.x-.5),abs(uv.y-.5));
  let trust=smoothstep(2.,7.,travel)*(1.-smoothstep(.435,.498,margin))*
    (1.-smoothstep(.038+.004*high,.115+.017*high,gap))*(1.-smoothstep(26.,36.,high));
  if(trust<=.01){return vec4f(0.);}
  // Integrate the projected cone on the surface it reached. Keep the
  // colour of a passing sleeve separate from the shop several metres back.
  let radius=clamp(width*high/(centre.w*view.size.z)*.24,.6,4.);
  let pos=sampleAt*.5+.25;
  var colour=centre.rgb*2.;
  var total=2.;
  let a=vec2f(.91,.414)*radius;
  for(var i=0;i<4;i++){
    let d=select(a,vec2f(a.y,-a.x),(i&2)!=0)*select(1.,-1.,(i&1)!=0);
    let tap=viewSample(vec2i(pos+d),size);
    let keep=1.-smoothstep(.048,.18+.028*high,abs(tap.w-centre.w));
    colour+=tap.rgb*keep;
    total+=keep;
  }
  var confidence=trust;
  if(pane){confidence*=plateTransfer(p+ray*high,ray);}
  return vec4f(colour/total,confidence);
}

// The coarse first hit locates the range. Intersect the ray with the
// actual plane before deciding which side of the sill, mullion or meeting
// rail it falls on. The beam broadens with both distance and roughness.
fn aperturePair(x:vec4f)->vec2f{
  return round(x.rb*255.)+256.*round(x.ga*255.);
}
fn oppositeWindow(p:vec3f,ray:vec3f,cone:f32,light:vec3f,sky:vec3f,wall:vec3f)->vec3f{
  let cell=vec3i(clamp(p+ray*.42,vec3f(0.),vec3f(63.,31.,63.)));
  let address=vec3i(cell.x+(cell.y%2)*64,cell.z,145+cell.y/2);
  let pair=vec2i(aperturePair(textureLoad(frontages,address,0)));
  let blur=clamp(cone,.019,.24);
  for(var j=0;j<2;j++){
    let id=pair[j]-1;
    if(id<0){break;}
    let start=vec3i(4*(id%32),(id/32)%64,161+id/2048);
    let centre=aperturePair(textureLoad(frontages,start,0))/512.-16.;
    let data=textureLoad(frontages,start+vec3i(1,0,0),0);
    let axis=normalize(data.ba*255.-128.);
    let n=vec2f(-axis.y,axis.x);
    let cosine=dot(ray.xz,n);
    if(abs(cosine)<.12){continue;}
    let t=dot(centre-p.xz,n)/cosine;
    if(t<-.55||t>1.72){continue;}
    let size=aperturePair(textureLoad(frontages,start+vec3i(2,0,0),0))/512.;
    let hit=p+ray*t;
    let uv=vec2f(dot(hit.xz-centre,axis),hit.y-(aperturePair(data).x/512.-16.));
    let edge=.5*size-abs(uv);
    if(min(edge.x,edge.y)<-blur){continue;}
    let frame=round(textureLoad(frontages,start+vec3i(3,0,0),0)*255.);
    let rise=frame.b/255.*size.y;
    let x=2.*uv.x/size.x;
    let head=.5*size.y-rise*(1.-sqrt(saturate(1.-x*x)))-uv.y;
    let inset=min(head,min(edge.x,edge.y));
    let span=size/max(vec2f(1.),frame.rg);
    let dist=abs(fract((uv+.5*size)/span+.5)-.5)*span;
    var seam=min(dist.x,dist.y);
    if(frame.a==1.){seam=min(seam,abs(uv.y)-.026);}
    let radius=select(.014,.048,frame.a>=2.);
    var lead=0.;
    if(frame.a>=2.){
      // Leaded rows and the stone transoms have separate pitches.
      let came=abs(fract((uv.x+.5*size.x)*3./span.x+.5)-.5)*span.x/3.;
      // The tent integrates to the full 14 mm came width even when
      // a single projected sample spans several centimetres.
      let band=1./(blur+.007);
      lead=max(0.,1.-min(came,dist.y)*band)*(.014*band);
      seam=dist.x;
      if(frame.a>2.){
        let pitch=size.y/(frame.a-1.);
        seam=min(seam,abs(fract((uv.y+.5*size.y)/pitch+.28)-.5)*pitch);
      }
    }
    let bar=(1.-smoothstep(radius-blur,radius+blur,seam))*min(1.,radius/blur);
    let trim=1.-smoothstep(.046-blur,.046+blur,inset);
    let glass=sky*(.085+.56*plateReturn(abs(cosine)))+(.17*light+.12*sky)*lead;
    let joinery=light*vec3f(.37,.34,.28);
    let surface=mix(glass,joinery,max(bar,trim));
    return mix(wall,surface,smoothstep(-blur,blur,inset));
  }
  return wall;
}

// Gather a tetrahedron about the first hit. Its alpha gradient gives the
// opposite face normal, its premultiplied colour averages a wider patch
// for a rougher receiver. Fade inside the area common to successive grids.
fn streetSolids(result:vec3f,p:vec3f,ray:vec3f,width:f32,cloud:f32)->vec3f{
  var weight=1.-smoothstep(15.,24.,length(p-view.eye.xyz));
  if(weight<=.01){return result;}
  var reach=mix(.92,.3,localWeight(p));
  var hit=streetRay(p,ray,24.,&reach);
  if(hit.a==0.){return result;}
  // A partly filled cell may contain just the lip of a shelf. Continue
  // through it to the goods and lining. Premultiplied coverage keeps
  // the opening between two slats without a false bright contour.
  let coverage=localWeight(p+ray*reach)*(1.-smoothstep(6.,8.,reach));
  if(coverage>.01){
    var layer=vec4f(0.);
    for(var i=0;i<5;i++){
      let at=p+ray*(reach+.082+.192*f32(i));
      layer+=(1.-layer.a)*localHit(at);
      if(layer.a>.98){break;}
    }
    let opacity=mix(hit.a,layer.a,coverage);
    hit=vec4f(mix(hit.rgb*hit.a,layer.rgb,coverage)/max(.001,opacity),opacity);
  }
  let point=p+ray*reach;
  let site=point-view.streetOrigin.xyz;
  let edge=length(point.xz-view.eye.xz);
  weight*=hit.a*(1.-smoothstep(21.,26.,edge))*(1.-smoothstep(19.,24.,reach));
  let fine=localWeight(point)*(1.-smoothstep(7.,10.,reach));
  let radius=mix(.22,.115,fine)*(1.+min(1.2,width*reach));
  let offset=vec2f(radius,-radius);
  let a=reflectionSample(point+offset.xxx,fine);
  let b=reflectionSample(point+offset.xyy,fine);
  let c=reflectionSample(point+offset.yxy,fine);
  let d=reflectionSample(point+offset.yyx,fine);
  let sum=a+b+c+d;
  let axis=(b.a+c.a+d.a-a.a)-2.*vec3f(b.a,c.a,d.a);
  let normal=normalize(axis-ray*(.42+max(0.,dot(axis,ray))));
  let tint=(sum.rgb+hit.rgb)/(sum.a+1.);
  let face=site+.68*normal;
  let uv=vec3f(clamp(face.xz,vec2f(.5),vec2f(63.5)),128.5+clamp(face.y,0.,15.))/vec3f(128.,64.,163.);
  let lobes=textureSampleLevel(frontages,glassSampler,uv,0.);
  let access=1.-lobes.r*(.71-.42*lobes.a)*(1.-smoothstep(12.,15.,face.y));
  let sunward=saturate(dot(normal,view.sun.xyz));
  var beam=cloud*sunward;
  if(beam>0.){
    let q=(view.light*vec4f(point+.24*normal,1.)).xyz;
    let shadow=textureSampleCompareLevel(street,compare,q.xy*vec2f(.5,-.5)+.5,q.z-.00065);
    beam*=mix(shadow,1.,streetBorder(q));
  }
  let hemisphere=mix(view.bounce.rgb,view.ambient.rgb,.5+.5*normal.y);
  let diffuse=nearIrradiance(point,normal,normal,length(point-view.eye.xyz),hemisphere*access,hemisphere,cloud);
  let incident=diffuse+view.direct.rgb*(.78*beam);
  var wall=tint*incident;
  if(width<.02&&reach>1.){
    wall=oppositeWindow(site,ray,width*reach,incident,view.skyLight.rgb*access,wall);
  }
  return mix(result,wall,weight);
}

fn streetImage(result:vec3f,p:vec3f,n:vec3f,ray:vec3f,clarity:f32,width:f32,cloud:f32)->vec3f{
  let weight=clarity*view.streetOrigin.w*(1.-smoothstep(24.,40.,distance(p,view.eye.xyz)));
  if(weight<=.02){return result;}
  let scene=reflectedScene(p+.014*n,ray,width,abs(n.y)<.15);
  if(scene.a>=.995){return mix(result,scene.rgb,weight);}
  let solids=streetSolids(result,p+.22*n,ray,width,cloud);
  return mix(result,mix(solids,scene.rgb,scene.a),weight);
}
