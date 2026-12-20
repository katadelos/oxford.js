import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,gravel,pasture} from '../../landscape/cover.js'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {face,run,arch,opening,door,stack,pi,sides,trim,oak,iron} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,range,barn,boundary,inn,stoneSlate,rubble,tile,lime} from './wolvercotHouses.js'
import {millHead,lowerPool,troutSill} from '../../survey/godstow.js'
import {nearestBank} from '../../water/valley.js'

// Henry Taunt, The Trout, Godstow (1897, Getty, reproduced by
// Wolvercote History Society). Across the backwater the tall three-bay
// range terminates in a single-storey wing. Earth SE bank and EA DSM
// confirm the two ridge scales. Omit modern glazed riverside additions.
function trout(){
  const f=range(-2579.5,-2763,-2559.5,-2762.6,8.4,5.56,3.13,rubble,stoneSlate)
  for(const side of [f,f.back]){
    for(const x of [-6.6,0,6.6])opening(side,x,4.32,1.55,1.58,3,2)
    door(side,0,1.25,2.47,oak)
    for(const k of sides){
      opening(side,k*6.6,1.55,2.29,1.72,4,2)
      side.box(k*6.6,2.54,.17,2.91,.19,.52,trim)
    }
  }
  f.box(0,2.76,.72,3.78,.18,1.61,'#74614d',0,0,.27)
  for(const k of sides){
    stack(f,k*8.98,8.53,-4.2,3,'#9b795a')
    f.box(k*1.49,1.3,1.28,.135,2.66,.135,oak)
    f.beam(k*1.49,2.02,1.28,k*.98,2.53,1.28,.108,oak)
    for(const x of [5.49,7.71])f.box(k*x,4.32,.1,.43,1.63,.08,'#6d7254')
  }
  inn(f,'THE TROUT',3.14)
  house(-2559,-2763,-2540,-2762,6,1,2.71,lime,stoneSlate)
  house(-2575,-2780,-2575,-2772,6.8,1,4.62)
  barn(-2545,-2776,-2556,-2774,4,3)
  const sign=run(-2579,-2764,-2577,-2773)
  sign.sign('TROUT INN',0,3.5,.1,2.49,.58,'#344134','#e7d3a3')
  sign.box(0,1.69,0,.18,4.2,.18,oak)
  sign.obstacle(0,0,.2,.2)
  parcel([[-2582,-2757],[-2578,-2785],[-2556,-2788],[-2536,-2772],[-2535,-2752]],gravel)
  // Taunt shows a pale paling with a break for the little landing.
  // Stop the eastern run short of the timber bridge.
  const quay=run(-2581.5,-2757.1,-2544,-2753.3),h=lowerPool+1.09-quay.height
  masonry(quay,0,h-.82,0,quay.w,1.64,.72,'#968976')
  for(const [left,right] of [[-18.6,-12],[-8.9,17.38]]){
    const x=(left+right)/2,w=right-left,n=Math.round(w/.23)
    for(const y of [.26,.83])quay.box(x,h+y,0,w,.087,.092,trim)
    for(let i=0;i<=n;i++){
      const post=i%10===0
      quay.box(left+w*i/n,h+.48,.08,post?.154:.093,post?1.29:1.02,post?.15:.047,trim)
    }
    quay.obstacle(x,0,w,.14)
  }
  for(let i=0;i<4;i++)quay.box(-10.45,h-.155-i*.191,.45+i*.38,3,.26,.42,oak)
  // Taunt's dark shuttered lasher under the smaller arches. The gear
  // and spacing of the lifting boards are interpreted.
  const sill=site(0,0,...troutSill,1.878),y=millHead-sill.height
  for(let i=-4;i<=4;i++){
    const x=i*1.89
    sill.box(x,y-.14,0,.19,3.84,.23,oak)
    if(i===4)continue
    sill.box(x+.945,y-.98,0,1.84,2.08,.19,'#594331')
    sill.box(x+.945,y+.69,-.12,.09,1.51,.09,iron)
    sill.box(x+.945,y+1.31,-.12,.55,.085,.075,iron)
  }
  for(const dy of [.16,1.08])sill.box(0,y+dy,0,15.3,.18,.23,oak)
}

