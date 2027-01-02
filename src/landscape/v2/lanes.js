import {laneIndex} from '../carriageway.js'
import {halfWidth} from '../wheelways.js'
import {courseAt,localRoads,roadPlanRevision,roadSide} from '../roadPlan.js'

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
    if(red<=data[k])continue
    const surface=tram?192:centre&&offset>radius*5/14?128:finish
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

// The distance field supplies the verge, gutter and crown. Inside the
// kerbs only the surveyed face can choose the finish and course chart.
// Scan at sample centres, with shared edges half open on both axes.
function parcel(data,bed,{poly,owner},left,top,step){
  const {stone,width}=owner
  if(stone==='gravel'||owner.priority<=1)return
  let min=Infinity,max=-Infinity
  for(const [,z] of poly){min=Math.min(min,z);max=Math.max(max,z)}
  const start=Math.max(0,Math.ceil((min-top)/step-.5)),end=Math.min(512,Math.ceil((max-top)/step-.5))
  for(let j=start;j<end;j++){
    const z=top+(j+.5)*step
    let l=Infinity,r=-Infinity
    for(let i=0,k=poly.length-1;i<poly.length;k=i++){
      const [x,y]=poly[i],[u,v]=poly[k]
      if((y>z)===(v>z))continue
      const at=x+(u-x)*(z-y)/(v-y)
      l=Math.min(l,at);r=Math.max(r,at)
    }
    const first=Math.max(0,Math.ceil((l-left)/step-.5)),last=Math.min(512,Math.ceil((r-left)/step-.5))
    for(let i=first;i<last;i++){
      const a=(j*512+i)*4
      const {cross,along,course,skew,width:span}=courseAt(owner,left+(i+.5)*step,z)
      if(!owner.line)data[a]=stone===null?0:step===2?192:154
      else data[a]=Math.max(data[a],step===2?128:48)
      data[a+1]=!stone?width<=3.5?24:0:stone==='macadam'?0:stone==='tram-setts'?192:
        stone==='cobbles'||stone==='centre-setts'&&Math.abs(cross)>Math.min(1.78,.175*span)?128:255
      data[a+2]=course
      data[a+3]=128+Math.round(192*skew)
      bed[a/2]=Math.round(1024*cross)
      bed[a/2+1]=Math.round(1024*along)
    }
  }
}

// Anchor both lattices to world coordinates. Recentring by 64 samples
// keeps every overlapping sample identical, including junctions.
let pixels,cx,cz,revision,step=.5
export function drawLanes(data,x,z,above){
  const next=above>(step===2?42:56)?2:.5
  const stride=next*64,u=Math.round(x/stride)*stride,v=Math.round(z/stride)*stride
  if(Math.max(Math.abs(u),Math.abs(v))>32000)return false
  if(pixels===data&&u===cx&&v===cz&&next===step&&revision===roadPlanRevision)return false
  cx=u;cz=v;pixels=data;step=next;revision=roadPlanRevision
  paintLanes(data,u,v,step)
  return true
}

// Also used by the ground compiler. Never replace the live camera's
// lane cut when reading the finish of a different patch of ground.
export function paintLanes(data,u,v,step){
  const index=laneIndex()
  const bed=new Uint16Array(data.buffer,data.byteOffset+512*512*4,512*512*2)
  data.fill(0,0,512*512*4)
  const seen=new Set()
  const reach=256*step
  for(let j=v-reach;j<v+reach;j+=32)for(let i=u-reach;i<u+reach;i+=32){
    const bucket=index.at(i,j)
    if(bucket)for(const line of bucket)if(!line.access)seen.add(line)
  }
  // Spatial bucket order changes when the window moves. Lay the
  // shoulders in survey order to break equal-distance ties.
  const lines=[...seen].sort((a,b)=>a.order-b.order)
  for(const line of lines)stroke(data,bed,line,u-reach,v-reach,step)
  for(let j=Math.floor((v-reach)/roadSide);j*roadSide<v+reach;j++)
    for(let i=Math.floor((u-reach)/roadSide);i*roadSide<u+reach;i++)
      for(const face of localRoads(i,j))parcel(data,bed,face,u-reach,v-reach,step)
  // The first sample lies outside the circular 220-sample view.
  // The easting is always even, leaving its low bit for the scale.
  new Uint16Array(data.buffer,data.byteOffset,2).set([u+32768+Number(step===2),v+32768])
}

export function laneCut(x,z){
  if(!pixels)return
  const i=Math.floor((x-cx)/step+256),j=Math.floor((z-cz)/step+256)
  if(i<32||j<32||i>=480||j>=480)return
  return pixels[(j*512+i)*4]>(step===2?110:20)
}
