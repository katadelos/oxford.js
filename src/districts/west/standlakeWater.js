import {bridge} from './valeBridge.js'
import {crossings} from './standlakeLevels.js'
import {churchMill} from './standlakeMill.js'
import {groundLevel,iron,run,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {placed} from '../../core/placement.js'
import {buff,belt} from '../east/oldHeadingtonFabric.js'
import {cottage,shed,carts,light,straw,boards,rubble} from './standlakeFabric.js'
import {boundary,gate} from './standlakeWalls.js'
import {path,parcel,gravel,clay} from '../../landscape/cover.js'

// The corn mills are drawn across their leats. The hatches and
// wheel housings are reconstructed, as are the lost loading doors.
export function cornMill(id,ends,d,storeys,source){
  // The centre of the range is in the stream. Set the timber floor
  // above both banks, carrying the masonry down either side of the pit.
  const g=run(...ends),h=storeys*2.74
  const lift=Math.max(...sides.flatMap(k=>[0,-d].map(z=>groundLevel(g,k*g.w/2,z))))+.08
  const f=placed(g,0,0,0,lift)
  f.w=g.w
  const {front,rear,ends:returns}=streetRange({id,source,period:1910,depth:d,eaves:h,
    wall:rubble,roof:{rise:d*.38,cover:'#81654f'},gableEnds:sides,gableBase:-.27,
    inferred:'Number of storeys, floor level, lucam, hoisting tackle, casements, apron and pentrough.'},f)
  const n=Math.round(f.w/3.25)
  for(let j=0;j<n;j++){
    const x=f.w*((j+.5)/n-.5)
    for(let i=0;i<storeys;i++){
      const name=i+'-'+j
      light(rear,'race-'+name,-x,i*2.74+1.42,1.04,1.26)
      if(j!==1)light(front,'yard-'+name,x,i*2.74+1.45,1.18,1.33)
      else{
        front.door({id:'load-'+i,x,width:1.96,height:2.21,sill:i*2.74+.04,
          paired:true,kind:'boarded',paint:boards})
        f.box(x,i*2.74+.02,.22,2.27,.18,.66,buff)
        for(const k of sides)f.box(x,i*2.74+1.09+.78*k,.043,1.81,.09,.09,iron)
        if(i===storeys-1){
          f.box(x,h-.17,1.03,.24,.27,2.15,boards)
          f.beam(x,h-1.48,.07,x,h-.2,1.38,.17,boards)
          f.cyl(x,h-.52,1.86,.029,.029,.7,iron,6)
        }
      }
    }
  }
  for(const g of Object.values(returns)){
    for(let i=0;i<storeys;i++)light(g,'floor-'+i,0,i*2.74+1.46,1.15,1.37)
    light(g,'attic',0,h+.56,.76,.85,1)
  }
  // The two cheeks continue below water. The narrow throat is clear
  // between them, with the rack and penstock on the upstream face.
  const cheek=(f.w-3.13)/2
  for(const k of sides)f.box(k*(f.w-cheek)/2,-1.72,-d/2,cheek,2.92,d+.14,rubble)
  f.box(0,-.51,-d-.36,4.28,.25,.26,boards)
  for(let i=-6;i<=6;i++)f.box(i*.22,-1.63,-d-.53,.093,2.27,.081,iron,0,0,-.211)
}

export function standlakeMills(s){
  for(const q of crossings)bridge(q)
  // Underdown, field 265. Keep the bypass to the right of the
  // long mill and the bridge at the hand of the cart track.
  cornMill('standlake/underdown-mill',[-11595,2074,-11585.8,2060.6],7.9,2,'OS 25-inch Underdown Mill, SP3804')
  cottage('standlake/underdown-house',[-11579,2074,-11570,2079],5.6,4.9,2)
  shed('standlake/underdown-yard',[-11551,2090,-11574,2080],4.02,2.87)
  shed('standlake/underdown-store',[-11607,2111,-11607,2121],4.35,2.61)
  path([[-11592,2074],[-11584.89,2075.54],[-11576,2062],[-11566,2046]],1.54,clay)
  path([[-11592,2074],[-11604,2095],[-11609,2109],[-11616,2111]],2.8,clay)
  boundary([[-11582,2074],[-11586,2085],[-11587,2096]],.96)
  belt(s,[[-11644,2056],[-11617,2059],[-11607,2065]],11,9)
  churchMill(s,'standlake/church-mill')
  // Cutmill Farm. Only agricultural ranges marked on this sheet.
  cottage('standlake/cutmill',[-10536.5,2254,-10524,2253.4],5.54,5.08,2.13)
  shed('standlake/cutmill-barn',[-10513,2267,-10519,2246],5.66,4.1)
  shed('standlake/cutmill-cows',[-10503,2310,-10513,2279],5.43,3.7)
  shed('standlake/cutmill-fold',[-10522,2272,-10534,2271],4.5)
  carts('standlake/cutmill-lodge',[-10536,2258,-10536,2271],3.63,2.89)
  shed('standlake/cutmill-rear',[-10516,2310,-10525,2313],4.99,3.09)
  path([[-10534,2244],[-10521,2252],[-10516,2273],[-10508,2309]],2.44,clay)
  boundary([[-10546,2280],[-10525,2284],[-10520,2296]],1.12)
  gate([-10522,2243],[-10518,2241],1)
  belt(s,[[-10570,2250],[-10572,2271],[-10563,2309]],8.7,9)
  // Gaunthouse Mill at Broad Bridges.
  cornMill('standlake/gaunthouse-mill',[-10551,3512,-10536,3509],6.1,3,'OS 25-inch Gaunthouse Mill, SP4002')
  cottage('standlake/gaunthouse-mill-house',[-10505,3527,-10512,3529],9.3,4.93,2.76)
  shed('standlake/gaunthouse-byre',[-10504,3481,-10501,3500],4.9)
  shed('standlake/gaunthouse-yard',[-10523,3482,-10504,3480],4.1)
  cottage('standlake/broad-bridges',[-10444,3649,-10448,3655],6.4,4.02,2.22,rubble,1,straw)
  parcel([[-10534,3514],[-10524,3501],[-10523,3483],[-10507,3482],[-10503,3500],[-10521,3515]],gravel)
  path([[-10521,3536],[-10530,3512],[-10539,3514]],2.66,clay)
  boundary([[-10521,3502],[-10525,3486],[-10525,3478]],1.31)
  boundary([[-10501,3500],[-10500,3524],[-10504,3531]],.94)
  for(const line of [[[-10586,3473],[-10595,3451]],[[-10599,3434],[-10602,3403]],[[-10555,3555],[-10559,3518]],
    [[-10731,3282],[-10677,3315],[-10626,3355]],[[-10576,3617],[-10547,3648]]])belt(s,line,10.4,15)
}
