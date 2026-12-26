import {wheelDeck,churchMill} from './standlakeMill.js'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {trim,iron,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {stone,buff,belt} from '../east/oldHeadingtonFabric.js'
import {range,cottage,shed,carts,light,straw,boards,rubble} from './standlakeFabric.js'
import {boundary,gate} from './standlakeWalls.js'
import {path,parcel,gravel,clay} from '../../landscape/cover.js'

// OS 25-inch SP 39 03 and 40 03, Broad Bridges (BM 219.4), Church
// End and the upper mill stream. Decks measured between the dotted
// edges, stone rings and the plank crossing by Lincott conjectural.
// F.B. crossings to the north of Underdown and Cutmill use the
// same graded bearings as the bridges, with handrails on wood piles.
const crossings=[
  [-11576,2062,-.99,1.59,5.02,4.51],
  [-10541,2211,.28,1.55,4.59,3.42],
  [-11442,2373.71,-.31,5.4,5,4.77],
  [-11160,2898,-.55,4.55,5.2,3.29],
  [-10722,2569,-.65,2.2,7.4,3.56],
  [-10595,3559,.488,5.46,8.2,2.87],
  // Land before the acute turn to Gaunthouse Mill. The longer
  // western approach on the island takes the full 11.2 m run.
  [-10528,3592,.45,5.25,8.4,2.67,6.9]
].map(([a,b,angle,w,r,y,east=11.2])=>({a,b,angle,w,r,y,c:Math.cos(angle),s:Math.sin(angle),
  west:r+11.2,east:r+east}))

function level({a,b,c,s,r,west,east,y},x){
  if(Math.abs(x)<=r)return y
  const length=x<0?west:east,end=Math.sign(x)*length,t=(Math.abs(x)-r)/(length-r)
  return y+(heightAt(...world(a+end*c,b+end*s))+.048-y)*t
}

export function standlakeDeck(u,v){
  if(u< -11598||u> -10501||v<2040||v>3620)return null
  for(const f of crossings){
    const a=u-f.a,b=v-f.b,x=a*f.c+b*f.s,z=b*f.c-a*f.s
    if(x>=-f.west&&x<=f.east&&Math.abs(z)<=f.w/2+.04)return Math.max(level(f,x),heightAt(...world(u,v)))
  }
  return wheelDeck(u,v)
}

function bridge(q){
  const {a,b,angle,w,r,y}=q,f=site(0,0,a,b,angle)
  const plank=w<3,t=y-f.height,wood='#736145'
  f.box(0,t-.15,0,2*r,.3,w+.7,plank?wood:'#ae9e80')
  for(const k of sides){
    const length=k<0?q.west:q.east
    const end=level(q,k*length)-f.height,z=k*(w/2+.17)
    const slope=k*Math.atan2(end-t,length-r)
    f.box(k*(length+r)/2,(t+end)/2-.17,0,Math.hypot(length-r,end-t)+.02,.34,w+.67,'#baaa89',0,slope)
    const step=(length-r)/11
    for(let i=0;i<11;i++)masonry(f,k*(r+(i+.5)*step),t+(end-t)*(i+.5)/11-1.74,0,step+.02,3,w+.56,stone)
    f.obstacle(0,z,r*2+.6,.32)
    if(plank){
      for(const j of sides)f.box(0,t+.68+j*.28,z,2*r,.094,.14,wood)
      for(let i=-4;i<=4;i++)f.box(i*r/4,t-.93,z,.17,3.92,.17,wood)
    }else{
      masonry(f,0,t+.21,z,2*r+.57,1.28,.33,stone)
      f.box(0,t+.88,z,2*r+.71,.15,.42,trim)
      for(const j of sides)f.box(j*r,t+.22,z,.57,1.45,.61,buff)
      masonry(f,k*(r-.63),t-2.34,0,1.26,4.13,w+.62,stone)
      const span=r-1.26
      for(let i=-10;i<=10;i++){
        const x=i*span/10.5,h=1.26*(1-Math.sqrt(1-(x/span)**2))
        f.box(x,t-.44-h/2,0,span/10.5+.012,.38+h,w+.48,stone)
        f.box(x,t-.52-h,k*(w/2+.28),span/10.5-.014,.44,.16,buff,0,-Math.atan(2.52*x/span**2))
      }
    }
  }
}

// The two outlying corn mills are drawn across their leats. The hatches and
// wheel housings are reconstructed, as are the lost loading doors.
function mill(id,ends,d,storeys){
  const h=storeys*2.74,f=range(id,ends,d,h,d*.38,rubble,'#81654f',{
    source:'OS 25-inch Underdown and Gaunthouse mills, SP3804 and SP4002',
    inferred:'Number of storeys, lucam, hoisting tackle, casements, apron and pentrough.'})
  const n=Math.round(f.w/3.25)
  for(let j=0;j<n;j++){
    const x=f.w*((j+.5)/n-.5)
    for(let i=0;i<storeys;i++){
      const name=i+'-'+j
      light(f.rear,'race-'+name,-x,i*2.74+1.42,1.04,1.26)
      if(j!==1)light(f.front,'yard-'+name,x,i*2.74+1.45,1.18,1.33)
      else{
        f.front.door({id:'load-'+i,x,width:1.96,height:2.21,sill:i*2.74+.04,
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
  for(const g of Object.values(f.ends)){
    for(let i=0;i<storeys;i++)light(g,'floor-'+i,0,i*2.74+1.46,1.15,1.37)
    light(g,'attic',0,h+.56,.76,.85,1)
  }
  // The two cheeks continue below water. The narrow throat is clear
  // between them, with the rack and penstock on the upstream face.
  for(const k of sides)f.box(k*1.83,-1.72,-d/2,.53,2.92,d+.63,rubble)
  f.box(0,-.51,-d-.36,4.28,.25,.26,boards)
  for(let i=-6;i<=6;i++)f.box(i*.22,-1.63,-d-.53,.093,2.27,.081,iron,0,0,-.211)
}

export function standlakeMills(s){
  for(const q of crossings)bridge(q)
  // Underdown, field 265. Keep the bypass to the right of the
  // long mill and the bridge at the hand of the cart track.
  mill('standlake/underdown-mill',[-11595,2074,-11585.8,2060.6],7.9,2)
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
  mill('standlake/gaunthouse-mill',[-10551,3512,-10536,3509],6.1,3)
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
