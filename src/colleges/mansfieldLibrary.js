import {Color} from 'three'
import {frame} from './mansfieldSite.js'
import {face,pi,sides} from '../architecture/range.js'
import {stairs} from '../architecture/circulation/stairs.js'
import {wallOpening,openingContour} from '../architecture/masonry/deepOpening.js'
import {building} from '../architecture/building.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {material} from '../architecture/materials.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack,dormer} from '../architecture/roofs/assembly.js'

const ash='#c9b792',trim='#e2d1af',cover='#56565a',glass='#354044'
const wall=material('ashlar',ash),edge='#af9d7c'
const source='OS 25-inch north sheet, Google Earth 3D at E451619 N206773 and E451621 N206782 (roof plans, garden elevations).'

// The narrow returns take a single light. The cusps and pairs of
// quatrefoils share their reveals and glazing with the long lights.
function oriel(order,f,id,x,end=false){
  const d=end?.97:.72,r=end?1.69:1.53,u=end?.86:.74
  const plan=[[-r,-.02],[-r,.036],[-u,d],[u,d],[r,.036],[r,-.02]]
  const g=face(f,x,0)
  f.part(id,{kind:'bay',x,y:6.525,width:2*r,height:4.29,projection:d})
  const bay=facetedBay(f,g,{id,plan,front:2,base:4.38,top:8.67,wall})
  const stone=new Color(trim)
  for(const p of bay.leaves.slice(1,4)){
    const n=p===bay.front?2:1
    const eye={roundel:{radius:.088,foils:4,y:3.01}}
    const light={tiers:[{head:1.38},{head:2.81,cusps:3,rise:.33,rail:.072},
      {mullion:.046,lights:[eye,eye]}]}
    order.window(p,{id:'reading-room',x:0,sill:5.08,width:n===2?2*u-.19:.74,
      height:3.31,glass,rise:.148,jamb:.077,rail:.117,mullion:.12,
      design:{lights:Array(n).fill(light)}})
    const count=Math.round(p.w/.18)
    for(let i=0;i<count;i++)p.box(p.w*((i+.5)/count-.5),4.84,.046,.128,.16,.132,trim)
  }
  for(const y of [4.43,4.63,5.02,8.56])bay.band(y,stone,
    [[0,-.077],[.072,-.063],[.093,-.024],[.093,.018],[0,.077]])
  loft(g,stone,[[3.83,.117],[3.97,.254],[4.2,.63],[4.38,1]].map(([y,k])=>
    plan.slice(1,-1).map(([a,b])=>[a*k,y,b*k])),{caps:true,smooth:false})
}
function library(){
  const s=frame(-29.23,11.33,pi/2)
  s.w=26.12
  const {front,rear,ends}=streetRange({id:'mansfield/library',period:1911,depth:12.31,
    eaves:10.49,roof:{rise:4.89,cover},wall,gableEnds:sides,
    source:source+' Commons, Mansfield College Library, exterior, July 26, 2023.jpg and Mansfield Gate 2.jpg (2022), five exposed oriels, stepped spurs, gable niche and stair turret.',
    inferred:'Oriel tracery, apex carving, concealed ground-floor masonry and north link.'},s)
  const order=gothicOrder(s,{stone:ash,trim,edge})
  for(const f of [front,rear]){
    const count=f===front?5:6,step=f===front?3.86:4.22
    const axes=Array.from({length:count+1},(_,i)=>-12.66+step*i)
    order.buttresses(f,{axes,base:-.8,stages:[
      {top:.51,width:.94,depth:1.08},{top:3.18,width:.81,depth:.93},
      {top:4.84,width:.75,depth:.82},{top:7.56,width:.67,depth:.63},
      {top:10.31,width:.53,depth:.49}]})
    for(const x of axes)f.gable(x,10.29,.21,.6,.31,.57,trim,pi/2)
    for(const [i,u] of axes.slice(0,-1).entries()){
      const x=u+step/2
      oriel(order,f,'oriel-'+i,x)
      order.window(f,{id:'lower-'+i,x,sill:1.46,width:2.46,height:2.13,rise:.43,glass,
        design:{lights:Array(4).fill({tiers:[{head:.95},{rise:.27,cusps:3}]})}})
      order.label(f,{x,spring:3.05,width:step-.79,rise:.71,drop:.19})
    }
    string(f,9.33)
    for(let i=0;i<28;i++)f.box((i-13.5)*.92,9.15,.066,.18,.24,.19,edge)
  }
  for(const k of sides){
    const f=ends[k]
    oriel(order,f,'end-oriel',0,true)
    for(const j of sides){
      f.beam(j*6.16,10.55,.008,0,15.49,.008,.25,trim)
      f.box(j*1.09,11.72,.11,.28,2.94,.31,trim)
      f.gable(j*1.09,13.19,.11,.33,.32,.36,trim,pi/2)
    }
    order.buttresses(f,{axes:k===-1?[5.56]:[-5.56,5.56],base:-.8,stages:[
      {top:4.66,width:1.07,depth:1.05},{top:7.54,width:.9,depth:.79},{top:10.48,width:.69,depth:.56}]})
    string(f,9.33)
    f.course({y:10.42,height:.16,depth:.33,material:trim})
    order.window(f,{id:'attic',x:0,sill:12.06,width:1.13,height:1.59,rise:.66,
      design:{lights:[{rise:.26,cusps:3},{rise:.26,cusps:3}]},glass})
    order.label(f,{spring:12.99,width:1.32,rise:.77,drop:.96})
    stoneLight(f,'lower',k<0?-2.05:0,2.56,k<0?1.42:2.41,2.14,k<0?2:4)
    f.box(0,15.53,0,.42,.46,.43,trim)
    f.ball(0,16,0,.17,.43,.24,edge)
    for(const j of sides)f.beam(0,15.84,0,j*.21,16.26,0,.126,trim)
  }
  // SW stair, adjoining the Principal's covered approach.
  const stair=face(ends[-1],-5.74,.01)
  stair.cyl(0,5.17,0,1.03,1.03,11.94,wall,8)
  stair.block(0,0,1.92,1.92)
  stair.cyl(0,11.14,0,1.19,1.02,.28,trim,8)
  stair.cyl(0,11.43,0,1.15,1.15,.32,wall,8)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    stair.box(1.01*Math.sin(a),11.82,1.01*Math.cos(a),.58,.52,.24,wall,a)
  }
  for(let j=0;j<3;j++)face(stair,(j-1)*.7,.68,(j-1)*pi/4).box(0,3+j*2.2,.28,.18,.91,.064,glass)
  front.box(9.88,3.36,.315,6.36,8.1,.63,wall)
  front.block(9.88,.315,6.36,.63)
  front.box(9.88,7.47,.315,6.36,.19,.75,trim)
  order.finish()
}

