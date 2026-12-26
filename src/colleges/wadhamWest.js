import {retain} from '../core/placement.js'
import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {gableFace} from '../architecture/gable.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {portals} from '../architecture/portal.js'
import {battlement,gothicOrder} from '../architecture/gothic/orders.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {profiledSupport,mouldings} from '../architecture/nearby.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {quarterRoll} from '../architecture/profiles.js'
import {facingDepth} from '../core/facade.js'

// 1904 court and roof line from POX0099467. The later Minn view POX0065790
// retains the paired shafts either side of the gate and the two-light pairs
// bracketing a triple on each wing. RCHME Oxford, Wadham, West Range and
// plan (also POX0066128) for stair interruptions, facets and gatehall.
const ash='#c6ae88',light='#e2cda7',drab='#a08b6e',slate='#796f62'
const wall=material('ashlar',ash),trim=material('ashlar',light)
const depth=7.7,eaves=10.44,rise=3.71,halfTower=3.8
const levels=[{y:1.94,height:1.56},{y:5.19,height:1.76},{y:8.54,height:1.53}]
const strings=[1,3.41,6.76,10.29]
const record={
  period:1904,wall,depth,
  source:'OHC POX0099467, POX0065790, RCHME Oxford, Wadham College, West Range and plan.',
  inferred:'Heights, corbel and vault sections, back roof, stack depths and obscured stair lights.'
}

function parapet(f,width,y,count,high=1.03,low=.6,d=.32){
  battlement(f,{from:[-width/2,y],to:[width/2,y],count,high,low,depth:d,stone:ash,trim:light})
}

// Four cones spring from the re-entrant corners between the arch orders.
// Run each rib on the same quarter ellipse as its web. The free quadrants
// leave a square of level stone between their crowns for the pendant panel.
function fanVault(f,r,spring,top){
  const stone=new Color(ash)
  for(const i of sides)for(const j of sides){
    const at=(a,y,u)=>[i*(r-u*Math.cos(a)),y,j*(r-u*Math.sin(a))]
    const web=profiledSupport(f,(y,u)=>Array.from({length:17},(_,n)=>at(n*pi/32,y,u)))
    const curve=Array.from({length:13},(_,n)=>{
      const a=n*pi/24
      return [spring+(top-spring)*Math.sin(a),r*(1-Math.cos(a))]
    })
    web(stone,curve)
    for(let n=0;n<=8;n++){
      const angle=n*pi/16
      const path=curve.map(([y,u])=>at(angle,y-.023,u+.023))
      sweep(f,new Color(light),path,[[-.052,-.037],[.052,-.037],[.041,.024],
        [.018,.048],[-.018,.048],[-.041,.024]],{up:[i*Math.cos(angle),0,j*Math.sin(angle)],closed:true})
    }
    f.cyl(i*r,spring-.12,j*r,.16,.085,.24,light,10)
    f.ball(i*.46,top-.13,j*.46,.093,.184,.093,light)
    f.box(i*.46,top-.048,0,.078,.103,.94,light)
    f.box(0,top-.048,j*.46,.94,.103,.078,light)
  }
  f.cyl(0,top-.065,0,.402,.34,.188,light,20)
  f.cyl(0,top-.177,0,.276,.255,.066,drab,18)
}

// The transom is the meeting rail of the lower lights and a continuous
// pierced head. Carry the four mullion stations straight up from below.
function trefoils(f,x,y,width,height,span){
  const lights=span>2?4:1,step=width/lights
  const stone=stoneTrace(mouldings(f,760)),glass=stoneTrace(glassFaces(f,761))
  const holes=[]
  for(let j=0;j<lights;j++){
    const u=x+(j-(lights-1)/2)*step,r=step/2-.06
    holes.push([[u-r,y+.049],...cuspedHead(u,y+height-.36,r,.27),[u+r,y+.049]])
  }
  const trim=new Color(light)
  stone.plane(trim,0,[[-span/2,y],[span/2,y],[span/2,y+height],[-span/2,y+height]],holes)
  for(const hole of holes){
    const lip=insetContour(hole,.021)
    stone.bevel(trim,hole,0,lip,-.043)
    stone.bevel(new Color(ash),lip,-.043,lip,-.12)
    glass.plane(new Color('#45515a'),-.12,lip)
    diamondQuarries(f,lip,{z:-.11,pitch:.198,range:135})
  }
}

