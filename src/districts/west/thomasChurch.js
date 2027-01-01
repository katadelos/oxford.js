import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {facingDepth} from '../../core/facade.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {face,pitch,pi,sides,iron} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {squareLights,cutLights,archedLight,stoneWash,traceriedLights} from '../../architecture/pointedLights.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {archOrder,pierced} from '../../architecture/lombard.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {dressedSpur,thomasTower} from './thomasTower.js'
export {churchyard} from './thomasYard.js'
import {portals} from '../../architecture/portal.js'

// POX0106344, 0106358 and 0134017 (1906), SE stereo POX0087568.
// Keep the earlier tower head (before Dale's 1936 repairs). The two
// shuttered lights face south, but the dial looks down the street.
const source='OS 25-inch, EA DSM, POX0106344, POX0106358, POX0087568 and POX0134017. Church Heritage Record 627228 and HE 1047122. Google Street View Aug 2024, east gate, nave, Becket St and N aisle.'
const shell={period:1907,source,inferred:'Moulding profiles, glass, north return and vestry depth estimated from plan and description.'}
const stone='#bcae92',trim='#d4c6a8',edge='#ad9f86'
const wall=material('rubble','#b2a58e'),dress=material('ashlar',stone),roof=material('slate','#766e62')
const base=-1.24

// An open throat with a vaulted soffit. The outer skin runs up the
// gable so the surround, drip and jamb all share the same opening.
export function archedPorch(f,{id,depth,eaves,rise,width,height,spring,stone,trim,wall,cover,source,round=false,continued=false}){
  const b=building(f,{...shell,id:'st-thomas/'+id,width:f.w,base,depth,eaves,wall,
    roof:{type:'cross-gabled',rise,cover},source,inferred:'Clearance and section of the order, thickness of cheeks.'})
  const front=b.elevation('front',f,{skin:true}),rear=b.elevation('rear',face(f,0,-depth,pi),{skin:true})
  const side=(f.w-width)/2
  for(const k of sides){
    const x=k*(width+side)/2
    f.box(x,(eaves+base)/2,-depth/2,side,eaves-base,depth-2*facingDepth,wall)
    f.block(x,-depth/2,side,depth)
    front.beam(k*f.w/2,eaves+.09,.044,0,eaves+rise+.13,.044,.185,trim)
  }
  f.box(0,(height+eaves)/2,-depth/2,width,eaves-height,depth-2*facingDepth,wall)
  if(round){
    const r=width/2
    for(const [g,name] of [[front,'arch'],[rear,'exit']]){
      g.aperture({x:0,width,top:height,part:name})
      g.part(name,{kind:'passage',x:0,y:height/2,z:-depth/2,width,height,spring,depth})
    }
    // Burton's arch is semicircular, with a single broad ring. Carry
    // the same radius over the soffit to the oak leaf at the far end.
    const rim=[]
    for(let j=0;j<=38;j++)rim.push([r*Math.cos(pi*j/38),spring+r*Math.sin(pi*j/38)])
    for(const k of sides){
      const half=rim.filter(([u])=>k*u>1e-7)
      half.push(k<0?[-r,height]:[0,height],k<0?[0,height]:[r,height])
      pierced(front,half.reverse(),[],dress,depth)
    }
    archOrder(front,0,spring,r,.247,.104,[stone],{depth:.114})
    archOrder(front,0,spring,r+.019,.226,.122,[stone,trim,stone],{count:17,depth:.029})
    archOrder(front,0,spring,r+.216,.075,.172,[trim],{depth:.183})
    for(const k of sides){
      front.box(k*(r+.114),spring/2,.041,.229,spring,.151,dress)
      front.box(k*(r+.111),spring,.079,.416,.132,.313,trim)
      front.box(k*(r+.11),spring-.102,.064,.331,.087,.213,stone)
      front.box(k*(r+.139),.167,.057,.313,.361,.244,stone)
    }
  }else portals({stone,trim})(front,{id:'arch',cut:true,continued,rear,width,height,spring,depth})
  pitch(face(f,0,-depth/2,pi/2),0,eaves,0,depth,f.w,rise,cover,wall)
  return front
}

