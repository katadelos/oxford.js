import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {run,face,opening,trim,iron,sides,pi} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {stone,buff,tile,shell,house,outbuilding,boundary,belt} from '../east/oldHeadingtonFabric.js'

// OS 25-inch SP 39 03 and 40 03, Broad Bridges (BM 219.4), Church
// End and the upper mill stream. Decks measured between the dotted
// edges, stone rings and the plank crossing by Lincott conjectural.
const crossings=[
  [-11442,2373.71,-.31,5.4,5,4.77],
  [-11160,2898,-.55,4.55,5.2,3.29],
  [-10722,2569,-.65,2.2,7.4,3.56],
  [-10595,3559,.488,5.46,8.2,2.87],
  [-10528,3592,.45,5.25,8.4,2.67]
].map(([a,b,angle,w,r,y])=>({a,b,angle,w,r,y,c:Math.cos(angle),s:Math.sin(angle),length:r+11.2}))

function level({a,b,c,s,r,length,y},x){
  if(Math.abs(x)<=r)return y
  const end=Math.sign(x)*length,t=(Math.abs(x)-r)/(length-r)
  return y+(heightAt(...world(a+end*c,b+end*s))+.048-y)*t
}

export function standlakeDeck(u,v){
  if(u< -11470||u> -10501||v<2350||v>3620)return null
  for(const f of crossings){
    const a=u-f.a,b=v-f.b,x=a*f.c+b*f.s,z=b*f.c-a*f.s
    if(Math.abs(x)<=f.length&&Math.abs(z)<=f.w/2+.04)return Math.max(level(f,x),heightAt(...world(u,v)))
  }
  return null
}

function bridge(q){
  const {a,b,angle,w,r,y,length}=q,f=site(0,0,a,b,angle)
  const plank=w<3,t=y-f.height,wood='#736145'
  f.box(0,t-.15,0,2*r,.3,w+.7,plank?wood:'#ae9e80')
  for(const k of sides){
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

// The three corn mills are drawn across their leats. The hatches and
// wheel housings are reconstructed, as are the lost loading doors.
function mill(a,b,A,B,d,storeys){
  const f=run(a,b,A,B),h=storeys*2.74,n=Math.round(f.w/3.25)
  const back=shell(f,d,h,d*.38,stone,tile)
  for(let j=0;j<n;j++){
    const x=f.w*((j+.5)/n-.5)
    for(let i=0;i<storeys;i++){
      opening(back,x,i*2.74+1.42,1.04,1.26,2)
      if(j!==1)opening(f,x,i*2.74+1.45,1.18,1.33,2)
      else{
        f.box(x,i*2.74+1.09,.04,1.96,2.25,.13,'#5a4735')
        f.box(x,i*2.74+.02,.22,2.27,.18,.66,buff)
        for(const k of sides)f.box(x,i*2.74+1.09+.78*k,.13,1.81,.09,.09,iron)
        if(i===storeys-1){
          f.box(x,h-.17,1.03,.24,.27,2.15,iron)
          f.beam(x,h-1.48,.07,x,h-.2,1.38,.17,iron)
          f.cyl(x,h-.52,1.86,.029,.029,.7,iron,6)
        }
      }
    }
  }
  for(const k of sides){
    const g=face(f,k*f.w/2,-d/2,k*pi/2)
    for(let i=0;i<storeys;i++)opening(g,0,i*2.74+1.46,1.15,1.37,2)
    opening(g,0,h+.56,.76,.85,1)
  }
}

export function standlakeMills(s){
  for(const q of crossings)bridge(q)
  // Underdown.
  mill(-11597,2070,-11590,2061,7.9,2)
  house(-11587,2074,-11594,2082,5.6,4.9,2,stone)
  outbuilding(-11571,2083,-11579,2078,4.9)
  outbuilding(-11580,2088,-11599,2084,4.6)
  belt(s,[[-11644,2056],[-11617,2059],[-11607,2065]],11,9)
  // Church Mill, long wing to the west, two small courts.
  mill(-11349,2681,-11328,2670,7.2,3)
  house(-11351,2688,-11369,2698,5.5,5,2.17,stone,2)
  outbuilding(-11349,2686,-11355,2677,5)
  outbuilding(-11379,2698,-11372,2707,4.9)
  outbuilding(-11324,2669,-11317,2673,3.8)
  boundary([[-11387,2728],[-11371,2712],[-11366,2704],[-11350,2693]],1.16)
  belt(s,[[-11376,2669],[-11359,2658],[-11365,2621]],11)
  // Cutmill Farm. Only agricultural ranges marked on this sheet.
  house(-10537,2254,-10525,2252,5.5,5.08,2.13)
  outbuilding(-10516,2268,-10519,2246,5.6,4.1)
  outbuilding(-10510,2310,-10518,2278,5.3,3.7)
  outbuilding(-10522,2272,-10534,2271,4.5)
  belt(s,[[-10570,2250],[-10572,2271],[-10563,2309]],8.7,9)
  // Gaunthouse Mill at Broad Bridges.
  mill(-10551,3512,-10536,3509,6.1,3)
  house(-10505,3527,-10512,3529,9.3,4.93,2.76)
  outbuilding(-10504,3481,-10501,3500,4.9)
  outbuilding(-10523,3482,-10504,3480,4.1)
  house(-10444,3649,-10448,3655,6.4,4.02,2.22,stone,1,'thatch')
  for(const line of [[[-10586,3473],[-10597,3444],[-10602,3403]],[[-10555,3555],[-10559,3518]],
    [[-10731,3282],[-10677,3315],[-10626,3355]],[[-10576,3617],[-10547,3648]]])belt(s,line,10.4,15)
}
