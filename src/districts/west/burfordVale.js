import {withSite} from '../../core/site.js'
import {run,sides,oak} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {treeSeed} from '../../landscape/v2/random.js'
import {fords} from '../../survey/signet.js'
import {signet} from './signet.js'
import {boards,stones,spur} from '../../survey/burfordValeWater.js'
import {bridges} from '../../survey/burfordValeLevels.js'
import {bridge} from './valeBridge.js'
import {build as north} from './burfordValeNorth.js'
import {build as south} from './burfordValeSouth.js'
import {build as kencot} from './burfordValeKencot.js'
import {build as rail} from './burfordValeRail.js'

// SP2607. The cart road follows the brook for most of a hundred
// yards. Give the farm its own stone apron below the road fork.
// Timber construction and height of the upstream footway inferred.
export function ford(){
  const bed=material('rubble','#968e7b')
  for(const [line,width,depth=.338] of [[stones,4.67],[spur,3.08],[boards,1.56],...fords])for(let i=1;i<line.length;i++){
    const [a,b,h]=line[i-1],[A,B,H]=line[i],f=run(a,b,A,B)
    const y=(h+H)/2-f.height,angle=Math.atan2(H-h,f.w),span=Math.hypot(f.w,H-h)
    if(line!==boards){
      f.box(0,y-depth/2,0,span+.26,depth,width,bed,0,angle)
      continue
    }
    const count=Math.ceil(span/.262),step=span/count
    for(let n=0;n<count;n++){
      const t=(n+.5)/count-.5
      f.box(f.w*t,y+t*(H-h)-.039,0,step-.007,.078,width,n%3?'#86745c':'#807058',0,angle)
    }
    for(const side of sides)f.box(0,y-.152,side*.56,span+.08,.164,.16,oak,0,angle)
    if(i===1||i===boards.length-1)continue
    const bays=Math.ceil(f.w/2.9)
    for(let j=0;j<bays;j++){
      const t=j/bays-.5
      for(const k of sides)f.box(t*f.w,y+t*(H-h)-1.13,k*.64,.133,1.96,.133,oak)
      f.box(t*f.w,y+t*(H-h)-.31,0,.147,.14,1.54,oak)
      f.box(t*f.w,y+t*(H-h)+.399,-.735,.113,1.26,.113,oak)
    }
    for(const height of [.57,.99])f.box(0,y+height,-.735,span+.05,.095,.1,oak,0,angle)
    f.obstacle(0,-.735,f.w,.107)
  }
}

function banks(s){
  const stems=[
    [-24143,-1836,10],[-24131,-1826,8],[-24126,-1819,11],[-24052,-1702,9],
    [-23808,-159,13],[-23831,-89,11],[-23745,142,9],[-23748,129,7],
    [-23730,303,14],[-23733,319,8],[-23818,666,8],[-23808,688,12],
    [-23758,707,12],[-23797,916,10],[-23783,923,9],[-23774,1137,8],
    [-23644,1284,8],[-23642,1301,9],[-23580,1394,12],[-23584,1407,13],
    [-23465,1619,11],[-23437,1610,10],[-23433,1625,9],[-23412,1620,12],
    [-21498,1564,10],[-21480,1573,11],[-21460,1584,13],[-21445,1593,11],
    [-21429,1602,12],[-21413,1610,9]
  ].map(([a,b,height])=>({a,b,height,width:height*.81,species:'willow',seed:treeSeed(a,b)}))
  fieldTrees(s,stems,[],{worldSpace:false})
}

export function shilton(){
  north()
  ford()
  withSite(null,(_,s)=>banks(s))
}
export function crossings(){
  for(const q of bridges)bridge(q)
}
export function build(){
  signet()
  rail()
  shilton()
  kencot()
  south()
  crossings()
}
