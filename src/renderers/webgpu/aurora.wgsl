// The folded arcs extend beyond both ends of the panorama so a curl
// crossing north's opposite meridian can contribute on either side.
@group(0) @binding(26) var curtains:texture_2d<f32>;
@group(0) @binding(27) var curtainSampler:sampler;
override curtainWidth:f32=3072.;

struct Curtain {
  @builtin(position) clip:vec4f,
  @location(0) emission:vec4f,
  @location(1) polar:vec2f,
}

@vertex fn curtainVertex(@builtin(vertex_index) vertex:u32,@builtin(instance_index) instance:u32)->Curtain{
  let layer=f32(instance);
  let t=view.weather.w*.045;
  let az=(f32(vertex>>1u)/curtainWidth-.5)*7.;
  let a=az+layer*2.34;
  let arc=vec2f(cos(a),sin(a));
  let drift=vec2f(.38,-.26)*t;
  let swell=billow(arc*2.6+drift);
  let curl=billow(arc*7.3-drift*.72+4.7);
  let ripple=billow(arc*21.+drift*.55);

  // Project the sheets above a curved Earth. Store the horizon at
  // texture row zero for direct lookup by elevation from both passes.
  let bend=.23*sin(3.*a+t)+.39*(swell.x-.5)+.24*(curl.x-.5)+.063*(ripple.x-.5);
  let distanceKm=mix(645.,305.,layer)*exp(bend*(1.+.58*layer));
  let bearing=az+.14*sin(6.*a-t)+.12*(curl.x-.5)+.035*(ripple.x-.5);
  let altitude=select(460.,60.,(vertex&1u)!=0u);
  let elevation=atan2(altitude-distanceKm*distanceKm/(2.*6371.),distanceKm);
  let clip=vec4f(bearing/3.14159265,1.-elevation*4./3.14159265,0.,1.);

  let activeBand=billow(arc*3.7-drift-2.4).x;
  let pulse=billow(arc*16.+drift*1.6).x;
  let ray=billow(arc*92.+drift*3.).x;
  let fine=billow(arc*270.-drift*4.).x;
  let power=(mix(.16,.025,layer)+smoothstep(.26,.92,activeBand)*.82)*(.60+.40*cos(az));
  let silk=.23+.47*pulse+.78*ray*ray+.52*fine*fine;
  return Curtain(clip,vec4f(power,silk,swell.x,pulse),vec2f(elevation,distanceKm));
}

@fragment fn curtainColour(sheet:Curtain)->@location(0) vec4f{
  let d=sheet.polar.y;
  let height=tan(sheet.polar.x)*d+d*d/(2.*6371.);
  let power=sheet.emission.x;
  let silk=sheet.emission.y;
  let wave=sheet.emission.z;
  let pulse=sheet.emission.w;
  let h=(height-(96.+14.*wave-11.*power))*.01;
  let rise=max(h,0.);
  let body=smoothstep(-.085,.065,h)*exp(-rise*(4.85-2.65*pulse));
  let fringe=exp(-abs(h+.022)*19.);
  let high=smoothstep(.14,.78,h)*exp(-rise*(2.18-1.18*wave));
  let green=vec3f(.072,1.,.44)*body;
  let rose=vec3f(1.,.072,.41)*(.72*silk*pulse*fringe+high*(.39+1.42*wave)*(.23+.81*silk));
  return vec4f((green*silk+rose)*power*.60,1.);
}

@fragment fn curtainMip(@builtin(position) p:vec4f)->@location(0) vec4f{
  let uv=p.xy*2./vec2f(textureDimensions(curtains,0));
  return textureSampleLevel(curtains,curtainSampler,uv,0.);
}

fn northernLights(d:vec3f)->vec3f{
  // Survey rotation from southRoads. Tilt the ray columns towards
  // the magnetic zenith before looking up the panorama.
  let north=normalize(vec2f(.235,-.972));
  let p=vec2f(dot(d.xz,vec2f(-north.y,north.x)),dot(d.xz,north)+.27*d.y);
  let radius=length(p);
  if(radius<.01||d.y<=0.){return vec3f(0.);}
  let uv=vec2f(.5+atan2(p.x,p.y)/6.2831853,atan2(d.y,radius)/1.5707963);
  var light=textureSampleLevel(curtains,curtainSampler,uv,.9).rgb;
  light+=.49*textureSampleLevel(curtains,curtainSampler,uv,3.).rgb
        +.40*textureSampleLevel(curtains,curtainSampler,uv,5.).rgb;
  return .065*light*smoothstep(.012,.085,d.y)*smoothstep(.01,.31,radius);
}
