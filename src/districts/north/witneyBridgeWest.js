import {hippedRange} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {throughRange} from '../../architecture/passage.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {face,run,gradedSill,pi,sides,pitch,stack,trim,slate,brick,iron,oak} from '../../architecture/range.js'
import {yardStair} from '../../architecture/yardStair.js'
import {path} from '../../landscape/cover.js'

// March 1905. Read OS SP3510SE along the chord between the break
// beyond No.11 and the Court Inn. The shop at 19 comes forward of
// 17, and the second half turns back towards the Inn. NHLE grid refs
// fall inside the plots, not on the street face.
const stone=material('rubble','#beac90'),wash=material('render','#e2d7c1')
const dress=material('ashlar','#d4c3a5'),pale=material('paint','#e8e1cf')
const grey='#817561',pine='#354a40',rust='#773f33'
const source='OS 25-inch SP3510SE, Taunt POX0134009 (1905)'
const inferred='Plot divisions, returns, thresholds, earlier roofing and joinery colours approximate.'
function plot(name,depth,eaves,rise,record,wall=stone,cover=grey){
  return {id:'witney/bridge-street-'+name,period:1905,source:source+record,
    inferred,depth,eaves,roof:{rise,cover},wall}
}
function light(f,id,x,y,width,height,lights=2,rows=2,kind='sash',lintel=oak){
  f.opening({id,x,y,width,height,kind,lights,rows,trim:pale})
  if(lintel)f.box(x,y+height/2+.094,.022,width+.36,.178,.149,lintel)
}
function door(f,id,x,width,kind,paint=pine,height=2.09){
  const sill=gradedSill(f,x,width,.135)
  f.door({id,x,width,height,sill,kind,paint,trim:paint,paired:width>1.57})
  f.box(x,sill+height+.1,.026,width+.41,.195,.171,oak)
  f.box(x,sill-.33,.089,width+.21,.639,.324,dress)
}
function dormer(f,x,h,d,r,width=1.55,kind='casement'){
  const z=-.48,foot=h-z*2*r/d,top=foot+1.32,rise=.61
  const g=face(f,x,z),depth=(top-foot+rise)*d/(2*r)
  const w=f.elevation('dormer-'+x,g,{width,base:foot-.14,top,skin:true,wall:wash})
  g.box(0,foot+.59,-depth/2-.08,width,1.46,depth-.16,stone)
  pitch(face(g,0,-depth/2,pi/2),0,top,0,depth,width,rise,grey,wash)
  for(const k of sides)g.beam(k*(width/2+.04),top,.047,0,top+rise+.041,.047,.115,trim)
  light(w,'attic',0,foot+.645,width-.31,1.056,2,2,kind,null)
}

// NHLE 1367930. The canted pair belongs to the projecting addition,
// not the four-window range behind. Its C18 boarded passage door
// stands folded back here. Outshut glazing before replacement inferred.
function shopAndHouse(at){
  const ref=', NHLE 1367930'
  const s=run(...at(11.55,-.54),...at(23.83,-.74))
  const d=7.09,h=5.62,r=3.3,x=4.67,width=2.12
  const {ends:[street,back]}=throughRange(s,plot('17',d,h,r,ref),{id:'way',x,width,height:2.57,lintel:oak})
  pitch(s,0,h,-d/2,s.w,d,r,grey,stone)
  const f=street.upper,lower=street.flanks[-1],shift=(s.w-lower.w)/2
  for(const [i,u] of [-4.73,-1.97,1.31,4.53].entries()){
    light(f,'upper-'+i,u,4.27,1.79,1.41,3,3,'casement')
    if(i>1)light(back.upper,'yard-'+i,-u,4.08,1.18,1.31,2,3,'casement')
  }
  for(const u of [-4.71,-2.34])light(lower,'sash-'+u,u+shift,1.45,1.36,1.62)
  for(const u of [-3.13,3.46])dormer(f,u,h,d,r)
  const lobby=projection(lower,'lobby',face(lower,1.2+shift,.98),{
    width:4.08,depth:1.04,base:-.74,top:2.44,wall:stone})
  door(lobby,'door',1.23,1.01,'glazed')
  light(lobby,'case',-.76,1.38,1.82,1.49,3,3,'fixed')
  lobby.box(0,2.63,-.47,4.31,.13,1.4,slate,0,0,.37)
  lobby.block(0,-.49,4.08,.98)
  const gate=face(s,x+width/2-.081,-1.23,-pi/2)
  gate.box(0,1.23,0,2.08,2.31,.083,oak)
  for(const y of [.48,1.95]){
    gate.box(-.2,y,.053,1.64,.079,.034,iron)
    gate.cyl(.62,y,.078,.078,.078,.04,iron,7,0,pi/2)
  }
  gate.obstacle(0,0,2.08,.083)
  for(const z of [-.84,-3.48,-6.25])s.box(x,2.521,z,width,.127,.168,oak)
  door(back.flanks[-1],'yard-door',-1.62,1.02,'boarded',oak)
  stack(s,-.26,h+r-.51,-d/2,3,brick)
  path([s.point(x,1.84),s.point(x,-d-.7),at(27.65,-17.3),at(23.23,-33.7)],1.52)

  const shop=run(...at(23.83,.32),...at(29.68,.22))
  const {front,rear}=hippedRange(plot('19',7.81,5.62,2.36,ref),shop)
  const sill=gradedSill(front,0,1.02,.145)
  front.door({id:'half-glazed',width:1.02,height:2.28,sill,kind:'glazed',paint:pine,trim:pine})
  front.box(0,sill-.31,.18,1.19,.599,.42,dress)
  for(const k of sides){
    const u=k*1.65
    front.bay({id:'case-'+k,x:u,width:2.05,frontWidth:1.36,projection:.525,base:-.6,
      top:2.55,y:1.5,height:1.85,joinery:'fixed',lights:3,returnLights:1,rows:4,
      surround:pine,trim:pale,courses:[.38]})
    front.obstacle(u,.25,2.05,.53)
    light(rear,'room-'+k,-u,4.14,1.14,1.41,2,3,'casement')
  }
  front.box(0,2.7,.18,5.56,.28,.52,pine)
  front.box(0,2.87,.21,5.69,.094,.693,trim)
  light(front,'three-light',.12,4.16,1.87,1.42,3,3,'casement')
  door(rear,'yard',1.49,.97,'boarded',oak)
  light(rear,'back',-1.08,1.31,1.56,1.17,3,2,'casement')
  stack(shop,1.81,7.54,-3.61,2,brick)
}

