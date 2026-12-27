import {estatePlanting} from '../north/blenheimWoods.js'
import {parcel,path,surface,oval,lawn} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {farmTrack} from '../../landscape/v2/wear.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {headingtonRoads} from '../../survey/headingtonSurvey.js'
import {oldHeadingtonRoads} from '../../survey/oldHeadington.js'
import {dunstanFruit,rookeryEdge} from '../../survey/headingtonMargins.js'
import {quarryRoads} from '../../survey/quarry.js'
import {quarryAllotmentWays} from '../../survey/oxfordEastFields.js'
import {colonies} from './newMarstonFlora.js'
import {plots} from './newMarstonLand.js'

const grass={colour:'#818946',height:.128*current.growth,priority:4}
const soil={colour:'#876445',height:0,priority:5}

// 1898 plan, NLS OS 25-inch Headington, enclosures 37, 41, 42 and 53.
// Taunt POX0072147 (1900) looks out between trees from the other side
// of the hill. POX0048975 (1914) shows the rough sward against the belt.
// Keep the long view down 53 between the two broken lines of standards.
// Groups follow tree symbols. Species, shade at their feet and age inferred.
export function cheneyFields(s){
  const park=estatePlanting(s,[headingtonRoads])
  const lane=[[2272,50],[2289,78],[2307,100],[2318,131],[2313,155],[2283,190]]
  const drive=[[2272,50],[2309,87],[2344,137],[2362,157],[2386,165],[2415,162],
    [2464,139],[2508,111],[2550,101],[2591,99],[2606,104],[2629,132],[2646,171],[2669,205],[2671,231]]
  park.reserve(drive,3.2)
  farmlandV2(s,{parcels:[
    {id:'hill-37',use:'pasture',points:[[2111,111],[2271,49],[2392,182],[2510,125],[2593,110],
      [2656,225],[2485,211],[2391,201],[2274,183],[2170,147]]},
    {id:'hill-31',use:'pasture',points:[[2618,84],[2715,43],[2745,31],[2778,42],[2838,154],
      [2810,192],[2753,211],[2684,212],[2646,157]]},
    {id:'hill-53',use:'pasture',points:[[1881,262],[2057,185],[2121,201],[2170,232],
      [2207,201],[2381,221],[2609,244],[2669,293],[2707,289],[2707,250],[2802,247],
      [2620,436],[2440,566],[2304,686],[2179,566],[2139,600],[2017,599],[1881,632]]}
  ],paths:[{points:drive,width:3.2},{points:lane,width:1.68}]})
  path(lane,3.2,grass)
  // The last turns before Cheney Lane. The conifers stop on the
  // north side. A few suppressed stems below, then sky over the rail.
  for(const p of [[2310,164,15.8,'ash'],[2302,167,4.6,'hazel'],[2293,169,12.3,'pine'],
    [2303,177,16.5,'oak'],[2317,178,6.2,'holly'],[2328,181,17.3,'ash'],
    [2310,185,4.2,'hazel'],[2333,162,12.4,'birch']])park.close(...p)
  colonies('dry',[[2281,181,2296,164,2.4],[2287,190,2292,185,2.1],
    [2302,176,2307,170,2.9],[2313,191,2334,193,3.1]])
  for(const edge of [
    [[2092,137],[2135,106],[2206,78],[2241,65],[2261,86],[2275,147],[2235,135],[2179,166]],
    [[2340,197],[2396,183],[2500,202],[2649,212],[2665,228],[2501,212],[2405,204]],
    [[2387,240],[2466,227],[2558,243],[2624,250],[2647,290],[2600,263],[2537,248],[2449,254]],
    [[2680,213],[2781,203],[2843,182],[2859,197],[2798,219],[2679,227]],
    [[2454,567],[2501,477],[2545,439],[2535,490],[2494,533]],
    [[2152,566],[2182,571],[2315,688],[2275,641]]
  ])park.wood(edge,14,10,18,.24)
  // Retain each isolated clump and each break. The higher pair turn
  // towards the lane. The lower standards turn back on themselves.
  for(const [x,z,h] of [
    [2036,367,17],[2048,363,14],[2064,353,15],[2079,346,11],[2089,341,15],
    [2070,373,13],[2080,389,17],[2090,407,14],[2097,421,11],[2107,439,15],[2112,452,12],
    [2165,253,17],[2180,247,12],[2187,259,16],[2203,282,11],[2208,289,12],[2223,306,13],
    [2147,312,13],[2176,298,15],[2182,317,14],[2195,345,18],[2201,358,16],
    [2241,360,12],[2250,355,14],[2258,349,17],[2268,348,11],[2289,348,16],[2281,381,15],
    [2223,394,16],[2230,400,13],[2236,410,15],[2242,416,13],[2249,428,14],
    [2257,436,11],[2268,449,14],[2277,458,15],[2286,471,11],
    [2286,493,14],[2299,494,11],[2314,504,16],[2326,520,16],[2353,536,12],[2389,555,13],
    [2338,311,15],[2334,322,14],[2363,330,14],[2369,322,12],[2375,307,15],[2388,296,13],
    [2341,459,13],[2349,457,14],[2357,457,13],[2379,452,14],[2385,432,16],
    [2434,434,12],[2451,435,14],[2459,446,15],[2484,436,12],[2495,432,16],[2503,444,12],
    [2563,424,18],[2586,409,15],[2601,399,13],[2623,392,14],[2640,377,12],[2663,366,16],
    [2682,350,18],[2696,339,15],[2702,322,13],[2716,315,15],[2734,316,12]
  ])park.stand(x,z,h,false,4,true,z>420&&x<2327?'elm':'oak')
  for(const patch of [
    [[2350,274],[2372,245],[2416,284],[2380,295]],
    [[2504,290],[2578,269],[2525,329]],
    [[2610,128],[2640,133],[2674,195],[2634,179]]
  ])park.wood(patch,12,11,19,.15)
  park.finish()
}

