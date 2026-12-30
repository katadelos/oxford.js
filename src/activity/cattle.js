import * as T from 'three'
import {placed} from '../core/placement.js'
import {world} from '../survey/southRoads.js'
import {stockRise} from '../survey/stockYard.js'
import {heightAt} from '../landscape/terrain.js'
import {bovine} from './bovine.js'

// Keep each hoof on the same worn surface as its pen. Each pasture
// follows its own slope, including when a streamed survey tile lands.
export function cow(s,x,z,yaw,seed,grazePhase,route){
  const g=placed(s.level(x,z),x,z,-yaw,0)
  const [X,Z]=world(x,z)
  const C=Math.cos(yaw),S=Math.sin(yaw)
  const {mesh,plant,pose}=bovine(seed,grazePhase,rise)
  const size=mesh.scale.x,base=new T.Matrix4()
  mesh.userData.animal=true
  mesh.userData.cow=[x,z,yaw,seed,grazePhase,route]
  g.add(mesh)
  const direction=mesh.quaternion.clone()
  const offset=mesh.position.y-heightAt(X,Z)
  let datum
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
  }
  settle()
  pose(0,false)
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
