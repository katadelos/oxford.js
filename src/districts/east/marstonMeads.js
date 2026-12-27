import {workedField} from '../../landscape/v2/cultivation.js'
import {current} from '../../landscape/v2/season.js'
import {path,oval} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {ferryGrips,ferryHedges,thorn} from '../../survey/marstonMargins.js'
import {estatePlanting} from '../north/blenheimWoods.js'
import {fieldEdges} from './newMarstonEdges.js'
import {colonies} from './newMarstonFlora.js'
import {planting} from './marstonFieldsGrowth.js'

// Marston 1913. NLS OS 25-inch SP 51–52 09. Follow the field lengths
// rather than the diagonal pecks from the gate across 156. On the far
// side of the drain 155 runs uninterrupted all the way to the river.
// Kelly's 1914, Marston, chiefly pasture. Timing of cuts is conjectural.
function closes(){
  const graze=points=>workedField({use:'pasture',points})
  const hay=(points,angle,cutDay)=>workedField({use:'hay',points,angle,cutDay})
  graze([[560,-2667],[601,-2684],[635,-2613],[680,-2472],[629,-2463],[614,-2519]])
  hay([[601,-2684],[697,-2725],[793,-2602],[875,-2540],[908,-2512],
    [803,-2492],[680,-2472],[635,-2613]],1.24,193)
  graze([[637,-2463],[803,-2492],[801,-2189],[626,-2164],[638,-2213],[639,-2338]])
  hay([[804,-2492],[911,-2513],[931,-2492],[933,-2439],[947,-2418],[945,-2394],
    [932,-2326],[910,-2281],[884,-2229],[861,-2181],[841,-2146],[841,-2194],
    [805,-2190]],1.58,191)

  // 50–52. Only the wedge on the inside of this bend has marsh symbols.
  graze([[800,-2666],[913,-2768],[957,-2649],[956,-2575],[905,-2553],[848,-2599]])
  workedField({use:'marsh',points:[[905,-2550],[957,-2571],[959,-2543],[955,-2514],[941,-2519]]})
  graze([[970,-2710],[1052,-2735],[1100,-2512],[1295,-2521],[1295,-2489],
    [1161,-2498],[1028,-2487],[999,-2480]])
  hay([[1001,-2416],[1163,-2435],[1178,-2336],[945,-2293],[985,-2398]],-.18,176)
  graze([[1164,-2435],[1295,-2455],[1295,-2357],[1178,-2336]])
  // 79 reaches into marstonFields. Carry the same grazed sward up
  // to the first real division on the village side of the old crop.
  graze([[945,-2293],[1295,-2357],[1295,-2172],[855,-2090],[902,-2193]])
  hay([[855,-2090],[1173,-2143],[1198,-1954],[786,-1884],[841,-2060]],-.16,196)
  graze([[1173,-2143],[1295,-2163],[1295,-2027],[1188,-2011]])
}

function grips(s,rows){
  fieldEdges(s,ferryGrips.map(points=>({points,kind:'ditch'})))
  for(const points of ferryGrips)rows.fringe('rush',points,1.57)
  // The drain under the planks is open to the south. There is a
  // narrow way along the west lip. The rankest rush is on the east.
  const wet={colour:'#647848',height:.38*current.growth,priority:4}
  path([[806,-2478],[807,-2454],[806,-2438]],3.2,wet)
  path([[960,-2561],[958,-2538],[954,-2520]],5.2,wet)
  colonies('rush',[
    [805,-2480,805.8,-2465,1.22],[805.8,-2465,805.2,-2446,2.6],
    [805,-2425,805.4,-2391,1.84],[797,-2490,775,-2486,1.44],
    [805,-2492,832,-2497,1.82],[792,-2187,812,-2190,2.73],
    [915,-2549,935,-2554,4.3],[934,-2543,951,-2534,5.6],[954,-2564,955,-2543,3.2]
  ])
  colonies('burnet',[
    [686,-2373,734,-2416,4.8],[750,-2441,783,-2470,3.9],
    [794,-2471,769,-2449,4.1],[818,-2479,857,-2474,3.1],
    [845,-2482,884,-2477,2.8],[886,-2468,913,-2467,2.6]
  ])
}

