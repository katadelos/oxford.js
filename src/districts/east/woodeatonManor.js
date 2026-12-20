import {site} from '../../core/site.js'
import {facade,facingDepth} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {parcel,lawn,gravel,path} from '../../landscape/cover.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {run,face,passage,arch,door,sides,pi,iron,oak,pane,trim,stack} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {hip} from '../north/woodstockCentre.js'

// Woodeaton c.1900 before conversion to a school. NHLE 1369224, 1047565
// and 1183328. OS 25-inch SP 533 120, enclosures 46–48. EA 1 m DSM/DTM
// E453350–453480 N211940–212040, Earth L20 north, SW and NE. Main block
// about 14 m to ridge, east pavilion 11 m, stables 8.5 m. The OS centre
// line is several metres east of today's, retained for the drive junctions.
const ashlar='#d2bfa1',stone='#c2b08e',slates='#726b60',paint='#eee5ce'

function sash(f,x,y,w,h,columns=3,rows=4){
  framedSash(f.box,x,y,0,w,h,pane,paint,trim,columns,rows,1,f.cut?.(x,y,w,h)??.045)
  f.box(x,y+h/2+.13,.034,w+.31,.13,.16,trim)
}
function round(f,x,y,w,r){
  f.cyl(x,y,.025,w/2,w/2,.065,pane,24,0,pi/2)
  arch(f,x,y,w/2+.08,r+.08,.067,.16,trim)
  for(let i=1;i<6;i++)f.beam(x,y,.079,x+w/2*Math.cos(i*pi/6),y+r*Math.sin(i*pi/6),.079,.038,paint)
}
function portico(f){
  for(let i=0;i<3;i++)f.box(0,.057+i*.115,1.5,7.6-i*.32,.124,3.52-i*.46,trim)
  door(f,0,1.81,3.01,'#394036')
  round(f,0,3.11,1.86,.93)
  for(const k of sides)sash(f,k*1.76,1.99,.75,2.5,2)
  // Soane's four Ionic columns, with volutes on both long faces.
  for(const x of [-2.98,-1.4,1.4,2.98]){
    const p=face(f,x,2.49)
    p.box(0,.447,0,.8,.2,.8,trim)
    for(const y of [.6,.74,4.09])p.cyl(0,y,0,.364,.386,.123,trim,16)
    p.cyl(0,2.42,0,.241,.316,3.34,ashlar,20)
    p.box(0,4.26,0,.81,.165,.64,trim)
    for(const k of sides)for(const v of sides){
      p.cyl(.288*k,4.198,v*.298,.157,.157,.15,trim,16,0,pi/2)
      p.cyl(.288*k,4.198,v*.381,.071,.071,.055,'#ac987c',12,0,pi/2)
    }
    p.obstacle(0,0,.73,.73)
  }
  f.box(0,4.64,1.51,6.86,.62,3.11,ashlar)
  for(const y of [4.4,4.95,5.12])f.box(0,y,1.56,7.35,.124,3.34,trim)
  f.footprint(0,1.51,6.86,3.11)
}
function cornice(f,w,y){
  f.box(0,y-.175,.094,w+.27,.19,.26,ashlar)
  const n=Math.round(w/.34)
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),y-.12,.218,.167,.226,.239,trim)
  f.box(0,y+.04,.169,w+.54,.155,.459,trim)
}
function balcony(f,w){
  f.box(0,.64,.26,w+.29,.135,.57,trim)
  for(const y of [.83,1.54])f.box(0,y,.52,w+.24,.053,.054,iron)
  for(let i=-6;i<=6;i++)f.box(i*w/12,1.16,.52,.026,.83,.03,iron)
}
function gardenFront(f){
  // Basement shows as the lawn falls away. Three lights turn the
  // canted bay, the upper row in the slate slope is conjectural.
  const b=face(f,0,-14.45,pi)
  for(const k of sides){
    for(const x of [4.33,8.12,11.94]){
      sash(b,k*x,2.17,1.57,2.86)
      sash(b,k*x,6.55,1.57,2.29)
      sash(b,k*x,-.67,1.23,.79,3,2)
      const dormer=face(b,k*x,-.22)
      dormer.box(0,10.07,-.64,1.83,1.79,1.12,ashlar)
      dormer.box(0,11.03,-.65,2.07,.158,1.58,slates)
      sash(dormer,0,10.08,1.23,1.45)
    }
    stack(b,k*7.48,13.89, -7.26,4,ashlar)
  }
  // Steeper garden roof, with a second shallow hip behind it.
  b.box(0,10.16,-.746,27.88,.21,3.71,slates,0,0,1.121)
  for(const y of [.46,8.54])b.box(0,y,.115,28.35,.246,.289,trim)
  for(const k of [-1,0,1]){
    const bay=face(b,k*2.03,k?.977:1.93,k*pi/4)
    const w=k?2.74:2.17
    masonry(bay,0,3.12,-.68,w,10.8,1.36,ashlar,0,'ashlar')
    bay.obstacle(0,-.68,w,1.36)
    bay.footprint(0,-.68,w,1.36)
    sash(bay,0,2.18,1.54,3.12)
    sash(bay,0,6.56,1.54,2.33)
    balcony(bay,1.76)
    bay.box(0,8.56,-.85,w+.21,.22,2.1,trim)
    bay.box(0,8.74,-.85,w+.24,.135,2.1,slates)
  }
}
function mainHouse(){
  const f=site(0,0,2367.36,-5493.44,pi-.014)
  // Five bays to the north, with the central triplet repeated in
  // the attic above the band of dentils.
  const w=27.92,d=14.45
  masonry(f,0,3.02,-d/2,w,11.48,d-2*facingDepth,ashlar,0,'ashlar')
  masonry(f,0,10.23,-6.31,w,3.1,12.3,ashlar,0,'ashlar')
  f.block(0,-d/2,w,d)
  f.cut=facade(f,w,11.78,-2.72,(...args)=>masonry(f,...args,ashlar,0,'ashlar'))
  const b=face(f,0,-d,pi)
  masonry(b,0,3.02,-.08,w,11.48,.16,ashlar,0,'ashlar')
  for(const k of sides){
    const e=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-4.4,0,4.4]){
      sash(e,x,2.16,1.52,2.6)
      sash(e,x,6.48,1.52,2.32)
      sash(e,x,10.13,1.49,1.5,3,3)
    }
    cornice(e,d,8.69)
    for(const x of [5.75,11.41]){
      if(x<6){
        round(f,k*x,2.96,1.72,.86)
        sash(f,k*x,1.83,1.72,2.26)
      }else sash(f,k*x,2.17,1.72,2.94)
      sash(f,k*x,6.49,1.72,2.42)
      sash(f,k*x,10.12,1.67,1.49,3,3)
    }
  }
  for(const k of [-1,0,1]){
    sash(f,k*1.72,6.49,k?.82:1.57,2.42,k?2:3)
    sash(f,k*1.72,10.12,k?.82:1.57,1.49,k?2:3,3)
  }
  portico(f)
  cornice(f,w,8.69)
  gardenFront(f)
  hip(face(f,0,-.17),w-.36,6.31,11.77,1.82,slates)
  hip(face(f,0,-6.47),w-.36,6.16,11.77,1.69,slates)
  f.box(0,12.06,-.137,w+.09,.687,.325,ashlar)
  f.box(0,12.46,-.13,w+.16,.132,.45,trim)
  for(const k of sides)f.box(k*13.81,11.92,-6.32,.31,.38,12.55,trim)
}
function eastWing(){
  for(const [x,w,d,h] of [[2384.26,5.9,13.98,7.56],[2393.56,12.7,15.24,9.47]]){
    const f=site(0,-d*.65,x,-5479.39-d*.65,-.014)
    masonry(f,0,h/2-1, -d/2,w,h+2,d,ashlar,0,'ashlar')
    f.block(0,-d/2,w,d)
    const back=face(f,0,-d,pi)
    for(const k of sides){
      const u=w*k*.204
      round(f,u,2.54,1.75,.875)
      sash(f,u,1.68,1.74,1.72)
      sash(f,u,5.29,1.48,2.15)
      if(h>8)sash(f,u,8.11,1.39,1.34,3,3)
      // The north sills follow the higher level of the drive.
      sash(back,u,2.82,1.52,2.36)
      if(h>8)sash(back,u,5.46,1.52,2.01)
    }
    cornice(f,w,h-.23)
    hip(face(f,w/2,-d/2,pi/2),d,w,h,1.77,slates)
  }
  const k=run(2400.15,-5481,2406.5,-5480.9)
  masonry(k,0,.98,-7.18,k.w,5.71,14.36,stone)
  k.block(0,-7.18,k.w,14.36)
  hip(face(k,k.w/2,-7.18,pi/2),14.36,k.w,3.84,1.61,slates)
  sash(k,0,1.87,1.52,2.05)
  const end=face(k,k.w/2,-7.18,pi/2)
  door(end,0,1.14,2.48,oak)
  for(const x of [-4.6,4.6])sash(end,x,1.81,1.66,1.88)
  stack(k,0,5.48,-11.2,3,stone)
}

