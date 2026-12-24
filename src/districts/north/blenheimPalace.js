import {perimeter} from '../../architecture/geometry/perimeter.js'
import {bedBlock,attach} from '../../architecture/geometry/bearings.js'
import {monumentalPlan} from '../../architecture/circulation/approach.js'
import {monumentalStair} from '../../architecture/circulation/monumental.js'
import {plinthRadius} from '../../architecture/classical/orders.js'
import {posedStatue} from '../../architecture/ornament/figureRelief.js'
import {shield} from '../../architecture/ornament/sculpture.js'
import {carving} from '../../architecture/ornament/relief.js'
import {libraryWing,wingRoof} from './blenheimSides.js'
import {gardenFront} from './blenheimGarden.js'
import {arcBays} from '../../architecture/masonry/bayRange.js'
import {arc,point as pointAt} from '../../architecture/geometry/sketch.js'
import {facingDepth as skin} from '../../core/facade.js'
import {elevationGrid} from '../../architecture/elevationGrid.js'
import {settingOut,divide,line,plane,intersect} from '../../architecture/geometry/settingOut.js'
import {hallRoof} from './blenheimHall.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'
import {hallFront as northGable} from './blenheimNorthFront.js'
import {palaceWindow as sash,palaceOculus as oculus} from './blenheimWindows.js'
import {ledge,cornice,order,portico} from './blenheimOrder.js'
import {palaceTower} from './blenheimTowers.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {face,arch,pi,sides} from '../../architecture/range.js'
import {parcel,gravel,lawn} from '../../landscape/cover.js'

// Blenheim c.1912, after Duchêne's remodelling of the Great Court.
// NHLE 1052912; OS 25-inch, plot 59; EA 1 m DSM/DTM E443850–444340
// N215930–216340. Henry Taunt CC49/00027 (south), Palace north-front
// and palace-north-front-gates photographs, World History image 16375.
// The four lanterns, open pediment, quadrants and courtyards follow the
// surviving massing. Sculptures, roof lights and internal faces schematic.
const a=-6891,b=-9577.5,bearing=-.567,c=Math.cos(bearing),s=Math.sin(bearing)
const stone='#c9b28a',trim='#dbc79e',lead='#66676a'
const ashlar='#bfaa86',bronze='#433d32',gold='#d3a74d'
const point=(x,z)=>[a+c*x-s*z,b+s*x+c*z]
export function blenheimSteps(A,B){
  if(Math.abs(A-a)>43||Math.abs(B-b)>59)return null
  const x=Math.abs((A-a)*c+(B-b)*s),z=(B-b)*c-(A-a)*s
  for(const q of stairs){
    const floor=q.plan.floor(x,(z-q.z)*q.side)
    if(floor!==null)return 33+floor
  }
  return null
}

// WGA blenhei31. Vary the head, stance and grip across the six
// parapet figures. Attributes and handedness are interpretive.
function parapetStatue(f,seat,k,i){
  const cap=bedBlock(f,seat,{id:'socle',width:1.08,height:.24,depth:1.08},trim)
  const {x,y:foot,z,height,yaw}=attach(cap,{id:'figure',width:.68,depth:.56,
    height:2.18,yaw:k*(i-1)*.17,inset:.03})
  const grips=[
    [[-.31,1.43,.22],[.22,.82,.21]],
    [[-.19,1.11,.26],[.43,1.24,.31]],
    [[-.35,1.15,.26],[.13,1.27,.23]]
  ][i]
  const hands=k>0?grips:grips.map(([x,y,z])=>[-x,y,z]).reverse()
  const statue=posedStatue(f,{x,y:foot,z,height,colour:trim,lady:i!==1,
    yaw,look:-k*(i===1?.44:.21),bow:.14,hands})
  if(i===1)return
  const [u,,v]=statue.hands[k>0?0:1]
  f.beam(u,foot,v,u,foot+2.36,v,.054,trim)
}