export function church(){
  // Nave, lower chancel and side aisle are on one level. A wall cap
  // across the whole chancel would pass straight through the east glass.
  const s=site(0,0,-400,349),level=face(s,400,-349)
  const order=gothicOrder(level,{stone,trim,edge,style:'decorated'}),portal=portals({stone,trim})
  function ridge(id,x,z,length,depth,eaves,rise){
    const f=face(level,x,z),spec={...shell,id:'st-thomas/'+id,width:length,depth,eaves,base,wall,roof:{type:'pitched',rise,cover:roof}}
    const b=building(f,spec)
    f.box(0,(base+eaves)/2,-depth/2,length-2*facingDepth,eaves-base,depth-2*facingDepth,wall)
    f.block(0,-depth/2,length,depth)
    pitch(f,0,eaves,-depth/2,length,depth,rise,roof,wall,[])
    const front=b.elevation('south',f,{skin:true}),rear=b.elevation('north',face(f,0,-depth,pi),{skin:true})
    const ends=sides.map(k=>{
      const g=face(f,k*length/2,-depth/2,k*pi/2)
      gableFace(g,{width:depth,base,eaves,rise,wall})
      return b.elevation(k<0?'west':'east',g,{width:depth,top:eaves+rise})
    })
    for(const g of id==='nave'?[front]:id==='aisle'?[rear]:[front,rear]){
      g.box(0,eaves-.14,.063,length,.23,.24,stone)
      eavesGutter(g,length+.191,eaves-.104,.244)
      for(const k of sides)fallPipe(g,k*(length/2-(id==='chancel'?.393:1.109)),eaves-.104,0,.244,.116)
    }
    return {front,rear,west:ends[0],east:ends[1]}
  }
  function traceried(f,id,x,sill,width,height,rise){
    traceriedLights(f,{id,x,sill,width,height,rise,stone,trim,lights:2,design:{lights:[{rise:.53},{rise:.53}]},pitch:.25})
    order.label(f,{x,spring:sill+height-rise,width:width+.21,rise:rise+.135,drop:.16})
  }
  function pier(f,axes,top){
    const stages=[{top:top*.58,width:.74,depth:.82},{top,width:.61,depth:.56,weather:.34},
      {top:top+.37,width:.533,depth:.039,weather:.365}]
    order.buttresses(f,{axes,base:-.46,stages})
    for(const x of axes)dressedSpur(f,x,-.46,stages)
  }
  const nave=ridge('nave',-401.75,353.35,24.5,8,6.96,4.1)
  const aisle=ridge('aisle',-401.75,345.35,24.5,4.9,6.49,2.41)
  const chancel=ridge('chancel',-384.75,353.35,9.5,7.12,5.68,3.24)
  const east=chancel.east
  // East glass at the fork in the churchyard walk. Three upper
  // quatrefoils, phase locked so a cusp meets each mitred intersection.
  const foils=[[-.493,3.936,.406],[.493,3.936,.406],[0,4.676,.345]]
  cutLights(east,{id:'east-window',sill:1.56,width:2.88,height:5.33,rise:1.86,stone,trim,lights:3,
    holes:[...[-.888,0,.888].map(x=>archedLight(x,.13,.764,3.053,.47)),
      ...foils.map(([x,y,r])=>({mouth:roundel(x,y,r,4),maxBevel:.026}))]})
  for(const [x,y,r] of foils)archOrder(east,x,1.56+y,r+.011,.05,.048,[trim],{angle:2*pi,depth:.04})
  order.label(east,{spring:5.03,width:3.08,rise:2.01,drop:.23})
  for(const k of sides)east.beam(0,9.01,.045,k*3.62,5.76,.045,.24,trim)
  gableCross(east,9.1)
  pier(east,[-3.11,3.11],5.13)
  function lancet(f,x,sill,width,height,rise,round=false,sharedSill=false){
    cutLights(f,{id:'lancet-'+x,x,sill,width,height,stone,trim,lights:1,square:true,lancet:true,sharedSill,
      holes:[archedLight(0,.091,width-.194,height-rise-.091,rise,{round})]})
  }
  for(const x of [-2.91,3.14])lancet(chancel.rear,x,2.39,.82,2.41,.51)
  lancet(chancel.front,3.32,2.38,.91,2.68,.356,true)
  squareLights(chancel.front,{id:'western',x:-2.52,sill:1.912,width:2.047,height:2.92,lights:2,
    arch:.264,stone,trim,square:true})
  order.label(chancel.front,{x:-2.52,width:2.226,spring:4.91,drop:.217,stops:false})
  portal(chancel.front,{id:'priest',x:.6,cut:true,width:1.02,height:2.38,spring:1.64})
  pier(chancel.front,[-.66,1.91],4.54)
  // Read from the tower. Two pairs of lancets with *separate* hoods,
  // then Burton's porch, then two triple lights with little upper panels.
  for(const bay of [-9.11,-3.47]){
    for(const k of sides){
      const x=bay+k*.532
      lancet(nave.front,x,2.13,1.061,3.953,.702,false,true)
      order.label(nave.front,{x,spring:5.29,width:1.012,rise:.85,stops:false})
    }
    stoneWash(nave.front,{x:bay,sill:2.13,width:2.125,stone})
    for(const k of [-1,0,1])nave.front.box(bay+k*1.103,5.294,.07,.174,.113,.248,edge)
  }
  for(const x of [5.463,9.754]){
    squareLights(nave.front,{id:'east-'+x,x,sill:2.215,width:2.362,height:3.522,lights:3,
      panels:true,stone,trim,square:true,arch:.348})
    order.label(nave.front,{x,spring:5.827,width:2.49,drop:.4})
  }
  pier(nave.front,[-11.75,-6.21,7.61,11.81],5.48)
  // The north door has the curls of the hinge strap
  // returning into the bar. Hinge positions taken from the boarded leaf.
  portal(aisle.rear,{id:'north-door',x:-2.19,cut:true,width:1.342,height:2.91,spring:1.989})
  const strap=retain(aisle.rear,'strap-scroll')
  for(const y of [.39,1.764])for(const k of sides)for(const v of sides){
    let p=[-2.19+k*.349,y]
    for(let i=1;i<=21;i++){
      const t=i/21,a=t*pi*1.61,r=.126-.057*t
      const q=[-2.19+k*(.349+r*Math.sin(a)),y+v*(.126-r*Math.cos(a))]
      strap.beam(...p,.091,...q,.091,.026,iron)
      p=q
    }
    strap.ball(...p,.093,.024,.024,.017,iron)
  }
  for(const x of [-9.269,-5.494,2.628,8.16])traceried(aisle.rear,'aisle-'+x,x,1.81,1.92,3.87,1.13)
  traceried(aisle.east,'end',0,1.81,1.92,3.87,1.13)
  pier(aisle.rear,[-11.79,-7.33,.184,5.48,11.79],5.41)
  thomasTower(level,order,portal,{shell,base,wall,stone,trim,edge})
  // Hutchinson's vestry (1898). The west window looks out past the
  // diagonal spur. The north face turns back to a pointed oak door.
  const vestry=face(level,-417,345.33)
  const b=building(vestry,{...shell,id:'st-thomas/vestry',width:6,depth:4.33,eaves:3.82,base,wall,roof:{type:'flat',cover:iron}})
  vestry.box(0,1.29,-2.085,5.68,5.06,4.169,wall)
  vestry.block(0,-2.165,6,4.33)
  const back=b.elevation('north',face(vestry,0,-4.33,pi),{skin:true})
  const side=b.elevation('west',face(vestry,-3,-2.165,-pi/2),{width:4.33,skin:true})
  for(const [g,x] of [[back,.807],[side,-.536]]){
    squareLights(g,{id:'vestry-lights',x,sill:1.321,width:2.112,height:2.102,lights:3,arch:.321,stone,trim})
    order.label(g,{x,spring:3.49,width:2.193,drop:.304,stops:false})
  }
  portal(back,{id:'vestry-door',x:-1.963,width:1.119,height:2.713,spring:2.017,cut:true})
  vestry.box(0,3.794,-2.165,6.219,.126,4.563,trim)
  vestry.box(0,3.921,-2.165,6.059,.17,4.392,dress)
  vestry.box(0,4.027,-2.165,6.21,.091,4.56,trim)
  const porch=face(level,-399.56,355.5)
  porch.w=4.21
  const arch=archedPorch(porch,{id:'burton-porch',depth:2.15,eaves:3.57,rise:1.79,width:1.94,height:2.91,spring:1.94,stone,trim,wall,cover:roof,source,round:true})
  portal(nave.front,{id:'south-door',x:2.19,cut:true,width:1.63,height:2.76})
  arch.box(0,3.844,.086,.619,.662,.25,stone)
  arch.box(0,4.189,.133,.72,.117,.27,trim)
  arch.box(0,3.514,.123,.731,.093,.269,edge)
  arch.sign('1621',0,3.766,.222,.51,.21,stone,'#685b47')
  for(const k of sides){
    arch.box(k*.263,3.841,.23,.041,.562,.079,trim)
    arch.beam(k*.356,4.217,.142,0,4.431,.142,.094,trim)
    for(let i=0;i<11;i++){
      const w=i%2?.32:.451
      arch.box(k*(2.105-w/2),.153+i*.309,.006,w,.304,.052,i%2?stone:edge)
    }
  }
  arch.cyl(0,5.508,.024,.119,.173,.226,trim,8)
  arch.ball(0,5.713,.024,.145,.145,.145,stone)
  order.finish()
}

function gableCross(g,y){
  g.box(0,y,.045,.414,.176,.298,stone)
  g.box(0,y+.387,.045,.126,.822,.148,trim)
  g.box(0,y+.54,.045,.541,.127,.148,trim)
  archOrder(g,0,y+.54,.131,.055,.109,[trim],{angle:2*pi,depth:.133})
}
