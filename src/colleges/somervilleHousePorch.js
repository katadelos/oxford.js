import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {revolve,sweep} from '../architecture/geometry/surfaces.js'
import {arcSteps} from '../architecture/geometry/curves.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {stoneTrace} from '../architecture/stoneTrace.js'

const ash=material('weatheredAshlar','#c2b292'),pale=material('ashlar','#dfcfae')
const bath=reliefColour(pale),lead=reliefColour('#766f67','lead')
const ivory=reliefColour('#e1cfad','paint')
const rail=(x,y,z)=>[[-x,y,0],[-x,y,z],[x,y,z],[x,y,0]]

// The Graphic, 1880 (Somerville Library image-170), lower left. Crossed
// bars in the eyes. The later drive photograph on plate 3 shows only a
// horizontal division in the right one. Keep the earlier slender cross,
// with an iron saddle behind the meeting bar. Sections and depth chosen.
function roundel(f,x){
  const y=5.91,r=.404
  f.opening({id:x<0?'west-eye':'east-eye',kind:'fixed',x,y,width:2*r,height:2*r,lights:2,rows:2},()=>{
    const trace=stoneTrace(mouldings(f,640))
    const n=8*Math.ceil(arcSteps(r,pi/4,.00045))
    const circle=d=>Array.from({length:n},(_,i)=>[x+d*Math.cos(2*pi*i/n),y+d*Math.sin(2*pi*i/n)])
    const edge=circle(r)
    // Clip each of the four corners to the tangent points, leaving
    // a circular throat all the way through the square construction cut.
    for(let i=0;i<n;i+=n/4)trace.plane(reliefColour(ash),0,[
      [x+(i<n/4||i>=3*n/4?r:-r),y+(i<n/2?r:-r)],
      ...edge.slice(i,i+n/4),edge[(i+n/4)%n]])
    const ring=(c,section)=>{
      for(let j=1;j<section.length;j++){
        const [a,z]=section[j-1],[b,w]=section[j]
        trace.bevel(c,circle(a),z,circle(b),w)
      }
    }
    ring(bath,[[r,0],[r,.044],[.4,.048],[.39,.048],[.384,.059],[.376,.065],
      [.365,.065],[.365,.056],[.361,.056],[.361,.061],[.35,.042],[.345,.034],
      [.337,.03],[.321,.03],[.319,.041],[.312,.05],[.304,.054],[.296,.054],
      [.291,.049],[.291,.029],[.28,.018],[.28,-.116]])
    ring(ivory,[[.281,-.116],[.281,-.081],[.278,-.078],[.274,-.078],[.27,-.075],
      [.26,-.075],[.258,-.078],[.258,-.094],[.249,-.105]])
    trace.plane(reliefColour('#3b4849'),-.106,circle(.258))
    const bar=[[-.013,-.106],[-.006,-.096],[-.006,-.089],[-.004,-.087],[.004,-.087],
      [.006,-.089],[.006,-.096],[.013,-.106]]
    const glazing=path=>sweep(f,ivory,path,bar,{closed:true,up:[0,0,1]})
    glazing([[x-.258,y,0],[x+.258,y,0]])
    for(const k of sides)glazing([[x,y+k*.005,0],[x,y+k*.258,0]])
    f.box(x,y,-.078,.518,.009,.011,material('iron','#746451'))
  })
}

// From square bed to square bed. Flat at the neck, 4 mm sunk quirk
// above the lower roll. Carry the same levels back to the wall responds.
function supports(f,x){
  const z=1.65
  const column=face(f,x,z),respond=face(f,x,0)
  const square=(y,half)=>[[-half,y,-half],[-half,y,half],[half,y,half],[half,y,-half]]
  const bed=[[-.01,-.02],[.013,-.02],[.017,-.016],[.017,-.008],[.009,0],[-.01,0]]
  for(const [s,d] of [[column,.59],[respond,.46]]){
    s.box(0,.322,d===.59?0:d/4,.59,.224,d,pale)
    s.box(0,3.154,d===.59?0:d/4,.564,.116,d,pale)
  }
  for(const [y,r] of [[.434,.295],[3.212,.282]]){
    sweep(column,bath,square(y,r),bed,{loop:true,closed:true})
    course(respond,bath,rail(r,y,.344),bed)
  }
  const foot=profile(.272,.434,.0005).fillet(.018).torus(.016,.037)
    .projection(-.043).fillet(.009).scotia(.014,.025).fillet(.006)
    .projection(-.004).fillet(.004).projection(.004).torus(.012,.031)
    .projection(-.018).fillet(.009).weather(.016,.022)
  const cap=profile(.156,2.854,.0005).line(.009,.017).projection(.016)
    .fillet(.012).astragal(.009).fillet(.006).projection(-.014)
    .fillet(.046).line(.018,.014).projection(.005).fillet(.008)
    .ovolo(.051,.09).projection(.006).fillet(.031)
  const shaft=[...foot.points,[.191,.88],[.185,1.66],[.173,2.24],...cap.points]
  revolve(column,bath,shaft.map(([r,y])=>[y,r]),{tolerance:.00055,faceted:true})
  respond.box(0,1.73,.103,.405,2.68,.206,pale)
  for(const p of [foot,cap])course(respond,bath,rail(.202,0,.206),
    [[-.01,p.points[0][1]],...p.points.map(([r,y])=>[r-.154,y]),[-.01,p.points.at(-1)[1]]])
  f.obstacle(x,z,.591,.591)
}

