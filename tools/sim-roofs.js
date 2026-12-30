import {spatialIndex} from '../src/core/spatial.js'
import {survey} from './survey-units.js'

// A taller roof can hide hundreds of details under it. Drop a box only
// if the full projection fits both at the point and at skid clearance.
function contains([x,z,c,s,w,d,top],[a,b,u,v,h,k,y]){
  if(y>top)return false
  const along=Math.abs(c*u+s*v)/1e12,across=Math.abs(c*v-s*u)/1e12
  const pad=2850*Math.max(0,along+across-1)
  return Math.abs(c*(a-x)+s*(b-z))/1e6+h*along+k*across+pad<=w&&
    Math.abs(c*(b-z)-s*(a-x))/1e6+h*across+k*along+pad<=d
}

export async function bakeRoofs(){
  const bytes=await document.getElementById('terrain').payload('skyline.bin')
  if(bytes.length%28)throw Error('Incomplete roof survey')
  const rows=new Int32Array(bytes.buffer),roofs=[],covers=spatialIndex(4000)
  for(let i=0;i<rows.length;i+=7){
    const box=[rows[i],rows[i+1],rows[i+2],rows[i+3],rows[i+4],rows[i+5],rows[i+6]]
    const [a,b,c,s,w,d]=box
    if(covers.at(a,b)?.some(roof=>contains(roof,box)))continue
    roofs.push(box)
    if(w*d<250000)continue
    const u=(Math.abs(c*w)+Math.abs(s*d))/1e6,v=(Math.abs(s*w)+Math.abs(c*d))/1e6
    covers.add(box,a-u,b-v,a+u,b+v)
  }
  if(!roofs.length)throw Error('Missing roof survey')
  return roofs
}

export function roofQuery(roofs){
  const index=spatialIndex(12000)
  for(let i=0;i<roofs.length;i++){
    const [a,b,c,s,w,d]=roofs[i]
    const u=(Math.abs(c*w)+Math.abs(s*d))/1e6+4100,v=(Math.abs(s*w)+Math.abs(c*d))/1e6+4100
    index.add(i,a-u,b-v,a+u,b+v)
  }
  return (x,z)=>{
    const [a,b]=survey(x,z)
    let y=-Infinity
    for(const i of index.at(a,b)??[]){
      const [u,v,c,s,w,d,top]=roofs[i]
      if(top>y&&Math.abs(c*(a-u)+s*(b-v))<(w+2850)*1e6&&
         Math.abs(c*(b-v)-s*(a-u))<(d+2850)*1e6)y=top
    }
    return y/1000
  }
}
