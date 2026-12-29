import * as T from 'three'
import {mobile} from '../core/device.js'

// A moving figure cannot enter either cached sun cascade. Use the same
// joint transforms as the colour pass, including the grounded foot and
// the driver's seat. The day and lamp maps share one comparison sampler.
function depthMaterial(deform){
  const material=new T.ShaderMaterial({
    colorWrite:false,side:T.DoubleSide,
    vertexShader:`
      void main(){
        vec3 vColor=vec3(1.);
        #include <beginnormal_vertex>
        #include <begin_vertex>
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(transformed,1.);
      }`,
    fragmentShader:'void main(){gl_FragColor=vec4(0.);}'
  })
  if(deform)material.onBeforeCompile=deform
  return material
}

// On a closed cloud deck the sun no longer defines the shadow of a
// moving body. Reproject that pass towards the brightest part of the
// remaining sky. The signed extent distinguishes the two projections.
export function actorMode(air){
  if(air.fast.value||air.sunDir.value.y<=0)return 0
  if(air.cloud.value>.86&&air.night.value<.5)return -1
  return air.sunlight.value>=.1?1:0
}

export function actorLight(){
  const radius=mobile?21:34
  const eye=new T.OrthographicCamera(-radius,radius,radius,-radius,.1,120)
  const aim=new T.Vector3(),axis=new T.Vector3()
  const zenith=new T.Vector3(0,1,0)
  return (camera,sun,size,diffuse)=>{
    camera.getWorldDirection(aim).multiplyScalar(radius*.49).add(camera.position)
    eye.up.set(0,diffuse?0:1,diffuse?-1:0)
    eye.position.copy(aim).addScaledVector(diffuse?zenith:sun,60)
    eye.lookAt(aim)
    // Keep the texel grid still on the street during a pan. The moving
    // atlas may share the wider static map's resolution on WebGPU.
    const pitch=2*radius/size
    for(let i=0;i<2;i++){
      axis.set(i===0?1:0,i===1?1:0,0).applyQuaternion(eye.quaternion)
      const x=axis.dot(eye.position)
      eye.position.addScaledVector(axis,Math.round(x/pitch)*pitch-x)
    }
    eye.updateMatrixWorld()
    return eye
  }
}

export function movingSun(scene,renderer,air,freight,boats,castCattle){
  const lamps=air.lampDepth.value
  const size=mobile?768:1536
  const depth=new T.DepthTexture(size,size)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const target=new T.WebGLRenderTarget(size,size,{depthTexture:depth,format:T.RedFormat})
  const light=actorLight(),stage=new T.Scene()
  stage.matrixWorldAutoUpdate=false
  const casters=[],materials=new Map(),original=[]
  const actorDepth=new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide})
  function part(mesh){
    if(!mesh.isMesh)return
    stage.children.push(mesh)
    original.push(mesh.material)
    mesh.material=actorDepth
  }
  scene.traverse(mesh=>{
    if(!mesh.isInstancedMesh||!(mesh.userData.walkers||mesh.userData.animal))return
    const deform=mesh.sunDeform
    if(!materials.has(deform))materials.set(deform,depthMaterial(deform))
    casters.push({mesh,material:materials.get(deform)})
  })
  return (camera,castTrain)=>{
    air.lampDepth.value=lamps
    air.movingRange.value=0
    const mode=actorMode(air)
    if(!mode||air.lampShadowsActive.value)return
    const list=stage.children
    for(const {mesh,material} of casters){
      if(!mesh.visible||!mesh.count)continue
      list.push(mesh)
      original.push(mesh.material)
      mesh.material=material
    }
    freight.cast(part)
    boats.cast(part)
    castCattle(part)
    castTrain(part)
    if(!list.length)return
    const eye=light(camera,air.sunDir.value,size,mode<0)
    air.movingProjection.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
    const current=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(target)
      renderer.render(stage,eye)
      air.lampDepth.value=depth
      air.movingRange.value=eye.right*mode
    }finally{
      renderer.setRenderTarget(current)
      for(let i=0;i<list.length;i++)list[i].material=original[i]
      list.length=original.length=0
    }
  }
}

export const movingShader=`
  uniform mat4 movingProjection;
  uniform float movingRange;
  float movingShade(vec3 site,vec3 axis){
    if(movingRange<=0.)return 1.;
    float range=length(site-cameraPosition)/movingRange;
    if(range>=1.45)return 1.;
    vec3 uv=.5+.5*(movingProjection*vec4(site+.010*axis,1.)).xyz;
    vec3 edge=abs(2.*uv-1.);
    float fade=max(smoothstep(1.1,1.45,range),smoothstep(.76,.985,max(edge.x,max(edge.y,edge.z))));
    if(fade>=1.)return 1.;
    uv.z-=.00013;
    vec2 d=vec2(.54,.22)/vec2(textureSize(lampDepth,0));
    vec2 v=vec2(-d.y,d.x);
    float sum=texture(lampDepth,vec3(uv.xy+d,uv.z))+texture(lampDepth,vec3(uv.xy-d,uv.z))
      +texture(lampDepth,vec3(uv.xy+v,uv.z))+texture(lampDepth,vec3(uv.xy-v,uv.z));
    return mix(.25*sum,1.,fade);
  }
  // Keep the foot contacts. A second, wider penumbra comes from the
  // sky occupied by the body, the floor of a cart or a raised umbrella.
  float movingAmbient(vec3 site,vec3 axis){
    if(movingRange>=0.||axis.y<=0.)return 1.;
    float fade=smoothstep(12.,23.,distance(site,cameraPosition));
    if(fade>=1.)return 1.;
    vec3 q=(movingProjection*vec4(site,1.)).xyz;
    fade=max(fade,smoothstep(.76,.97,max(max(abs(q.x),abs(q.y)),abs(q.z))));
    if(fade>=1.)return 1.;
    vec3 uv=.5+.5*q;
    uv.z-=.0005;
    // A 6 cm ring reaches the edge of a hoof, a 40 cm ring sees
    // the ground beyond it. Keep the centre for narrow wheel rims.
    vec2 d=vec2(.055,.023)/(-2.*movingRange);
    vec2 v=vec2(-d.y,d.x);
    vec2 a=4.8*(d+v),b=4.8*(d-v);
    float centre=texture(lampDepth,uv);
    float inner=texture(lampDepth,vec3(uv.xy+d,uv.z))+texture(lampDepth,vec3(uv.xy-d,uv.z))
      +texture(lampDepth,vec3(uv.xy+v,uv.z))+texture(lampDepth,vec3(uv.xy-v,uv.z));
    float outer=texture(lampDepth,vec3(uv.xy+a,uv.z))+texture(lampDepth,vec3(uv.xy-a,uv.z))
      +texture(lampDepth,vec3(uv.xy+b,uv.z))+texture(lampDepth,vec3(uv.xy-b,uv.z));
    return 1.-.45*(1.-fade)*axis.y*(1.-.24*centre-.095*(inner+outer));
  }
`
