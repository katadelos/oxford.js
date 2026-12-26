import {run,face,sides,pi,pitch,gradedSill,stack} from '../../architecture/range.js'
import {traceryWindow} from '../../architecture/gothic/tracery.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {path,gravel} from '../../landscape/cover.js'

const stone=material('rubble','#b7a88d'),dress=material('ashlar','#d7c9ab')
const oak='#5c4836',roof='#797163',paint='#e4dbc3',iron='#433d34'
const school={period:1913,wall:stone,
  source:'OS SP3609/129. Elford 1905 POX0007445–6, POX0164257–62, 265, 267–8',
  inferred:'Wall thickness, slopes, lobby depths, schoolhouse side, classroom fittings and colours'}

// POX0007446 has north to the right. 39 ft + 19 ft by 20 ft clear.
// The former west classroom is 14 by 16 ft and has its own transverse
// roof. The churchyard window belongs to the big room alone.
export function coggesSchool(){
  const f=run(-14857.78,-3146.79,-14853.59,-3164.70),d=6.81,h=4.17,r=3.59
  const model=building(f,{...school,id:'cogges/blake-school',width:f.w,depth:d,eaves:h,roof:{rise:r,cover:roof}})
  const front=model.elevation('front',f,{base:-.81,skin:true})
  const rear=model.elevation('garden',face(f,0,-d,pi),{base:-.81,skin:true})
  const end=face(f,-f.w/2,-d/2,-pi/2)
  gableFace(end,{width:d,eaves:h,base:-.81,rise:r,wall:stone})
  const south=model.elevation('churchyard',end,{width:d,base:-.81,top:h+r})
  // Elford 257: two broad intersecting arches give three lancets.
  // The high diamond and lateral spandrels are glazed, too.
  traceryWindow(south,{id:'hall',sill:1.29,width:2.87,height:3.74,rise:1.48,
    stone:dress,trim:dress,glass:'#465159',pitch:.196,jamb:.139,design:{ribs:[
      {from:0,to:2/3,spring:1.91,rise:1.44,width:.124},
      {from:1/3,to:1,spring:1.91,rise:1.44,width:.124}]}})
  south.box(0,1.22,.04,3.11,.16,.31,dress)
  for(const k of sides)south.beam(k*(d/2+.04),h,.029,0,h+r+.09,.029,.147,dress)
  pitch(f,0,h,-d/2,f.w,d,r,roof,stone,[1])
  const half=f.w/2
  // The four windows face the vicarage garden. An internal partition
  // separates the last two, smaller bays from the older mixed room.
  for(const [i,x] of [-2.7,.69,4.64,8.04].entries()){
    rear.opening({id:'garden-'+i,kind:'square',x:-x,y:2.31,width:1.47,height:1.92,lights:2,bars:0,trim:dress})
  }
  f.footprint(0,-d/2,f.w,d)
  f.obstacle(0,-d+.08,f.w,.16)
  for(const k of sides)f.obstacle(k*(half-.12),-d/2,.24,d)
  // POX0164267–68: boarded dado, stove, tie beams and long benches.
  // Split obstacles with the masonry, including the communicating door.
  const partition=3.03
  for(const [a,b] of [[-half,-8.23],[-6.86,-2.21],[-1.14,.99],[2.34,half]]){
    f.obstacle((a+b)/2,-.086,b-a,.18)
    f.box((a+b)/2,.59,-.184,b-a,1.26,.06,oak)
  }
  f.box(0,.58,-d+.19,f.w,1.28,.068,oak)
  f.box(0,-.094,-d/2,f.w,.31,d-.29,'#8b7254')
  for(const [x,id,w] of [[-7.545,'girls',1.37],[-1.675,'teacher',1.07],[1.665,'boys',1.35]]){
    front.door({id,x,width:w,height:2.29,sill:.065,paint:oak,kind:'boarded',walkThrough:'left'})
  }
  for(const [a,b] of [[-.14,-2.98],[-4.43,-d+.12]]){
    f.box(partition,1.77,(a+b)/2,.113,3.69,a-b,'#8c795e')
    f.obstacle(partition,(a+b)/2,.13,a-b)
  }
  f.box(partition,2.95,-3.705,.114,1.34,1.45,oak)
  f.box(half-.09,h/2,-d/2,.18,h,d,stone)
  for(const x of [-6.27,-3.2,-.13,partition,6.18]){
    f.box(x,3.82,-d/2,.19,.272,d-.24,oak)
    f.box(x,5.62,-d/2,.166,3.42,.183,oak)
    for(const k of sides)f.beam(x,3.94,-d/2+k*3.19,x,7.52,-d/2,.175,oak)
  }
  for(const [x,n] of [[-5.11,3],[.57,2],[6.34,2]])for(let j=0;j<n;j++){
    const z=-5.42+j*.92
    f.box(x,.79,z,3.55,.082,.391,'#947457')
    f.box(x,.434,z+.398,3.52,.068,.23,oak)
    for(const k of sides){
      f.box(x+1.44*k,.41,z,.105,.78,.126,iron)
      f.beam(x+1.44*k,.09,z-.07,x+1.44*k,.407,z+.421,.076,iron)
    }
    f.obstacle(x,z+.15,3.56,.75)
  }
  f.cyl(-4.33,.62,-.85,.287,.36,1.22,iron,12)
  f.cyl(-4.33,2.95,-.85,.089,.089,3.52,iron,8)
  f.obstacle(-4.33,-.85,.69,.72)
  stack(f,-4.33,5.58,-.85,1,stone)
  gardenRoom(f,d)
  teacher(f,half)
  lobbies(f)
}