function gateOriel(f){
  const base=5.32
  // The throat is narrower than the label. A broad cove throws the
  // soffit forward until it picks up all three faces of the oriel.
  const ring=(y,w,d)=>[[-w-.61*d,y,0],[-w,y,d],[w,y,d],[w+.61*d,y,0]]
  profiledSupport(f,ring)(new Color(light),[
    [4.62,1.41,.01],[4.62,1.41,.32],[4.72,1.41,.37],[4.77,1.36,.32],
    ...quarterRoll([4.78,1.36,.32],[5.16,1.22,.92]),[5.21,1.27,.99],
    [5.29,1.27,.99],[base,1.22,.92]
  ])
  const facets=f.bay({id:'oriel',width:3.56,frontWidth:2.44,projection:.92,
    joinery:'square',lights:4,returnLights:1,bars:0,rows:4,base,top:9.24,
    head:{height:1.33,recess:.12,draw:trefoils},y:6.765,height:1.39,trim,surround:wall,courses:[5.9,9.07]})
  for(const b of facets)parapet(b,b.w,9.24,b===facets[0]?3:1,.64,.29,.19)
}

function tower(p,portal,order){
  const width=2*halfTower,top=15.1
  const model=building(p,{...record,id:'wadham/gate',width,eaves:top,
    joins:[{to:'wadham/west/south',straight:true}]})
  const radius=1.63,spring=2.69,height=3.86
  const vault=face(p,0,-depth/2)
  const abutment=halfTower-radius
  for(const k of sides){
    const x=k*(radius+abutment/2)
    vault.box(x,1.3,0,abutment,5.12,depth-2*facingDepth,wall)
    vault.block(x,0,abutment,depth)
  }
  vault.box(0,(height+top)/2,0,width,top-height,depth-2*facingDepth,wall)
  vault.box(0,top+.036,0,width,.096,depth,'#727270')
  fanVault(retain(vault,'gatehall'),radius,spring,height)
  for(const k of sides){
    const b=model.elevation(k>0?'front':'court',face(p,0,k>0?0:-depth,k>0?0:pi),{base:-1.26,skin:true})
    b.cut(0,1.3,2*radius,5.12)
    if(k<0)for(const sign of sides){
      for(const [j,t] of levels.entries())stoneLight(b,'stair-'+sign+'-'+j,sign*3.05,t.y,.56,t.height,1,0)
    }
    for(const y of strings){
      const reach=y>4?1.78:2.02
      for(const sign of sides)b.box(sign*(halfTower+reach)/2,y,.045,halfTower-reach,.143,.235,light)
    }
    b.part('gatehall',{kind:'vault',x:0,y:(spring+height)/2,width:2*radius,height:height-spring,depth:2*radius})
    portal(b,{id:'arch',width:2*radius,height,spring,depth:depth/2-radius,gates:k>0})
    for(const sign of sides){
      b.box(sign*1.98,2.03,.079,.17,4.88,.32,light)
      b.box(sign*1.98,.23,.11,.34,1.19,.38,drab)
      b.box(sign*1.98,4.21,.16,.22,.49,.31,light)
    }
    b.box(0,4.4,.119,4.22,.17,.39,light)
    b.box(0,4.54,.143,4.34,.12,.47,drab)
    b.box(0,4.13,.25,.31,.55,.23,light)
    gateOriel(b)
    order.window(b,{id:'muniments',width:2.62,sill:10.08,height:2.84,rise:.12,
      jamb:.098,mullion:.116,design:{lights:Array(4).fill({tiers:[{head:1.31},{rise:.27,cusps:3}]})}})
    b.box(0,13.04,.106,3.01,.144,.31,light)
    const mullion=retain(b,'muniments')
    mullion.cyl(0,11.46,.036,.089,.089,2.74,light,8)
    for(const h of [10.12,12.8])mullion.box(0,h,.083,.24,.162,.206,light)
    const side=face(vault,k*halfTower,0,k*pi/2)
    for(const [a,w] of [[b,width],[side,depth]]){
      a.box(0,top-.07,.019,w+.34,.23,.37,light)
      a.box(0,top-.237,.021,w+.19,.12,.25,drab)
      parapet(a,w,top,6,1.46,1)
    }
  }
  const turret=face(p,-2.67,-depth+1.13)
  turret.box(0,15.78,0,2.29,4.14,2.29,wall)
  turret.box(0,17.81,0,2.54,.19,2.54,light)
  for(let j=0;j<4;j++)parapet(face(face(turret,0,0,j*pi/2),0,1.145),2.29,17.88,3,.82,.43)
  turret.cyl(-.95,18.48,-.95,.037,.045,4.22,'#48423b',6)
}

