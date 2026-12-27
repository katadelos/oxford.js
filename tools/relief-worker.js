import * as T from 'three'
import {compileRelief} from './relief.js'

// The input columns are private copies. The compiler still needs the
// original unwelded faces to build its cross-building frontage proxies.
self.onmessage=({data})=>{
  const buffers=new Set()
  const shapes=data.map(({attributes,index,buildings})=>{
    const g=new T.BufferGeometry()
    const column=a=>new T.BufferAttribute(a.array,a.itemSize,a.normalized)
    for(const [name,a] of Object.entries(attributes))g.setAttribute(name,column(a))
    g.setIndex(column(index))
    g.userData.buildings=buildings
    const shape=compileRelief(g)
    for(const a of Object.values(shape.attributes))buffers.add(a.array.buffer)
    buffers.add(shape.index.array.buffer)
    for(const level of shape.variants??[])buffers.add(level.index.array.buffer)
    return shape
  })
  self.postMessage(shapes,[...buffers])
}
// The module awaits both meshoptimizer WASM instances before listening.
self.postMessage(null)
