import * as T from 'three'
import {profile} from '../../engine/profile.js'
import {actorLight,actorMode} from '../../lighting/movingSun.js'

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

export function movingSun(scene,renderer,air,freight,boats,castCattle){
  const lamps=air.lampDepth.value
  const size=profile.shadowFar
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
  return (camera,castTrain,castMotor)=>{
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
    castMotor(part)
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
