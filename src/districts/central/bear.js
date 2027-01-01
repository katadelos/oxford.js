// 6 Alfred Street, 1901. Taunt, POX0101962 (CC72/02272): read the
// return from the lantern. Blank wall under the guarded light,
// narrow door, window, door, window. The hopper marks the first valley.
// NHLE 1047357: timber frame, stucco, Welsh slate. The surveyed ends
// and depth meet the motor works. Retain the EA profile estimate
// of about 7–8 m at the ridge, well below the adjoining range.
// The reverse view (Taunt POX0104487, March 1901) is end-on and
// obstructed. Rear finish, pipes and the concealed falls inferred.
import {run,face,pi,sides,stack,slate,brick} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {placed,retain} from '../../core/placement.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {solidLoft} from '../../architecture/geometry/solids.js'
import {gableFace} from '../../architecture/gable.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {verge,ridgeCap} from '../../architecture/roofs/cover.js'
import {gutter} from '../../architecture/roofs/rainwater.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft,revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {front,depth,rise,sill,entry,landing,going,drops} from '../../survey/bear.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {bearRooms} from './bearRooms.js'
import {bearBar,bearSeating} from './bearBar.js'
import {bearFront,bearSide,bearFoot} from './bearFront.js'

const lime=material('render','#e7ddc9'),lining=material('render','#e0c699')
const eaves=5.08,high=6.94,half=2.23,centre=-5.72,valley=centre+half
const top=7.27,rear=5.57
const iron=material('iron','#373636'),lead=material('lead','#747473')
const trim=material('wood','#76624c'),cover=material('slate',slate)

// A socket belongs to the lower length of cast pipe. The ears pin
// the collar to two short dogs, clear of the wet plaster behind it.
function socket(f,x,y,z){
  revolve(f,reliefColour(iron),[[-.069,.043],[-.056,.052],[-.049,.052],[-.045,.049],
    [-.012,.049],[-.008,.055],[.001,.055],[.002,.043]].map(([h,r])=>[y+h,r]),
    {x,z,steps:16,creases:[1,2,3,4,5,6],range:185})
  for(const k of sides){
    const a=x+k*.077
    f.box(a,y-.029,z/2,.019,.026,z,iron)
    f.box(x+k*.062,y-.029,z,.059,.027,.012,iron)
    f.cyl(a,y-.029,z+.01,.011,.011,.013,iron,6,0,pi/2)
  }
}

function fall(f,height,offset=0){
  const p=retain(f,'bear-rainwater'),z=.116
  const tube=samples(16,t=>[.042*Math.cos(t*2*pi),.042*Math.sin(t*2*pi)],true)
  const draw=(points,up)=>sweep(p,reliefColour(iron),points,tube,{up,closed:true,smooth:true,range:185})
  if(offset){
    // Clear the rear pair of windows by taking the pipe towards the
    // gable before descending. Both bends land above the window head.
    draw([[0,height,z],[0,height-.081,z],[.04,height-.132,z],
      [offset-.052,height-.268,z],[offset,height-.314,z]], [0,0,1])
    socket(p,0,height-.015,z)
    height-=.314
  }
  draw([[offset,height,z],[offset,.244,z],[offset,.204,z+.012],[offset,.165,z+.046],
    [offset,.142,z+.084],[offset,.139,z+.16]],[1,0,0])
  const n=Math.ceil((height-.32)/1.64)
  for(let i=0;i<=n;i++)socket(p,offset,.32+(height-.32)*i/n,z)
  p.cyl(offset,.139,z+.155,.048,.048,.014,iron,16,0,pi/2)
  p.cyl(offset,.139,z+.163,.04,.04,.005,'#1c1b1a',16,0,pi/2)
}

function hopper(f,offset){
  const y=eaves-.268
  const ring=(h,a,b)=>[[-a,y+h,.141+b],[a,y+h,.141+b],[a,y+h,.141-b],[-a,y+h,.141-b]]
  loft(f,reliefColour(iron),[ring(0,.048,.055),ring(.045,.057,.068),ring(.142,.162,.12),
    ring(.15,.166,.124),ring(.218,.166,.124),ring(.237,.181,.134),ring(.251,.181,.134),
    ring(.252,.166,.12),ring(.16,.149,.109),ring(.051,.049,.051)],{smooth:false,range:185})
  course(f,reliefColour(iron),[[-.166,y+.151,.027],[-.166,y+.151,.264],[.166,y+.151,.264],
    [.166,y+.151,.027]],profile(-.009,0,.0005).projection(.015).astragal(.006).fillet(.006).points)
  for(const k of sides){
    f.box(k*.17,y+.191,.019,.077,.055,.041,iron)
    f.cyl(k*.193,y+.191,.045,.013,.013,.014,iron,6,0,pi/2)
  }
  // Lead chute through the valley end, lapped inside the receiver.
  sweep(f,reliefColour(lead),[[0,eaves+.084,-.074],[0,eaves+.076,.087],
    [0,eaves+.061,.128],[0,eaves+.028,.151],[0,eaves-.052,.155]],
    [[-.115,-.044],[-.115,0],[.115,0],[.115,-.044]],{up:[0,-1,0],range:185})
  fall(f,y,offset)
}

