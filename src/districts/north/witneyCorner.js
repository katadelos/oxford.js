import {caseMould,ledge,eavesLine} from './witneyDressings.js'
import {bowWindow} from '../../architecture/bow.js'
import {run,face,pitch,pi,slate,sides,stack,trim,iron} from '../../architecture/range.js'
import {throughRange} from '../../architecture/passage.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'

const period='1912–13',inferred='OS SP3509N and EA 1 m DSM. Heights, rear windows, paint, stock and lettering approximate.'
const stucco=material('render','#e0d4bd'),stone=material('rubble','#b9a686'),brick='#925542'
const oak='#47322a',claret='#6c302b',tile='#857763'

function sash(f,id,x,y,width,height,lights=2,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows})
}

function hood(f,x,y){
  f.box(x,y,.32,1.98,.13,.78,trim)
  f.box(x,y+.084,.32,2.06,.05,.85,slate)
  for(const k of sides)f.beam(x+k*.81,y-.41,.04,x+k*.81,y-.05,.57,.116,trim)
}

function innBoard(f,x,y,name,paint){
  const bracket=face(f,x,1.15,pi/2)
  f.box(x,y+.82,.91,.076,.084,1.92,iron)
  f.beam(x,y+1.32,0,x,y+.82,1.28,.061,iron)
  bracket.box(0,y,0,1.14,1.23,.086,paint)
  for(const k of sides){
    bracket.box(.39*k,y+.68,0,.038,.32,.041,iron)
    bracket.box(0,y+.56*k,0,1.21,.06,.14,trim)
    const panel=face(bracket,0,.051*k,k===1?0:pi)
    panel.sign(name,0,y,.021,1.04,.22,paint,trim)
  }
}

// NHLE 1212840: six upper sashes, right-hand carriage way, two
// hooded entries. CAMRA, Red Lion 1 Corn St, exterior 2 July 2015,
// gives spacing and the large western lights. OS X sets the gate.
// Leicester p16445coll4/180082 p.615 names the inn and carriers.
function redLion(){
  const f=run(-15446.49,-3067.91,-15463.63,-3067.35),d=7.87,h=6.33,r=2.94
  const {ends}=throughRange(f,{id:'witney-corner/red-lion',period,source:'SP3509N, NHLE 1212840, CAMRA 2 July 2015',inferred,
    depth:d,eaves:h,wall:stucco,roof:{rise:r,cover:tile}},
    {id:'carriage',x:f.w/2-1.86,width:3.04,height:2.89,lintel:oak})
  pitch(f,0,h,-d/2,f.w,d,r,tile,stucco)
  for(const [i,{upper,flanks}] of ends.entries()){
    const k=i?-1:1
    upper.box(0,h-.09,.052,f.w,.17,.31,oak)
    upper.box(0,3.14,.036,f.w,.11,.17,trim)
    for(const [n,x] of [-7.32,-5,-2.53,.2,3.34,6.72].entries()){
      sash(upper,'upper-'+n,x*k,4.8,n===5?1.42:1.21,1.79)
      upper.box(x*k,5.79,.04,n===5?1.74:1.49,.18,.17,trim)
    }
    const lower=flanks[-1]
    for(const x of [-5.01,.22]){
      lower.door({id:'bar-'+x,x:k*(x+1.69),width:1.19,height:2.35,paint:claret})
      if(!i)hood(lower,x+1.69,2.63)
    }
    for(const x of [-7.24,-2.45,3.29])sash(lower,'lower-'+x,k*(x+1.69),1.56,x< -7?1.53:1.31,1.68)
  }
  const gate=f.w/2-1.86
  for(const k of sides){
    const leaf=face(f,gate+1.46*k,-.82,-k*pi/2)
    leaf.box(0,1.38,0,1.52,2.83,.105,claret)
    for(const j of sides)leaf.box(0,1.38+j*.96,.09,1.48,.105,.09,oak)
    leaf.beam(-.68,.43,.09,.68,2.33,.09,.106,oak)
    leaf.obstacle(0,0,1.52,.105)
    f.cyl(k*(f.w/2-.12),3.12,.13,.067,.067,6.31,iron,8)
  }
  f.sign('RED LION HOTEL',-.39,3.36,.184,4.84,.46,claret,trim)
  innBoard(f,-3.78,3.4,'RED LION',claret)
  for(const x of [-5.03,4.91]){
    f.box(x,8.78,-d/2,1.38,1.84,.86,stone)
    stack(f,x,9.76,-d/2,3,brick)
  }
}

export function witneyCorner(){
  redLion()
  angel()
  ironmongers()
  southNeighbour()
  northCorner()
}

