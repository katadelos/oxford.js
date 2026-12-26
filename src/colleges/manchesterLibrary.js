import {manchesterFrame} from './manchesterFrame.js'
import {Color} from 'three'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {building} from '../architecture/building.js'
import {face,pitch,pi,sides,slate,stone} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {cuspedHead} from '../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {loft} from '../architecture/geometry/surfaces.js'

const wall=material('ashlar','#d1bd9d'),dress=material('ashlar','#dbcaaa')
const source='Manchester College (1894) Appendix E pp.134–5, OS 25-inch north, Minn POX0124703 c.1900, Mansfield Rd GhNGYbLZSvWFvp4rmWgh6A and ouDg3YC2QP9VaA-YTjIj3Q (2026)'
const roof={cover:slate,rise:5.68}

// The east oriel has four lights between the angles and two on each
// splay. Each upright forks again above the third transom.
function crown(f,x,y,w,h,span){
  const n=span>2?4:2,step=w/n,holes=[]
  const panel=stoneTrace(mouldings(f)),glass=stoneTrace(glassFaces(f,641))
  for(let i=0;i<n;i++){
    const u=x-w/2+(i+.5)*step
    for(const k of sides){
      const a=u+k*step/4,r=step/4-.045
      holes.push([[a-r,y+.24],...cuspedHead(a,y+h-.29,r,.21),[a+r,y+.24]])
    }
    holes.push([[u-step*.42,y+.012],...cuspedHead(u,y+.025,step*.42,.17),[u+step*.42,y+.012]])
  }
  const c=new Color(dress.tint)
  panel.plane(c,0,[[-span/2,y],[span/2,y],[span/2,y+h],[-span/2,y+h]],holes)
  for(const hole of holes){
    const lip=insetContour(hole,.014)
    panel.bevel(c,hole,0,lip,-.035)
    panel.bevel(new Color(stone),lip,-.035,lip,-.12)
    glass.plane(new Color('#435565'),-.12,lip)
  }
}

function oriel(f){
  // The courses of the corbel are offsets of the same three faces as
  // the sill. Stop the weatherings against the plain wall below it.
  const front=3.32,projection=1.34,cut=1.18,width=front+2*cut
  const ring=(y,d)=>{
    const a=d/projection,b=front/2+(d-projection)*.45
    return [[-b-cut*a,y,0],[-b,y,d],[b,y,d],[b+cut*a,y,0]]
  }
  loft(f,new Color(wall.tint),[[2.86,.06],[2.96,.22],[3.09,.22],[3.2,.31],[3.46,.72],
    [3.52,.76],[3.61,.76],[3.68,.84],[3.75,.84],[4.03,1.29],[4.1,1.39],[4.19,1.39],
    [4.24,projection]].map(([y,d])=>ring(y,d)),{smooth:false,caps:true,range:1300})
  f.cut(0,8.18,front,5.54)
  const panes=f.bay({id:'oriel',width,frontWidth:front,projection,base:4.24,top:11.83,
    courses:[4.4,5.26,11.83],surround:wall,trim:dress,joinery:'square',lights:4,returnLights:2,
    tiers:[{y:8.055,height:5.29}],bars:3,head:{height:.76,recess:.12,draw:crown}})
  for(const b of panes){
    const n=b===panes[0]?6:3
    for(let i=0;i<n;i++)b.box(b.w*((i+.5)/n-.5),12.18,-.07,.114,.65,.213,dress)
  }
  for(const [y,d,t] of [[11.99,1.37,.12],[12.39,1.37,.09],[12.51,1.42,.15]]){
    const path=ring(y,d)
    for(let j=0;j<3;j++)f.beam(...path[j],...path[j+1],t,dress)
  }
}