function weathering(f,a,back){
  const y=high-.031
  gutter(f,{path:[[-a,y,.023],[a,y-.014,.023]]})
  course(f,reliefColour(trim),[[-a,y-.114,0],[a,y-.114,0]],
    profile(-.029,0,.0005).projection(.046).astragal(.004).ogee(.018,.021).fillet(.09).points)
  for(let i=0;i<=12;i++){
    const x=(a-.103)*(i/6-1),v=y-.014*i/12
    sweep(f,reliefColour(iron),[[x,v-.118,.012],[x,v-.11,.071],
      ...samples(10,t=>[x,v-.094*Math.sin((.42+.58*t)*pi),.117-.094*Math.cos((.42+.58*t)*pi)])],
      [[-.013,0],[.013,0],[.013,.006],[-.013,.006]],{up:[0,1,0],closed:true,caps:true,range:185})
  }
  for(const k of sides){
    const x=k*a,v=y-.007-k*.007
    const end=samples(16,t=>[.116-.092*Math.cos(pi*t),v-.092*Math.sin(pi*t)])
    loft(f,reliefColour(iron),sides.map(j=>end.map(([z,h])=>[x+.004*j,h,z])),
      {caps:true,smooth:false,range:185})
    for(const j of sides)f.cyl(x+k*.005,v-.021,.116+j*.071,.005,.005,.005,iron,8,pi/2)
  }
  const leg=face(f,3.79,0)
  leg.cyl(0,y-.094,.116,.078,.045,.073,iron,16)
  fall(leg,y-.115)
  hopper(face(f,-f.w/2,valley,-pi/2),0)
  hopper(face(f,-f.w/2,centre-half,-pi/2),.622)
  // The rear wall is at the high end of the fall. A folded edge
  // returns over the timber fascia, with a double welt at each lap.
  course(back,reliefColour(trim),[[-a,rear-.136,0],[a,rear-.136,0]],
    profile(-.033,0,.0005).projection(.079).astragal(.006).fillet(.099)
      .projection(.043).fillet(.083).points)
  course(back,reliefColour(lead),[[-a,rear,0],[a,rear,0]],[[.098,.012],[.108,.013],
    [.108,.052],[.127,.08],[.127,.123],[-.116,.049],[-.116,.039],[.098,.099]])
  for(let i=1;i<8;i++){
    const x=a*(i/4-1)
    back.beam(x,rear+.125,.127,x,rear+.051,-.116,.011,lead)
    back.beam(x,rear+.125,.127,x,rear+.069,.127,.011,lead)
  }
}

