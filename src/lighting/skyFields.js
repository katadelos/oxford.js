import {angle} from '../survey/southRoads.js'

// The solar disc, distant surfaces and river share the same horizon.
export const horizonField=`
  uniform vec3 horizon,sunColor;
  uniform float cloud,haze,night,sunlight;
  float solarStrength(){
    float power=sunlight*dot(sunColor,vec3(.2126,.7152,.0722));
    return (1.-night)*smoothstep(.045,.48,power);
  }
  vec3 skyHorizon(float forward,float solar){
    float square=forward*forward;
    float shaft=solar*square*square*square*square*(1.-cloud);
    return mix(horizon,sunColor,shaft*.39)*(1.+.22*shaft);
  }
`

// Use radial distance in scene metres. Three's default fog runs after
// display conversion and uses camera Z, which varies as the eye turns.
export const aerialField=`
  ${horizonField}
  uniform vec3 skyDirection;
  uniform float airDensity;
  vec3 aerialLight(vec3 path,vec3 colour,float density){
    float d=length(path);
    float tau=d*airDensity;
    if(tau<.003)return colour;
    float slope=mix(.78,.47,smoothstep(0.,.45,haze));
    float depth=tau*mix(tau,1.,slope*(1.-smoothstep(1.,2.,tau)));
    float forward=clamp(dot(path/d,skyDirection),0.,1.);
    vec3 air=skyHorizon(forward,solarStrength());
    float fade=smoothstep(.60,2.24,d*density);
    return mix(colour,air,max(fade,(1.-exp(-depth))*smoothstep(.003,.018,tau)));
  }
`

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
  // Along the prevailing wind, group the rising cells into moist
  // streets about 2 km long. X projects onto the ground and glass,
  // Y sets the condensation level and depth in the sky.
  vec2 cloudBank(vec2 p){
    vec2 wind=mat2(.949,-.316,.316,.949)*p;
    vec3 moisture=billow(wind*vec2(.16,.31));
    float core=billow(turn*(wind*vec2(.72,1.04)+.41*moisture.yz)).x;
    return vec2(.5*(core+moisture.x)-.06,moisture.x);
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
    return .065*light*smoothstep(.012,.085,d.y)*smoothstep(.01,.31,radius);
  }
`
