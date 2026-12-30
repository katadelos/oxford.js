import {Group} from 'three'
import {workshop} from '../src/core/scene.js'
import {withSite} from '../src/core/site.js'
import {surveyGrid} from '../src/landscape/terrain.js'
import {extent} from '../src/data/heights.js'
import {world} from '../src/survey/southRoads.js'

function clearZeros(values){
  for(let i=0;i<values.length;i++)if(Math.abs(values[i])<1e-11)values[i]=0
}

// Isolate the unit before any member is emitted. A deferred moulding or
// window cut belongs to this building even when the next plot abuts it.
export function drawUnit(plan,build,parent){
  const group=new Group()
  // Never inherit the first matching frame's joinery dimensions from
  // a different address. These records are also packed in isolation.
  const district=plan.id.startsWith('district/')
  const builder=workshop(group,!district,{architecture:true,shapes:new Map()})
  const anchors=[]
  if(district){
    const {level,blocks,footprints}=builder
    builder.plantings=[]
    builder.level=(a,b)=>{
      anchors.push([a,b])
      return level(a,b)
    }
    let block=0,outline=0
    if(parent)builder.publish=()=>{
      for(;block<blocks.length;block++)parent.blocks.push(blocks[block])
      for(;outline<footprints.length;outline++)parent.footprints.push(footprints[outline])
    }
  }
  withSite(builder,()=>{
    build(plan,builder)
    builder.finish()
    builder.publish?.()
  })
  group.traverse(o=>{
    o.userData.surveyed=true
    // JS engines can disagree on the last bit of a sine. A square rail
    // can then have a cross-axis component of 1e-17 metres. Remove the
    // noise before spatial indexing or compressing repeated transforms.
    if(o.isInstancedMesh){
      clearZeros(o.instanceMatrix.array)
      // Repeated sphere unions can differ by a few ulps between engines.
      // Keep placement columns exact and round only the culling envelope
      // outwards, with one nanometre for the rounded centre.
      if(district&&o.boundingSphere){
        const b=o.boundingSphere
        b.center.multiplyScalar(1e9).round().multiplyScalar(1e-9)
        b.radius=(Math.ceil(b.radius*1e9)+1)*1e-9
        const h=o.userData.vertical
        if(h)o.userData.vertical=[Math.floor(h[0]*1e9)*1e-9,Math.ceil(h[1]*1e9)*1e-9]
      }
    }else if(o.isMesh){
      if(o.matrixAutoUpdate)o.updateMatrix()
      o.matrixAutoUpdate=false
      const m=o.matrix.elements
      for(let i=0;i<16;i++)m[i]=Math.round(m[i]*1e10)/1e10
      if(o.userData.relief){
        const g=o.geometry
        clearZeros(g.attributes.position.array)
        clearZeros(g.attributes.normal.array)
        g.computeBoundingSphere()
      }
    }
  })
  group.updateMatrixWorld(true)
  return {plan,group,district,blocks:builder.blocks,footprints:builder.footprints,plantings:builder.plantings,anchors}
}

// Sites take their sill datum from the surveyed anchor. Keep the apron
// out to the furthest corner, including offset frames, rear wings and the
// adjoining ground samples. The reader rejects queries outside this cut.
export function unitGround(plans,anchors=[]){
  if(!plans.length&&!anchors.length)return null
  const {field,columns}=surveyGrid()
  const [west,north,step,,height]=extent
  let left=columns,top=height,right=0,bottom=0
  function include(a,b,radius){
    const [X,Z]=world(a,b)
    left=Math.min(left,Math.floor((X-west-radius)/step))
    top=Math.min(top,Math.floor((Z-north-radius)/step))
    right=Math.max(right,Math.ceil((X-west+radius)/step))
    bottom=Math.max(bottom,Math.ceil((Z-north+radius)/step))
  }
  for(const {site:[u,v,a,b],offset:[x=0,z=0]=[],width,depth} of plans)
    include(a,b,Math.hypot(x-u,z-v)+Math.hypot(width/2,depth)+16)
  for(const [a,b] of anchors)include(a,b,64)
  if(left<0||top<0||right>=columns||bottom>=height)throw Error('Unit outside Oxford survey')
  const values=[],width=right-left+1
  for(let j=top;j<=bottom;j++){
    const start=j*columns+left
    values.push(...field.subarray(start,start+width))
  }
  return {left,top,width,rows:bottom-top+1,values}
}
