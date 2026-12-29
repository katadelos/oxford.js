import * as T from 'three'
import {profile} from '../engine/profile.js'
import {lampReach} from './night.js'
import {spatialIndex} from '../core/spatial.js'

export const slots=4,fullReach=90,compactReach=48

export function lampPools(air,{lamps,prismatic}){
  const lights=spatialIndex(60)
  let indexed=0
  function extend(){
    for(let i=indexed*3;i<lamps.length;i+=3){
      const lamp=new T.Vector3().fromArray(lamps,i)
      lamp.reach=lampReach[prismatic[indexed]>>1]+1
      lamp.id=++indexed
      lights.add(lamp,lamp.x-fullReach,lamp.z-fullReach,lamp.x+fullReach,lamp.z+fullReach)
    }
  }
  extend()
  const rows=Array.from({length:slots},()=>new T.Vector4(0,0,0,0))
  air.lampRows={value:rows}
  const frustum=new T.Frustum(),projection=new T.Matrix4(),pool=new T.Sphere()
  // Select by the visible pool, so a lantern behind the eye can still
  // throw a pedestrian's shadow into the frame.
  function select(camera){
    for(const row of rows)row.w=0
    const fast=air.fast.value
    if(!air.dusk.value||fast&&!air.snow.value)return []
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const small=profile.compact&&!air.detail.value&&!fast
    const nearby=[],reach=fast?26:small?compactReach:fullReach
    for(const lamp of lights.at(camera.position.x,camera.position.z)??[]){
      if(lamp.distanceToSquared(camera.position)>=reach*reach)continue
      pool.center.copy(lamp)
      pool.radius=lamp.reach-1
      if(frustum.intersectsSphere(pool))nearby.push(lamp)
    }
    nearby.sort((a,b)=>a.distanceToSquared(camera.position)-b.distanceToSquared(camera.position))
    // People casting into a selected pool need their full pose, even out
    // of view. Limit that work to the closest pools on the compact Performance profile.
    const selected=nearby.slice(0,small?2:slots)
    if(!fast&&!import.meta.webgpu)return selected
    // Snow needs the nearby lights even when the renderer uses baked
    // occlusion instead of drawing a cube map for each lantern.
    for(const [i,lamp] of selected.entries()){
      const weight=1-T.MathUtils.smoothstep(lamp.distanceTo(camera.position),fast?16:reach*2/3,reach)
      rows[i].set(lamp.x,lamp.y,lamp.z,weight)
    }
    return fast?[]:selected
  }
  return {select,extend,lights,rows}
}
