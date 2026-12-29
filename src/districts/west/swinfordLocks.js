import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {run,sides,slate,iron,oak,brick,stack,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {outbuilding,stone,buff,lime,green} from '../east/oldHeadingtonFabric.js'
import {bridge} from './valeBridge.js'
import {skinners,lockWalk,weirWalk,gardenWalk} from './swinfordLockLevels.js'
import {pinkhillGates,pinkhillHead,swinfordPool,eynshamWeir} from '../../survey/swinfordWater.js'

const timber=material('wood','#726047'),wet=material('wood','#47392b')

// Pinkhill Lock, NLS 25-inch SP4407, BM 202.8. The coping follows
// the straight strip between the two sets of mitres. Full chamber,
// closed balance gates. Leaf joints and iron straps reconstructed.
function chamber(){
  const g=run(...pinkhillGates[0],...pinkhillGates[1])
  const f=placed(g,0,0,0,pinkhillHead-g.datum)
  const masonry=material('weatheredAshlar',stone)
  for(const k of sides){
    f.box(0,-.84,k*3.03,g.w+3.4,2.88,1.08,masonry)
    for(let i=-13;i<=13;i++)f.box(1.35*i,.68,k*3.12,1.34,.184,1.39,buff)
    for(let i=-2;i<=2;i++){
      f.cyl(i*6.6,.96,k*3.44,.117,.14,.43,iron,10)
      f.cyl(i*6.6,1.19,k*3.44,.18,.18,.069,iron,10)
    }
    for(const p of sides){
      const x=p*g.w/2
      const frame=placed(f,x,2.5*k,Math.atan2(-k*2.5,.96),0)
      const w=Math.hypot(2.5,.96)
      frame.box(-w/2,-.65,0,w,2.62,.154,wet)
      for(const y of [-1.62,-.55,.48])frame.box(-w/2,y,-.143*k,w,.21,.17,timber)
      frame.beam(-w+.14,.38,-.14*k,-.13,-1.56,-.14*k,.134,timber)
      frame.box(0,-.36,0,.265,3.18,.272,oak)
      frame.box(-w+.089,-.62,0,.178,2.76,.26,timber)
      frame.box(.68,1.028,0,2*w+1.36,.27,.235,wet)
      frame.box(w+.85,1.028,0,1.03,.278,.245,lime)
      for(const y of [.36,-.68])frame.box(-.43,y,.084*k,1.11,.099,.029,iron)
    }
  }
}

// A row of removable paddles closes a bay against its lower sill.
// Leave the single longer beam legible at Eynsham. Eynsham Record 21
// (2004), 'Eynsham Wharf', on the flash before the 1928 pound lock.
function paddles(f,w,n){
  const step=w/n
  for(let i=0;i<=n;i++){
    const x=step*(i-n/2)
    f.box(x,-.51,0,.29,3.33,.29,wet)
    if(i===n)continue
    const pitch=(step-.23)/6
    for(let j=0;j<6;j++){
      const a=x+.115+pitch*(j+.5)
      f.box(a,-.52,.147,pitch-.023,1.68,.148,timber)
      f.box(a,.46,.231,.086,1.98,.103,oak)
      f.box(a,.16,.287,pitch*.84,.078,.038,iron)
    }
    f.box(x+step/2,.65,0,step+.07,.31,.29,wet)
    f.box(x+step/2,-1.28,0,step+.07,.29,.28,wet)
  }
}
function sluices(){
  const p=site(0,0,weirWalk.a,weirWalk.b,weirWalk.angle)
  paddles(placed(p,0,.882,0,pinkhillHead-p.datum),30,8)
  const q=site(0,0,...eynshamWeir,-.994)
  const f=placed(q,0,0,0,swinfordPool-q.datum)
  paddles(placed(f,3.72,0,0,0),13.56,4)
  paddles(placed(f,-6.78,0,0,0),7.44,1)
  f.box(-6.78,.93,0,8.07,.25,.32,oak)
  f.box(-3.05,.769,0,.44,.76,.41,iron)
  f.box(3.72,.83,-.592,14.01,.17,.98,timber)
  for(let i=0;i<5;i++){
    const x=3.39*i-3.06
    f.box(x,.19,-1.02,.178,3.38,.17,oak)
    f.beam(x,-.69,.03,x,.78,-1.02,.158,timber)
  }
  f.box(3.72,1.82,-1.02,13.87,.102,.124,timber)
}

// 1903. Hanson, The development of modern Farmoor 1900–1974, p.12
// gives a wooden house. OS 25-inch, plot 571 gives the two structures.
// Thacker, The Thames Highway II, Pinkhill, distinguishes Siret's
// kitchen garden from Smith's later formal beds. The Royal River
// (1885) notes blue and white cornflowers running beside the lock.
function lockGarden(s){
  const g=run(-6944.8,-620.9,-6943.1,-629.5)
  const {front,ends,rear}=streetRange({id:'pinkhill/keeper',period:1903,
    source:'OS SP4407, plot 571. Hanson, Farmoor, p.12.',
    inferred:'Pitch, weatherboarding, chimney position and all openings.',
    wall:material('wood','#867358'),roof:{rise:2.81,cover:slate},
    gableEnds:sides,depth:8.63,eaves:2.95},g)
  front.door({id:'lock',x:0,width:.98,height:2.18,sill:.107,paint:green})
  for(const k of sides){
    front.opening({id:'front-'+k,x:2.72*k,y:1.61,width:1.28,height:1.36,kind:'casement',lights:2})
    ends[k].opening({id:'gable-'+k,x:0,y:3.81,width:.91,height:1.06,kind:'casement',lights:2})
    ends[k].opening({id:'side-'+k,x:1.85,y:1.54,width:1.08,height:1.27,kind:'casement',lights:2})
    rear.opening({id:'rear-'+k,x:2.36*k,y:1.57,width:1.15,height:1.12,kind:'casement',lights:2})
  }
  stack(g,-3.44,5.91,-4.315,2,brick)
  outbuilding(-6950,-652,-6949,-658,3.22,2.37)
  parcel([[-7002,-642],[-6979,-666],[-6945,-663],[-6941,-646],[-6947,-614],[-6995,-596]],lawn)
  path([[-6947.58,-646.95],[-6943,-643],[-6948,-614],[-6967,-606],[-7002,-589]],1.25)
  path([[-7013,-587],[-7021,-585],[-7030,-588]],1.3)
  for(let i=0;i<6;i++){
    const a=-7000+5*i
    parcel([[a,-624],[a+3.8,-624],[a+6.2,-606],[a+2.4,-606]],{height:.15,colour:i%2?'#736140':'#67703a'})
  }
  for(const [a,b,h] of [[-7004,-631,8],[-6993,-640,7],[-6986,-648,8],[-6977,-650,6],
    [-6963,-659,8],[-6977,-598,7],[-7017,-604,8],[-7026,-613,11]])tree(s,a,b,h)
  const bed=run(-6947.3,-611.6,-6942.5,-640.8)
  for(let i=-34;i<=34;i++){
    const x=i*.43,z=i%2?.16:-.16,y=groundLevel(bed,x,z)
    bed.ball(x,y+.097,z,.34,.196,.37,'#637337')
    bed.ball(x,y+.276,z,.127,.105,.129,i%3?'#617bb6':'#eee4c9')
  }
}

export function swinfordLocks(s){
  for(const q of [skinners,lockWalk,weirWalk,gardenWalk])bridge(q)
  chamber()
  sluices()
  lockGarden(s)
}
