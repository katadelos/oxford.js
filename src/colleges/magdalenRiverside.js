import {hoodMould} from '../architecture/hood.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {gableFace,crossGable} from '../architecture/gable.js'
import {face,pitch,ash,trim,shadow,stone,lead,iron,pi,sides} from '../architecture/range.js'
import {ivy} from '../landscape/shoots.js'
import {court} from '../survey/eastSurvey.js'
import {range,tip} from './collegeGothic.js'
import {crest,octagon} from './magdalenStone.js'
import {squareLight} from './magdalenWindows.js'

const wall=material('ashlar','#c8b596'),cover='#756b61',base=-1.62

// Insall, Riverside Project (2024), 2.26–27 for the 1881 ground and
// upper plans, 2.28 for the three gables and the projecting east bay.
// Keep the masonry below the oriel closed (door inserted in 1989).
function commoners(model,s){
  const {front,rear,right,left}=wing(model,'commoners',s,13.91,7.11,9.55,3.62)
  for(const [i,x] of [-4.52,0,4.52].entries()){
    for(const f of [front,rear]){
      const g=crossGable(f,'attic-'+i,{x,width:4.26,eaves:9.55,rise:3.19,depth:3.44,wall,cover})
      squareLight(g,'pair',0,10.61,1.58,1.51,2)
      g.cyl(0,12.94,.048,.033,.127,.43,trim,6)
    }
    for(const [j,y] of [1.68,4.92,8.04].entries()){
      const n=i===2?3:2
      squareLight(front,'room-'+j+'-'+i,x,y,n*.677+.27,1.83,n)
    }
  }
  squareLight(front,'stair',-6.31,8.04,.73,1.82,1)
  for(const f of [right,left]){
    squareLight(f,'attic',0,10.7,1.68,1.67,2)
    for(const k of sides)f.beam(k*3.58,9.57,.054,0,13.29,.054,.18,trim)
    f.cyl(0,13.41,.054,.036,.14,.45,trim,6)
  }
  for(const y of [1.68,4.92,8.04])squareLight(left,'west-'+y,0,y,1.63,1.83,2)
  for(const f of [front,right,left]){
    for(const y of [.48,3.14,6.47,9.44])f.box(0,y,.043,f.w+.19,.137,.29,trim)
  }
  // The tall lights turn the two corners of the bay. Reserve the
  // projecting cheeks for the single returns above the corbel.
  const bay=face(right,0,1.07)
  const outer=model.elevation('oriel',bay,{width:3.04,base:3.22,top:9.39,skin:true})
  const faces=[outer]
  for(const k of sides){
    const side=face(bay,k*1.52,-.615,k*pi/2)
    faces.push(model.elevation('oriel-'+(k<0?'south':'north'),side,{width:.91,base:3.22,top:9.39,skin:true}))
    bay.beam(k*1.18,2.01,-1.07,k*1.18,3.06,-.15,.35,stone)
  }
  for(const f of faces){
    const wide=f===outer
    for(const y of [4.92,8.04])squareLight(f,'room-'+y,0,y,wide?2.61:.71,2.32,wide?4:1,'oriel')
  }
  for(const y of [3.16,6.47,9.45])bay.box(0,y,-.496,3.27,.183,1.26,trim)
  bay.box(0,9.588,-.525,3.23,.118,1.24,lead)
  for(const x of [-4.67,-.07,4.41]){
    const stack=face(s,x,-3.58)
    stack.box(0,13.04,0,1.43,1.18,.79,wall)
    for(const k of sides)octagon(face(stack,k*.341,0),[
      [13.51,.325],[13.73,.359,trim],[13.84,.297],[15.24,.297],[15.34,.353,trim],
      [15.47,.353],[15.54,.307,shadow],[15.63,.364,trim],[15.69,.364],[15.69,.195,trim],[15.37,.195,iron]])
  }
  ivy(front,[[6.39,3.41,.18,.41,3.43],[5.23,2.53,.17,1.33,1.67],[-2.48,1.19,.09,.95,1.02]])
}

// All the wings meet on the same datum. Leave the centre hollow
// behind the cut ashlar skins for the deep cusped window rebates.
function wing(model,name,f,width,depth,eaves,rise){
  f.block(0,-depth/2,width,depth)
  pitch(f,0,eaves,-depth/2,width,depth,rise,cover,wall,[])
  const panel=(id,s)=>model.elevation(name+'-'+id,s,{width,base,top:eaves,skin:true})
  const end=(id,k)=>{
    const g=face(f,k*width/2,-depth/2,k*pi/2)
    gableFace(g,{width:depth,base,eaves,rise,wall})
    return model.elevation(name+'-'+id,g,{width:depth,base,top:eaves+rise})
  }
  return {front:panel('front',f),rear:panel('rear',face(f,0,-depth,pi)),left:end('left',-1),right:end('right',1)}
}

