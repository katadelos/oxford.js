import {manchesterFrame} from './manchesterFrame.js'
import {Color} from 'three'
import {facingDepth,panels} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,trim,stone,lead,slate,pitch} from '../architecture/range.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {portals} from '../architecture/portal.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {gableFace} from '../architecture/gable.js'
import {course} from '../architecture/geometry/moulding.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'

const wall=material('ashlar','#d2bd99'),edge=new Color(trim)
const string=[[0,-.098],[.094,-.08],[.145,-.039],[.145,.024],[0,.108]]
const source='Hills & Saunders, Oxford Illustrated, Manchester College (IA scan p.73); POX0124703 c.1900; Manchester College (1894), The Buildings; Commons Harris Manchester College from Mansfield Road, Harris Manchester north, Harris-47.'

function band(f,y){
  f.course({y,z:.045,height:.14,depth:.19,material:trim})
  f.course({y:y-.094,z:.026,height:.052,depth:.146,material:stone})
}

function lights(order,f,id,x,sill,width,height,n,bar=true,cusps=3){
  const head={rise:Math.min(.32,width/n*.37),cusps}
  const light=bar?{tiers:[{head:height*.605},head]}:head
  order.window(f,{id,x,sill,width,height,rise:.103,rail:.103,jamb:.081,mullion:.118,
    glass:'#45505a',pitch:.22,design:{lights:Array(n).fill(light)}})
}

// Mansfield Road: two lights between single returns on BOTH storeys.
// The lower weathering stays above the arch label; the splayed soffit
// contracts to a little central pendant between the two orders.
function oriel(f,order){
  const plan=[[-1.88,0],[-.91,.93],[.91,.93],[1.88,0]]
  f.part('oriel',{kind:'bay',x:0,y:8.49,height:7.28,width:3.76,projection:.93})
  const b=facetedBay(f,f,{id:'oriel',plan,front:1,base:4.85,top:12.13,wall,
    support:{colour:edge,strips:[
      [[4.06,.06],[4.14,.24],[4.19,.29],[4.22,.23]],
      [[4.31,.44],[4.43,.58],[4.56,.68],[4.66,.74]],
      [[4.7,.88],[4.76,.9],[4.81,1],[4.85,1]]]},
    roof:{colour:lead,y:12.21,ridge:[[0,12.62,0]]}})
  // Open both floors into the tower. The clear throat stops at
  // the inner arris of each cheek where it meets the backing wall.
  const clear=plan[3][0]-facingDepth/Math.abs(b.facets[0].normal[0])
  const rooms=[{bottom:4.85,head:7.79},{bottom:8.26,head:12.13}]
  for(const {bottom,head} of rooms){
    f.aperture({width:2*clear,base:bottom,top:head})
    b.deck(bottom,edge)
    b.deck(head,edge,true)
  }
  for(const side of b.leaves){
    const n=side===b.front?2:1
    lights(order,side,'lower',0,5.14,n===2?1.57:.93,2.37,n)
    // Paired foiled eyes above the upper trefoils; the lower tier
    // finishes directly against its stone lintel.
    const eye={roundel:{radius:.093,foils:4,y:2.82}}
    const upper={tiers:[{head:1.69},{head:2.6,rise:.34,cusps:3,rail:.072},
      {mullion:.057,lights:[eye,eye]}]}
    order.window(side,{id:'upper',x:0,sill:8.58,width:n===2?1.57:.93,height:3.12,
      rise:.103,jamb:.081,mullion:.118,rail:.103,design:{lights:Array(n).fill(upper)}})
  }
  for(const y of [4.97,7.79,8.26,11.96,12.13])b.band(y,edge,string)
  return rooms.map(o=>({...o,left:-clear,right:clear}))
}

