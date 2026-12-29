import {estatePlanting} from '../north/blenheimWoods.js'
import {parcel} from '../../landscape/cover.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {random} from '../../landscape/v2/wood.js'
import {bagley,townRoads} from '../../survey/abingdonApproach.js'
import {cumnorRoads} from '../../survey/cumnor.js'
import {andersey,caldecottFields,draycott,shippon,wootton} from '../../survey/ockLandscape.js'
import {rides,woods} from '../../survey/ockMasks.js'

function stand(g,trees){
  plantStand(g,trees.map(([species,a,b,height])=>({a,b,height,species,seed:fieldSeed(a,b,1910)})))
}

// In West Wood the west ride enters the turnpike almost opposite the
// field corner in Cow Hall Bottom. Give the older tree the north lip,
// leaving the break between the stools in view from the road.
const rideMouth=[
  ['oak',-266.6,4193.2,20.7],['hazel',-263.4,4197.8,4.6],
  ['holly',-270.7,4196.6,6.1],['ash',-286,4185,18.2],
  ['beech',-270.8,4210.2,21],['hazel',-275.1,4205.9,4.4],
  ['birch',-293.5,4202,14.8],['birch',-297.4,4202.1,12.4],
  ['oak',-241,4222,17.4],['holly',-244.3,4217.8,5.4]
]

// SP 49–51 01–03. The wood and the low stools use the same gaps,
// from the cottages above Three Corner Piece to the old turnpike.
// Keep the first standards at the ride mouth clear of the high canopy.
export function ockWoods(g){
  const plant=estatePlanting(g,[townRoads,cumnorRoads])
  farmlandV2(g,{parcels:[],boundaries:[],paths:rides.map(points=>({points,width:2.85}))})
  for(const points of rides)plant.reserve(points,5)
  plant.reserve([[-270,4514],[-214,4516]],44)
  plant.reserve([[-219,4518],[-219,4542]],38)
  plant.reserve([[-31,5190],[11,5190]],42)
  plant.reserve([[-266,5191],[-169,5291]],35)
  for(const [species,a,b,h] of rideMouth)plant.close(a,b,h,species,3.5)

  // Pine symbols on the strip west of the road at Bagley Cottages
  // differ from the broken broadleaf canopy opposite. The sheltered
  // side of the turnpike carries several ages of underwood.
  plant.wood([[-260,4500],[-207,4527],[-151,4710],[-147,4877],[-170,4880],[-199,4721]],13,13,21,.87)
  const rand=random(1910)
  for(let j=1;j<bagley.length;j++){
    const [a,b]=bagley[j-1],[x,z]=bagley[j]
    if(b<3590||b>5200)continue
    for(let v=b;v<z;v+=6+rand()*7)for(const side of [-1,1]){
      if(side<0&&v>4930)continue
      const u=a+(x-a)*(v-b)/(z-b)+side*(7.5+rand()*7)
      const type=side<0&&v>4500&&v<4890?'pine':rand()<.52?'hazel':rand()<.45?'holly':'wood'
      const h=type==='holly'||type==='hazel'?3.2+rand()*4.8:9+rand()*9
      plant.stand(u,v,h,type==='pine',3.6,true,type)
    }
  }
  for(const points of woods){
    parcel(points,{colour:'#687240',height:.078,priority:-2})
    plant.wood(points,20.5,14,24)
  }
  plant.finish()
}

// The close side of the Ladygrove walk is a run of small fruit trees.
// Open out sharply at the Ock with a much taller, uneven fringe.
// The head of the secondary stream turns away under the ash.
export function ladygrove(g){
  farmlandV2(g,caldecottFields)
  stand(g,[
    ['pollard',-2158,9713,6.2],['pollard',-2147.6,9709,7.4],
    ['alder',-2136.8,9707.5,11.8],['ash',-2129,9706.3,15.4],
    ['orchard',-2133.1,9724,5.7],['orchard',-2118,9726,4.1],
    ['orchard',-2103.2,9727.4,4.8]
  ])
}
export function ockLandscape(g){
  ockWoods(g)
  farmlandV2(g,wootton)
  farmlandV2(g,shippon)
  farmlandV2(g,andersey)
  ladygrove(g)
}
// Retain the surveyed belts at the village plots, and stock the
// wider woods on their actual outlines. F.P.s through the lodge
// spinney take precedence over timber, as on the turnpike.
export function springHillFields(g,plant){
  farmlandV2(g,draycott)
  for(const {points,width} of draycott.paths)plant.reserve(points,width)
  for(const {points,use} of draycott.parcels){
    if(use==='wood')plant.wood(points,12,9.5,15)
  }
}
