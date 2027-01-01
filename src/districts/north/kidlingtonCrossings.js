import {spans,surface} from './kidlingtonCrossingLevels.js'
import {site} from '../../core/site.js'
import {bridgeSurface} from '../../architecture/bridgeRoad.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {material} from '../../architecture/materials.js'
import {brick,iron,sides,stone,trim} from '../../architecture/range.js'

export function kidlingtonCrossings(){
  for(const p of spans){
    const f=site(0,0,p.a,p.b,p.angle),{r,w,kind}=p
    const y=p.top-f.height,timber=kind==='timber',rail=kind==='rail'
    const plank='#786047',cap=rail?'#afa698':trim
    const top=x=>surface(p,x)-f.height
    if(!timber)bridgeSurface(f,{stations:[-r,-r*.6,0,r*.6,r],half:w,level:top})
    const n=Math.ceil(r*2/(timber?.245:.93)),step=2*r/n
    for(let i=0;i<n;i++){
      const x=i*step-r,a=top(x),b=top(x+step),l=Math.hypot(step,b-a)
      const pitch=Math.atan2(b-a,step),mid=x+step/2,h=(a+b)/2
      if(timber){
        f.box(mid,h-.066,0,l-.006,.132,w*2,plank,0,pitch)
        for(const k of sides)f.box(mid,h-.25,k*.64,l+.003,.28,.22,plank,0,pitch)
      }else{
        f.box(mid,h-.14,0,l+.01,.22,w*2,'#a89c82',0,pitch)
        if(Math.abs(mid)>.6*r)f.box(mid,h-1.66,0,l+.014,3,w*2-.08,rail?brick:stone,0,pitch)
      }
    }
    for(const k of sides){
      if(timber){
        for(let j=-6;j<=6;j+=3){
          f.box(j,y+.48,k*.83,.12,1.1,.12,plank)
          if(j)f.box(j,y-1.25,k*.67,.24,2.4,.24,plank)
        }
        for(const v of [.61,1.01])f.box(0,y+v,k*.83,12.45,.09,.09,plank)
        f.obstacle(0,k*.83,12.4,.12)
        continue
      }
      f.box(0,y+.42,k*(w-.21),r*1.22,1.32,.43,rail?brick:stone)
      f.box(0,y+1.11,k*(w-.21),r*1.23,.14,.53,cap)
      f.obstacle(0,k*(w-.21),r*1.22,.43)
      for(const j of sides){
        f.box(j*r*.61,y+.54,k*(w-.21),.69,1.37,.61,rail?brick:stone)
        f.box(j*r*.61,y+1.25,k*(w-.21),.77,.14,.71,cap)
        f.obstacle(j*r*.61,k*(w-.21),.69,.61)
      }
    }
    if(timber)continue
    if(rail){
      for(const k of sides){
        f.box(k*r*.52,y-3.45,0,r*.19,6.73,w*2,brick)
        f.box(0,y-.58,k*(w-.32),r*1.16,.78,.18,iron)
        f.box(0,y-.96,k*(w-.32),r*1.16,.088,.38,iron)
      }
      for(let i=-12;i<=12;i+=2)f.box(i,y-.42,0,.27,.4,w*2,iron)
    }else{
      stoneBridge(f,{length:r*1.23,width:w*2,base:y-4.3,bed:()=>y-.18,
        wall:material('rubble',stone),arches:[{x:0,span:r*.85,spring:y-1.82,rise:1.12,stones:35}],
        ringWidth:.36,dress:[stone,trim,'#bcaa8f']})
    }
  }
}
