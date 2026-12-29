import {build as north} from './southmoorValeNorth.js'
import {build as south} from './southmoorValeSouth.js'
import {build as crossings} from './southmoorValeWater.js'
import {withSite} from '../../core/site.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed,plantation,plantationLight} from '../../landscape/v2/fieldEcology.js'
import {fieldMargins,fieldMasks} from '../../landscape/v2/fieldMasks.js'
import {random} from '../../landscape/v2/random.js'
import {nearestBank} from '../../water/valley.js'
import {plotTrees} from '../../survey/oxfordWestFields.js'
import {closes} from '../../survey/southmoorValeFields.js'
import {roads} from '../../survey/southmoorValeRoads.js'
import {copses,pine,birch,clumps,banks} from '../../survey/southmoorValeWoods.js'

function ground(ring,use,priority){
  const points=[]
  for(let i=0;i<ring.length;i+=2)points.push([ring[i],ring[i+1]])
  workedField({points,use,priority})
}

function woods(){
  const blocked=fieldMasks(fieldMargins(roads)),records=[]
  function tree(type,a,b,h,w){
    if(blocked(a,b,'plantation')||nearestBank(a,b)?.distance<.9)return
    records.push([type,a,b,h,w])
  }
  for(const [type,plots] of [['wood',copses],['pine',pine],['birch',birch]]){
    for(const ring of plots){
      ground(ring,'wood',-5)
      const rand=random(fieldSeed(ring[0],ring[1]))
      for(const [,a,b,h,w] of plotTrees(rand,[ring],[]))
        tree(type,a,b,h,type==='wood'?w:.66*w)
    }
  }
  // Broad crowns near the house, with turf running under them.
  for(const [x,z,r] of clumps){
    const rand=random(fieldSeed(x,z))
    for(let k=0;k<r*r/148;k++){
      const d=r*Math.sqrt(rand()),angle=rand()*2*Math.PI
      const h=13+rand()*7
      tree(rand()<.7?'oak':'chestnut',x+d*Math.cos(angle),z+d*Math.sin(angle),h,h*1.07)
    }
  }
  for(const [a,b] of banks){
    const rand=random(fieldSeed(a,b)),cut=rand()<.41
    const h=cut?4+rand()*2:8+rand()*5
    tree(cut?'pollard':'willow',a,b,h,h*.93)
  }
  const light=plantationLight(records)
  const trees=records.map(([type,a,b,h,w])=>plantation(type,a,b,h,w,light(a,b)))
  withSite(null,(_,s)=>{
    for(const t of trees)s.obstacle(t.a,t.b,.056*t.height,.056*t.height)
    fieldTrees(s,trees,[],{worldSpace:false})
  })
}

export function build(){
  for(const [use,plots] of Object.entries(closes))for(const ring of plots)ground(ring,use,-6)
  woods()
  north()
  south()
  crossings()
}