// 1894 account specifies a vaulted hall, mosaic floor and transverse
// archways. The border pattern and position of the side arches are inferred.
function hall(p,model,portal){
  const jamb=1.18,side=3.56-jamb,front=5.92,back=8.15
  const road=model.elevation('doorway',p,{base:0,top:3.44})
  portal(road,{id:'passage',width:2*jamb,height:3.44,depth:8.71,spring:2.01,gates:true})
  for(const k of sides){
    const x=k*(jamb+side/2)
    p.box(x,1.15,-front/2,side,4.58,front,wall)
    p.block(x,-front/2,side,front)
    const z=-(8.71+back)/2
    p.box(x,1.15,z+.08,side,4.58,8.71-back-.16,wall)
    p.block(x,z,side,8.71-back)
    const cheek=model.elevation('court-jamb-'+k,face(p,x,-8.71,pi),{width:side,base:-1.14,top:3.44,skin:true})
    cheek.opening({kind:'pointed',id:'porter',x:k*.18,y:1.84,width:.62,height:1.44,lights:1,bars:0,rise:.29})
    const end=face(p,k*jamb,-(front+back)/2,-k*pi/2)
    portal(end,{width:back-front,height:2.89,depth:side,spring:1.91})
    p.box(x,.001,-7.035,side,.126,2.23,stone)
    p.box(x,3.165,-(front+back)/2,side,.55,back-front,wall)
    for(const y of [.67,1.1])p.box(k*2.65,y,.069,1.82,.146,.24,trim)
    p.box(k*.93,.077,-4.355,.077,.018,8.71,'#804a35')
    p.box(k*.81,.077,-4.355,.043,.018,8.71,'#413934')
  }
  p.box(0,.031,-4.355,2*jamb,.082,8.71,'#c3ae89')
  for(let i=0;i<9;i++)p.box(0,.076,-(i+.5)*8.71/9,.29,.013,.29,'#854d3a',pi/4)
}

function tower(p,order,portal){
  const model=building(p,{id:'manchester/gate',width:7.12,depth:8.71,eaves:17.1,wall,period:1901,source})
  hall(p,model,portal)
  const base=3.44
  const street=model.elevation('street',p,{base,skin:true})
  const court=model.elevation('court',face(p,0,-8.71,pi),{base,skin:true})
  for(const f of [street,court]){
    band(f,4.22)
    for(const y of [7.79,8.26])f.moulding({y,profile:string,colour:edge,stopAt:f===street?['oriel']:[]})
    for(const k of sides){
      const x=k*1.33,y=f===street?14.86:10.01
      stoneLight(f,'slot-'+k,x,y,.71,1.56,1,0)
      order.label(f,{x,spring:y+.86,width:.86,stops:false})
    }
  }
  const rooms=oriel(street,order)
  // Depth of the rooms behind the oriel is inferred. Preserve the
  // backing to the windows on the court side and the newel stair.
  panels(7.12,base,17.1,rooms,(x,y,w,h)=>p.box(x,y,-2.16,w,h,4,wall))
  p.box(0,(base+17.1)/2,-6.355,7.12,17.1-base,4.39,wall)
  lights(order,court,'hall',0,4.49,2.32,2.51,3,true,0)
  lights(order,court,'upper',0,13.55,2.21,2.3,3,true,0)
  order.label(court,{width:2.33,spring:15.96,drop:.51})
  street.box(0,14.25,.135,.29,2.91,.31,stone)
  order.pinnacle(street,{y:15.51,z:.18,width:.47,shaft:.23,height:.56,crockets:2,panel:false})
  for(const f of [street,court,...sides.map(k=>model.elevation('flank-'+k,
    face(p,k*3.56,-4.355,k*pi/2),{width:8.71,base:12.3}))]){
    for(const y of [12.68,16.87,17.06])f.moulding({y,profile:string,colour:edge,mitres:[1,1]})
    order.battlement(f,{from:[-f.w/2,17.1],to:[f.w/2,17.1],count:f.w>8?5:4,low:.77,high:1.58})
    for(const k of sides)f.box(k*(f.w/2-.13),16.86,.24,.24,.25,.826,stone)
  }
  p.box(0,17.11,-4.355,6.81,.11,8.39,lead)
  const x=3.07,z=-7.98
  // Continue the newel stair through the north-west corner. Slit
  // heights above the court are inferred from the skyline oblique.
  p.cyl(x,14.67,z,.81,.81,9.56,wall,8)
  const radius=1.01*Math.cos(pi/8),width=2.02*Math.sin(pi/8)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4
    const drum=face(p,x+radius*Math.sin(a),z+radius*Math.cos(a),a)
    const f=model.elevation('turret-'+i,drum,{width,base:10.02,top:19.44,skin:true})
    if(i===1||i===3)stoneLight(f,'stair',0,i===1?16.22:17.45,.279,.95,1,0)
    order.battlement(f,{from:[-width/2,19.34],to:[width/2,19.34],count:1,
      low:.13,high:.41,depth:.17})
  }
  for(const y of [18.65,19.31])p.cyl(x,y,z,1.13,1.13,.13,trim,8)
  p.cyl(x,20.13,z,.09,1.1,1.45,slate,8)
  p.ball(x,20.91,z,.13,.19,.13,trim)
}

