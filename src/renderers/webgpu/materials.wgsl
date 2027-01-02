// Signed face coordinates on the unit box run from -.5 to .5. Filter
// the eased edge in screen space. Only edge pixels need a tangent frame.
fn easedEdge(n:vec3f,uv:vec2f,size:vec2f,dx:vec3f,dy:vec3f,
             sx:vec2f,sy:vec2f,radius:f32)->vec3f{
  let width=max(.5*size*(abs(sx)+abs(sy)),vec2f(.0001));
  let r=min(vec2f(radius),.23*size);
  let edge=(.5-abs(uv))*size;
  if(all(edge>=r+width)){return n;}
  let amount=(1.-smoothstep(-width,r+width,edge))*min(vec2f(1.),r/width)*sign(uv);
  let u=dx*sy.y-dy*sx.y;
  let v=dy*sx.x-dx*sy.x;
  let weight=amount*inverseSqrt(max(vec2f(dot(u,u),dot(v,v)),vec2f(1e-24)));
  let bend=(weight.x*u+weight.y*v)*sign(sx.x*sy.y-sx.y*sy.x);
  return normalize(n+.73*bend);
}

// A metric surface gradient from the crown height packed in road alpha.
fn cobbleNormal(n:vec3f,dx:vec3f,dy:vec3f,slope:vec2f)->vec3f{
  let u=cross(dy,n);
  let v=cross(n,dx);
  let area=dot(dx,u);
  let rise=(slope.x*u+slope.y*v)*sign(area)/max(abs(area),1e-9);
  return normalize(n-rise*inverseSqrt(1.+3.*dot(rise,rise)));
}

fn schlickWeight(c:f32)->f32{
  let x=1.-saturate(c);
  let x2=x*x;
  return x2*x2*x;
}

// view.direct is the irradiance of a white Lambertian divided by pi.
// The same pi cancels out of the GGX distribution. The two broad sky
// and ground lobes use the existing local irradiance for sky occlusion.
fn physicalLight(p:vec3f,base:vec3f,n:vec3f,eye:vec3f,ambient:vec3f,direct:vec3f,
                 incidence:f32,roughness:f32,id:f32,wet:f32,road:f32,footprint:f32,variance:f32,probe:Probe,openSky:f32,cloud:f32)->vec3f{
  let iron=id==3.;
  let brass=id==5.||id==20.;
  let enamel=id==21.||id==25.||id==26.||id==28.;
  let conductor=select(select(select(0.,.36,iron),.86,brass),.31,id==6.||id==15.);
  let metalTint=select(vec3f(.28,.27,.26),mix(vec3f(.85,.54,.21),base,.42),brass);
  let f0=mix(vec3f(mix(.04,.021,wet)),metalTint,conductor);
  // Broaden highlights when a pixel spans more than one surface feature.
  let rough=clamp(max(roughness,.21+.38*smoothstep(.008,.095,footprint)),.21,1.);
  // Convolve the GGX width with unresolved relief. Cap the variance so
  // silhouettes cannot turn a smooth surface completely matte.
  let width=rough*rough;
  let a=sqrt(min(1.,width*width+variance));
  // The water spans the joints where it gathers. Keep the substrate's
  // rough specular lobe for the direct beam, but integrate the street
  // over the much smaller cone given by the slope of the water itself.
  // A shallow pool on compacted road metal is level while still
  // occupying only part of the footprint. Fresnel uses that share once.
  let limits=mix(vec2f(.14,.78),vec2f(.18,.46),road);
  let continuous=smoothstep(limits.x,limits.y,wet);
  let level=.955*continuous;
  var waterNormal=mix(n,vec3f(0.,1.,0.),level);
  if(continuous>.15&&view.weather.z>0.&&footprint<.06){
    let rings=ripple(p.xz*2.1,view.size.w);
    let wave=.022*view.weather.z*continuous*(1.-smoothstep(.013,.06,footprint));
    waterNormal+=wave*vec3f(rings.x,0.,rings.y);
  }
  let filmNormal=normalize(waterNormal);
  let nv=clamp(dot(filmNormal,eye),.001,1.);
  let grazing=schlickWeight(nv);
  // The diffuse pigment includes light scattered between grains.
  // Only the smooth part of a dry face can return a street image.
  let coat=select(1.-smoothstep(.38,.83,sqrt(a)),1.,conductor>0.||enamel);
  let dry=coat*(f0+(max(vec3f(1.-rough),f0)-f0)*grazing);
  let fresnel=mix(dry,vec3f(.021+.979*grazing),wet*(1.-conductor));
  let cone=mix(a,mix(.115,.016,continuous)+.075*sqrt(variance),continuous);
  let ray=reflect(-eye,filmNormal);
  let sky=smoothstep(-.12-cone,.12+cone,ray.y);
  // Broad lobes see the local hemisphere. Only polished faces pick up
  // a distinct image of the sky between the opposite roofs.
  let visibility=openSky*(.38+.62*probe.sky);
  let vault=mix(ambient,view.skyLight.rgb*visibility,.8-.58*cone);
  var environment=mix(ambient*.67,vault,sky);
  if(wet>.05||conductor>0.||enamel){
    let mask=skylineMask(probe,ray,.1+.48*cone);
    let facade=ambient*(.19+.81*probe.albedo);
    // A damp crown has a broad highlight, but only a continuous film
    // can resolve the opposite wall. Count its projected reflectance.
    let polish=max(continuous,select(conductor,.91,enamel)*(1.-smoothstep(.12,.45,a)));
    let detail=polish*smoothstep(.003,.014,polish*max(fresnel.r,fresnel.g));
    if(detail>.02&&sky>0.){
      environment=mix(environment,reflectedSky(p,ray,detail)*openSky,detail*sky);
    }
    environment=mix(environment,facade,mask*sky*max(wet,conductor));
    environment=streetImage(environment,p,filmNormal,ray,detail,cone,cloud);
  }
  let diffuse=base*(1.-conductor);
  var light=ambient*diffuse*(1.-fresnel)+environment*fresnel*(1.-.43*cone);
  if(incidence>0.){
    let halfRay=eye+view.sun.xyz;
    let halfway=halfRay*inverseSqrt(max(dot(halfRay,halfRay),1e-7));
    let nh=saturate(dot(filmNormal,halfway));
    let a2=a*a;
    let denom=1.+nh*nh*(a2-1.);
    let distribution=a2/(denom*denom);
    // Height-correlated Smith masking with a linear fit to each root.
    let masking=.5/max(.0001,mix(2.*nv*incidence,nv+incidence,a));
    let f=mix(coat,1.,wet)*(f0+(1.-f0)*schlickWeight(dot(eye,halfway)));
    light+=direct*(diffuse*(1.-f)+f*(distribution*masking));
  }
  return light;
}
