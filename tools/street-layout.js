import {Sphere} from 'three'
import {mobile} from '../src/core/device.js'
import {world} from '../src/survey/southRoads.js'
import {setts} from '../src/landscape/sett.js'
import {post} from './city-packets.js'

// Choose packet membership before assigning shared resources. The packer
// can reuse unchanged groups even after a change to these spatial cuts.
export async function streetLayout(local,group){
  // Always keep LOD switches and their children together. Partition on
  // measured world bounds, weighting dense streets by their instance data.
  const tiles=[],families=[]
  function partition(root){
    const streets=[],structure=new Map(),ornament=new Map(),detail=[],fine=[],skyline=[],wide=[],painted=new Map()
    const fields=new Map(),groves=new Map(),plainGlass=[]
    const bounds=new Sphere(),part=new Sphere()
    function gather(o){
      if(o.userData.herd)for(const animal of o.userData.herd){
        const [x,z]=world(...animal)
        streets.push({o,x,z,r:0,cost:500,animal})
      }
      if(o.isGroup){
        const children=o.placementRecords??o.children
        children.forEach(gather)
        // Tiles own the leaves from here. Preserve their parent chains for
        // branch records, but don't pin retired streets through the root.
        children.length=0
        return
      }
      let cost=0
      bounds.makeEmpty()
      o.traverse(mesh=>{
        cost+=750
        if(!mesh.isMesh)return
        const shape=mesh.isInstancedMesh?mesh:mesh.geometry
        if(!shape.boundingSphere)shape.computeBoundingSphere()
        bounds.union(part.copy(shape.boundingSphere).applyMatrix4(mesh.matrixWorld))
        if(mesh.isInstancedMesh)cost+=mesh.count*(mobile&&!o.userData.field?51:76)
        else if(o.isMesh&&!o.userData.relief)cost+=mesh.geometry.attributes.position.count*36
      })
      const {x,z}=bounds.center
      if(!Number.isFinite(x+z+bounds.radius))throw Error('Invalid district bounds at '+x+', '+z)
      const entry={o,x,z,r:bounds.radius,cost}
      if(o.userData.field){
        // An avenue or a single garden tree should load its own crown
        // library without calling up every species in a kilometre of city.
        // Keep large hedges and distant woodland out of those packets.
        const compact=entry.r<96&&!o.userData.nearRange
        const cells=compact?groves:fields,size=512
        const cell=Math.floor(x/size)+1024*Math.floor(z/size)
        if(!cells.has(cell))cells.set(cell,[])
        cells.get(cell).push(entry)
        return
      }
      const paint=o.material
      const leaded=paint?.defines?.LEADED_GLASS
      // Plain leaded lights have no texture. Give them their own spatial
      // cuts so a small window cannot extend the reach of a painted sign.
      if(leaded&&!paint.map){
        plainGlass.push(entry)
        return
      }
      const localMap=leaded||paint?.map?.userData.local
      // A swept roof or spire is part of the skyline even though it uses
      // the same vertex format as the carvings. Keep all its long-range
      // bands together spatially, including repeated turrets and supports.
      const {relief,maxRange}=o.userData
      // Free-standing masonry (including the three bands of the Radcliffe
      // Camera) has no detail cutoff. Keep it with its roof cell even when
      // the eye is above the street-detail ring.
      const solid=mobile&&o.isMesh&&!o.isInstancedMesh&&o.userData.level&&o.castShadow&&
        !o.userData.specimenPart&&!maxRange&&bounds.radius>=8
      if(!paint?.map&&(relief&&maxRange>=800||solid)){
        const cell=Math.round(x/64)+1024*Math.round(z/64)
        let packet=structure.get(cell)
        if(!packet)structure.set(cell,packet=[])
        packet.push(entry)
        return
      }
      if(localMap||paint?.map?.image&&!paint.defines?.TREE&&!paint.defines?.MASONRY&&paint.map!==setts()){
        const cell=localMap?paint.map:Math.floor(x/180)+1024*Math.floor(z/180)
        if(!painted.has(cell))painted.set(cell,[])
        painted.get(cell).push(entry)
      }else if(relief&&maxRange>0){
        entry.cost+=o.geometry.attributes.position.count*36+o.geometry.index.array.byteLength
        // Desktop keeps the longer-range facades with the street. Count
        // their vertices too, or a single packet can span several colleges.
        if(!mobile&&maxRange>380){
          streets.push(entry)
          return
        }
        // Keep relief separate from shells. Group by reach so a distant
        // cornice cannot pull in all the joinery along the same street.
        const band=mobile?o.userData.maxRange:380
        if(!ornament.has(band))ornament.set(band,[])
        ornament.get(band).push(entry)
      }else if(o.userData.levels?.[0]?.range>=1600)skyline.push(entry)
      else if(mobile&&o.userData.fittings&&o.userData.levels?.[0]?.range<=90)fine.push(entry)
      else if(o.userData.fittings||o.userData.sign)detail.push(entry)
      else if(entry.r>=110)wide.push(entry)
      else streets.push(entry)
    }
    gather(root)
    function split(items,limit,kind,extent=Infinity){
      if(items.length)families.push({root,items,limit,kind,extent})
    }
    // A long field hedge must not pull entire adjoining streets into view.
    // The fine fittings disappear at 380 m or closer at ordinary zoom.
    // Small packets let the phone retire one street without holding the
    // rest of the neighbourhood for a single visible building.
    split(streets,mobile?850000:2100000)
    split(wide,1400000,undefined,384)
    split(detail,mobile?850000:1800000,'near')
    split(fine,360000,'fine')
    for(const items of ornament.values())split(items,mobile?1250000:2400000,'ornament',mobile?224:Infinity)
    split(skyline,650000,'skyline',384)
    // A cell is published as a unit. Never split a roof from the masonry
    // immediately below it to satisfy a per-packet byte target.
    for(const items of structure.values())split(items,Infinity,'structure')
    for(const items of painted.values())split(items,Infinity)
    split(plainGlass,360000,undefined,180)
    for(const items of fields.values())split(items,1000000,'field')
    for(const items of groves.values()){
      // Each pair of stem and crown batches brings its own level meshes.
      // Keep sparse orchards together, split busy blocks at the quarter.
      if(items.length<=24){
        split(items,1000000,'field')
        continue
      }
      const quarters=[[],[],[],[]]
      for(const item of items)quarters[(Math.floor(item.x/256)&1)+2*(Math.floor(item.z/256)&1)].push(item)
      for(const quarter of quarters)split(quarter,1000000,'field')
    }
  }
  partition(local)
  partition(group)
  const input=new Float64Array(families.reduce((n,f)=>n+3+4*f.items.length,0))
  let i=0
  for(const {items,limit,extent} of families){
    input[i++]=items.length
    input[i++]=limit
    input[i++]=extent
    for(const {x,z,r,cost} of items){
      input[i++]=x;input[i++]=z;input[i++]=r;input[i++]=cost
    }
  }
  const reply=await post('/layout',input)
  const output=new Int32Array(await reply.arrayBuffer())
  i=0
  for(const {root,kind,items} of families){
    let remaining=items.length
    while(remaining){
      const count=output[i++]
      if(!(count>0&&count<=remaining))throw Error('Invalid compiled packet size')
      const bounds=Array.from(output.subarray(i,i+4))
      i+=4
      const selected=new Array(count)
      for(let j=0;j<count;j++)selected[j]=items[output[i++]]
      tiles.push({root,kind,items:selected,bounds})
      remaining-=count
    }
  }
  if(i!==output.length)throw Error('Unexpected packet layout')
  return tiles
}