export function wadhamWest(s){
  const p=face(s,-28.8,1.14,-pi/2)
  const portal=portals({stone:ash,trim:light})
  const order=gothicOrder(p,{stone:ash,trim:light,edge:drab})
  tower(p,portal,order)
  for(const k of sides)wing(p,k,portal,order)
  order.finish()
}

// The three lights stay centred between the flues. The pairs beyond
// are separated by the spine partitions visible on the inventory plan.
const parks=[[4.95,2],[7.27,2],[10.7,3],[14.4,2],[16.75,2],[19.56,2]]
const court=[[6.14,3],[9.94,0],[13.91,3],[17.93,2]]
function belts(f,a,b,stair){
  for(const y of strings){
    const runs=y===1&&stair?[[a,stair-.78],[stair+.78,b]]:[[a,b]]
    for(const [l,r] of runs){
      f.box((l+r)/2,y,.045,r-l,.143,.235,light)
      f.box((l+r)/2,y-.104,.033,r-l,.065,.162,drab)
    }
  }
}

function terminal(f,x,w){
  const g=face(f,x,.025)
  gableFace(g,{width:w,base:eaves,eaves,rise,wall})
  const garret=f.elevation('gable',g,{width:w,base:eaves,top:eaves+rise,wall})
  stoneLight(garret,'attic',0,11.99,1.81,1.26,3,0)
  for(const i of sides)g.beam(i*w/2,eaves,.082,0,eaves+rise+.09,.082,.181,light)
  g.cyl(0,14.37,.075,.091,.177,.59,light,8)
  g.ball(0,14.73,.075,.127,.165,.127,light)
  const bay=f.bay({id:'chambers',x,width:4.07,frontWidth:2.74,projection:1.03,
    joinery:'square',lights:4,returnLights:1,bars:0,base:-.95,top:10.29,
    tiers:levels,trim,surround:wall,courses:strings})
  for(const b of bay)parapet(b,b.w,10.36,b===bay[0]?3:1,.93,.48,.21)
  f.footprintPolygon([[x-2.035,0],[x-1.37,1.03],[x+1.37,1.03],[x+2.035,0]])
  f.obstacle(x,.5,3.54,1.03)
}