// Old Headington c.1907. OS SP 54/07. The symbols turn with the
// splayed end of 105. Read them as fruit trees of varying ages, with
// fewer against the older belts. Barrow access and hay in 113 inferred.
export function dunstanOrchards(s){
  const fruit=estatePlanting(s,[oldHeadingtonRoads])
  const barrow=[[3379,-1316],[3384.4,-1313.9],[3397,-1309],[3409,-1308]]
  fruit.reserve(barrow,1.48)
  farmlandV2(s,{parcels:[
    ...dunstanFruit.map(([n,points])=>({id:'dunstan-'+n,use:'orchard',points})),
    {id:'dunstan-113',use:'hay',edge:1,points:[[3501,-1457],[3533,-1457],[3539,-1313],
      [3501,-1315],[3499,-1330],[3467,-1325]]}
  ],boundaries:[
    {id:'dunstan-105-lane',points:rookeryEdge,kind:'hedge',management:'trimmed',
      height:1.15,brush:1,gaps:[[25,2.46]]}
  ],paths:[{points:barrow,width:1.48}]})
  fruit.close(3394,-1296,5.7,'orchard')
  fruit.close(3396,-1317,4.3,'orchard')
  fruit.close(3395,-1331,6.2,'orchard')
  for(const [x,z,h] of [
    [3401,-1350,5],[3419,-1351,6],[3417,-1331,5.6],[3416,-1313,4.3],[3415,-1294,5],
    [3444,-1264,5],[3463,-1263,4.6],[3442,-1247,4],[3463,-1246,5.4],[3429,-1227,4.6],
    [3463,-1226,5.1],[3423,-1207,6.2],[3442,-1207,4.5],[3460,-1208,4.6],[3421,-1190,5.7],
    [3493,-1316,4.1],[3496,-1302,4.5],[3497,-1281,5.5],[3514,-1307,5.8],[3534,-1306,5.5],
    [3513,-1283,4.8],[3535,-1281,4.7],[3549,-1312,5.3],[3569,-1315,4.1],[3551,-1291,4.9],
    [3554,-1277,4.6],[3567,-1280,5.2]
  ])fruit.stand(x,z,h,false,4,true,'orchard')
  fruit.finish()
}

