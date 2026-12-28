// University Hall, July 1901, before the Durham Buildings and bridge.
// Taunt POX0098507 (CC50/00767) shows six attic lights above the
// modillion cornice. The large doors are in the fourth bay, just west
// of centre. Open the leaves against the reveals to see the old inn yard.
import {retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {throughPassage} from '../../architecture/passage.js'
import {face,run,stack,pitch,gradedSill,groundLevel,pi,sides} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {stackBearing} from '../../architecture/roofs/chimney.js'
import {mouldings} from '../../architecture/nearby.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {archPath} from '../../architecture/profiles.js'
import {ivy} from '../../landscape/shoots.js'
import {hallCourt} from './hallCourt.js'

const lime=material('render','#c7b699'),dress=material('ashlar','#d0bd9e')
const stone=material('rubble','#b39e7f'),tiles=material('slate','#84776a')
const brick=material('brick','#985a46'),lead=material('lead','#766f66')
const white=material('paint','#d1c2a6'),oak=material('wood','#5c4230'),iron=material('iron','#393834')
const source='Taunt, July 1901, POX0098507, POX0099081, POX0099092, POX0099102, POX0099113 and POX0099124. OS 1:500 XXXIII.15.23 (1876).'
const inferred='Court measurements, opening heights, gate construction, colour and concealed roof junctions. Placement of the blocked gable uncertain.'
const neck=8,turn=19.77,end=26.17,axis=1.4,span=2.22
const cornice=stockSection('university-hall-hood',[[-.5,-.5],[.08,-.5],[.08,-.23],
  [.19,-.18],[.32,-.04],[.33,.13],[.5,.16],[.5,.38],[-.5,.5]])(dress)

function cellar(f,x,w){
  const sill=groundLevel(f,x)+.04,h=.398
  f.aperture({x,width:w,base:sill,top:sill+h})
  const g=retain(f,'cellar-bars')
  g.box(x,sill+h/2,-.143,w,h,.044,iron)
  const n=Math.round(w/.101)
  for(let i=1;i<n;i++)g.box(x+w*(i/n-.5),sill+h/2,-.031,.019,h,.027,iron)
  g.box(x,sill+h+.039,.035,w+.12,.078,.126,dress)
}

function sash(f,id,x,y,width,height,lights=3,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows,trim:white})
}

function shutter(f,x,y,height,k,width){
  const u=x+k*width/2
  f.box(u,y,.075,width,height,.056,white)
  for(const side of sides){
    f.box(u+k*(width*.5-.029)*side,y,.117,.058,height,.05,white)
    f.box(u,y+side*(height/2-.038),.117,width,.076,.05,white)
    f.box(x,y+.34*side*height,.119,.048,.122,.051,iron)
  }
  f.box(u,y,.115,width,.105,.05,white)
}

// The first four lights have straight guards. The two next to the
// lane have deep cradles with a narrow ledge at their feet.
function guard(f,x,cradle){
  const g=retain(f,'iron-guard'),z=cradle?.396:.21,w=1.32,y=cradle?3.88:3.546
  if(cradle)g.box(x,y-.073,z/2,w,.104,z+.04,lead)
  const h=cradle?.22:.552
  for(const u of [0,h]){
    g.box(x,y+u,z,w+.057,.04,.046,iron)
    for(const k of sides)g.box(x+k*w/2,y+u,z/2,.043,.04,z,iron)
  }
  for(let j=0;j<=12;j++)g.box(x+w*(j/12-.5),y+h/2,z,.018,h,.023,iron)
  for(const k of sides)g.beam(x+k*.46,y-.24,0,x+k*.46,y,z,.041,iron)
}