// Between the last mixed dormers of 11 and the projecting pair of
// bays. The end wall returns at the small break on the OS. Individual
// door sites and the division of the longer roof are inferred.
function cottages(at){
  const first=streetRange({...plot('13-15',6.83,5.21,3.13,', near No.11'),gableEnds:[-1]},
    run(...at(0),...at(11.55,-.54)))
  const f=first.front
  for(const k of sides){
    const x=k*3.72
    door(f,'lobby-'+k,k*1.01,.96,'panelled',k<0?pine:oak)
    light(f,'below-'+k,x,1.46,1.81,1.45,3,3,'casement')
    light(f,'above-'+k,k*3.18,4.06,1.54,1.26,3,2,'casement')
    dormer(f,k*3.22,5.21,6.83,3.13,1.37)
    door(first.rear,'kitchen-'+k,k*1.22,.88,'boarded',oak,1.99)
    light(first.rear,'rear-'+k,-x,4.1,1.07,1.19,2,2,'casement')
  }
  light(first.ends[-1],'stair',-.58,2.87,.87,1.08,1,3,'fixed')
  stack(f,0,8.03,-3.41,4,stone)
  path([at(-1.19,1.35),at(-1.19,-7.56),at(-3.54,-17.27)],1.53)

  // Long strip plots. The narrower northern tenement turns towards
  // the inn earlier than the roof on the other side of the court.
  const h=streetRange(plot('21-23',6.35,5.78,2.84,', middle strip plots',stone,slate),
    run(...at(29.68,-1.06),...at(41.98,-1)))
  for(const [i,x] of [-4.76,-1.31,1.44,4.71].entries()){
    light(h.front,'first-'+i,x,4.43,1.13,1.5,2,4,'sash',dress)
    if(i===0||i===2)door(h.front,'door-'+i,x,.96,'panelled',i?rust:oak)
    else light(h.front,'lower-'+i,x,1.55,1.59,1.66,3,4,'sash',dress)
    if(i===1)door(h.rear,'yard',-x,.89,'boarded')
    if(i===2||i===3)light(h.rear,'room-'+i,-x,4.28,1.16,1.33,2,3,'casement')
  }
  h.front.course({height:.41,depth:.17,y:.13,material:dress})
  stack(h.front,.05,8.31,-3.19,3,brick)
  const house=streetRange(plot('25',6.81,5.27,2.72,', middle strip plots',dress),
    run(...at(41.98,-1),...at(49.62,-.96)))
  door(house.front,'door',-2.63,1.04,'glazed')
  light(house.front,'parlour',.98,1.48,2.42,1.52,4,3,'fixed')
  for(const x of [-1.88,1.53]){
    light(house.front,'upper-'+x,x,4.04,1.14,1.42,2,4)
    light(house.rear,'upper-'+x,-x,3.98,1.21,1.33,2,2,'casement')
  }
  door(house.rear,'yard',1.19,.94,'boarded')
  stack(house.front,2.86,7.94,-3.41,2,stone)
}

