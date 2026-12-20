import * as THREE from 'three';
import {angle} from '../survey/southRoads.js'

// Directions at infinity are the same for the main and reflected cameras.
const vertexShader=`
  varying vec3 ray;
  void main() {
    ray=position;
    vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
    // Parallel rays see one point on the horizon across the whole sheet.
    if(isOrthographic){
      ray=-vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);
      clip=vec4(position,1.);
    }
    gl_Position=clip.xyww;
  }`;

// Project the visible deck and its shadow into the same wind field.
// The curved base limits the path length at grazing angles.
export const cloudField=`
  // One lattice sample provides both density and its analytic gradient.
  // Use integer mixing for repeatable small-scale detail under camera motion.
  const uint east=0x27d4eb2du,south=0x165667b1u;
  uint lattice(vec2 p){
    uvec2 i=uvec2(ivec2(floor(p)));
    return i.x*east+i.y*south;
  }
  vec3 billow(vec2 p) {
    uvec4 h=lattice(p)+uvec4(0u,east,south,east+south);
    h=(h^(h>>16u))*0x85ebca6bu;
    vec4 v=vec4(h^(h>>13u))*(1./4294967296.);
    vec2 f=fract(p), u=f*f*(3.-2.*f);
    vec2 stepXY=v.yz-v.xx;
    float crossTerm=v.x-v.y-v.z+v.w;
    return vec3(v.x+dot(stepXY,u)+crossTerm*u.x*u.y,
                6.*f*(1.-f)*(stepXY+crossTerm*u.yx));
  }

  const mat2 turn=mat2(.8,.6,-.6,.8);
  vec2 cloudBase(vec3 start,vec3 dir,float time){
    float path=max(140.,850.-start.y)/sqrt(.014+dir.y*dir.y);
    return (start.xz+dir.xz*path)*.0028+vec2(5.2,13.8)-time*vec2(.009,.003);
  }
  float bank(vec2 p){
    vec3 a=billow(p);
    return .66*a.x+.34*billow(turn*(p*2.13+.15*a.yz)).x;
  }
`

// Tilt the ray columns towards the magnetic zenith. The river samples
// the same panorama as the sky through its rippled reflection vector.
export const auroraField=`
  uniform float aurora;
  uniform sampler2D curtains;
  vec3 northernLights(vec3 d){
    const vec2 north=vec2(${Math.sin(angle)},${-Math.cos(angle)});
    vec2 p=vec2(dot(d.xz,vec2(-north.y,north.x)),dot(d.xz,north)+.27*d.y);
    float radius=length(p);
    if(radius<.01||d.y<=0.)return vec3(0.);
    vec2 uv=vec2(.5+atan(p.x,p.y)/6.2831853,atan(d.y,radius)/1.5707963);
    vec3 light=textureLod(curtains,uv,.9).rgb;
    light+=.49*textureLod(curtains,uv,3.).rgb+.40*textureLod(curtains,uv,5.).rgb;
    return light*smoothstep(.012,.085,d.y)*smoothstep(.01,.31,radius);
  }
`

