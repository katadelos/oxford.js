import {estatePlanting} from './blenheimWoods.js'
import {branchCloses} from './evenlodeLandscape.js'
import {wortonRoads} from '../../survey/worton.js'
import {parcel,path,clay,pasture} from '../../landscape/cover.js'
import {run,oak,iron,sides} from '../../architecture/range.js'
import {barn,boundary,stoneSlate,tile} from './wolvercotHouses.js'
import {cart} from './yarntonSands.js'

// OS 25-inch Oxfordshire SP 46 11, c.1910. The two buildings by
// Manor Farm in plot 115 face each other across a small yard. No
// dwelling or well marked. Uses, roof finishes and gates inferred.
function manorFold(p){
  parcel([[-4789,-4767],[-4782,-4780],[-4764,-4784],
    [-4761,-4769],[-4766,-4754],[-4786,-4761]],clay)
  barn(-4765.2,-4755.2,-4782.5,-4761.2,6.13,3.52,stoneSlate)
  barn(-4775.2,-4774.3,-4764.2,-4776.9,4.94,2.72,tile)
  boundary([[-4787,-4774],[-4782,-4781],[-4764,-4784],[-4761,-4769],
    [-4765,-4755]],1.03)
  boundary([[-4790,-4769],[-4785,-4760],[-4774,-4739],[-4758,-4746],
    [-4765,-4755]],1.16)
  path([[-4780,-4770],[-4774,-4768],[-4773,-4759]],2.4,clay)
  cart(-4769,-4770,-4766,-4768)
  // Rubble and thorn around the small projection behind the fold.
  p.hedge([[-4775,-4738],[-4782,-4735],[-4782,-4726],[-4771,-4722]],1.11)
  p.stand(-4794,-4796,10,false,4,true,'elm')
  p.stand(-4779,-4729,7,false,4,true,'ash')
}

// The long isolated shelter in 109 backs onto the Witney railway.
// The split in the stippled range is interpreted as a loose box on
// the east and a larger threshing bay. Leave the north side open.
function commonBarn(){
  parcel([[-4683,-4314],[-4657,-4326],[-4648,-4300],[-4674,-4291]],pasture)
  barn(-4649,-4306.4,-4660,-4302.6,6.06,3.08)
  barn(-4660,-4302.6,-4675.8,-4297.1,6.06,4.07,stoneSlate)
  boundary([[-4650,-4306],[-4657,-4326],[-4675,-4318]],1.13)
  boundary([[-4680,-4316],[-4683,-4314],[-4676,-4297]],1.13)
  path([[-4677,-4317],[-4669,-4312],[-4667,-4305]],2.54,clay)
}

// Cassington plots 29 and 76, SP 45 10. The orchard is split by
// plot 75 at the railway. Follow the individual OS tree marks,
// keeping the long sides of the two adjoining fields clear.
function orchard(p){
  barn(-5645,-3664,-5638.4,-3671.9,3.34,2.44)
  p.hedge([[-5655,-3671],[-5645,-3664]],1.07)
  p.hedge([[-5638,-3672],[-5632,-3677],[-5615,-3663]],1.18)
  for(const [a,b,h] of [
    [-5448,-3561,5],[-5427,-3559,6],[-5405,-3563,5],[-5425,-3581,5],
    [-5406,-3581,6],[-5385,-3583,5],[-5365,-3582,7],[-5347,-3586,5],
    [-5426,-3601,5],[-5407,-3603,5],[-5387,-3604,6],[-5367,-3604,5],
    [-5347,-3604,6],[-5328,-3605,5],[-5308,-3606,6],[-5288,-3608,5],
    [-5407,-3623,5],[-5386,-3625,6],[-5368,-3625,5],[-5349,-3625,6],
    [-5328,-3625,6],[-5308,-3627,5],[-5288,-3627,6],[-5274,-3638,5],
    [-5387,-3643,6],[-5368,-3644,5],[-5349,-3645,6],[-5306,-3647,5],
    [-5288,-3646,5],[-5274,-3654,6],[-5258,-3657,5],[-5245,-3661,6],
    [-5367,-3662,5],[-5349,-3662,5],[-5288,-3668,6],[-5274,-3674,6],
    [-5259,-3676,5],[-5245,-3679,6],[-5231,-3667,6],[-5274,-3690,5],
    [-5260,-3690,5],[-5246,-3696,6],[-5260,-3706,6],[-5274,-3701,5]
  ])p.stand(a,b,h,false,4,true,'orchard')
}

// A pair of F.B. marks either side of the branch, with others at
// the field ditches and near the vicarage. Ditches are too narrow
// for the river mesh. Use low plank crossings with a single handrail.
function plank(a,b,A,B,hand){
  const f=run(a,b,A,B)
  for(let i=-2;i<=2;i++)f.box(0,-.01,i*.266,f.w,.18,.255,'#857054')
  for(const k of sides){
    const x=k*(f.w/2-.18)
    f.box(x,.13,.73*hand,.14,1.96,.14,oak)
    f.box(x,1.03,.73*hand,.22,.065,.17,iron)
  }
  f.box(0,.91,.73*hand,f.w,.11,.1,oak)
  f.obstacle(0,.73*hand,f.w,.11)
}

export function cassingtonCloses(g){
  const p=estatePlanting(g,[wortonRoads])
  branchCloses(g)
  manorFold(p)
  commonBarn()
  orchard(p)
  p.finish()
  plank(-5026.3,-4263.6,-5021.7,-4262.4,1)
  plank(-4763.5,-4196.9,-4760.9,-4193.55,-1)
  plank(-4753,-4183.4,-4750.3,-4180,1)
  plank(-3083.45,-5422,-3082.55,-5418,-1)
  plank(-3052.1,-5139.2,-3048,-5139,1)
  plank(-2994.1,-5172.73,-2989.9,-5175.27,-1)
}
