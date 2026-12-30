import {Color} from 'three'
import {panels} from '../../core/facade.js'
import {stockLoft,stockSection} from '../geometry/stock.js'
import {material} from '../materials.js'
import {mouldings,patch} from '../nearby.js'

// Preserve an explicit specification. In the older palettes 'tile'
// includes both grey stone slates and the much redder fired clay.
const tags={slate:4,lead:6,tile:7,cutSlate:22}
export function covering(c){
  if(c.role||typeof c==='object'&&!c.isColor)return c
  const t=c.isColor?c:new Color(c)
  return material(c==='#666869'?'lead':t.r>1.68*t.g?'tile':'slate',c)
}

// The same finish numbers are used by the static box records. Clip,
// batch and light the top separately from the soffit and metalwork.
export function roofSheet(f,cover,range=1600){
  const tag=tags[covering(cover).role]
  return mouldings(f,range,tag)
}
export function roofPatch(f,cover,range=1600){
  return patch(f,range,tags[covering(cover).role])
}

// Use the same divisions as the surface shaders for older roof palettes.
// Elford, Swinbrook school (POX0165967, 1906) shows a heavy projecting
// stone edge. Compare the much finer lines of Holywell, POX0149532 (1907).
// Sections, gauges and the unseen backing timbers are inferred.
export function roofKind(cover){
  if(cover.role!=='slate')return cover.role
  const {r,g,b}=new Color(cover.tint)
  return r>.21&&b<.64*g?'thatch':r>1.2*b?'stone':'slate'
}

// A common rafter is set out at its centre, the roof planes at the
// weather face. Crossing ridges, lead cheeks and stacks need the same
// height above that line. Measure the 154 mm build-up normal to it.
export function pitchSection(depth,rise){
  const fall=2*rise/depth,angle=Math.atan(fall),cos=Math.cos(angle)
  return {fall,angle,cos,thickness:.154/cos,reach:.08*cos+.077*Math.sin(angle)}
}

// Keep the split tails in a single strip of seven, bedded together
// further up the slope. Deep notches stop behind the drip. The exposed
// width of the last course takes up the odd fraction at a verge.
const joints=[[-.5,.42],[-.33,.35],[-.21,.46],[-.07,.34],[.09,.5],[.2,.37],[.37,.43],[.5,.36]]
const plan=[[-.5,-.5]]
for(const [i,[x,z]] of joints.entries()){
  if(i)plan.push([x-.002,z])
  if(i&&i<joints.length-1)plan.push([x,-.11])
  if(i<joints.length-1)plan.push([x+.002,z+.037])
}
plan.push([.5,-.5])
const stoneTails=stockLoft('stone-tails',[-.5,.5].map(y=>plan.map(([x,z])=>[x,y,z])))

// A run of half-bonded units shares one solid. End on the centre line
// of a unit so that each exposed end has a complete section. The two
// shoulders of each cut are separate from the narrow joint at its root.
function jointed(name,n,half,section,bed){
  const ring=(x,profile)=>profile.map(([z,y])=>[x,y,z])
  const rings=[ring(-.5,section)]
  for(let i=0;i<n;i++){
    const x=(i+.5)/n-.5,d=half/n
    rings.push(ring(x-d,section),ring(x-d*.36,bed),ring(x+d*.36,bed),ring(x+d,section))
  }
  rings.push(ring(.5,section))
  const stockShape={name,rings,jointed:true}
  return paint=>({stockShape,paint})
}

// Use the grain of one piece across the cut edges and caps.
function dressed(kind,cover){
  if(kind==='slate')return material('cutSlate',cover.tint)
  if(kind==='stone')return material('ashlar',cover.tint)
  return cover
}

// Keep the undercourse continuous behind the slots. A slate cleaves
// back from its nose. The clay tile has a thicker, rounded leading edge.
// The nominal widths follow the .264 and .167 m gauges of the roof field.
const slateTail=[[-.5,-.5],[.39,-.5],[.418,-.42],[.418,-.16],[.1,-.16],[.1,-.055]]
const slateTails=jointed('slate-tails',5,.018,
  [...slateTail,[.489,-.055],[.5,.026],[.5,.38],[.472,.5],[-.5,.18]],
  [...slateTail,[.244,-.055],[.25,.021],[.25,.071],[.23,.126],[-.5,.18]])
const tileTail=[[-.5,-.43],[.28,-.5],[.36,-.42],[.36,-.25],[.06,-.18],[.06,-.061]]
const tileTails=jointed('tile-tails',8,.032,
  [...tileTail,[.38,-.19],[.464,-.159],[.5,-.045],[.5,.144],[.444,.337],[.28,.5],[-.5,.21]],
  [...tileTail,[.131,-.074],[.165,-.063],[.19,-.031],[.19,.034],[.159,.094],[.12,.128],[-.5,.21]])

