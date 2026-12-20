import {framedSash,stoneWindow} from '../core/sash.js'
import {facade} from '../core/facade.js'
import {masonry} from '../architecture/materials.js'

// Local street face at z=0, rooms at positive z. Lay the outer leaf
// between openings, with the glazing behind the returns of the masonry.
export function hallFront(p,width,top,colour,bond='ashlar',base=-.7){
  const cut=facade(p,width,top,base,(x,y,z,w,h,d)=>masonry(p,x,y,-z,w,h,d,colour,0,bond))
  function light(x,y,w,h,n=3,bars=3,stone=false){
    const depth=cut(x,y,w,h)
    if(stone)stoneWindow(p,x,y,w,h,n,'#d1bb94','#354348',{depth,side:-1,bars})
    else framedSash(p.box,x,y,0,w,h,'#354348','#e1d7bf','#ceb998',n,bars+1,-1,depth)
  }
  return {light,cut}
}