// NHLE 1052912 records Gibbons's military trophies flanking the steps.
// Layer crossed standards, a folded banner and a shield over the die.
function stairArms(f,{x,y,z,width,depth},k){
  f.box(x,y+.115,z,width+.18,.23,depth+.18,trim)
  const g=carving(f,{x,y:y+.23,z,colour:trim,range:320})
  for(const j of sides){
    g.tube([[-j*.7,0,-.38],[j*.78,1.17,.13]],.066,{caps:true})
    g.skin(Array.from({length:12},(_,i)=>{
      const t=i/11
      return Array.from({length:15},(_,n)=>{
        const u=n/14
        return [j*(.76-.75*u+.16*t),1.16-.6*u-t*(.86-.42*u),.13-.25*u+.14*Math.sin(16*u+t)+.23*t]
      })
    }))
  }
  shield(f,{x,y:y+.775,z:z+.45,size:.81,colour:trim,range:320})
  g.tube([[0,.25,-.17],[0,.81,-.16],[.12*k,1.13,-.11],[.31*k,1.27,-.08],
    [.44*k,1.22,-.07]],.39,{scale:t=>1.23-t,caps:true})
}

const wall=material('ashlar',stone),coping=material('ashlar',trim)
const record={period:1912,wall,base:-1.7,
  source:'NHLE 1052912, OS plot 59, EA DSM. Commons Blenheim Palace North Gate 2014, facade and Water Terraces October 2016, Blenheim Plan and Blenheim-Palace aerial. WGA blenhei41.',
  inferred:'Carving, moulding sections, roof drainage, internal court openings and concealed returns.'}
const respondProjection=.41
const levels=settingOut({north:12.15,south:44.11,depth:g=>g('south')-g('north'),
  eaves:17.93,clerestory:24.97,ridge:['clerestory',2.91],landing:2.65,
  hallFront:['north',0],hallBack:28.815,wall:20,axis:0,
  northPlane:g=>plane([0,0,g('north')],[0,0,1]),
  centre:g=>intersect(line([g('axis'),0,0],[g('axis'),0,1]),g('northPlane'))
})

function approachPlan(side,z,w,length,steps){
  const landing=Math.abs(z-(side<0?levels.north:levels.south))
  const plan=monumentalPlan({rise:levels.landing,width:w,landing,flights:[{length,steps}]})
  return {side,z,w,plan}
}
const stairs=[approachPlan(-1,6.1,15.6,5.95,16),approachPlan(1,49.4,18.2,7.05,18)]

function rail(f,w,y){
  stoneBalustrade(f,{collision:false,stations:divide(-w/2+.36,w/2-.36,Math.ceil(w/4.8)),z:0,
    bed:()=>y,spacing:.395,stone:wall,cap:coping})
}

// Nine axes on each main front. The garden side has round heads on
// both floors, a plain attic and engaged orders beyond the portico.
function centralFront(f,north,aperture){
  if(!north)return gardenFront(f,stairs[1],levels.south)
  const landing=levels.landing
  const light=(y,w,h,round)=>(f,{x,id})=>sash(f,x,y,w,h,round,id)
  elevationGrid(f,{count:9,only:aperture,rows:{
    basement:(f,{id,x})=>{if(Math.abs(x)>8.8)oculus(f,x,1.19,.434,id)},
    lower:light(5.52,1.76,4.98,false),
    upper:light(12.6,1.79,3.65,true)
  },overrides:{
    'lower-5':f=>f.door({id:'entrance',sill:landing,width:2.65,height:4.52,paired:true,
      fanlight:'round',fanHeight:1.325,paint:'#614128',trim}),
    'upper-5':light(12.38,2.73,3.35,true)
  }})
  if(aperture)return
  const around=[],pilasters=[],bases=[]
  const radius=.596,r=plinthRadius(radius)+.026
  for(const k of sides){
    for(const u of [10.91,15.49,f.w/2-r]){
      const x=k*u
      const part=f.part('respond-'+x,{kind:'pier',x,y:9.5,width:2*r,height:14.4,projection:respondProjection})
      around.push(part.id)
      pilasters.push({x,z:-.15})
      bases.push(pedestal(f,x,-.15,landing,r))
    }
    const side=face(f,k*14.66,0)
    stoneBalustrade(side,{stations:divide(-4.56,4.56,2),pierWidth:1.03,z:0,bed:()=>18.21,
      spacing:.395,stone:wall,cap:coping,collision:false,
      pierFitting:(g,seat,i)=>parapetStatue(g,seat,k,k>0?i:2-i)})
  }
  order(f,pilasters,landing,16.05,radius,true)
  ledge(f,2.31,{around:bases,stopAt:[{x:0,width:16.66}]})
  ledge(f,9.02,{stopAt:around})
  for(let i=-24;i<=24;i++)f.box(i*.815,17.19,.222,.321,.42,.51,trim)
  portico(f,true,stairs[0],levels.north)
  return {around}
}

