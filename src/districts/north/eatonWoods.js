import {spatialIndex} from '../../core/spatial.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {plantation,plantationLight} from '../../landscape/v2/fieldEcology.js'
import {habits} from '../../landscape/v2/stand.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {random} from '../../landscape/v2/wood.js'
import {outline} from '../../survey/eatonCloses.js'

// The OS shows individual standards and the regular dots in gardens.
// Species in the farm and cottage groups are estimates. Keep the trunk
// obstacles in the district frame, which already carries the rotation.
export function timber(s,trees,edge=[]){
  const light=plantationLight(edge.length?trees.concat(edge):trees)
  const records=trees.map(([type,a,b,h])=>{
    const crown=type==='wood'?.8:2*habits[type].width
    const stem=plantation(type,a,b,h,h*crown,light(a,b))
    const d=h*habits[stem.species].diameter
    s.block(a,b,d,d,false)
    return stem
  })
  // The ride's older trees already have their own stems. Let the
  // younger crowns behind them grow away from that shade.
  const neighbours=edge.map(([species,a,b,height])=>plantation(species,a,b,height,2*height*habits[species].width))
  fieldTrees(s,records,neighbours,{worldSpace:false})
}

// No rows on the 25-inch in Stratfield Brake or in either half of
// Water Eaton Copse. Leave small groups of young growth where a stool
// was cut. Stock, density and glades within the mapped edges inferred.
export function coppice(s,strips,seed,glades,edge=[]){
  workedField({points:outline(strips),use:'wood'})
  const rand=random(seed),space=spatialIndex(12),trees=[]
  function reserve([,a,b,h]){
    const r=2.1+.155*h
    space.add({a,b,r},a-r-5,b-r-5,a+r+5,b+r+5)
  }
  for(const t of edge)reserve(t)
  if(edge.length)plantStand(s,edge.map(([species,a,b,height],i)=>({species,a,b,height,seed:seed+i})))
  for(let i=1;i<strips.length;i++){
    const [a,b,c,d]=strips[i-1],[A,B,C,D]=strips[i]
    const area=Math.abs((A-a+C-c)*(d-b+D-B)-(B-b+D-d)*(c-a+C-A))/4
    const candidates=Math.round(area/18)
    for(let j=0;j<candidates;j++){
      const t=rand(),u=.035+.93*rand()
      const x=(a+t*(A-a))*(1-u)+(c+t*(C-c))*u
      const z=(b+t*(B-b))*(1-u)+(d+t*(D-d))*u
      const opening=glades.some(([e,n,w,l])=>((x-e)/w)**2+((z-n)/l)**2<1)
      const low=opening||u<.12&&rand()<.44
      if(opening&&rand()<.91)continue
      const h=low?3+rand()*4:10+rand()*7.8
      if(space.at(x,z)?.some(p=>(x-p.a)**2+(z-p.b)**2<(p.r+2.1+.155*h)**2))continue
      const tree=[low?'hazel':'wood',x,z,h]
      trees.push(tree)
      reserve(tree)
    }
  }
  timber(s,trees,edge)
}

// Under the open oak at the western end the ride admits light to a
// hazel stool. The lane separates the two groups.
export const northRide=[
  ['oak',-421,-4957,17.4],['ash',-418,-4967,14.7],['hazel',-414,-4959,4.2],
  ['holly',-410,-4966,5.9],['birch',-401,-4968,12.3],['birch',-397,-4965,10.4]
]
export const southRide=[
  ['ash',-416,-4934,14.9],['oak',-405,-4932,15.7],['hazel',-408,-4939,3.8]
]
