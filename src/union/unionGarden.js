import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {lamp,scroll,ironBar} from '../architecture/craft/wrought.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {runMoulding} from '../architecture/geometry/moulding.js'
import {tree,shrub} from '../landscape/trees.js'
import {ivy} from '../landscape/shoots.js'
import {parcel,oval,lawn} from '../landscape/cover.js'
import {frontage,iron,old,dress} from './streetFabric.js'

const boards=material('wood','#795138'),bolts=material('brass','#98805a')
const rubble=material('rubble','#ac9a7a')
const copes=[[-.241,-.077],[.241,-.077],[.272,-.043],[.272,.044],[.038,.112],[-.038,.112],
  [-.272,.044],[-.272,-.043]]
const slat=[[-.05,-.024],[.05,-.024],[.058,-.015],[.058,.012],[.049,.024],[-.049,.024],
  [-.058,.012],[-.058,-.015]]

// One bent seat rail carries the slats and turns up behind the back.
// End frames are vertical castings. The seat dips towards the back.
function seat(f){
  const g=retain(f,'seat'),ends=[-.793,.793]
  for(const x of ends){
    const p=face(g,x,0,-pi/2)
    const strip={width:.047,depth:.053,colour:iron}
    for(const k of sides){
      ironBar(p,samples(13,t=>[k*(.309-.125*Math.sin(t*1.98)),.026+t*.394,0]),strip)
      p.cyl(.309*k,.013,0,.051,.067,.046,iron,10)
      scroll(p,{x:k*.104,y:.256,z:0,radius:.079,hand:k,start:k===1?0:pi,to:[k*.103,.41,0]})
    }
    ironBar(p,[[.331,.46,0],[.108,.421,0],[-.196,.401,0],[-.276,.417,0],
      [-.312,.463,0],[-.421,1.039,0]],strip)
    ironBar(p,[[.18,.447,0],[.263,.621,0],[.265,.701,0],[.235,.733,0],[-.356,.697,0]],strip)
    scroll(p,{x:.096,y:.637,z:0,radius:.068,start:pi,hand:-1,to:[.161,.446,0]})
    scroll(p,{x:-.184,y:.571,z:0,radius:.082,start:pi,hand:1,to:[-.158,.704,0]})
    p.box(-.032,.734,0,.588,.043,.077,boards,0,.057)
  }
  for(let i=0;i<5;i++){
    const z=.264-.123*i,y=.457+.083*(z+.166)+.127*z*z
    runMoulding(f,{path:[[-1.054,y,z],[1.054,y,z]],section:slat,colour:boards})
    for(const x of ends)g.ball(x,y+.024,z,.012,.006,.012,bolts)
  }
  for(let j=0;j<4;j++){
    const y=.557+j*.132,z=-.282-j*.025
    runMoulding(f,{path:[[-1.058,y,z],[1.058,y,z]],section:slat.map(([a,b])=>[b-.189*a,a]),colour:boards})
    for(const x of ends)g.ball(x,y,z+.024,.012,.012,.006,bolts)
  }
  g.beam(-.81,.362,-.178,.81,.362,-.178,.046,iron)
  f.block(0,-.04,2.112,.744,false)
}

function boundary(f){
  f.box(0,.884,0,f.w,2.62,.422,rubble)
  f.block(0,0,f.w,.422,false)
  const n=Math.ceil(f.w/.818),span=f.w/n
  for(let j=0;j<n;j++){
    const x=j*span-f.w/2
    runMoulding(f,{path:[[x,2.238,0],[x+span-.006,2.238,0]],colour:j%4?old:dress,section:copes})
  }
  for(let i=0;i<f.w;i+=4.5){
    const x=i-f.w/2
    f.box(x,.955,0,.47,2.542,.562,old)
    f.box(x,.174,0,.563,.508,.645,rubble)
    runMoulding(f,{path:[[x-.313,2.294,0],[x+.313,2.294,0]],colour:dress,
      section:copes.map(([a,b])=>[a*1.32,b])})
  }
  if(f.w>16)for(const k of sides){
    const p=face(f,0,k*.221,k===1?0:pi)
    ivy(p,[[-7.43,1.83,.054,3.61,.401],[-6.341,1.263,.055,.529,.847],
      [3.87,1.166,.062,1.716,1.092],[5.692,2.066,.053,2.632,.367]])
  }
}

// OS SP 512 062. The lodge walk bends away from the north-west corner
// of the debating hall. Keep a view to both doors through the middle.
// Tree stations inherited. Planting, seats and lamps are interpretations.
export function unionGarden(s){
  const frame=(x,z,a)=>placed(s.level(x,z),x,z,a,0)
  const boundaryLine=[[179.19,221.52],[179.2,226.6],[211,215.3],[214,223]]
  for(let i=1;i<boundaryLine.length;i++)boundary(frontage(s,boundaryLine[i-1],boundaryLine[i]))
  parcel([[183,180],[215,168.71],[223.77,193.8],[210.03,209.04],[205.31,205.95],
    [209.94,191.34],[192.64,187.41],[182.73,191.02]],lawn)
  for(const [x,z,h,a] of [[186,181.6,7.7,.36],[203.4,177,9,.46],[216.1,186.9,7.45,1.42],
      [211,206,5.2,.61],[218,198,4.8,1.31]]){
    tree(s,x,z,h)
    const bed=frame(x,z,a)
    oval(x,z,1.47,1.06,-a,{colour:'#594a34',height:.018,priority:8})
    for(const [u,v,h] of [[-.82,-.12,.92],[-.21,.598,.81],[.56,.39,1.022],[.81,-.174,.823],
      [.166,-.531,.754],[-.481,-.57,.642],[-1.2,.248,.48]])
      shrub(s,...bed.survey(u,v),h)
  }
  for(const [x,z,a] of [[207,179.39,.24],[214,193,-1.47],[217,201,-1.42],[190,183,.12]])
    seat(frame(x,z,a))
  for(const [x,z] of [[217,175],[200,188],[220,193],[215,211],[244,220]]){
    const f=frame(x,z,.33)
    lamp(f,{height:3.661})
    f.block(0,0,.307,.307,false)
  }
}
