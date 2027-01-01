import {Group,BufferAttribute,Matrix4} from 'three'
import {readAffine} from '../src/core/instanceGeometry.js'
import {placements} from '../src/world/placements.js'

// A workshop's static members already have their local transforms in
// the placement columns. One frame carries them through district moves.
// Neither a per-batch transform hierarchy nor GPU buffers are needed
// until the viewer installs the corresponding part of the street.
const identity=new Matrix4(),empty=Object.freeze([])
class Batch{
  constructor(frame,geometry,material,rows){
    this.frame=frame
    this.rows=rows
    this.geometry=geometry
    this.material=material
    this.count=rows.count
    this.instanceMatrix={array:rows.positions,itemSize:rows.stride,count:rows.count}
    this.instanceColor=new BufferAttribute(rows.colours,3,rows.colours instanceof Uint8Array)
    this.userData={}
  }
  get parent(){return this.frame.parent}
  get matrixWorld(){return this.frame.matrixWorld}
  getMatrixAt(index,out){readAffine(this.instanceMatrix.array,index,out)}
  traverse(visit){visit(this)}
}
// These are the archive flags shared by every static batch. Placement
// records stay out of Object3D.children and never enter a renderer.
Object.assign(Batch.prototype,{type:'Mesh',isMesh:true,isInstancedMesh:true,
  matrix:identity,children:empty,castShadow:true,receiveShadow:true,visible:true,frustumCulled:true})

export class PlacementList extends Group{
  constructor(count,byteColour){
    super()
    this.columns=placements(count,true,byteColour)
    this.offset=0
    this.placementRecords=[]
  }
  append(geometry,paint,count){
    const {positions,colours,stride}=this.columns
    const first=this.offset,end=first+count
    if(!Number.isSafeInteger(count)||count<0||end>this.columns.count)
      throw Error(`Invalid ${geometry.type} placement range ${first}..${end} of ${this.columns.count}`)
    this.offset=end
    const rows={count,stride,positions:positions.subarray(first*stride,end*stride),
      colours:colours.subarray(first*3,end*3)}
    const record=new Batch(this,geometry,paint,rows)
    this.placementRecords.push(record)
    return record
  }
  // Site labels, surface surveys and lighting see the individual records
  // in submission order. The frame is absent from the published hierarchy.
  traverse(visit){
    for(const record of this.placementRecords)visit(record)
  }
  traverseVisible(visit){
    if(this.visible)this.traverse(visit)
  }
}
