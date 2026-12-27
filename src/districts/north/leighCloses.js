import {farmlandV2} from '../../landscape/v2/parcels.js'
import {current} from '../../landscape/v2/season.js'
import {path,parcel,oval} from '../../landscape/cover.js'
import {closes,ridgeLines,ridgeWalks} from '../../survey/leighCloses.js'
import {millStand} from './millBanks.js'
import {margin,rootDrill} from './crawleyFlora.js'

// SP3812 plot 26c. Two unequal widths divided by the double dotted
// way below the windmill. Individual lets and crops inferred.
function allotments(){
  const soil={colour:'#89704e',height:0,priority:5}
  const leaves={colour:'#677846',height:.27*current.growth,priority:6}
  const low={colour:'#7f854a',height:.14*current.growth,priority:6}
  const step={colour:'#9a865f',height:0,priority:7}
  function plot(side,stops){
    // Measure outwards from the centre path, keeping a grass balk at
    // both ends. Only the northern beds are within reach from the lane.
    const at=(s,w)=>[-12307-s*10/163+w*side,-6404+s+w*side*.052]
    for(let i=1;i<stops.length;i++){
      const from=stops[i-1]+.6,to=stops[i]-.45
      const end=side===1?24:55-.028*to
      const bed=(a,b,w,W)=>[at(a,w),at(a,W),at(b,W),at(b,w)]
      parcel(bed(from,to,2,end),soil)
      const split=2+(end-2)*(i%3===1?.41:.65)
      parcel(bed(from+.45,to-.55,split+.47,end-.5),i%2?low:leaves)
      if(i>1&&i%4)parcel(bed(from+1,to-.84,2.53,split-.44),i%2?leaves:low)
      path([at(from,split),at(to,split)],.53,step)
      if(i===1){
        for(let s=from+1;s<to-.48;s+=1.28)rootDrill(at(s,2.67),at(s,split-.69),260+Math.floor(s))
        oval(...at(to-.21,1.4),1.1,.53,.06,step)
      }
    }
  }
  plot(-1,[3,12,21,37,49,61,76,88,96,110,123,142,161])
  plot(1,[3,16,31,57,84,101,125,143,161])
}

export function leighCloses(g){
  farmlandV2(g,{parcels:closes,boundaries:ridgeLines,paths:ridgeWalks})
  allotments()
  // Seven low heads in the wedge above the barn, standing clear of
  // the lane. The spring issues below the yard in 56. No raised pond.
  millStand(g,[
    ['orchard',-12414,-6697,4.7],['orchard',-12411,-6683,5.2],['orchard',-12422,-6666,3.7],
    ['orchard',-12435,-6647,5.4],['orchard',-12419,-6642,4.4],['orchard',-12440,-6634,4.9],
    ['orchard',-12424,-6627,4.1],['orchard',-12291,-6544,4.2],['orchard',-12272,-6552,5.1],
    ['orchard',-12260,-6549,4.6],['orchard',-12279,-6538,3.6],
    ['ash',-12329,-6805,13.6],['hazel',-12333,-6806,3.8],['hazel',-12336,-6808,3.1],
    ['willow',-12341,-6813,6.8],['oak',-12449,-7106,16.2],['ash',-12421,-6785,11.3],
    ['oak',-12251,-6757,12.4],['elm',-12408,-6245,14.9],['ash',-12421,-6165,10.5]
  ])
  margin([[-12345,-6810],[-12339,-6809],[-12332,-6808],[-12324,-6807]],true)
}