function gate(f){
  const g=retain(f,'hall-gates')
  for(const k of sides){
    const x=axis+k*(span/2-.083)
    g.box(x,1.506,-.132,.169,3.08,.265,oak)
    g.box(x,3.166,.125,.156,.342,.359,dress)
    // Broad flush leaves and a narrower inset wicket as on the plate.
    const leaf=face(g,x-k*.061,-.76,-k*pi/2)
    // Raise the foot clear of the two rising courses of flags.
    const bottom=Math.max(groundLevel(f,x,-.23),groundLevel(f,x,-1.29))+.138
    const h=2.944-bottom,y=bottom+h/2
    leaf.box(0,y,0,1.057,h,.078,oak)
    leaf.obstacle(0,.047,1.057,.172)
    for(const side of sides){
      leaf.box(side*.47,y,.052,.104,h-.006,.051,oak)
      leaf.box(0,y+side*(h/2-.072),.055,.924,.141,.056,oak)
      leaf.box(0,1.516+side*1.032,.091,1.112,.072,.024,iron)
      leaf.cyl(k*.536,1.516+side*1.032,.092,.027,.027,.174,iron,8)
    }
    if(k===1){
      leaf.box(0,2.23,.068,.874,.091,.045,oak)
      leaf.box(-.325,1.164,.095,.071,.213,.055,iron)
      leaf.ball(-.325,1.164,.158,.04,.04,.048,iron)
    }
  }
  g.box(axis,3.141,.042,span+.21,.273,.212,oak)
  for(let i=-3;i<=3;i++)g.box(axis+i*.279,3.133,.157,.035,.206,.021,iron)
  for(let i=0;i<6;i++)g.box(axis,3.007,-.19-i*1.524,span,.152,.137,oak)
}

function high(f){
  const bays=[-4.61,-2.602,-.598,axis,3.473,5.36]
  for(const [i,x] of bays.entries()){
    sash(f,'drawing-'+i,x,4.838,1.091,2.516,3,6)
    sash(f,'chamber-'+i,x,8.271,1.053,1.834)
    sash(f,'attic-'+i,x,11.219,1.014,1.284)
    f.box(x,6.225,.092,1.609,.267,.388,cornice)
    for(const k of sides)f.box(x+k*.585,4.819,.026,.084,2.693,.139,dress)
    guard(f,x,i>=4)
    if(i===3)continue
    if(i===0){
      for(const k of sides)sash(f,'pair-'+k,x-.29+k*.374,2.454,.674,1.483,2,4)
      f.box(x-.29,1.626,.036,1.621,.113,.19,dress)
    }else{
      sash(f,'lower-'+i,x,2.101,.917,1.837)
      for(const k of sides)shutter(f,x+k*.506,2.101,1.858,k,.371)
    }
  }
  for(const k of sides){
    const x=k*(f.w/2-.289)
    for(let i=0;i<31;i++)f.box(x,(i+.5)*.395,.037,.578,.38,.158,dress)
  }
  cellar(f,-4.437,.41)
  for(const [y,h,z,d] of [[.556,.117,.049,.192],[3.49,.184,.069,.27],[9.758,.107,.066,.274]])
    f.course({y,z,height:h,depth:d,material:dress})
  f.box(0,10.011,.119,f.w+.128,.289,.46,cornice)
  f.box(0,12.253,.076,f.w+.068,.176,.302,cornice)
  for(let i=-18;i<=18;i++)f.box(i*.356,9.857,.116,.147,.143,.256,dress)
  gate(f)
}

function rooms(f,id,depth,eaves,rise,wall,buildRoof){
  const roof={kind:'pitched',cover:tiles,rise}
  return streetRange({id:'high-street/88-89/'+id,period:1901,wall,source,inferred,
    frontDepth:.251,rearDepth:.205,depth,eaves,roof,eavesTrim:!buildRoof},f,buildRoof)
}

function duct(f,x,h){
  eavesGutter(f,f.w,h-.062)
  fallPipe(f,x,h-.062,groundLevel(f,x))
}