function stables(){
  // The coach arch is open on both sides (the listing describes it
  // after infilling). Lower carriage doors occupy the outer bays.
  const f=run(2439.4,-5498,2470,-5517.6)
  const d=13.33,h=6.18
  passage(f,d,h,1.86,3.04,1.36,stone)
  hip(f,f.w,d,h,2.28,slates)
  for(const g of [f,face(f,0,-d,pi)]){
    g.box(0,h-.15,0,f.w+.27,.22,.35,trim)
    for(const k of sides){
      for(const u of [5.13,10.26,15.39]){
        const x=k*u
        if(u>14&&g===f){
          for(const j of sides)g.box(x+j*.94,1.07,.04,1.87,3.7,.138,'#544839')
          for(const y of [.56,2.22])g.box(x,y,.145,3.79,.134,.072,iron)
          g.box(x,3.07,.094,4.35,.277,.367,oak)
        }else sash(g,x,1.8,1.24,1.69,2,3)
        sash(g,x,4.72,1.25,1.51,2,3)
        g.box(x,5.62,.122,.28,.318,.221,trim)
      }
    }
    g.box(0,4.49,.187,.53,.51,.27,trim)
  }
  const r=face(f,-12.51,-d,pi)
  masonry(r,0,2.18,1.78,10.85,7.57,3.56,stone)
  r.block(0,1.78,10.85,3.56)
  hip(face(r,0,3.56),10.85,6.42,5.96,1.96,slates)
  for(const k of sides)sash(face(r,0,3.56),k*2.5,4.27,1.32,1.63)
}

