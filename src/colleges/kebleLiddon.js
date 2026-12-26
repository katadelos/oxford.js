import {frieze} from './kebleBond.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {house,bond,rooms,light,brick,stair,entrance} from './kebleRooms.js'
import {face,stack,buff,stone,blue} from './kebleDetail.js'

// AD 62/3/27, Landow 4. Count west from the chapel porch: a single
// tall stair window beside a low arch, two singles, paired room lights.
// Across the angle the raised stair has four tiers and a flanking light.
// The west walk passes between the two ranges at z=-62.
export function kebleNorth(p,order){
  const {front:f,rear,ends}=house(p,'north',-59.86,-65.71,0,34.28,9.69,3.19)
  bond(f,9.98,[1,0]);bond(rear,9.98,[0,1]);bond(ends[-1],9.98,[1,1])
  frieze(f,-17.14,9.32);frieze(rear)
  rooms(order,f,[[-15.2,2],[-11.9,1],[-9,1],[-5.7,2],[-2.36,1],[.64,1],[4,2],[7.16,1]])
  light(order,f,'stair',14.57,3.05,2,5.35,'tracery',1,2.27)
  light(order,f,'stair-head',14.57,8.22,2)
  light(order,f,'porter',10.08,5.1,1)
  light(order,f,'porter-upper',10.08,8.24,1)
  light(order,f,'landing-upper',11.63,8.24,1)
  entrance(f,'porch',11,1.93,2.05,3.01)
  rooms(order,rear,[[-15,2],[-11.6,1],[-8,2],[-4.7,1],[-1.4,2],[2.1,1],[5.5,2],[9,1],[12,1],[15,2]])
  rooms(order,ends[-1],[[-2.83,1],[0,2],[2.83,1]])
  light(order,ends[-1],'attic',0,10.96,2,1.33)
  for(const x of [-71,-58,-47])stack(p,x,-70.56,12.96,Math.PI/2)
}

// AD 62/3/29 and Butterfield/70 ground plan. The central porch alone
// has a door in this run. The two flanking gables light rooms, not stairs.
// No matching door in the garden wall behind the central stair.
export function kebleWest(p,order){
  const R=Math.PI/2
  const {front:f,rear}=house(p,'west',-70,-21.445,R,52.27,10,3.03)
  bond(f);bond(rear)
  const stations=[[-24.54,2],[-22,1],[-16.36,1],[-13.61,2],[-10.98,1],[-8.56,1],[-5.82,2],[-3.18,1],
    [3.25,1],[5.79,2],[8.48,1],[10.94,1],[13.63,2],[16.28,1],[21.96,1],[24.47,2]]
  rooms(order,f,stations)
  frieze(f);frieze(rear,-26.135,-.9);frieze(rear,.9,26.135)
  for(const [i,x] of [-19.23,19.12].entries()){
    const g=stair(f,'chamber-'+i,x,{width:3.58,projection:.64,eaves:10.56,rise:1.65})
    light(order,g,'lower',0,1.91,2)
    light(order,g,'middle',0,5.05,2)
    light(order,g,'triplet',0,8.77,3,2.88,'tracery')
  }
  const porch=stair(f,'porch',0,{width:4.01,eaves:6.76,rise:1.79,projection:1.48})
  entrance(porch,'entry',0,2.02,2.31,2.98)
  light(order,porch,'landing',0,5.06,2)
  light(order,f,'over-porch',0,9.05,2,1.24)
  for(const k of [-1,1]){
    porch.box(k*1.78,1.82,.21,.41,4.06,.49,brick)
    for(const y of [.51,1.97,3.48])porch.box(k*1.78,y,.21,.5,.14,.57,stone)
  }
  rooms(order,rear,[...stations.map(([x,n])=>[-x,n]),[-19.12,2],[19.23,2]])

  light(order,rear,'stair',0,5.1,2,6.49,'tracery',2)
  for(const z of [-42,-32,-14,-3])stack(p,-75,z,12.91)

  const tower=house(p,'west-stair',-68.97,-53.38,R,11.6,11.24,3.05,13.35)
  const t=tower.front
  bond(t,13.35)
  frieze(tower.rear)
  const bay=stair(t,'centre',.57,{width:4.07,projection:.96,eaves:13.35})
  bond(tower.rear,13.35)
  for(let j=0;j<4;j++){
    const y=1.91+j*3.18
    light(order,bay,'room-'+j,0,y,3)
    light(order,t,'right-'+j,4.06,y,2)
    light(order,tower.rear,'middle-'+j,0,y,3)
    for(const k of [-1,1])light(order,tower.rear,'side-'+k+'-'+j,k*3.84,y,2)
  }
  entrance(t,'stair-door',-3.63,1.53,2.18,3.08)
  light(order,t,'landings',-3.63,7.16,2,7.04,'tracery',2,1.98)
  for(const k of [-1,1]){
    const end=tower.ends[k]
    for(const x of [-3.54,0,3.54])light(order,end,'attic-'+x,x,11.78,2,2.02)
    if(k===1)rooms(order,end,[[-3.54,2],[3.54,2]])
  }
  stack(p,-74.59,-53.96,16.18)
  lobby(p)
}

// KC 2023/022 and AD 62/3/29 show a narrow link, still rendered in
// KC/SB 1 A2/1 (1922). Take the transverse garden route on Butterfield's
// drains plan. The longitudinal corridor and door handing are uncertain.
function lobby(p){
  const f=face(p,-73.4,-62.445,Math.PI/2),width=6.53,depth=2.4
  const wall=material('render','#c6b999')
  const m=building(f,{id:'keble/garden-lobby',period:1908,source:'KC 2023/022, AD 62/3/29',
    inferred:'Transverse door and roof section',width,depth,eaves:3.24,wall})
  const side=(width-1.92)/2
  for(const k of [-1,1]){
    const x=k*(width-side)/2
    f.box(x,.93,-depth/2,side,4.62,depth,wall)
    f.block(x,-depth/2,side,depth)
  }
  f.box(0,2.94,-depth/2,1.92,.6,depth,wall)
  f.box(0,3.28,-depth/2,width,.15,depth+.32,blue)
  for(const [id,b] of [['quad',f],['garden',face(f,0,-depth,Math.PI)]]){
    const entry=m.elevation(id,b)
    entry.part('passage',{kind:'passage',x:0,y:1.32,width:1.92,height:2.64,depth})
    for(const k of [-1,1])b.box(k,1.32,.042,.1,2.64,.11,buff)
    b.box(0,2.7,.046,2.18,.15,.16,stone)
  }
}
