import {face,pi,sides,trim} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {loft,samples,sweep,revolve} from '../architecture/geometry/surfaces.js'
import {carving,carvedLeaf,flower} from '../architecture/ornament/relief.js'
import {inscription,gargoyle} from '../architecture/ornament/sculpture.js'
import {section} from '../architecture/profiles.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'

const pale=material('ashlar',trim),limestone=material('ashlar','#d3bd9c')

// The bottom bed is broad even where its projection dies against the
// string. At the two half-rounds the edge advances by a roll diameter.
// Distinguish the width and depth scales to keep a seat for the tablets.
export const bearing={colour:trim,strips:[
  [[4.211,.558,.084],[4.226,.638,.206],[4.265,.72,.345],[4.332,.773,.468],[4.37,.786,.526]],
  [[4.37,.797,.547]],
  [[4.376,.811,.575],[4.39,.818,.589],[4.403,.818,.59],[4.416,.81,.573],[4.419,.804,.562]],
  [[4.424,.804,.562],[4.424,.814,.586]],
  [[4.431,.827,.612],[4.449,.834,.628],[4.466,.831,.622],[4.478,.82,.604]],
  [[4.486,.82,.604]],
  [[4.519,.827,.633],[4.6,.866,.72],[4.688,.932,.856],[4.755,.989,.962]],
  [[4.761,1,.98],[4.768,1,.98],[4.768,.997,.974],[4.774,.997,.974],[4.774,1,.981],[4.85,1,1]]
]}

// HMC, Shock of the New, pxl_20220201_120046903_1: the apparent
// pendant is a date shield and a folded dedication over BOTH rolls.
// Same words in the 1894 opening account p.4. Relief and tilt estimated.
export function dedication(f){
  f.part('dedication',{kind:'carving',x:0,y:4.357,z:.485,width:1.42,height:.398,depth:.54})
  // v climbs the soffit towards the street. The letters have raised
  // strokes with their narrowest fillets a little under four millimetres.
  const tilt=([u,v,w])=>[u,4.303+.63*v-.777*w,.472+.777*v+.63*w]
  const g=carving(f,{transform:tilt,colour:pale})
  const fold=(x,y,z,w,text)=>{
    g.block(x,y,z-.184,w,.142,.19,.006)
    for(const k of sides)g.block(x,y+k*.065,z,w+.006,.011,.009,.003)
    const width=(w-.043)/text.length
    inscription(f,{text,height:.091,advance:.859,colour:limestone,
      transform:([u,v,d])=>tilt([x+u*width/(.091*.859),y+v-.044,z+.006+d*1.66])})
  }
  fold(0,.198,.024,.562,'TO TRUTH')
  for(const k of sides){
    fold(.409*k,-.123,.046,.568,k<0?'TO LIBERTY':'TO RELIGION')
    // The turn exposes the back of the ribbon between the two lines.
    const tail=(x,y,z,span,dx=0)=>sides.map(s=>tilt([k*(x+s*span),y+s*dx,z]))
    const turns=[tail(.282,.134,.018,.006,.063),tail(.294,.111,-.016,.007,.055),
      tail(.23,.057,-.032,.067,.021),tail(.139,-.058,-.034,.071,.018)]
    loft(f,pale,turns,{closed:false})
    for(const x of [.464,.568]){
      const bend=samples(16,t=>tail(x+.052*Math.cos(1.72*pi*t-.36),-.058+.205*t,
        -.012+.048*Math.sin(1.72*pi*t-.36),.027,.004))
      loft(f,pale,bend,{closed:false})
      for(const i of [0,1])sweep(f,pale,bend.map(row=>row[i]),[[-.004,0],[0,.004],[.004,0],[0,-.004]],
        {closed:true,mitre:false,caps:true})
    }
  }
  const shield=[[-.125,-.041],[-.066,-.06],[0,-.05],[.066,-.06],[.125,-.041],
    [.108,-.135],[.113,-.217],[.047,-.232],[0,-.263],[-.047,-.232],[-.113,-.217],[-.108,-.135]]
  g.slab(shield,-.177,.235,.008)
  inscription(f,{text:'1891',height:.09,colour:limestone,
    transform:([u,v,d])=>tilt([u*.581,v-.187,.058+d*1.68])})
}

