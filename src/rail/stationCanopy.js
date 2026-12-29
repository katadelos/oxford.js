import {face,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {samples,sweep,revolve} from '../architecture/geometry/surfaces.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {placed,retain} from '../core/placement.js'

const iron=material('iron','#403b35'),lead=reliefColour('#736e67','lead'),highlight='#8d7657'
const circle=r=>samples(8,t=>[r*Math.cos(2*pi*t),r*Math.sin(2*pi*t)],true)

// All eaves face positive z. Set the channel under the very last
// slate, with a separate lip on each side and straps over the fascia.
export function rainTray(frame,w,y,z){
  const f=retain(frame,'fascia')
  gutter(frame,{path:[[-w/2,y,z],[w/2,y,z]],colour:lead})
  f.box(0,y-.062,z-.028,w,.126,.064,iron)
  const n=Math.ceil(w/1.77)
  for(let i=0;i<=n;i++){
    const x=(w-.046)*(i/n-.5)
    f.box(x,y-.091,z+.06,.037,.026,.208,iron)
    f.box(x,y-.055,z+.173,.037,.094,.024,iron)
  }
  for(const k of sides)f.box(k*(w/2-.013),y-.037,z+.092,.021,.085,.183,iron)
}

function grating(f,x,y,z){
  f.box(x,y+.009,z,.237,.023,.19,iron)
  f.box(x,y+.022,z,.208,.007,.161,'#221f1b')
  for(let i=-3;i<=3;i++)f.box(x+i*.028,y+.03,z,.01,.013,.168,'#686052')
}

export function eavesDrain(frame,w,y,base,outlets,z=.122){
  rainTray(frame,w,y,z)
  const f=retain(frame,'drain')
  for(const x of outlets){
    const d=.154
    downpipe(frame,{path:[[x,y-.37,z+.086],[x,y-.471,z+.086],[x,y-.65,d],
      [x,base+.25,d],[x,base+.108,d+.134]],radius:.047,colour:iron})
    f.cyl(x,base+.317,d,.061,.054,.106,iron,12)
    f.cyl(x,base+.363,d,.065,.065,.019,iron,12)
    f.cyl(x,base+1.51,d,.059,.056,.064,iron,12)
    grating(f,x,base,d+.134)
  }
}

// Run the eaves outlet back alongside a bearer to its supporting post.
export function drainArm(f,x,y,z,post,drop){
  sweep(f,lead,[[x,y-.052,z],[x,y-.145,z],[x,y-drop,post],[x,y-drop-.12,post]],
    circle(.047),{up:[1,0,0],closed:true,smooth:true,range:185})
  f.cyl(x,y-.094,z,.075,.053,.105,iron,10)
}

// Oxford General POX0202612. Model the outlet carried in the shadow
// of each transverse girder. A separate pipe alongside the post isn't
// visible in the plate. Assume the iron standards drained internally.
export function roofDrain(g,w,outer,inner,columns,free){
  rainTray(g,w,5.072,outer-.021)
  if(free)rainTray(face(g,0,-inner,pi),w,5.183,-.036)
  const f=retain(g,'roof-drain')
  for(const {x} of columns){
    drainArm(f,x,5.072,outer+.067,0,.218)
    f.cyl(x,1.248,0,.123,.122,.089,iron,12)
    f.box(x,1.248,.119,.086,.116,.026,iron)
    for(const k of sides)f.cyl(x,1.248+k*.038,.139,.009,.009,.019,highlight,6,0,pi/2)
    for(const k of sides)for(const j of sides)f.cyl(x+k*.134,1.087,j*.134,.016,.016,.023,iron,6)
  }
  // Cover the joint between the glazed roof and the outer apron.
  sweep(g,lead,[[-w/2,5.18,0],[w/2,5.18,0]],
    [[-.28,.173],[-.23,.105],[-.21,.035],[-.08,.031],[-.053,.173],[.12,.17]],
    {range:380})
}

// Cast capitals built up to the actual soffit of the Blenheim shelter.
// POX0105144 records the depth of the street verandah. The pierced
// knee, post flutes and valley outlet are a station-specific inference.
export function canopyStandard(frame,x,z,h,paint){
  const g=placed(frame,x,z,0,0),f=retain(g,'canopy-standard')
  g.obstacle(0,0,.32,.32)
  revolve(g,reliefColour(paint,'iron'),[[0,.158],[.082,.158],[.107,.142],[.616,.124],
    [.641,.139],[.687,.138],[.714,.099],[.755,.092],[.78,.077],[h-.46,.064],
    [h-.436,.099],[h-.387,.102],[h-.362,.082],[h-.241,.096],[h-.152,.133],
    [h-.128,.168],[h-.063,.178]],{steps:16,range:380,creases:[1,3,4,5,8,9,11,14]})
  f.box(0,h-.04,0,.379,.091,.374,paint)
  for(const k of sides){
    const path=samples(12,t=>[k*(.052+1.226*(1-Math.cos(t*pi/2))),h-.839+.799*Math.sin(t*pi/2),0])
    ironBar(g,path,{width:.046,depth:.07,colour:paint})
    sweep(g,reliefColour(paint,'iron'),samples(24,t=>[k*(.245+.155*Math.cos(2*pi*t)),h-.196+.145*Math.sin(2*pi*t),0],true),
      [[-.018,-.023],[.018,-.023],[.018,.023],[-.018,.023]],{up:[0,0,1],closed:true,loop:true,range:185})
  }
}