// POX0572055 (1974) and CAMRA exterior (18 Nov 2026) agree on
// the paired bows and the covered side door. NHLE 1213479 dates
// the curved lights and street elevation to the early C19.
function angel(){
  const f=run(-15426,-3042.57,-15426.05,-3051.28),h=5.98,d=9.18,r=3.17
  const {ends}=throughRange(f,{id:'witney-corner/angel',period,
    source:'NHLE 1213479, POX0572055 (1974), CAMRA 18 Nov 2026, SP3509N',inferred,
    depth:d,eaves:h,wall:stone,roof:{rise:r,cover:tile}},
    {id:'passage',x:f.w/2-.89,width:1.4,height:2.52,lintel:oak})
  pitch(f,0,h,-d/2,f.w,d,r,tile,stone)
  const [{upper,flanks},back]=ends,bar=flanks[-1]
  bar.door({id:'entrance',width:1.08,height:2.24,paint:oak,kind:'glazed'})
  back.flanks[-1].door({id:'yard',x:-1.88,width:1.03,height:2.15,paint:oak})
  for(const k of sides){
    const x=-.795+k*1.71
    bowWindow(bar,{id:'bow-'+k,x:k*1.89,width:2.26,projection:.48,lights:7,rows:5,
      base:-.34,sill:.62,head:2.39,top:2.63,paint:oak})
    tripartite(upper,x,4.36,2.15,1.79,4)
    upper.box(x,5.39,.08,2.52,.17,.21,oak)
    sash(back.upper,'room-'+k,-x,4.42,1.17,1.54)
    dormer(upper,x,h,1.64,true)
  }
  // Two hipped dormers and a deep painted cornice over the Angel
  // passage, Street View Apr 2025 U5beumYMU7pL56Jf7CFvcA.
  eavesLine(upper,h,[1])
  ledge(upper,2.917,f.w,0,.485,true,oak)
  upper.box(0,2.85,.25,f.w,.24,.57,oak)
  upper.box(0,3.03,.29,f.w+.12,.13,.72,slate)
  upper.sign('THE ANGEL',-.79,2.86,.543,3.21,.33,oak,trim)
  innBoard(f,-.79,4.27,'ANGEL',oak)
  // The plank passage leaf is folded back under the bar lintel.
  const leaf=face(f,f.w/2-.25,-.71,-pi/2)
  leaf.box(0,1.17,0,1.31,2.39,.09,oak)
  for(const y of [.36,1.97])leaf.box(0,y,.06,1.29,.13,.093,iron)
  leaf.obstacle(0,0,1.31,.09)
  stack(f,3.67,h+r-.16,-d/2,3,brick)
}

function tripartite(f,x,y,width,height,rows){
  const centre=width*.52
  sash(f,'centre-'+x,x,y,centre,height,rows===2?1:3,rows)
  for(const k of sides)sash(f,'side-'+x+'-'+k,x+k*(width+centre)/4,y,(width-centre)/2-.046,height,1,rows)
}

function dormer(f,x,h,width,hipped=false){
  const y=h+1.36,d=face(f,x,-.62)
  d.box(0,h+.56,-.99,width,1.6,1.71,hipped?slate:stone)
  const front=f.elevation('attic-'+x,d,{base:h-.24,top:y,width,skin:true,wall:stucco})
  front.opening({id:'lights',kind:'casement',x:0,y:h+.65,width:width-.31,height:1.14,lights:2,rows:3})
  if(hipped)hip(face(d,0,-.88),width+.05,1.91,y,.45,slate)
  else crossGable(front,'hood',{x:0,width,eaves:y,rise:.61,wall:stucco,cover:tile,depth:2.07})
}