function string(f,y){
  f.moulding({y,colour:trim,mitres:[1,1],profile:[[0,-.11],[.12,-.11],[.19,-.04],[.19,.036],[.06,.11],[0,.11]]})
}

// President's House, original south elevation and photograph reproduced
// in MBA, Heritage Assessment: Whole College (20 Nov 2025), pp.16–18.
// The study faces the quad, before the garage and office of 1962.
function lodgings(){
  const s=frame(-50.71,39.29),width=13.16,depth=16.28,eaves=11.14
  const model=building(s,{id:'mansfield/lodgings',period:1911,width,depth,eaves,wall,
    roof:{rise:2.34,cover},source:source+' MBA, Heritage Assessment: Whole College (2025), pp.16–18, south elevation, section and east porch photograph.',
    inferred:'Attic valley, east porch depth, covered stair link, back service entrance and hidden lights.'})
  s.block(0,-depth/2,width,depth)
  s.box(0,5,-depth/2,width-.32,12.28,depth-.32,wall)
  const order=gothicOrder(s,{stone:ash,trim,edge})
  const openings=[],pitch=1.04
  for(const [id,x,z,a,w] of [['front',0,0,0,width],['east',width/2,-depth/2,pi/2,depth],
    ['north',0,-depth,pi,width],['west',-width/2,-depth/2,-pi/2,depth]]){
    const f=model.elevation(id,face(s,x,z,a),{width:w,base:-1.14,skin:true})
    const home=id==='front',east=id==='east',north=id==='north'
    const attic=home?[[-3.7,3.41,4],[3.19,4.07,6]]:east?
      [-4.57,-1.92,.73,3.38,6.03].map(u=>[u,2.41,2]):[[-3.48,3.46,4],[3.48,3.46,4]]
    for(const [u,span,lights] of attic){
      const {plan}=dormer(f,{x:u,y:eaves,pitch,opening:span,lift:1.18,rise:Math.min(1.15,span*.415),
        lights,headRise:.06,colour:new Color(ash)})
      openings.push({plan:plan.map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)])})
    }
    const bays=home?[[-3.7,4],[1.92,2],[4.46,2]]:east?[[-6.31,1],[-2.05,2],[.74,2],[3.38,2],[6.03,2]]:
      north?[[-4.69,2],[-1.49,2],[3.16,4]]:[[-6.1,2],[-2.8,4],[1.88,2],[5.55,2]]
    for(const [i,[u,n]] of bays.entries()){
      const span=n*.552+.09
      for(const [j,[y,h]] of [[1.58,1.27],[4.36,2.38],[7.71,2.12]].entries()){
        if((east&&i>0&&j<2)||(home&&!i&&j===1)||(north&&i===2&&j===1))continue
        if(id==='west'&&i===2&&!j)f.door({id:'service',x:u,width:1.29,height:2.36})
        else if(j)order.window(f,{id:'room-'+i+'-'+j,x:u,sill:east&&i>0?7.77:y-h/2,width:span,height:east&&i>0?1.32:h,
          glass,rise:.16,jamb:.073,mullion:.086,rail:.097,design:{
            lights:Array(n).fill({tiers:[{head:east&&i>0?.59:h*.53},{rise:.22,cusps:3}]})}})
        else stoneLight(f,'kitchen-'+i,u,y,span,h,n,0)
      }
    }
    if(home||north)f.bay({id:'bow',x:home?-3.7:3.16,width:2.97,frontWidth:1.25,
      projection:.82,base:2.68,top:6.09,joinery:'square',lights:2,returnLights:1,
      y:4.38,height:2.84,bars:1,rows:8,courses:[2.73,6.09],surround:wall,trim})
    for(const y of [2.73,6.09,9.22,11.07])string(f,y)
    order.buttresses(f,{axes:home?[-6.24,-.48,3.18,6.24]:[-w/2+.32,w/2-.32],
      base:-.72,stages:[{top:.55,width:.53,depth:.46},{top:6.04,width:.43,depth:.32},
        {top:9.61,width:.29,depth:.21}]})
    if(east)porch(f,order)
  }
  order.finish()
  // Low lead flat between four pitched runs. Keep the dormer cheeks
  // and flue shoulders clear of the centre of the roof.
  const a=width/2,b=depth,q=2.25,h=eaves+pitch*q
  const rim=[[-a,eaves,0],[a,eaves,0],[a,eaves,-b],[-a,eaves,-b]]
  const top=[[-a+q,h,-q],[a-q,h,-q],[a-q,h,-b+q],[-a+q,h,-b+q]]
  const faces=rim.map((p,i)=>[p,rim[(i+1)%4],top[(i+1)%4],top[i]])
  faces.push({points:top,colour:'#767773'})
  for(const [x,z,w,yaw] of [[-3.6,-3.34,1.92,0],[1.39,-2.15,.82,0],[4.25,-12.97,1.79,0],[-4.33,-9.87,1.44,pi/2]])
    openings.push(roofStack(s,{x,z,yaw,width:w,flues:Math.round(w/.45),base:11.64,
      shoulder:13.01,sill:13.67,top:14.86,pots:false,colour:new Color(ash)}))
  roofPlanes(s,{faces,openings,colour:cover,thickness:.11})
}
function porch(f,order){
  const x=-2.05,d=2.6
  f.door({id:'principal',x,sill:1.51,width:1.51,height:2.43,paired:true})
  f.box(x,.42,d/2,2.82,2.18,d,wall)
  f.block(x,d/2,2.82,d)
  f.obstacle(x,d+1.31,2.13,2.62)
  const arch=face(f,x,d),cut=openingContour({width:1.72,sill:1.51,head:4.46,rise:.96,pointed:true})
  wallOpening(arch,{width:2.82,base:1.51,top:4.89,depth:.36,
    layers:[{depth:0,cut},{depth:.36,cut}],front:new Color(ash)})
  order.label(arch,{spring:3.5,width:1.82,rise:1.023,drop:1.9})
  for(const k of sides){
    f.box(x+k*1.22,3.2,1.12,.38,3.38,2.24,wall)
    f.box(x+k*1.22,5.94,1.33,.38,2.1,2.66,wall)
  }
  const study=f.elevation('study',arch,{width:2.82,base:4.89,top:6.99,skin:true})
  stoneLight(study,'light',0,5.98,1.51,1.48,2,0)
  f.box(x,7.02,1.33,2.99,.18,2.82,trim)
  order.battlement(arch,{from:[-1.41,7.09],to:[1.41,7.09],count:4,low:.27,high:.6})
  const link=f.elevation('link',face(f,3.96,d),{base:-.9,top:6.99,width:9.2,skin:true})
  f.box(3.96,3.04,1.22,9.2,7.9,2.44,wall)
  f.block(3.96,1.3,9.2,d)
  for(const [i,u] of [-3,0,3].entries()){
    order.window(link,{id:'study-'+i,x:u,width:1.63,sill:2.75,height:2.26,rise:.85,glass,
      design:{lights:Array(2).fill({rise:.43,cusps:3})}})
    stoneLight(link,'upper-'+i,u,6.17,1.22,.81,2,0)
  }
  link.box(0,7.01,-1.29,9.27,.17,2.72,trim)
  order.battlement(link,{from:[-4.6,7.09],to:[4.6,7.09],count:11,low:.27,high:.6})
  stairs(face(f,x,d+1.31),{width:2.13,rise:1.51,count:9,run:2.62,foundation:-.66,
    railStyle:'stone',railColour:ash,colour:trim})
}
export function mansfieldLibrary(){
  library()
  lodgings()
}