// NHLE 1047307, four timber spans. The east end of the terrace leads
// across to the narrow spit. The camber and lattice pattern are inferred.
const north=[-2544,-2757],south=[-2547,-2726]
const dx=south[0]-north[0],dz=south[1]-north[1],length=Math.hypot(dx,dz)
function deckLevel(t){
  const a=heightAt(...world(...north)),b=heightAt(...world(...south))
  return a+(b-a)*t+.058+1.25*t*(1-t)
}
export function troutDeck(x,z){
  const a=x-north[0],b=z-north[1]
  if(Math.abs(a)>Math.abs(dx)+1||Math.abs(b)>Math.abs(dz)+1||Math.abs(a*dz-b*dx)>.88*length)return null
  const t=(a*dx+b*dz)/(length*length)
  return t<0||t>1?null:Math.max(deckLevel(t),heightAt(...world(x,z)))
}
function footbridge(){
  const f=run(...north,...south),step=f.w/16
  const levels=Array.from({length:17},(_,i)=>deckLevel(i/16)-f.height)
  for(let i=0;i<=16;i++){
    const x=f.w*(i/16-.5),h=levels[i],H=levels[i+1]
    if(i<16)f.box(x+step/2,(h+H)/2-.13,0,step+.014,.26,1.78,'#856b4a',0,Math.atan2(H-h,step))
    for(const k of sides){
      const z=k*.844
      f.box(x,h+.51,z,.12,1.2,.125,oak)
      if(i%4===0){
        f.box(x,h-1.48,z,.26,2.78,.26,oak)
        f.box(x,h+1.14,z,.23,.14,.23,'#86654a')
        if(i>0&&i<16)for(const j of sides)f.beam(x,h-1.18,z,x+j*.94,h-.21,z,.15,oak)
      }
      if(i===16)continue
      for(const y of [.14,1.02])f.beam(x,h+y,z,x+step,H+y,z,.118,'#504136')
      for(const j of sides)f.beam(x,h+.58+.4*j,z,x+step,H+.58-.4*j,z,.083,'#66513d')
    }
  }
  for(const k of sides)f.obstacle(0,k*.844,f.w,.12)
}

