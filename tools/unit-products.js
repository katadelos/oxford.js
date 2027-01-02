import {Sphere} from 'three'
import {doorLayout} from '../src/activity/doors.js'
import {doorPages} from './door-pages.js'
import {fixtures,packUnit} from './pack-city.js'
import {store,emit} from './city-packets.js'

// Surface weathering is ordered by instance. Carry its answers only while
// the actual receiving boxes, ground contact and emitters remain identical.
function measured(value){
  // Numeric comparisons of survey-space footprints and hinge normals
  // use nanometre precision. Keep the actual survey for door placement.
  return JSON.stringify(value,(_,v)=>typeof v==='number'?Math.round(v*1e9)/1e9:v)
}

export async function physicalInputs({group,blocks,footprints,doors,plantings}){
  const parts=[measured([blocks,footprints,plantings,doors.map(({color,accessId,...d})=>[d,color.walkThrough])])]
  group.traverse(o=>{
    if(o.userData.openings)parts.push(measured(o.userData.openings))
    if(!o.isInstancedMesh)return
    const {level,levels,source,burner,shimmer,plant,rollingStock}=o.userData
    // Independent edits must preserve the flight clearance survey too.
    if(levels||plant){
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
      parts.push(measured([levels,plant,rollingStock,o.name,o.geometry.boundingBox]))
    }
    const {depthWrite,transparent,map}=o.material
    parts.push(measured([o.geometry.type,o.count,level,source,burner,shimmer,depthWrite,transparent,!!map,o.matrixWorld.elements]))
    parts.push(o.instanceMatrix.array,fixtures.get(o)??'unlit')
  })
  const digest=await crypto.subtle.digest('SHA-256',await new Blob(parts).arrayBuffer())
  return Array.from(new Uint8Array(digest)).join('.')
}

export function placeUnit(unit,matrix){
  const {group}=unit
  // Preserve the precise district transform, including its survey rotation.
  group.removeFromParent()
  group.matrixAutoUpdate=false
  group.matrix.fromArray(matrix)
  group.updateMatrixWorld(true)
  unit.doors=doorLayout(group)
}

export function finishes(group,surfaces){
  const rows=[]
  group.traverse(o=>{
    if(o.isInstancedMesh)rows.push(surfaces.has(o)?Array.from(surfaces.get(o)):null)
  })
  return rows
}
export function restoreFinishes(group,rows){
  let i=0
  const surfaces=new WeakMap()
  group.traverse(o=>{
    if(!o.isInstancedMesh)return
    const values=rows[i++]
    if(values)surfaces.set(o,new Uint8Array(values))
  })
  return surfaces
}

// Split by reach within the address. A distant view should never request
// the stock, lettering or individual mouldings just to draw the roof.
export function buildingLayout({group,district,plan}){
  const shell=new Map(),detail=new Map()
  const root=group.parent
  const sphere=new Sphere()
  function gather(o){
    if(o.isGroup){
      for(const child of o.placementRecords??o.children)gather(child)
      return
    }
    const bounds=new Sphere()
    o.traverse(mesh=>{
      if(!mesh.isMesh)return
      const shape=mesh.isInstancedMesh?mesh:mesh.geometry
      if(!shape.boundingSphere)shape.computeBoundingSphere()
      bounds.union(sphere.copy(shape.boundingSphere).applyMatrix4(mesh.matrixWorld))
    })
    const {x,z}=bounds.center,d=o.userData
    const near=d.maxRange<=380||d.sign||d.fittings&&d.levels?.[0]?.range<=380
    // A long district must stream locally, even when one author owns
    // both ends. Keep a single building together in its original two slots.
    const cell=district?Math.floor(x/96)+','+Math.floor(z/96):''
    const cells=near?detail:shell
    if(!cells.has(cell))cells.set(cell,[])
    cells.get(cell).push({o,x,z,r:bounds.radius})
  }
  gather(group)
  return {root,shell,detail,plan}
}

export async function packBuilding({root,shell,detail,plan},surfaces,save,prepared){
  for(const cells of [shell,detail])for(const items of cells.values()){
    const tile=await packUnit({root,items},surfaces,prepared)
    tile.owner=plan.id
    if(cells===detail)Object.assign(tile,{kind:'ornament',reach:380})
    await save(tile)
  }
}

export async function packEntries(doors,save){
  for(const {poses,styles,tile} of doorPages(doors,false)){
    emit({hinges:store(poses),styles})
    await save(tile)
  }
}