// The plan shows the ways and headlands, not the tenancies. Trim the
// growing strips to the two different ends of each block. Keep the
// cross walks in grass. Only beds beside a gate use close drills.
const leaves={colour:'#6a7941',height:.192*current.growth,priority:6}
const roots={colour:'#86894b',height:.094*current.growth,priority:6}
const tilth={colour:'#775639',height:0,priority:6}
export function allotmentBlocks(blocks){
  for(const [a,b,c,d,across,deep] of blocks){
    const rand=random(a[0]*173+a[1])
    const point=(u,v)=>a.map((x,i)=>(x*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v)
    const corners=[a,b,c,d],x=corners.map(p=>p[0]),z=corners.map(p=>p[1])
    const bounds=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
    const beds=new Map([[soil,[]],[leaves,[]],[roots,[]],[tilth,[]]])
    parcel(corners,grass)
    for(let i=0;i<across;i++)for(let j=0;j<deep;j++){
      const from=(i+.052)/across,to=(i+.956)/across
      const near=(j+.038)/deep,far=(j+.963)/deep
      const band=(a,b)=>[point(a,near),point(b,near),point(b,far),point(a,far)]
      beds.get(soil).push(band(from,to))
      const n=3+Math.floor(3*rand())
      const fallow=rand()<.18||current.growth<.4
      for(let k=0;k<n;k++){
        const kind=rand(),u=from+(to-from)*k/n
        const crop=kind<.23||fallow?tilth:kind<.55?leaves:roots
        beds.get(crop).push(band(u,u+.76*(to-from)/n))
      }
    }
    for(const [material,rows] of beds)if(rows.length)surface(bounds,material,g=>{
      g.beginPath()
      for(const [p,q,r,t] of rows){
        g.moveTo(...p)
        g.lineTo(...q)
        g.lineTo(...r)
        g.lineTo(...t)
        g.closePath()
      }
      g.fill()
    })
  }
}

// New Headington 1911. SP 54/06, nursery plots 263–264. Take the
// nursery and the western allotments, leave the later hospital site
// in grass. Keep a clear barrow turn outside all three glasshouses.
export function mattock(s){
  allotmentBlocks([
    [[3453,-125],[3531,-116],[3536,-70],[3463,-59],7,2],
    [[3508,-43],[3663,-46],[3687,39],[3523,45],12,3],
    [[3622,-149],[3699,-170],[3721,-129],[3657,-104],7,2],
    [[3671,-79],[3769,-126],[3813,-33],[3694,26],8,3]
  ])
  plots(s,3579,-94,3618,-101,17,17,[0,4,0,1,0],true)
  farmTrack([[3565,-113],[3580,-113],[3617,-119],[3651,-104],[3659,-85],[3770,-138]],2.1)
  farmTrack([[3597,-95],[3608,-50],[3618,39]],1.6)
  parcel([[3518,45],[3692,39],[3720,126],[3537,119]],grass)
  colonies('dry',[[3619,-117,3648,-106,1.1],[3572,-90,3582,-50,1.3]])
}

// Quarry c.1905, SP 54/07, 270 and 270a. Retain the diagonal F.P.
// Scrub catches on the broken lips above a bare working face as in
// POX0136508 towards Shotover (1900). No location assigned to that pit.
export function quarryGardens(s){
  const edge=estatePlanting(s,[quarryRoads])
  const ways=quarryAllotmentWays.map(line=>Array.from({length:line.length/2},(_,i)=>line.slice(i*2,i*2+2)))
  for(const points of ways){
    edge.reserve(points,1.6)
    path(points,2.55,grass)
    farmTrack(points,1.32)
  }
  parcel([[4053,-530],[4226,-468],[4277,-450],[4291,-416],[4178,-288]],lawn)
  parcel([[4231,-688],[4304,-743],[4361,-686],[4286,-610]],grass)
  allotmentBlocks([
    [[3779,-710],[3836,-734],[3901,-601],[3801,-642],7,5],
    [[3843,-739],[3890,-754],[3971,-578],[3911,-598],5,6],
    [[3897,-756],[3952,-779],[4031,-558],[3981,-573],6,7],
    [[3957,-781],[4007,-798],[4147,-510],[4103,-531],5,9],
    [[4018,-798],[4061,-813],[4130,-693],[4100,-639],4,4],
    [[4107,-635],[4170,-610],[4220,-480],[4156,-509],5,4],
    [[3821,-540],[3910,-575],[3946,-502],[3850,-458],8,3],
    [[3852,-452],[3950,-493],[3982,-414],[3889,-376],9,3],
    [[3890,-368],[3986,-408],[4026,-330],[3929,-294],9,3],
    [[3932,-287],[4030,-323],[4076,-210],[3982,-168],9,4],
    [[3956,-491],[4070,-501],[4130,-372],[4034,-333],9,5],
    [[4035,-325],[4134,-363],[4154,-325],[4057,-281],9,2],
    [[4059,-273],[4157,-318],[4188,-242],[4084,-210],8,3],
    [[4185,-280],[4287,-399],[4297,-294],[4202,-249],9,3]
  ])
  plots(s,3980,-580,4009,-569,15,16,[4,2,1,3],true)
  // Small scrub groups off the path below the stone pit. Leave the
  // allotment sky clear of the orchard on the other side of the lane.
  for(const p of [[4136,-652,5.1,'hazel'],[4142,-648,8,'birch'],[4146,-647,3.8,'blackthorn'],
    [4160,-644,15.1,'ash'],[4173,-647,3.3,'hazel'],[4182,-653,2.8,'blackthorn']])edge.close(...p)
  colonies('dry',[[4127,-663,4142,-649,2],[4149,-647,4178,-650,1.7],
    [4239,-162,4255,-143,2],[4283,-178,4288,-161,1.5]])
  oval(4161,-649,11,3.6,-.23,{colour:'#666e38',height:.16*current.growth,priority:5})
  edge.finish()
}
