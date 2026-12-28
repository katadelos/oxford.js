// The sky and its projected shadows share the same moving cloud field.
@group(0) @binding(23) var vapour:texture_3d<f32>;
const cloudTurn=mat2x2f(.8,.6,-.6,.8);
fn turbulence(p:vec3f)->f32{
  return textureSampleLevel(vapour,repeatSampler,p,0.).r-.5;
}

// Along the prevailing wind, group the rising cells into moist
// streets about 2 km long. X projects onto the ground and glass,
// Y sets the condensation level and depth in the sky.
fn cloudBank(p:vec2f)->vec2f{
  let wind=mat2x2f(.949,-.316,.316,.949)*p;
  let moisture=billow(wind*vec2f(.16,.31));
  let core=billow(cloudTurn*(wind*vec2f(.72,1.04)+.41*moisture.yz)).x;
  return vec2f(.5*(core+moisture.x)-.06,moisture.x);
}

// Low, deep towers in moist air, higher scraps at the edges of the
// bank. Shear the tops downwind without moving the projected base.
fn massAt(p:vec3f)->f32{
  let xy=p.xy-vec2f(.27,.09)*p.z*p.z;
  let column=cloudBank(xy);
  let height=p.z-.15*(1.-column.y);
  let rise=height*(1.65-.75*column.y);
  let q=vec3f(xy,p.z)*.61+vec3f(0.,0.,view.weather.w*.003);
  let lumps=turbulence(q);
  let curls=turbulence(q.zxy*3.37+.38*lumps);
  return .72*(column.x-.47)+.30*lumps+.16*curls
         -.74*rise*rise-.085*exp(-height*28.);
}
fn cumulus(base:vec2f,d:vec3f,lit:vec3f,glow:f32,pixel:vec2f)->vec4f{
  let path=inverseSqrt(.10+d.y*d.y);
  let run=vec3f(d.xz*.67*path,.84);
  let jitter=fract(52.982*fract(dot(pixel,vec2f(.06711,.00584))));
  // Performance modes have no temporal resolve. Vary their sample
  // positions smoothly in cloud space to avoid screen-door noise.
  let offset=.5+turbulence(vec3f(base*.31,0.));
  let light=vec3f(view.solar.xz,max(.08,view.solar.y));
  var result=vec4f(0.);
  let shade=.34*view.zenith.rgb+.18*view.horizon.rgb;
  let steps=select(8.,14.,view.sunTint.w>.5);
  for(var i=0;i<14;i++){
    if(f32(i)>=steps||result.a>.992){break;}
    let phase=select(offset,.16+.68*fract(jitter+f32(i)*.618034),view.sunTint.w>.5);
    // Keep samples close around the bases, spreading out above them.
    let t=(f32(i)+phase)/steps;
    let p=vec3f(base,0.)+run*t*(.69+.31*t);
    var mass=massAt(p);
    if(mass<-.06){continue;}
    mass+=.082*turbulence(p*7.4)+.042*turbulence(p.yzx*17.1);
    let density=smoothstep(-.044,.135,mass);
    if(density<=0.){continue;}
    let alpha=1.-exp2(-density*(10.+9.*t)*path/steps);
    // Short-range self-shadowing resolves sunlit rims. A second
    // sample catches shadows cast by neighbouring towers at low sun.
    var shadow=max(0.,massAt(p+light*.105)+.025);
    if(view.sunTint.w>.5){shadow+=.66*max(0.,massAt(p+light*.29)+.02);}
    let beam=exp2(-13.*shadow-3.*max(0.,mass));
    var c=mix(shade,lit,.12+.34*p.z+.62*beam);
    c+=lit*(.12+1.45*glow)*beam*(1.-.7*density);
    result+=(1.-result.a)*alpha*vec4f(c,1.);
  }
  return result;
}

