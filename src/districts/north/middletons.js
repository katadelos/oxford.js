import {timber} from './eatonWoods.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {run,slate} from '../../architecture/range.js'
import {house,barn,brick,stoneSlate,rubble} from './wolvercotHouses.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'

// OS 25-inch, NLS Oxford 18/130146/86833–4. Middleton’s Cottages
// on the east verge, north of plot 25. Three separate hatched blocks,
// with a break and letter box by the southern pair.
// Occupation, divisions within the blocks and elevations uncertain.
function cottages(s){
  parcel([[-647,-4293],[-631,-4291],[-652,-4222],[-666,-4200],
    [-673,-4204],[-664,-4236]],lawn)
  house(-648.7,-4272.4,-650.9,-4264.1,7.12,1,4.69,rubble,stoneSlate)
  house(-653.5,-4261,-655.5,-4251.6,4.64,1,4.53,brick,slate)
  barn(-649.7,-4257,-646.3,-4256.3,3.1,2.36,slate)
  house(-664.4,-4230.2,-668.4,-4215.7,5.67,2,4.76,rubble,stoneSlate)
  barn(-657.3,-4223.1,-654.3,-4222.3,3.04,2.21,slate)
  for(const [x,z,X,Z] of [
    [-649.8,-4268,-659,-4268],[-654.5,-4256,-663,-4256],
    [-665.9,-4225,-674,-4227],[-666.9,-4221,-674,-4227]
  ])path([[x,z],[x-4,z-1],[X,Z]],1.07,gravel)
  for(const [a,b,x,z] of [[-648,-4278,-636,-4275],[-657,-4263,-644,-4260],
    [-662,-4243,-648,-4239],[-672,-4205,-666,-4203],
    [-635,-4274,-644,-4248],[-644,-4248,-651,-4229],[-652,-4221,-665,-4203]])
    fieldHedges(s,[{points:[[a,b],[x,z]],management:'trimmed',height:1.03,width:.69}])
  const box=run(-666.1,-4234,-666.6,-4232.8)
  box.box(0,.49,0,.11,1.66,.11,'#544431')
  box.box(0,1.23,0,.39,.57,.27,'#92372d')
  box.box(0,1.39,.14,.26,.042,.024,'#342e25')
  box.box(0,1.18,.14,.21,.18,.015,'#d5cdb8')
  box.box(0,1.54,0,.45,.068,.33,'#87312a')
  box.obstacle(0,0,.32,.26)
  timber(s,[
    ['maple',-640,-4286,7.2],['orchard',-642,-4279,5.4],['orchard',-647,-4249,4.3],
    ['orchard',-653,-4241,4.6],['orchard',-658,-4215,5.3],['orchard',-665,-4209,4.2]
  ])
}

// OS 25-inch 18/130145–6/86840. The tree symbols occupy only the
// northern strip of 89. Plot 88 on the west verge has two small roofs
// and a detached cross-hatched structure, interpreted as a glasshouse.
// No occupier or surviving fabric confirmed. Beds and fences inferred.
function gardens(s){
  parcel([[-684,-3678],[-652,-3691],[-624,-3686],[-632,-3669],
    [-613,-3629],[-661,-3608]],lawn)
  parcel([[-630,-3669],[-592,-3685],[-587,-3642],[-613,-3629]],{colour:'#8e9051',height:.13})
  house(-588.4,-3654.4,-589.3,-3661.7,5.43,1,4.17,brick,slate)
  house(-587.4,-3643.2,-588.4,-3651.5,6.62,1,4.69,brick,slate)
  const glass=run(-600.8,-3654.1,-595.5,-3655)
  glass.block(0,-1.63,glass.w,3.26)
  glass.box(0,-.14,-1.63,glass.w,1.25,3.26,brick)
  glass.box(0,1,-1.63,glass.w,1.11,3.23,'#819893')
  for(const k of [-1,1]){
    glass.box(0,2,-1.63+k*.815,glass.w+.12,.11,1.96,'#98aaa6',0,0,k*.51)
    for(let i=-2;i<=2;i++)glass.beam(i*1.25,1.62,-1.63+k*1.65,i*1.25,2.54,-1.63,.071,'#ebe0bf')
  }
  for(const b of [-3658,-3647])path([[-580,b],[-589,b]],1.03)
  for(let i=0;i<7;i++){
    const x=-604-i*2.8,z=-3666+i*1.36
    parcel([[x,z],[x+1.84,z-.68],[x+9.84,z+18.32],[x+8,z+19]],
      {colour:['#685038','#6c7b44','#839046'][i%3],height:i%3?.23:.03})
  }
  fieldHedges(s,[{points:[[-625,-3685],[-632,-3669],[-628,-3655],[-614,-3630]],
    management:'trimmed',height:1.21,width:.74}])
  timber(s,[
    ['orchard',-679,-3668,5.7],['orchard',-674,-3679,5.1],['maple',-654,-3682,6.4],
    ['orchard',-635,-3689,5.6]
  ])
}

export function middletons(s){
  cottages(s)
  gardens(s)
}
