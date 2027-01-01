import {openLeaf,knobStation} from '../src/architecture/doorLeaf.js'
import {grid,C,S} from '../src/survey/southRoads.js'

export function mm(value){
  if(!Number.isFinite(value))throw Error('Non-finite survey measurement')
  return Math.round(value*1000)
}
export function survey(x,z){
  const [a,b]=grid(x,z)
  return [mm(a),mm(b)]
}
export function axis(x,z){
  return [Math.round((C*x+S*z)*1e6),Math.round((C*z-S*x)*1e6)]
}

// The walking survey already allows for the walker's shoulder. Rust
// tests the radius of each moving body against solid dimensions.
// Keeping both margins pinches the Eagle and Child shut at the latch.
export function boxes(rows,p,inWorld,shoulder){
  for(let i=0;i<p.length;i+=6){
    const x=p[i],z=p[i+1],c=p[i+2],s=-p[i+3]
    const [a,b]=inWorld?survey(x,z):[mm(x),mm(z)]
    const [dx,dz]=inWorld?axis(c,s):[Math.round(c*1e6),Math.round(s*1e6)]
    const w=mm(p[i+4])-shoulder,d=mm(p[i+5])-shoulder
    if(w>0&&d>0)rows.push([a,b,dx,dz,w,d])
  }
}

export function leafBoxes(thresholds){
  // Keep the shoulder probe clear of the door and the projecting knob.
  // Use the same inward quarter-turn as the painted leaf and its glass.
  const leaves=[]
  for(const d of thresholds)if(d.through){
    const {x,z,s,c}=openLeaf(d.x/1000,d.z/1000,d.dx/1e6,d.dz/1e6,d.width/1000,d.right)
    const span=d.width-12
    const box=(u,v,w,h)=>leaves.push([Math.round(1000*x+c*u+s*v),Math.round(1000*z-s*u+c*v),
      Math.round(c*1e6),Math.round(-s*1e6),w,h])
    box(0,0,Math.round(span/2),30)
    box((d.right?-1:1)*span*(knobStation(d.kind)-.5),69,36,39)
  }
  return leaves
}