// Observe the vacant niche between the two slit windows. The triangular
// shades under each canopy face and the crockets are readable in the
// March 2026 south oblique. The precise undercut is conjectural.
export function canopy(f){
  const rail=(y,d)=>[[-.399,y,0],[-.399,y,d-.17],[-.23,y,d],[.23,y,d],[.399,y,d-.17],[.399,y,0]]
  const bed=profile(-.217,-.256).projection(.109).ogee(.133,.135).fillet(.041)
    .projection(.023).drip(.017,.007).astragal(.026).fillet(.027).projection(-.282)
  course(f,pale,rail(13.3,.364),bed.points)
  for(const k of sides){
    revolve(f,pale,[[13.03,.079],[13.194,.079],[13.22,.055],[13.27,.054],[13.29,.061],
      [13.32,.047],[15.568,.047],[15.62,.072],[15.688,.078]],{x:k*.345,z:.046,steps:12,caps:true})
    for(const y of [13.24,14.91,15.57])f.box(.341*k,y,.051,.188,.061,.164,limestone)
  }
  const top=rail(15.873,.454)
  loft(f,limestone,[rail(15.782,.425),top],{caps:true,smooth:false})
  course(f,pale,top,profile(-.084,0).projection(.119).fillet(.03).weather(.031,.018)
    .fillet(.043).ovolo(.033,.024).fillet(.021).projection(-.113).points)
  for(let i=1;i<top.length;i++){
    const [x,y,z]=top[i-1],[u,,v]=top[i]
    const b=face(f,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),r=Math.hypot(x-u,z-v)/2
    const g=carving(b,{y,colour:pale})
    g.slab([[-r,-.329],[-r+.036,-.326],[-r*.52,-.179],[0,-.116],
      [r*.52,-.179],[r-.036,-.326],[r,-.329],[r,0],[0,.244],[-r,0]],-.074,.092,.006)
    flower(g.child(0,.024,.029,.138),5)
    carvedLeaf(g.child(-.009,.142,.012,.236),{veins:false})
    for(const k of sides)carvedLeaf(g.child(k*.68*r,-.053,.012,.15,k*.5),{veins:false})
  }
}

// HMC 1890s street view, Harris-47 and Hills & Saunders. The heads
// project diagonally from the corners. Their precise features and the
// leadwork behind the embattled parapet are deductions.
export function towerRoof(p){
  leadRoof(p,{support:[[-3.56,0],[3.56,0],[3.56,-8.71],[-3.56,-8.71]],y:17.126,
    deckThickness:.061,edges:Array(4).fill({depth:.32,gutter:.233}),rolls:{spacing:.717,across:0}})
  for(const k of sides)for(const j of sides){
    const x=k*3.433,z=-4.355+j*4.228
    gargoyle(face(p,x,z,Math.atan2(k,j)),{y:16.932,size:.574,length:1.608,colour:pale})
    if(k>0&&j<0)continue // newel
    p.box(x,18.81,z,.429,.196,.429,limestone)
    p.box(x,18.932,z,.497,.123,.497,pale)
    p.ball(x,19.009,z,.163,.126,.163,pale)
  }
}

// A continuous hollow below the coping links the bunches of foliage.
// The pierced shadow below the tips is formed by the returned leaves.
export function frieze(f,y,count,scale=1){
  const w=f.w-.24
  const ledge=profile(-.015,-.143).projection(.105).ovolo(.056,.029)
    .fillet(.013).scotia(.087,.188).fillet(.019).weather(.064,.037).projection(-.082)
  course(f,limestone,[[-f.w/2,y,0],[f.w/2,y,0]],ledge.points.map(([a,b])=>[a*scale,b*scale]))
  repeatRelief(f,Array.from({length:count},(_,j)=>({x:w*((j+.5)/count-.5),y,z:.071*scale})),g=>{
    const flower=carving(g,{size:.122*scale,colour:pale})
    flower.oval(0,0,.374,.9,.774,.597)
    for(let i=0;i<6;i++)carvedLeaf(flower.child(0,0,.689,1.1,i*pi/3),{veins:false})
  })
}