function hall(p){
  const {centre,north,south,depth,eaves,wall:r}=levels
  const mid=(north+south)/2
  const front=face(p,centre[0],centre[2],pi),width=2*r
  const b=building(front,{...record,id:'blenheim/palace',width,depth,eaves})
  p.block(0,mid,width,depth)
  p.box(0,(eaves+record.base)/2,mid,width-2*skin,eaves-record.base,depth-2*skin,wall)
  const court=b.elevation('north',front,{skin:true})
  const garden=b.elevation('south',face(p,0,south),{skin:true})
  const {around}=centralFront(court,true)
  const {beams}=centralFront(garden,false)
  const [west,east]=sides.map(k=>{
    const side=b.elevation(k<0?'west':'east',face(p,k*r,mid,k*pi/2),{width:depth-2*skin,skin:true})
    for(const [i,x] of [-9,-3,3,9].entries())sash(side,x,12.3,1.78,3.66,true,'upper-'+i)
    return side
  })
  // Both sweeps share the wall intersections. Only the lower band
  // wraps the projecting north responds below the flush frieze.
  const rear={face:garden,around:beams}
  cornice(perimeter([rear,east,court,west]),eaves)
  ledge(perimeter([rear,east,{face:court,around},west]),15.991)
  for(const q of stairs)approach(p,q,b)
  hallRoof(p,b,levels)
  northGable(p,b,levels,stairs[0])
}

// The five south bays each side have square basement lights. Keep the
// curved return's round vents and the terrace basement distinct.
function wingFront(f,count,garden){
  elevationGrid(f,{count,rows:{
    basement:(g,{x,id})=>sash(g,x,1.15,1.21,.83,false,id),
    lower:(g,{x,id})=>sash(g,x,5.18,1.62,3.65,true,id),
    upper:(g,{x,id})=>sash(g,x,11.42,1.42,1.97,false,id)
  }})
  const ends=garden?{mitres:garden>0?[-1,0]:[0,-1]}:{}
  ledge(f,garden?2.34:2.35,ends)
  ledge(f,garden?9.02:9.07,ends)
  cornice(f,13.77)
  rail(f,f.w,14.11)
}

function solidPlan(f,points,h){
  const plan=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ExtrudeGeometry(plan,{depth:h-record.base,bevelEnabled:false})
  geo.rotateX(-pi/2)
  const solid=new T.Mesh(geo,new T.MeshLambertMaterial({color:stone}))
  solid.position.y=record.base
  solid.castShadow=solid.receiveShadow=true
  f.add(solid)
}

function pedestal(f,x,z,top,r){
  const width=2*r,height=top-record.base
  f.box(x,top-height/2,z,width,height,width,wall)
  f.obstacle(x,z,width,width)
  return {x,width,projection:z+r}
}

