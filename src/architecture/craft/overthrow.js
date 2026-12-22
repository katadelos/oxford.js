import {face,pi,sides} from '../range.js'
import {repeatRelief} from '../nearby.js'
import {samples} from '../geometry/surfaces.js'
import {ironBar,scroll,castLeaf,spear} from './wrought.js'

// Ironwork above a gate stays on the fixed standards when the leaves swing.
// The inset badge and its charge belong to the building.
export function overthrow(f,{width,height,post=.32,colour='#242527',badge}){
  const b=width/2,a=b+post/2,paint={ornament:colour}
  const bar=(path,gauge=.022)=>ironBar(f,path,{width:gauge,depth:.036,colour})
  const rail=(x,y,w,h=.042)=>f.box(x,y,0,w,h,.059,paint)
  const curl=(x,y,k,r,to)=>scroll(f,{x,y,radius:r,colour,hand:k,start:k<0?pi:0,to})
  for(const k of sides){
    const x=k*a
    for(const u of [b,b+post])f.box(k*u,height/2,0,.044,height,.066,paint)
    for(const y of [.092,.72,height-.12])rail(x,y,post)
    for(const side of sides){
      curl(x+side*.054,height+.122,side,.082,[x,height+.38,0])
      curl(x+side*.063,height+.321,-side,.059,[x,height+.17,0])
    }
    spear(f,{x,y:height+.367,height:.206,colour})
  }
  const rows=Math.max(2,Math.round(height/.39)),step=(height-.25)/rows
  repeatRelief(f,sides.flatMap(k=>Array.from({length:rows},(_,i)=>({x:k*a,y:.116+step*i}))),g=>{
    ironBar(g,[[0,0,0],[0,step,0]],{width:.017,colour})
    for(const k of sides)for(const side of sides)
      scroll(g,{x:k*post*.22,y:step*(.5+side*.225),radius:post*.19,colour,
        width:.014,hand:side*k,start:k<0?pi:0,to:[0,step*.5,0]})
  })
  rail(0,height,width+2*post,.062)
  rail(0,height+.32,width)
  for(const k of sides){
    for(let j=0;j<3;j++){
      const x=k*(j+.5)*b/3
      for(const side of sides)
        curl(x+side*b/13,height+.15,side,.092,[x,height+(k===side?.31:.014),0])
    }
    const crest=samples(14,t=>[k*(.096+t*b*.72),height+.32+.34*(1-t)**2,.006])
    bar(crest,.034)
    curl(k*.324,height+.448,-k,.096,[k*.129,height+.54,0])
    curl(k*(b-.21),height+.4,k,.083,[k*b,height+.312,0])
    for(let j=0;j<4;j++)castLeaf(f,{x:k*(.237+.094*j),y:height+.48-.039*j,
      length:.179-.017*j,angle:k*(.5+.3*j),colour})
  }
  for(let i=-3;i<=3;i++)castLeaf(f,{x:0,y:height+.322,z:.036,length:.324,
    width:.078,angle:i*.224,colour})
  spear(f,{y:height+.64,height:.196,colour})
  badge?.(face(f,0,.066),height+.17)
  return {clear:width,top:height+.836}
}