// Taunt POX0099124. A stopped Tudor pair survives in the rubble of
// the cross-gable. Keep the stone in both lights, recessed under the hood.
function blockedPair(f,y){
  const g=retain(f,'tudor-remnant'),h=y+.933
  for(const k of sides){
    const x=k*.307
    const arc=archPath(x,h,.27,.173,false)
    sweep(f,reliefColour(dress),[[x-.27,y,.045],...arc.map(([a,b])=>[a,b,.045]),[x+.27,y,.045]],
      [[-.035,-.058],[.054,-.058],[.054,.063],[.014,.063],[.014,.048],[-.035,.017]],
      {up:[0,0,1],closed:true,caps:true})
  }
  g.box(0,h+.297,.074,1.57,.112,.193,dress)
  g.box(0,y-.036,.058,1.384,.081,.119,dress)
  for(const k of sides)g.box(k*.66,y+.536,.043,.088,1.239,.131,dress)
}

// Looking in from the High, the east eaves are low enough to see
// the gables behind. Each cheek dies into the field at its own rake.
function eastWing(s){
  const len=end-neck,h=5.774,d=5.823,rise=2.891,slope=rise*2/d
  const f=face(s,-.87,-(end+neck)/2,pi/2)
  f.w=len
  const gables=[{x:-5.464,w:1.696,lift:1.231,head:.657},{x:3.622,w:2.448,lift:1.688,head:1.092}]
  const {model,front:p}=rooms(f,'east',d,h,rise,stone,(f,{width})=>{
    const wings=[{width,depth:d+.28,y:h+.131-.14*slope,z:-d/2,rise:rise+.14*slope}]
    const cheek=mouldings(f,640),edge=reliefColour(stone)
    for(const {x,w,lift,head} of gables){
      const stop=(lift+head)/slope
      wings.push({x,y:h+lift+.127,z:(.16-stop)/2,width:stop+.16,depth:w+.21,rise:head,yaw:pi/2})
      for(const k of sides){
        const a=x+k*w/2
        const points=[[a,h,0],[a,h+lift,0],[a,h+lift,-lift/slope]]
        cheek(edge,...(k<0?points:points.reverse()))
        f.beam(x,h+lift+head+.021,.089,x+k*(w/2+.058),h+lift,.089,.107,dress)
      }
      f.gable(x,h+lift,-.086,.181,head,w,stone,pi/2)
    }
    roofPlanes(f,{wings,thickness:.137,colour:tiles})
    stackBearing(f,0,h+rise+.131,-d/2,width,d,slope)
  })
  for(const [i,{x,w,lift}] of gables.entries()){
    const panel=model.elevation('roof-'+i,face(f,x,0),{width:w,base:h,top:h+lift,skin:true,wall:stone})
    if(i)blockedPair(panel,h+.173)
    else sash(panel,'attic',0,h+.659,.812,.962,2,3)
  }
  for(const x of [-6.21,-1.081,4.968])sash(p,'kitchen-'+x,x,1.658,1.178,1.579)
  for(const x of [-5.477,-.93,4.884])sash(p,'room-'+x,x,4.331,1.042,1.377)
  for(const x of [-3.21,1.929]){
    p.door({id:'yard-'+x,x,width:1.017,sill:gradedSill(p,x,1.017,.108),height:2.188,paint:oak,kind:'boarded'})
  }
  p.opening({id:'two-light',kind:'square',x:1.926,y:4.254,width:1.24,height:1.217,lights:2,bars:0,trim:dress})
  cellar(p,-6.201,1.104)
  cellar(p,-1.091,1.133)
  for(const [a,b] of [[-len/2,-6.312],[-4.616,2.398],[4.846,len/2]])
    eavesGutter(p,b-a,h-.072,.176,(a+b)/2)
  fallPipe(p,-4.405,h-.072,groundLevel(p,-4.405))
  stack(p,-1.96,h+rise+.233,-d/2,3,brick)
  ivy(p,[[-4.252,2.43,.057,.315,1.88],[-3.354,3.029,.052,1.462,.484],[-3.634,4.731,.046,.694,1.24]])
}

