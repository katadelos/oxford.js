import {placed,retain} from '../core/placement.js'
import {panels} from '../core/facade.js'
import {material} from '../architecture/materials.js'
import {face,sides,pi} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,samples} from '../architecture/geometry/surfaces.js'
import {halfCurtain,gasPendant,picture,teaTable,writingDesk} from '../architecture/sittingRoom.js'
import {upperBoards} from '../architecture/millFloor.js'
import {chair} from '../architecture/furnishings.js'
import {stairs,balustrade} from '../architecture/circulation/stairs.js'

const oak=material('wood','#784f31'),shadow=material('wood','#462f21'),brass=material('brass','#cd9f61')
const plaster=material('paint','#e1cfa9'),green=material('paint','#72816c')
const rendered=material('paint','#b89d70'),ivory=material('paint','#f6e6c4')

// The main chamber fits 52 by 26 feet clear after allowing c. 18-inch
// masonry. Back the bond with the same cuts on all four walls, including
// the two reveals visible from the entrance to the court.
function lining(f,top,depth,colour){
  const holes=[],cut=f.cut
  f.cut=(x,y,w,h)=>{
    holes.push({left:x-w/2,right:x+w/2,bottom:y-h/2,head:y+h/2})
    return cut(x,y,w,h)
  }
  const p=retain(f,'lime-lining'),span=f.w-(f.facing.left+f.facing.right||.688)
  f.beforeBatch(()=>panels(span,-.308,top,holes,(x,y,w,h)=>p.box(x,y,-depth+.068,w,h,.136,colour)))
}

// A blotter, cut to the width of the pen rest. Its edge stops
// short of the ledger opened on the other half of the desk.
export function ledgerDesk(f,x,z,yaw){
  const p=retain(face(f,x,z,yaw),'desk')
  writingDesk(p,0,0,0)
  p.box(.384,.786,.271,.382,.006,.153,material('paint','#a19972'))
}

function deck(f,w,d,y){
  const n=Math.ceil(d/.237),step=d/n
  for(let i=0;i<n;i++)f.box(0,y-.079,-(i+.5)*step,w,.158,step,upperBoards[i%upperBoards.length])
}

function rail(f,w,d,y){
  const a=w/2-.47,b=d-.447
  const path=[[-a,y,-.447],[-a,y,-b],[a,y,-b],[a,y,-.447]]
  course(f,oak,path,profile(-.033).projection(.078).astragal(.013).fillet(.073).points,{range:185})
}

function landing(f,d,level,top){
  const t=retain(f,'stairwell')
  stairs(placed(t,0,-4.812,0,.155),{style:'dogleg',rise:level-.155,count:26,width:1.493,run:4.243,
    railStyle:'wood',colour:'#95643d',railColour:'#633b23',scroll:true})
  for(const k of sides)t.box(k*2.581,level-.131,-d/2,1.952,.262,d-.766,oak)
  t.box(0,level-.131,-1.553,3.24,.262,2.274,oak)
  for(const k of sides){
    balustrade(t,{path:[[k*1.694,level,-2.704],[k*1.694,level,-8.419]],style:'wood'})
    gasPendant(f,2.516*k,-2.271,top,top-1.513)
    picture(f,k*2.513,6.331,-d+.456,2+k,1.38,7.994)
  }
  gasPendant(f,0,-3.314,top,6.394)
  // High diagonal of the stair stringer seen from the side light.
  t.beam(-1.604,.158,-2.654,-1.604,level/2,-6.999,.163,shadow)
  t.beam(1.604,level,-2.654,1.604,level/2,-6.999,.163,shadow)
  t.box(0,level-.177,-2.684,3.413,.332,.079,shadow)
  for(const k of sides){
    const p=placed(f,k*2.566,-4.942,k*pi/2,.155)
    chair(p,0,0,1,'oak')
  }
}

function waiting(f,d,y,height){
  const g=placed(f,0,0,0,y)
  teaTable(g,0,-2.273,.216,1)
  picture(g,0,2.176,-d+.459,2,1.547,2.953)
  gasPendant(g,.607,-2.328,height,2.146)
  for(const k of sides){
    const p=face(g,k*1.942,-4.677,-k*pi/2)
    chair(p,0,0,2,'oak')
  }
}

