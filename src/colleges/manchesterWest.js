import {manchesterFrame} from './manchesterFrame.js'
import {face,pi,sides,slate,stack,gradedSill,groundLevel,brickHead} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {flashing} from '../architecture/roofs/rainwater.js'
import {serviceLight,kitchenBands,kitchenWater,drain,stone} from './manchesterService.js'

// The opening account names the services and upstairs porter's rooms.
// HMC's early court view locates the stone range beside the open end.
// The room assignments, rear stations and detached buildings are inferred.
const source='OS 25-inch north, Manchester College (1894) Appendix E pp.134–5, HMC Shock of the new! Tate Quad c.1893'
const rubble=material('rubble','#bca88b'),brick=material('brick','#965f48')
const grit=reliefColour('#cbb996','ashlar'),lead=reliefColour('#726f68','lead')
function house(p,id,south,north,z,depth,eaves,rise,wall){
  const b=face(p,(south+north)/2,z),leaf=wall===brick?.18:.325
  b.w=north-south
  return streetRange({id:'manchester/'+id,joins:id==='kitchen'?[{to:'manchester/boiler'}]:undefined,
    period:1901,source,wall,eaves,depth,frontDepth:leaf,rearDepth:leaf,endDepth:{1:leaf,'-1':leaf},
    inferred:'Service uses, roofs and returns estimated. Detached ranges from the OS alone.',
    roof:{cover:slate,rise},gableEnds:sides},b)
}

function rain(f,y,stations){
  eavesGutter(f,f.w,y)
  for(const x of stations){
    const h=groundLevel(f,x,.32)
    fallPipe(f,x,y,h+.067,.162,.171)
    drain(f,x,.302)
  }
}

const nose=profile(-.04,-.19).projection(.36).fillet(.126).projection(.018)
  .ovolo(.007,.007).fillet(.03).weather(.009,.007).weather(.224,.02)
const lintel=profile(-.033,0).projection(.127).drip(.019,.008).projection(.018)
  .line(.007,.007).fillet(.126).line(-.006,.006).weather(.114,.05)
function entry(f,x,width=1.12,domestic=false){
  const sill=gradedSill(f,x,width,.143,.32),height=domestic?2.24:2.102
  const fanHeight=domestic?.381:0,top=sill+height+fanHeight+.096
  f.door({id:'door',x,width,height,sill,kind:domestic?'panelled':'boarded',
    paint:domestic?'#36423b':'#514835',trim:'#655943',fanHeight,fanlight:domestic?'square':undefined})
  const h=width/2+.198
  course(f,grit,[[x-h,sill-.011,0],[x+h,sill-.011,0]],nose.points)
  if(domestic)brickHead(f,x,top,width+.083,brick)
  else course(f,grit,[[x-h-.05,top,0],[x+h+.05,top,0]],lintel.points)
}

// HMC Tate Quad: pair, raised single between pipes, then three pairs.
// The upper register has a narrow single above the first of the three
// pairs. No door cuts the continuous plinth. The OS dotted walk instead
// turns up the west face, past the kitchen's projecting southern gable.
function kitchen(p){
  const range=house(p,'kitchen',2.57,23.78,-28.1,6.53,6.56,2.57,stone)
  const {front,rear,ends}=range
  for(const [j,x,w,n] of [[0,-7.31,2.025,2],[2,-2.38,1.05,1],[3,1.47,2.04,2],
    [4,4.69,2.04,2],[5,7.92,2.04,2]]){
    const b=n===1?1.547:1.151
    serviceLight(front,'kitchen-'+j,x,(b+3.194)/2,w,3.194-b,n)
    const single=j===3||j===2
    serviceLight(front,'porter-'+j,x+(j===3?.422:0),4.98,single?.94:1.89,1.83,single?1:2)
  }
  for(const [j,x] of [-8.58,-5.86,-2.98,.56,4.12,7.75].entries()){
    if(j!==4)serviceLight(rear,'work-'+j,-x,2.07,1.57,1.48)
    if(j%2===0)serviceLight(rear,'bed-'+j,-x,4.98,1.41,1.68)
  }
  entry(rear,-5.31,1.45)
  serviceLight(ends[-1],'court',0,2.156,2.22,2.01,2)
  serviceLight(ends[-1],'upper',0,4.92,1.65,1.71)
  serviceLight(ends[1],'scullery',1.64,2.31,1.43,1.64)
  kitchenBands(range)
  kitchenWater(front)
  rain(rear,6.508,[-9.94,1.81,9.91])
  for(const x of [-4.94,6.28])stack(front,x,9.18,-3.265,2,stone)
  // The lower roof butts into the western part of the gable. The
  // slopes nearly coincide to the east of its ridge. Fold a narrow
  // cover over both verges there rather than chasing into open air.
  flashing(ends[1],{path:[[-1.553,7.927,0],[.055,6.474,0]],step:.114,width:.145})
  const line=[[-3.265,6.474],[-1.605,7.974]]
  loft(ends[1],lead,line.map(([u,y])=>{
    const high=6.658+2.57*(u+3.265)/3.265
    return [[u,high+.002,-.166],[u,high+.018,-.153],[u,high+.018,-.016],
      [u,y+.024,.061],[u,y+.024,.172],[u,y+.01,.185]]
  }),{closed:false,smooth:false})
}