function quadrant(p,k,name){
  const R=11.1,X=21.9,Z=-2.5
  const curve=arc([k*X,Z],R,k>0?0:pi/2,pi/2)
  const points=divide(0,1,5).map(t=>pointAt(curve,t))
  if(k>0)points.reverse()
  const outline=[[k*20,18.4],[k*20,8.6],...points,[k*33,18.4]]
  const q=building(p,{...record,id:'blenheim/quadrant-'+name,width:13,depth:20.9,eaves:14.04,
    outline:outline.map(([x,z])=>p.survey(x,z))})
  for(let i=0;i<7;i++){
    const x=20+(i+.5)*13/7,z=Z+Math.sqrt(R*R-Math.max(0,x-X)**2)
    p.block(k*x,(z+18.4)/2,13/7,18.4-z)
  }
  const {back,joints}=arcBays(q,p,curve,5,14.04,(f,i,ends)=>{
    sash(f,0,4.97,1.33,3.68,false,'lower')
    oculus(f,0,7.87,.61,'roundel')
    oculus(f,0,1.22,.34,'vent')
    sash(f,0,11.64,1.14,1.77,false,'upper')
    // Return the belt over both halves of the same pier. Its outer
    // arris meets the bisector in front of the chord endpoint.
    const r=plinthRadius(.376)+.018,projection=.175+r
    const around=[]
    if(i){
      around.push(pedestal(f,-f.w/2,.175,2.56,r))
      order(f,[{x:-f.w/2,z:.175}],2.56,9.21,.376)
    }
    if(i<4)around.push({x:f.w/2,width:2*r,projection})
    ledge(f,2.27,{...ends,around,
      from:-f.w/2-(i?projection*ends.mitres[0]:0),
      to:f.w/2+(i<4?projection*ends.mitres[1]:0)})
    ledge(f,9.21,ends)
    cornice(f,13.74,ends)
    rail(f,f.w,14.06)
  },k>0?{next:[20,8.6]}:{previous:[-20,8.6]})
  // The quadrant ends against a projecting pier. Carry both bands
  // round its exposed return to the north front (WGA blenhei31).
  const length=levels.north-8.6
  const nose=q.elevation('respond',face(p,k*20.95,8.6,pi),{width:1.9,skin:true})
  const cheek=q.elevation('return',face(p,k*20,8.6+length/2,-k*pi/2),{width:length})
  const joint=k>0?joints.at(-1):joints[0]
  for(const f of [nose,cheek]){
    const mitres=f===nose?(k<0?[1,joint]:[joint,1]):[k>0?1:0,k<0?1:0]
    for(const y of [2.27,9.21])ledge(f,y,{mitres})
    cornice(f,13.74,{mitres})
    f.box(0,14.51,0,f.w,.94,.53,wall)
    f.box(0,15.04,0,f.w+.06,.16,.69,trim)
  }
  for(const [f,x] of [[nose,0],[cheek,-k*(length/2-1.06)]]){
    pedestal(f,x,.04,2.56,plinthRadius(.565)+.022)
    order(f,[{x,z:.04}],2.56,9.21,.565,true)
  }
  if(k>0)back.reverse()
  solidPlan(p,[outline[0],[k*20,8.6+skin],...back,outline.at(-1)],14.04)
}

function colonnade(p,k,name){
  const f=face(p,k*44.57,-22.54,-k*pi/2)
  const width=16.92,depth=4.86
  const b=building(f,{...record,id:'blenheim/colonnade-'+name,width,depth,eaves:10.82})
  const base=b.elevation('court',face(f,0,1.75),{top:2.59,skin:true})
  f.box(0,4.56,-depth/2,width,12.52,depth-2*skin,wall)
  f.box(0,.445,.715,width,4.29,1.75,wall)
  f.block(0,-depth/2,width,depth)
  f.obstacle(0,1,16.87,2.01)
  f.box(0,2.635,1.027,width,.09,2.054,trim)
  const centres=divide(-7.76,7.76,8)
  order(f,centres.map(x=>({x,z:1.24})),2.68,10.06,.448)
  for(const [i,x] of centres.slice(1).entries())oculus(base,x-.97,1.39,.38,'vent-'+i)
  ledge(base,2.35)
  f.box(0,6.32,0,width,7.49,.32,wall)
  f.box(0,10.57,.97,width,1.02,2.14,wall)
  const top=b.elevation('attic',face(f,0,2.04),{base:10.06,top:11.45})
  cornice(top,11.17)
  for(const x of [-6,-3,0,3,6]){
    f.box(x,11.44,.66,1.04,.26,1.04,trim)
    for(const [h,r,R,t] of [[0,.21,.38,.26],[.26,.54,.21,.31],[.57,.41,.54,.36],
      [.93,.52,.41,.12],[1.05,.12,.48,.21]])f.cyl(x,11.57+h+t/2,.66,r,R,t,trim,12)
  }
  const rear=b.elevation('rear',face(f,0,-depth,pi),{skin:true})
  cornice(rear,10.89)
  for(let i=-2;i<=2;i++)sash(rear,i*3.21,5.47,1.46,4.45,true,'lower-'+(i+3))
}

