import {placed,retain} from '../core/placement.js'
import {panels,facingDepth} from '../core/facade.js'
import {clearPane} from './plateGlass.js'
import {sides} from './range.js'
import {floorboards,loadingBoards,loadingSill} from './millFloor.js'
import {layPaving} from '../survey/flagstones.js'

const lime='#d2cbb6',wood='#695140',iron='#393c37'
const casing={ornament:iron}

// Back the outer masonry in limewash. Both layers use the measured
// apertures, including doors in a rear elevation or lights in a gable.
function line(f,base,top){
  const cut=f.cut,holes=[]
  f.cut=(x,y,w,h)=>{
    const bottom=Math.max(base,y-h/2),head=Math.min(top,y+h/2)
    if(bottom<head)holes.push({left:x-w/2,right:x+w/2,bottom,head})
    return cut(x,y,w,h)
  }
  f.beforeBatch(()=>panels(f.w,base,top,holes,(x,y,w,h)=>
    f.box(x,y,-facingDepth-.12,w,h,.24,lime)))
}

export function workroomLight(f,{x,y,width,height,rows}){
  clearPane(f,x,y,width,height)
  f.box(x,y-height/2-.035,-.31,width+.15,.076,.33,'#b3a68b')
  for(let j=1;j<rows;j++)
    f.box(x,y+(j/rows-.5)*height,-.157,width,.024,.032,casing)
}

function entrance(f,id,x,door,base,level,plinthDepth){
  const {width:w,length}=door,h=2.48,dy=door.level-level
  f.cut(x,base+h/2,w,h)
  f.part(id,{kind:'passage',x,y:base+h/2,width:w,height:h})
  f.box(x,base+h+.114,-.103,w+.38,.227,.52,wood)
  // Apron slopes down into the yard. Tuck a thick lower edge into
  // the ground even where the existing bank falls away underneath.
  const angle=-Math.atan2(dy,length)
  f.box(x,base+dy/2-.25/Math.cos(angle),length/2,w+.21,.32,Math.hypot(length,dy),'#78664f',0,0,angle)
  // Inferred loading flags. Follow the same plane as the hand cart
  // right to the door. Keep the through stone under the two jambs.
  const data=[],beds=Math.max(1,Math.round(length/.74)),width=w+.24
  function corner(t,z){
    data.push(x+width*(t-.5),base+dy*z/length,z)
  }
  for(let i=0;i<beds;i++){
    const cuts=i%2?[0,.20,.5,.8,1]:[0,.34,.66,1]
    const z=length*i/beds,Z=length*(i+1)/beds
    for(let j=1;j<cuts.length;j++){
      corner(cuts[j-1],z);corner(cuts[j],z)
      corner(cuts[j],Z);corner(cuts[j-1],Z)
      data.push((i*5+j*3)%8)
    }
  }
  layPaving(f,data)
  if(dy<-.24){
    // Masonry foundation under the high side of long aprons.
    const n=Math.ceil(length)
    for(let i=0;i<n;i++){
      const h=base+dy*(i+1)/n-.07
      f.box(x,h-.65,(i+.5)*length/n,w+.19,1.3,length/n,'#968c79')
    }
  }
  // Carry the strap round a pintle above the projecting foot. Neither
  // folded leaf nor hinge intrudes into the measured loading opening.
  const pivot=retain(f,id+'-pintles'),z=plinthDepth+.064
  for(const k of sides){
    const leaf=Math.min(w/2,(f.w/2-k*x-w/2)-.21),u=x+k*(w+leaf)/2
    f.box(u,base+h/2,z,leaf,h-.09,.11,wood)
    for(const j of sides){
      const a=x+k*(w/2+.041),y=base+h/2+j*.79
      f.box(u,y,z+.069,leaf,.12,.058,iron)
      pivot.box(a,y-.087,(z+.056)/2,.072,.082,z+.084,iron)
      pivot.cyl(a,y-.005,z+.067,.037,.037,.205,iron,8)
    }
    f.beam(u-.44*leaf,base+h/2-k*.75,z+.072,u+.44*leaf,base+h/2+k*.75,z+.072,.089,'#795f46')
  }
}

