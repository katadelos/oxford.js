import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {stockLoft,stockSection} from '../architecture/geometry/stock.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'

const iron=material('iron','#393b37'),wear=material('iron','#62594a')
const stone=material('ashlar','#c8b999')
const rail=stockSection('woodstock-gate-rail',[
  [-.5,-.38],[-.39,-.5],[.39,-.5],[.5,-.38],[.5,.38],[.39,.5],[-.39,.5],[-.5,.38]
])(iron)
const point=stockLoft('woodstock-lance',[[-.5,.178],[-.34,.5],[-.23,.47],[.5,.027]]
  .map(([y,r])=>[[0,y,-r*.48],[r,y,0],[0,y,r*.48],[-r,y,0]]))(iron)

// The original ironwork is unrecorded. Retain the open pair, with
// two 1.99 m leaves to the 4.10 m opening. In the open position the
// heel is still at the road end. Both pins must share that axis.
function leaf(f,k,ground){
  const p=retain(f,'woodstock-leaf',380)
  const heel=k*.956,toe=-heel,y=ground+.078,upper=y+1.992
  for(const x of [heel,toe]){
    p.box(x,y+1.062,0,.073,2.124,.069,iron)
    p.cyl(x,y+2.125,0,.046,.056,.03,iron,12)
    p.ball(x,y+2.174,0,.048,.048,.048,iron)
  }
  for(const b of [y+.113,y+.529,upper-.148,upper])
    p.box(0,b,0,1.846,.055,.048,rail)
  for(let i=-5;i<=5;i++){
    const x=i*.157
    p.box(x,y+1.072,0,.026,2.088,.026,iron)
    for(const b of [y+.529,upper]){
      p.box(x,b,0,.046,.077,.059,rail)
      p.cyl(x,b,.031,.007,.011,.009,wear,8,0,pi/2)
    }
    p.cyl(x,upper+.102,0,.022,.025,.029,iron,12)
    p.cyl(x,upper+.12,0,.027,.027,.009,wear,12)
    p.box(x,upper+.192,0,.087,.148,.052,point)
  }
  // Hook and band. Across the back of each eye the pintle turns
  // into a cramp let into the reveal. Two bolts pick up the heel.
  for(const b of [y+.529,upper-.148]){
    p.box(heel,b-.03,-.125,.132,.234,.026,iron)
    p.box(heel,b-.055,-.073,.052,.038,.118,iron)
    p.cyl(heel,b,0,.025,.025,.145,wear,16)
    p.cyl(heel,b+.001,0,.051,.051,.071,iron,20)
    for(const d of [-.038,.04])p.cyl(heel,b+d,0,.054,.054,.008,wear,20)
    p.box(heel-k*.195,b,.033,.412,.056,.019,rail)
    for(const d of [.067,.171,.326])
      p.cyl(heel-k*d,b,.047,.009,.012,.013,wear,6,0,pi/2)
  }
  // The shoot is lifted clear of the drive. Its handle rests on
  // the top guide and the foot still passes through the bottom one.
  const shoot=toe+k*.07
  for(const b of [y+.113,y+.529])p.box(shoot,b,.043,.099,.051,.049,iron)
  p.cyl(shoot,y+.314,.061,.014,.014,.544,wear,12)
  p.box(shoot+k*.062,y+.586,.061,.15,.026,.026,iron)
  f.obstacle(0,.006,2,.16)
}

const plinth=[[-.02,-.62],[.054,-.62],[.054,-.044],[.051,-.036],[.012,0],[-.02,0]]
const springer=[[-.017,-.151],[.023,-.151],[.023,-.116],[.044,-.093],
  [.044,-.084],[.038,-.081],[.038,-.076],[.069,-.076],[.069,-.011],[.063,0],[-.017,0]]
export function gateFittings(gate,depth,width,spring,rise,beds){
  const half=width/2
  for(const k of sides){
    const cheek=face(gate,k*half,-depth/2,-k*pi/2),length=depth/2-.18
    for(const [y,section] of [[.294,plinth],[spring,springer]])
      sweep(cheek,stone,[[-length,y,0],[length,y,0]],section,{closed:true,caps:true})
    const f=face(gate,k*(half-.131),-1.42,-k*pi/2)
    leaf(f,k,Math.max(groundLevel(f,-1),groundLevel(f,0),groundLevel(f,1)))
  }
  // Carry a narrow rebate around the soffit just behind each ring.
  // The stations are the actual bed joints of the passage, including
  // the spring at either end. Leave the middle of the vault plain.
  const radius=(half*half+rise*rise)/(2*rise),angle=Math.asin(half/radius)
  const intrados=samples(2*beds,t=>{
    const a=(2*t-1)*angle
    return [radius*Math.sin(a),spring+rise-radius*(1-Math.cos(a))]
  })
  for(const k of sides){
    const z=-depth/2+k*(depth/2-.18)
    sweep(gate,stone,intrados.map(([x,y])=>[x,y,z]),[
      [-.01,-.042],[.013,-.042],[.021,-.034],[.021,-.012],[.015,-.009],
      [.015,-.005],[.025,.001],[.025,.042],[-.01,.042]
    ],{closed:true,caps:true,up:[0,0,1]})
  }
}
