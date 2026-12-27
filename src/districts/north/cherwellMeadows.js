import {run} from '../../architecture/range.js'
import {path,parcel} from '../../landscape/cover.js'
import {sedgeBank} from '../../landscape/sedges.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {nearestBank} from '../../water/valley.js'
import {eatonChannels,rushes} from '../../survey/cherwellVale.js'
import {meads,drains} from '../../survey/cherwellMeadows.js'

// The flood side of a cattle bite is bare. Beyond it the old shoots
// run out into finely divided sedge. Follow the taper of the surveyed
// water, including the change in half breadth above Sparsey Bridge.
export function margin([reach,a,b,side,first,last],channels=eatonChannels){
  const [,width,level]=channels.find(([line])=>line===reach)
  const i=reach.findIndex(([x,z])=>x===a&&z===b)
  const [x,z,w=width]=reach[i+1],r=reach[i][2]??width
  const length=Math.hypot(x-a,z-b),dx=(x-a)/length,dz=(z-b)/length
  function point(t,offset){
    const d=side*((r+t*(w-r))/2+offset)
    return [a+t*(x-a)-dz*d,b+t*(z-b)+dx*d]
  }
  // Two low shoulders fade into the pasture at different stations.
  const m=(first+last)/2
  parcel([point(first,0),point(first+.06,1.3),point(m-.04,2.6),point(m+.05,2.2),
    point(last,1.1),point(last,0)],{colour:'#77874c',height:.42,priority:3})
  const f=run(...point(first,-.24),...point(last,-.24))
  sedgeBank(f,level(b+m*(z-b),a+m*(x-a)),0,-f.w/2,f.w/2)
}

// H.W. Taunt HE BB72/06204–5 (1906, captions): cattle on the bridge.
// Infer crop and wear from that use. The trace spreads on the meadow
// side before it narrows again on the line to the second footbridge.
function drove(){
  const mouth=[[860,-5399],[865,-5403],[876,-5407],[887,-5411],[904,-5418]]
  path(mouth,5.3,{colour:'#8b8b51',height:.064,priority:5})
  parcel([[864,-5404],[884,-5414],[893,-5416],[911,-5420],[886,-5407],[872,-5403],[865,-5401]],
    {colour:'#918551',height:.033,priority:6})
  path([[866,-5403],[870,-5405],[877,-5407],[883,-5410]],1.91,
    {colour:'#94815d',height:0,priority:7})
}

// OS SP 518 118 and the branch at Sescut. The far bank catches less
// cutting than the cattle side. Species and stools inferred, with OWLS
// River Meadowlands as an ecological analogue. Minn POX0101610, c.1900,
// shows an open water edge below tall, leaning stems further downstream.
export function cherwellMeadows(s){
  farmlandV2(s,{parcels:meads,paths:[],cropAngle:-.39,
    boundaries:drains.map((points,i)=>({points,id:'Cherwell drain '+i,kind:'ditch',gaps:[]}))})
  for(const bed of rushes)margin(bed)
  drove()
  const clumps=[
    ['pollard',831,-5432,5],['willow',820,-5445,10.7],['alder',817,-5451,7.5],
    ['pollard',896,-5376,8],['pollard',915,-5367,6],
    ['alder',1282,-5591,10.3],['alder',1287,-5584,8.1],['willow',1278,-5600,6.7],
    ['pollard',1289,-5541,5.4],
    // Young wet wood between main river and eastern arm. Keep the
    // central sward and both points of the island in the light.
    ['alder',1256,-3891,13.5],['alder',1262,-3896,10.2],['willow',1269,-3894,9.6],
    ['alder',1270,-3880,12.3],['willow',1253,-3880,14],['alder',1259,-3876,8.7],
    ['hazel',1253,-3873,3.8],['alder',1248,-3862,10.2],
    ['willow',280,-3238,7],['alder',274,-3227,8.6],['pollard',223,-3191,6]
  ]
  plantStand(s,clumps.filter(([,a,b])=>(nearestBank(a,b)?.distance??6)>1.3)
    .map(([species,a,b,height],i)=>({species,a,b,height,seed:518118+i})))
}
