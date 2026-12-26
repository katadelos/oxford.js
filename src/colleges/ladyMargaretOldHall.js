import {retain} from '../core/placement.js'
import {Color} from 'three'
import {building} from '../architecture/building.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {gableFace} from '../architecture/gable.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {bayRange} from '../architecture/masonry/bayRange.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {archPath,section} from '../architecture/profiles.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {facingDepth as leaf} from '../core/facade.js'

const gault=material('brick','#c5b597'),stone=material('ashlar','#d7c39e')
const paint=material('paint','#e5ddc7'),slate=material('slate','#50565d')
const dress=new Color(stone.tint),brick=new Color('#baa589')
const base=-1.4,eaves=8.62,ridge=12.95
const floors=[[-.39,1.43],[1.93,2.35],[5.51,1.87]]
const courses=[1.38,4.85,8.24]
const cant=[[-2.52,0],[-1.43,1.235],[1.43,1.235],[2.52,0]]

// HE 1046698 and POX0423112. The window box sits inside the camber.
// The roll returns down both jambs and dies into the stone sill.
function sash(f,id,x,sill,height,width=1.01){
  f.opening({id,x,y:sill+height/2,width,height,kind:'sash',lights:1,rows:2,trim:paint,sill:stone})
  const draw=mouldings(f),r=width/2+.025,head=sill+height
  const path=[[x-r,sill]]
  for(let i=-2;i<=2;i++)path.push([x+r*i/2,head+.087*(1-i*i/4)])
  path.push([x+r,sill])
  section(path,[[0,-.008],[.026,.048],[.058,.048],[.102,.028],[.102,-.008]],
    (...points)=>draw(brick,...points))
}

// LMH Brown Book 2019 cover (1879 group) and p.46, Commons Old Old
// Hall -LMH.png. The shafts start on the stair cheeks, not the landing.
// Eight risers estimated against the doorway in the frontal photograph.
const landing=.91,going=.254,end=landing+7*going,porchWidth=2.57,doorAxis=-1.22
function porch(f,x){
  const g=retain(face(f,x,0),'porch'),sill=1.344,spring=3.05
  f.door({id:'entrance',x,width:1.29,height:1.96,sill,paint:'#463129',trim:'#51382c',
    paired:true,fanHeight:.68,fanlight:'round'})
  f.part('porch',{kind:'portal',x,y:2.49,width:2.58,height:4.98,projection:end})
  g.block(0,end/2,porchWidth,end)
  g.box(0,sill/2-.25,landing/2,2.46,sill+.5,landing,stone)
  for(let i=0;i<7;i++){
    const h=(7-i)*sill/8,z=landing+(i+.5)*going
    g.box(0,h/2-.282,z,2.02,h+.436,going,stone)
    g.box(0,h-.032,z+.019,2.04,.064,going+.038,stone)
  }
  const draw=mouldings(g),trace=stoneTrace(draw)
  const arch=archPath(0,spring,.91,1.17,true)
  const outline=[[-1.28,spring],[0,4.96],[1.28,spring],...arch.slice().reverse()]
  trace.plane(dress,.68,outline)
  trace.bevel(dress,outline,.68,outline,0)
  section(arch,[[0,.674],[0,.728],[.042,.76],[.073,.746],[.098,.693],[.15,.693],[.177,.68]],
    (...points)=>draw(dress,...points))
  for(const k of sides){
    const u=k*1.088
    g.box(u,1.49,.228,.378,3.12,.456,stone)
    g.box(u,.87,.56,.39,2.26,1.12,stone)
    const cheek=face(g,u,0,-pi/2),side=stoneTrace(mouldings(cheek))
    const edge=[[1.12,-.32],[1.12,1.95],[end,.65],[end,-.32]]
    side.plane(dress,.153,edge)
    side.plane(dress,-.153,edge)
    side.bevel(dress,edge,.153,edge,-.153)
    g.beam(u,1.95,1.12,u,.65,end,.32,stone)
    g.box(u,1.992,.59,.437,.117,1.18,stone)
    g.cyl(u,2.52,.604,.135,.151,.94,stone,16)
    for(const [y,r,R,h] of [[2.09,.166,.194,.078],[2.16,.14,.164,.064],[2.82,.159,.15,.063],[2.94,.201,.142,.18]])
      g.cyl(u,y,.604,r,R,h,stone,12)
    for(let i=-2;i<=2;i++){
      const a=i*.68
      g.ball(u+.165*Math.sin(a),2.948,.604+.165*Math.cos(a),.052,.093,.052,stone)
    }
    g.box(u,3.047,.537,.433,.088,.65,stone)
    g.beam(k*1.33,3.045,.65,0,5.035,.65,.14,stone)
    g.box(k*.646,4.01,.331,2.435,.083,.798,slate,0,-k*Math.atan2(1.91,1.28))
  }
}