function sideRanges(p,k){
  const name=k<0?'west':'east'
  for(const n of sides)palaceTower(face(p,43.78*k,n<0?-8.26:39.96),k,n)
  const outer=face(p,k*49.58,15.85,k*pi/2)
  const outline=[[20,42.33],[37.98,42.33],[37.98,34.16],[49.58,34.16],
    [49.58,-2.46],[37.98,-2.46],[37.98,-9.12],[33,-9.12],[33,28.49],[20,28.49]]
  const b=building(outer,{...record,id:'blenheim/wing-'+name,width:36.62,depth:16.58,eaves:14.12,
    outline:outline.map(([x,z])=>p.survey(k*x,z))})
  // The court is open between the rear of the quadrant and the south range.
  function range(x,z,w,d,h,dx,dz,flat=true){
    p.block(k*x,z,w,d)
    p.box(k*(x+dx/2),(h+record.base)/2,z+dz/2,w-Math.abs(dx),h-record.base,d-Math.abs(dz),wall)
    if(flat)p.box(k*x,h,z,w,.18,d,lead)
  }
  range(41.29,15.85,16.58,36.62,14.12,-skin,0,false)
  range(35.49,-5.79,4.98,6.66,14.16,0,skin)
  range(26.5,35.41,13,13.84,14.06,0,-skin)
  range(35.49,38.245,4.98,8.17,14.06,0,-skin)
  const front=(id,frame,width,count)=>wingFront(b.elevation(id,frame,{width,skin:true}),count,id==='garden'?k:0)
  front('garden',face(p,k*28.99,42.33),17.98,5)
  front('north',face(p,k*35.49,-9.12,pi),4.98,1)
  front('court',face(p,k*(33-skin),23.445,-k*pi/2),10.09,3)
  for(let i=-2;i<=2;i++){
    const depth=Math.sqrt(5.64**2-(i*2.11)**2)-1.44
    outer.obstacle(i*2.11,depth/2,2.11,depth)
    outer.footprint(i*2.11,depth/2,2.11,depth)
  }
  libraryWing(outer,b,k,solidPlan,rail)
  quadrant(p,k,name)
  colonnade(p,k,name)
  wingRoof(face(outer,k*15.85,-49.58,-k*pi/2),k)
}

function approach(p,q,b){
  const f=b.elevation(q.side<0?'north-stair':'south-stair',face(p,0,q.z,q.side<0?pi:0),
    {width:q.w,top:3.83})
  monumentalStair(f,q.plan,{id:q.side<0?'court':'garden',stone,trim,
    pedestal:q.side<0?{width:1.81,depth:1.83,height:2.345}:null,
    finial:(g,seat,k)=>stairArms(g,seat,k)})
}

function pier(p,x,z,urn=false){
  p.box(x,1.02,z,1.48,2.65,1.48,stone)
  p.box(x,2.35,z,1.82,.27,1.82,trim)
  p.box(x,.22,z,1.74,.44,1.74,ashlar)
  p.obstacle(x,z,1.61,1.61)
  if(urn){
    p.cyl(x,2.84,z,.31,.58,.69,trim,10)
    p.ball(x,3.48,z,.64,.69,.64,stone)
    p.cyl(x,3.98,z,.64,.32,.43,trim,12)
    p.cyl(x,4.68,z,.029,.42,1.03,ashlar,9)
  }
}

