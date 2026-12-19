import {westernLines} from './west.js'
import {northernLines} from './north.js'
import {wycombeLines} from './wycombe.js'
import {radleyLines} from './radley.js'
import {abingdonLine,culhamMain} from './abingdon.js'

// All sections face out of Oxford. Positive offset is to the left,
// the local +X axis of a vehicle with its chimney towards +Z.
const covered=(ranges,i)=>ranges?.some(([start,end])=>i>=start&&i<end)
function length(p,q){return Math.hypot(p[0]-q[0],p[1]-q[1])}
function section({points,tracks,built,decks,stops=[]}){
  const down=[],up=[],intervals=[]
  // Hermite in plan with unit tangents at survey stations. Preserve
  // straight chords on lengths already modelled in the village builders.
  const tangents=points.map((p,i)=>{
    const a=points[i-1]??p,b=points[i+1]??p,d=length(a,b)
    return [(b[0]-a[0])/d,(b[1]-a[1])/d]
  })
  for(let i=0;i<points.length-1;i++){
    const p=points[i],q=points[i+1],d=length(p,q)
    const existing=covered(built,i),n=Math.ceil(d/6)
    const [a,b,h,r=1.83]=p,[x,z,y,R=1.83]=q
    const [u,v]=tangents[i],[U,V]=tangents[i+1]
    const start=down.length
    for(let j=0;j<n+(i===points.length-2?1:0);j++){
      const t=j/n,k=t*(1-t),l=existing?t:t*t*(3-2*t)
      const s=existing?0:d*k*(1-t),e=existing?0:-d*k*t
      const A=a+(x-a)*l+u*s+U*e,B=b+(z-b)*l+v*s+V*e,H=h+(y-h)*t
      const dx=existing?x-a:(x-a)*6*k+d*(u*(1-t)*(1-3*t)+U*t*(3*t-2))
      const dz=existing?z-b:(z-b)*6*k+d*(v*(1-t)*(1-3*t)+V*t*(3*t-2))
      const w=tracks===2?(r+(R-r)*t)/Math.hypot(dx,dz):0
      down.push([A+w*dz,B-w*dx,H])
      if(tracks===2)up.push([A-w*dz,B+w*dx,H])
    }
    intervals.push({start,end:start+n,existing,grade:!existing&&!covered(decks,i)})
  }
  return {down,up:tracks===2?up:down,intervals,stops,tracks}
}
export const west=westernLines.map(section),north=northernLines.map(section),east=wycombeLines.map(section)
export const south=radleyLines.map(section)
export const abingdon=section(abingdonLine)
export const extensions=[...west,...north,...east,...south,abingdon,section(culhamMain)]

// Keep procedural planting and field hedges out of the new cuttings.
// Index short chords by survey cell, independently of the scene graph.
const cells=new Map()
const key=(a,b)=>Math.floor(a/64)*1024+Math.floor(b/64)
for(const {down,tracks} of extensions){
  const pad=tracks===2?10:7
  for(let i=0;i<down.length;i++){
    const [a,b]=down[i]
    for(let x=Math.floor((a-pad)/64);x<=Math.floor((a+pad)/64);x++)
      for(let z=Math.floor((b-pad)/64);z<=Math.floor((b+pad)/64);z++){
        const id=x*1024+z
        if(!cells.has(id))cells.set(id,[])
        cells.get(id).push([a,b,pad*pad])
      }
  }
}
export function onExtension(a,b){
  const points=cells.get(key(a,b))
  if(points)for(const [x,z,r] of points)if((x-a)**2+(z-b)**2<r)return true
  return false
}