// Carry the boiler stack saddle over the ridge and down both falls.
function boilerStack(f){
  const x=4.97,z=-1.66,h=10.94,r=.614
  f.box(x,(h+6.9)/2,z,2*r,h-6.9,2*r,brick)
  const ring=([y,a])=>[[x-a,y,z+a],[x+a,y,z+a],[x+a,y,z-a],[x-a,y,z-a]]
  loft(f,brick,[[9.79,r],[9.833,.663],[9.91,.663],[9.955,r]].map(ring),{smooth:false})
  loft(f,brick,[[10.579,r],[10.614,.646],[10.683,.646],[10.72,.682],[10.786,.682],
    [10.791,.677],[10.798,.677],[10.804,.697],[10.94,.697]].map(ring),{smooth:false})
  loft(f,grit,[[h,.712],[11.036,.712],[11.041,.707],[11.096,.491],[11.096,.412],
    [11.09,.406],[h,.406]].map(ring),{smooth:false})
  f.box(x,h+.002,z,.825,.008,.825,material('iron','#282521'))
  f.flue(x,11.096,z)
  const top=7.974,fall=1.5/1.66
  for(const k of sides){
    const side=face(f,x+k*r,z,k*pi/2)
    flashing(side,{path:[[-.762,top-.762*fall,0],[0,top,0],[.762,top-.762*fall,0]],step:.081,width:.159})
    const g=face(f,x,z+k*r,k>0?0:pi)
    course(g,lead,[[-.737,top-r*fall,0],[.737,top-r*fall,0]],
      [[-.017,.166],[.009,.166],[.009,.022],[.164,-.118],[.164,-.131],[.154,-.135],[0,.003]])
  }
}

function boiler(p){
  const {front,rear}=house(p,'boiler',23.78,44.98,-28.1,3.32,6.37,1.5,rubble)
  entry(rear,7.72,1.48)
  for(const [j,x] of [-8.41,-4.64,-.87,3.37].entries()){
    serviceLight(rear,'high-'+j,x,2.51,1.66,1.46)
    serviceLight(rear,'store-'+j,x,4.97,1.33,1.56)
  }
  // The library covers the eastern face from 26.55 to 37.36. Carry a
  // lead channel along its blank west gable, discharging into the
  // exposed gutter at the north end. Outlet and chase inferred.
  const library=face(p,(26.55+37.36)/2,-28.1,pi)
  course(library,lead,[[-5.456,6.493,0],[5.405,6.526,0]],[
    [-.012,.244],[.021,.244],[.021,.211],[.012,.205],[.012,0],[.185,.157],[.185,.144],[0,-.026]])
  // Short exposed eave above the end of the enclosed walk. The shoe
  // empties onto its lead flat. Leave the boundary gable blind.
  eavesGutter(front,2.77,6.318,.162,-9.215)
  fallPipe(front,-8.15,6.318,4.633,.162,.112)
  for(const x of [4.39,8.21])serviceLight(front,'yard-'+x,x,3.37,1.42,1.97)
  rain(rear,6.318,[-9.97,5.65])
  const clear=44.98-37.36
  eavesGutter(front,clear,6.318,.162,10.6-clear/2)
  fallPipe(front,9.84,6.318,groundLevel(front,9.84,.3),.162,.14)
  rear.moulding({y:3.714,profile:lintel.points,colour:grit})
  boilerStack(rear)
}

function sash(f,id,x,y,w,h){
  f.opening({id,kind:'sash',x,y,width:w,height:h,lights:2,rows:4,
    trim:material('paint','#c9c0a6'),sill:stone})
  brickHead(f,x,y+h/2,w,brick)
}

// Detached rectangle against the garden. Ownership is uncertain in
// the opening account. Keep the sash house provisional. Set the rear
// stair's long light across the middle band, which dies on its jambs.
function gardenHouse(p){
  const lodge=house(p,'garden-house',-39.92,-14.48,-29.14,10.22,8.66,3.86,brick)
  for(const k of sides){
    const f=k===1?lodge.front:lodge.rear
    for(const [i,u] of [-10.53,-7.03,-3.57,.26,4.51,8.99].entries()){
      const x=k*u,stair=i===3&&k===-1
      if(i===(k===1?1:4))entry(f,x,1.12,true)
      else if(!stair&&(k===1||i>1))sash(f,'lower-'+i,x,1.65,1.25,1.88)
      sash(f,'upper-'+i,x,stair?3.05:4.76,1.23,stair?2.7:1.85)
      sash(f,'attic-'+i,x,7.39,1.08,1.24)
    }
    rain(f,8.61,[-12.12,12.12])
    const end=lodge.ends[k]
    for(const j of sides)for(const [i,y] of [1.65,4.76,7.39].entries())
      if(k===1||j===-1||i>0)sash(end,'room-'+i+'-'+j,j*2.48,y,1.19,i===2?1.24:1.8)
    sash(end,'loft',0,9.71,.81,1.09)
  }
  const bands=perimeter([lodge.front,lodge.ends[1],lodge.rear,lodge.ends[-1]])
  for(const y of [.48,3.327,6.364,8.369])bands.moulding({y,profile:lintel.points,colour:grit})
  for(const x of [-11.94,-1.81,10.94])stack(lodge.front,x,12.43,-5.11,4,brick)
}

export function manchesterWest(lots){
  const p=manchesterFrame(lots)
  kitchen(p)
  boiler(p)
  const store=house(p,'yard-store',36.16,44.88,-36.93,2.44,2.67,.94,rubble)
  entry(store.front,-1.97,1.48)
  serviceLight(store.front,'vent',2.06,1.76,1.17,.81)
  rain(store.front,2.61,[3.83])
  gardenHouse(p)
}