// The hardware shop stood between the two inns. Taunt POX0116195
// (1900) shows the southern window, fascia and neighbouring dormers.
// POX0572056 (1974) gives the full corner and Corn St return. NHLE
// 1213449 dates the iron cases and diamond frieze to the C19.
function ironmongers(){
  const {front:f,right,rear}=hippedRange({id:'witney-corner/leigh',period,
    source:'NHLE 1213449, POX0116195 (1900), POX0572056 (1974), Witney and Cogges appraisal fig.32',inferred,
    from:[-15426.05,-3051.28],to:[-15426.16,-3069.25],depth:9.64,eaves:6.98,
    wall:stucco,roof:{rise:3.09,cover:slate}})
  const paint='#2f3935',bronze='#b29964'
  // The shop door is left of centre. The three cases share one
  // fascia treatment and a full-height glazed return at the corner.
  f.shop({id:'ironmongery',x:-2.85,width:11.95,entry:0,trade:'iron',style:'iron',return:'square',
    name:'LEIGH & SON',tint:paint,font:'roman'})
  f.shop({id:'corner',x:6.01,width:5.68,entry:-1,trade:'iron',style:'iron',return:'square',tint:paint})
  for(const x of [-6.34,-.36,6.02]){
    tripartite(f,x,5.18,2.47,1.84,2)
    dormer(f,x,6.98,1.65,true)
    caseMould(f,x,4.242,2.47,6.121,trim)
    ledge(f,6.21,2.816,x)
  }
  hood(f,-2.85,3.04)
  for(const [side,k] of [[f,1],[right,-1]]){
    const n=Math.round(side.w/.49)
    for(let i=0;i<n;i++)side.box(((i+.5)/n-.5)*side.w,6.74,.107,.107,.19,.24,trim)
    ledge(side,3.752,side.w,0,.051)
    ledge(side,6.757,side.w,0,.126,true,'#894c3a')
    for(let i=0;i<9;i++){
      const w=i%2?.37:.56
      side.box(k*(side.w-w)/2,3.98+i*.32,.035,w,.3,.1,trim)
    }
  }
  for(let i=0;i<38;i++){
    const x=(i-18.5)*.466
    f.box(x,3.539,.789,.118,.118,.035,bronze,0,pi/4)
  }
  for(const x of [-1.62,2.61]){
    sash(right,'corn-'+x,x,5.17,1.08,1.84,1,2)
    dormer(right,x,6.98,1.47,true)
  }
  right.opening({id:'showcase',x:-3.18,y:1.75,width:2.67,height:2.38,kind:'fixed',lights:2,rows:2})
  right.box(-3.18,3.22,.17,3.29,.58,.47,paint)
  right.door({id:'stores',x:2.61,width:1.27,height:2.48,paint})
  rear.door({id:'court',x:0,width:1.11,height:2.33,paint:oak})
  sash(rear,'office',0,5.22,1.34,1.58)
  stack(f,4.02,9.53,-4.79,3,brick)
  // A narrow open court divides the two wings on SP3509N.
  const north=streetRange({id:'witney-corner/leigh-return',period,source:'SP3509N, POX0572056, EA DSM',inferred,
    from:[-15435.81,-3068.48],to:[-15446.49,-3067.91],depth:7.49,eaves:6.43,
    wall:stucco,roof:{rise:2.88,cover:slate}})
  for(const x of [-3.55,0,3.55]){
    sash(north.front,'corn-'+x,x,4.79,1.19,1.71)
    sash(north.rear,'court-'+x,x,4.6,1.13,1.37)
  }
  north.front.door({id:'entry',x:-2.91,width:1.17,height:2.32,paint:oak})
  north.front.opening({id:'shop',x:1.61,y:1.56,width:3.73,height:1.89,kind:'fixed',lights:4,rows:3})
  north.rear.door({id:'delivery',x:1.61,width:1.57,height:2.31,paint:oak,paired:true})
  const south=streetRange({id:'witney-corner/leigh-stores',period,source:'SP3509N, EA DSM',inferred,
    from:[-15435.76,-3057.57],to:[-15446.48,-3057.53],depth:6.03,eaves:5.33,
    wall:stone,roof:{rise:2.56,cover:tile},gableEnds:[1]})
  south.front.door({id:'cart',width:2.36,height:2.62,paired:true,kind:'boarded',paint:oak})
  for(const k of sides)sash(south.front,'loft-'+k,k*3.42,4.09,1.23,1.41)
  south.ends[1].door({id:'yard',width:1.05,height:2.15,paint:oak})
}

// POX0572054: a higher course of dentils and a single dormer
// distinguish No.44. Keep the later shop name and blind off the fascia.
function southNeighbour(){
  const {front:f,rear}=streetRange({id:'witney-corner/44',period,source:'POX0572054 (1974), SP3509N',inferred,
    from:[-15426,-3037.79],to:[-15426,-3042.57],depth:9.19,eaves:6.67,
    wall:stone,roof:{rise:3.04,cover:tile}})
  for(const x of [-1.55,0,1.55])sash(f,'room-'+x,x,5.02,.99,1.81,2,2)
  f.shop({entry:-1,tint:'#344457',awning:true,awningTint:'#e3d6b3'})
  dormer(f,0,6.67,1.49)
  ledge(f,6.452,f.w,0,.074,true)
  for(let i=-5;i<=5;i++)f.box(i*.435,6.36,.13,.183,.26,.31,trim)
  stack(f,.94,9.41,-4.61,3,brick)
  rear.door({id:'yard',width:1.01,height:2.14})
  // The inn's long north-facing wing leaves room to reach the
  // passage at its eastern end from the open yard to the west.
  const stores=streetRange({id:'witney-corner/angel-wing',period,source:'SP3509N, NHLE 1213479',inferred,
    from:[-15435.29,-3048.52],to:[-15464.04,-3046.42],depth:4.62,eaves:4.79,
    wall:stone,roof:{rise:2.26,cover:tile},gableEnds:[1]})
  for(const x of [-11.6,-6.34,-1.03,4.41,11.56]){
    sash(stores.front,'yard-'+x,x,3.73,1.01,1.22,2,2)
    if(x===-6.34||x===11.56)stores.front.door({id:'service-'+x,x,width:1.15,height:2.19,paint:oak})
    else sash(stores.front,'lower-'+x,x,1.42,1.17,1.29,2,2)
  }
  stores.ends[1].door({id:'stores',width:1.92,height:2.33,kind:'boarded',paired:true,paint:oak})
}

