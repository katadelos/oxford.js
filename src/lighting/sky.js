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

// Tile four octaves in a 256 KiB volume. Trilinear reads let adjacent
// slices share the same curls, including along the light ray.
function cloudNoise(){
  const n=64, bytes=new Uint8Array(n*n*n)
  let seed=7159
  for(let step=8;step>=1;step/=2){
    const width=n/step,mask=width-1
    const field=Float32Array.from({length:width**3},()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    })
    const weight=Array.from({length:step},(_,i)=>{
      const t=i/step
      return t*t*(3-2*t)
    })
    function row(x,y,z){
      const start=((z&mask)*width+(y&mask))*width,i=Math.floor(x/step)
      const a=field[start+i],b=field[start+((i+1)&mask)]
      return a+(b-a)*weight[x%step]
    }
    let index=0
    for(let z=0;z<n;z++)for(let y=0;y<n;y++){
      const j=Math.floor(y/step),k=Math.floor(z/step),v=weight[y%step],w=weight[z%step]
      for(let x=0;x<n;x++){
        const a=row(x,j,k)*(1-v)+row(x,j+1,k)*v
        const b=row(x,j,k+1)*(1-v)+row(x,j+1,k+1)*v
        bytes[index++]+=Math.round((a+(b-a)*w)*17*step)
      }
    }
  }
  const texture=new THREE.Data3DTexture(bytes,n,n,n)
  texture.format=THREE.RedFormat
  texture.wrapS=texture.wrapT=texture.wrapR=THREE.RepeatWrapping
  texture.magFilter=texture.minFilter=THREE.LinearFilter
  texture.needsUpdate=true
  return texture
}

