import * as T from 'three'
import {profile} from '../engine/profile.js'
import {cloudField} from './skyFields.js'

// Draw thin, folded sheets into one panorama shared by the sky and river.
// A sightline crossing a curl several times accumulates each strand. Extend
// the strips past both ends of the panorama so folds can cross the seam.
const vertexShader=`
  #include <common>
  uniform float windTime;
  varying vec4 emission;
  varying vec2 polar;
  ${cloudField}
  void main(){
    float layer=float(gl_InstanceID);
    float t=windTime*.045;
    float az=position.x*7.;
    float a=az+layer*2.34;
    vec2 arc=vec2(cos(a),sin(a));
    vec2 drift=vec2(.38,-.26)*t;
    vec3 swell=billow(arc*2.6+drift);
    vec3 curl=billow(arc*7.3-drift*.72+4.7);
    vec3 ripple=billow(arc*21.+drift*.55);

    // Project the distant arc just above the curved horizon, with a
    // nearer broken arc above it. Distances and heights are in kilometres.
    float bend=.23*sin(3.*a+t)+.39*(swell.x-.5)+.24*(curl.x-.5)+.063*(ripple.x-.5);
    float rangeKm=mix(645.,305.,layer)*exp(bend*(1.+.58*layer));
    float bearing=az+.14*sin(6.*a-t)+.12*(curl.x-.5)+.035*(ripple.x-.5);
    float altitude=mix(60.,460.,uv.y);
    float elevation=atan(altitude-rangeKm*rangeKm/(2.*6371.),rangeKm);
    polar=vec2(elevation,rangeKm);
    gl_Position=vec4(bearing/PI,elevation*4./PI-1.,0.,1.);

    // Streaks drift along a slower, broader wave of activity.
    float activeBand=billow(arc*3.7-drift-2.4).x;
    float pulse=billow(arc*16.+drift*1.6).x;
    float ray=billow(arc*92.+drift*3.).x;
    float fine=billow(arc*270.-drift*4.).x;
    float power=mix(.16,.025,layer)+smoothstep(.26,.92,activeBand)*.82;
    power*=.60+.40*cos(az);
    float silk=.23+.47*pulse+.78*ray*ray+.52*fine*fine;
    emission=vec4(power,silk,swell.x,pulse);
  }
`

const fragmentShader=`
  varying vec4 emission;
  varying vec2 polar;
  void main(){
    float d=polar.y;
    float height=tan(polar.x)*d+d*d/(2.*6371.);
    float power=emission.x,silk=emission.y,wave=emission.z,pulse=emission.w;
    // The green base is quite sharply cut off. The thinner pink fringe
    // follows it, while the high red glow spreads across adjacent rays.
    float h=(height-(96.+14.*wave-11.*power))*.01;
    float rise=max(h,0.);
    float body=smoothstep(-.085,.065,h)*exp(-rise*(4.85-2.65*pulse));
    float fringe=exp(-abs(h+.022)*19.);
    float high=smoothstep(.14,.78,h)*exp(-rise*(2.18-1.18*wave));
    vec3 green=vec3(.072,1.,.44)*body;
    vec3 rose=vec3(1.,.072,.41)*(.72*silk*pulse*fringe+high*(.39+1.42*wave)*(.23+.81*silk));
    gl_FragColor=vec4((green*silk+rose)*power*.60,1.);
  }
`

export function auroraPanorama(renderer,{windTime,curtains}){
  const width=profile.auroraWidth
  const target=new T.WebGLRenderTarget(width,width/6,{
    depthBuffer:false,wrapS:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  curtains.value=target.texture
  const scene=new T.Scene(),camera=new T.Camera()
  const material=new T.ShaderMaterial({
    uniforms:{windTime},vertexShader,fragmentShader,
    blending:T.AdditiveBlending,side:T.DoubleSide,depthTest:false,depthWrite:false
  })
  const sheets=new T.InstancedMesh(new T.PlaneGeometry(1,1,width,1),material,2)
  sheets.frustumCulled=false
  scene.add(sheets)
  let last=-1
  return ()=>{
    if(windTime.value-last<1/profile.auroraHz)return
    last=windTime.value
    const refresh=renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate=false
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.shadowMap.needsUpdate=refresh
  }
}
