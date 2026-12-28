import {BufferGeometry,Float32BufferAttribute} from 'three'
import {indexedSurface} from '../../core/indexedSurface.js'
import {solidLoft} from './solids.js'

// A name identifies one unit solid, independent of the paint and the
// dimensions at each occurrence. Keep its description plain so house
// plans can record and replay the same member through the box interface.
export function stockLoft(name,rings){
  const stockShape={name,rings}
  return paint=>({stockShape,paint})
}

// Cross-section [projection, height] in the unit box. The positive
// projection faces local +Z. Stretch the member along X on placement.
export function stockSection(name,section){
  return stockLoft(name,[-.5,.5].map(x=>section.map(([z,y])=>[x,y,z])))
}

export function stockGeometry({rings}){
  const vertices=[],indices=[]
  for(const {row} of solidLoft(rings)){
    const i=vertices.length/3
    for(const p of row)p.toArray(vertices,vertices.length)
    indices.push(i,i+1,i+2)
    if(row.length===4)indices.push(i,i+2,i+3)
  }
  const shape=new BufferGeometry()
  shape.setAttribute('position',new Float32BufferAttribute(vertices,3))
  shape.setIndex(indices)
  indexedSurface(shape)
  return shape
}