// A short undercourse beds the first full length of slate. Thicker fired
// tiles turn down at the nose. A cut reed butt returns under the coat.
// Depth, thickness, projection down the pitch, lift at the eave (radians),
// section and nominal width of one laid strip.
const tails={
  stone:[.393,.059,.069,.076,stoneTails,2.52],
  slate:[.203,.036,.052,.034,slateTails,5*.264],
  tile:[.206,.052,.051,.051,tileTails,8*.167],
  thatch:[.518,.354,.218,.114,stockSection('reed-butt',[
    [-.5,-.34],[.14,-.49],[.35,-.48],[.48,-.26],[.5,.18],[.39,.37],[.18,.46],[-.5,.5]])],
  lead:[.11,.066,.029,0,stockSection('lead-drip',[
    [-.5,.1],[.21,.1],[.25,-.5],[.5,-.41],[.46,.43],[-.5,.43]])]
}
export function laidEaves(f,a,b,fall,cover){
  if(!(fall>.12&&fall<2&&Math.abs(a[1]-b[1])<.001))return
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz)
  const kind=roofKind(cover)
  if(length<1.25||!tails[kind])return
  const [depth,thickness,reach,lift,section,strip=length]=tails[kind]
  const yaw=Math.atan2(-dz,dx),slope=Math.atan(fall),angle=slope-lift
  const n=Math.max(1,Math.round(length/strip))
  // Pivot at the back of the first course. The underlap stays buried
  // while the tail kicks up clear of the fascia and discharges outboard.
  const seat=reach-depth,level=.003-thickness/2
  const out=seat*Math.cos(slope)+depth/2*Math.cos(angle)+level*Math.sin(angle)
  const y=a[1]-seat*Math.sin(slope)-depth/2*Math.sin(angle)+level*Math.cos(angle)
  const edge=section(dressed(kind,cover))
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    f.box(a[0]+t*dx-dz*out/length,y,a[2]+t*dz+dx*out/length,
      length/n,thickness,depth,edge,yaw,0,angle)
  }
}

// The horizontal plate stops at a gable. Its bed runs back inside the
// masonry but the projecting edge drops below the underside of the pitch.
const fascia=stockSection('eaves-board',[
  [-.5,-.37],[.254,-.37],[.254,-.47],[.294,-.5],[.455,-.5],[.5,-.454],
  [.5,-.333],[.461,-.302],[.461,-.27],[.5,-.233],[.5,.5],[-.5,.5]])
const bed=stockSection('eaves-bed',[
  [-.5,-.5],[.04,-.5],[.36,-.23],[.36,-.15],[.5,-.15],[.5,.5],[-.5,.5]])
// Rip the board to one depth over a row of high attic lights. At a
// projecting bay that runs right up through the plate, stop it on the
// jamb. The cuts arrive after the roof, including yard-side openings.
export function wallHead(f,width,top,height,z,depth,finish){
  const cuts=[]
  let bottom=top-height
  for(const o of f.cut?.openings??[]){
    if(o.bottom>=top||o.head<=bottom)continue
    if(o.head+.012>=top){
      const centre=f.facing?(f.facing.left-f.facing.right)/2:0
      cuts.push({left:o.left+centre,right:o.right+centre,head:top})
    }
    else bottom=o.head+.012
  }
  for(const cut of cuts)cut.bottom=bottom
  if(cuts.length)panels(width,bottom,top,cuts,(x,y,w,h)=>f.box(x,y,z,w,h,depth,finish))
  else f.box(0,(bottom+top)/2,z,width,top-bottom,depth,finish)
}
export function eavesBoards(s,d,h,r,c,wall,faces){
  const kind=roofKind(covering(c))
  const stone=kind==='stone'||wall?.role==='ashlar'
  const finish=stone?bed(material('ashlar','#b9a98d')):
    fascia(material('wood',kind==='thatch'?'#69563f':wall?.role==='brick'?'#ac9d83':'#cbbfa8'))
  const height=Math.min(.253,.167+.083*(2*r/d))
  if(faces)s.beforeBatch(()=>{
    for(const f of faces)wallHead(f,s.w+.081,h-.008,height,.028,.146,finish)
  })
  else for(const k of [-1,1])s.box(0,h-height/2-.008,(k-1)*d/2+k*.028,s.w+.081,height,.146,finish,k<0?Math.PI:0)
}

