import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {projection,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {pitchSection,wallHead} from '../../architecture/roofs/cover.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {openingContour,wallOpening,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {face,gradedSill,groundLevel,stack,brickHead,sides,pi,slate,oak,trim,iron} from '../../architecture/range.js'
import {path} from '../../landscape/cover.js'

const dress='#e3d7bc',red=material('brick','#95432e')
const paint=['#294139','#343a43','#5f352b','#2c4146']
const source='OS 25-inch, Summertown SP508087 and SP508084. North Oxford appraisal figs 39–40, map 15. S&SM Neighbourhood Plan I.2 and J. Kelly 1911 pp.228,242 (Beech Croft, Lathbury).'
const inferred='Service fenestration, gate ironwork, glazing and paint. See street groups for surviving elevations.'

// A deep front leaf carries the door recess. The two sashes above a
// paired entry stay on the shallower line of the surrounding brickwork.
export function houseWalls(f,gableEnds=sides){
  return {from:f.survey(-f.w/2,0),to:f.survey(f.w/2,0),base:-1.42,frontDepth:.56,
    eavesTrim:false,gableEnds,endIds:{'-1':'left',1:'right'}}
}

export function light(f,id,x,y,width,height,lights=1,kind='sash',rows=2){
  f.opening({id,x,y,width,height,lights,kind,rows})
}

export function eaves(f,h,stations){
  f.beforeBatch(()=>wallHead(f,f.w,h-.018,.198,.043,.172,material('wood',trim)))
  eavesGutter(f,f.w,h-.052)
  for(const x of stations)fallPipe(f,x,h-.052,groundLevel(f,x,.13))
}

// The arch's rear bevel finishes inside the cut. Its jambs are part
// of the wall. On Beech Croft the two stone keys stand above a level
// cornice and the short red pier between the doors carries both heads.
export function entrance(f,id,x,colour,{arch=false,stained=false,width=.988}={}){
  const sill=gradedSill(f,x,width+.27,.157),height=2.057,fanHeight=.414,head=sill+height+fanHeight
  const span=width+.255,z=-.34
  f.aperture({part:id,x,width:span,base:sill,top:head+.103})
  const recess=f.elevation(id+'-recess',face(f,x,z),{width:span,base:sill,top:head+.103,wall:material('wood',oak),skin:true})
  recess.door({id,x:0,width,height,sill,paint:colour,trim:dress,
    fanlight:stained?undefined:'square',fanHeight:stained?0:fanHeight})
  f.box(x,sill-.092,.009,span+.019,.18,.711,trim)
  f.box(x,sill-.192,.449,span+.189,.105,.209,'#b8a78c')
  const joinery=retain(f,'doorhead')
  // A separate fixed upper sash for the coloured side panes. Put
  // the lozenges into the light rather than fixing them to its face.
  if(stained){
    const h=fanHeight-.081,y=head-h/2
    recess.opening({id:'fanlight',kind:'fixed',x:0,y,width,height:h,lights:3,rows:1,sill:false},()=>{
      recess.box(0,y,-.046,width,h,.275,{doorcase:'square',trim:dress})
      const pane=glassFaces(recess,380),a=width/6,b=h/2
      const clear=new Color('#435462'),amber=new Color('#785830'),green=new Color('#3d6658')
      pane(clear,[-a,y-b,-.061],[a,y-b,-.061],[a,y+b,-.061],[-a,y+b,-.061])
      for(const k of sides){
        const u=2*k*a
        pane(green,[u-a,y,-.061],[u,y-b,-.061],[u+a,y,-.061],[u,y+b,-.061])
        for(const i of sides)for(const j of sides)
          pane(amber,[u+i*a,y,-.061],[u+i*a,y+j*b,-.061],[u,y+j*b,-.061])
      }
    })
  }
  if(arch){
    const base=head-.282
    const cut=openingContour({width:span-.024,sill:base,head:head+.088,rise:.324,steps:6})
    const colour=new Color(dress)
    wallOpening(face(f,x,.157),{base,top:head+.207,width:span+.293,depth:.194,
      layers:[{depth:0,cut},{depth:.194,cut}],front:colour,back:colour,lining:colour})
    for(const k of sides){
      const u=x+k*(span/2+.062)
      f.box(u,base-.029,.089,.204,.127,.204,dress)
      f.box(u,base/2-.144,.042,.145,base+.134,.133,red)
    }
    f.box(x,head+.235,.083,span+.35,.084,.232,dress)
    joinery.box(x,head+.165,.172,.142,.301,.148,dress)
  }else brickHead(f,x,head+.104,span,red.tint)
  return sill
}

// The wing's spine runs back from the main eaves. Its gable faces
// the garden. Leave the face against the neighbour completely blind.
// The vertical cover flashing is ragged into the brickwork on the
// rising beds. The soaker turns out along the slate, below the lap.
const lead=material('lead','#757475')
const soaker=stockSection('kitchen-soaker',[
  [-.5,-.5],[.5,-.5],[.5,-.34],[-.37,-.32],[-.43,.5],[-.5,.5]
])(lead)
export function kitchen(f,id,{x,depth,length,width,h,host,wall,cover,hand,period,source,inferred}){
  const side=face(f,x+width/2,-depth-length/2,pi/2)
  side.w=length
  // Water Eaton Road falls steeply behind the house. The back door
  // lands at the garden grade, below the usual 1.42 m foundation.
  const sill=gradedSill(face(f,x,-depth-length,pi),0,1,.118)
  const e=Math.max(h,sill+2.27),gableBase=Math.min(-1.42,sill-.327)
  const rise=Math.min(1.44,width*.404)
  const {front,rear,ends}=streetRange({id:id+'/kitchen',period,source,inferred,depth:width,
    from:side.survey(-length/2,0),to:side.survey(length/2,0),eaves:e,wall,gableEnds:[1],gableBase,
    roof:{kind:'pitched',cover,rise}},side)
  const garden=ends[1]
  garden.door({id:'yard',x:0,sill,height:1.937,width:.921,paint:oak,kind:'boarded'})
  const foot=groundLevel(garden,0,.37)-.258
  garden.box(0,(sill+foot)/2,.133,1.182,sill-foot,.497,material('ashlar','#b1a086'))
  const joinery=retain(garden,'yard-door')
  joinery.box(0,sill+2.039,.021,1.265,.193,.238,material('wood','#665441'))
  if(e>4.44)light(garden,'upper',0,e-.998,.94,1.316,2)
  else if(e-sill>2.712)light(garden,'overlight',0,sill+2.351,.864,.298,3,'fixed',1)
  const {angle,fall,thickness}=pitchSection(width,rise)
  const ridge=e+rise+thickness/2,run=width/2
  const t=retain(face(f,x,-depth,pi),'kitchen-abutment')
  // On two-storey returns stop the chase at the house eaves.
  const left=Math.max(0,(ridge+.147-host)/fall)
  if(left<run)for(const k of sides){
    const length=run-left
    t.box(k*(run+left)/2,ridge-fall*(run+left)/2+.053,.092,length/Math.cos(angle),
      .144,.204,soaker,0,-k*angle)
    const n=Math.ceil(length*fall/.154)
    for(let i=0;i<n;i++){
      const u=left+i*length/n
      t.box(k*(u+length/(2*n)),ridge-fall*u+.036,.027,length/n+.004,.205,.067,lead)
    }
  }
  if(length>1.9){
    const opening=hand===1?front:rear
    light(opening,'scullery',0,e>4.44?1.71:e-.97,Math.min(1.26,length*.53),1.142,2,'casement',3)
    if(e>4.44&&length>3.15)light(opening,'landing',hand*length*.212,e-1.06,.761,1.297)
    eaves(opening,e,[hand*(length/2-.157)])
  }
  path([garden.survey(0,.03),garden.survey(0,1.54)],.991)
  return ridge
}

// Leave the gate folded back to the bed, clear of the entire walking
// line. POX0138160 (1900–09, Middle Way) and POX0591153 (before 1904,
// South Parade) show the low plinth and the light upper ironwork.
export function openGate(gate,x,z,hand,wood=false){
  const f=retain(face(gate,x,z),'gate'),c=wood?'#644b36':iron
  const ground=groundLevel(f,0,-.51)
  for(const y of [.23,.81])f.box(0,y+ground,-.52,.048,.057,.964,c)
  for(let i=0;i<=6;i++){
    const end=i===0||i===6,h=end?.957:.868
    f.box(0,ground+h/2+.074,-.064-i*.153,wood?.051:.029,h,end?.057:wood?.086:.027,c)
  }
  if(wood)f.beam(0,ground+.23,-.08,0,ground+.81,-.963,.055,c)
  for(const y of [.23,.81])f.box(hand*.057,ground+y,-.067,.146,.067,.132,iron)
}

// Three single sashes, one to each face. The stonework wraps the
// splays, exposing brick between tiers without a rail across the glass.
export function canted(front,id,x,{width,depth,wall,top,tiers,cover,splay=.478}){
  const base=-.68,frontWidth=width*splay
  front.part(id,{kind:'bay',x,y:(top+base)/2,width,frontWidth,projection:depth,height:top-base,tiers})
  front.aperture({x,width:width-.26,top,base,part:id})
  front.block(x,depth/2,width,depth)
  const bay=projection(face(front,x,0),cantedPlan({width,frontWidth,projection:depth}))
  const {leaves}=bay.storey(front,{id,wall,base,top})
  for(const [index,{y,height,columns=2}] of tiers.entries()){
    const low=y-height/2,high=y+height/2
    for(const [i,leaf] of leaves.entries()){
      const opening=leaf.w-(i===1?.201:.277)
      leaf.opening({id:'tier-'+index,x:0,y,width:opening,height,kind:'sash',lights:i===1?columns:1,
        rows:2,sill:false,trim:dress})
      const jamb=(leaf.w-opening)/2
      for(const k of sides)leaf.box(k*(leaf.w-jamb)/2,y,.015,jamb,height,.081,dress)
    }
    bay.band(low,dress,[[0,-.126],[.044,-.126],[.044,-.092],[.096,-.092],[.096,-.038],[0,0]])
    bay.band(high,dress,[[0,0],[.042,0],[.042,.091],[.089,.139],[.089,.182],[0,.182]])
  }
  bay.roof({out:.086,y:top,bed:top-.092,colour:cover,lining:dress,ridge:[[0,top+.406,0]]})
}

// Beech Croft north, looking across from SP50725 08658 (Google,
// May 2019). The red pair has a blind gable with a small lozenge.
// Further east (SP50792 08675, Sep 2024) twin lights break the eaves.
function beech(front,id,x,w,h,d,rise,wall,blind){
  const width=Math.min(3.11,w*.5)
  canted(front,id,x,{width,depth:.93,wall,top:h-.403,cover:slate,
    tiers:[{y:1.779,height:1.86},{y:h-1.45,height:1.68}]})
  const g=crossGable(front,id+'-gable',{x,z:.228,width:width+.27,depth:d*.458,
    eaves:h,rise:blind?1.483:rise*.927,wall,cover:slate,coping:dress})
  if(blind){
    const crest=retain(g,'lozenge')
    crest.box(0,h+.564,.036,.231,.231,.085,dress,0,pi/4)
    crest.box(0,h+.564,.087,.107,.107,.035,red,0,pi/4)
  }else light(g,'attic',0,h+.656,Math.min(width*.419,1.25),1.107,2)
}

export function beechPair(f,{id,n,d,h,rise,wing,tint,blind,ends,hand}){
  const wall=material('brick',tint)
  const {front,rear}=streetRange({...houseWalls(f,ends),id,period:1914,source,inferred,
    depth:d,eaves:h,wall,roof:{kind:'pitched',rise,cover:slate}},f)
  const entries=[]
  for(let i=0;i<n;i++){
    const w=f.w/n,x=(i-(n-1)/2)*w,k=n===1?hand:i?1:-1
    const entry=x-k*(n===1?w*.243:w/2-.941),bay=x+k*.158*w
    entries.push(entry)
    beech(front,'bow-'+i,bay,w,h,d,rise,wall,blind)
    entrance(front,'door-'+i,entry,paint[i],{arch:true,stained:blind})
    light(front,'box-room-'+i,entry,h-1.43,.974,1.661)
    front.box(entry,h-.499,.031,1.167,.153,.144,dress)
    for(const y of [1.736,4.676])light(rear,'rear-'+i+'-'+y,-entry,y,1.146,1.532,2)
    const width=Math.min(3.36,w*.554)
    kitchen(f,id+'/'+i,{x:x+k*(w-width)/2,depth:d,length:wing,width,host:h,h:5.317,wall,cover:slate,
      hand:-k,period:1914,source,inferred})
  }
  for(const y of [.598,3.063,h-2.416])front.course({y,height:.085,z:.018,depth:.097,material:dress})
  stack(f,0,h+rise-.35,-d/2,n===1?2:4,red)
  eaves(front,h,[-f.w/2+.129])
  eaves(rear,h,[0])
  return entries
}

// Lathbury, Google June 2022 at SP50795 08459. Facing the bend,
// the paired roughcast gables almost meet, with the doors outside.
// Elsewhere the full-height bay sits on the end of each half and the
// kitchens still run down the outer plot edges (OS 25-inch). Later
// broad garage mouths and hard standings omitted.
export function gabledRoom(front,id,x,{width,depth,h,rise,wall,cover,timber=false,casement=false}){
  const tall=rise>0,projection=1.081,top=tall?h-.097:3.047
  front.aperture({part:id,x,width:width-.283,base:-.63,top})
  front.bay({id,x,width,frontWidth:width,projection,lights:3,joinery:casement?'casement':'sash',
    base:-.69,top,tiers:[{y:1.79,height:1.782},...tall?[{y:h-1.604,height:1.71}]:[]],
    surround:dress,plinth:wall.tint,courses:tall?[3.033]:[],
    roof:tall?undefined:{colour:cover,out:.096,ridge:[[0,3.545,0]]}})
  front.block(x,projection/2,width,projection)
  if(!tall){
    light(front,id+'-upper',x,h-1.559,width-.66,1.624,3,'casement',3)
    return
  }
  const g=crossGable(front,id+'-gable',{x,z:projection+.072,width:width+.188,depth:1.153+depth/2,
    eaves:h,rise,wall:timber?material('render',dress):wall,cover,coping:timber?oak:trim})
  g.box(0,h-.084,-.067,width+.163,.156,.252,timber?oak:trim)
  const attic=Math.min(1.652,width*.48)
  light(g,'attic',0,h+.641,attic,1.094,2,'casement',3)
  if(timber){
    for(const k of sides){
      g.box(k*(attic/2+.126),h+.531,.06,.117,1.207,.122,oak)
      g.beam(k*(width/2-.12),h+.086,.06,k*(attic/2+.126),h+1.168,.06,.096,oak)
      g.beam(k*.548,h+1.227,.06,k*.139,h+rise*.859,.06,.092,oak)
    }
    g.box(0,h+1.247,.06,attic+.366,.117,.122,oak)
    g.box(0,h+(rise+1.272)/2,.06,.114,rise-1.272,.122,oak)
  }
}

export function porch(f,x,width,cover){
  const p=face(f,x,0)
  for(const k of sides){
    const u=k*(width/2-.144)
    p.box(u,.157,.987,.267,.598,.267,red)
    p.box(u,1.601,.987,.133,2.527,.133,oak)
    p.beam(u,2.173,.987,u-k*.385,2.731,.987,.084,oak)
  }
  p.box(0,2.779,.987,width-.103,.129,.146,oak)
  p.box(0,3.117,.637,width,.123,1.518,cover,0,0,.428)
  p.box(0,2.756,1.29,width,.117,.127,iron)
}

// Staverton from SP50826 08347 (March 2026), Moreton from SP50763
// 08557 (May 2019). Keep the differences between the red-brick gables
// behind Staverton's planted banks and Moreton's low hipped ends.
// The exact cottage glazing pattern and doors on the hidden side of
// the curve are deductions from the unobscured houses.
export function southVilla(f,{id,n,d,h,rise,wing,tint,hand,hip,cover,inside,timber,render,ends}){
  const wall=material(render?'render':'brick',tint)
  const {front,rear,ends:returns}=streetRange({...houseWalls(f,ends),id,period:1914,source,inferred,
    depth:d,eaves:h,wall,roof:{kind:hip?'hipped':'pitched',rise,cover}},f)
  const entries=[]
  for(let i=0;i<n;i++){
    const w=f.w/n,k=n===1?hand:i?1:-1,x=(i-(n-1)/2)*w
    const wide=w>9.5,edge=inside?-k:k,width=Math.min(3.83,w*(wide?.387:.467))
    const bay=inside?k*(width/2+.145):x+edge*w*(wide?.265:.208)
    const entry=x-edge*w*(wide?.061:.251)
    entries.push(entry)
    gabledRoom(front,'parlour-'+i,bay,{width,depth:d,h,rise:hip?0:rise*.935,wall,cover,timber,casement:timber||hip})
    entrance(front,'door-'+i,entry,paint[render?3:i],{stained:timber,width:1.036})
    porch(front,entry,2.108,cover)
    light(front,'hall-'+i,entry,h-1.542,1.301,1.527,2,'casement',3)
    if(inside){
      const dormer=crossGable(front,'outer-dormer-'+i,{x:entry,z:-.7,width:1.97,
        base:h+.368,eaves:h+1.419,depth:2.616,rise:.481,wall,cover})
      light(dormer,'study',0,h+.921,1.59,.824,3,'casement',2)
      for(const v of sides)dormer.box(v*.925,h+.906,-.874,.11,1.025,1.749,cover)
    }
    if(wide)for(const y of [1.861,h-1.517])light(front,'room-'+i+'-'+y,x-edge*w*.331,y,1.647,1.734,3)
    const wingWidth=Math.min(4.15,w*.504),axis=x+k*(w-wingWidth)/2
    const rearWindow=wing?x-k*(w-wingWidth)*.38:entry
    for(const y of [1.756,4.704])light(rear,'rear-'+i+'-'+y,-rearWindow,y,1.22,1.515,2)
    if(wing)kitchen(f,id+'/'+i,{x:axis,depth:d,length:wing,width:wingWidth,host:h,h:Math.min(5.64,h-.635),
      wall,cover,hand:-k,period:1914,source,inferred})
    else {
      for(const y of [1.826,4.826])light(rear,'study-'+i+'-'+y,-bay,y,1.323,1.54,2)
      if(wide){
        const door=x-edge*w*.332
        rear.door({id:'garden-'+i,x:-door,sill:gradedSill(rear,-door,1),height:2.15,width:1,paint:oak})
      }
    }
  }
  for(const k of sides){
    const end=returns[k]
    if(end){
      for(const y of [1.82,4.741])for(const v of [-.223,.246])light(end,'side-'+v+'-'+y,v*d,y,1.086,1.536,2)
      if(!hip)light(end,'attic',0,h+.889,1.085,1.173,2)
      end.course({y:3.331,height:.127,z:.027,depth:.104,material:render?red:trim})
    }
    stack(f,k*f.w*(hip?.223:.374),h+rise-.446,-d/2,3,red)
  }
  front.course({y:.559,height:.134,z:.023,depth:.116,material:red})
  const pipes=sides.map(k=>k*(f.w/2-.192))
  eaves(front,h,pipes)
  eaves(rear,h,[0])
  return entries
}