function wing(p,k,portal,order){
  const north=k<0,end=north?26.64:26.96,visible=north?17.64:19.46
  const centre=(end+halfTower)/2,width=end-halfTower
  const f=face(p,k*centre,0)
  const model=building(f,{...record,id:north?'wadham/west/north':'wadham/west/south',
    width,eaves,roof:{rise,cover:slate},joins:north?[{to:'wadham/gate',straight:true}]:[]})
  const reserve=north?0:facingDepth
  f.box(-reserve/2,eaves/2-.71,-depth/2,width-reserve,eaves+1.42,depth-2*facingDepth,wall)
  f.block(0,-depth/2,width,depth)
  const front=model.elevation('front',f,{base:-1.42,skin:true})
  const rear=model.elevation('court',face(f,0,-depth,pi),{base:-1.42,skin:true})
  if(!north){
    // The outer wall turns south at the last gable. Three cuts on the
    // RCHME ground plan, one narrow light nearest the forecourt.
    const side=model.elevation('south',face(f,width/2,-depth/2,pi/2),{
      width:depth-2*facingDepth,base:-1.42,skin:true})
    for(const [x,n] of [[-2.94,1],[-.74,2],[1.84,3]]){
      for(const [j,t] of levels.entries())stoneLight(side,'end-'+x+'-'+j,x,t.y,
        [0,.56,1.18,1.86][n],t.height,n,0)
    }
    belts(side,-depth/2,depth/2)
  }
  const station=u=>k*(u-centre)
  for(const [u,n] of parks){
    const x=station(u)
    for(const [j,t] of levels.entries()){
      order.window(front,{id:'room-'+u+'-'+j,x,sill:t.y-t.height/2,width:n===3?1.86:1.18,
        height:t.height,rise:.109,jamb:.08,mullion:.11,pitch:.23,
        design:{lights:Array(n).fill({rise:.177})}})
    }
  }
  for(const [u,n] of court){
    if(u>visible)continue
    const x=-station(u)
    for(const [j,t] of levels.entries()){
      if(n||j)stoneLight(rear,'set-'+u+'-'+j,x,t.y,n===3?1.86:1.18,t.height,n||2,j===1?1:0)
      else{
        rear.cut(x,.79,1.18,3.24)
        portal(rear,{id:'stair',x,width:1.18,height:2.41,spring:2.03})
        rear.box(x,2.84,.088,2.09,.118,.29,light)
        rear.box(x,.07,.226,1.66,.14,.468,drab)
      }
    }
  }
  // At the NW turn the Warden's Lodging takes the last single bay.
  const rearLimits=[-station(halfTower),-station(visible)].sort((a,b)=>a-b)
  belts(rear,...rearLimits,-station(9.94))
  const gateEnd=station(halfTower),tip=station(end),endWidth=north?6.26:6.52
  const bay=tip-k*endWidth/2
  belts(front,-width/2,bay-2.035)
  belts(front,bay+2.035,width/2)
  terminal(front,bay,endWidth)
  const span=width-endWidth
  parapet(face(front,gateEnd+k*span/2,.029),span,eaves,11)
  parapet(face(rear,(rearLimits[0]+rearLimits[1])/2,.029),visible-halfTower,eaves,north?9:10)
  const openings=[]
  for(const u of [8.96,12.69]){
    const x=station(u)
    openings.push(roofStack(f,{x,z:-.48,width:1.49,depth:.84,flues:4,base:10.14,
      shoulder:11.27,sill:15.22,top:16.11,pots:false}))
    f.box(x,11.68,-.48,1.68,.17,1.06,light)
    for(let j=-1.5;j<2;j++)f.box(x+j*.355,16.49,-.48,.225,.39,.26,wall)
    front.part('flue-'+u,{kind:'chimney',x,y:13.4,width:1.66,height:6.54})
  }
  const slope=rise/(depth/2)
  for(const u of [6.14,13.91]){
    const x=-station(u)
    const cut=dormer(rear,{x,z:-.54,y:eaves+.54*slope,pitch:slope,lights:3,opening:2.08,
      rise:.257,lift:1.12,headRise:.03})
    openings.push({...cut,plan:cut.plan.map(([u,v])=>[-u,-depth-v])})
    rear.part('garret-'+u,{kind:'dormer',x,y:11.64,width:2.08,height:1.39})
  }
  // Turn the ridge down the centre of the gable, clipping the parent
  // planes at the valley. The north and south ranges meet the blind end.
  roofPlanes(f,{wings:[
    {x:gateEnd+k*(width-endWidth/2)/2,y:eaves,z:-depth/2,width:width-endWidth/2,depth,rise},
    {x:bay,y:eaves,z:-depth/2,width:depth,depth:endWidth,yaw:pi/2,rise}
  ],openings,colour:slate,thickness:.09})
  f.gable(bay,eaves,-depth+.09,.18,rise,endWidth,ash,pi/2)
  const pipe=station(6.11)
  downpipe(f,{radius:.064,path:[[pipe,10.35,.217],[pipe,.41,.217],
    [pipe,.26,.329],[pipe,-.84,.329]]})
}