function robing(f,d,y,height){
  const g=placed(f,0,0,0,y)
  ledgerDesk(g,-2.351,-2.983,.167)
  for(const k of sides){
    const t=retain(g,'hat-rail')
    t.box(k*2.327,1.788,-d+.496,4.493,.164,.083,oak)
    for(let j=-4;j<=4;j++){
      const x=k*2.327+j*.482
      t.beam(x,1.796,-d+.512,x,1.847,-d+.631,.029,brass)
      t.ball(x,1.847,-d+.631,.031,.028,.029,brass)
    }
    gasPendant(g,k*2.376,-3.191,height,2.308)
  }
  g.box(1.24,1.383,-5.126,3.447,2.766,.089,green)
  for(let j=-1;j<=1;j++)chair(face(g,1.252*j+1.227,-5),0,0,j+1,'hotel')
}

// Lodgings under the lodge are an interpretation of the additional
// accommodation reported in 1865. Trade prints and furniture follow
// the other hotel rooms. None of the individual fittings is identified.
function rooms(f,d,h){
  const p=retain(f,'hotel-divisions')
  for(const x of [-4.77,-1.59,1.59,4.77])p.box(x,h/2,-3.517,.134,h,6.197,rendered)
  p.box(0,h/2,-6.635,f.w-.92,h,.094,green)
  for(let i=-2;i<=2;i++){
    const x=i*3.18
    gasPendant(f,x,-2.664,h-.158,2.754)
    picture(f,x,2.119,-6.589,i+2,1.093,3.194)
    const t=placed(f,x,0,0,.155)
    if(i===-1||i===2)ledgerDesk(t,0,-2.328,i*.076)
    else teaTable(t,0,-1.722,i*.22,i+2)
    if(i%2===0)halfCurtain(face(f,0,-.341),x,.982,1.471,.813)
  }
}

// Draw the curtain back into the reveal at the centre tie. The rod,
// hem and the trailing edge each follow the width of the actual bay.
export function curtains(f,x,b,t,w,colour){
  const p=retain(f,'drapes'),d=-.613
  p.cyl(x,t,d,.016,.016,w+.596,brass,10,pi/2)
  for(const k of sides){
    const u=x+k*(w/2+.231)
    p.beam(u,t,d,u,t,-.437,.046,brass)
    p.ball(u+k*.068,t,d,.036,.034,.036,brass)
    const strip=(v,offset=0)=>samples(27,s=>{
      const tie=Math.exp(-((v-.61)**2)/.027),span=w*(.247-.167*tie+.055*v)
      const a=8*pi*s+.56*v
      return [x+k*(w/2+.148-span*s),t-.011-v*(t-b-.022)-.019*v*Math.sin(a/2),
        d+(.054-.032*tie)*Math.sin(a)-.061*tie+offset]
    })
    loft(f,colour,samples(14,u=>strip(u)),{closed:false,range:185})
    loft(f,brass,[strip(.598,.006),strip(.628,.006)],{closed:false,range:185})
  }
}

export function interior({front:f,rear,ends},id,d,top){
  const level={robing:3.631,waiting:4.087,stair:4.593,lodge:4.593}[id]
  const lodge=id==='lodge'
  for(const side of [f,rear])lining(side,top,.457,lodge?plaster:rendered)
  for(const k of sides)lining(ends[k],top,.48,lodge?plaster:green)
  // Closed street doors and no public route inside the Clarendon.
  f.obstacle(0,-d/2,f.w,d)
  const room=placed(f,0,0,0,0)
  deck(room,f.w-.633,d-.316,.155)
  rail(f,f.w,d,1.073)
  if(id!=='stair')deck(room,f.w-.673,d-.316,level)
  if(lodge){
    rooms(f,d,level)
    return
  }
  f.box(0,top-.058,-d/2,f.w-.67,.126,d-.66,ivory)
  if(id==='stair')landing(f,d,level,top-.121)
  else{
    rail(f,f.w,d,level+.923)
    if(id==='waiting'){
      waiting(f,d,.155,level-.316)
      const p=placed(f,0,0,0,level)
      ledgerDesk(p,0,-2.301,-.135)
      gasPendant(p,0,-3.18,top-level-.121,2.132)
      for(const x of [-1.24,1.24])curtains(f,x,1.019,3.43,1.28,material('paint','#7c4936'))
    }else{
      robing(f,d,.155,level-.316)
      waiting(f,d,level,top-level-.121)
      for(const x of [-3.63,-1.21,3.57])halfCurtain(face(f,0,-.341),x,1.066,1.215,.698)
    }
  }
}
