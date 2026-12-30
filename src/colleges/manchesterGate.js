import {manchesterFrame,floor,front,back} from './manchesterFrame.js'
import {room,gasPendant,oak,skirting} from './manchesterWalk.js'
import {Color} from 'three'
import {facade,facingDepth,panels} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,trim,stone,lead,slate,pitch} from '../architecture/range.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {bearing,dedication,canopy,frieze,towerRoof,parapet,rainwater} from './manchesterGateStone.js'
import {lights} from './manchesterGateGlass.js'
import {hall} from './manchesterGateHall.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {gableFace} from '../architecture/gable.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {finial} from '../architecture/roofs/crowns.js'
import {stackHead} from '../architecture/roofs/chimney.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe,flashing,gutter} from '../architecture/roofs/rainwater.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'

const wall=material('ashlar','#d2bd99'),edge=new Color(trim)
const string=profile(0,-.074).projection(.077).ovolo(.026,.024).projection(.012)
  .drip(.017,.006).projection(.006).fillet(.031).weather(.112,.054).projection(-.026).points
const source='Hills & Saunders, Oxford Illustrated, Manchester College (IA scan p.73); POX0124703 c.1900; Manchester College (1894), The Buildings; HMC Shock of the New (pre-1896 street and court, ceiling bosses, door knob and dedication), Commons Harris Manchester College from Mansfield Road, Harris Manchester north, Harris-47, Mansfield Rd IjRq6XuxAxN3KGmTikluig, March 2026.'

function band(f,y){
  f.moulding({y,profile:string,colour:edge})
}

