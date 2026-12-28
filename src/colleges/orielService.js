import {carving} from '../architecture/ornament/relief.js'
import {Color} from 'three'
import {hoodMould} from '../architecture/hood.js'
import {run,face,wall,groundLevel,gradedSill,trim,stone,lead,iron} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {openingContour,wallOpening,glassFaces} from '../architecture/masonry/deepOpening.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {eavesGutter} from '../architecture/roofs/eavesIron.js'
import {flashBreast} from '../architecture/roofs/chimney.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {ivy} from '../landscape/shoots.js'

const rubble=material('rubble','#b39f82'),ashlar=material('weatheredAshlar','#bfaa8b')
const roof=material('lead',lead),slate=material('slate','#605d5e')
const source='OS 25-inch Oxford city sheet, Magpie Lane between Merton St and Kybald St. Street View June 2022 from 662.53,380.76.'
const inferred='Service uses, roof pitches, flues and hidden yard openings. Lane lights projected back from surviving fabric.'

// Four close-set pairs seen above the rough plinth under a continuous
// coping. The bars follow the openings back into the ashlar jambs.
function lanePair(f,id,x){
  const y=2.126
  f.opening({id,x,y,width:1.84,height:1.66,lights:2,kind:'square'},()=>{
    const g=face(f,x,0)
    for(const k of [-1,1]){
      const p=face(g,k*.46,0)
      const layers=[[0,.818],[.043,.736],[.079,.736],[.126,.656]].map(([depth,width])=>
        ({depth,cut:openingContour({sill:1.39,head:2.593+width*.38,width,rise:.24})}))
      wallOpening(p,{width:.92,base:y-.83,top:y+.83,depth:.126,layers,
        front:new Color(stone),lining:new Color('#97836b'),back:new Color(stone)})
      const glass=glassFaces(p,460)
      glass(new Color('#586065'),[-.36,1.36,-.133],[.36,1.36,-.133],[.36,2.9,-.133],[-.36,2.9,-.133])
      const bars=carving(p,{colour:iron,range:200})
      for(const v of [-1,1])bars.block(v*.12,2.05,-.081,.034,1.327,.04)
      bars.block(0,2.474,-.071,.69,.045,.046)
    }
    g.box(0,1.265,.051,2.01,.124,.247,trim)
    g.box(0,3.016,.051,2.08,.131,.268,stone)
  })
}

function service(id,from,to,depth,eaves,rise,n,door,flue){
  const s=run(...from,...to),lane=id==='lane',tall=eaves>6
  const {front,rear,ends}=streetRange({id:'oriel/'+id,source,inferred,period:1900,
    depth,eaves,wall:lane||tall?ashlar:rubble,roof:{rise,cover:lane?roof:slate},gableEnds:[-1,1]},s)
  for(const [j,f] of [front,rear].entries()){
    if(lane&&!j){
      f.box(0,.092,.032,f.w,2.166,.094,rubble)
      f.box(0,3.182,.043,f.w,.134,.237,trim)
      f.box(0,3.493,-.049,f.w,.496,.343,ashlar)
      f.box(0,3.789,-.049,f.w+.08,.128,.489,stone)
    }
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5),w=Math.min(f.w/n*.5,1.398)
      if(lane&&!j)lanePair(f,'grille-'+i,x)
      else if(!j&&i===door)f.door({id:'yard',x,sill:gradedSill(f,x,1.09),width:1.09,height:2.15,
        paint:'#4d4939',kind:'boarded',trim})
      else if(!j||!lane)stoneLight(f,'lower-'+i,x,tall?2.08:1.959,w,tall?1.73:1.152,2,0)
      if(tall)for(const [level,h] of [4.771,7.304].entries())
        stoneLight(f,'upper-'+level+'-'+i,x,h,w,1.428,2,0)
    }
    if(!lane||j){
      const x=-f.w/2+.28,y=groundLevel(f,x)
      eavesGutter(f,f.w,eaves-.047)
      downpipe(f,{path:[[x,eaves-.42,.164],[x,y+.17,.164],[x,y+.071,.274]]})
    }
  }
  if(tall)for(const k of [-1,1])stoneLight(ends[k],'attic',0,eaves+.21,1.07,1.176,2,0)
  if(flue!=null)flashBreast(s,flue,eaves+rise,-depth/2,1.12)
  if(flue!=null)roofStack(s,{x:flue,z:-depth/2,width:1.12,depth:.692,flues:2,
    base:eaves-.21,shoulder:eaves+rise-.27,sill:eaves+rise+.14,top:eaves+rise+1.26})
}

