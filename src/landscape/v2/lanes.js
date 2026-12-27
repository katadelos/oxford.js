import {spatialIndex} from '../../core/spatial.js'

// Woodeaton Lane, OS SP52/53. Between the common and the wood the
// metalling is 5.3 m wide. One country road texel on touch can span
// both hedges. Recover the surveyed shoulders and crown at the feet
// without enlarging the county map or confusing footpaths with lanes.
// The renderer also imports this module during native shader setup.
// Read the finished plan at ground installation, after terrain and the
// district road lists have completed their asynchronous initialisation.
let index,roadSurfaces
export function surveyLanes(streets){
  roadSurfaces=streets
}
function lanes(){
  const cells=spatialIndex(32)
  for(const [line,width,,sections] of roadSurfaces)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[x,z]=line[i],u=x-a,v=z-b
    const r=(sections?.[i-1].width??width)/2,s=(sections?.[i].width??width)/2
    if(!(u||v)||!r||!s)continue
    const pad=1+Math.max(r,s)
    cells.add({a,b,u,v,r,s},Math.min(a,x)-pad,Math.min(b,z)-pad,Math.max(a,x)+pad,Math.max(b,z)+pad)
  }
  return cells
}

function stroke(data,{a,b,u,v,r,s},left,top,step){
  const len=u*u+v*v
  a-=left;b-=top
  const fringe=step===2?3.2:.7,pad=Math.max(r,s)+fringe
  const l=Math.max(0,Math.floor((a+Math.min(0,u)-pad)/step))
  const t=Math.max(0,Math.floor((b+Math.min(0,v)-pad)/step))
  const right=Math.min(512,Math.ceil((a+Math.max(0,u)+pad)/step))
  const bottom=Math.min(512,Math.ceil((b+Math.max(0,v)+pad)/step))
  for(let j=t;j<bottom;j++)for(let i=l;i<right;i++){
    const x=(i+.5)*step-a,z=(j+.5)*step-b
    const along=Math.max(0,Math.min(1,(x*u+z*v)/len))
    const radius=r+(s-r)*along,d=(x-u*along)**2+(z-v*along)**2
    if(d>(radius+fringe)**2)continue
    const inside=radius-Math.sqrt(d)
    // In flight interpolate signed metres to the verge first. A pair
    // of coarse samples either side of a lane still recover its edge.
    const red=step===2?Math.min(255,128+40*inside):inside>0?55+188*inside/radius:18+26*inside
    const k=j*512+i
    data[k]=Math.max(data[k],Math.round(red))
  }
}

// Anchor both lattices to world coordinates. Recentring by 64 samples
// keeps every overlapping sample identical, including junctions.
let pixels,cx,cz,step=.5
export function drawLanes(data,x,z,above){
  const next=above>(step===2?42:56)?2:.5
  const stride=next*64,u=Math.round(x/stride)*stride,v=Math.round(z/stride)*stride
  if(pixels===data&&u===cx&&v===cz&&next===step||Math.max(Math.abs(u),Math.abs(v))>32000)return false
  if(Math.hypot(x,z)<1350)return false
  index??=lanes()
  cx=u;cz=v;pixels=data;step=next
  data.fill(0)
  const seen=new Set()
  const reach=256*step
  for(let j=v-reach;j<v+reach;j+=32)for(let i=u-reach;i<u+reach;i+=32){
    const bucket=index.at(i,j)
    if(bucket)for(const line of bucket)if(!seen.has(line)){
      seen.add(line)
      stroke(data,line,u-reach,v-reach,step)
    }
  }
  // The first four samples lie outside the circular 220-sample view.
  // The easting is always even, leaving its low bit for the scale.
  new Uint16Array(data.buffer,data.byteOffset,2).set([u+32768+Number(step===2),v+32768])
  return true
}

export function laneCut(x,z){
  if(!pixels||x*x+z*z<1800**2)return
  const i=Math.floor((x-cx)/step+256),j=Math.floor((z-cz)/step+256)
  if(i<32||j<32||i>=480||j>=480)return
  return pixels[j*512+i]>(step===2?110:9)
}