export function manchesterLibrary(lots){
  const p=manchesterFrame(lots)
  // 80 by 30 feet clear inside the library. East gable set back behind
  // the road screen. The lower passage and stair have their own roof.
  const a=face(p,37.36,-15.55,pi/2)
  a.w=25.1
  const {front,rear,ends}=streetRange({id:'manchester/library',period:1901,source,
    inferred:'West lights, return to stair and roof pitch estimated.',depth:10.81,eaves:12.21,
    wall,roof,gableEnds:sides},a)
  const order=gothicOrder(a,{stone:wall,trim:dress})
  const east=ends[-1]
  oriel(east)
  // Commons Harris Manchester north. One low pair south of the
  // suspended oriel, then plain stone all the way to the north spur.
  order.window(east,{id:'common-room',x:-3.81,sill:1.29,width:1.41,height:2.69,
    rise:.11,jamb:.085,design:{lights:Array(2).fill({tiers:[{head:1.4},{rise:.36}]})}})
  for(const f of Object.values(ends)){
    for(const k of sides)f.beam(k*5.405,12.23,-.08,0,17.97,-.08,.26,dress)
    for(let j=-1;j<=1;j++)f.opening({id:'vent-'+j,kind:'pointed',x:j*.38,y:13.49,
      width:.24,height:1.06,rise:.16,lights:1,bars:0,glass:material('iron','#2b2823')})
    order.pinnacle(f,{y:17.89,z:-.11,width:.38,height:.53,shaft:.49,sides:8,panel:false,crockets:0})
  }
  for(const y of [4.4,5.26,11.83])for(const k of sides)
    east.box(k*4.12,y,.04,2.57,.14,.18,dress)
  pier(order,east,[-5.04,5.04],false)
  north(order,front)
  for(let i=0;i<5;i++)reading(order,rear,'court-'+i,-10.7+3.26*i,2.06)
  for(const y of [5.26,11.83])rear.course({y,z:.05,height:.15,depth:.23,material:dress})
  const west=ends[1]
  for(const k of sides)reading(order,west,'west-'+k,k*2.32,2.46)
  passage(p,order,rear)
  order.finish()
}

// Minn's north oblique shows three window stations either side of the
// full-height bay. The Mansfield Road oblique resolves the lower pair,
// deep middle rail and two-light pointed head on its eastern splay.
function reading(order,f,id,x,width=1.87){
  const light={tiers:[{head:2.05},{head:3.22},{rise:.49,cusps:3}]}
  order.window(f,{id,x,sill:5.48,width,height:5.32,rise:.96,design:{lights:[light,light]},
    pitch:.23,glass:'#41505b'})
  order.label(f,{x,spring:9.84,width:width+.17,rise:1.05,drop:.1})
}
function pier(order,f,axes,high=true){
  order.buttresses(f,{axes,base:-.5,stages:[
    {top:1.38,width:.77,depth:.81},{top:3.74,width:.64,depth:.67,weather:.52},
    {top:5.34,width:.56,depth:.52},{top:9.03,width:.48,depth:.41},
    {top:high?11.98:10.13,width:.39,depth:.35}],
    pinnacle:{width:.3,shaft:.42,height:.59,crockets:2,z:.17,panel:false}})
}
function north(order,f){
  for(const y of [.86,4.4,5.26,11.83])f.course({y,z:.047,height:.15,depth:.216,material:dress})
  for(const k of sides)for(let i=0;i<3;i++){
    const x=k*(4.73+2.99*i)
    reading(order,f,'library-'+k+'-'+i,x)
    stoneLight(f,'lecture-'+k+'-'+i,x,2.46,1.65,2.5,2)
  }
  const axes=[-12.3,-9.23,-6.23,-3.23,3.23,6.23,9.23,12.3]
  pier(order,f,axes)
  const plan=[[-3.23,0],[-1.41,2.38],[1.41,2.38],[3.23,0]]
  f.part('north-bay',{kind:'bay',width:6.46,projection:2.38,x:0,y:6,height:12})
  f.footprintPolygon(plan)
  f.obstacle(0,1.1,2.84,2.2)
  const b=facetedBay(f,f,{id:'north-bay',plan,front:1,base:-1.2,top:12.08,wall})
  for(const leaf of b.leaves){
    reading(order,leaf,'reading',0,2.02)
    stoneLight(leaf,'lower',0,2.46,1.74,2.5,2)
    leaf.obstacle(0,-.19,leaf.w,.38)
  }
  for(const y of [.86,4.4,5.26,11.83,12.05])
    b.band(y,new Color(dress.tint),[[0,-.092],[.14,-.067],[.14,.034],[0,.1]])
  for(const k of sides){
    const x=k*1.41
    f.box(x,5.88,2.36,.37,12.42,.39,dress,pi*k/7)
    order.pinnacle(f,{x,y:12.09,z:2.36,width:.34,shaft:.48,height:.57,crockets:2,panel:false})
  }
}