// Closed skies have a broad luminous sheet above a lower, faster
// scud layer. Long slanted veils below the darkest cells suggest rain.
fn deck(p:vec2f,d:vec3f,glow:f32)->vec3f{
  let wet=smoothstep(.5,.72,view.solar.w)*(1.-view.weather.x);
  var q=vec3f(p*.081,view.weather.w*.002);
  let cell=turbulence(q);
  q=vec3f(cloudTurn*q.xy*2.6-view.weather.w*vec2f(.003,.001)*(1.+view.direct.w),q.z);
  let folds=turbulence(q+.21*cell);
  var ragged=turbulence(q.yzx*3.2+.17*folds)+.48*turbulence(q*9.3);
  ragged*=smoothstep(.03,.51,d.y);
  let low=smoothstep(-.24,.34,.88*cell+folds+.42*ragged);
  let value=.54-1.2*cell-.53*folds-.21*ragged+.41*glow;
  var c=mix(view.zenith.rgb,view.horizon.rgb,clamp(value,0.,1.));
  c*=1.14-(.29+.17*wet+.23*view.direct.w)*low;
  let slant=d.xz/max(.1,length(d.xz))+d.y*vec2f(.31,.12);
  let curtain=turbulence(vec3f(slant*3.,d.y))+.38*turbulence(vec3f(slant*14.,d.y));
  c*=1.-wet*(1.-smoothstep(.04,.48,d.y))*.42*smoothstep(-.21,.27,curtain+.45*cell);
  if(view.direct.w>.5 && view.flash.w>0.){
    let offset=d-normalize(view.flash.xyz-view.eye.xyz);
    let burst=.34*view.flash.w/(.42+5.4*dot(offset,offset));
    c+=vec3f(.59,.7,1.)*burst*(1.46-.82*low-.64*ragged);
  }
  return c;
}

// RGB contains the molecular and diffuse return, A the aerosol
// return. Apply the Rayleigh and Henyey-Greenstein phase functions
// after filtering so the solar aureole follows the live sun exactly.
fn scatteredSky(d:vec3f,base:vec3f,strength:f32)->vec3f{
  let weight=strength*(1.-view.weather.y)*(1.-view.skyLight.w)
    *(1.-smoothstep(.55,.97,view.zenith.w))*(1.-smoothstep(.6,.9,view.solar.w));
  if(weight<=0.){return base;}
  let angles=sqrt(saturate(vec2f(d.y,view.solar.y)));
  let atlas=vec2f(textureDimensions(roomAtlas,0));
  let coord=(atlas-vec2f(63.5,127.5)+angles*vec2f(63.,31.))/atlas;
  let encoded=textureSampleLevel(roomAtlas,glassSampler,coord,0.);
  let path=encoded*encoded;
  let cosine=clamp(dot(d,view.solar.xyz),-1.,1.);
  let rayleigh=.82+.54*cosine*cosine;
  let g=1.49-1.4*cosine;
  let mie=.51/(g*sqrt(g));
  let sky=1.6*path.rgb*rayleigh+view.sunTint.rgb*path.a*mie;
  return mix(base,sky,.39*weight);
}