// Both end merlons stand over the corner, with a narrow, blind fillet
// round the stepped perimeter (Harris-47). Set out the intervening gaps
// first. A centred repeat leaves the spout below an open crenel.
export function parapet(f,count){
  const r=f.w/2,high=18.707,low=17.86,w=.862,pitch=(f.w-w)/(count-1)
  const rim=[[-r,high]]
  for(let i=0;i<count-1;i++){
    const x=-r+i*pitch
    rim.push([x+w,high],[x+w,low],[x+pitch,low],[x+pitch,high])
  }
  rim.push([r,high])
  const g=carving(f,{colour:limestone,range:1400})
  g.slab([[-r,17.1],...rim,[r,17.1]],-.322,.322)
  const pen=mouldings(f,1300)
  section(rim,[[0,-.322],[.056,-.354],[.09,-.155],[.064,.052],[-.081,.052],[-.104,.025],[-.104,0]],
    (...pts)=>pen(pale,...pts))
}

// Mansfield Road second oblique. At each course two semicircular stones
// take the moulding round the barrel. Leave a 9 mm clearance at the
// back of the projecting lip, even where the upper pipe moves sideways.
function collar(f,x,y,z,r){
  const ring=r+.009
  const path=[[x-ring,y,.001],...samples(17,t=>[x-ring*Math.cos(pi*t),y,z+ring*Math.sin(pi*t)]),
    [x+ring,y,.001]]
  course(f,limestone,path,[[0,-.072],[.023,-.048],[.023,-.042],[.031,-.042],[.031,-.034],
    [.027,-.03],[.027,-.024],[.043,-.024],[.047,-.02],[.047,.011],[.038,.024],[0,.036]])
}

// The scroll ears bear on the face behind the socket. The northern
// pipe next to the tower has a plain top and an offset beside the study.
// Its purpose, the concealed outlets and the socket spacing are inferred.
export function rainwater(f,x,y,plain=false){
  const iron=material('iron','#333438')
  const z=.182,r=plain?.052:.056,u=plain?x+.121:x
  const sections=plain?[[x,y,6.933],[u,6.709,1.311]]:[[x,y,1.311]]
  const path=sections.flatMap(([v,a,b])=>[[v,a,z],[v,b,z]])
  downpipe(f,{path:[...path,[u,1.144,z+.21],[u,.214,z+.21],[u,.14,z+.298]],colour:iron,
    head:!plain,radius:r})
  for(const h of [4.16,4.97,7.79,8.26])if(h<y)collar(f,h>7?x:u,h,z,r)
  if(plain)f.cyl(x,y,z,r+.008,r+.008,.023,iron,20)
  else f.box(x,y+.274,.043,.183,.089,.134,iron)
  const sockets=sections.flatMap(([x,a,b])=>{
    const n=Math.ceil((a-b)/1.6)
    return Array.from({length:n},(_,i)=>({x,y:a-(i+.5)*(a-b)/n}))
  })
  repeatRelief(f,sockets,g=>{
    const ears=carving(g,{z:.018,colour:iron})
    for(const k of sides){
      for(const sign of sides){
        ears.tube(samples(14,t=>{
          const a=pi*(1-t*1.537),r=.042-.025*t
          return [k*(.129+r*Math.cos(a)),sign*(.038+r*Math.sin(a)),.002]
        }),.008,{caps:true})
      }
      ears.oval(.133*k,0,.007,.014,.014,.009,8)
      ears.block(.117*k,0,-.02,.081,.028,.03,.004)
    }
  })
}