function lintel(f){
  // The beam bears on all four abaci. Line only the opening between
  // them, leaving a shadow at the joint above the archivolt.
  const beam=rail(1.45,3.212,1.65)
  course(f,bath,beam,[[-.273,0],[.273,0],[.273,.074],[.281,.081],[.281,.127],
    [.292,.127],[.306,.136],[.309,.145],[.312,.156],[.315,.156],[.315,.169],[-.273,.169]])
  course(f,reliefColour(ash),beam,[[-.273,.169],[.277,.169],[.277,.334],[-.273,.334]])
  const cornice=profile(-.273,.334,.0005).projection(.568).fillet(.009).ovolo(.039,.043)
    .fillet(.009).projection(.042).cavetto(.044,.037).fillet(.012)
    .projection(.079).drip(.022,.009).projection(.025).fillet(.071)
    .projection(-.009).fillet(.004).projection(.02).cymaRecta(.059,.043)
    .fillet(.011).projection(.018).fillet(.02)
  course(f,bath,beam,cornice.points)
  const top=3.212+cornice.points.at(-1)[1]
  const lining=material('paint','#cfc2a6')
  f.box(0,(3.34+top)/2,.691,2.356,top-3.34,1.382,lining)
  for(let i=-6;i<=6;i++)f.box(i*.18,3.318,.687,.178,.045,1.374,lining)
  course(f,ivory,rail(1.177,3.295,1.377),
    [[0,-.053],[-.011,-.053],[-.017,-.048],[-.022,-.03],[-.037,-.018],[-.054,-.015],[-.054,.002],[0,.002]])
  // Dress the sheet down over each outside edge and up under the
  // house string. Three narrow rolls die into that upstand.
  f.box(0,top+.008,1.119,4.19,.016,2.238,material('lead','#7c7971'))
  course(f,lead,rail(2.095,top,2.238),[[-.004,-.027],[.006,-.027],[.008,-.023],
    [.008,-.015],[.004,-.012],[.004,.014],[0,.016],[-.004,.016]])
  course(f,lead,[[-2.095,top,0],[2.095,top,0]],[[0,0],[.065,.016],[.014,.031],[.014,.159],[0,.166]])
  for(const x of [-1.045,0,1.045])sweep(f,lead,[[x,top,.012],[x,top,2.226]],
    [[-.026,.016],[-.016,.02],[-.016,.044],[-.011,.052],[0,.055],[.011,.052],
      [.016,.044],[.016,.02],[.026,.016]],{closed:true,caps:true})
}

// The flat porch on plate 3 is in deep shade. The 1880 engraving
// suggests one narrow leaf below the fan. The section of the order,
// raised panels and brass furniture are choices from local practice.
export function porch(f){
  f.part('portico',{kind:'porch',x:0,y:1.9,width:4.2,height:3.8,projection:2.25})
  f.door({id:'house-door',width:1.2,height:2.36,sill:.21,paint:'#61402c',fanlight:'round',fanHeight:.61})
  const spring=.21+2.36*(1+.093/2.4)
  const n=2*arcSteps(.8,pi/2,.00045)
  const fan=Array.from({length:n+1},(_,i)=>[-.663*Math.cos(pi*i/n),spring+.519*Math.sin(pi*i/n),0])
  sweep(f,ivory,[[-.663,.21,0],...fan,[.663,.21,0]],
    [[-.077,-.009],[-.077,.035],[-.071,.041],[-.062,.041],[-.058,.038],[-.058,.034],
      [-.054,.034],[-.054,.04],[-.043,.04],[-.035,.031],[-.024,.028],[-.017,.023],[0,.023],[0,-.009]],
    {closed:true,caps:true,up:[0,0,1]})
  f.box(0,-.073,1.08,3.91,.409,2.16,ash)
  for(let i=-1;i<=1;i++)f.box(i*1.303,.17,1.08,1.299,.08,2.16,pale)
  f.box(0,-.197,2.329,3.99,.54,.338,ash)
  for(const [r,z,y] of [[1.955,2.16,.21],[1.995,2.498,.073]]){
    course(f,bath,rail(r,y,z),[[-.003,-.074],[.014,-.074],[.023,-.065],[.027,-.052],
      [.027,-.016],[.024,-.007],[.016,0],[-.003,0]])
  }
  for(const k of sides){
    supports(f,k*1.45)
    roundel(f,k*1.531)
  }
  lintel(f)
}
