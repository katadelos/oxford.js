import {spatialIndex} from '../core/spatial.js'

// Each panel runs along the kerb, then back along the building line.
// In world x,z the front lies to the left of AB (positive cross product).
// The two rises are relative to the ground. A negative first rise marks
// independent paving, e.g. a flagged court, with no carriageway edge.
export function pavementSurface(){
  const surfaces=[],tiles=spatialIndex(5)
  const priority=[]
  function add(ax,az,bx,bz,cx,cz,dx,dz,edge,front,order){
    const i=surfaces.length
    priority.push(order??-1)
    surfaces.push(ax,az,bx,bz,cx,cz,dx,dz,edge,front)
    tiles.add(i,Math.min(ax,bx,cx,dx),Math.min(az,bz,cz,dz),
      Math.max(ax,bx,cx,dx),Math.max(az,bz,cz,dz),order===undefined?undefined:compare)
  }
  // Preserve the survey precedence at overlapping junctions even when
  // adjacent street packets finish in the opposite order.
  const compare=(a,b)=>priority[a/10]-priority[b/10]
  function install(data,order){
    for(let i=0;i<data.length;i+=10)
      add(data[i],data[i+1],data[i+2],data[i+3],data[i+4],
        data[i+5],data[i+6],data[i+7],data[i+8],data[i+9],order?.[i/10])
  }
  function hand(x,z,c,t,w,d,side,rise,back){
    const k=side||1,u=k*c*w,v=-k*t*w,a=k*t*d,b=k*c*d
    // A laid strip records the flags, excluding the edging stone.
    const e=side?.19:0
    add(x-u-a-k*t*e,z-v-b-k*c*e,x+u-a-k*t*e,z+v-b-k*c*e,
      x+u+a,z+v+b,x-u+a,z-v+b,side?rise:-rise,back)
  }
  const p=surfaces
  // Do not erode transverse joints. A change of stone, station, or tile
  // never opens a gap under a foot. Clearance applies to the two banks.
  function sample(x,z,clearance,sin,cos){
    const bucket=tiles.at(x,z)
    if(bucket)for(let j=0;j<bucket.length;j++){
      const i=bucket[j],ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3]
      const cx=p[i+4],cz=p[i+5],dx=p[i+6],dz=p[i+7]
      if((cx-bx)*(z-bz)-(cz-bz)*(x-bx)<-1e-7||
         (ax-dx)*(z-dz)-(az-dz)*(x-dx)<-1e-7)continue
      const u=bx-ax,v=bz-az,a=u*(z-az)-v*(x-ax)
      if(a< -1e-7)continue
      const m=dx-cx,n=dz-cz,b=m*(z-cz)-n*(x-cx)
      if(b< -1e-7)continue
      const edge=p[i+8]
      if(sin!==undefined){
        const dot=sin*u+cos*v
        if(edge>0&&dot*dot>.36*(u*u+v*v))return a/dot
        continue
      }
      const span=Math.sqrt(u*u+v*v),near=a/span
      const far=m||n?b/Math.sqrt(m*m+n*n):(u*(cz-z)-v*(cx-x))/span
      if(near<clearance-1e-6||far<clearance-1e-6)continue
      const h=Math.abs(edge)
      return h+(p[i+9]-h)*near/Math.max(.00001,near+far)
    }
  }
  const pavement=(x,z,clearance=0)=>sample(x,z,clearance)??0
  const kerb=(x,z,sin,cos)=>sample(x,z,0,sin,cos)
  return {surfaces,install,hand,add,pavement,kerb}
}