// NHLE 1053081. Three six-pane sashes upstairs, but five openings
// below. Preserve both central doors and the unequal pairs flanking
// them. Stone slates conjectured before the concrete tiles.
function twoHouses(at){
  const {front:f,rear}=streetRange(plot('27-29',7.23,5.8,3.21,', NHLE 1053081',wash),
    run(...at(49.62,-.96),...at(61.29,-.83)))
  f.course({height:.54,y:.16,depth:.18,material:dress})
  for(const x of [-3.84,.03,3.64])light(f,'upper-'+x,x,4.42,1.16,1.58,3,2)
  for(const x of [-1.72,-.18])door(f,'door-'+x,x,.98,'panelled',x< -1?oak:rust)
  light(f,'barred',-4.07,1.48,1.78,1.64,3,4,'fixed')
  for(const x of [1.77,4.22]){
    light(f,'horned-'+x,x,1.54,1.27,1.79,1,2)
    for(const k of sides)f.box(x+k*.612,1.46,.012,.041,.24,.055,pale)
  }
  for(const k of sides){
    dormer(f,k*3.07,5.8,7.23,3.21,1.48)
    stack(f,k*5.29,8.79,-3.61,2,brick)
    door(rear,'kitchen-'+k,k*1.41,.96,'boarded',oak)
    light(rear,'room-'+k,k*1.68,4.12,1.11,1.32,2,3,'casement')
  }
  const pair=streetRange(plot('31-33',6.6,5.36,2.37,', narrow plots flanking 35',stone,slate),
    run(...at(61.29,-.83),...at(72.66,-.53)))
  for(const k of sides){
    const x=k*2.32
    door(pair.front,'door-'+k,k*4.56,.97,'panelled',k<0?pine:oak)
    light(pair.front,'lower-'+k,x,1.49,1.68,1.54,k<0?2:3,3,k<0?'sash':'casement')
    light(pair.front,'upper-'+k,x,4.08,1.46,1.39,3,2,'casement')
    light(pair.rear,'room-'+k,-x,4.13,1.11,1.28,2,2,'casement')
    door(pair.rear,'back-'+k,k*1.25,.86,'boarded',oak)
  }
  stack(pair.front,-.16,7.34,-3.3,3,stone)
}

function eared(f,x,y){
  light(f,'sash-'+x+'-'+y,x,y,1.21,1.63,2,4,'sash',null)
  for(const k of sides){
    f.box(x+k*.685,y,.012,.167,1.72,.18,dress)
    f.box(x+k*.771,y+.847,.042,.241,.233,.195,dress)
  }
  f.box(x,y+.915,.032,1.59,.179,.204,dress)
}

// SP3587310328 locates the stucco front directly beside the inn.
// NHLE 1053080 gives six eared windows, one dormer, an open pediment
// and a shop to the left. The shop is dated only to the early C20.
// Assume it is present in 1905 but omit any attribution or lettering.
function pedimentHouse(at,extent){
  const f=run(...at(72.66,-.53),...at(extent))
  const {front,rear}=streetRange(plot('35-37',7.43,6.51,2.97,', NHLE 1053080',wash),f)
  for(const x of [-7.55,-4.74,-1.67,1.48,4.81,7.64]){
    eared(front,x,5.02)
    if(x>0)eared(front,x,1.64)
  }
  front.shop({id:'shop',x:-6.04,width:5.36,tint:'#464945',entry:1,style:'oak',lights:3,return:'square'})
  const x=-1.67
  const sill=gradedSill(front,x,1.32,.161)
  front.door({id:'entrance',x,width:1.32,height:2.47,sill,kind:'panelled',paint:pine,trim:dress})
  front.box(x,sill-.29,.154,1.76,.54,.46,dress)
  for(const k of sides){
    const u=x+k*.785
    front.box(u,sill+1.235,.06,.193,2.47,.212,dress)
    front.box(u,sill+2.716,.23,.62,.141,.56,dress)
    front.beam(u,sill+2.31,.071,u,sill+2.66,.417,.148,dress)
    front.beam(x+k*1.127,sill+2.78,.296,x,sill+3.28,.296,.153,dress)
    front.beam(x+k*1.166,sill+2.86,.321,x,sill+3.38,.321,.077,slate)
    for(let i=0;i<14;i++){
      const w=i%2?.52:.36
      front.box(k*(f.w-w)/2,.22+i*.444,.029,w,.42,.149,dress)
    }
  }
  dormer(front,x,6.51,7.43,2.97,1.67,'sash')
  door(rear,'panelled',-x,1.34,'panelled',pine,2.33)
  for(const u of [-6.52,-3.32,1.65]){
    if(u<0)light(rear,'back-'+u,u,1.41,1.46,1.47,3,3,'casement')
    light(rear,'chamber-'+u,u,4.77,1.24,1.45,2,3,'casement')
  }
  stack(f,-8.29,9.08,-3.71,3,stone)
  f.box(-8.29,9.89,-3.71,1.34,.54,.74,material('brick',brick))
}