function banks(line,rows){
  // Work outwards from the surveyed half breadth used by gradeFerry.
  // Break at the stages, and again on the inn lawn and the southern walk.
  for(const [lo,hi,side] of [[3,7,-1],[8,13,-1],[9,13,1],[15,21,-1],[17,19,1],[22,26,-1]]){
    const offset=d=>line.slice(lo,hi).map(([a,b,r],i)=>{
      const [x,z]=line[lo+i-1],[u,v]=line[lo+i+1]
      const t=side*(r+d)/Math.hypot(u-x,v-z)
      return [a+t*(v-z),b-t*(u-x)]
    })
    path(offset(2.94),4.3,{colour:'#738348',height:.31*current.growth,priority:3})
    path(offset(.9),1.6,{colour:'#7c744c',height:.044,priority:6})
    rows.fringe('rush',offset(1.31),1.9)
    rows.fringe('bank',offset(3.82),1.34)
  }
  colonies('rush',[
    [930,-2493,933,-2475,1.52],[931.8,-2460,933,-2447,1.4],
    [960.5,-2476,963,-2488,1.43],[957.5,-2460,957,-2443,1.61]
  ])
}

// Retain the planted stations at the ferry. POX0101610 (Minn c.1900)
// is the separate New Marston Ferry downstream. Its open foreground,
// cut heads and taller standards inform the habit, not these positions.
function standards(s,roads){
  const trees=estatePlanting(s,[roads])
  for(const [a,b,h,species] of [
    [929,-2478,8,'pollard'],[927,-2459,10,'willow'],[932,-2448,6,'pollard'],
    [963,-2461,11,'pollard'],[969,-2479,8,'pollard'],[962,-2496,12,'willow'],
    [812,-2493,10,'alder'],[816,-2478,7,'pollard'],[636,-2329,12,'ash']
  ])trees.close(a,b,h,species)
  for(const [a,b,h,species] of [
    [964,-2449,8,'pollard'],[972,-2429,10,'willow'],[786,-2475,7,'alder'],
    [824,-2479,10,'alder'],[829,-2474,9,'alder'],[877,-2469,6,'pollard'],[903,-2466,5,'pollard'],
    [930,-2517,7,'alder'],[965,-2529,10,'alder'],[966,-2386,8,'willow'],
    [928,-2437,10,'alder'],[937,-2371,8,'alder'],
    // 155. The symbols cluster where the grip turns, not beside the deck.
    [803,-2255,9,'pollard'],[805,-2240,7,'pollard'],[804,-2204,9,'pollard'],
    [804,-2194,7,'pollard'],[784,-2185,8,'alder'],[763,-2181,10,'alder'],[832,-2194,7,'pollard']
  ])trees.stand(a,b,h,false,3,true,species)
  for(const [a,b,h] of [
    [196,-2255,7],[227,-2250,9],[304,-2283,10],[379,-2275,10],[405,-2283,8],
    [466,-2316,7],[492,-2318,9],[548,-2313,10],[578,-2318,11],
    [649,-2339,8],[649,-2357,9],[626,-2402,11],[620,-2453,9],
    [624,-2365,9],[617,-2350,7],[609,-2352,8],[280,-2280,9],[265,-2275,8],
    [980,-2444,9],[983,-2447,12],[996,-2487,10],[994,-2502,7],[1008,-2460,9]
  ])trees.stand(a,b,h,false,2.7)
  trees.finish()
}

export function ferryMeadows(s,line,roads){
  const rows=planting(s)
  closes()
  grips(s,rows)
  banks(line,rows)
  standards(s,roads)
  for(const [points,height,management='trimmed',brush=1] of ferryHedges){
    path(points,1.82,{colour:'#768043',height:.22*current.growth,priority:4})
    laidHedge(s,points,height,{species:thorn,management,brush,width:.88})
  }
  for(const edge of [[[586,-2323],[616,-2329],[642,-2335]],[[643,-2352],[639,-2391]],
    [[638,-2461],[663,-2465],[721,-2476]]])rows.fringe('bank',edge,1.4)
  rows.finish()
  // Feet spreading across soft ground either side of the crossing.
  for(const [x,z,a] of [[647.5,-2345.23,-.72],[799,-2481,-.73],[808,-2483,.12],
    [928,-2469,0],[965,-2469,0]])oval(x,z,3.1,1.32,a,{colour:'#937c58',height:0,priority:12})
}
