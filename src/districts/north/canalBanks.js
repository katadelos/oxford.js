import {run} from '../../architecture/range.js'
import {path} from '../../landscape/cover.js'
import {sedgeBank} from '../../landscape/sedges.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'
import {lengths,poundFields} from '../../survey/canalMargins.js'
import {timber} from './eatonWoods.js'

// Roundham's ditch has room to grow out. Interpret the short trees by
// the Kidlington Green lock garden and roving bridge as pollards.
export function lockTrees(s,wet,dry){
  for(const [use,points] of poundFields)workedField({points,use})
  const close=[]
  // Only a few of the offside reed beds carry taller growth. Keep
  // the long view to the drawbridge at Stratfield and the railway
  // opening beyond King's Wharf. Uncut stems and their ages inferred.
  const trees=[
    ['willow',-1819,-6529,8.3],['alder',-1820,-6517,10.4],
    ['alder',-1840,-5974,9.8],['willow',-1843,-5967,12.4],['willow',-1842,-5946,7.6],
    ['willow',-1872,-5585,8.8],
    ['alder',-2064,-4941,11.2],['alder',-2062,-4934,8.9],['willow',-2066,-4925,9.6],
    ['pollard',-2126,-4579,5.6]
  ]
  for(const [a,b,h] of wet){
    if(b> -6400&&b< -6200)close.push({species:h<7?'pollard':'willow',a,b,height:h,seed:49120+close.length})
    else trees.push([b< -7500&&h>7?'willow':'pollard',a,b,h])
  }
  plantStand(s,close)
  for(const [a,b,h] of dry)trees.push([h>10?'oak':h<7?'maple':'ash',a,b,h])
  timber(s,trees)
}

// The rope works from the path side. Keep the full towing line through
// the tight pools. Short beds of sedge occupy the far lip.
export function poundBanks(s,line,level){
  const tow=[],edges=[]
  for(let i=1;i<line.length;i++){
    const [a,b,w]=line[i-1],[A,B,W]=line[i]
    const f=run(a,b,A,B)
    const point=(x,d)=>f.point(x-f.w/2,d)
    const bank=x=>(w+(W-w)*x/f.w)/2
    if(i===1)tow.push(point(0,w/2+1.68))
    tow.push(point(f.w,W/2+1.68))
    const station=lengths.find(([x,z])=>a===x&&b===z)
    if(!station)continue
    const [,,quick,reed]=station
    if(quick){
      const points=quick.map(x=>point(x,bank(x)+4.45))
      edges.push({points,management:'laid',brush:1,height:1.18,width:.86})
      path(points,2.35,{colour:'#798345',height:.31,priority:4})
    }
    if(reed){
      const [x,z]=reed
      const edge=run(...point(x,.23-bank(x)),...point(z,.23-bank(z)))
      sedgeBank(edge,level,0,-edge.w/2,edge.w/2)
    }
  }
  fieldHedges(s,edges)
  return tow
}
