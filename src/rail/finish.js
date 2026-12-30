import * as T from 'three'
import {bays} from './coachLayout.js'
import {movingShader} from '../lighting/movingSun.js'

// Measure the light from the same ceiling stations as the globe castings.
// Relative coordinates keep the streaks on the paint as the body turns.
// Native draws use the inverse body frames shared with precipitation.
export function carriageLight(body,slot,air){
  const {group,saloon}=body
  const inverse=new T.Matrix4(),lamps=new Float32Array(12)
  lamps.fill(100,0,8)
  lamps.set(saloon?.lights??bays)
  lamps.set([saloon?.datum??0,saloon?.half??7.925,slot===3?1:0,saloon?1:0],8)
  const frame={slot,active:false}
  let fire
  const hearth=new T.Vector4(0,0,0,0),local=new T.Vector3()
  const uniforms={movingProjection:air.movingProjection,movingRange:air.movingRange,lampDepth:air.lampDepth,
    railFire:{value:hearth},railFrame:{value:inverse},railLamps:{value:lamps},
    railSky:air.skyLight,railSun:air.sunDir,railDusk:air.dusk,railWet:air.wetness}
  const painted=new Map()
  group.traverse(mesh=>{
    const source=mesh.material
    if(!mesh.isMesh||mesh.userData.sign||source.transparent)return
    if(mesh.userData.firebox)fire=mesh
    if(mesh.userData.source==='gas'||mesh.userData.firebox||source.railGlobe){
      mesh.railGlobe=true
      return
    }
    if(!source.isMeshLambertMaterial)return
    mesh.railBody=frame
    if(import.meta.webgpu)return
    if(!painted.has(source)){
      const material=source.clone()
      material.customProgramCacheKey=()=>'rail '+source.customProgramCacheKey()
      material.onBeforeCompile=(shader,renderer)=>{
        source.onBeforeCompile(shader,renderer)
        Object.assign(shader.uniforms,uniforms)
        shader.vertexShader='uniform mat4 railFrame; varying vec3 railPoint,railSite;\n'+shader.vertexShader.replace(
          '#include <project_vertex>',`
            vec4 localPoint=vec4(transformed,1.);
            #ifdef USE_INSTANCING
              localPoint=instanceMatrix*localPoint;
            #endif
            railSite=(modelMatrix*localPoint).xyz;
            railPoint=(railFrame*vec4(railSite,1.)).xyz;
            #include <project_vertex>`)
        shader.fragmentShader=header+shader.fragmentShader.replace(
          '#include <opaque_fragment>',finish+'\n#include <opaque_fragment>')
      }
      painted.set(source,material)
    }
    mesh.material=painted.get(source)
  })
  return near=>{
    frame.active=near
    inverse.copy(group.matrixWorld).invert()
    if(near&&slot!==3)air.railLamps=lamps
    if(near&&slot>=3)air.railFire=hearth
    if(fire){
      // The firehole turns with the truck inside the motor room.
      local.setFromMatrixPosition(fire.matrixWorld).applyMatrix4(inverse)
      hearth.set(local.x,local.y,local.z-.11,fire.material.color.g)
    }
  }
}
const header=`
uniform highp sampler2DShadow lampDepth;
${movingShader}
varying vec3 railPoint,railSite;
uniform float railLamps[12],railDusk,railWet;
uniform vec3 railSky,railSun;
uniform vec4 railFire;
float patina(vec2 p){
  vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float streak(vec2 p){
  vec2 a=floor(p),b=smoothstep(vec2(0.),vec2(1.),fract(p));
  return mix(mix(patina(a),patina(a+vec2(1.,0.)),b.x),
    mix(patina(a+vec2(0.,1.)),patina(a+1.),b.x),b.y);
}
`
const finish=`
{
  vec3 q=railPoint;
  vec3 rn=inverseTransformDirection(normal,viewMatrix);
  vec3 sight=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
  vec3 ray=reflect(-sight,rn);
  float beam=movingShade(railSite,rn);
  outgoingLight-=reflectedLight.directDiffuse*(1.-beam);
  outgoingLight*=movingAmbient(railSite,rn);
  float wall=abs(q.x);
  float well=1.-smoothstep(1.02,1.3,q.y);
  float inside=(1.-railLamps[10])*smoothstep(1.11,1.21,q.y)*(1.-smoothstep(1.196,1.302,wall))*
    (1.-smoothstep(3.59,3.73,q.y))*(1.-smoothstep(railLamps[9]-.11,railLamps[9],abs(q.z-railLamps[8])));
  float rim=pow(max(0.,1.-dot(sight,rn)),4.);
  float brass=smoothstep(.28,.52,diffuseColor.g)*smoothstep(.145,.32,diffuseColor.r-diffuseColor.b);
  float bright=smoothstep(.16,.42,diffuseColor.b)*(1.-smoothstep(.03,.125,abs(diffuseColor.r-diffuseColor.b)));
  float hard=max(brass,bright*well);
  vec2 uv=vec2(q.z+q.x,q.y+.32*q.x);
  float grime=(streak(uv*vec2(8.,1.4))-.5)*.19+(streak(uv*vec2(71.,4.))-.5)*.085;
  float cover=1.-.42*well*(1.-smoothstep(.49,1.25,wall));
  float seat=smoothstep(1.17,2.16,q.y);
  float recess=mix(.42,.87,seat)*(1.-.34*smoothstep(3.02,3.58,q.y));
  outgoingLight*=cover*mix(1.+grime-.14*well,recess,inside);
  float gloss=(.045+.2*rim+.077*railWet)*(1.-inside)+hard*(.38+.44*rim);
  float stripe=smoothstep(-.16,.08,ray.y)*(1.-.66*smoothstep(.14,.92,ray.y));
  vec3 shine=railSky*stripe+vec3(2.2,1.97,1.56)*beam*pow(max(0.,dot(ray,railSun)),88.)*(1.-railDusk);
  outgoingLight+=gloss*shine*mix(vec3(.52),diffuseColor.rgb+.12,hard);
  if(railFire.w>0.){
    vec3 gap=q-railFire.xyz;
    float shield=(1.-smoothstep(.99,1.24,wall))*(1.-smoothstep(.07,.33,gap.z));
    shield*=smoothstep(-.43,-.27,gap.y)*(1.-smoothstep(1.2,2.,abs(gap.z)));
    outgoingLight+=diffuseColor.rgb*shield*railFire.w*vec3(1.,.39,.12)/(.125+dot(gap,gap));
  }
  if(inside>0.){
    float dz=100.;
    for(int i=0;i<8;i++)dz=min(dz,abs(railLamps[i]-q.z));
    float dx=railLamps[11]>.5?q.x:min(abs(q.x-.11),abs(q.x+.81));
    vec3 toLamp=vec3(dx,q.y-3.4,dz);
    float pool=(.085+.39/(.29+dot(toLamp,toLamp)))*(.7+.3*rn.y);
    outgoingLight+=inside*diffuseColor.rgb*vec3(1.,.63,.3)*pool*(.09+1.42*railDusk);
  }
}
`

// Soft contact on the sleepers under the moving underframes. The static
// sun projection may be reused for many seconds between shadow updates.
export function contact(){
  const image=document.createElement('canvas')
  image.width=64;image.height=128
  const g=image.getContext('2d')
  for(let i=0;i<15;i++){
    g.fillStyle='rgba(20,16,12,.057)'
    g.fillRect(i,i,64-i*2,128-i*2)
  }
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(image),transparent:true,depthWrite:false})
  return (body,length,offset=0)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(3.92,length+.32),material)
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(0,-.054,offset)
    body.add(mesh)
  }
}