function westWing(s){
  // Step the upper rooms back where the garden wall turns in.
  const f=face(s,3.71,-(turn+neck)/2,-pi/2)
  f.w=turn-neck
  const {front:p,rear}=rooms(f,'west',2.108,7.814,1.359,lime)
  for(const x of [-3.866,-.578,3.255]){
    sash(p,'room-'+x,x,3.97,1.068,1.482)
    sash(p,'upper-'+x,x,6.613,.993,1.147)
    sash(rear,'garden-'+x,-x,3.96,1.044,1.51)
  }
  sash(p,'wide',-4.568,1.616,1.917,1.409,4)
  sash(p,'door-light',2.915,1.621,1.145,1.498)
  p.door({id:'stair',x:1.295,width:1.046,height:2.144,sill:gradedSill(p,1.295,1.046,.108),paint:oak})
  p.opening({id:'landing',x:-2.074,y:5.237,width:.768,height:1.149,kind:'casement',rows:3,lights:2})
  duct(p,4.877,7.814)
  stack(p,-1.71,9.172,-1.054,3,brick)
  ivy(p,[[-1.689,1.506,.052,.707,1.368],[-.109,1.916,.047,.87,.933]])
  const q=face(s,2.47,-(end+turn)/2,-pi/2)
  q.w=end-turn
  const {front:r}=rooms(q,'wash-house',2.396,5.851,1.456,lime)
  r.opening({id:'wash-house',x:.74,y:1.61,width:1.695,height:1.425,kind:'casement',lights:3,rows:3})
  sash(r,'loft',.12,4.231,1.122,1.474)
  duct(r,2.461,5.851)
  const back=face(s,-1.164,-end)
  back.w=11.06
  const {front:t,rear:out}=rooms(back,'cross',5.32,6.04,2.338,stone)
  t.door({id:'end-gate',x:1.924,width:2.185,height:2.57,kind:'boarded',paired:true,paint:oak,sill:gradedSill(t,1.924,2.185,.108)})
  sash(t,'room',1.904,4.528,1.288,1.426)
  for(const x of [-4.19,-1.813,2.174,4.199])sash(out,'garden-'+x,x,4.46,1.023,1.351)
  stack(t,-4.423,8.485,-2.66,3,brick)
}

export function universityHall(){
  const s=run(805.4,250.97,792.25,248.4),h=12.336,rise=2.596
  const {front,rear}=throughPassage(s,{
    id:'high-street/88-89',period:1901,source,inferred,depth:neck,eaves:h,wall:lime,
    frontDepth:.303,rearDepth:.222,roof:{kind:'pitched',cover:tiles,rise}
  },{id:'entrance',x:axis,width:span,height:3.072,clearance:2.885,
    reveals:sides.map(side=>({id:side<0?'east':'west',side,doors:[
      {id:'inner',at:side<0?3.065:5.116,width:1.036,height:2.182,kind:'panelled',paint:oak}]}))})
  high(front)
  pitch(s,0,h,-neck/2,s.w,neck,rise,tiles,lime)
  for(const k of sides)stack(s,k*(s.w/2-.699),h+rise-.251,-neck/2,3,brick)
  sash(rear,'stair',-1.38,8.658,1.113,1.49)
  for(const x of [-4.386,1.924,4.927])sash(rear,'attic-'+x,x,11.091,.969,1.131)
  rear.box(-axis,3.169,.059,span+.359,.244,.246,oak)
  ivy(rear,[[-1.402,3.573,.056,2.211,.314],[-3.021,4.552,.038,.391,1.72],
    [-.076,4.274,.041,.423,1.127],[-1.078,5.722,.038,.346,1.828],[-.792,6.92,.067,.697,.712]])
  eastWing(s)
  westWing(s)
  hallCourt(s)
}
