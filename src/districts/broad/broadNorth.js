import {holywellPress} from './holywellPress.js'
import {blissYard} from './blissCourt.js'
import {indianInstitute} from './indianInstitute.js'
import {blackwells} from './blackwells.js'
import {kettellHall} from './kettellHall.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {balliolCabStand} from './balliolCabStand.js'
import {theatreHouses} from './theatreHouses.js'

export function broadNorth(s){
  balliolCabStand(s)
  const cream='#e6d9be',stone='#c4ae8d',buff='#d4c3a6',brick='#925748',glass='#39454a',oak='#523e2e',iron='#313632',gold='#efce87',slate='#565862',both=[-1,1],pi=Math.PI
  function frame(x,z,X,Z){
    return placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
  }
  function sash(p,x,y,z,w,h,n=3,c=cream){
    framedSash(p.box,x,y,z,w,h,glass,c,stone,n,4)
  }
  function door(p,x,z,c=oak){
    p.box(x,1.32,z,1.52,2.81,.31,buff)
    p.box(x,1.27,z+.18,1.23,2.57,.18,c)
    for(let k of both)for(let y of [.61,1.67])p.box(x+k*.277,y,z+.284,.441,.839,.04,'#352c25')
    p.ball(x+.43,1.06,z+.35,.066,.065,.084,gold)
    p.box(x,.057,z+.27,1.6,.17,.73,stone)
  }
  function roof(p,x,h,z,w,d,r,c=slate){
    p.gable(x,h,z,w,r,d,buff)
    for(let k of both)p.box(x,h+r/2,z+k*d/4,w+.08,.147,Math.hypot(d/2,r)+.19,c,0,0,k*Math.atan2(2*r,d))
  }
  function stack(p,x,h,z){
    p.box(x,h,z,1.06,3.52,.79,brick)
    p.box(x,h+1.68,z,1.21,.22,.96,'#764c3b')
    for(let k of [-1,0,1])p.cyl(x+k*.31,h+2.09,z,.101,.141,.65,'#ad6552',8)
  }
  kettellHall()
  blackwells()
  blissYard()
  theatreHouses()
  indianInstitute()
  holywellPress()
  // Oblique pre-demolition photograph looking over the Broad. Back
  // workshops, service courts and boundaries are approximate between
  // the surviving Kettell range, Trinity's south wall and Parks Road.
  function back(x,z,X,Z,d,h,r,col=brick){
    const p=frame(x,z,X,Z),w=Math.hypot(X-x,Z-z)
    masonry(p,0,h/2-.4,-d/2,w,h+.8,d,col,0,col===brick?'brick':'rubble')
    p.block(0,-d/2,w,d)
    roof(p,0,h,-d/2,w,d,r)
    const n=Math.max(2,Math.round(w/3.02))
    for(const k of both){
      const side=placed(p,0,k>0?0:-d,k>0?0:pi,0)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        if(j===0)door(side,u,0,oak)
        else sash(side,u,1.78,0,1.23,1.58)
        if(h>5.4)sash(side,u,h-1.69,0,1.18,1.68)
      }
      side.box(0,h,0,w,.15,.23,iron)
    }
    if(h>5.4)stack(p,w/2-.72,h+r-.38,-d/2)
    return p
  }
  back(458.99,12.44,456.21,1.24,5.63,6.04,2.38,buff)
  back(469.15,19.57,465.03,2.11,5.76,7.31,2.61,stone)
  const works=back(459,-7.6,483.8,-15.22,9.38,7.53,3.63,stone)
  for(let i=-1;i<=1;i++){
    const x=i*7.71
    works.gable(x,7.52,-4.69,9.61,3.82,7.48,buff,pi/2)
    sash(works,x,8.48,0,1.52,1.28)
    for(const k of both)works.box(x+k*1.87,9.43,-4.69,5.53,.13,9.81,slate,0,-k*.797)
  }
  back(539.96,-14.62,534.52,-25.74,6.63,6.19,2.8)
  back(524.34,-53.77,539.26,-19.68,8.13,7.08,2.93,buff)
  back(482.63,-28.38,502.54,-36.67,6.22,5.82,2.09)
  for(const [[x,z],[X,Z]] of [
    [[450.8,9.15],[438.45,-38.9]],[[463.3,-17.48],[457.4,-46.6]],
    [[478.8,-23.48],[468.08,-50.99]],
    [[502,-36.6],[494.56,-61.9]],
    [[501.6,-41],[520.6,-49.2]],[[518.86,-16],[533.77,-22.3]],
    [[523,-54.03],[516.11,-68.67]],[[478,-22.9],[451.4,-14.6]]]){
    const p=frame(x,z,X,Z),w=Math.hypot(X-x,Z-z)
    p.box(0,.85,0,w,2.89,.39,buff)
    p.box(0,2.34,0,w+.09,.17,.48,stone)
    p.block(0,0,w,.39,false)
  }
  for(const [x,z,h] of [[454,-24,7.41],[461,-29,8.69],[473,-38,7.14],[484,-48,9.3],[499,-53,9.98],[510,-58,7.8],[510,-29,6.78],[488,-22,6.12],[456,4,5.27]])tree(s,x,z,h)
}
