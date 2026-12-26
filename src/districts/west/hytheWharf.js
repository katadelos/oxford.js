import {face,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'
import {parcel,path} from '../../landscape/cover.js'
import {plot,range,door,pipe,sash,fence,lime,red,brown,stone,iron,green,oak} from './hytheBuildings.js'

const island='OA Worcester Street §3.2.27, figs 8, 9b, 25; POX0137022 (5 July 1921)'
const premise='OA Worcester Street p.14, figs 8, 9a, 10 and 32 (1955); POX0137022'
const north='OA Worcester Street figs 8–10; POX0112554 (1913), POX0144115 (1951, broad gables)'
const purple=material('brick','#594842')
const white='#dbcfae'

// The hipped house is angled to Worcester Street rather than Park End.
// Three bays and one on the return in the surviving shell. Restore the
// bare brick back and two staggered sashes of the north-west photograph.
// The ground storey has been refitted since. Bar joinery conjectural.
function queensArms(s){
  const f=plot(s,[-132.51,221.94],[-121.34,224.91])
  const {front,rear,right}=range(f,'queens-arms',5.94,9.31,1.55,lime,premise,'hip')
  for(const [i,x] of [-4.02,-.48,3.48].entries()){
    sash(front,'upper-'+i,x,7.95,1.02,1.24,3)
    sash(front,'room-'+i,x,4.95,i===2?1.41:1.04,1.78,3)
    if(i===1)door(front,x,'bar',green,1.13,2.21,.41)
    else front.opening({id:'bar-'+i,kind:'fixed',x,y:1.74,width:i===2?2.32:1.83,height:1.81,lights:i===2?4:3,rows:3})
  }
  for(const y of [4.95,7.95])sash(right,'end-'+y,0,y,1.09,y<6?1.78:1.28,3)
  right.opening({id:'bar-end',x:.37,y:1.71,kind:'fixed',width:1.77,height:1.71,lights:3,rows:3})
  for(const g of [front,right]){
    g.course({y:1.46,z:.009,depth:.034,height:3.38,material:red})
    g.box(0,3.08,.056,g.w,.39,.184,green)
    g.box(0,3.35,.107,g.w,.136,.326,stone)
    g.sign('QUEEN’S ARMS',0,3.092,.162,g.w-.34,.381,green,white)
    pipe(g,-g.w/2+.14,9.19)
  }
  rear.course({y:4.13,z:.011,height:10.11,depth:.045,material:brown})
  sash(rear,'stair',-.75,3.12,.94,1.62,3)
  sash(rear,'upper-stair',2.81,4.34,1.03,1.62,3)
  stack(front,-2.58,10.76,-2.98,3,red)
  pipe(front,5.56,9.25)
  path([[-141.16,225.16],[-132.83,224.29],[-120.9,226.35]],2.71)
  const low=plot(s,[-139.37,220.12],[-132.51,221.94])
  const tap=range(low,'queens-tap',5.86,3.54,1.48,red,premise)
  for(const x of [-2.12,2.17])sash(tap.front,'bar-'+x,x,1.83,1.23,1.65,3)
  door(tap.front,0,'tap',green)
  door(tap.rear,.74,'yard',oak)
  const wing=plot(s,[-146.21,214.03],[-143.34,224.07])
  const end=range(wing,'queens-wing',4.82,4.55,2.06,brown,premise,[1])
  sash(end.front,'end',1.83,2.63,.83,1.29,3)
  end.front.opening({id:'window',kind:'fixed',x:-2.97,y:1.72,width:1.28,height:1.38,lights:3,rows:3})
  for(const k of [-1,1])sash(end.ends[1],'park-'+k,k*1.2,1.72,.99,1.41,3)
  stack(wing,1.55,6.48,-2.41,2,red)
  // 1852 gate pier survives on the tap side: pale shoe, two sunk
  // panels split by a projecting band and a broad oversailing cap.
  const pier=face(s.level(-119.2,218.7),-119.2,218.7,.695)
  pier.obstacle(0,0,1.09,1.09)
  pier.box(0,.095,0,1.14,.81,1.14,stone)
  pier.box(0,2.08,0,.954,3.28,.954,purple)
  for(const k of [-1,1]){
    pier.box(k*.353,2.08,.49,.236,3.27,.082,purple)
    pier.box(0,2.08,k*.492,.954,.03,.053,purple)
  }
  for(const [y,w,h] of [[.68,.998,.24],[2.92,1.061,.105],[3.61,1.028,.196],[3.83,1.18,.221],[4,1.31,.16]])
    pier.box(0,y,0,w,h,w,purple)
  for(const y of [1.01,2.66])pier.cyl(.538,y,-.4,.056,.063,.335,iron,7)
}

// The Phillips store came to the road at the narrow head of the
// island by 1878. Leave the yard open south of it for the cart turn.
// Fig 25 records a lower blank shed and a single high gable hatch on
// the stream. The 1890 attribution conflicts with POX0137022's 1921
// caption. Retain only the ranges already present on the 1900 plan.
function islandStores(s){
  const p=plot(s,[-145.14,181.67],[-152.25,160.62])
  const f=placed(p,0,0,0,-6.092-p.datum)
  f.w=p.w
  const {front,ends,rear}=range(f,'phillips',6.34,6.98,2.43,brown,island,[-1,1],
    'Store elevation inferred, including gauged heads, loading stations and blind returns.')
  for(let i=0;i<5;i++){
    const x=(i-2)*3.61
    if(i===1||i===4){
      front.door({id:'cart-'+i,x,width:2.39,height:2.96,sill:.23,paint:oak,kind:'boarded',paired:true})
      front.door({id:'hoist-'+i,x,width:2.04,height:2.4,sill:3.64,paint:oak,kind:'boarded',paired:true})
      front.box(x,6.41,.973,.19,.203,2.14,oak)
      front.beam(x,5.91,1.24,x,6.33,1.97,.09,iron)
      front.cyl(x,6.17,1.84,.183,.183,.147,iron,10,Math.PI/2)
    }else for(const y of [1.91,4.97]){
      front.opening({id:'store-'+i+'-'+y,x,y,kind:'segmental',width:1.57,height:1.84,lights:3,rows:4})
      rear.opening({id:'river-'+i+'-'+y,x:-x,y,kind:'fixed',width:1.13,height:1.37,lights:3,rows:4})
    }
  }
  door(rear,3.61,'wharf',oak,1.92,2.49,0,'boarded')
  const road=ends[1]
  for(const x of [-2.14,.13,2.17])
    road.opening({id:'road-'+x,x,y:5.47,width:1.24,height:1.65,kind:'segmental',lights:3,rows:4})
  // Road surface on the island is nearly two metres above quay level.
  road.door({id:'high-entry',x:.12,width:1.43,height:2.23,sill:2.01,kind:'boarded',paint:green})
  // Standing flags carried back to the island between parapets.
  road.box(.12,.79,.753,2.68,2.38,1.55,brown)
  road.box(.12,1.928,.716,2.94,.11,1.78,stone)
  for(const k of [-1,1]){
    road.beam(.12+k*1.29,2.95,0,.12+k*1.29,2.95,1.32,.066,iron)
    road.beam(.12+k*1.29,2,1.32,.12+k*1.29,2.95,1.32,.08,iron)
  }
  road.obstacle(.12,.63,2.7,1.26)
  ends[-1].door({id:'loft',x:0,width:1.17,height:1.58,sill:6.48,kind:'boarded',paint:oak})
  pipe(front,-8.91,6.91)
  pipe(rear,-8.91,6.91)
  const shed=plot(s,[-153.23,186.94],[-146.42,208.37])
  const low=range(shed,'river-shed',6.22,3.08,1.64,lime,island,[-1,1])
  low.ends[-1].door({id:'high-hatch',x:0,width:1.16,sill:3.11,height:1.05,kind:'boarded',paint:oak})
  for(const x of [-6.43,-.29,6.5]){
    door(low.rear,x,'yard-'+x,oak,2.7,2.51,0,'boarded')
    low.rear.box(x,2.79,.072,3.03,.184,.34,oak)
  }
  fence(s,[-157.76,183.04],[-153.23,186.94],2.17,brown)
  fence(s,[-146.42,208.37],[-146.21,214.03],2.27,rubbleWall)
  const cross=plot(s,[-138.17,212.82],[-134.73,211.79])
  const goods=range(cross,'store-return',5.56,4.61,1.45,brown,island,[-1])
  door(goods.front,0,'bay',oak,2.33,2.71,0,'boarded')
  goods.rear.opening({id:'lamp',x:0,y:2.91,width:1.2,height:1.31,kind:'fixed',lights:3,rows:3})
}
const rubbleWall=material('rubble','#a99075')

// Stockwell side, west of Worcester House. Preserve the gate between
// the guard room and the small eastern lodge. Work from the two 1:500
// ranges, before the large sheds of the later printed city sheet.
function northBank(s){
  const f=plot(s,[-134.92,141.14],[-125.2,139.27])
  const house=range(f,'stockwell',4.74,4.32,1.78,lime,north,[-1])
  for(const x of [-3.22,3.17])sash(house.front,'room-'+x,x,1.99,1.36,1.79,3)
  door(house.front,0,'road',green)
  door(house.rear,-1.67,'yard',oak,1.29,2.23,0,'boarded')
  stack(f,2.31,6,-2.37,2,brown)
  const side=plot(s,[-142.45,118.32],[-137.61,135.39])
  const workshop=range(side,'stockwell-shop',4.94,3.74,1.65,brown,north,[-1,1])
  for(const x of [-5.78,-.18,5.87])workshop.rear.opening({id:'work-'+x,kind:'fixed',x,y:2.04,
    width:1.4,height:1.59,lights:3,rows:4})
  door(workshop.rear,2.71,'loading',oak,2.26,2.73,0,'boarded')
  workshop.ends[1].door({id:'door',x:0,width:1.09,height:1.33,sill:3.17,kind:'boarded',paint:oak})
  const lodge=plot(s,[-120.28,138.41],[-115.32,137.82])
  const east=range(lodge,'stockwell-east',5.12,4.37,1.87,red,north)
  door(east.front,1.21,'yard',oak)
  sash(east.front,'west',-1.13,1.74,.92,1.39)
  sash(east.rear,'service',-.32,1.86,1.01,1.29,3)
  stack(lodge,-1.41,6.01,-2.57,2,brown)
  fence(s,[-115.32,137.82],[-101,135.04],2.05,rubbleWall)
  fence(s,[-115.32,137.82],[-118.05,116.72],2.18,red)
  fence(s,[-118.05,116.72],[-142.45,118.32],2.12,red)
  parcel([[-136,140],[-141,117.92],[-118.11,116.42],[-115.2,137.41]],{height:0,priority:21,colour:'#998770'})
  path([[-122.62,141.33],[-124.2,133.02],[-129.37,127.71]],2.31)
}

export function hytheWharf(s){
  queensArms(s)
  islandStores(s)
  northBank(s)
}
