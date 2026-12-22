import {Color} from 'three'
import {columnBase,capital} from '../classical/orders.js'
import {loft,samples} from '../geometry/surfaces.js'

// Signed turns set handedness. Ease the centreline into the true axis at
// both bearing surfaces without flattening or pinching the circular shaft.
export function solomonicColumn(f,{y,height,radius:r,turns,amplitude=.29,taper=.905,
    colour,trim=colour,order='composite',capitalHeight=2.07*r,phase=0}){
  if(!(height>capitalHeight+r&&r>0&&taper>0&&Math.abs(turns)>0))throw Error('Invalid twisted order')
  const bottom=y+r,top=y+height-capitalHeight
  columnBase(f,{y,radius:r,order:'corinthian',colour})
  loft(f,new Color(colour),samples(Math.ceil(20*Math.abs(turns)),t=>{
    const a=2*Math.PI*turns*t+phase,d=r*(1-(1-taper)*t)
    const u=Math.min(1,Math.min(t,1-t)*Math.abs(turns)*3)
    const e=r*amplitude*u*u*(3-2*u)
    return samples(20,v=>[d*Math.cos(2*Math.PI*v)+e*Math.cos(a),
      bottom+(top-bottom)*t,d*Math.sin(2*Math.PI*v)+e*Math.sin(a)],true)
  }),{caps:true})
  capital(f,{order,y:top,radius:r,neckRatio:taper,height:capitalHeight,volutes:'diagonal',colour:trim})
}