export function manchesterGate(lots){
  const p=manchesterFrame(lots)
  const order=gothicOrder(p,{stone:wall.tint,trim})
  tower(p,order,portals({stone:wall.tint,trim}))
  vestibule(p,order)
  professors(p,order)
  order.finish()
}

// The enclosed court corridor runs through both links. Keep the return
// walls out of the ground floor and put the stair landing above them.
function corridor(p,model,x,X,top){
  const w=X-x,u=(x+X)/2
  p.box(u,.001,-7.035,w,.126,2.23,stone)
  p.box(u,3.79,-7.035,w,.42,2.23,wall)
  p.box(u,(top+4)/2,-7.035,w,top-4,2.23,wall)
  p.box(u,(top-1.2)/2,-3.12,w,top+1.2,5.28,wall)
  const inner=model.elevation('rooms',face(p,u,-5.92,pi),{width:w,top,base:-1.2,skin:true})
  // The opening account places the principal and office off this walk.
  // The exact door stations are unknown.
  const doors=x>0?[4.33,-.37,-5.23]:[0]
  for(const [i,v] of doors.entries()){
    inner.door({id:'room-'+i,x:v,width:1.16,height:2.38,sill:.064})
    inner.box(v,2.53,.035,1.52,.17,.17,trim)
  }
  for(const y of [.22,3.42])band(inner,y)
  p.obstacle(u,-3.12,w,5.6)
  p.obstacle(u,-8.275,w,.25)
  const rear=model.elevation('court',face(p,u,-8.4,pi),{width:w,top,base:-1.2,skin:true})
  for(const y of [.93,top-.12])band(rear,y)
  gutter(rear,{path:[[-w/2,top,.014],[w/2,top,.014]]})
  return rear
}

// Harris-47: the three pairs share one head but climb in steps towards
// the chapel. The two street registers both show three pairs as well.
function vestibule(p,order){
  const s=face(p,-5.32,-.32),width=3.52,eaves=8.2
  const model=building(s,{id:'manchester/vestibule',width,depth:8.08,eaves,wall,period:1901,source})
  s.footprint(0,-4.04,width,8.08)
  const f=model.elevation('street',s,{base:-1.2,skin:true})
  const rear=corridor(p,model,-7.08,-3.56,eaves)
  pitch(s,0,eaves,-4.04,width,8.08,3.06,slate,wall,[])
  const rail=y=>[[-1.76,y,.32],[-1.76,y,0],[1.76,y,0],[1.76,y,.32]]
  course(s,edge,rail(.68),[[0,-1.6],[.79,-1.6],[.79,-.13],[.86,-.09],[.86,0],[0,1.19]])
  for(const y of [1.91,4.22,5.04,7.99])band(f,y)
  for(let i=0;i<3;i++){
    const x=1.085*(i-1),y=4.53+.48*i
    lights(order,f,'vestibule-'+i,x,2.12,.96,1.72,2,false)
    lights(order,f,'stair-'+i,x,5.27,.96,2.24,2)
    lights(order,rear,'flight-'+i,x,y,1.01,7.6-y,2,true,0)
  }
  stoneLight(rear,'landing',-1.02,2.43,1.12,1.44,2,0)
  rear.door({id:'chapel-door',x:.49,sill:.079,width:1.48,height:2.64,paint:'#58412f',trim})
}