// East of the library, August 2015 panorama at 613.22,348.09.
// Retain the round-headed opening into the narrow court behind the
// library. No opening through the St Mary Hall range is assumed.
function courtArch(){
  const s=run(630.88,325.12,636.31,324.81),x=-1.135
  const g=face(s,x,0),width=2.34
  for(const [l,r] of [[-s.w/2,x-width/2],[x+width/2,s.w/2]]){
    s.box((l+r)/2,1.054,-.248,r-l,4.108,.496,ashlar)
    s.block((l+r)/2,-.248,r-l,.496)
  }
  const layers=[[0,1.91],[.067,1.762],[.131,1.762],[.169,1.632],[.496,1.632]]
    .map(([depth,w])=>({depth,cut:openingContour({width:w,sill:-1,head:1.672+w/2,rise:w/2})}))
  wallOpening(g,{width,top:3.108,base:-1,depth:.496,layers,back:new Color(stone)})
  for(const k of [-1,1])g.block(k*.993,-.248,.354,.496)
  hoodMould(g,{spring:1.672,radius:.98,rise:.98,drop:1.81,thickness:.139})
  s.box(0,3.132,-.245,s.w,.183,.72,trim)
  s.box(0,3.262,-.245,s.w,.108,.615,stone)
  ivy(s,[[1.72,1.226,.18,.51,1.27],[1.31,2.59,.155,1.38,.36]])
}

export function orielService(){
  courtArch()
  // The low roof on Magpie Lane diverges from the hall. The tapering
  // return between them stops at the north face of the chapel.
  service('lane',[658.26,391.44],[654.53,375.18],2.57,3.41,.83,4)
  service('kitchen',[645.58,375.52],[645.78,392.33],6.08,4.12,1.86,4,1,3.86)
  service('scullery',[653.79,374.77],[651.93,367.58],2.61,4.22,1.41,2,0,-1.22)
  service('buttery',[648.14,364.73],[651.63,364.49],2.88,4.46,1.26,1,0)
  service('wing',[630.94,341.37],[637.6,341.13],3.08,8.85,2.15,2,0,-1.11)
  service('garden',[643.58,335.87],[641.13,324.31],5.76,4.12,1.52,3,1)
  // North of the Library the plot abuts the separately built St Mary Hall.
  service('lodge',[599.86,312.28],[600.08,317.42],4.37,8.26,2.25,2,0,1.66)
  service('yard',[630.88,313.89],[637.46,313.14],9.18,8.27,2.49,2,0)
  for(const [a,b,A,B,h] of [
    [600.31,317.42,598.13,334.71,2.68],
    [637.14,312.71,639.81,324.57,2.62],[643.45,336.33,648.08,354.61,2.21],
    [648.08,354.61,648.29,364.46,2.21],[651.56,364.36,652.12,367.53,2.21],
    [649.24,367.78,652.71,367.58,2.21],[649.24,367.78,649.83,375.36,2.21],
    [649.83,375.36,654.53,375.18,2.64]
  ]){
    const g=wall(a,b,A,B,h,rubble)
    if(g.w>12)ivy(g,[[-g.w*.33,1.01,.256,.51,1.24],[-g.w*.238,2.07,.26,2.66,.37]])
  }
}