// Unlike Leigh's, the opposite corner was rebuilt in the C20
// (Witney and Cogges conservation appraisal, nos.34–36). The modern
// Como Lounge frontage cannot establish its predecessor's windows.
// SP3509N has two distinct ranges, a shallower Corn St wing and a
// covered way. Keep the previous trade as an inference, tenants unknown.
function northCorner(){
  const source='SP3509N, Witney and Cogges conservation area appraisal, Market Square'
  const provisional='Pre-rebuild massing, trade, window positions, slate and shop fittings inferred.'
  const joint=[-15426.75,-3092.11]
  const {front:f,ends,rear}=streetRange({id:'witney-corner/north',period,source,inferred:provisional,
    from:[-15426.6,-3080.64],to:joint,depth:9.41,eaves:8.63,wall:stucco,
    roof:{rise:2.91,cover:slate},gableEnds:[-1]})
  f.shop({entry:0,trade:'cloth',tint:'#473530',style:'oak',return:'splay'})
  const end=ends[-1]
  end.opening({id:'return',x:2.38,y:1.68,width:3.57,height:2.36,kind:'fixed',lights:3,rows:2})
  end.box(2.38,3.09,.131,4.16,.38,.34,oak)
  end.door({id:'corn',x:-1.29,width:1.22,height:2.39,fanlight:'square',fanHeight:.5,paint:oak})
  for(const x of [-3.82,0,3.82]){
    sash(f,'upper-'+x,x,7.36,1.12,1.51)
    sash(f,'room-'+x,x,4.99,1.32,1.84)
    sash(rear,'yard-'+x,x,4.86,1.27,1.57)
  }
  for(const x of [-2.57,2.57]){
    sash(end,'upper-'+x,x,7.36,1.09,1.51)
    sash(end,'room-'+x,x,4.99,1.27,1.84)
  }
  sash(end,'attic',0,9.41,.91,1.13,2,2)
  stack(f,4.88,11.14,-4.69,3,brick)
  const next=streetRange({id:'witney-corner/north-neighbour',period,source,inferred:provisional,
    from:joint,to:[-15426.88,-3102.08],depth:10.08,eaves:6.47,wall:stone,roof:{rise:3.09,cover:tile}})
  next.front.shop({entry:1,tint:'#314740'})
  for(const x of [-3.05,.02,3.1]){
    sash(next.front,'room-'+x,x,5.07,1.21,1.76,3)
    sash(next.rear,'yard-'+x,x,4.74,1.23,1.61)
  }
  dormer(next.front,.02,6.47,1.54)
  stack(next.front,4.13,9.24,-5.04,2,brick)
  const wing=run(-15454.1,-3080.7,-15436.03,-3080.73)
  const {ends:way}=throughRange(wing,{id:'witney-corner/north-court',period,source,inferred:provisional,
    depth:7.34,eaves:5.97,wall:stone,roof:{rise:2.71,cover:tile}},
    {id:'gate',x:-4.44,width:3.82,height:2.95,lintel:oak})
  pitch(wing,0,5.97,-3.67,wing.w,7.34,2.71,tile,stone)
  for(const [i,{upper,flanks}] of way.entries()){
    for(const x of [-7.61,-4.44,-.42,3.08,6.8])sash(upper,'loft-'+x,i?-x:x,4.66,1.07,1.46)
    flanks[-1].door({id:'store',width:1.36,height:2.36,paint:oak})
    flanks[1].door({id:'entrance',width:1.19,height:2.26,paint:oak})
    for(const k of sides)sash(flanks[1],'window-'+k,k*3.24,1.48,1.45,1.69)
  }
  stack(wing,7.57,8.31,-3.67,2,brick)
}
