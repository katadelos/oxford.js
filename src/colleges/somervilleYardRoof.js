import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {ridgeCap} from '../architecture/roofs/cover.js'

const paint=material('paint','#8c8064'),dark=material('wood','#604e38')
const iron=material('iron','#453f37'),lead=material('lead','#736f68')
const slate=material('cutSlate','#595964')
const plate=stockSection('somerville-hood-plate',[
  [-.5,-.5],[.171,-.5],[.171,-.41],[.328,-.308],[.469,-.308],
  [.5,-.259],[.5,.5],[-.5,.5]
])(paint)
const apron=stockSection('somerville-eaves-slate',[
  [-.5,.125],[.44,-.5],[.5,-.41],[.5,.034],[-.5,.5]
])(slate)

// Somerville Section album, June 1918, Entrance (1918-06-1). Two
// narrow projecting gables, with a deep dark triangle just under the
// slates. Open timber trusses and plain bargeboards are a reading of
// that shadow. The section, lap, fixing and flashing are inferred.
export function yardHood(f,x,top){
  const frame=face(f,x,0),p=retain(frame,'yard-hood',380)
  const out=.87,half=.858,seat=top+.189,rise=.521,fall=rise/half
  const span=Math.hypot(rise,half),angle=Math.atan(fall)
  f.part('hood-'+x,{kind:'canopy',x,y:seat+rise/2,z:out/2,width:half*2,height:rise,depth:out})
  const rake=[[-half,seat,0],[0,seat+rise,0],[half,seat,0]]
  // A swept section goes over the ridge in one piece. Positive d
  // measures down the pitch normal, h measures out from the brick.
  function over(colour,section){
    sweep(frame,colour,rake,section,{up:[0,0,1],closed:true,caps:true})
  }
  over(dark,[[-.019,0],[-.019,out],[0,out],[0,0]])
  for(const z of [.034,.408,.751])over(paint,[[0,z],[0,z+.061],[.088,z+.061],[.088,z]])
  over(paint,[[-.022,out-.045],[-.022,out],[.085,out],[.091,out-.005],[.091,out-.009],
    [.096,out-.009],[.102,out],[.119,out],[.136,out-.012],[.136,out-.045]])
  // The chase follows both slopes. Fold the bottom edge of the lead
  // back under the apron by 6 mm and tuck it over the cut slates.
  over(lead,[[-.133,-.008],[-.133,.009],[-.054,.009],[-.051,.126],[-.039,.126],
    [-.039,.12],[-.045,.12],[-.048,.003],[-.126,.003],[-.126,-.008]])
  p.box(0,seat-.106,.772,1.56,.089,.084,plate)
  for(const k of sides){
    const u=k*.666
    p.box(u,seat-.408,.052,.114,.774,.098,paint)
    p.box(u,seat-.105,.43,.099,.1,.86,plate)
    p.beam(u,seat-.69,.097,u,seat-.145,.675,.076,dark)
    for(const [y,z] of [[-.663,.115],[-.162,.644],[-.107,.766]]){
      p.cyl(u,seat+y,z,.012,.012,.122,iron,8,pi/2)
    }
    // Half bond. The last row stops under the ridge and the lowest
    // tails discharge past both the verge and the foot of the brace.
    for(let row=0;row<6;row++){
      const run=(row+.5)*span/6-.018,y=seat+rise-run*Math.sin(angle)
      const centre=k*run*Math.cos(angle)
      for(let i=0;i<4+row%2;i++){
        const a=Math.max(0,(i-row%2*.5)*.23),b=Math.min(.92,(i+1-row%2*.5)*.23)
        p.box(centre,y+.033,(a+b)/2,b-a-.003,.024,span/6+.036,apron,k*pi/2,0,angle)
      }
    }
  }
  ridgeCap(frame,0,seat+rise+.039,.465,.93,fall,material('slate',slate.tint))
}

// Air enters at the feet of the boarding. A rail closes the last
// slot against the head. The dark backing is inside the roof.
const blade=stockSection('somerville-air-slat',[
  [-.5,.35],[.423,-.5],[.5,-.46],[.5,-.33],[-.5,.5]
])(paint)
export function loftVent(f,eaves){
  const y=eaves+.47
  f.opening({id:'loft',kind:'fixed',x:0,y,width:.6,height:.68,blind:true,lights:1},()=>{
    const p=retain(f,'roof-vent',380)
    p.box(0,y,-.155,.60,.68,.01,iron)
    for(const k of sides){
      p.box(k*.277,y,-.064,.046,.68,.144,dark)
      p.box(0,y+k*.317,-.064,.508,.046,.144,dark)
    }
    for(let i=-3;i<=3;i++)p.box(0,y+.084*i,-.064,.508,.105,.113,blade)
    p.box(0,y-.36,.004,.71,.042,.192,plate)
  })
}