const fragmentShader=`
  varying vec3 ray;
  uniform vec3 sunDir, horizon, zenith, sunColor;
  uniform float cloud, haze, windTime, dusk, night;

  uniform float detail,snow,storm;
  uniform vec4 flash;
  ${cloudField}
  ${auroraField}

  uniform highp sampler3D vapour;
  float turbulence(vec3 p){
    return textureLod(vapour,p,0.).r-.5;
  }

  // A common condensation level gives each bank a flat, shaded base.
  // Smaller lobes erode the surface and shear as the cloud grows.
  float massAt(vec3 p){
    vec3 q=p*.61+vec3(0.,0.,windTime*.003);
    float lumps=turbulence(q);
    float curls=turbulence(q.zxy*3.37+.38*lumps);
    return .72*(bank(p.xy)-.47)+.30*lumps+.16*curls
           -.68*p.z*p.z-.085*exp(-p.z*30.);
  }
  vec4 cumulus(vec2 base,vec3 d,vec3 lit,float glow){
    float path=inversesqrt(.10+d.y*d.y);
    vec3 run=vec3(d.xz*.43*path,.54);
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    // Performance modes have no temporal resolve. Vary their sample
    // positions smoothly in cloud space to avoid screen-door noise.
    float offset=.5+turbulence(vec3(base*.31,0.));
    vec3 light=vec3(sunDir.xz,max(.08,sunDir.y));
    vec4 result=vec4(0.);
    vec3 shade=.34*zenith+.18*horizon;
    float steps=detail>.5?14.:8.;
    for(int i=0;i<14;i++){
      if(float(i)>=steps||result.a>.992)break;
      float phase=detail>.5?.16+.68*fract(jitter+float(i)*.618034):offset;
      vec3 p=vec3(base,0.)+run*((float(i)+phase)/steps);
      float mass=massAt(p);
      if(mass<-.06)continue;
      mass+=.082*turbulence(p*7.4)+.042*turbulence(p.yzx*17.1);
      float density=smoothstep(-.044,.097,mass);
      if(density<=0.)continue;
      float alpha=1.-exp2(-density*12.*path/steps);
      // Short-range self-shadowing resolves sunlit rims. A second
      // sample catches shadows cast by neighbouring towers at low sun.
      float shadow=max(0.,massAt(p+light*.105)+.025);
      if(detail>.5)shadow+=.66*max(0.,massAt(p+light*.29)+.02);
      float beam=exp2(-13.*shadow-3.*max(0.,mass));
      vec3 c=mix(shade,lit,.07+.47*p.z+.64*beam);
      c+=lit*(.12+1.45*glow)*beam*(1.-.7*density);
      result+=(1.-result.a)*alpha*vec4(c,1.);
    }
    return result;
  }

  // Closed skies have a broad luminous sheet above a lower, faster
  // scud layer. Long slanted veils below the darkest cells suggest rain.
  vec3 deck(vec2 p,vec3 d,float glow){
    float wet=smoothstep(.5,.72,haze)*(1.-snow);
    vec3 q=vec3(p*.081,windTime*.002);
    float cell=turbulence(q);
    q.xy=turn*q.xy*2.6-windTime*vec2(.003,.001)*(1.+storm);
    float folds=turbulence(q+.21*cell);
    float ragged=turbulence(q.yzx*3.2+.17*folds)+.48*turbulence(q*9.3);
    ragged*=smoothstep(.03,.51,d.y);
    float low=smoothstep(-.24,.34,.88*cell+folds+.42*ragged);
    float value=.54-1.2*cell-.53*folds-.21*ragged+.41*glow;
    vec3 c=mix(zenith,horizon,clamp(value,0.,1.));
    c*=1.14-(.29+.17*wet+.23*storm)*low;
    vec2 slant=d.xz/max(.1,length(d.xz))+d.y*vec2(.31,.12);
    float curtain=turbulence(vec3(slant*3.,d.y))+.38*turbulence(vec3(slant*14.,d.y));
    c*=1.-wet*(1.-smoothstep(.04,.48,d.y))*.42*smoothstep(-.21,.27,curtain+.45*cell);
    if(storm>.5 && flash.w>0.){
      vec3 offset=d-normalize(flash.xyz-cameraPosition);
      float burst=.34*flash.w/(.42+5.4*dot(offset,offset));
      c+=vec3(.59,.7,1.)*burst*(1.46-.82*low-.64*ragged);
    }
    return c;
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
    float visibility=exp2(-(.054+.135*haze)*path)*fade;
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
    vec2 p=cloudBase(cameraPosition,d,windTime);
    float closed=smoothstep(.78,.98,cloud);
    if(closed>=1.)return mix(sky,deck(p,d,glow),visibility);
    vec3 baseSky=sky;
    if(night>0.){
      vec2 stars=d.xz/(1.+d.y)*370.;
      // Stars use the lattice corner directly, with no interpolation.
      uint cell=lattice(stars);
      cell=(cell^(cell>>16u))*0x85ebca6bu;
      float seed=float(cell^(cell>>13u))*(1./4294967296.);
      float radius=length(fract(stars)-.5);
      float star=step(.989,seed)*(1.-smoothstep(.01,.12,radius))*(seed-.989)*52.;
      // Keep the aurora visible without a bright moon in falling snow.
      sky+=night*visibility*direct*(star+(1.-snow)*sunColor*(disc*2.+halo*.21+glow*.052));
      if(aurora>.5)sky+=visibility*northernLights(d);
    }
    sky+=(1.-night)*sunColor*visibility*(glow*(.18+.24*haze)*(1.-overcast)+direct*(halo+4.2*disc));

    // A wind-stretched, thin upper veil behind the lower broken cloud.
    vec2 drift=windTime*vec2(.009,.003);
    vec2 high=turn*(d.xz/(.22+y)-drift*.22);
    float sweep=turbulence(vec3(high*.41,1.));
    vec3 filament=vec3(high*vec2(.52,2.7),.34)+.42*sweep;
    float veil=sweep+turbulence(filament)+.55*turbulence(filament*3.7);
    vec3 lit=mix(vec3(1.),sunColor,.5+.38*lowSun)*(1.-.73*dusk);
    lit=mix(lit,vec3(.072,.096,.15),night);
    sky=mix(sky,lit,visibility*(.14+.16*cloud)*smoothstep(.04,.54,veil));

    if(cloud<=.04 && haze<=.80)return sky;
    float mist=smoothstep(.80,.93,haze)*(1.-smoothstep(.70,.92,cloud));
    float cover=visibility*smoothstep(.04,.23,cloud);
    vec3 bank=sky;
    if(mist<1. && cover>0.){
      if(night<1.){
        vec4 cloudLight=cumulus(p,d,lit,glow);
        bank=mix(sky,sky*(1.-cloudLight.a)+cloudLight.rgb,cover);
      }
      if(night>0.){
        // Thin broken cloud in moonlight, including gaps for the aurora.
        float depth=massAt(vec3(p,.12))+.34*(cloud-.42);
        float coverage=smoothstep(-.092,.12,depth);
        float edge=1.-smoothstep(-.04,.18,depth);
        vec3 moonlit=.48*zenith+.42*horizon+lit*(.07+.23*edge+.42*glow);
        bank=mix(bank,mix(sky,moonlit,coverage*cover),night);
      }
    }
    if(mist>0.){
      float vapourDensity=turbulence(vec3(p*.16,windTime*.002));
      bank=mix(bank,mix(horizon,sky,visibility*(.71+.53*vapourDensity)),mist);
    }
    if(closed>0.)bank=mix(bank,mix(baseSky,deck(p,d,glow),visibility),closed);
    return bank;
  }

  void main() {
    gl_FragColor=vec4(daylight(normalize(ray)),1.);
    #include <colorspace_fragment>
    // Sub-code-value dither for smooth gradients on eight-bit displays.
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    gl_FragColor.rgb+=(grain-.5)/255.;
  }`;

export function addSky(scene,{skyDirection,horizon,zenith,sunColor,cloud,haze,windTime,dusk,night,detail,snow,aurora,curtains,storm,flash}) {
  const material=new THREE.ShaderMaterial({
    uniforms:{vapour:{value:cloudNoise()},sunDir:skyDirection,horizon,zenith,sunColor,cloud,haze,windTime,dusk,night,detail,snow,aurora,curtains,storm,flash},
    side:THREE.BackSide,depthWrite:false,vertexShader,fragmentShader
  });
  const sky=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),material);
  sky.name='Sky';
  sky.frustumCulled=false;
  sky.renderOrder=100; // Let opaque terrain and buildings reject hidden sky first.
  scene.add(sky);
  return sky;
}