function boundary(p,x,z,X,Z){
  const w=Math.hypot(X-x,Z-z)
  const f=face(p,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  f.box(0,.41,0,w+.11,1.69,.66,stone)
  f.box(0,1.28,0,w+.13,.17,.86,trim)
  f.obstacle(0,0,w,.71)
}

function grille(f,w){
  const n=Math.floor(w/.244)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    f.box(x,1.95,0,.052,3.73,.054,bronze)
    f.cyl(x,3.9,0,.01,.079,.27,gold,5)
  }
  for(const y of [.14,.61,3.22,3.55])f.box(0,y,0,w,.077,.092,bronze)
  f.obstacle(0,0,w,.13)
}

function court(p){
  const pave=(x,z,X,Z,material=gravel)=>parcel([point(x,z),point(X,z),point(X,Z),point(x,Z)],material)
  // Keep the transverse drive free through the two court entrances.
  pave(-56,-105,56,9)
  pave(-14,-117,14,-104)
  for(const k of sides){
    for(const [z,Z] of [[-104,-66.6],[-55.5,-17.1]]){
      pave(k*8.2,z,k*34.67,Z,{...lawn,height:.021,priority:21})
      boundary(p,k*35,z,k*35,Z)
      for(const end of [z,Z])pier(p,k*35,end,end===-17.1)
    }
    boundary(p,k*35,-17.1,k*25,-17.1)
    boundary(p,k*25,-17.1,k*25,-7.3)
    boundary(p,k*25,-7.3,k*32,-7.3)
    pier(p,k*25,-17.1,true)
    pier(p,k*25,-7.3)
    boundary(p,k*65,-105,k*23,-105)
    pier(p,k*23,-105)
    let last=[k*23,-105]
    for(let i=1;i<=9;i++){
      const t=i*pi/18,next=[k*(12+11*Math.cos(t)),-105-11*Math.sin(t)]
      boundary(p,...last,...next)
      last=next
    }
    boundary(p,...last,k*7,-116)
    // Swing the two halves inwards; the flanking panels remain fixed.
    grille(face(p,k*5.25,-116),3.5)
    grille(face(p,k*3.51,-114.25,pi/2),3.5)
    for(const x of [k*3.5,k*7]){
      p.box(x,2.04,-116,.19,4.11,.24,bronze)
      p.cyl(x,4.39,-116,.014,.162,.61,gold,6)
      for(const side of sides){
        arch(face(p,x,-116),side*.22,4.04,.21,.29,.02,.055,bronze)
        p.beam(x,3.69,-116,x+side*.43,4.02,-116,.056,bronze)
      }
      p.ball(x,1.81,-116,.18,.23,.17,gold)
    }
  }
}

// Workshop specimens share the production bay schedule and portico.
export function palaceDetail(id,elevation,part){
  const p=site(0,0,a,b,bearing)
  if(id==='blenheim/tower-sw')return palaceTower(face(p,-43.78,39.96),-1,1)
  const {depth,eaves}=levels,width=levels.wall*2
  const model=building(face(p,0,levels.north,pi),{...record,id,width,depth,eaves})
  if(elevation==='hall-north')return northGable(p,model,levels,stairs[0])
  const assembly=part==='pediment'||part==='portico'
  const north=elevation==='north',f=face(p,0,levels[elevation],north?pi:0)
  const host=model.elevation(elevation,f,{skin:true})
  host.box(0,(record.base+eaves)/2,-skin-.25,width,eaves-record.base,.5,wall)
  const parts=centralFront(host,north,assembly?null:part)
  if(!assembly)return skin
  ledge(host,15.991,{around:parts.around??parts.beams})
  cornice(host,eaves,{around:parts.beams})
}

export function blenheimPalace(){
  const p=site(0,0,a,b,bearing)
  hall(p)
  for(const k of sides)sideRanges(p,k)
  court(p)
}
