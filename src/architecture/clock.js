import {pi,trim} from './range.js'

// A dial in the elevation plane. Keep the hour strokes and hands at
// close range on touch devices, including on small rooftop clocks.
export function clock(f,y,z,r,{rim=trim,face='#2a3639',marks='#d0b174'}={}){
  const paint={ornament:marks}
  f.cyl(0,y,z,r+.12,r+.12,.18,rim,32,0,pi/2)
  f.cyl(0,y,z+.1,r,r,.09,face,32,0,pi/2)
  for(let j=0;j<12;j++){
    const t=j*pi/6
    f.box(.8*r*Math.sin(t),y+.8*r*Math.cos(t),z+.16,.044,.17*r,.048,paint,0,-t)
  }
  for(const [x,v] of [[-.42,.29],[.53,.48]])f.beam(0,y,z+.18,r*x,y+r*v,z+.18,.057,paint)
}