// Corridor below the south lights. Its eastern landing projects into
// the court. The step back follows the OS rather than the ridge line.
function passage(p,order,modelInner){
  const f=face(p,24.15,-19.77,-pi/2),width=16.66
  const model=building(f,{id:'manchester/corridor',width,depth:2.4,eaves:4.64,
    base:-1.2,wall,period:1901,source,inferred:'Enclosed passage width and glazing estimated.'})
  const court=model.elevation('court',f,{skin:true})
  f.footprint(0,-1.2,width,2.4)
  f.obstacle(0,-.13,width,.26)
  f.box(0,.001,-1.2,width,.126,2.4,stone)
  f.box(0,4.14,-1.2,width,.98,2.4,wall)
  f.box(0,4.65,-1.2,width,.13,2.53,slate)
  for(let i=0;i<5;i++){
    const x=(i-2)*3.24
    stoneLight(court,'walk-'+i,x,2.28,2.55,2.25,3,0)
    if(i===1||i===4)modelInner.door({id:'room-'+i,x:x-4.22,width:1.26,height:2.57,sill:.064})
    else stoneLight(modelInner,'room-'+i,x-4.22,2.27,1.66,1.85,2,0)
  }
  for(const y of [.95,3.61,4.43])court.course({y,height:.17,depth:.22,z:.06,material:dress})
  const terminal=model.elevation('west',face(f,-8.33,-1.2,-pi/2),{skin:true,width:2.4})
  terminal.door({id:'service',x:0,width:1.17,height:2.48,sill:.064})
  f.obstacle(-8.25,-1.2,.16,2.4)
  const landing=face(p,24.205,-3)
  const stair=building(landing,{id:'manchester/stair',width:4.69,depth:8.44,eaves:8.3,
    wall,period:1901,source,base:-1.2,inferred:'Staircase rise, corner turret depth and roof intersection estimated.'})
  landing.footprint(0,-4.22,4.69,8.44)
  landing.obstacle(0,-1.46,4.69,2.92)
  landing.obstacle(-1.2,-7.05,2.29,2.78)
  landing.box(0,1.21,-1.54,4.69,4.82,2.76,wall)
  landing.box(-1.12,1.22,-7.13,2.13,4.84,2.3,wall)
  landing.box(1.145,.001,-7.02,2.4,.126,2.84,stone)
  landing.box(0,.001,-4.34,4.69,.126,2.84,stone)
  landing.box(0,5.96,-4.22,4.37,4.72,8.12,wall)
  const street=stair.elevation('street',landing,{skin:true})
  const end=stair.elevation('end',face(landing,0,-8.44,pi),{skin:true})
  const side=stair.elevation('court',face(landing,-2.345,-6.92,-pi/2),{skin:true,width:3.04})
  for(const k of sides)stoneLight(street,'landing-'+k,k*1.04,2.46,.74,2.42,1)
  stoneLight(street,'study',-1.04,6.39,1.49,2.33,2,0)
  stoneLight(street,'turn',1.04,6.39,.74,2.33,1,0)
  end.cut(-1.145,1.8,2.4,3.6)
  stoneLight(end,'stairs',1.13,4.92,1.64,3.15,2,2)
  stoneLight(side,'stairs',0,3.14,1.83,3.19,2,2)
  for(const y of [.86,4.4,8.18]){
    street.course({y,z:.05,height:.16,depth:.21,material:dress})
    const profile=[[0,-.08],[.15,-.08],[.15,.022],[0,.08]]
    end.moulding({y,profile,mitres:[0,1],from:y<3.6?.055:-2.345,colour:dress})
    side.moulding({y,profile,mitres:[1,0],colour:dress})
  }
  pitch(landing,0,8.3,-4.22,4.69,8.44,2.4,slate,wall,[])
  const turret=face(landing,1.69,-.27)
  const top=stair.elevation('turret',turret,{base:8.3,top:13.34,skin:true,width:1.64})
  turret.box(0,10.82,-1.09,1.64,5.04,1.86,wall)
  for(const y of [9.41,11.9])stoneLight(top,'slit-'+y,0,y,.24,.98,1,0)
  for(const y of [10.49,13.12,13.35])turret.box(0,y,-1,1.9,.16,2.22,dress)
  // The small four-sided cap is clear on the Hills & Saunders
  // Manchester College plate, Oxford Illustrated (IA scan p.73).
  const cap=(y,r)=>[[-r,y,-1-r],[-r,y,-1+r],[r,y,-1+r],[r,y,-1-r]]
  loft(turret,new Color(wall.tint),[cap(13.42,1.02),cap(13.57,.91),cap(13.61,.96),
    cap(13.73,.82),cap(14.51,.11)],{smooth:false,caps:true,range:1300})
  order.pinnacle(top,{y:14.48,z:-1,width:.22,shaft:.19,height:.39,panel:false,crockets:1})
}