fn solarStrength()->f32{
  let sunPower=dot(view.direct.rgb,vec3f(.2126,.7152,.0722))*1.04719755;
  return (1.-view.weather.y)*smoothstep(.045,.48,sunPower);
}
fn skyHorizon(forward:f32,solar:f32)->vec3f{
  let square=forward*forward;
  let shaft=solar*square*square*square*square*(1.-view.zenith.w);
  return mix(view.horizon.rgb,view.sunTint.rgb,shaft*.39)*(1.+.22*shaft);
}
fn daylight(d:vec3f,pixel:vec2f)->vec3f{
  let y=d.y;
  let solar=solarStrength();
  let air=skyHorizon(saturate(dot(d,view.solar.xyz)),solar);
  if(y<=0.){return scatteredSky(d,air,1.);}
  let overcast=max(smoothstep(.55,.97,view.zenith.w),smoothstep(.6,.9,view.solar.w));
  let lowSun=1.-smoothstep(.12,.56,view.solar.y);

  // Increasing optical path toward the skyline washes out both layers.
  let path=(1.-y)/(y+.022);
  let fade=smoothstep(0.,.055,y);
  let clear=exp2(-(.15+.35*view.solar.w)*path)*fade;
  let visibility=exp2(-(.054+.135*view.solar.w)*path)*fade;
  var sky=mix(air,view.zenith.rgb,clear);
  // Blue skylight at intermediate elevations, fading to the warm
  // aerosol layer near the horizon and a darker blue overhead.
  let blue=clear*(1.-clear)*(1.-overcast)*(1.-view.skyLight.w);
  sky=scatteredSky(d,sky+blue*vec3f(-.24,.14,.32),1.);

  // Squared chord length retains precision across the half-degree disc.
  let delta=d-view.solar.xyz;
  let r2=dot(delta,delta);
  let glow=1./(1.+r2*(22.-14.*view.solar.w));
  let halo=.58/(1.+r2*620.)+1.6/(1.+r2*7400.);
  let disc=1.-smoothstep(.000014,.000031,r2);
  let direct=(1.-overcast)*smoothstep(-.02,.05,view.solar.y)*(1.-view.solar.w*.87);
  let p=cloudBase(view.eye.xyz,d,view.weather.w);
  let closed=smoothstep(.78,.98,view.zenith.w);
  if(closed>=1.){return mix(sky,deck(p,d,glow),visibility);}
  let baseSky=sky;
  let night=view.weather.y;
  if(night>0.){
    let stars=d.xz/(1.+d.y)*370.;
    // Stars use the lattice corner directly, with no interpolation.
    let seed=billow(floor(stars)).x;
    let radius=length(fract(stars)-.5);
    let star=select(0.,1.,seed>=.989)*(1.-smoothstep(.01,.12,radius))*(seed-.989)*52.;
    if(view.ambient.w>0.){sky+=visibility*northernLights(d);}
    sky+=night*visibility*direct*(star+(1.-view.weather.x)*view.sunTint.rgb*(disc*2.+halo*.042+glow*.004));
  }
  sky+=solar*view.sunTint.rgb*visibility*(glow*(.18+.24*view.solar.w)*(1.-overcast)+direct*(halo+4.2*disc));

  // A wind-stretched, thin upper veil behind the lower broken cloud.
  let drift=view.weather.w*vec2f(.009,.003);
  let high=cloudTurn*(d.xz/(.22+y)-drift*.22);
  let sweep=turbulence(vec3f(high*.41,1.));
  let filament=vec3f(high*vec2f(.52,2.7),.34)+.42*sweep;
  let veil=sweep+turbulence(filament)+.55*turbulence(filament*3.7);
  var lit=mix(vec3f(1.),view.sunTint.rgb,.5+.38*lowSun)*(1.-.73*view.skyLight.w);
  lit=mix(lit,1.5*view.zenith.rgb+.78*view.horizon.rgb,view.skyLight.w);
  sky=mix(sky,lit,visibility*(.14+.16*view.zenith.w)*smoothstep(.04,.54,veil));

  if(view.zenith.w<=.04 && view.solar.w<=.80){return sky;}
  let mist=smoothstep(.80,.93,view.solar.w)*(1.-smoothstep(.70,.92,view.zenith.w));
  let cover=visibility*smoothstep(.04,.23,view.zenith.w);
  var bank=sky;
  if(mist<1. && cover>0.){
    if(night<1.){
      let cloudLight=cumulus(p,d,lit,glow,pixel);
      bank=mix(sky,sky*(1.-cloudLight.a)+cloudLight.rgb,cover);
    }
    if(night>0.){
      // Thin broken cloud in moonlight.
      let depth=massAt(vec3f(p,.12))+.34*(view.zenith.w-.42);
      let coverage=smoothstep(-.092,.12,depth);
      let edge=1.-smoothstep(-.04,.18,depth);
      let moonlit=.48*view.zenith.rgb+.42*view.horizon.rgb+lit*(.07+.23*edge+.42*glow);
      bank=mix(bank,mix(sky,moonlit,coverage*cover),night);
    }
  }
  if(mist>0.){
    let vapourDensity=turbulence(vec3f(p*.16,view.weather.w*.002));
    bank=mix(bank,mix(view.horizon.rgb,sky,visibility*(.71+.53*vapourDensity)),mist);
  }
  if(closed>0.){bank=mix(bank,mix(baseSky,deck(p,d,glow),visibility),closed);}
  return bank;
}
