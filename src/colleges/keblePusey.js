import {bayHead,medallion} from './kebleTracery.js'
import {face,stone,buff,slate,stack} from './kebleDetail.js'
import {brick,house,bond,light,rooms,stair,landing} from './kebleRooms.js'
import {frieze,puseyFrieze,dormerBond} from './kebleBond.js'
import {clock} from './kebleClock.js'

// Landow 3, 3b, 3d. Reading south: door and single, clock stair,
// two singles beneath a triplet dormer, lower two-storey range,
// canted window. The OS inset gives the offset at the servants' range.
const R=Math.PI/2
export function keblePusey(p,order){
  const north=house(p,'pusey',-36.1,36.83,R,14.26,11.9,3.47)
  const f=north.front
  bond(f);bond(north.rear)
  rooms(order,f,[[3.92,1],[5.86,1,true]])
  rooms(order,north.rear,[[-5.52,2],[-2.47,1],[.12,1,true],[2.84,1],[5.41,2]])
  puseyFrieze(north.rear)
  for(const x of [-5.87,-2.84]){
    light(order,f,'first-'+x,x,4.99,1,1.96,'pointed')
    light(order,f,'second-'+x,x,8.2,1,1.94,'pointed')
  }
  light(order,f,'parlour',-4.36,1.9,3)
  puseyFrieze(f,-7.13,-1.47)
  puseyFrieze(f,2.95,7.13)
  const dormer=stair(f,'dormer',-4.36,{width:3.25,projection:.41,eaves:12.25,rise:1.12,base:9.74,depth:6.36,
    dress(faces,eaves,rise){
      light(order,faces[1],'triplet',0,11.04,3,2.1)
      dormerBond(faces,eaves,rise)
    }})
  // Return the cheeks into the slope, closing the valley at the ridge.
  dormer.box(0,11.115,-3.385,3.25,2.27,5.95,slate)
  dormer.gable(0,12.25,-3.385,5.95,1.12,3.25,brick,R)
  stack(p,-42.05,43.56,13.4)
  clock(p,order)

  const common=house(p,'pusey-common',-36.1,49.73,R,11.54,11.9,1.89,8.88)
  const g=common.front
  bond(g,8.88);bond(common.rear,8.88)
  for(const [i,x] of [-3.97,-.76,2.81].entries()){
    if(i!==0)light(order,g,'upper-'+i,x,6.52,3,2.51)
    light(order,common.rear,'upper-'+i,-x,6.52,2,2.16)
    light(order,common.rear,'lower-'+i,-x,2.06,2)
  }
  g.door({id:'door',x:-.76,width:1.29,height:2.69,kind:'boarded'})
  light(order,g,'room',2.81,2.06,3,2.54)
  oriel(g,-3.91)
  const south=house(p,'servants',-32,68.75,R,26.5,12.51,3.31)
  bond(south.front);bond(south.rear)
  const row=[[-10.94,1],[-5.33,2],[-2.14,1],[.64,1],[3.59,2],[6.41,1],[11.71,2]]
  rooms(order,south.front,row)
  rooms(order,south.rear,[[-11.48,2],[-8.39,1,true],[-5.39,1],[-2.44,2],[.71,1],[3.87,2],[7.19,1,true],[10.69,2]])
  frieze(south.front);frieze(south.rear)
  landing(order,south.front,'south-stair',-8.22)
  landing(order,south.front,'north-stair',9.05)
  rooms(order,south.ends[1],[[4.16,2]])
  rooms(order,south.ends[-1],[[-3.78,1],[0,2],[3.78,1]])
  light(order,south.ends[-1],'attic',0,11.17,2,1.59)
  for(const z of [60,70,79])stack(p,-38.25,z,13.26)
}

function oriel(f,x){
  f.bay({id:'oriel',x,width:3.64,frontWidth:1.66,projection:1.59,base:.04,top:8.43,
    tiers:[{y:1.955,height:2.6},{y:6.315,height:2.63}],courses:[.36,3.91,4.64,8.43],
    lights:2,returnLights:2,head:bayHead(1.66,2),joinery:'square',bars:0,trim:stone,surround:buff})
  const b=face(f,x,0)
  for(const j of [-1,1])medallion(b,j*.36,4.26,1.707,.321)
  b.cyl(0,9.54,0,.092,2.03,2.18,slate,8,0,0,R/4)
  b.ball(0,10.71,0,.115,.14,.115,buff)
}