// SP3510SE. Set the backs on their own skew axes. The strips widen
// and then close against the orchard. Avoid windows against a return.
function backs(at){
  function wing(id,a,b,d,h,r,record='',cover=grey){
    return streetRange({...plot(id,d,h,r,record,stone,cover),gableEnds:[1]},
      run(...at(...a),...at(...b)))
  }
  // No.17's plank loft door in the rubble rear range is listed.
  const loft=wing('17-loft',[19.72,-8.09],[14.66,-29.08],5.26,5.14,2.43,', NHLE 1367930')
  const f=loft.front
  for(const [i,x] of [-8.71,-5.55,-1.87,1.36,4.63,8.47].entries()){
    if(i===1||i===5)door(f,'stores-'+i,x,i===1?1.81:.96,'boarded',oak)
    else light(f,'low-'+i,x,1.48,1.23,1.36,2,3,'casement')
    if(i===3)continue
    light(f,'upper-'+i,x,4.04,1.08,1.24,2,2,'casement')
  }
  f.door({id:'hayloft',x:1.36,width:1.53,height:1.84,sill:2.82,paired:true,kind:'boarded',paint:oak})
  f.box(1.36,4.92,.56,.17,.165,1.31,oak)
  f.beam(1.36,4.26,.032,1.36,4.87,.93,.107,oak)
  light(loft.ends[1],'hay',0,5.69,.83,.84,2,2,'fixed')
  stack(f,-7.62,7.25,-2.64,2,brick)

  const smith=wing('middle-stores',[39.28,-7.63],[34.67,-31.06],4.24,3.63,1.88,'',slate)
  for(const x of [-9.34,-5.33,2.03,9.41])light(smith.front,'light-'+x,x,1.77,1.67,1.54,3,3,'fixed')
  door(smith.front,'load',-1.53,2.71,'boarded',oak,2.69)
  door(smith.front,'yard',5.87,1.04,'boarded',oak)
  light(smith.ends[1],'end',0,1.83,1.89,1.44,3,2,'fixed')
  const north=wing('27-back',[52.18,-8.36],[48.58,-24.37],4.25,4.77,2.14,', NHLE 1053081')
  const south=wing('29-back',[55.92,-22.81],[57.72,-8.38],3.89,4.33,1.86,', NHLE 1053081')
  for(const {front} of [north,south]){
    for(const k of sides){
      const x=front.w*.32*k
      light(front,'rooms-'+k,x,3.42,1.17,1.15,2,2,'casement')
      light(front,'wash-'+k,x,1.29,1.09,1.18,2,3,'casement')
    }
    door(front,'yard',0,.95,'boarded',oak)
  }

  // POX0570019 (15 Aug 1957), looking in from the court. Two low
  // windows under the eaves, a lean-to against the wall and the
  // stair at the far end. Retention of this stair in 1905 inferred.
  const ref=', NHLE 1053080, POX0570019 (1957)'
  const rear=wing('35-wing',[78.85,-8.37],[74.67,-32.14],5.42,4.92,2.47,ref)
  const g=rear.front
  for(const x of [-6.71,2.37]){
    light(g,'upper-'+x,x,3.93,1.34,1.39,2,3,'casement')
    light(g,'room-'+x,x,1.47,1.06,1.24,2,2,'casement')
  }
  door(g,'kitchen',-3.9,1,'boarded',oak)
  const shed=projection(g,'lean-to',face(g,7.89,1.79),{width:3.36,depth:1.89,base:-.91,top:2.33,wall:stone})
  shed.box(0,2.72,-.78,3.65,.13,2.28,slate,0,0,.41)
  door(shed,'shed',-.44,1.41,'boarded',oak,1.97)
  shed.block(0,-.9,3.36,1.8)
  stack(g,-.39,7.31,-2.71,2,brick)
  const far=wing('35-loft',[74.68,-32.39],[86.61,-34.43],4.18,5.27,2.08,ref)
  door(far.front,'store',3.66,2.71,'boarded',oak,2.42)
  far.front.door({id:'upper-door',x:1.48,sill:2.71,width:1.01,height:2.1,kind:'boarded',paint:oak})
  yardStair(far.front,{id:'stair',x:1.48,sill:2.71,landing:1.64,width:1.02,paint:oak})
  light(far.front,'loft',-2.66,3.99,1.24,1.37,2,2,'casement')
}

export function bridgeWest(){
  const axis=run(-15181.7,-3770.3,-15115.14,-3832.37)
  const at=(x,z=0)=>axis.point(x-axis.w/2,z)
  cottages(at)
  shopAndHouse(at)
  twoHouses(at)
  pedimentHouse(at,axis.w)
  backs(at)
}