function professorsOriel(f,order,x,id){
  const g=face(f,x,0)
  const plan=[[-1.33,0],[-1.33,.38],[1.33,.38],[1.33,0]]
  f.part(id,{kind:'bay',x,y:6.67,height:3.34,width:2.66,projection:.38})
  const b=facetedBay(f,g,{id,plan,front:1,base:5,top:8.34,wall})
  lights(order,b.front,'study',0,5.27,2.34,2.48,3)
  b.band(5,edge,[[0,-.02],[.093,0],[.096,.075],[0,.131]])
  b.band(8.09,edge,string)
  const sweep=profiledSupport(g,(y,u,z)=>[[-u,y,0],[-u,y,z],[u,y,z],[u,y,0]])
  sweep(edge,[[4.45,1.09,.05],[4.53,1.13,.12],[4.57,1.13,.12]])
  sweep(edge,[[4.57,1.13,.12],[4.68,1.22,.24],[4.83,1.27,.32],[4.89,1.32,.37]])
  sweep(edge,[[4.89,1.32,.37],[4.92,1.36,.42],[5,1.36,.42]])
  order.battlement(b.front,{from:[-1.33,8.29],to:[1.33,8.29],count:4,low:.14,high:.39,depth:.18})
}

// Commons Harris Manchester north: three lights across the front,
// two in the splay and a single in the short return to the link.
// The stone lip and open crest turn both corners with the glass.
function corner(p,model,order){
  const plan=[[17.53,-3],[17.53,-.32],[20.39,-.32],[21.86,-1.85],[21.86,-3]]
  const b=facetedBay(model,p,{id:'corner',plan,front:1,base:-1.2,top:8.29,wall})
  const [,front,side,end]=b.leaves
  for(const f of [front,side,end]){
    const n=f===front?3:f===side?2:1
    const light={tiers:[{head:2.47},{head:3.41},{rise:.29}]}
    order.window(f,{id:'reading',x:f===front?.21:0,sill:3.55,width:f===front?2.06:f===side?1.68:.74,
      height:4.39,rise:.122,jamb:.097,mullion:.11,design:{lights:Array(n).fill(light)}})
    order.battlement(f,{from:[-f.w/2,8.26],to:[f.w/2,8.26],count:f===front?5:f===side?3:2,low:.25,high:.71,depth:.28})
  }
  for(const y of [1.15,3.38,8.13,8.29])b.band(y,edge,string)
  p.obstacle(18.96,-1.66,2.86,2.68)
  side.obstacle(0,-.41,side.w,.82)
  p.box(21.125,3.535,-2.55,1.14,9.47,.89,wall)
  p.obstacle(21.125,-2.425,1.47,1.15)
  p.box(19.695,3.55,-4.46,4.33,9.5,2.92,wall)
  p.obstacle(19.695,-4.46,4.33,2.92)
  pitch(p,19.695,8.3,-5.7,4.33,5.4,2.39,slate,wall)
}