const fragmentShader=`
  varying vec3 ray;
  uniform vec3 sunDir, horizon, zenith, sunColor;
  uniform float cloud, haze, windTime, dusk, night;

  uniform float detail,snow,storm;
  uniform vec4 flash;
  ${cloudField}
  ${auroraField}

  // Integrate through a shallow layer of cumulus. The base is nearly
  // level. The denser parts of a bank grow taller and shade their bases.
  vec4 cumulus(vec2 base,vec3 d,vec3 lit,float glow){
    vec2 run=d.xz*(.39/sqrt(.065+d.y*d.y));
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    vec2 light=sunDir.xz*(.16/max(.24,sunDir.y));
    vec4 result=vec4(0.);
    vec3 shade=.22*zenith+.24*horizon+vec3(.045,.055,.07)*(1.-dusk);
    for(int i=0;i<13;i++){
      float h=(float(i)+jitter)/13.;
      vec2 p=base+h*run;
      float large=bank(p);
      // Cut the billows at different heights so a thin wisp doesn't
      // stretch vertically through the whole slab.
      vec2 q=turn*p*4.9+vec2(1.25,-1.72)*h;
      vec2 side=vec2(dot(p,vec2(6.3,4.7)),4.1*h+dot(p,vec2(-.86,1.2)));
      float noise=.12*billow(q).x+.082*billow(side).x+.067*billow(turn*q*2.18).x+.041*billow(q*4.64).x;
      float mass=.69*large+noise-.492-.21*h*h-.05*exp(-h*18.);
      float alpha=smoothstep(-.028,.12,mass)*.58;
      if(alpha==0.)continue;
      float occluder=bank(p+light)-.46-.26*h;
      float brightness=.13+.59*h+.37*(1.-smoothstep(-.09,.24,occluder))-.8*mass;
      vec3 c=mix(shade,lit,clamp(brightness,0.,1.));
      c+=lit*glow*(.13+.68*(1.-alpha));
      result+=(1.-result.a)*alpha*vec4(c,1.);
    }
    return result;
  }

  vec3 daylight(vec3 d) {
    float y=d.y;
    // Warm forward scattering is strongest just above the skyline.
    float shaft=(1.-night)*pow(clamp(dot(d,sunDir),0.,1.),8.)*(1.-cloud);
    vec3 air=mix(horizon,sunColor,shaft*.39)*(1.+.22*shaft);
    if(y<=0.)return air;
    float overcast=max(smoothstep(.55,.97,cloud),smoothstep(.6,.9,haze));
    float lowSun=1.-smoothstep(.12,.56,sunDir.y);

    // Increasing optical path toward the skyline washes out both layers.
    float path=(1.-y)/(y+.022);
    float fade=smoothstep(0.,.055,y);
    float clear=exp2(-(.15+.35*haze)*path)*fade;
    float visibility=exp2(-(.061+.29*haze)*path)*fade;
    vec3 sky=mix(air,zenith,clear);
    // Blue skylight at intermediate elevations, fading to the warm
    // aerosol layer near the horizon and a darker blue overhead.
    float blue=clear*(1.-clear)*(1.-overcast)*(1.-dusk);
    sky+=blue*vec3(-.24,.14,.32);

    // Squared chord length retains precision across the half-degree disc.
    vec3 delta=d-sunDir;
    float r2=dot(delta,delta);
    float glow=1./(1.+r2*(22.-14.*haze));
    float halo=.58/(1.+r2*620.)+1.6/(1.+r2*7400.);
    float disc=1.-smoothstep(.000014,.000031,r2);
    float direct=(1.-overcast)*smoothstep(-.02,.05,sunDir.y)*(1.-haze*.87);
    if(night>.5){
      vec2 stars=d.xz/(1.+d.y)*370.;
      // Stars use the lattice corner directly, with no interpolation.
      uint cell=lattice(stars);
      cell=(cell^(cell>>16u))*0x85ebca6bu;
      float seed=float(cell^(cell>>13u))*(1./4294967296.);
      float radius=length(fract(stars)-.5);
      float star=step(.989,seed)*(1.-smoothstep(.01,.12,radius))*(seed-.989)*52.;
      // In snow the shadow projector points straight up for shelter.
      sky+=visibility*direct*(star+(1.-snow)*sunColor*(disc*2.+halo*.21+glow*.052));
      if(aurora>.5)sky+=visibility*northernLights(d);
    }else sky+=sunColor*visibility*(glow*(.18+.24*haze)+direct*(halo+4.2*disc));

    // A wind-stretched, thin upper veil behind the lower broken cloud.
    vec2 drift=windTime*vec2(.009,.003);
    vec2 high=turn*(d.xz/(.22+y)-drift*.22);
    float streak=billow(high*vec2(2.3,5.8)+4.7).x;
    float veil=.4*streak+.36*billow(high*vec2(4.2,19.)+streak).x+.24*billow(high*vec2(12.,43.)+streak).x;
    vec3 lit=mix(vec3(1.),sunColor,.5+.38*lowSun)*(1.-.73*dusk);
    lit=mix(lit,vec3(.072,.096,.15),night);
    sky=mix(sky,lit,visibility*(.045+.10*cloud)*smoothstep(.4,.76,veil));

    // A shallow curved deck foreshortens into banks at the horizon.
    // Rotate successive scales so the lattice has no preferred compass axis.
    if(cloud<.1)return sky;
    if(haze>.9)return mix(sky,horizon,.44);
    vec2 p=cloudBase(cameraPosition,d,windTime);
    if(detail>.5 && cloud<.55 && night<.5){
      vec4 bankLight=cumulus(p,d,lit,glow);
      return mix(sky,sky*(1.-bankLight.a)+bankLight.rgb,visibility);
    }
    vec3 a=billow(p);
    p=turn*(p*2.07+.21*a.yz);
    vec3 b=billow(p);
    p=turn*p*2.14;
    vec3 c=billow(p);
    p=turn*p*2.09;
    float small=.097*billow(p).x+.063*billow(turn*p*2.15).x;
    float density=.42*a.x+.26*b.x+.16*c.x+small;
    float depth=density-(.742-.47*cloud);
    float coverage=smoothstep(-.066,.073,depth);

    // Light the sunward slopes and the thin, translucent edges. Under a
    // closed deck the source broadens and the silver lining disappears.
    vec2 slope=.82*a.yz+(.61*b.yz+.42*c.yz*turn)*turn;
    vec2 toSun=.85*sunDir.xz-(.63+.65*sunDir.y)*d.xz;
    float face=smoothstep(-.62,.62,-dot(slope,toSun));
    float edge=1.-smoothstep(-.04,.18,depth);
    vec3 shade=.34*zenith+.27*horizon+vec3(.10,.10,.12)*(1.-dusk);
    vec3 cotton=mix(shade,lit,.10+.46*face+.40*edge);
    cotton+=sunColor*(.07+.4*edge)*glow*(1.-.8*dusk);
    cotton=mix(cotton,cotton*.35,night);
    vec3 stratus=mix(zenith,horizon,clamp(.91-.86*density+.19*face+.26*glow,0.,1.));
    if(storm>.5){
      // Ragged banks catch the discharge from within the cloud.
      stratus*=.52+.76*face+.9*edge;
      vec3 offset=d-normalize(flash.xyz-cameraPosition);
      float burst=.34*flash.w/(.42+5.4*dot(offset,offset));
      stratus+=vec3(.59,.7,1.)*burst*(.53+.78*face+.54*edge);
      sky+=vec3(.54,.65,1.)*burst*.48;
    }
    return mix(sky,mix(cotton,stratus,overcast),coverage*visibility);
  }

  void main() {
    gl_FragColor=vec4(daylight(normalize(ray)),1.);
    #include <colorspace_fragment>
    // Sub-code-value dither for smooth gradients on eight-bit displays.
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    gl_FragColor.rgb+=(grain-.5)/255.;
  }`;

export function addSky(scene,{sunDir,horizon,zenith,sunColor,cloud,haze,windTime,dusk,night,detail,snow,aurora,curtains,storm,flash}) {
  const material=new THREE.ShaderMaterial({
    uniforms:{sunDir,horizon,zenith,sunColor,cloud,haze,windTime,dusk,night,detail,snow,aurora,curtains,storm,flash},
    side:THREE.BackSide,depthWrite:false,vertexShader,fragmentShader
  });
  const sky=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),material);
  sky.name='Sky';
  sky.frustumCulled=false;
  sky.renderOrder=100; // Let opaque terrain and buildings reject hidden sky first.
  scene.add(sky);
  return sky;
}