// Scheduled monument 1021366, especially the two-storey chapel with
// superposed doors at the west end of the north wall. The tower in
// the 1732 engraving had fallen by 1764. Plan from the NLS 25-inch.
// Wall heights and the broken heads are estimates from the EA surface.
function nunnery(){
  function ruin(a,b,A,B,h){
    const n=Math.ceil(Math.hypot(A-a,B-b)/3.1)
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      const f=run(a+(A-a)*u,b+(B-b)*u,a+(A-a)*v,b+(B-b)*v)
      const y=h+.28*Math.sin(i*1.34)
      masonry(f,0,y*.5-.56,0,f.w+.036,y+1.12,.94,'#b5a385')
      f.obstacle(0,0,f.w,.94)
      for(let j=-1;j<=1;j++)f.box(j*f.w/3,y+.026,0,f.w*.33,.23+.17*Math.sin(9*i+j),.79,rubble)
    }
  }
  ruin(-2632,-2619,-2590,-2634,2.22)
  ruin(-2586,-2636,-2578,-2638,1.62)
  ruin(-2578,-2638,-2553.1,-2587,3.05)
  // The blocked postern north of the chapel is visible only from the
  // towpath (NHLE 1021366). The infill sits flush with the outer face.
  const postern=run(-2553.1,-2587,-2578,-2638)
  const gate=-postern.w/2+2.6
  masonry(postern,gate,.74,.48,1.48,1.96,.09,'#958875')
  for(const k of sides)postern.box(gate+k*.8,.8,.52,.18,1.85,.18,trim)
  arch(postern,gate,1.7,.8,.59,.52,.18)
  ruin(-2632,-2619,-2622,-2596,2.08)
  ruin(-2628,-2592,-2611,-2552,2.73)
  ruin(-2611,-2552,-2560,-2577,3.1)
  ruin(-2628,-2592,-2687,-2560,1.39)
  const f=run(-2560,-2577,-2550,-2582)
  ruin(-2560,-2577,-2550,-2582,5.27)
  const n=face(f,0,-6,pi)
  for(const [x,w] of [[-4.35,1.3],[-.85,4.7],[4.45,1.1]]){
    masonry(n,x,2.12,0,w,6.31,.88,rubble)
    n.obstacle(x,0,w,.88)
  }
  // Narrow upper squint, and sockets for the lost western gallery.
  masonry(n,-3.45,1.38,0,.5,4.96,.88,rubble)
  masonry(n,-3.45,4.92,0,.5,.72,.88,rubble)
  n.obstacle(-3.45,0,.5,.88)
  n.box(-3.45,3.84,0,.68,.13,1.04,trim)
  for(const z of [-5.54,-.49])for(let i=0;i<5;i++)f.box(-4.49+.81*i,2.78,z,.23,.22,.07,'#534c3c')
  for(const y of [2.37,5.18]){
    masonry(n,2.7,y+.16,0,2.44,.53,.86,rubble)
    arch(n,2.7,y-.35,1.19,.53,.49,.22)
  }
  for(const k of sides){
    const end=face(f,5*k,-3,k*pi/2)
    for(const j of sides){
      masonry(end,j*1.98,2.12,0,2.09,6.26,.86,rubble)
      end.obstacle(j*1.98,0,2.09,.86)
    }
    masonry(end,0,.96,0,2,3.74,.86,rubble)
    end.obstacle(0,0,2,.86)
    end.gable(0,5.2,0,.92,2.57,6,rubble,pi/2)
    arch(end,0,4.2,1,1,.48,.24,trim)
  }
  // Two sheds inside the north-west corner and one outside the south
  // wall. The plan gives their outlines but not the roof materials.
  barn(-2630.5,-2615.3,-2614,-2621.5,3.4,2.74)
  barn(-2620.5,-2601.9,-2624.6,-2611,3.7,2.51)
  barn(-2606,-2553,-2601,-2541.5,5.4,2.66)
  parcel([[-2631,-2619],[-2579,-2637],[-2551,-2582],[-2611,-2552]],pasture)
  path([[-2638,-2656],[-2626,-2648],[-2588,-2636],[-2579,-2611],[-2561,-2586],[-2559,-2582]],1.17)
}

export function godstow(g){
  trout()
  footbridge()
  nunnery()
  // The toll house group and the spur behind it, OS plot 164.
  house(-2441,-2930,-2423,-2928,5.8,2,4.56,lime,tile)
  barn(-2450,-2932,-2442,-2933,5)
  barn(-2474,-2904,-2455,-2916,3.6)
  barn(-2419,-2916,-2400,-2921,4.4)
  boundary([[-2456,-2910],[-2445,-2917],[-2411,-2926]],.77)
  path([[-2461,-2897],[-2447,-2911],[-2436,-2929]],2.5)
  for(const [a,b,h] of [[-2568,-2789,14],[-2555,-2787,10],[-2537,-2765,12],[-2538,-2723,9],
    [-2615,-2728,9],[-2640,-2742,11],[-2543,-2713,8],[-2674,-2629,11],[-2720,-2695,9],
    [-2483,-2597,9],[-2519,-2527,8],[-2516,-2470,12],[-2517,-2441,10],
    [-2381,-2881,9],[-2430,-2940,11],[-2443,-2945,9],[-2412,-2928,7],[-2323,-2958,11]])
    broadleaf(g,a,b,h,true)
  for(const [a,b,A,B,n] of [[-2481,-2897,-2568,-2808,9],[-2672,-2724,-2700,-2637,7],
    [-2754,-2692,-2770,-2631,6],[-2820,-2524,-2765,-2360,15],[-2510,-2715,-2468,-2674,5],
    [-2488,-2770,-2401,-2856,7],[-3012,-3320,-2984,-3198,9],[-2482,-2542,-2477,-2433,12]]){
    for(let i=0;i<n;i++){
      const x=a+(A-a)*i/n+2*Math.sin(i*3),z=b+(B-b)*i/n+2*Math.cos(i*4)
      const bank=nearestBank(x,z)
      if(!bank||bank.distance>1.5)tree(g,x,z,6+Math.abs((a+11*i)%7))
    }
  }
}
