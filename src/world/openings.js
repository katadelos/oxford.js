import {spatialIndex} from '../core/spatial.js'
import {facingDepth} from '../core/facade.js'

// Both the local solver and the compiler must admit the same neighbours.
export const searchMargin=.35

// Openings and their surrounds are measured in one rigid workshop frame.
// A positive address gives a wall and one of its four faces. Zero leaves
// a freestanding fitting alone. Equal-depth ties follow survey order.
export function wallPlane(wall,side){
  const {x,y,z,w,h,d,a}=wall
  const yaw=a+side*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw),r=(side%2?w:d)/2
  return {x:x+r*s,y,z:z+r*c,w:side%2?d:w,h,depth:2*r,a:yaw,c,s}
}

export function local(f,p){
  const dx=p.x-f.x,dz=p.z-f.z
  return [dx*f.c-dz*f.s,p.y-f.y,dx*f.s+dz*f.c]
}

function* fitFaces(walls,doors,panes,faces){
  const cells=new Map()
  function reserve(p,id,door){
    if(!door&&p.fitted&&p.color.depth<0)return
    const k=Math.floor(p.x/4)+65536*Math.floor(p.z/4)
    let bucket=cells.get(k)
    if(!bucket)cells.set(k,bucket=[])
    bucket.push({p,door,id,gap:door ? .66 : .31})
  }
  for(let i=0;i<doors.length;i++)reserve(doors[i],i,true)
  for(let i=0;i<panes.length;i++)reserve(panes[i],doors.length+i,false)
  if(!cells.size)return
  for(let n=0;n<walls.length;n++){
    if(n%128===127)yield
    for(let side=0;side<4;side++){
      const {x:X,y,z:Z,c,s,w,h,depth:thickness}=wallPlane(walls[n],side)
      const dx=Math.abs(c)*w/2+searchMargin,dz=Math.abs(s)*w/2+searchMargin
      const left=Math.floor((X-dx)/4),right=Math.floor((X+dx)/4)
      const near=Math.floor((Z-dz)/4),far=Math.floor((Z+dz)/4)
      for(let j=near;j<=far;j++)for(let k=left;k<=right;k++){
        const bucket=cells.get(k+65536*j)
        if(!bucket)continue
        for(const cut of bucket){
          const {p,door,gap}=cut
          const alignment=c*p.c+s*p.s
          const dx=p.x-X,dz=p.z-Z,depth=dx*s+dz*c
          const u=dx*c-dz*s,v=p.y-y
          if(door){
            // Reserve a second recess across the room and a facing on each return.
            if(thickness<4.14||alignment<.99999||depth<-.01||depth>=gap||
              Math.abs(u)+p.w/2+facingDepth>w/2||Math.abs(v)+p.h/2>h/2)continue
          }else{
            if(Math.abs(alignment)<.99999||depth<(p.fitted?-.115:-.5*p.d-.006)||
              Math.abs(depth)>=Math.abs(gap)||Math.abs(u)+p.w/2>w/2+.001||
              Math.abs(v)+p.h/2>h/2+.001)continue
          }
          faces[cut.id]=4*n+side+1
          cut.gap=depth
        }
      }
    }
  }
}

// Negative matches identify projecting sills. A continuous string course,
// bay floor or shop counter cannot follow an individual pane into its cut.
function fitBar(b,candidates){
  const c=Math.cos(b.a),s=Math.sin(b.a)
  for(const p of candidates){
    if(p.fitted)continue
    const [x,y,z]=local(p,b)
    const alignment=Math.abs(p.c*c+p.s*s)
    if(alignment>.99999&&Math.abs(x)<.035&&z>-.2&&z<.18&&
      b.d>.2&&b.w>=p.w+.09&&b.w<=p.w+.58&&Math.abs(y+(p.h+b.h)/2)<.078)return -p.id
    if(b.d>.2||z<-.03||z>.18||Math.abs(y)+b.h/2>p.h/2+.035)continue
    // A vertical bar may have its thin axis along either local axis.
    if(alignment<.99999&&(alignment>.00001||b.w>.2))continue
    if(Math.abs(x)+(alignment>.5?b.w:b.d)/2<=p.w/2+.035)return p.id
  }
  return 0
}

// Only store relationships. Stone colour, hinge operation and the actual
// cut surfaces come from the current members when the plan is applied.
export function* openingPlan({walls,doors,panes,backs,bars}){
  const faces=new Int32Array(doors.length+panes.length)
  yield* fitFaces(walls,doors,panes,faces)
  const windows=spatialIndex(3)
  for(let i=0;i<panes.length;i++){
    const address=faces[doors.length+i]-1
    if(address<0)continue
    const {x,y,z,w,h,fitted}=panes[i]
    if(!backs.length&&(!bars.length||fitted))continue
    const {c,s}=wallPlane(walls[address>>2],address&3)
    const dx=Math.abs(c)*w/2+searchMargin,dz=Math.abs(s)*w/2+searchMargin
    windows.add({id:i+1,x,y,z,w,h,c,s,fitted},x-dx,z-dz,x+dx,z+dz)
  }
  // A board can frame several lights. Its end offset counts all matches
  // through this board, preserving their order across the opening.
  const ends=new Int32Array(backs.length),lights=[]
  for(let i=0;i<backs.length;i++){
    if(i%128===127)yield
    const b=backs[i]
    for(const p of windows.at(b.x,b.z)??[]){
      if(Math.abs(b.c*p.c+b.s*p.s)<.99999)continue
      const [x,y,z]=local(b,p)
      if(Math.abs(z)>.28||Math.abs(x)+p.w/2>b.w/2+.002||
        Math.abs(y)+p.h/2>b.h/2+.002)continue
      lights.push(p.id-1)
    }
    ends[i]=lights.length
  }
  const members=new Int32Array(bars.length)
  for(let i=0;i<bars.length;i++){
    if(i%128===127)yield
    const b=bars[i],candidates=windows.at(b.x,b.z)
    if(candidates)members[i]=fitBar(b,candidates)
  }
  return {faces,ends,lights:Int32Array.from(lights),members}
}
