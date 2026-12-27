import {plantStand} from '../../landscape/v2/trees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {current} from '../../landscape/v2/season.js'
import {oval} from '../../landscape/cover.js'
import {gate,wall} from './asthallWalls.js'
import {thorn} from './asthallFields.js'

// Asthall 1908. OS 25-inch SP2811, 94. The third row starts beyond
// cottage 95. Measure the pitch and the slant from the three lines of
// symbols, not the roadside. They suggest spacing, not a tree census.
// Heights and the access from the lane below the shed are inferred.
export function orchard94(g){
  const trees=[]
  for(const [a,b,heights] of [
    [-22167.4,-4621.9,[4.9,5.7,4.7,5.3,4.2,5.5,4.8,4.5]],
    [-22165.9,-4605.6,[5.4,4.4,5.1,3.8,4.9,5.6,4.6,5.2]],
    [-22132.1,-4589.8,[5.2,5.6,4.3,4.9,5.4,4.7]]
  ]){
    heights.forEach((height,i)=>{
      const x=a+16.24*i,z=b-i*.59
      trees.push({a:x,b:z,height,species:'orchard',seed:fieldSeed(x,z)})
    })
  }
  // A close bite between trees, longer grass just around each stock.
  for(const {a,b,radius,aspect,angle} of plantStand(g,trees)){
    oval(a,b,radius*.43,radius*.36*aspect,angle,{colour:'#798243',height:.21*current.growth,priority:2})
  }
  thorn(g,[[-22176,-4629],[-22044,-4637],[-22042,-4587],[-22172,-4581]],1.09,'trimmed')
  const top=[-22177,-4607],foot=[-22176.7,-4603.2]
  wall([[-22177.4,-4612],top],.82,true)
  wall([foot,[-22175.2,-4585],[-22172,-4581]],.89,true)
  gate(top,foot,{piers:true,height:1.08})
  const drive=[[-22184,-4605],[-22176.8,-4605.1],[-22172.4,-4605.3],[-22170.6,-4609.4],[-22167,-4613.4],
    [-22143,-4614.7]]
  farmTrack(drive,2.77)
}