function gardenRoom(f,d){
  const left=-f.w/2
  const g=face(f,left,-d-2.58,-pi/2)
  g.w=5.16
  const {front,ends}=streetRange({...school,id:'cogges/classroom',depth:4.96,eaves:3.32,
    roof:{rise:2.21,cover:roof},gableEnds:[-1]},g)
  traceryWindow(front,{id:'pair',sill:1.12,width:1.69,height:1.76,rise:.25,pitch:.162,
    stone:dress,design:{lights:[{rise:.36,cusps:3},{rise:.36,cusps:3}]}})
  ends[-1].opening({id:'west',kind:'tracery',x:0,y:2.36,width:.98,height:1.06,lights:1,rise:.44})
  stack(front,2.11,4.69,-2.73,1,stone)
}

function teacher(f,half){
  // The sash front looks north across the strip marked 'Grass',
  // with a much lower roof over the lobbies on the yard side.
  const g=face(f,half+5.52,-2.41,pi/2)
  g.w=8.8
  const {front}=streetRange({...school,id:'cogges/teachers-house',depth:5.52,eaves:5.43,
    roof:{rise:2.24,cover:roof}},g)
  for(const x of [-2.71,2.71])for(const y of [1.57,4.14]){
    front.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:1.18,height:1.55,lights:3,rows:4})
    front.box(x,y+.864,.018,1.47,.16,.18,dress)
  }
  const sill=gradedSill(front,0,1.03)
  front.door({id:'entry',width:1.03,height:2.23,sill,fanHeight:.26,fanlight:'square',paint:oak,trim:dress})
  front.box(0,sill+2.68,.108,1.51,.155,.39,dress)
  for(const k of sides)stack(g,k*3.94,7.58,-2.76,2,stone)
  path([front.survey(0,0),[-14850.82,-3172.9],[-14850.57,-3176]],1.16,gravel)
}

// The school wall runs out to two gate openings below a lean-to.
// Keep both lobbies open right through to the doors.
function lobbies(f){
  for(const [x,w,z] of [[-8.76,.81,1.17],[-4.56,4.21,.79],[-.12,1.55,1.1],[5.33,4.71,.83]]){
    f.box(x,1.13,z,w,2.76,2*z,stone)
    f.obstacle(x,z,w,2*z)
    f.box(x,2.81,z,w+.12,.152,2.19*z,roof,0,0,.361)
  }
  for(const x of [-7.545,1.665]){
    const g=face(f,x,1.3,-pi/2)
    pitch(g,0,2.38,0,2.65,2.04,1.17,roof,stone)
    for(const k of sides){
      g.box(1.25,1.12,k*.91,.24,2.58,.226,dress)
      g.beam(1.34,2.37,k*.965,1.34,3.54,0,.121,oak)
      g.obstacle(1.25,k*.91,.24,.23)
    }
    path([f.survey(x,0),f.survey(x,3.71)],1.51,gravel)
  }
}
