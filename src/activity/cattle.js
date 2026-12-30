import * as T from 'three'
import {placed} from '../core/placement.js'
import {world,angle} from '../survey/southRoads.js'
import {stockRise} from '../survey/stockYard.js'
import {heightAt,terrainRevision} from '../landscape/terrain.js'
import {bovine} from './bovine.js'
import {cattleStep,fieldCircuit} from './herd.js'

const grazers=new Set(),nearby=new Set()
export function clearOfCattle(x,z){
  for(const animal of nearby){
    const {c,s,size}=animal,dx=x-animal.x,dz=z-animal.z
    if(Math.abs(c*dx+s*dz-.134*size)<1.045*size+.23&&
      Math.abs(c*dz-s*dx)<.356*size+.23)return false
  }
  return true
}
export function castCattle(visit){
  for(const animal of grazers)if(animal.casting&&animal.mesh.visible)visit(animal.mesh)
}
export function graze(time,eye){
  nearby.clear()
  for(const animal of grazers){
    const d=(animal.x-eye.x)**2+(animal.z-eye.z)**2
    if(d<36**2)nearby.add(animal)
    animal.casting=d<60**2
    if(d>=140**2||time<animal.next)continue
    animal.near=d<(animal.near?29:24)**2
    animal.move(time,eye,d)
    // Spread the close pen's pose uploads across frames. Sample movement
    // from wall time so a dropped frame never alters the grazing cycle.
    const step=d<12**2?.028:d<28**2?.066:d<50**2?.11:.21
    animal.next=step*(Math.floor(time/step-animal.phase)+1+animal.phase)
  }
}

// Keep each hoof on the same worn surface as its pen. Each pasture
// follows its own slope, including when a streamed survey tile lands.
export function cow(s,x,z,yaw,seed,grazePhase,route){
  const g=placed(s.level(x,z),x,z,-yaw,0)
  const [X,Z]=world(x,z)
  let C=Math.cos(yaw),S=Math.sin(yaw)
  const {mesh,plant,pose}=bovine(seed,grazePhase,rise)
  const size=mesh.scale.x,base=new T.Matrix4()
  const animal={x:X,z:Z,c:Math.cos(yaw+angle),s:Math.sin(yaw+angle),mesh,move,size,
    next:0,near:false,phase:(Math.imul(seed,0x9e3779b1)>>>0)/4294967296}
  // A level change or graphics reset retires a geometry. Only unloading
  // the pasture removes the animal from the grazing and shadow passes.
  mesh.retireAnimal=()=>{
    grazers.delete(animal)
    nearby.delete(animal)
    mesh.geometry.dispose()
  }
  mesh.userData.animal=true
  mesh.userData.cow=[x,z,yaw,seed,grazePhase,route]
  g.add(mesh)
  const direction=mesh.quaternion.clone()
  const offset=mesh.position.y-heightAt(X,Z)
  let datum,last,delay=0
  function surface(a,b){
    return heightAt(...world(a,b))+(grazePhase===undefined?stockRise(a,b):0)
  }
  function level(u,v){
    return surface(x+C*u-S*v,z+S*u+C*v)-datum
  }
  function rise(u,v){
    const m=base.elements
    const dy=level(m[0]*u+m[8]*v,m[2]*u+m[10]*v)-m[1]*u-m[9]*v
    return dy/m[5]
  }
  function settle(){
    datum=surface(x,z)
    const slope=(level(.58*size,0)-level(-.58*size,0))/(1.16*size)
    const bank=(level(0,.21*size)-level(0,-.21*size))/(.42*size)
    mesh.rotation.set(-Math.atan(bank),0,Math.atan(slope),'ZXY')
    base.makeRotationFromQuaternion(mesh.quaternion).scale(mesh.scale)
    mesh.quaternion.premultiply(direction)
    mesh.position.y=datum+offset
    mesh.updateMatrixWorld(true)
    plant()
    animal.revision=terrainRevision
  }
  function move(time,eye,d){
    route??=fieldCircuit(mesh.userData.cow,Array.from(grazers,a=>a.mesh.userData.cow))
    let step=cattleStep(route,time-delay)
    // Leave a visitor room to pass across open pasture.
    if(!route.market&&d<1.92**2&&last!==undefined&&time-last<.5&&
      eye.y<datum+2.5&&(eye.x-animal.x)*animal.c+(eye.z-animal.z)*animal.s>0){
      delay+=time-last
      step=cattleStep(route,time-delay)
      step.weight=0
    }
    last=time
    if(x!==step.x||z!==step.z||animal.revision!==terrainRevision){
      x=mesh.position.x=step.x
      z=mesh.position.z=step.z
      ;[animal.x,animal.z]=world(x,z)
      C=Math.cos(step.yaw)
      S=Math.sin(step.yaw)
      animal.c=Math.cos(step.yaw+angle)
      animal.s=Math.sin(step.yaw+angle)
      direction.setFromAxisAngle(T.Object3D.DEFAULT_UP,-step.yaw)
      settle()
    }
    pose(time,animal.near,step)
  }
  settle()
  pose(0,false)
  grazers.add(animal)
}

// OS 25-inch NLS mosaic, open plots west of Old Marston, south of
// Medley Manor, below North Hinksey and beside the towpath at Iffley.
// The locations within the pastures, herd sizes and coats are conjectural.
export function grazingHerds(s){
  let seed=1897
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const [a,b,n] of [[1550,-1930,11],[-1530,-608,7],[-1220,1870,9],[1250,1450,8]]){
    const heading=rand()*Math.PI*2
    const herd=[]
    while(herd.length<n){
      const x=a+(rand()-.5)*34,z=b+(rand()-.5)*21
      if(herd.some(([u,v])=>Math.hypot(x-u,z-v)<3.4))continue
      herd.push([x,z])
      cow(s,x,z,heading+(rand()-.5)*2.8,seed,rand())
    }
  }
}
