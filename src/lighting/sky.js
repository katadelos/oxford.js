import * as THREE from 'three';

// Directions at infinity are the same for the main and reflected cameras.
const vertexShader=`
  varying vec3 ray;
  void main() {
    ray=position;
    vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
    gl_Position=clip.xyww;
  }`;

const fragmentShader=`
  varying vec3 ray;
  uniform vec3 sunDir, horizon, zenith, sunColor;
  uniform float cloud, haze, windTime, dusk, night;

  // One lattice sample provides both density and its analytic gradient.
  // Use integer mixing for repeatable small-scale detail under camera motion.
  vec3 billow(vec2 p) {
    uvec2 i=uvec2(ivec2(floor(p)));
    uvec4 h=(i.x+uvec4(0,1,0,1))*0x27d4eb2du+(i.y+uvec4(0,0,1,1))*0x165667b1u;
    h=(h^(h>>16u))*0x85ebca6bu;
    vec4 v=vec4(h^(h>>13u))*(1./4294967296.);
    vec2 f=fract(p), u=f*f*(3.-2.*f);
    vec2 stepXY=v.yz-v.xx;
    float crossTerm=v.x-v.y-v.z+v.w;
    return vec3(v.x+dot(stepXY,u)+crossTerm*u.x*u.y,
                6.*f*(1.-f)*(stepXY+crossTerm*u.yx));
  }

  vec3 daylight(vec3 d) {
    float y=d.y;
    // Warm forward scattering is strongest just above the skyline.
    float shaft=(1.-night)*pow(clamp(dot(d,sunDir),0.,1.),8.)*(1.-cloud);
    vec3 air=mix(horizon,sunColor,shaft*.39)*(1.+.22*shaft);
    if(y<=0.)return air;
    float overcast=smoothstep(.55,.97,cloud);
    float lowSun=1.-smoothstep(.12,.56,sunDir.y);

    // Increasing optical path toward the skyline washes out both layers.
    float path=(1.-y)/(y+.022);
    float fade=smoothstep(0.,.055,y);
    float clear=exp2(-(.15+.35*haze)*path)*fade;
    float visibility=exp2(-(.061+.29*haze)*path)*fade;
    vec3 sky=mix(air,zenith,clear);

    // Squared chord length retains precision across the half-degree disc.
    vec3 delta=d-sunDir;
    float r2=dot(delta,delta);
    float glow=1./(1.+r2*(22.-14.*haze));
    float halo=.58/(1.+r2*620.)+1.6/(1.+r2*7400.);
    float disc=1.-smoothstep(.000014,.000031,r2);
    float direct=(1.-overcast)*smoothstep(-.02,.05,sunDir.y)*(1.-haze*.87);
    if(night>.5){
      vec2 stars=d.xz/(1.+d.y)*370.;
      float seed=billow(floor(stars)).x;
      float radius=length(fract(stars)-.5);
      float star=step(.989,seed)*(1.-smoothstep(.01,.12,radius))*(seed-.989)*52.;
      sky+=visibility*direct*(star+sunColor*(disc*2.+halo*.21+glow*.052));
    }else sky+=sunColor*visibility*(glow*(.18+.24*haze)+direct*(halo+4.2*disc));

    // A wind-stretched, thin upper veil behind the lower broken cloud.
    const mat2 turn=mat2(.8,.6,-.6,.8);
    vec2 drift=windTime*vec2(.009,.003);
    vec2 high=turn*(d.xz/(.22+y)-drift*.22);
    float streak=billow(high*vec2(2.3,5.8)+4.7).x;
    float veil=.53*streak+.47*billow(high*vec2(4.2,19.)+streak).x;
    vec3 lit=mix(vec3(1.),sunColor,.5+.38*lowSun)*(1.-.73*dusk);
    lit=mix(lit,vec3(.072,.096,.15),night);
    sky=mix(sky,lit,visibility*cloud*.29*smoothstep(.37,.76,veil));

    // A shallow curved deck foreshortens into banks at the horizon.
    // Rotate successive scales so the lattice has no preferred compass axis.
    vec2 p=d.xz*(2.1/(.145+.855*y))+vec2(5.2,13.8)-drift;
    vec3 a=billow(p);
    p=turn*(p*2.07+.21*a.yz);
    vec3 b=billow(p);
    p=turn*p*2.14;
    vec3 c=billow(p);
    p=turn*p*2.09;
    float detail=.097*billow(p).x+.063*billow(turn*p*2.15).x;
    float density=.42*a.x+.26*b.x+.16*c.x+detail;
    float depth=density-(.742-.47*cloud);
    float coverage=smoothstep(-.066,.073,depth)*smoothstep(0.,.20,cloud);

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
    return mix(sky,mix(cotton,stratus,overcast),coverage*visibility);
  }

  void main() {
    gl_FragColor=vec4(daylight(normalize(ray)),1.);
    #include <colorspace_fragment>
    // Sub-code-value dither for smooth gradients on eight-bit displays.
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    gl_FragColor.rgb+=(grain-.5)/255.;
  }`;

export function addSky(scene,{sunDir,horizon,zenith,sunColor,cloud,haze,windTime,dusk,night}) {
  const material=new THREE.ShaderMaterial({
    uniforms:{sunDir,horizon,zenith,sunColor,cloud,haze,windTime,dusk,night},
    side:THREE.BackSide,depthWrite:false,vertexShader,fragmentShader
  });
  const sky=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),material);
  sky.name='Sky';
  sky.frustumCulled=false;
  sky.renderOrder=100; // Let opaque terrain and buildings reject hidden sky first.
  scene.add(sky);
  return sky;
}
