import {laneIndex,aprons} from '../carriageway.js'
import {halfWidth} from '../wheelways.js'

// Woodeaton Lane, OS SP52/53. Between the common and the wood the
// metalling is 5.3 m wide. One country road texel on touch can span
// both hedges. Recover the surveyed shoulders and crown at the feet
// without enlarging the county map or confusing footpaths with lanes.
function stroke(data,bed,line,left,top,step){
  let {a,b,u,v,r,s,course,finish,centre,tram,radius:span,length,left:lo,right:hi,station,start,end}=line
  const len=u*u+v*v
  a-=left;b-=top
  const fringe=step===2?3.2:.7,pad=span+fringe
  const l=Math.max(0,Math.floor((a+Math.min(0,u)-pad)/step))
  const t=Math.max(0,Math.floor((b+Math.min(0,v)-pad)/step))
  const right=Math.min(512,Math.ceil((a+Math.max(0,u)+pad)/step))
  const bottom=Math.min(512,Math.ceil((b+Math.max(0,v)+pad)/step))
  for(let j=t;j<bottom;j++)for(let i=l;i<right;i++){
    const x=(i+.5)*step-a,z=(j+.5)*step-b
    const along=Math.max(0,Math.min(1,(x*u+z*v)/len))
    const radius=halfWidth(z*u<x*v?lo:hi,along*length,r+(s-r)*along),d=(x-u*along)**2+(z-v*along)**2
    if(d>(radius+fringe)**2)continue
    const offset=Math.sqrt(d),inside=radius-offset
    // In flight interpolate signed metres to the verge first. A pair
    // of coarse samples either side of a lane still recover its edge.
    const red=Math.round(step===2?Math.min(255,128+40*inside):
      inside>0?48+195*inside/radius:48+69*inside)
    const k=(j*512+i)*4
    // The turning supplies the full width of the mouth. Its courses
    // finish on the projected kerb, not on a bisector halfway to the
    // rails. At Carfax the High itself carries the next run of iron.
    if(red<=data[k])continue
    let surface=tram?192:centre&&offset>radius*5/14?128:finish
    if(!tram&&data[k+1]===192){
      const through=step===.5&&!centre
      if(data[k]>=(through?135:181)){
        data[k]=red
        continue
      }
      if(through){
        // The near lane chart encodes 48 at the kerb. Blend before
        // sampling so the seam crosses texels at the actual bearing.
        surface=Math.round(surface*Math.max(0,Math.min(1,(60-data[k])/39)))
        if(surface===192)surface=191
      }
    }
    data[k]=red
    data[k+1]=surface
    data[k+2]=course
    // Unroll the road between the two mitres. A bearing alone turns
    // a texture about the world origin at every station. Here the rows
    // fan slightly, like wedges, and a joint stays put on a long bend.
    const cross=(x*v-z*u)/length,depth=Math.max(.55*length,length+(start-end)*cross)
    const t=((x*u+z*v)/length+cross*start)/depth
    const skew=start+(end-start)*Math.max(0,Math.min(1,t))
    data[k+3]=128+Math.round(192*skew)
    // Millimetre precision, wrapping every sixteen repeats of granite.
    // A fragment needs only the nearest chart, never two crossing runs.
    bed[k/2]=Math.round(1024*cross)
    bed[k/2+1]=Math.round(1024*(station+t*length))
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
        data[a+2]=0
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
  const index=laneIndex()
  cx=u;cz=v;pixels=data;step=next
  const bed=new Uint16Array(data.buffer,data.byteOffset+512*512*4,512*512*2)
  data.fill(0,0,512*512*4)
  const seen=new Set()
  const reach=256*step
  for(let j=v-reach;j<v+reach;j+=32)for(let i=u-reach;i<u+reach;i+=32){
    const bucket=index.at(i,j)
    if(bucket)for(const line of bucket)if(!line.access)seen.add(line)
  }
  // Spatial bucket order changes when the window moves. Lay the
  // through rails first and break equal-distance ties in survey order.
  const lines=[...seen].sort((a,b)=>b.tram-a.tram||a.order-b.order)
  for(const line of lines)stroke(data,bed,line,u-reach,v-reach,step)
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
