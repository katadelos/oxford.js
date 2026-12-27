import {placed} from '../core/placement.js'

const sides=[-1,1]

// Wheel in the local XY plane. Keep the individual rim segments,
// spokes and nave together when compact scenes omit small fittings.
export function spokedWheel(f,{x,y,z,radius,tyre='#383d3a',spokes='#554032'}){
  const metal={ornament:tyre},wood={ornament:spokes}
  const r=radius-.03,step=Math.PI/8
  f.cyl(x,y,z,.116,.116,.27,metal,9,0,Math.PI/2)
  for(let i=0;i<16;i++){
    const a=i*step,b=a+step
    f.beam(x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z,.063,metal)
    if(i<8)f.box(x,y,z,2*r,.046,.052,wood,0,a)
  }
}

// Taunt POX0117058, Early blanket factory (1898): compressed
// canvas-wrapped bales with two ties. Cross ties on the short
// faces and the consignment are inferred.
export function blanketBale(f,x,y,z,yaw=0){
  const b=placed(f,x,z,yaw,y),canvas='#c9bda4',cord='#7e6e55'
  b.box(0,.43,0,1.14,.82,.93,canvas)
  for(const k of sides){
    b.box(0,.43,k*.466,1.02,.71,.057,canvas)
    b.box(k*.572,.43,0,.059,.69,.82,canvas)
    b.box(k*.31,.43,0,.032,.89,1.013,cord)
    b.box(0,.43,k*.23,1.219,.884,.036,cord)
  }
  b.box(0,.84,0,.99,.052,.81,canvas)
}
