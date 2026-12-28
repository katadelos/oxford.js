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
export function drawUnit(plan,build){
  const group=new Group()
  // Never inherit the first matching frame's joinery dimensions from
  // a different address. These records are also packed in isolation.
  const builder=workshop(group,true,{architecture:true,shapes:new Map()})
  withSite(builder,()=>{
    build(plan)
    builder.finish()
  })
  group.traverse(o=>{
    o.userData.surveyed=true
    // JS engines can disagree on the last bit of a sine. A square rail
    // can then have a cross-axis component of 1e-17 metres. Remove the
    // noise before spatial indexing or compressing repeated transforms.
    if(o.isInstancedMesh){
      clearZeros(o.instanceMatrix.array)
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
  return {group,blocks:builder.blocks,footprints:builder.footprints}
}

// Sites take their sill datum from the surveyed anchor. Keep the apron
// out to the furthest corner, including offset frames, rear wings and the
// adjoining ground samples. The reader rejects queries outside this cut.
export function unitGround(plans){
  if(!plans.length)return null
  const {field,columns}=surveyGrid()
  const [west,north,step,,height]=extent
  let left=columns,top=height,right=0,bottom=0
  for(const {site:[u,v,a,b],offset:[x=0,z=0]=[],width,depth} of plans){
    const [X,Z]=world(a,b)
    const radius=Math.hypot(x-u,z-v)+Math.hypot(width/2,depth)+16
    left=Math.min(left,Math.floor((X-west-radius)/step))
    top=Math.min(top,Math.floor((Z-north-radius)/step))
    right=Math.max(right,Math.ceil((X-west+radius)/step))
    bottom=Math.max(bottom,Math.ceil((Z-north+radius)/step))
  }
  if(left<0||top<0||right>=columns||bottom>=height)throw Error('Unit outside Oxford survey')
  const values=[],width=right-left+1
  for(let j=top;j<=bottom;j++){
    const start=j*columns+left
    values.push(...field.subarray(start,start+width))
  }
  return {left,top,width,rows:bottom-top+1,values}
}