// POX0025206 (1993) resolves four sashes per tier through the basement.
// The courses mitre round both splays. The uppermost oversails a row
// of projecting headers, below the shallow lead cap.
function gardenBay(model,f){
  const top=8.53
  f.part('canted',{kind:'bay',x:0,y:(base+top)/2,width:5.04,height:top-base,
    projection:1.235,frontWidth:2.86,lights:2,returnLights:1})
  const {back,atDepth}=bayRange(model,f,cant,top,(g,j)=>{
    for(const [i,[s,h]] of floors.entries()){
      if(j===1)for(const k of sides)sash(g,'pair-'+i+'-'+(k+1)/2,k*.695,s,h,1.01)
      else sash(g,'return-'+i,0,s,h,.916)
    }
    const n=Math.round(g.w/.19)
    for(let i=0;i<n;i++)g.box(g.w*((i+.5)/n-.5),8.104,.037,.093,.127,.088,gault)
  },{id:'garden-cant',previous:[-2.99,0],next:[2.99,0]})
  loft(f,brick,[base,top].map(y=>back.map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  const rim=atDepth(-.113)
  loft(f,new Color('#716e69'),[top-.039,top+.036].map(y=>rim.map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  f.footprintPolygon(cant)
  f.obstacle(0,.6175,2.86,1.235)
  for(const k of sides)f.obstacle(k*1.94,.588,1.64,.09,k*Math.atan2(1.235,1.09))
}

function dormer(model,p,wings,name,x,z,sign){
  const pitch=(ridge-eaves)/5.4
  const foot=eaves+.34*pitch,top=foot+1.52,rise=1.08
  const plane=face(p,x,z-sign*.34,sign>0?0:pi)
  const g=model.elevation(name+'-dormer',plane,{width:1.68,base:foot,top:top+rise,wall:paint})
  gableFace(g,{width:1.68,base:foot,eaves:top,rise,wall:paint})
  g.opening({id:'attic',kind:'sash',x:0,y:foot+.79,width:1.26,height:1.25,lights:2,rows:2,trim:paint,sill:paint})
  const run=(top+rise-foot)/pitch,draw=mouldings(g),cover=new Color(slate.tint)
  wings.push({x,z:z-sign*(.27+run/2),width:run+.19,depth:1.68,y:top,rise,yaw:pi/2})
  for(const k of sides){
    draw(cover,[k*.84,foot,0],[k*.84,top,0],[k*.84,top,-1.52/pitch])
    g.beam(k*.91,top-.056,.114,0,top+1.144,.114,.13,paint)
    g.beam(0,top,.07,k*.479,top+.527,.07,.09,paint)
  }
  g.beam(0,top,.07,0,top+rise,.07,.091,paint)
}

export function oldHall(p){
  const left=doorAxis-porchWidth/2,right=doorAxis+porchWidth/2
  const gardenCant=cant.map(([x,z])=>[x-4.11,z+6.15])
  const model=building(face(p,0,-6.15,pi),{
    id:'lady-margaret/old-hall',width:14.2,depth:12.3,base,eaves,wall:gault,
    period:1898,roof:{cover:slate,rise:ridge-eaves},
    source:'HE 1046698, POX0089595, POX0423112, POX0025206, LMH Brown Book 2019 pp. cover and 46',
    inferred:'Recesses, end openings, steps, roof pitches and stack sections estimated from the views.',
    outline:[[-7.1,-5.16],[-2.84,-5.16],[-2.84,-4.65],
      [left,-4.65],[left,-4.65-end],[right,-4.65-end],[right,-4.65],[1.52,-4.65],[1.52,-6.15],
      [7.1,-6.15],[7.1,6.15],...gardenCant.slice().reverse(),
      [-7.1,6.15]].map(q=>p.survey(...q))
  })
  // The long ridge meets two unequal pairs of cross roofs. End their
  // ridges inside the main slope and cut the four valleys together.
  const wings=[{z:.75,width:14.2,depth:10.8,y:eaves,rise:ridge-eaves}]
  function wing(id,left,right,z,rise){
    const sign=Math.sign(z),x=sign*(left+right)/2,width=right-left
    const g=model.elevation(id,face(p,x,z,sign>0?0:pi),{width,top:eaves+rise})
    gableFace(g,{width,base,eaves,rise,wall:gault})
    const length=Math.abs(z-.75)
    wings.push({x,z:(z+.75)/2+sign*.054,width:length+.108,depth:width,y:eaves,rise,yaw:pi/2})
    for(const k of sides)g.beam(k*width/2,eaves,.047,0,eaves+rise,.047,.114,slate)
    sash(g,'attic',0,9.06,1.36,.95)
    return g
  }
  function core(x,z,width,depth){
    p.block(x,z,width,depth)
    p.box(x,(base+eaves)/2,z,width-2*leaf,eaves-base,depth-2*leaf,gault)
  }
  core(0,.75,14.2,10.8)
  const three=wing('front',-7.1,-1.52,-6.15,3.95)
  const two=wing('approach-west',2.84,7.1,-5.16,3.37)
  // Extend only the two front wings. The exposed cheeks return to the
  // recessed stair with the same bands as the fronts.
  for(const [id,k,w,d] of [['east',1,5.58,1.5],['west',-1,4.26,.51]]){
    const x=k*(7.1-w/2),z=-4.65-d/2
    p.block(x,z,w,d)
    p.box(x,(base+eaves)/2,z+leaf,w-2*leaf,eaves-base,d,gault)
    model.elevation(id+'-cheek',face(p,k*(7.1-w),z,-k*pi/2),{width:d,skin:true})
    const depth=10.8+d
    const end=model.elevation(id+'-end',face(p,k*7.1,.75-d/2,k*pi/2),{width:depth-2*leaf,skin:true})
    p.gable(k*(7.1-leaf/2),eaves,.75,leaf,ridge-eaves,10.8,gault)
    if(k===1){
      sash(end,'side-ground',5.03,2.1,2.02,.82)
      sash(end,'side-upper',5.03,5.51,1.87,.82)
    }
  }
  const stair=model.elevation('approach',face(p,-.66,-4.65,pi),{width:4.36,skin:true})
  for(const [i,[s,h]] of floors.entries()){
    for(const x of i===0?[-.8,.8]:[-1.69,0,1.69])sash(three,'room-'+i+'-'+x,x,s,h)
    for(const x of [-.75,.75])sash(two,'room-'+i+'-'+x,x,s,h,.957)
  }
  sash(stair,'half-landing',-1.183,3.64,1.03,.757)
  sash(stair,'upper-landing',-.78,5.94,1.13,.815)
  porch(stair,-.66-doorAxis)
  dormer(model,p,wings,'approach',.12,-4.65,-1)

  // POX0089595 (1895) confirms the garden gables and projection.
  // Benson, Life and Letters of Maggie Benson (1917), facing p.47,
  // shows three tall sashes below a pair in the eastern gable.
  const bay=wing('garden-west',-7.1,-1.12,6.15,4.09)
  const rooms=wing('garden-east',1.61,7.1,6.15,3.84)
  const centre=model.elevation('garden',face(p,.245,6.15),{width:2.73,skin:true})
  // Three projecting brick courses turn from the entrance recess
  // round the west end and the two splays, stopping at the stair link.
  const paths=[[[7.1,-6.15],[1.52,-6.15],[1.52,-4.65]],
    [[-2.84,-4.65],[-2.84,-5.16],[-7.1,-5.16],[-7.1,6.15],...gardenCant,[7.1,6.15]]]
  for(const path of paths)for(const y of courses)course(p,brick,path.map(([x,z])=>[x,y,z]),
    [[0,-.072],[.056,-.072],[.056,.07],[.089,.07],[.089,.109],[0,.137]])
  gardenBay(model,bay)
  for(const [i,[s,h]] of floors.entries()){
    sash(centre,'room-'+i,-.12,s,h,1.13)
    for(const x of i===1?[-1.41,0,1.41]:[-1.41,1.41])sash(rooms,'room-'+i+'-'+x,x,s,h)
  }
  dormer(model,p,wings,'garden',.245,6.15,1)
  for(const [f,x] of [[centre,1.22],[three,2.62],[bay,-2.741]])
    downpipe(f,{path:[[x,eaves-.283,.14],[x,.152,.14],[x,.025,.26]],radius:.045})
  const openings=[[-6.56,.74,1.72,pi/2,13.8],[.47,.75,1.81,0,13.94],[6.5,.75,1.53,pi/2,13.66]]
    .map(([x,z,width,yaw,top])=>roofStack(p,{x,z,width,yaw,top,flues:4,base:eaves-.28,
      shoulder:10.4,sill:top-.91,colour:new Color(gault.tint)}))
  roofPlanes(p,{wings,openings,colour:slate,thickness:.089})
}
