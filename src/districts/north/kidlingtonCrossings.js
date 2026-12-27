import {spans,surface} from './kidlingtonCrossingLevels.js'
import {site} from '../../core/site.js'
import {arch,brick,face,iron,sides,stone,trim} from '../../architecture/range.js'
export function kidlingtonCrossings(){
  for(const p of spans){
    const f=site(0,0,p.a,p.b,p.angle),{r,w,kind}=p
    const y=p.top-f.height,timber=kind==='timber',rail=kind==='rail'
    const plank='#786047',cap=rail?'#afa698':trim
    const road=timber?plank:'#a89c82'
    f.box(0,y-.1,0,r*1.2,.2,w*2,road)
    for(const k of sides){
      const h=surface(p,r*k)-f.height,slope=k*Math.atan2(h-y,r*.4),l=Math.hypot(h-y,r*.4)
      f.box(k*r*.8,(h+y)/2-.1,0,l+.06,.2,w*2,road,0,slope)
      if(timber){
        f.box(0,y-.29,k*.64,r*1.26,.27,.22,plank)
        for(let j=-6;j<=6;j+=3){
          f.box(j,y+.48,k*.83,.12,1.1,.12,plank)
          if(j)f.box(j,y-1.25,k*.67,.24,2.4,.24,plank)
        }
        for(const v of [.61,1.01])f.box(0,y+v,k*.83,12.45,.09,.09,plank)
        f.obstacle(0,k*.83,12.4,.12)
        continue
      }
      const drop=rail?6.9:4.3
      f.box(k*r*.52,y-drop/2,0,r*.19,drop-.17,w*2,rail?brick:stone)
      f.box(0,y+.42,k*(w-.21),r*1.22,1.32,.43,rail?brick:stone)
      f.box(0,y+1.11,k*(w-.21),r*1.23,.14,.53,cap)
      f.obstacle(0,k*(w-.21),r*1.22,.43)
      for(const j of sides){
        f.box(j*r*.61,y+.54,k*(w-.21),.69,1.37,.61,rail?brick:stone)
        f.box(j*r*.61,y+1.25,k*(w-.21),.77,.14,.71,cap)
      }
    }
    if(timber)continue
    f.box(0,y-.41,0,r*1.15,.45,w*2,rail?iron:stone)
    if(kind==='road'){
      for(const k of sides){
        arch(face(f,0,w*k,k<0?Math.PI:0),0,y-1.66,r*.43,1.12,.26,.33,stone)
      }
    }
  }
}
