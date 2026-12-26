import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'

const P=Math.PI,R=P/2,D=[-1,1]
export const red='#a14b38',blue='#493d3c',stone='#dfcca7',buff='#b89770',slate='#62616a'
export const face=(b,x,z,a=0)=>placed(b,x,z,a,0)

export function wall(b,x,y,z,w,h,d){
  masonry(b,x,y,z,w,h,d,red,0,'brick')
}

export function pitch(b,w,d,y,h){
  b.gable(0,y,0,w,h,d,red)
  for(const k of D){
    b.box(0,y+h/2,k*d/4,w+.18,.17,Math.hypot(d/2,h)+.24,slate,0,0,k*Math.atan2(h,d/2))
    b.box(0,y,k*d/2,w+.16,.19,.31,blue)
  }
  b.box(0,y+h,0,w+.23,.18,.23,red)
}

// Parks Road and Liddon Quad, G P Landow, Victorian Web, Butterfield
// plates 2 and 4. Stair lights span two landings, with checkerwork in
// the cross gable and narrow flues rising together in a single stack.
export function stack(b,x,z,y,a=0){
  const f=face(b,x,z,a)
  wall(f,0,y-.57,0,3.28,4.37,.79)
  for(const k of D){
    for(let i=-5;i<=5;i++){
      const u=i*.286
      f.box(u,y+.68,k*.407,.157,1.76,.141,red)
      f.box(u,y+.79,k*.414,.157,.18,.162,stone)
      f.box(u,y+1.46,k*.429,.178,.28,.194,buff)
      if(k>0)f.cyl(u,y+1.99,0,.113,.124,.37,red,8)
    }
  }
  for(const v of [-.23,1.68])f.box(0,y+v,0,3.51,.23,1.11,buff)
  f.box(0,y+1.83,0,3.56,.12,1.16,blue)
}
