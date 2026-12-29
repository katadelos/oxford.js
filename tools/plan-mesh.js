import * as T from 'three'
import {archivePaint,paintRecord} from '../src/core/archivePaint.js'

// Keep the actual cut and its normals. A sweep may carry a second set of
// grain coordinates and an instanced casting may own its distant outline.
function column(a){
  if(!a)return null
  if(a.isInterleavedBufferAttribute)throw Error('Expected a packed building attribute')
  return {array:a.array,size:a.itemSize,normalized:a.normalized}
}

function shape(g){
  if(!g)return null
  const {type,attributes,index,userData,groups,parameters}=g
  return {type,attributes:Object.entries(attributes).map(([k,a])=>[k,column(a)]),
    index:column(index),userData,groups,parameters:type==='CylinderGeometry'?parameters:undefined}
}

export function planMesh(mesh){
  const {material,geometry,name,renderOrder,castShadow,receiveShadow,visible}=mesh
  if(!mesh.isMesh||mesh.children.length||!material?.color||material.map||mesh.isSkinnedMesh)
    throw Error('A cached drawing needs static meshes with untextured materials')
  if(mesh.matrixAutoUpdate)mesh.updateMatrix()
  const {nearShape,horizonShape,...data}=mesh.userData
  return {name,renderOrder,castShadow,receiveShadow,visible,data,
    matrix:new Float64Array(mesh.matrix.elements),material:paintRecord(material),
    geometry:shape(geometry),near:shape(nearShape),far:shape(horizonShape),
    count:mesh.isInstancedMesh?mesh.count:undefined,
    poses:column(mesh.instanceMatrix),tints:column(mesh.instanceColor)}
}

// Relief welding and placement both mutate the working copy. Preserve the
// original columns for later houses, including a second use at another yaw.
function attribute(a,Type=T.BufferAttribute){
  return new Type(a.array.slice(),a.size,a.normalized)
}
function geometry(record){
  const g=new T.BufferGeometry()
  g.type=record.type
  for(const [k,a] of record.attributes)g.setAttribute(k,attribute(a))
  if(record.index)g.setIndex(attribute(record.index))
  g.userData=structuredClone(record.userData)
  g.groups=record.groups.map(group=>({...group}))
  if(record.parameters)g.parameters=record.parameters
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}

export function drawMesh(record){
  const {name,renderOrder,castShadow,receiveShadow,visible,count,poses,tints,near,far}=record
  const g=geometry(record.geometry),paint=archivePaint(record.material)
  const mesh=poses?new T.InstancedMesh(g,paint,count):new T.Mesh(g,paint)
  if(poses){
    mesh.instanceMatrix=attribute(poses,T.InstancedBufferAttribute)
    if(tints)mesh.instanceColor=attribute(tints,T.InstancedBufferAttribute)
    mesh.computeBoundingBox()
    mesh.computeBoundingSphere()
  }
  mesh.userData=structuredClone(record.data)
  if(near)mesh.userData.nearShape=geometry(near)
  if(far)mesh.userData.horizonShape=geometry(far)
  mesh.matrix.fromArray(record.matrix)
  mesh.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale)
  return Object.assign(mesh,{name,renderOrder,castShadow,receiveShadow,visible})
}