// Square suspended lights under a folded cap, after Taunt POX0117025.
function pendant(f,x,y,z,top){
  f.cyl(x,(y+top)/2,z,.019,.019,top-y,casing,5)
  f.cyl(x,y+.17,z,.05,.204,.093,casing,4,0,0,Math.PI/4)
  f.cyl(x,y,z,.183,.121,.25,{pendant:'#ffe1a4'},4,0,0,Math.PI/4)
  f.box(x,y-.14,z,.19,.038,.19,casing)
  for(const i of sides)for(const j of sides)
    f.beam(x+i*.086,y-.129,z+j*.086,x+i*.13,y+.126,z+j*.13,.021,casing)
}

export function workroom(range,{depth:d,bays,wall,eaves,levels=1,floor:storeyHeight,workroom:room,plinthDepth=0}){
  const {level,doors,ceiling,lamps,upstairs,highestLamp=Infinity}=room
  const {front,rear,ends}=range,w=front.w,base=level-front.datum,top=upstairs?eaves-.24-base:ceiling
  const floor=placed(front,0,0,0,base)
  // Keep the survey footprint for infill while obstacles follow the
  // actual piers. Number rear openings in the common floor frame.
  for(const f of [front,rear]){
    line(f,base,base+top)
    const back=f===rear,k=back?-1:1
    let edge=-w/2
    for(const door of doors.filter(d=>d.rear===back).sort((a,b)=>k*(a.x-b.x))){
      const x=k*door.x,left=x-door.width/2
      f.obstacle((edge+left)/2,-.2,left-edge,.4)
      entrance(f,'entry-'+door.bay,x,door,base,level,plinthDepth)
      edge=x+door.width/2
    }
    f.obstacle((edge+w/2)/2,-.2,w/2-edge,.4)
  }
  for(const k of sides){
    if(ends[k])line(ends[k],base,base+top)
    else floor.box(k*(w/2-.2),top/2,-d/2,.4,top,d-.32,wall)
    floor.obstacle(k*(w/2-.2),-d/2,.4,d)
  }
  const thick=base+1.42
  floor.box(0,-thick/2-.024,-d/2,w,thick-.048,d-.32,'#655749')
  const n=Math.ceil((d-.8)/.225),step=(d-.8)/n
  for(let i=0;i<n;i++){
    const end=(w-.79)/2
    let left=-end,seat=left+1.22*(2+i%3)
    for(let j=0;left<end;j++,seat+=4.88){
      const right=seat<end-1.22?seat:end
      const at=-.4-step*(i+.5)
      const loading=doors.some(({x,z,width})=>Math.abs(z-at)<1.8&&x+width/2>left&&x-width/2<right)
      const boards=loading?loadingBoards:floorboards
      floor.box((left+right)/2,-.024,at,right-left-.003,.048,step-.003,
        boards[(i+Math.floor(i/6)+3*j)%boards.length])
      left=right
    }
  }
  for(const {x,z,width,rear} of doors)
    floor.box(x,-.054,z+(rear?.2:-.2),width,.108,.4,loadingSill,rear?Math.PI:0)
  if(!upstairs){
    floor.box(0,ceiling-.035,-d/2,w-.75,.07,d-.75,'#998872')
    for(let z=.57;z<d-.4;z+=.446)floor.box(0,ceiling-.132,-z,w-.75,.136,.092,lime)
  }
  const supports=retain(floor,'mill-columns')
  for(let i=1;i<bays;i++){
    const x=w*(i/bays-.5)
    floor.box(x,ceiling-.274,-d/2,.234,.176,d-.75,lime)
    for(const z of [-.57,.57-d]){
      floor.cyl(x,(ceiling-.36)/2,z,.079,.092,ceiling-.36,iron,8)
      supports.cyl(x,.129,z,.117,.152,.258,iron,8)
      supports.cyl(x,ceiling-.471,z,.19,.084,.231,iron,8)
      floor.obstacle(x,z,.28,.28)
    }
  }
  for(let i=0;i<(upstairs?levels:1);i++){
    const h=i?i*storeyHeight:0,soffit=Math.min(h+ceiling,top)
    for(const [x,y,z] of lamps)pendant(floor,x,Math.min(h+y,soffit-.26,highestLamp),z,soffit)
  }
  return floor
}