// The bed shows through the butt joint but never rises to the arris.
// Group several caps in one instance, leaving lead and reed continuous.
function caps(name,n,section){
  return jointed(name,n,.016,section,section.map(([z,y])=>[z*.93,y*.923-.0385]))
}
const ridges={
  slate:[.245,.097,caps('angle-ridge',4,[[-.5,-.5],[-.5,-.33],[-.48,-.28],[-.438,-.246],
    [-.066,.477],[-.03,.5],[.03,.5],[.066,.477],[.438,-.246],[.48,-.28],[.5,-.33],[.5,-.5]]),4*.45],
  stone:[.333,.118,caps('stone-ridge',3,[[-.5,-.5],[-.5,-.24],[-.24,.27],[-.1,.5],
    [.1,.5],[.42,-.11],[.5,-.19],[.5,-.5]]),3*.61],
  tile:[.272,.119,caps('round-ridge',5,[[-.5,-.5],[-.5,-.28],[-.38,-.18],[-.354,.077],
    [-.31,.23],[-.18,.43],[-.091,.482],[0,.5],[.091,.482],[.18,.43],[.31,.23],[.354,.077],
    [.38,-.18],[.5,-.28],[.5,-.5]]),5*.326],
  lead:[.178,.078,stockSection('roll-ridge',[[-.5,-.5],[-.5,-.33],[-.21,-.17],[-.25,.26],[-.1,.5],
    [.1,.5],[.25,.26],[.21,-.17],[.5,-.33],[.5,-.5]])],
  thatch:[.793,.173,stockSection('reed-ridge',[[-.5,-.5],[-.5,-.31],[-.31,.17],[-.16,.42],[0,.5],
    [.16,.42],[.31,.17],[.5,-.31],[.5,-.5]])]
}
// The supplied level is the intersection of the two TOP faces. Set the
// bed down the pitch so the ridge bears on the covering on both sides.
export function ridgeCap(f,x,y,z,width,fall,cover){
  const kind=roofKind(cover)
  const [depth,rise,section,strip]=ridges[kind]??ridges.slate
  const height=rise+.5*depth*fall+.016
  const colour=kind==='stone'?material('ashlar','#908472'):kind==='thatch'?'#ac9367':dressed(kind,cover)
  const n=strip?Math.max(1,Math.round(width/strip)):1,cap=section(colour)
  for(let i=0;i<n;i++)f.box(x+width*((i+.5)/n-.5),y+rise-height/2,z,width/n,height,depth,cap)
}

const rake=caps('stone-verge',3,[
  [-.5,-.5],[.206,-.5],[.222,-.413],[.25,-.413],[.266,-.5],[.32,-.5],
  [.38,-.34],[.5,-.34],[.5,.31],[.33,.5],[-.5,.43]])
const barge=stockSection('barge',[
  [-.5,-.5],[.23,-.5],[.321,-.465],[.321,-.346],[.273,-.303],
  [.321,-.264],[.36,.171],[.456,.205],[.5,.228],[.5,.5],[-.5,.5]])
// Project the ends of the courses beyond the timber. The bedding covers
// the joint with the bargeboard up to the underside of the projecting lip.
const lap=[[-.5,-.5],[.059,-.5],[.123,-.397],[.123,.074],[.388,.074],[.5,.242],[.5,.5],[-.5,.5]]
const vergeBed=[[-.5,-.5],[.059,-.5],[.123,-.397],[.123,.074],[.153,.074],[.18,.133],[.18,.283],[-.5,.283]]
const slateEdge=jointed('slate-verge',7,.028,lap,vergeBed)
const tileEdge=jointed('tile-verge',11,.043,lap,vergeBed)
export function verge(f,x,y,z,span,rise,k,side,cover){
  const kind=roofKind(cover)
  if(kind==='lead'||kind==='thatch'||span<1.1||rise<.4)return
  const angle=Math.atan2(rise,span),stone=kind==='stone'
  const edge=stone?rake(material('ashlar','#b6a68a')):barge(material('wood','#766755'))
  const slope=Math.hypot(span,rise),length=slope+.125
  const yaw=side*Math.PI/2,roll=side*k*angle
  // Set the trim below the top face for an ordinary timber verge.
  // A stone coping, in contrast, must shed clear of the slates.
  const n=stone?Math.max(1,Math.round(length/(3*.65))):1
  for(let i=0;i<n;i++){
    const u=length*((i+.5)/n-.5)/slope
    f.box(x+side*(stone?-.017:.046),y+rise*(.5-u)+(stone?.064:-.048),
      z+k*(span*(.5+u)+.034),length/n,stone?.185:.162,stone?.225:.084,edge,yaw,roll)
  }
  if(kind!=='slate'&&kind!=='tile')return
  const clay=kind==='tile',lip=(clay?tileEdge:slateEdge)(dressed(kind,cover))
  const {reach,thickness}=pitchSection(2*span,rise)
  const run=span+reach,count=Math.max(1,Math.round(run*slope/span/(clay?11*.115:7*.19)))
  const h=clay?.062:.054,level=y+rise+thickness/2+(.01-h/2)*slope/span
  for(let i=0;i<count;i++){
    const t=run*(i+.5)/count
    f.box(x+side*.081,level-t*rise/span,z+k*t,run*slope/span/count,h,.067,lip,yaw,roll)
  }
}
