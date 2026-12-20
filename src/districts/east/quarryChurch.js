import {lancet} from '../../colleges/collegeGothic.js'
import {masonry} from '../../architecture/materials.js'
import {run,face,pitch,pi,sides,iron,trim,opening,door} from '../../architecture/range.js'
import {belt,boundary,buff,stone,shell,red} from './oldHeadingtonFabric.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// Holy Trinity. Scott, 1848–49, NHLE 1369476. OS 25-inch 2.835-acre
// enclosure and Earth from south and east. EA SP 554 068 transects give
// a shared ridge at 11 m, falling to the low north aisle. Omit the
// later vestry, Lady Chapel alterations and war memorial (NHLE 1440047).
const roof='#905944',light='#e0cfac'
function buttress(f,x){
  for(const [y,h,w,d] of [[1.14,3.46,.91,1.07],[3.86,1.98,.74,.75],[5.41,1.12,.58,.4]]){
    masonry(f,x,y,d/2,w,h,d,stone)
    f.box(x,y+h/2,d/2,w+.07,.16,d+.08,light,0,0,.24)
  }
  f.obstacle(x,.52,.94,1.12)
}

function bellcote(end){
  end.box(0,10.45,0,3.4,1.28,1.05,buff)
  end.box(0,11.06,0,3.61,.22,1.22,trim)
  for(const x of [-1.43,0,1.43])end.box(x,12.28,0,.38,2.38,.94,buff)
  for(const k of sides){
    const x=k*.715
    for(const j of sides){
      end.beam(x+j*.595,12.68,.02,x,13.55,.02,.28,buff)
      end.beam(x+j*.595,12.68,.4,x,13.55,.4,.19,light)
    }
    end.cyl(x,12.1,0,.24,.405,.56,'#554f40',12)
    end.cyl(x,11.78,0,.384,.465,.11,iron,12)
    end.ball(x,11.68,0,.085,.12,.085,iron)
    end.box(x,12.57,0,1.28,.17,.23,iron)
    end.beam(k*1.97,13.05,0,0,14.73,0,.28,light)
  }
  end.gable(0,13.21,0,.94,1.49,3.51,buff,pi/2)
  end.box(0,15,0,.14,1.19,.15,light)
  end.box(0,15.21,0,.77,.15,.16,light)
}

export function holyTrinity(s){
  const f=run(4436.2,-357.6,4453.4,-360.6)
  const back=shell(f,8.85,6.47,4.47,stone,roof)
  const west=face(f,-f.w/2,-4.425,-pi/2)
  for(const k of sides){
    lancet(west,k*1.55,1.57,1.94,4.76,2,1.51)
    buttress(face(west,k*4.1,0,k*pi/4),0)
  }
  bellcote(west)
  for(const x of [-7.47,-1.56,2.44,6.35])lancet(f,x,1.93,x< -6?.78:1.76,3.74,x< -6?1:2,1.23)
  for(const x of [-3.78,.45,4.48,8.28])buttress(f,x)
  const chancel=face(f,f.w/2+4.02,-.77)
  chancel.w=8.04
  shell(chancel,7.31,6.77,4.17,stone,roof)
  for(const k of sides)lancet(chancel,2.46*k,1.99,1.66,3.74,2,1.11)
  door(chancel,0,1.02,2.05)
  const east=face(chancel,4.02,-3.65,pi/2)
  lancet(east,0,1.89,3.64,6.25,3,2.27)
  for(const k of sides)buttress(face(east,k*3.38,0,k*pi/4),0)
  const aisle=face(back,-.26,2.91)
  aisle.w=17.7
  masonry(aisle,0,1.08,-1.48,17.7,4.74,2.96,stone)
  aisle.block(0,-1.48,17.7,2.96)
  aisle.box(0,5.03,-1.56,17.95,.17,4.63,roof,0,0,.79)
  for(const x of [-6.6,-2.3,2.3,6.6])opening(aisle,x,2.17,1.81,1.44,3,0)
  const porch=face(f,-5.56,2.55)
  masonry(porch,0,1.43,-1.28,3.52,4.96,2.56,buff)
  porch.block(0,-1.28,3.52,2.56)
  pitch(face(porch,0,-1.25,pi/2),0,3.91,0,2.87,3.6,2.68,roof,buff)
  lancet(porch,0,.01,2.06,3.42,1,1.2)
  for(const k of sides)porch.beam(1.87*k,3.83,.11,0,6.71,.11,.19,light)
  // Retain the western entrance and the fork towards the farm.
  parcel([[4419,-364],[4449,-380],[4472,-387],[4479,-358],[4438,-315]],lawn)
  path([[4421,-364],[4434,-354],[4441,-352],[4452,-353],[4467,-357],[4472,-368],[4466,-378],[4444,-375],[4432,-370],[4421,-364]],1.63)
  path([[4441,-352],[4440,-358]],2.05)
  boundary([[4417,-361],[4424,-341],[4434,-315],[4465,-342],[4479,-356],[4475,-379]],1.01)
  belt(s,[[4426,-343],[4436,-318],[4476,-353]],9.8,9.6)
  for(const [a,b] of [[4427,-371],[4434,-349],[4472,-377],[4466,-346],[4446,-330]])tree(s,a,b,11.3)
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
    if((i+3*j)%5===0||i>5&&j>1)continue
    const head=run(4435+i*3.04,-346+3.44*j,4435+i*3.04,-345.29+3.44*j)
    const h=.78+.15*((3*i+j)%4)
    head.box(0,h/2-.21,0,.69,h+.42,.16,buff)
    head.ball(0,h,0,.345,.22,.09,buff)
    head.box(0,.06,-.77,.74,.24,1.64,stone)
    head.obstacle(0,0,.69,.16)
  }
}

// Headington History, Quarry School, 1899 OS detail and description
// of the 40 × 17 ft addition. Oxford Chronicle 13 Oct 1905 p.9 dates
// the brick infants' extension. Window tracery and ridge vents inferred.
export function nationalSchool(){
  const room=run(4468.5,-430.3,4450,-451)
  shell(room,6.45,4.19,3.23,stone,'#794638')
  for(const x of [-10.9,-5.6,0,5.6,10.9])opening(room,x,2.24,2.61,2.74,4,2,light)
  for(const x of [-8.36,-2.79,2.79,8.36]){
    room.box(x,1.61,.15,.7,4.35,.38,buff)
    room.box(x,3.85,.19,.78,.2,.52,light)
  }
  for(const x of [-7.9,7.9]){
    room.box(x,7.77,-3.23,.71,1.18,.72,iron)
    for(const y of [7.59,7.83,8.07])room.box(x,y,-3.23,.92,.11,.89,buff)
    room.cyl(x,8.72,-3.23,.03,.91,.94,roof,4)
  }
  for(const [a,b,A,B,d,c] of [[4437.6,-444.5,4447,-452.2,5.23,stone],[4457.4,-425.4,4462.9,-430.4,5.8,red]]){
    const f=run(a,b,A,B)
    shell(f,d,3.82,2.74,c,roof)
    opening(f,-1.17,2.13,2.41,2.35,4,2)
    door(f,1.76,1.13,2.41)
  }
  parcel([[4425,-442],[4448,-453],[4469,-430],[4447,-417]],gravel)
  boundary([[4447,-417],[4425,-442],[4446,-449]],1.03)
}
