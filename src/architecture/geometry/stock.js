import {BufferGeometry,Float32BufferAttribute} from 'three'
import {indexedSurface} from '../../core/indexedSurface.js'
import {arcSteps} from './curves.js'
import {solidLoft} from './solids.js'

// A name identifies one unit solid, independent of the paint and the
// dimensions at each occurrence. Keep its description plain so house
// plans can record and replay the same member through the box interface.
export function stockLoft(name,rings,loop=false){
  const stockShape={name,rings,loop}
  return paint=>({stockShape,paint})
}

// Cross-section [projection, height] in the unit box. The positive
// projection faces local +Z. Stretch the member along X on placement.
export function stockSection(name,section){
  return stockLoft(name,[-.5,.5].map(x=>section.map(([z,y])=>[x,y,z])))
}

// Sweep a dressed band about an elliptical opening. The two springing
// beds are horizontal. Concentric offsets keep even low segmental heads
// from folding back at the haunch. Share a solid for every identical cut.
export function archBand(f,x,y,z,r,rise,depth,paint){
  const a=Math.abs(r),b=Math.abs(rise),h=b+depth/2
  const stockShape={name:'arch/'+[a,rise,depth].join('/'),arc:[a,rise,depth]}
  f.box(x,y+(rise<0?-1:1)*h/2,z,2*a+depth,h,depth,{stockShape,paint})
}

function curvedBand([r,rise,d]){
  const b=Math.abs(rise),k=rise<0?-1:1,w=2*r+d,h=b+d/2
  const n=2*arcSteps(Math.max(r,b)+d/2,Math.PI/2,.0015)
  const cut=Math.min(.009,d*.14),a=d/2
  // Work in metres before normalising to the instance axes.
  const profile=[[-a,-a],[-a,a-cut],[-a+cut,a],[a-cut,a],[a,a-cut],[a,-a]]
  const rows=Array.from({length:n+1},(_,i)=>{
    const t=i*Math.PI/n
    return profile.map(([u,z])=>[
      Math.cos(t)*(r+Math.max(u,-.96*r))/w,
      k*(Math.sin(t)*(b+Math.max(u,-.96*b))/h-.5),z/d])
  })
  const vertices=[],indices=[]
  function point(p){
    vertices.push(...p)
    return vertices.length/3-1
  }
  // Separate strips preserve sharp fillets, sharing normals along each
  // soffit. Cap the two ends independently of the reveal.
  for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length
    for(let u=0;u<=n;u++){
      const v=point(rows[u][i])
      point(rows[u][j])
      if(u)indices.push(v-2,v-1,v+1,v-2,v+1,v)
    }
  }
  for(const end of [0,n]){
    const ids=rows[end].map(point)
    if(!end)ids.reverse()
    for(let i=2;i<ids.length;i++)indices.push(ids[0],ids[i-1],ids[i])
  }
  if(k<0)indices.reverse()
  return finish(vertices,indices)
}

export function stockGeometry({rings,arc,loop}){
  if(arc)return curvedBand(arc)
  const vertices=[],indices=[]
  for(const {row} of solidLoft(rings,loop)){
    const i=vertices.length/3
    for(const p of row)p.toArray(vertices,vertices.length)
    indices.push(i,i+1,i+2)
    if(row.length===4)indices.push(i,i+2,i+3)
  }
  return finish(vertices,indices)
}

function finish(vertices,indices){
  const shape=new BufferGeometry()
  shape.setAttribute('position',new Float32BufferAttribute(vertices,3))
  shape.setIndex(indices)
  indexedSurface(shape)
  return shape
}
