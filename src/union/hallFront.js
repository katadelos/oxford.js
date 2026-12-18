import {facade} from '../core/facade.js'
import {masonry} from '../districts/west/castle.js'

// Local street face at z=0, rooms at positive z. Lay the outer leaf
// between openings, with the glazing behind the returns of the masonry.
export function hallFront(p,width,top,colour,bond='ashlar',base=-.7){
  const cut=facade(p,width,top,base,(x,y,z,w,h,d)=>masonry(p,x,y,-z,w,h,d,colour,0,bond))
  function light(x,y,w,h,n=3,bars=3,stone=false){
    const depth=-cut(x,y,w,h)
    const trim=stone?'#d1bb94':'#e1d7bf'
    p.box(x,y,depth,w,h,.05,{inset:'#354348'})
    for(const k of [-1,1]){
      p.box(x+k*(w/2-.036),y,depth-.036,.072,h,.109,trim)
      p.box(x,y+k*(h/2-.036),depth-.036,w,.072,.109,trim)
    }
    for(let i=1;i<n;i++)p.box(x+w*(i/n-.5),y,stone?.015:depth-.041,stone?.127:.038,h,stone?.235:.052,trim)
    for(let i=1;i<=bars;i++)p.box(x,y+h*(i/(bars+1)-.5),stone?.015:depth-.046,w,stone?.133:i*2===bars+1?.079:.036,stone?.238:.05,trim)
    p.box(x,y-h/2-.076,-.027,w+.29,.149,.31,'#ceb998')
    p.box(x,y+h/2+.099,.036,w+.27,.197,.231,trim)
  }
  return {light,cut}
}
