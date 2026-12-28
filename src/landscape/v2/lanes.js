import {spatialIndex} from '../../core/spatial.js'

// Woodeaton Lane, OS SP52/53. Between the common and the wood the
// metalling is 5.3 m wide. One country road texel on touch can span
// both hedges. Recover the surveyed shoulders and crown at the feet
// without enlarging the county map or confusing footpaths with lanes.
// The renderer also imports this module during native shader setup.
// Read the finished plan at ground installation, after terrain and the
// district road lists have completed their asynchronous initialisation.
let index,roadSurfaces,aprons
export function surveyLanes(streets,overrides=[]){
  if(streets!==roadSurfaces)index=pixels=undefined
  roadSurfaces=streets
  aprons=overrides
}
function lanes(){
  const cells=spatialIndex(32)
  for(const [line,width,stone,sections] of roadSurfaces)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[x,z]=line[i],u=x-a,v=z-b
    const r=(sections?.[i-1].width??width)/2,s=(sections?.[i].width??width)/2
    if(!(u||v)||!r||!s)continue
    // Keep a course perpendicular to the local run. End it at the
    // mitre, never interpolate two texture rotations across a bend.
    const course=Math.round(Math.atan2(u,v)*256/Math.PI)&255
    const finish=!stone||stone==='macadam'?0:stone==='cobbles'?128:255
    const pad=3.2+Math.max(r,s)
    cells.add({a,b,u,v,r,s,course,finish,centre:stone==='centre-setts'},
      Math.min(a,x)-pad,Math.min(b,z)-pad,Math.max(a,x)+pad,Math.max(b,z)+pad)
  }
  return cells
}

function stroke(data,{a,b,u,v,r,s,course,finish,centre},left,top,step){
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
    const offset=Math.sqrt(d),inside=radius-offset
    // In flight interpolate signed metres to the verge first. A pair
    // of coarse samples either side of a lane still recover its edge.
    const red=Math.round(step===2?Math.min(255,128+40*inside):
      inside>0?48+195*inside/radius:48+69*inside)
    const k=(j*512+i)*4
    if(red<=data[k])continue
    data[k]=red
    data[k+1]=centre&&offset>radius*5/14?128:finish
    data[k+2]=course
    data[k+3]=Math.min(255,Math.round(offset*16))
  }
}

// Match the two polygon overrides painted over the district roads.
// The open apron at The Plain surrounds an unpaved former churchyard.
function parcel(data,[line,paved],left,top,step){
  const origin=line[0]
  if(Math.abs(origin[0]-left-256*step)>256*step+128||
    Math.abs(origin[1]-top-256*step)>256*step+128)return
  const crossings=[]
  for(let j=0;j<512;j++){
    const z=top+(j+.5)*step
    crossings.length=0
    for(let i=0,k=line.length-1;i<line.length;k=i++){
      const [x,y]=line[i],[u,v]=line[k]
      if((y<z)!==(v<z))crossings.push(x+(u-x)*(z-y)/(v-y))
    }
    crossings.sort((a,b)=>a-b)
    for(let k=1;k<crossings.length;k+=2){
      const start=Math.max(0,Math.round((crossings[k-1]-left)/step))
      const end=Math.min(512,Math.round((crossings[k]-left)/step))
      for(let i=start;i<end;i++){
        const a=(j*512+i)*4
        data[a]=paved?step===2?192:154:0
        data[a+1]=paved?255:0
        data[a+2]=paved?128:0
        data[a+3]=0
      }
    }
  }
}

// Anchor both lattices to world coordinates. Recentring by 64 samples
// keeps every overlapping sample identical, including junctions.
let pixels,cx,cz,step=.5
export function drawLanes(data,x,z,above){
  const next=above>(step===2?42:56)?2:.5
  const stride=next*64,u=Math.round(x/stride)*stride,v=Math.round(z/stride)*stride
  if(pixels===data&&u===cx&&v===cz&&next===step||Math.max(Math.abs(u),Math.abs(v))>32000)return false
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
  for(const override of aprons)parcel(data,override,u-reach,v-reach,step)
  // The first sample lies outside the circular 220-sample view.
  // The easting is always even, leaving its low bit for the scale.
  new Uint16Array(data.buffer,data.byteOffset,2).set([u+32768+Number(step===2),v+32768])
  return true
}

export function laneCut(x,z){
  if(!pixels)return
  const i=Math.floor((x-cx)/step+256),j=Math.floor((z-cz)/step+256)
  if(i<32||j<32||i>=480||j>=480)return
  return pixels[(j*512+i)*4]>(step===2?110:20)
}