// POX0124703 confirms three gables. Street View, 3 Mansfield Rd
// (March 2026), resolves a narrow double-light bay then two wider bays.
// Each broad gable has two pairs below, three on a shallow square oriel,
// and five divided 1+3+1 above. The small apex slit belongs only to these.
function professors(p,order){
  const s=face(p,12.71,-.32),eaves=11.39
  const outline=[[3.56,-.32],[20.39,-.32],[21.86,-1.85],[21.86,-8.4],[3.56,-8.4]]
  const model=building(s,{id:'manchester/professors',width:18.3,depth:8.08,eaves,wall,period:1901,source,
    outline:outline.map(a=>p.survey(...a)),inferred:'Court spacing, enclosed corridor and rear roof slopes estimated.'})
  p.footprintPolygon(outline)
  const rear=corridor(p,model,3.56,17.53,8.3)
  const link=model.elevation('court-link',face(p,19.695,-8.4,pi),{width:4.33,base:-1.2,top:8.3,skin:true})
  p.box(19.695,.001,-7.035,4.33,.126,2.23,stone)
  p.box(19.695,5.94,-7.035,4.33,4.72,2.23,wall)
  p.obstacle(19.695,-8.275,4.33,.25)
  for(const y of [.93,8.18])band(link,y)
  for(const g of [link,rear]){
    const count=g===link?1:4
    for(let i=0;i<count;i++){
      const x=g.w*((i+.5)/count-.5)
      lights(order,g,'corridor-'+i,x,1.16,2.49,2.21,3,false,0)
      lights(order,g,'chamber-'+i,x,4.64,2.73,3.11,4,true,0)
    }
    band(g,4.22)
  }
  corner(p,model,order)
  p.box(10.545,(eaves+8.3)/2,-2.42,13.95,eaves-8.3,3.88,wall)
  const cuts=[3.56,6.29,11.91,17.53]
  // Front valleys die into the shared ridge. The long court slope
  // comes down a full storey below the gable feet.
  const wings=[],ridge=eaves+3.44
  // Hills & Saunders: the last gable continues as a hipped return
  // above the low corner bay. The rear plane meets it at eaves level.
  const ridgeEnd=[14.72,ridge,-4.36],far=[3.56,ridge,-4.36]
  const foot=[17.53,eaves,-.48],heel=[17.53,eaves,-8.4+4.04*(eaves-8.3)/(ridge-8.3)]
  const faces=[[[3.56,eaves,-.48],foot,ridgeEnd,far],
    [[3.56,8.3,-8.4],[17.53,8.3,-8.4],heel,ridgeEnd,far],[foot,heel,ridgeEnd]]
  const rake=mouldings(p,1600),ashlar=new Color(wall.tint)
  rake(ashlar,[3.56,eaves,-.48],far,[3.56,8.3,-8.4],[3.56,8.3,-.48])
  rake(ashlar,foot,heel,[17.53,8.3,-8.4],[17.53,8.3,-.48])
  for(let i=0;i<3;i++){
    const x=(cuts[i]+cuts[i+1])/2,width=cuts[i+1]-cuts[i],rise=i?3.44:1.86
    const g=face(p,x,-.32),spec={width,eaves,rise,base:-1.2,wall}
    const f=model.elevation('gable-'+(i+1),gableFace(g,spec),{...spec,top:eaves+rise})
    wings.push({x,z:-2.4,y:eaves,width:3.84,depth:width,rise,yaw:pi/2})
    f.part('rake',{kind:'coping',x:0,y:eaves+rise/2,width,height:rise+.21})
    for(const k of sides)g.beam(k*width/2,eaves+.063,.013,0,eaves+rise+.09,.013,.212,trim)
    order.pinnacle(f,{y:eaves+rise+.023,width:.212,z:.01,shaft:.18,height:.37,crockets:2,panel:false})
    for(const y of [.64,1.15,4.22,5.04,8.15,8.81])band(f,y)
    if(i){
      for(const k of sides){
        lights(order,f,'ground-'+k,k*1.04,1.41,1.65,2.59,2,true,0)
        stoneLight(f,'outer-'+k,k*1.61,10.005,.69,1.92,1)
      }
      professorsOriel(f,order,0,'study-oriel')
      stoneLight(f,'attic',0,10.005,2.09,1.92,3)
      f.opening({kind:'pointed',id:'vent',lights:1,bars:0,rise:.17,x:0,y:12.63,width:.294,height:.74})
    }else{
      lights(order,f,'ground',0,1.41,1.65,2.59,2,true,0)
      lights(order,f,'study',0,5.27,1.65,2.48,2,true,0)
      order.label(f,{spring:7.9,width:1.88,stops:false})
      stoneLight(f,'attic',0,10.005,1.67,1.92,2)
    }
  }
  for(const x of cuts)downpipe(p,{path:[[x,11.05,-.12],[x,1.26,-.12],[x,.95,.03],[x,.18,.03],[x,.08,.14]]})
  roofPlanes(p,{wings,faces,colour:slate,thickness:.093})
  p.box(11.91,13.37,-3.61,.79,4.1,.84,wall)
  for(const y of [15.08,15.37])p.box(11.91,y,-3.61,.92,.154,.97,trim)
}
