import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {stationBridge} from '../../survey/kidlington.js'
import {sparseyDeck} from './sparsey.js'
import {arch,brick,face,iron,sides,stone,trim} from '../central/highSouthStone.js'

// OS 25-inch SP 48 14, SP 49 15 and SP 50 13. The turnpike crosses
// the GWR cutting on a skew. Its later bridge gives the crest (EA
// DTM, 71.5 m). Timberwork, masonry profiles and parapets inferred.
function span(a,b,angle,length,width,top,kind){
  return {a,b,c:Math.cos(angle),s:Math.sin(angle),angle,r:length/2,w:width/2,top,kind}
}
const spans=[
  span(-2775,-8518,.31,29,8.2,3.89,'road'),
  span(...stationBridge[1],Math.atan2(22,27),51,8.6,7.53,'rail'),
  span(-1096.45,-8774.2,-.519,21,1.85,-2.42,'timber'),
  span(-548,-7301,-.974,31,8.3,-2.34,'road'),
  span(-512,-7356,-.974,22,8.3,-2.58,'road'),
  span(-365,-7575,-.974,18,8.2,-2.66,'culvert')
]
function surface(p,x){
  const t=Math.max(0,(Math.abs(x)-p.r*.6)/(.4*p.r))
  if(!t)return p.top
  const end=Math.sign(x)*p.r
  return p.top+t*(heightAt(...world(p.a+end*p.c,p.b+end*p.s))+.04-p.top)
}
export function crossingDeck(a,b){
  if(a>825&&a<1310&&b< -5370&&b> -5570)return sparseyDeck(a,b)
  for(const p of spans){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>p.r+5||Math.abs(v)>p.r+5)continue
    const x=u*p.c+v*p.s,z=v*p.c-u*p.s
    if(Math.abs(x)<=p.r&&Math.abs(z)<=p.w)return Math.max(surface(p,x),heightAt(...world(a,b)))
  }
  return null
}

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