export function boundary(points,h){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i]
    const n=Math.ceil(Math.hypot(X-x,Z-z)/7)
    for(let j=0;j<n;j++){
      const x0=x+(X-x)*j/n,z0=z+(Z-z)*j/n
      const s=run(x0,z0,x0+(X-x)/n,z0+(Z-z)/n)
      masonry(s,0,h/2-.46,0,s.w+.035,h+.92,.44,stone)
      s.box(0,h,.014,s.w+.073,.15,.548,'#a6987e')
      s.obstacle(0,0,s.w,.46)
    }
  }
}
export function gate(a,b,bearing,gap,h){
  const g=site(0,0,a,b,bearing)
  for(const k of sides){
    const x=k*gap/2
    masonry(g,x,h/2-.28,0,.67,h+.56,.67,ashlar,0,'ashlar')
    g.box(x,h,0,.89,.184,.89,trim)
    g.ball(x,h+.32,0,.262,.294,.262,trim)
    g.obstacle(x,0,.77,.77)
    for(const y of [.22,h*.72])g.box(x,y,-gap/4,.068,.06,gap/2,iron)
    for(let i=0;i<12;i++){
      const z=-(i+.5)*gap/24
      g.box(x,h*.42,z,.033,h*.81,.033,iron)
      g.cyl(x,h*.85,z,.012,.061,.163,iron,5)
    }
    g.obstacle(x,-gap/4,.089,gap/2)
  }
}
function kitchenGarden(){
  // The octagonal garden pre-dates Soane. Keep the east doorway
  // and the swept openings on the south and west sides passable.
  const n=[[2201,-5478],[2200,-5485],[2220,-5496],[2278,-5504],[2299,-5497],[2300,-5488]]
  const e=[[2301,-5485],[2302,-5471],[2286,-5460],[2258,-5458]]
  const w=[[2254,-5458],[2229,-5455],[2212,-5460],[2201,-5472]]
  for(const p of [n,e,w])boundary(p,2.67)
  parcel([...n,...e,...w],lawn)
  gate(2201,-5475,pi/2,5.7,2.76)
  gate(2256,-5458,-.06,4.12,2.02)
  gate(2300.5,-5486.5,-1.47,3.21,2.55)
  path([[2200,-5475],[2251,-5481],[2301,-5486],[2318,-5492],[2356,-5500]],1.98)
  path([[2257,-5456],[2251,-5481],[2249,-5501]],1.6)
  for(const [x,z] of [[2226,-5471],[2278,-5477],[2223,-5486],[2276,-5492]]){
    for(let j=0;j<5;j++){
      const b=z+j*1.94
      path([[x-14,b+1.6],[x+14,b-1.6]],1.24,{colour:['#746a41','#75684c','#788948'][j%3],height:.36})
    }
  }
}
export function woodeatonManor(g){
  mainHouse()
  eastWing()
  stables()
  kitchenGarden()
  parcel([[2357,-5493],[2346,-5499],[2350,-5507],[2371,-5504],[2384,-5510],
    [2380,-5493]],gravel)
  parcel([[2401,-5501],[2434,-5511],[2444,-5498],[2404,-5482]],gravel)
  parcel([[2308,-5494],[2406,-5494],[2429,-5437],[2323,-5416],[2302,-5422]],lawn)
  path([[2374,-5498],[2394,-5499],[2409,-5502],[2428,-5507],[2434,-5494]],3.4)
  boundary([[2444,-5497],[2447,-5492],[2454,-5487]],2.55)
  // OS The Grove, the rookery by the walled garden and park clumps.
  for(let i=0;i<32;i++){
    const t=i/31,b=(i*17)%43
    tree(g,2304+t*119-b*.36,-5657+t*69+b,11+(i*7)%10,i,i%5===1)
  }
  for(let i=0;i<22;i++)tree(g,2198+i*5.5,-5446+Math.sin(i*.51)*10,10+i*9%8,i)
  for(const [a,b,h] of [[2188,-5476,12],[2207,-5458,16],[2229,-5424,11],[2256,-5431,13],
    [2309,-5456,15],[2313,-5487,13],[2318,-5495,12],[2322,-5478,10],
    [2395,-5441,19],[2409,-5457,13],[2422,-5454,17],[2427,-5446,15],[2434,-5436,14],
    [2452,-5536,14],[2461,-5550,15],[2505,-5625,12],[2542,-5624,13],[2560,-5626,11]])
    broadleaf(g,a,b,h,true)
}
