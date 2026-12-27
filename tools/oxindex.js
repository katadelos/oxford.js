// The paused city and an edited part share one ordered collision grid.
// Keep the static cells in place. Only replaceable roots need removal lists.
import {spatialIndex} from '../src/core/spatial.js'
import {grid,world} from '../src/survey/southRoads.js'
import {projection} from './oxowners.js'

export const emptyBox=()=>[Infinity,Infinity,-Infinity,-Infinity]
export function include(box,x,z,X=x,Z=z){
  if(!Number.isFinite(x+z+X+Z))return
  box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],z)
  box[2]=Math.max(box[2],X);box[3]=Math.max(box[3],Z)
}
export function touches(boxes,x,z,X,Z,pad=0){
  return boxes.some(([a,b,A,B])=>X>=a-pad&&Z>=b-pad&&x<=A+pad&&z<=B+pad)
}

function transform([x,z,X,Z],convert){
  const box=emptyBox()
  for(const u of [x,X])for(const v of [z,Z])include(box,...convert(u,v))
  return box
}

// Include the footprint even if there is no shell, and the authored
// obstacle even if its corresponding masonry isn't part of either lint.
export function extent(root){
  const box=emptyBox()
  for(const footprint of root.userData.footprints){
    for(const p of projection(footprint)??[])include(box,...p)
  }
  for(const [a,b,w,d] of root.userData.surveyBlocks){
    const [x,z]=world(a,b),r=Math.hypot(w,d)
    include(box,x-r,z-r,x+r,z+r)
  }
  return box
}
export function surveyBounds(box){
  if(!Number.isFinite(box[0]))return null
  return transform(box,grid).map((v,i)=>(i<2?Math.floor:Math.ceil)(v*100)/100)
}

// Split at the original traversal positions. Shell numbers, ties between
// equal gaps and the ordering of intersection pairs then match a fresh run.
export function sceneIndex(scene,roots,size,visit){
  const index=spatialIndex(size),batches=[],parts=new Map()
  const names=new Map(Array.from(roots,([path,root])=>[root,path]))
  function batch(path,rank=batches.length){
    const row={rank,shells:[],invalid:0}
    if(path){
      row.bounds=emptyBox()
      row.cells=new Set()
      parts.set(path,row)
    }
    row.add=(shape,x,z,X,Z)=>{
      shape.rank=rank
      index.add(shape,x,z,X,Z)
      if(!path)return
      include(row.bounds,x,z,X,Z)
      for(let i=Math.floor(x/size);i<=Math.floor(X/size);i++)
        for(let j=Math.floor(z/size);j<=Math.floor(Z/size);j++)
          row.cells.add(index.at(i*size,j*size))
    }
    batches[rank]=row
    return row
  }
  let current=batch()
  function collect(node){
    const path=names.get(node)
    if(path)current=batch(path)
    visit(node,current)
    for(const child of node.children)collect(child)
    if(path)current=batch()
  }
  scene.updateMatrixWorld(true)
  collect(scene)
  if(parts.size!==names.size)throw Error('Missing survey root in static scene')
  names.clear()
  function replace(changes){
    for(const {path,after,beforeBox,afterBox} of changes){
      const old=parts.get(path)
      include(beforeBox,...old.bounds)
      for(const cell of old.cells){
        let n=0
        for(const item of cell)if(item.rank!==old.rank)cell[n++]=item
        cell.length=n
      }
      const next=batch(path,old.rank)
      after.updateWorldMatrix(true,true)
      after.traverse(node=>visit(node,next))
      include(afterBox,...next.bounds)
      for(const cell of next.cells)cell.sort((a,b)=>a.rank-b.rank)
    }
  }
  return {at:index.at,batches,parts,replace}
}