// Behind the high Alfred Street wall the first roof drops into a gutter
// below the little transverse gable. Keep the light cut through its rake.
function roofs(f,model,back){
  const w=f.w,a=w/2+.055
  const section=[[.09,high+.07],[-1.54,high+.22],[valley,eaves+.08],
    [centre,top+.08],[centre-half,eaves+.08],[-depth-.11,rear+.11]]
  const faces=section.slice(1).map(([z,y],i)=>{
    const [u,h]=section[i]
    return [[-a,h,u],[a,h,u],[a,y,z],[-a,y,z]]
  })
  const shafts=[[-3.42,7.31,-1.64,2],[1.79,6.95,centre,3]]
  const openings=shafts.map(([x,,z,n])=>({plan:roofFootprint({x,z,width:n*.388+.17,depth:.736}),
    apron:.112,upstand:.16}))
  roofPlanes(f,{faces,thickness:.128,colour:slate,openings,
    seams:j=>j.kind!=='ridge'||Math.abs(j.a[2]-centre)>.01})
  for(const [x,y,z,n] of shafts)stack(f,x,y,z,n,brick)
  const [x,,,flues]=shafts[1],breast=(flues*.388+.17)/2
  for(const [left,right] of [[-a,x-breast],[x+breast,a]])
    ridgeCap(f,(left+right)/2,top+.08,centre,right-left,(top-eaves)/half,cover)
  for(const k of sides){
    const side=face(f,k*f.w/2,centre,k*pi/2)
    gableFace(side,{width:2*half,base:eaves,eaves,rise:top-eaves,wall:lime,thickness:.18})
    if(k<0){
      const g=model.elevation('blue-boar-gable',side,{width:2*half,base:eaves,top})
      g.opening({id:'loft',kind:'sash',x:0,y:5.94,width:.97,height:1.11,lights:2,rows:3})
      // Only the street side is exposed. Keep the verge lapping out
      // past the barge but stop short of the two open spouts.
      const rake=(z,y,level,outlet)=>{
        const run=Math.abs(outlet-z)
        const span=run-.237,rise=(y-level)*span/run
        verge(f,-w/2,y-rise,z,span,rise,Math.sign(outlet-z),k,cover)
      }
      for(const dir of sides)rake(centre,top-.026,eaves-.026,centre+dir*half)
      rake(-1.54,high+.116,eaves-.024,valley)
      rake(-depth-.11,rear+.03,eaves,centre-half)
      // The near-flat front rake beside the twin pots has a lead
      // weathering, standing proud of the render on the end wall.
      const rakeEnd=[[4.18,high+.216,.037],[5.805,high+.071,.037]]
      course(side,reliefColour(trim),rakeEnd,[[-.055,-.158],[.018,-.158],[.018,-.147],
        [.026,-.14],[.026,-.071],[-.055,-.071]])
      course(side,reliefColour(lead),rakeEnd,[[-.094,-.008],[.034,-.008],
        [.034,-.093],[.043,-.093],[.043,.006],[-.094,.006]])
    }
    // The taller end is flat for the width of the double flue.
    const x=k*(f.w/2-.09)
    const cheek=(id,path)=>masonryAssembly(f).add(id,f,solidLoft(sides.map(i=>
      path.map(([z,y])=>[x+.09*i,y,z]))),lime).finish()
    cheek('alfred-rake',[[-.16,eaves],[-.16,high],[-1.54,high+.14],[valley,eaves]])
    cheek('rear-rake',[[centre-half,eaves],[-depth+.16,rear-.058],[-depth+.16,eaves]])
    f.box(x,high+.027,-.775,.179,.086,1.55,lime)
  }
  weathering(f,a,back)
}

export function bear(){
  const streetLine=run(...front[0],...front[1]),w=streetLine.w
  const f=placed(streetLine,0,0,0,rise-sill)
  f.w=w
  const model=building(f,{id:'blue-boar/bear',width:w,depth,wall:lime,base:-.68,eaves:high,period:1901,
    source:'Taunt POX0101962 (CC72/02272), Hall’s signs and both fronts. NHLE 1047357. CAMRA National Inventory OXF/C-5, room sequence and old fittings.',
    inferred:'Opening sizes, hidden roof slopes, joinery colours and the arrangement, lighting and furnishing of the three rooms.'})
  f.footprint(0,-depth/2,w,depth)
  const street=model.elevation('alfred',f,{skin:true})
  const end=model.elevation('blue-boar',face(f,-w/2,-depth/2,-pi/2),{width:depth-.32,top:eaves,skin:true})
  bearFront(street)
  bearSide(end)
  for(const wall of [street,end]){
    lineWall(wall,{base:-.68,top:sill+2.4,depth:.14,width:wall===street?w-.32:depth-.6,material:lining})
    wallPiers(wall,.3)
  }
  const back=model.elevation('rear',face(f,0,-depth,pi),{top:rear})
  f.box(0,(rear-.68)/2,-depth+.08,w,rear+.68,.16,lime)
  bearFoot(back,'rear')
  f.box(0,1.21,-depth+.23,w-.6,2.82,.14,lining)
  f.obstacle(0,-depth+.15,w,.3)
  f.box(w/2-.15,2.2,-depth/2,.30,5.76,depth-.32,lime)
  f.obstacle(w/2-.15,-depth/2,.3,depth-.32)
  f.box(0,3.78,-depth/2,w-.32,2.56,depth-.32,lining)
  roofs(f,model,back)
  const pub=placed(f,0,0,0,sill)
  model.part('servery',{x:.44,y:sill+.5085,z:-3,width:3.96,height:1.017,depth:.69})
  bearRooms(pub,w)
  bearBar(pub)
  bearSeating(pub)
  const stone=material('ashlar','#c6b698')
  pub.box(entry,-.265,.02,1.78,.53,.64,stone)
  for(const [i,drop] of drops.entries()){
    const nose=landing+(i+1)*going
    pub.box(entry,-drop-.189,nose-going/2,1.78,.378,going,stone)
    pub.box(entry,-drop-.024,nose,1.78,.046,.023,stone)
  }
  // Taunt shows the flags turning the corner in front of the lantern.
  // Take the short ends to the wall, staggering the transverse joints.
  pavedApron(f,-w/2-1.18,0,w+1.18,1.48,11,2,.094,.079)
  pavedApron(end,-depth/2,0,depth,1.18,12,2,.094,.079)
}
