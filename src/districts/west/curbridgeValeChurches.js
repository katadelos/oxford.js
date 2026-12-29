import {site} from '../../core/site.js'
import {face,pi,sides,pitch,passage,arch,oak,iron,gradedSill,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {rubble,washed,dress,stoneSlates} from './standlakeFabric.js'
import {boundary} from '../north/ducklington.js'
import {path,lawn,parcel} from '../../landscape/cover.js'

const source='OS 25-inch SP3206, Taunt 1900 POX0118276–77, Elford POX0579211–17'
const stone='#c8bba2'
function wing(f,id,w,depth,eaves,rise,wall=rubble,cover=stoneSlates){
  f.w=w
  return streetRange({id,period:1910,source:id.startsWith('yelford')?'OS SP3504, NHLE 1198970':source,
    inferred:'Heights, room divisions, glazing and masonry sections',depth,eaves,wall,
    roof:{rise,cover},gableEnds:sides},f)
}
function lancet(f,x,width,height,sill,id){
  return f.opening({id,x,width,height,y:sill+height/2,lights:1,kind:'pointed',rise:width*.69,rows:5,bars:0})
}
function porch(nave,x,width,depth,h){
  const f=face(nave,x,depth)
  f.w=width
  passage(f,.39,h,.905,1.75,.905,rubble)
  for(const k of sides){
    f.box(k*(width/2-.225),h/2-.42,-(depth+.39)/2,.45,h+.84,depth-.39,rubble)
    f.block(k*(width/2-.225),-(depth+.39)/2,.45,depth-.39)
    f.box(k*(width/2-.35),.254,-depth/2,.528,.502,depth-.51,dress)
  }
  const sill=gradedSill(nave,x,1.32)
  nave.door({id:'entrance',x,width:1.32,height:2.02,sill,kind:'boarded',paint:oak})
  for(const k of sides)for(const y of [.37,1.57]){
    nave.box(x+k*.35,y+sill,.036,.574,.055,.054,iron)
    for(let i=0;i<4;i++)nave.cyl(x+k*(.14+.127*i),y+sill,.071,.016,.016,.026,iron,7,0,pi/2)
  }
  return f
}

// Taunt looks through the roof of the lych gate to the south porch.
// The belfry is over that porch, off the ridge. The low square base
// carries the eight faces above the arch. Keep daylight under the gate.
function lychGate(){
  const f=site(0,0,-18572.5,104.5,-1.08)
  for(const k of sides){
    const x=k*1.33
    f.box(x,-.11,0,.48,1.49,2.98,rubble)
    f.box(x,.67,0,.55,.17,3.1,dress)
    f.block(x,0,.54,3.1)
    f.box(x,2.46,0,.19,.21,3.34,oak)
    for(const j of sides){
      f.box(x,1.6,j*1.13,.21,1.81,.224,oak)
      f.beam(x,1.71,j*1.13,x,2.4,j*.44,.119,oak)
      f.beam(x,1.75,j*1.13,x*.54,2.47,j*1.13,.136,oak)
      f.beam(x,2.51,j*1.13,0,4.03,j*1.13,.137,oak)
    }
  }
  for(const z of [-1.13,1.13]){
    f.box(0,2.48,z,3.18,.168,.18,oak)
    f.box(0,3.21,z,.161,1.53,.152,oak)
  }
  pitch(face(f,0,0,pi/2),0,2.31,0,3.47,3.39,1.91,'#746b5e',oak,[])
}

export function holyTrinity(){
  const s=site(0,0,-18597.55,82.72,.196)
  const nave=wing(s,'lew/trinity/nave',13.66,8.94,5.37,3.72)
  const chancel=wing(face(s,9.05,-1.87),'lew/trinity/chancel',4.44,5.2,4.95,2.79)
  for(const [i,x] of [1.63,4.96].entries())lancet(nave.front,x,1.02,2.95,1.38,'lancet-'+i)
  for(const x of [-4.56,-.6,4.01])lancet(nave.rear,x,.912,2.84,1.47,'lancet-'+x)
  for(const k of sides){
    lancet(nave.ends[-1],k*.864,.95,3.06,1.91,'west-'+k)
    lancet(chancel.ends[1],k*.76,1.02,3.49,1.31,'east-'+k)
    lancet(k<0?chancel.front:chancel.rear,.42,.92,2.51,1.34,'side')
    for(const y of [.47,4.67])chancel.ends[1].box(k*2.37,y,.037,.45,.262,.196,dress)
  }
  for(const x of [-6.29,6.29]){
    nave.front.box(x,1.46,.21,.57,4.12,.49,rubble)
    nave.front.box(x,3.53,.23,.65,.17,.62,dress,0,0,.44)
  }
  const p=porch(nave.front,-2.07,3.84,3.15,4.61)
  p.box(0,4.72,-1.55,3.96,.24,3.42,dress)
  p.cyl(0,5.32,-1.55,1.76,2.04,.98,rubble,8,0,0,pi/8)
  p.cyl(0,7.49,-1.55,1.76,1.76,3.4,rubble,8,0,0,pi/8)
  for(const h of [5.79,8.77,9.13])p.cyl(0,h,-1.55,1.87,1.87,.179,dress,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const b=face(face(p,0,-1.55,j*pi/4),0,1.628)
    b.box(0,7.45,.011,.528,1.46,.072,iron)
    for(let i=0;i<9;i++)b.box(0,6.84+i*.133,.072,.516,.072,.108,oak,0,0,-.46)
    for(const k of sides)b.box(k*.321,7.42,.043,.099,1.48,.141,dress)
    arch(b,0,8.13,.312,.357,.102,.104,dress)
  }
  p.cyl(0,11.04,-1.55,.04,2,3.78,'#645f59',8,0,0,pi/8)
  p.cyl(0,13.23,-1.55,.028,.049,.86,iron,8)
  p.box(0,13.38,-1.55,.387,.058,.054,iron)
  parcel([[-18630,57],[-18561,64],[-18574,108],[-18628,89]],lawn)
  boundary([[-18570.4,101.9],[-18561,65],[-18630,57],[-18627,89],[-18609,94],[-18591,104],[-18574.5,107]],.86)
  lychGate()
  for(const [x,z,h] of [[6.4,4.19,.87],[8.1,4.1,1.05],[1.9,9.4,.81],[9.4,6.7,.98],[12.3,4.1,.77],
    [-9.3,2,.77],[-12.4,3.4,1.16],[-14.8,2.7,.69],[-17.2,1.3,.91],[-11.8,-4.1,1.08]]){
    const y=groundLevel(s,x,z)
    s.box(x,y+h/2-.18,z,.19,h+.36,.62,stone)
    s.cyl(x,y+h,z,.31,.31,.19,stone,14,pi/2)
  }
  // The 1922–36 field photograph POX0061685 shows only the foot
  // and stump. Do not supply a missing head on the green.
  const cross=site(0,0,-18588,173.9,.32)
  for(const [y,w,h] of [[-.16,2.21,.69],[.33,1.64,.29],[.68,.92,.43]])
    cross.box(0,y,0,w,h,w,rubble)
  cross.cyl(0,1.16,0,.23,.32,.62,dress,8,0,0,pi/8)
  cross.obstacle(0,0,2.21,2.21)
}

// Elford's 1905 plan and POX0579216 give three high pointed lights
// on the road and one in the gable beside the gate. The little roof
// at the back steps below the corrugated range (POX0579214).
export function lewSchool(){
  const s=site(0,0,-18895.4,549.6,2.70)
  const hall=wing(s,'lew/school',11.51,5.92,4.28,2.24,rubble,'#696666')
  for(const x of [-3.46,0,3.46])lancet(hall.front,x,1.38,2.25,1.42,'road-'+x)
  lancet(hall.ends[1],.17,1.42,2.86,.81,'gable')
  lancet(hall.rear,-3.01,1.37,2.21,1.49,'yard')
  hall.rear.door({id:'yard-entry',x:2.97,width:1.02,height:2.22,kind:'boarded',paint:oak,sill:.12})
  s.box(1.88,6.41,-2.96,.64,2.49,.75,rubble)
  s.box(1.88,7.65,-2.96,.74,.146,.84,dress)
  const shed=face(s,.43,-15.47)
  shed.box(0,.93,0,7.7,3.22,3.25,rubble)
  shed.block(0,0,7.7,3.25)
  pitch(shed,0,2.54,0,7.7,3.25,1.07,'#686c6d',rubble)
  for(const k of sides){
    const leaf=face(shed,0,0,k<0?pi:0)
    for(let j=0;j<63;j++)leaf.beam(-3.81+j*.123,3.71,0,-3.81+j*.123,2.47,1.86,.041,'#787a78')
  }
  shed.box(2.03,.88,2.79,3.25,2.12,2.33,rubble)
  shed.box(2.03,2.26,2.79,3.53,.093,2.63,'#646565',0,0,.255)
  boundary([s.survey(-5.93,.04),s.survey(-8.12,.04),s.survey(-8.12,-17.73),s.survey(8.34,-17.73),
    s.survey(8.34,-.06)],1.38)
  path([s.survey(7.1,10.4),s.survey(7.1,-8.5),s.survey(-2.97,-8.5),s.survey(-2.97,-5.92)],1.71)
}

// NHLE 1198970. Round-headed pairs in square groups, a single
// light on the north, two tiny rood lights above the chancel roof.
function pair(f,id,x,y,n=2,w=.53,h=1.66){
  const step=w+.163
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*step
    f.opening({id:id+j,x:u,y,width:w,height:h,kind:'segmental',rise:w/2,lights:1,bars:0,rows:4})
  }
  const top=y+h/2+.146
  f.box(x,top,.102,n*step+.42,.105,.226,dress)
  for(const k of sides)f.box(x+k*(n*step/2+.158),top-.116,.103,.099,.23,.215,dress)
}
export function yelfordChurch(){
  const s=site(0,0,-15126.37,1796.19,-.032)
  const nave=wing(s,'yelford/nave',9.72,6.85,3.68,3.58,washed)
  const choir=wing(face(s,8.13,-.77),'yelford/chancel',6.54,5.31,3.33,2.39)
  pair(nave.front,'south',2.44,2.03)
  pair(nave.rear,'north',-.88,2.2,1)
  pair(nave.ends[-1],'west',0,2.24)
  pair(choir.ends[1],'east',0,1.93,2,.608,2.02)
  for(const k of sides){
    pair(choir.front,'south-'+k,k*1.52,1.92,2,.491,1.57)
    lancet(nave.ends[-1],k*.489,.466,1.29,3.62,'lancet-'+k)
    pair(nave.ends[1],'rood'+k,k*.581,5.87,1,.251,.439)
  }
  pair(choir.rear,'north',1.09,2,1)
  const f=porch(nave.front,-1.91,3.2,2.84,2.88)
  pitch(face(f,0,-1.42,pi/2),0,2.88,0,2.84,3.2,1.33,stoneSlates,rubble,[])
  f.gable(0,2.88,-.12,.23,1.33,3.2,rubble,pi/2)
  for(const k of sides){
    for(const z of [.1,.172])f.beam(k*1.71,2.799,z,0,4.21,z,.112,z>.11?oak:dress)
    s.box(-4.68,7.73,-3.42+k*.525,.59,1.97,.235,dress)
  }
  s.cyl(-4.68,7.78,-3.42,.178,.353,.63,'#73644e',12)
  s.cyl(-4.68,7.46,-3.42,.37,.39,.08,iron,12)
  s.gable(-4.68,8.71,-3.42,.81,.67,1.62,rubble)
  parcel([[-15161,1778],[-15111,1776],[-15111,1809],[-15160,1811]],lawn)
  boundary([[-15110,1802],[-15110,1775],[-15160,1778],[-15159,1809],[-15110,1809]],.79)
}
