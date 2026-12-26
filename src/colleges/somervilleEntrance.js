import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {brickHead,face,gradedSill,pitch,run,sides,stack} from '../architecture/range.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {streetRange} from '../architecture/stoneRange.js'

const source='OS 25-inch north plate, Somerville College Library 1879 site plan (Through the decades, plate 3)'
const buff=material('brick','#bb9070'),red=material('brick','#995740')
const slate='#4c5057',paint=material('paint','#ddd3b8'),stone='#c5b492',iron={ornament:'#373734'}

function light(f,id,x,y,width=1.01,height=1.53,lights=1){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:4,bars:1,trim:paint})
  brickHead(f,x,y+height/2,width)
}
function entry(f,id,x,width=1.01){
  const sill=gradedSill(f,x,width,.15)
  f.door({id,x,width,sill,height:2.04,fanlight:'square',fanHeight:.37,paint:'#3c4840'})
  f.box(x,sill-.095,.19,width+.28,.19,.48,stone)
  brickHead(f,x,sill+2.41,width)
}

// OXSCW17 §1.3.18 dates this gatehouse to 1892.
// The 1879 plan has a tree-lined drive between two ranges. One crossed
// opening in the OS street range. Neither the number of lodge lights nor
// the arch section is recoverable from these plans. The surviving
// model of four Woodstock Road houses (waltonManor.js, 77.06,-525.17
// to 71.45,-542.46) occupies the entire southern plot. Take the gate
// off that party wall, projecting the northern limit onto the same line.
export function somervilleEntrance(){
  const street=run(71.45,-542.46,68.05511646,-552.92301896)
  const depth=7.57,eaves=6.44,rise=2.42
  const gate=face(street,2.58-street.w/2,0)
  gate.w=5.16
  const spec={period:1900,source,depth,eaves,wall:buff,roof:{rise,cover:slate}}
  const model=building(gate,{...spec,id:'somerville/gate',width:gate.w,joins:[{to:'somerville/lodge',straight:true}]})
  const faces=jointedPassage(model,gate,{...spec,width:4.1,spring:2.69,rise:.72,
    ring:{band:.24,depth:.31,base:-.48,rows:8,arris:.013}})
  for(const [i,f] of faces.entries()){
    for(const k of sides)light(f,(i?-k:k)<0?'south-light':'north-light',k*1.03,4.96,.92,1.4)
    f.box(0,3.84,.018,gate.w,.135,.17,stone)
    f.box(0,eaves-.147,0,gate.w,.237,.27,'#dfcdab')
  }
  // The two folded leaves hang against the jambs inside the vault.
  // Leave the drive free between the strap hinges, including the stops.
  for(const k of sides){
    const f=face(gate,k*1.94,-1.39,-k*Math.PI/2)
    for(const x of [-.92,.92]){
      f.box(x,1.27,0,.086,2.43,.085,iron)
      if(x*k>0)for(const y of [.43,1.89])f.box(x,y,-.083,.15,.14,.25,iron)
    }
    for(const y of [.24,.66,2.13])f.box(0,y,0,1.85,.063,.066,iron)
    for(let i=-5;i<=5;i++){
      f.box(i*.154,1.28,0,.039,2.22,.039,iron)
      f.cyl(i*.154,2.45,0,.005,.054,.16,iron,5)
    }
    f.obstacle(0,0,1.96,.16)
  }
  pitch(street,0,eaves,-depth/2,street.w,depth,rise,slate,buff,[])
  const lodge=face(street,gate.w/2,0)
  lodge.w=street.w-gate.w
  // The common roof above carries across the gate.
  const {front,rear,ends}=streetRange({...spec,id:'somerville/lodge',gableEnds:[1]},lodge,()=>{})
  const outer=ends[1]
  for(const f of [front,rear,outer]){
    const mitres=f===outer?[1,1]:f===front?[0,1]:[1,0]
    f.moulding({y:.16,mitres,profile:[[0,-.26],[.065,-.26],[.065,.215],[.02,.26],[0,.26]],colour:stone})
    f.moulding({y:3.15,mitres,profile:[[0,-.075],[.069,-.075],[.069,.075],[0,.075]],colour:red})
  }
  entry(front,'street-door',-1.73)
  light(front,'watch',.76,1.69,2.04,1.8,2)
  entry(rear,'yard-door',1.67)
  light(rear,'kitchen',-.94,1.62,1.52,1.56,2)
  light(rear,'landing',1.67,3.88,.91,1.92)
  light(rear,'yard-chamber',-.94,4.84)
  for(const k of sides)light(front,k<0?'south-room':'north-room',k*1.37,4.84)
  light(outer,'gable-light',0,4.84)
  entry(outer,'side-door',0)
  stack(lodge,1.37,eaves+rise-.26,-depth/2,3,buff)
}
