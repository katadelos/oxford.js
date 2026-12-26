import {run,face,pi,pitch,stack,sides,trim,iron,oak,brick,slate,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {throughRange} from '../../architecture/passage.js'
import {crossGable} from '../../architecture/gable.js'

const stone=material('rubble','#beac90'),lime=material('render','#decfb4')
const tile='#817364',green='#32483b',wine='#632e29'
const source='OS SP3510SE and SP3509N, POX0170214 (1910–30), POX0442762 (1938), R Drayton Geograph 1010325 (2008), EA 1 m DSM'
const inferred='Pre-redevelopment elevations estimated. Rear joinery, stacks, colours and sign design conjectural.'
function plot(name,depth,eaves,rise,wall=stone,cover=tile){
  return {id:'witney-lower-east/'+name,period:1905,source,inferred,depth,eaves,roof:{rise,cover},wall}
}

function light(f,x,y,width,height,lights=3,kind='sash'){
  f.opening({id:'light-'+x+'-'+y,x,y,width,height,kind,lights,rows:4})
}
function yard(f,x,paint=oak){
  f.door({id:'yard',x,width:1.12,height:2.21,sill:gradedSill(f,x,1.12,.129),paint})
}
function way(f,s,x,width,height){
  const {ends}=throughRange(f,s,{id:'court',x,width,height,lintel:oak})
  pitch(f,0,s.eaves,-s.depth/2,f.w,s.depth,s.roof.rise,s.roof.cover,s.wall)
  for(const {upper} of ends)upper.box(0,s.eaves-.11,.05,f.w,.17,.26,trim)
  for(let z=-.68;z>-s.depth;z-=1.87)f.box(x,height-.067,z,width,.137,.154,oak)
  return ends
}

// The bend on the south bridge approach. POX0442762 left edge shows
// a short gable with a board on its return. The five-light house in
// POX0069768 appears in POX0069816 beyond the bridge on Oxford Road.
function bridgeEnd(){
  const f=run(-15235.1,-3673.6,-15239.28,-3658.42)
  const cut=7.61,depth=6.48
  const a=face(f,(cut-f.w)/2,0)
  a.w=cut
  // Looking north, POX0170214 shows block dressings and a
  // tall sash above paired lights. The later board in POX0442762
  // marks the return towards the river. No early legend established.
  const faceStone=material('ashlar','#c0b097')
  const {front,rear,ends}=streetRange({...plot('bridge-end',depth,6.16,2.68,faceStone),gableEnds:[-1]},a)
  const end=ends[-1]
  for(const x of [-1.54,1.32]){
    light(end,x,1.53,1.42,1.61,2,'casement')
    end.box(x,2.458,.061,1.69,.237,.204,faceStone)
  }
  light(end,.14,4.51,1.28,1.77)
  end.box(0,2.98,.06,4.36,.65,.16,green)
  for(const k of sides)end.box(0,2.98+k*.31,.12,4.42,.058,.16,trim)
  front.door({id:'entry',x:-2.79,width:1.13,height:2.34,sill:gradedSill(front,-2.79,1.13,.106),paint:green})
  for(const x of [-.72,1.87]){
    for(const k of sides){
      const u=x+k*.482
      front.opening({id:'pair-'+u,x:u,y:1.51,width:.812,height:1.82,kind:'casement',lights:2,rows:3})
    }
    front.box(x,1.51,.044,.15,1.87,.156,trim)
    front.box(x,2.513,.053,2.13,.183,.198,faceStone)
    front.box(x,.539,.093,2.03,.128,.276,trim)
  }
  for(const x of [-2.76,-.41,2.04]){
    light(front,x,4.56,1.16,1.78,3)
    for(const k of sides)for(let i=0;i<6;i++){
      const w=i%2?.19:.31
      front.box(x+k*(.58+w/2),3.82+.298*i,.054,w,.282,.133,faceStone)
    }
    front.box(x,3.61,.081,1.59,.146,.229,trim)
    front.box(x,5.526,.049,1.52,.137,.161,faceStone)
    light(rear,-x,4.52,1.19,1.43,2)
  }
  const band={y:3.06,colour:trim,profile:[[0,-.066],[.092,-.066],[.138,-.027],[.138,.059],[0,.092]]}
  front.moulding({...band,mitres:[1,0]})
  end.moulding({...band,mitres:[0,1]})
  yard(rear,2.46)
  light(rear,-1.35,1.41,1.51,1.39)
  stack(a,2.93,8.65,-depth/2,3,brick)

  const b=face(f,cut/2,0)
  b.w=f.w-cut
  const gate=way(b,plot('mill-way',depth,5.88,2.84,lime),10.05-cut-b.w/2,3.54,2.94)
  for(const [i,{upper,flanks}] of gate.entries()){
    const sign=i?-1:1
    for(const x of [-1.71,1.27,3.06])light(upper,x*sign,4.42,1.09,1.39,2)
    yard(flanks[1],-.99*sign,green)
    light(flanks[1],.77*sign,1.49,1.59,1.46,3,'casement')
  }
  stack(b,3.4,8.39,-depth/2,2,brick)
}

// Geograph 1010325 shows the low rendered range and three upstairs
// sashes of the stone house beside it. Omit modern shop fittings.
function northHouses(){
  const a=run(-15239.6,-3656.6,-15239.6,-3649.37)
  const house=streetRange({...plot('wash',8.57,5.55,2.96,lime),gableEnds:[-1]},a)
  for(const x of [-2.43,-.06,2.46])light(house.front,x,4.55,1.11,1.26,2)
  house.front.shop({entry:1,tint:green,style:'oak',return:'square'})
  light(house.ends[-1],-2.98,4.08,.85,1.1,2,'casement')
  yard(house.rear,-2.45)
  for(const x of [-1.77,1.35])light(house.rear,x,4.06,1.15,1.27,2)
  light(house.rear,1.44,1.42,1.58,1.29)
  stack(a,-2.9,8.33,-4.29,2,brick)

  const b=run(-15239.6,-3649.37,-15239.6,-3642.85)
  const {front,rear}=streetRange(plot('three-sashes',8.73,5.92,3.24),b)
  front.door({id:'street',x:-.34,width:1.05,height:2.29,paint:wine})
  for(const x of [-2.17,-.35,1.87])light(front,x,4.43,1.07,1.52)
  for(const x of [-2.08,1.64])light(front,x,1.47,1.48,1.62)
  yard(rear,1.94)
  for(const x of [-1.74,1.66])light(rear,x,4.39,1.14,1.38)
  light(rear,-1.47,1.39,1.19,1.32,2)
  stack(b,2.61,9.04,-4.37,2,brick)
}

// OS "Inn" on the long plot. CAMRA Windrush Club, 106 High St,
// records the King's Arms 1761–1955. Do not extend the redeveloped
// retail premises over the old yard. The narrow house to its south
// occupies the strip before the second X.
function kingsArms(){
  const f=run(-15239.6,-3642.85,-15239.6,-3634.73)
  const {front,rear}=streetRange(plot('kings-arms',8.23,6.2,2.91),f)
  const paint='#43332b'
  front.door({id:'bar',x:.15,width:1.21,height:2.35,paint})
  for(const x of [-2.53,.15,2.73]){
    light(front,x,4.73,1.24,1.64)
    light(rear,-x,4.54,1.13,1.44,2)
    front.box(x,5.64,.052,1.51,.146,.21,trim)
  }
  for(const k of sides){
    light(front,.15+2.49*k,1.55,2.06,1.83,4,'fixed')
    light(rear,2.48*k,1.45,1.45,1.52)
  }
  yard(rear,0,paint)
  front.course({y:.39,depth:.15,height:.76,material:stone})
  front.box(0,3.14,.062,7.79,.67,.19,paint)
  front.sign("KING'S ARMS",0,3.14,.167,5.22,.42,paint,trim)
  for(const k of sides)front.box(0,3.14+k*.34,.12,7.91,.08,.23,trim)
  front.box(-3.6,4.98,.95,.073,.073,1.97,iron)
  front.beam(-3.6,5.71,0,-3.6,4.98,1.41,.071,iron)
  const board=face(front,-3.6,1.16,pi/2)
  board.box(0,4.19,0,1.19,1.28,.11,paint)
  for(const k of sides){
    board.box(k*.43,4.91,0,.036,.19,.04,iron)
    const panel=face(board,0,.06*k,k<0?pi:0)
    panel.sign("KING'S",0,4.38,.01,1.03,.22,paint,trim)
    panel.sign('ARMS',0,4.04,.01,.96,.22,paint,trim)
  }
  stack(f,-3.19,8.9,-4.11,3,brick)
  const next=streetRange({...plot('inn-neighbour',8.47,5.53,2.28,lime,slate),
    from:[-15239.6,-3634.73],to:[-15239.6,-3629.5]})
  for(const k of sides){
    light(next.front,1.17*k,4.16,1.08,1.32,2)
    light(next.rear,1.19*k,4.12,1.01,1.22,2)
  }
  next.front.door({id:'entry',x:1.43,width:.99,height:2.21,paint:wine})
  light(next.front,-.92,1.46,1.92,1.41,4,'casement')
  yard(next.rear,-1.32)
  light(next.rear,.91,1.49,1.31,1.25,2)
  stack(next.front,-1.84,7.56,-4.23,2,brick)
}

// Geograph 1010325: attic light, pair of upper sashes, three joined
// lower lights and right door beside Blanket Hall. The OS passage
// under the northern bays predates the altered neighbouring gable.
function hallCourt(){
  const f=run(-15239.6,-3629.5,-15239.6,-3617.48)
  const ends=way(f,plot('hall-court',7.8,6.71,3.47),-2.91,3.9,3.22)
  const {upper,flanks}=ends[0]
  const attic=crossGable(upper,'hall-end',{x:2.93,width:6.12,eaves:6.71,rise:3.51,
    wall:stone,depth:3.94,cover:tile})
  light(attic,0,7.96,1.04,1.42,2)
  for(const x of [-4.69,-2.85,-.97,1.43,4.32])light(upper,x,5.08,1.09,1.59,2)
  const house=flanks[1]
  house.door({id:'street',x:2.24,width:1.08,height:2.38,fanlight:'square',fanHeight:.41,paint:green})
  for(const x of [-2.13,-1.09,-.05])light(house,x,1.64,.94,1.97,2)
  house.box(-1.09,.58,.071,3.37,.14,.23,trim)
  house.box(-1.09,2.74,.06,3.37,.15,.18,trim)
  const rear=ends[1]
  for(const x of [-4.37,-1.2,2.97])light(rear.upper,x,4.99,1.21,1.58)
  yard(rear.flanks[1],-2.15)
  light(rear.flanks[1],.77,1.43,1.72,1.58)
  stack(f,.29,10.18,-3.9,4,brick)
}

export function lowerEast(g){
  bridgeEnd()
  northHouses()
  kingsArms()
  hallCourt()
  southOfHall()
}

// SP3510SE / SP3509N. Geograph 1834546 shows the low public house,
// the two little attic gables and the high lintel beyond. Compare
// 8256837 for the doorway flush against Blanket Hall. EA DSM sets
// the break to three storeys. The southern bays are less certain.
const hallSource='OS SP3510SE / SP3509N, Geograph 1834546 and 8256837, EA 1 m DSM'
function hallPlot(name,d,h,r,ref,wall=stone,cover=tile){
  return {...plot(name,d,h,r,wall,cover),source:hallSource+', '+ref}
}

// NHLE 1289265, Leicester p16445coll4/49525 p470. The three flues
// stand on one stone base. Keep the left through-passage open.
function plough(f){
  const spec=hallPlot('98-plough',9.21,5.06,3.27,'NHLE 1289265, Kelly p470')
  const [street,back]=way(f,spec,-4.46,1.4,2.38)
  for(const [i,{upper,flanks}] of [street,back].entries()){
    const k=i?-1:1
    for(const x of [-2.58,3.67]){
      light(upper,k*x,3.64,1.34,1.51,3,x<0?'casement':'sash')
      const bay=k*(x-.77)
      light(flanks[1],bay,1.36,1.35,1.53)
      flanks[1].box(bay,2.24,.05,1.69,.17,.16,oak)
      upper.box(x*k,4.5,.05,1.69,.16,.16,oak)
    }
    if(i)yard(flanks[1],0)
  }
  // Geograph 1834546 has stone between the two ground sashes.
  // Infer an entrance off the passage, behind the lintel. Leave
  // the way through the house open for the yard beyond.
  const cheek=face(f,-3.927,-2.79,-pi/2)
  const bar=street.upper.elevation('bar',cheek,{width:3.32,base:-.47,top:2.38,skin:true,wall:stone})
  bar.door({id:'tap',width:1.05,height:2.05,kind:'panelled',paint:green,sill:gradedSill(bar,0,1.05,.082)})
  bar.box(0,2.221,.024,1.27,.126,.159,oak)
  bar.obstacle(0,-.085,3.32,.17)
  for(const k of sides)f.box(-4.46+k*.621,1.12,.031,.116,2.51,.166,oak)
  const p=street.upper
  p.box(.48,3.51,.057,3.79,.62,.16,green)
  p.sign('THE PLOUGH',.48,3.51,.145,3.46,.33,green,trim)
  for(const k of sides)p.box(.48,3.51+k*.32,.116,3.84,.074,.21,trim)
  const board=face(f,-3.6,1.02,pi/2)
  f.box(-3.6,4.38,.82,.07,.08,1.69,iron)
  f.beam(-3.6,4.95,0,-3.6,4.38,1.17,.065,iron)
  board.box(0,3.66,0,1.05,1.09,.087,green)
  for(const k of sides){
    board.box(.37*k,4.27,0,.038,.19,.04,iron)
    const side=face(board,0,k*.052,k===1?0:pi)
    side.sign('PLOUGH',0,3.66,.01,.98,.19,green,trim)
  }
  f.box(.51,8.05,-4.61,1.94,2.87,.91,stone)
  for(const x of [-.56,0,.56])stack(f,.51+x,9.09,-4.61,1,brick)
}

// NHLE 1213000: canted shop, two sashes between rusticated strips,
// projecting right bay and a roughcast jetty above the stone rear wing.
function ploughShop(f){
  const {front,rear}=streetRange(hallPlot('96',6.41,5.59,3.23,'NHLE 1213000',lime),f)
  for(const x of [-3.16,-.99]){
    front.opening({id:'light-'+x+'-4.25',x,y:4.25,width:1.12,height:1.48,kind:'sash',lights:1,rows:2})
    for(const k of sides)front.box(x+k*.633,4.25,.05,.106,1.62,.17,trim)
    front.box(x,5.06,.05,1.43,.12,.18,trim)
  }
  for(const x of [-4.24,.11])for(let i=0;i<13;i++)
    front.box(x,.206+i*.407,.06,.29,.391,.175,trim)
  front.bay({id:'shop',x:-2.73,width:2.38,projection:.48,frontWidth:1.69,base:-.69,top:2.73,
    lights:2,y:1.62,height:1.93,rows:2,surround:green})
  front.obstacle(-2.73,.237,2.38,.48)
  front.door({id:'shop-door',x:-.77,width:1.02,height:2.21,kind:'glazed',fanlight:'square',fanHeight:.39,paint:green})
  front.box(-2.11,2.99,.21,4.18,.47,.56,green)
  const out=projection(front,'outshut',face(front,2.39,.46),{width:4.02,wall:stone,base:-1,top:5.44,depth:.54})
  out.obstacle(0,-.23,4.02,.46)
  out.box(0,5.49,-.23,4.15,.16,.76,tile,0,0,.31)
  light(out,-.36,4.15,1.36,1.45,2,'casement')
  light(out,0,1.5,2.56,1.54,3,'casement')
  out.box(0,2.41,.049,2.89,.184,.21,oak)
  for(const x of [1.12,3.44]){
    const p=face(front,x,-.48)
    p.box(0,6.58,-1.068,1.54,1.39,1.816,stone)
    const window=front.elevation('dormer-'+x,p,{width:1.54,base:5.885,top:7.275,skin:true,wall:lime})
    window.opening({id:'light-0-6.35',x:0,y:6.689,width:1.14,height:.922,kind:'casement',lights:2,rows:1})
    crossGable(window,'hood',{x:0,width:1.54,eaves:7.275,rise:.81,wall:lime,depth:2.07,cover:tile})
  }
  f.box(-3.64,8.48,-3.21,1.51,1.97,.89,stone)
  stack(f,-3.64,8.77,-3.21,3,brick)
  yard(rear,-3.37)
  light(rear,-1.42,1.45,1.37,1.41,2)
  light(rear,-2.06,4.14,1.42,1.42,2)
}

function jetty(s){
  const wing=face(s,15.11-s.w/2,-12.91,pi/2)
  wing.w=12.9
  const {front,rear,ends}=streetRange({...hallPlot('96-wing',4.35,4.84,2.07,'NHLE 1213000'),gableEnds:[1]},wing)
  const upper=projection(front,'jetty',face(front,0,.37),{width:wing.w,base:2.52,top:4.81,
    depth:.42,wall:lime})
  front.box(0,2.51,.173,wing.w,.17,.49,oak)
  front.box(0,4.82,.16,wing.w+.09,.16,.59,tile)
  for(let i=0;i<18;i++)front.box((i-8.5)*.724,2.37,.17,.122,.143,.49,oak)
  for(const x of [-4.82,-1.29,2.13,5.1]){
    light(upper,x,3.71,1.27,1.13,2,'casement')
    if(x===-1.29)yard(front,x)
    else light(front,x,1.34,1.19,1.14,2,'casement')
  }
  for(const x of [-4.39,.19,4.58])light(rear,x,3.59,1.05,1.14,2,'casement')
  yard(ends[1],0)
  light(ends[1],0,3.64,1.09,1.16,2,'casement')
}

function tallCourt(f){
  const spec=hallPlot('gloucester-court',7.97,8.28,2.07,'Geograph 1834546, southern bays inferred',stone,slate)
  const ends=way(f,spec,3.17-f.w/2,3,2.93)
  for(const [i,{upper,flanks}] of ends.entries()){
    const sign=i?-1:1
    for(const x of [-4.69,-1.82,1.69,4.61]){
      light(upper,x*sign,4.39,1.25,1.61)
      light(upper,x*sign,6.97,1.17,1.44)
      if(!i)upper.box(x,5.32,.05,1.58,.17,.17,oak)
    }
    flanks[-1].door({id:'entry',width:1.01,height:2.19,paint:green,fanlight:'square',fanHeight:.43})
    const room=flanks[1]
    yard(room,sign*.18,green)
    for(const x of [-1.99,2.27])light(room,sign*x,1.47,1.83,1.73,3,i?'casement':'fixed')
  }
  ends[0].upper.box(-2.88,3.16,.13,6.08,.22,.41,oak)
  stack(f,-4.96,10.22,-3.98,3,brick)
}

function southOfHall(){
  const s=run(-15240.94,-3605.07,-15250.02,-3570.11)
  function span(start,end){
    const f=face(s,(start+end-s.w)/2,0)
    f.w=end-start
    return f
  }
  plough(span(0,10.6))
  ploughShop(span(10.6,19.5))
  jetty(s)
  tallCourt(span(19.5,31.58))
  const next=span(31.58,s.w)
  const {front,rear}=streetRange(hallPlot('south-cottage',6.33,5.66,2.53,'Southern division inferred'),next)
  front.door({id:'entry',x:-1.34,width:.96,height:2.16,paint:wine})
  light(front,.69,1.41,1.87,1.48)
  light(front,.25,4.21,1.42,1.37)
  yard(rear,1.29)
  light(rear,-.64,4.18,1.36,1.31,2)
  stack(next,1.46,8.05,-3.17,2,brick)
}