export function magdalenRiverside(){
  const s=range(court,74.25,-8.34,13.91)
  const model=building(s,{id:'magdalen/riverside',width:s.w,depth:32.86,eaves:9.55,wall,
    outline:[[-6.955,0],[6.955,0],[6.955,-19.42],[4.61,-19.42],
      [4.61,-32.86],[.1,-32.86],[.1,-19.42],[-6.955,-19.42]].map(p=>s.survey(...p)),
    period:'1906',source:'Insall, Riverside Project (2024) plates 2.26–31, 3.4, 3.13–14, 3.20–23',
    inferred:'Heights, yard openings, kitchen roof lanterns and garden planting.'})
  commoners(model,s)
  kitchen(model,s)
  gothicks(model,s)
}

// Insall pp. 23, 62–63. Keep the blind lancets and roundel on the
// kitchen gable. The insert in the western lancet is of uncertain date.
// The new larder and scullery were each lit by a lantern in 1881.
function kitchen(model,s){
  const kitchen=face(s,2.35,-13.265,pi/2)
  const {right:north,rear:west}=wing(model,'kitchen',kitchen,12.31,9.305,7.34,4.65)
  for(const x of [-2.74,0,2.74]){
    hoodMould(north,{x,spring:4.95,radius:.79,rise:1.07,drop:3.82,pointed:true,colour:stone})
    north.box(x,1.14,.031,1.67,.15,.235,stone)
    if(x>0)squareLight(north,'pair',x,1.97,1.32,1.38,2,'oriel')
  }
  north.cyl(0,8.58,.064,.749,.749,.18,shadow,22,0,pi/2)
  north.cyl(0,8.58,.13,.672,.672,.108,ash,22,0,pi/2)
  north.box(0,7.31,.018,9.4,.142,.247,stone)
  for(const k of sides){
    north.beam(k*4.68,7.37,.041,0,12.13,.041,.184,trim)
    north.box(k*1.77,10.53,-.16,.46,2.23,.53,wall)
    north.box(k*1.77,11.64,-.16,.586,.173,.67,trim)
    squareLight(west,k<0?'north':'south',k*3.95,5.09,1.53,2.62,2)
  }
  const river=face(s,6.955,-13.265,pi/2)
  const {front}=wing(model,'scullery',river,12.31,4.605,4.17,1.42)
  crest(front,12.31,4.14,10)
  for(const [i,x] of [-4.29,-1.31,2.09,4.65].entries()){
    const n=i===1||i===3?1:3
    squareLight(front,'river-'+i,x,2.15,n===1?.846:2.16,1.69,n,'grille')
  }
  for(const x of [-3.09,3.09]){
    const lantern=face(river,x,-2.31)
    lantern.box(0,5.51,0,3.62,1.33,1.34,'#444344')
    for(const k of sides)for(let i=-3;i<=3;i++)
      lantern.box(.501*i,5.64,.676*k,.452,.76,.041,'#859091')
    pitch(lantern,0,6.16,0,3.86,1.51,.29,lead,lead)
  }
  ivy(front,[[-2.78,2.5,.114,.43,2.43],[1.54,.58,.09,2.22,.61]])
}

// Insall pp. 23 and 72–74, plates 2.29 and 3.20–23. Seven narrow
// lights and one larger south light. The north annexe steps down
// behind the three pinnacles. The west doors follow the privacy screen.
function gothicks(model,s){
  const river=face(s,4.61,-24.825,pi/2)
  const {front,rear,right}=wing(model,'gothicks',river,10.81,4.51,3.96,1.95)
  for(const f of [front,rear])crest(f,10.81,3.94,9)
  for(let i=0;i<8;i++){
    const x=i? -3.22+(i-1)*1.282:-4.67
    squareLight(front,'light-'+i,x,2.71,i?.633:.839,1.24,1)
  }
  for(const x of [-3.74,1.23,4.99]){
    front.cyl(x,1.932,.146,.061,.061,4.14,iron,8)
    front.cyl(x,3.68,.161,.175,.074,.32,iron,8)
  }
  for(const [i,x] of [-4.31,2.51,4.23].entries()){
    rear.door({id:'screen-'+i,x,width:1.09,height:2.18,kind:'boarded'})
    hoodMould(rear,{x,spring:2.31,radius:.613,rise:.228,drop:2.21,colour:stone})
  }
  for(const k of sides){
    right.beam(k*2.3,4.09,.075,0,6.03,.075,.187,trim)
    tip(right,k*2.13,5.21,.02,1.86,.35)
  }
  tip(right,0,5.87,.025,2.09,.38)
  const annex=face(s,4.61,-31.545,pi/2)
  const end=wing(model,'annex',annex,2.63,4.51,3.24,1.23)
  crest(end.front,2.63,3.21,3)
  squareLight(end.front,'pair',0,2.01,1.96,1.47,2)
  squareLight(end.right,'north',0,1.96,1.74,1.48,2)
  ivy(rear,[[.27,1.71,.1,1.11,1.57],[-2.36,1.07,.117,.72,.95]])
}