// Mansfield Road: two lights between single returns on BOTH storeys.
// The lower weathering stays above the arch label; the splayed soffit
// contracts to a little central pendant between the two orders.
function oriel(f,order){
  const plan=[[-1.88,0],[-.91,.93],[.91,.93],[1.88,0]]
  dedication(f)
  f.part('oriel',{kind:'bay',x:0,y:8.49,height:7.28,width:3.76,projection:.93})
  const b=facetedBay(f,f,{id:'oriel',plan,front:1,base:4.85,top:12.13,wall,
    support:bearing,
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
    const w=n===2?1.57:.93
    lights(order,side,'lower',0,5.14,w,2.37,n,{rails:[1.38],cusps:5})
    lights(order,side,'upper',0,8.58,w,3.12,n,{rails:[1.67],cusps:5,eyes:true})
  }
  for(const y of [4.97,7.79,8.26,11.96,12.13])b.band(y,edge,string)
  return rooms.map(o=>({...o,left:-clear,right:clear}))
}

function tower(p,order){
  const model=building(p,{id:'manchester/gate',width:7.12,depth:8.71,eaves:17.1,wall,period:1901,source})
  hall(p,model,wall)
  const base=3.44
  const street=model.elevation('street',p,{base,skin:true})
  const court=model.elevation('court',face(p,0,-8.71,pi),{base,skin:true})
  for(const f of [street,court]){
    f.moulding({y:4.16,colour:edge,profile:[[0,-.048],[.076,-.048],[.082,-.041],[.089,-.041],[.094,-.048],[.105,-.048],[.105,.008],[0,.047]]})
    for(const y of f===street?[4.97,7.79,8.26]:[7.79,8.26])
      f.moulding({y,profile:string,colour:edge,stopAt:f===street?['oriel']:[]})
    for(const k of sides){
      const x=k*1.33,y=f===street?14.86:10.01
      lights(order,f,'slot-'+k,x,y-.78,.71,1.56,1,{cusps:f===street?3:null})
      order.label(f,{x,spring:y+.86,width:.86,stops:false})
    }
  }
  const rooms=oriel(street,order)
  // Depth of the rooms behind the oriel is inferred. Preserve the
  // backing to the windows on the court side and the newel stair.
  panels(7.12,base,17.1,rooms,(x,y,w,h)=>p.box(x,y,-2.16,w,h,4,wall))
  p.box(0,(base+17.1)/2,-6.355,7.12,17.1-base,4.39,wall)
  lights(order,court,'hall',0,4.49,2.32,2.51,3,{rails:[1.54]})
  lights(order,court,'upper',0,13.55,2.21,2.3,3,{rails:[1.38]})
  order.label(court,{width:2.33,spring:15.96,drop:.51})
  canopy(street)
  for(const f of [street,court,...sides.map(k=>model.elevation('flank-'+k,
    face(p,k*3.56,-4.355,k*pi/2),{width:8.71,base:12.3}))]){
    for(const y of [12.68,17.06])f.moulding({y,profile:string,colour:edge,mitres:[1,1]})
    parapet(f,f.w>8?5:4)
    frieze(f,16.832,f.w>8?9:8)
  }
  towerRoof(p)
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
  finial(face(p,x,z),{y:20.797,radius:.128,height:.433})
}

export function manchesterGate(lots){
  const p=manchesterFrame(lots)
  const order=gothicOrder(p,{stone:wall.tint,trim})
  tower(p,order)
  vestibule(p,order)
  professors(p,order)
  order.finish()
}

// The walk glazing needs a finished inner reveal. Carry the wall back
// to the edge of the floor, including on the turn into the stair.
function walkFace(model,id,g,width,top){
  const f=model.elevation(id,g,{width,top,base:-1.2})
  f.cut=facade(f,width,top,-1.2,wall,.25)
  return f
}

// The enclosed court corridor runs through both links. Keep the return
// walls out of the ground floor and put the stair landing above them.
function corridor(p,model,x,X,top){
  const w=X-x,u=(x+X)/2
  p.box(u,3.79,-7.035,w,.42,2.23,wall)
  p.box(u,(top+4)/2,-7.035,w,top-4,2.23,wall)
  // Continue the opening through the whole front of the professors'
  // rooms, reserving the rear 2.4 metres against the service doors.
  const studies=x<0?[]:[9.10,14.72].map(cx=>({
    left:cx-u-1.17,right:cx-u+1.17,bottom:5.02,head:8.03
  }))
  panels(w,-1.2,top,studies,(a,y,b,h)=>p.box(u+a,y,-1.92,b,h,2.88,wall))
  p.box(u,(top-1.2)/2,-4.56,w,top+1.2,2.4,wall)
  const inner=model.elevation('rooms',face(p,u,front,pi),{width:w,top,base:-1.2,skin:true})
  // The opening account places the principal and office off this walk.
  // The exact door stations are unknown.
  const doors=x>0?[4.33,-.37,-5.23]:[0]
  for(const [i,v] of doors.entries())room(inner,'room-'+i,v,1.16,2.38)
  inner.moulding({y:floor,colour:oak,profile:skirting})
  band(inner,3.42)
  for(const v of x<0?[u]:[5.31,12.29,19.695])gasPendant(face(p,v,(front+back)/2))
  p.obstacle(u,-3.12,w,5.6)
  p.obstacle(u,-8.275,w,.25)
  const rear=walkFace(model,'court',face(p,u,-8.4,pi),w,top)
  for(const y of [.93,top-.12])band(rear,y)
  gutter(rear,{path:[[-w/2,top,.014],[w/2,top,.014]]})
  // Inner chamfer and narrow bead at the two wall plates.
  for(const z of [front,back]){
    const a=z===front?x:X,b=z===front?X:x
    course(p,edge,[[a,3.58,z],[b,3.58,z]],profile(0,-.171).projection(.048)
      .astragal(.014).fillet(.008).ogee(.108,.119).fillet(.016).projection(-.156).points)
  }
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
  // The lower bed meets the chapel at z=.54. Four receding
  // weatherings carry it back to the recessed upper leaf at z=-.32.
  const rake=profile(-.01,-1.51).projection(.8).fillet(1.35).ovolo(.07,.067)
    .fillet(.077).weather(.006,.016)
  for(let j=0;j<4;j++)rake.line(-.203,.242).fillet(.039).weather(.006,.015)
  rake.projection(-.028)
  course(s,wall,[[-1.76,.68,0],[1.76,.68,0]],rake.points)
  s.obstacle(0,.396,width,.792)
  frieze(f,7.821,6,.75)
  downpipe(f,{path:[[1.615,7.779,.16],[1.615,2.195,.16],[1.615,.71,.941],[1.615,.19,.941],[1.615,.117,1.02]]})
  downpipe(rear,{path:[[-1.612,7.895,.209],[-1.612,.257,.209],[-1.612,.134,.37]]})
  for(const y of [1.91,4.22,5.04,7.99])band(f,y)
  for(let i=0;i<3;i++){
    // HMC 1890s quadrangle and Harris-47. The two transoms
    // stay level as the bottom panels shorten. The last pair has
    // only two tiers above the landing.
    const x=1.085*(i-1),y=4.35+.569*i
    lights(order,f,'vestibule-'+i,x,2.12,.934,1.72,2,{cusps:5,guard:true})
    lights(order,f,'stair-'+i,x,5.27,.934,2.24,2,{rails:[1.24],cusps:5})
    lights(order,rear,'flight-'+i,x,y,.941,7.6-y,2,{rails:(i===2?[6.808]:[5.673,6.808]).map(v=>v-y),walk:true})
  }
  lights(order,rear,'landing',-1.02,1.71,1.12,1.44,2,{cusps:null,walk:true})
  band(rear,1.641)
  // HMC tate_quad_1890s: uninterrupted stone under the stair here.
  // The chapel door is inside the vestibule on the transverse wall.
}

function professorsOriel(f,order,x,id){
  const g=face(f,x,0)
  const plan=[[-1.33,0],[-1.33,.38],[1.33,.38],[1.33,0]]
  f.part(id,{kind:'bay',x,y:6.67,height:3.34,width:2.66,projection:.38})
  const b=facetedBay(f,g,{id,plan,front:1,base:5,top:8.34,wall})
  f.aperture({x,width:2.34,base:5.02,top:8.03,part:id})
  b.deck(5.02,edge)
  b.deck(8.03,edge,true)
  lights(order,b.front,'study',0,5.27,2.34,2.419,3,{rails:[1.54],cusps:5})
  for(const y of [4.97,7.79,8.26])b.band(y,edge,string)
  const sweep=profiledSupport(g,(y,u,z)=>[[-u,y,0],[-u,y,z],[u,y,z],[u,y,0]])
  sweep(edge,[[4.45,1.09,0],[4.45,1.09,.05],[4.53,1.13,.12],[4.57,1.13,.12]])
  sweep(edge,[[4.57,1.13,.12],[4.68,1.22,.24],[4.83,1.27,.32],[4.89,1.32,.37]])
  sweep(edge,[[4.89,1.32,.37],[4.92,1.36,.42],[5,1.36,.42]])
  // The crest turns back to the gable on each short cheek.
  for(const side of b.leaves)order.battlement(side,{from:[-side.w/2,8.29],to:[side.w/2,8.29],
    count:side===b.front?5:1,low:.14,high:.39,depth:.18})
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
    lights(order,f,'reading',f===front?.21:0,3.55,f===front?2.06:f===side?1.68:.74,4.39,n,{rails:[2.47,3.41]})
    frieze(f,8.081,n+1,.642)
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
  const link=walkFace(model,'court-link',face(p,19.695,-8.4,pi),4.33,8.3)
  p.box(19.695,5.94,-7.035,4.33,4.72,2.23,wall)
  p.obstacle(19.695,-8.275,4.33,.25)
  for(const y of [.93,8.18])band(link,y)
  for(const g of [link,rear]){
    const count=g===link?1:4
    for(let i=0;i<count;i++){
      const x=g.w*((i+.5)/count-.5)
      lights(order,g,'corridor-'+i,x,1.16,2.49,2.21,3,{cusps:null,walk:true})
      lights(order,g,'chamber-'+i,x,4.64,2.73,3.11,4,{rails:[1.926],walk:true})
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
    // Four strings carry the levels of the tower along all three gables.
    // The upper pair follow both projecting studies round their returns.
    for(const y of [.64,1.15,4.16,4.97,7.79,8.26])band(f,y)
    if(i){
      for(const k of sides){
        lights(order,f,'ground-'+k,k*1.04,1.41,1.65,2.59,2,{rails:[1.584]})
        lights(order,f,'outer-'+k,k*1.61,8.504,.69,2.461,1,{rails:[1.757],cusps:null})
      }
      professorsOriel(f,order,0,'study-oriel')
      lights(order,f,'attic',0,8.504,2.09,2.461,3,{rails:[1.757],cusps:null})
      f.opening({kind:'pointed',id:'vent',lights:1,bars:0,rise:.17,x:0,y:12.63,width:.294,height:.74})
    }else{
      lights(order,f,'ground',0,1.41,1.65,2.59,2,{rails:[1.584]})
      lights(order,f,'study',0,5.27,1.65,2.224,2,{rails:[1.407]})
      order.label(f,{spring:7.57,width:1.88,stops:false})
      lights(order,f,'attic',0,8.504,1.67,2.461,2,{rails:[1.757],cusps:null})
    }
  }
  rainwater(p,3.285,11.05)
  const line=face(p,0,-.32)
  rainwater(line,3.748,11.675,true)
  for(const x of cuts.slice(1))rainwater(line,x,x===17.53?6.891:11.05)
  for(const x of [-6.78,6.78])downpipe(rear,{path:[[x,7.96,.218],[x,.273,.218],[x,.112,.363]]})
  roofPlanes(p,{wings,faces,colour:slate,thickness:.093})
  // Clay mouths visible behind the intermediate gable in the
  // Mansfield Road oblique. The breast steps onto the front slope.
  const stack=face(p,11.91,-3.61)
  stack.box(0,13.286,0,1.38,3.8,.84,wall)
  stackHead(stack,0,14.054,0,3,wall)
  const slope=z=>14.83-3.44*(z+.75)/3.88
  for(const k of sides){
    const side=face(stack,k*.69,0,k*pi/2)
    flashing(side,{path:sides.map(j=>[j*.42,slope(-k*j*.42),.007])})
  }
  flashing(stack,{path:[[-.69,slope(.42),.425],[.69,slope(.42),.425]]})
}
