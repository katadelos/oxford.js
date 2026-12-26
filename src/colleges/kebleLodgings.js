import {bayHead} from './kebleTracery.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {brickPanel} from '../architecture/masonry/brickwork.js'
import {house,rooms,light,stair,bond,brick} from './kebleRooms.js'
import {frieze} from './kebleBond.js'
import {face,red,buff,stone,blue,slate,stack} from './kebleDetail.js'

// Warden's Lodgings, 1876–7 (Harrison, Oxoniensia 81 p83). OS north
// inset for the break on the east and bay on the west. Museum Road,
// Street View March 2026 at 398.54,-349.32: one tall single immediately
// east of the chimney, a transomed stair, a pair below a gable, then
// a long blank stretch beneath the last single. Parks Road July 2026,
// 406.97,-376.48 and 410.42,-367.06: two pairs, lower return gable,
// single stair strip, recessed porch. Basement exposure, west and
// garden fenestration and roof valleys are estimates.
const R=Math.PI/2
const palette={r:red,c:stone,b:blue}
function diaper(f,left,right,y,rows=16,phase=0,surface=false){
  const pattern=Array.from({length:rows},(_,j)=>Array.from({length:12},(_,i)=>{
    const u=Math.abs((i+phase)%12-6),v=Math.abs(j%12-6)
    return u+v===6?'c':u+v===0?'b':'r'
  }).join(''))
  brickPanel(f,{width:right-left-.0001,surface,rows,pattern,palette,positions:[{x:(left+right)/2,y}]})
}

function bands(f,from,to){
  for(const y of [.93,1.99,2.45,3.03,4.81,6.39,6.91,7.46,8.09,8.62,9.94]){
    const h=[.93,3.03,4.81,8.09,9.94].includes(y)?.076:.038
    f.moulding({from,to,y,colour:h>.05?stone:buff,
      profile:[[-.12,-h],[h,-h],[h,.01],[.008,h],[-.12,h]]})
  }
}

export function kebleHouse(p){
  const h=house(p,'south-house',-6.51,102.13,0,15.22,15.88,4.01,10.15)
  const f=h.front,east=h.ends[1],garden=h.ends[-1]
  const order=gothicOrder(f,{stone,trim:buff})
  const pair=(b,id,x,sill,height)=>order.window(b,{id,x,sill,height,width:1.52,rise:.14,
    jamb:.082,mullion:.096,design:{lights:[{rise:.34,cusps:3},{rise:.34,cusps:3}]}})
  const single=(b,id,x,sill,height)=>order.window(b,{id,x,sill,height,width:.79,rise:.15,
    jamb:.079,design:{lights:[{rise:.35,cusps:3}]}})
  bands(f)
  for(const x of [-3.7,-1.02,1.68,4.25,6.48])light(order,f,'cellar-'+x,x,.31,x>3?1:2,.83,'segmental')
  single(f,'ground',-3.83,1.09,2.63)
  light(order,f,'landing',-1.27,4.6,2,3.21,'tracery',1)
  pair(f,'above-stair',-1.27,8.32,1.32)
  light(order,f,'saloon',1.68,2.78,2,3.46,'tracery',0,1.98)
  for(const x of [-6.72,-3.81,5.91])single(f,'upper-'+x,x,4.98,2.24)
  for(const x of [-6.72,-3.81])single(f,'attic-'+x,x,8.45,1.09)
  const dormer=stair(f,'museum-gable',1.68,{width:2.33,eaves:10.44,rise:1.23,projection:.38,base:4.79})
  pair(dormer,'lower',0,5,2.21)
  pair(dormer,'upper',0,8.34,1.86)
  for(const [l,r] of [[-7.61,-4.4],[-3.26,-2.12],[-.44,.54],[2.82,7.61]])diaper(f,l,r,3.28,18)
  diaper(f,2.94,7.61,8.39)
  diaper(f,-2.57,.14,1.13,14)
  f.box(-1.24,2.6,.32,2.82,.19,.77,slate)
  f.gable(-1.24,2.69,.29,.74,.41,2.82,slate,R)
  // Broad flue narrows twice above the parapet.
  for(const [low,high,w] of [[-.66,10.13,2.39],[10.13,11.67,2.12],[11.67,13,1.64],[13,14.86,1.36]]){
    f.box(-5.24,(low+high)/2,.21,w,high-low,.59,brick)
    f.box(-5.24,high,.21,w+.17,.134,.72,buff)
  }
  const chimney=f.elevation('flue',face(f,-5.24,.505),{width:2.39,top:10.13})
  bands(chimney)
  diaper(chimney,-1.195,1.195,8.39,16,0,true)
  diaper(chimney,-1.195,1.195,3.28,18,0,true)

  // The main gable sits three metres nearer Parks Road than the entrance.
  const wing=stair(east,'parks',-3.88,{width:8.12,projection:3,eaves:10.15,rise:3.18})
  for(const x of [-1.85,1.85])light(order,wing,'pair-'+x,x,2.76,2,3.44,'tracery',0,1.96)
  pair(wing,'middle',0,5.04,2.13)
  pair(wing,'top',0,8.16,1.86)
  diaper(wing,-.75,.75,3.28,18)
  for(const k of [-1,1])diaper(wing,k<0?-4.06:2.97,k<0?-2.97:4.06,3.28,18)
  // Carry the unpierced Museum Road diaper onto the side of the east bay.
  diaper(face(wing,-4.06,-1.5,-R),-1.5,1.5,3.28,18,5,true)
  // Leave a stretcher between perpendicular returns for the downpipes.
  for(const x of [.294,3.03])east.cyl(x,4.93,.091,.055,.055,10,blue,8)
  const small=stair(east,'return',1.662,{width:2.508,projection:2.63,eaves:4.84,rise:1.47})
  light(order,small,'lancets',0,2.85,2,3.25,'tracery')
  const landing=stair(east,'landing',4.18,{width:2.072,projection:.64,eaves:7.14,rise:1.44})
  light(order,landing,'stair',0,5.19,1,3.79,'pointed',1)
  light(order,landing,'lower',0,1.29,1,1.89)
  east.door({id:'parks-entry',x:6.05,width:1.09,height:2.68,kind:'boarded'})
  light(order,east,'side',7.24,1.98,1,1.79)
  pair(east,'porch-lights',6.55,2.94,1.14)
  pair(east,'upper',6.55,4.99,1.99)
  pair(east,'attic',6.55,8.29,1.76)
  east.box(6.54,4.31,.52,2.72,.17,1.24,slate,0,0,.24)
  for(let j=0;j<3;j++)east.box(6.01,-.15+j*.09,1.14-j*.34,1.67,.24,.36,stone)

  bond(h.rear,10.15);frieze(h.rear)
  rooms(order,h.rear,[[-5.91,2],[-2.94,1],[0,2,true],[3.19,1],[6.04,2]])
  rooms(order,garden,[[-5.3,2],[4.93,2]])
  garden.bay({id:'garden-bay',x:.97,width:4.32,frontWidth:2.2,projection:1.58,
    tiers:[{y:2.165,height:2.17},{y:5.735,height:1.97}],courses:[.83,4.34,7.38],
    head:bayHead(2.2,3),joinery:'square',lights:3,returnLights:2,trim:stone,surround:buff,top:7.38,base:.39})
  light(order,garden,'attic',0,11.35,3,1.91)
  order.finish()
  stack(p,-6,94.19,14.04,R)
}
