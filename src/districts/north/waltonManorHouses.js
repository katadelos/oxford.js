import {placed} from '../../core/placement.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {face,gradedSill,pi,sides} from '../../architecture/range.js'
import {chequer,chimney,cottageDoor,cottageRange,footing,gauged,rainpipe,sash,serviceWing} from './observatoryStreetHouses.js'

// East side, 1911. Kelly's Oxfordshire, Leicester p16445coll4/51963,
// Walton Street east column. The order of trades is significant. The
// directory cannot establish lettering, blinds, paint or window stock.
// WMRA, Walton Street, compares the OS revisions of 1876, 1900 and 1921.
// Davis's six units at the old timber yard date to 1884–85 and Gray's
// seven beyond Observatory Street to c.1887. Keep the little 101a.
const stone='#cdbb98',stock='#b19569',slate='#53545c'
const red='#995943',black='#363739',green='#324941',claret='#623831',blue='#39464f'
const buff=material('brick',stock),brick=material('brick',red)
const wash=material('render','#d3c3a5')
const walton={period:1911,source:'OS Jericho 25-inch, WMRA Walton Street, Kelly 1911 Leicester p16445coll4/51963.',
  inferred:'Joinery, paint, stock, service doors and heights of yard wings.'}

// Shop cases use the recessed entries below the surviving upper work.
// The pitched roofs, party lines and yard lengths follow the OS strip.
// The two hairdressers have shallow bottle displays.
const trades={
  '101a':['butcher',claret,-1],102:['tailor',blue,1],103:['fruit',green,1],
  104:['barber',blue,-1],105:['butcher',claret,1],
  106:['tea',green,-1],107:['butcher',claret,1],108:['cloth',blue,-1],
  109:['barber',green,1],110:['boots','#654732',-1],111:['chair','#5c4031',1],
  112:['tailor',claret,-1],113:['butcher',green,1],114:['china',blue,0],
  115:['tailor',green,1],116:['drugs','#39493c',-1],117:['fruit',blue,1],118:['chair','#604136',-1]
}

function yardWall(f,x,z,w,a=0,h=1.62){
  f.ground.box(x,h/2-.36,z,w,h+.72,.179,brick,a)
  f.ground.box(x,h,z,w,.089,.237,'#84503b',a)
  f.obstacle(x,z,w,.179,a)
}

function yard(model,p,rear,{no,d,h,end,wing,hand}){
  const w=p.w,z=-(d+end)/2,len=end-d
  const listed=no>=96&&no<=101
  const x=hand*Math.min(1.236,w*.252)
  const sill=gradedSill(rear,-x,.899,.15)
  rear.door({id:'yard-door',x:-x,width:.899,sill,height:1.992,kind:'boarded',
    fanlight:'square',fanHeight:.247,paint:'#4c4031'})
  rear.box(-x,sill-.102,.183,1.013,.178,.374,stone)
  const y=h-1.28
  sash(rear,'upper',-x,y,1.07,1.416,listed?3:2)
  if(wing)serviceWing(model,p,d,wing,-hand,{height:listed?5.13:wing>4.5?4.89:2.846,
    width:Math.min(w*.46,2.25),wall:listed?wash:brick})
  else if(w>3)sash(rear,'kitchen',x,1.608,1.023,1.32,2)
  if(w>4.5&&!listed&&wing<4.5)sash(rear,'landing',x,y,.885,1.227,2)
  rainpipe(rear,-hand*(w/2-.141),h)
  p.ground.box(0,-.089,z,w-.07,.211,len,'#95846f')
  p.ground.box(x,-.066,z,.872,.219,len,'#b19e84')
  if(listed)p.ground.box(-x,-.049,-end+3,1.558,.191,4.516,'#797345')
  yardWall(p,w/2,z,len,pi/2)
  if([91,96,106,112].includes(no))yardWall(p,-w/2,z,len,pi/2)
  yardWall(p,0,-end,w)
}

// HE 1392942 and Jericho Study p.50. Six cottages, left doors throughout.
// No 96 takes up the extra width with a second sash. Omit the enlarged
// 20th-century wells. Google May 2012 MWOLrw5Lrp7K_GXFER30Mw confirms
// the low front walls, chequer and ashlar heads below a slate roof.
function house(p,no,wing){
  const listed=no>=96
  const w=p.w,d=listed?9.48:11.39,h=listed?6.07:7.61,r=listed?2.45:2.59
  const {model,front,rear}=cottageRange(p,'walton-street/'+no,d,h,r,listed?brick:buff,slate,
    listed?{...walton,source:walton.source+' HE 1392942. Jericho Study p.50.'}:walton,listed?wash:buff)
  const x=w*.167,door=.93-w/2,y=listed?1.914:1.691
  const top=cottageDoor(front,door,no===94||no===96?claret:green,false,listed?.488:.249)
  gauged(front,door,top,.963,listed?red:stock)
  sash(front,'parlour',x,y,1.107,1.482)
  gauged(front,x,y+.741,1.107,listed?red:stock)
  if(listed){
    sash(front,'bedroom',x,4.887,1.08,1.414)
    gauged(front,x,5.594,1.08)
    if(no===96){
      sash(front,'extra',door,4.887,.968,1.414)
      gauged(front,door,5.594,.968)
    }
    front.opening({id:'cellar',kind:'fixed',x,y:.282,width:1.019,height:.453,lights:3,rows:2})
    front.course({y:.62,z:.018,height:.172,depth:.098,material:stone})
    front.course({y:3.206,z:.004,height:.103,depth:.031,material:'#554b48'})
    chequer(front,h,'#66524a',.752)
  }else{
    for(const [i,u] of [door,x].entries())sash(front,'first-'+i,u,4.189,.968,1.462,2)
    sash(front,'attic',0,6.464,1.039,1.15,2)
  }
  if(listed||no%2)chimney(p,-w/2+(no===96||no===91?.34:0),-d/2,h+r,3)
  rainpipe(front,.109-w/2,h)
  // Retain an open gate on the door axis and the stepped descent to
  // the pavement. Set the dwarf walls back with the bend of the road.
  const depth=listed?1.71-(no-96)*.129:2.95
  const left=door+.646,right=w/2
  p.ground.box(door,-.042,depth/2,1.196,.169,depth,'#bca78a')
  p.ground.box(x,-.069,depth/2,right-left-.16,.172,depth-.08,'#878054')
  yardWall(p,(left+right)/2,depth,right-left,0,.573)
  yardWall(p,w/2,depth/2,depth,pi/2,.57)
  p.ground.box(left+.119,.294,depth,.235,.95,.246,brick)
  p.ground.box(left+.119,.804,depth,.299,.083,.307,stone)
  yard(model,p,rear,{no,d,h,end:listed?23.64:24.2,wing,hand:-1})
}

// Slab and rail inferred from the local butcher's cases on Clarendon
// Street. The narrow projection at 101a has room for just one hook.
function butcher(f,w,entry){
  const span=w-1.89,offset=-entry*.627,fit=ornament=>({ornament})
  f.box(offset,.762,.362,span,.122,.377,fit('#d9cdb3'))
  f.box(offset,2.259,.392,span,.038,.046,fit(black))
  const bearing=span/2-Math.min(.148,span*.17)
  for(const k of sides){
    const x=offset+k*bearing
    f.box(x,2.255,.226,.042,.043,.346,fit(black))
    f.beam(x,2.112,.058,x,2.245,.332,.029,fit(black))
  }
  const count=Math.max(1,Math.floor(span/.823))
  for(let i=0;i<count;i++){
    const x=offset+span*((i+.5)/count-.5)
    f.cyl(x,2.126,.392,.012,.012,.266,fit(black),6)
    f.cyl(x,1.859,.392,.049,.112,.278,fit('#d0ad8a'),7)
    f.ball(x,1.667,.391,.163,.201,.126,fit('#97513e'))
    f.cyl(x,.94,.368,.118,.118,.387,fit('#904938'),8,pi/2)
    for(const k of sides)f.cyl(x+k*.089,.94,.368,.12,.12,.021,fit(stone),8,pi/2)
  }
}

function produce(f,w){
  // Two sloping trays fit behind the unbroken shop plate. Enough of
  // the compartment edge is exposed to see where the fruit rests.
  const n=Math.floor((w-1.65)/.61)
  for(let j=0;j<n;j++){
    const x=-.723+(j-(n-1)/2)*.61
    f.box(x,.723,.364,.58,.065,.361,'#715134',0,0,.176)
    f.box(x,.729,.531,.594,.105,.042,'#8e6d4e')
    for(const k of [-1,0,1])f.ball(x+k*.156,.819,.386,.091,.084,.125,{ornament:j%2?'#b07648':'#879353'})
  }
}

// The glass stands on the building line. Recess the shop case and
// doorway together, keeping the end return inside the corner kerb.
function shop(p,no,wing){
  const [trade,tint,entry]=trades[no],w=p.w
  const davis=no>=106&&no<=111,gray=no>=112
  const narrow=no==='101a',d=davis?11.19:gray?10.19:9.37
  const gable=gray||no===106||no===111
  const h=davis?6.34:gray?6.453:6.681,r=davis?2.95:gray?3.022:2.752
  const id='walton-street/'+no,base=footing(p,d),caseLine=-.646,shopTop=3.724
  const model=building(p,{id,...walton,width:w,depth:d,eaves:h,base,wall:buff,roof:{type:'pitched',rise:r,cover:slate}})
  const corner=no===105||no===111?1:no===106||no===112?-1:0
  const skin=facingDepth,side=corner?skin:0
  p.footprint(0,-d/2,w,d)
  p.obstacle(0,(caseLine-d)/2,w,d+caseLine)
  function core(b,t,z){
    p.box(-corner*side/2,(b+t)/2,(z-d)/2,w-side,t-b,d+z-2*skin,buff)
  }
  core(base,shopTop,caseLine)
  core(shopTop,h,0)
  const display=model.elevation('shop',face(p,0,caseLine),{base,top:shopTop,skin:true})
  const front=model.elevation('front',p,{base:shopTop,skin:true})
  const rear=model.elevation('rear',face(p,0,-d,pi),{skin:true})
  display.shop({id:'case',entry,tint,width:w-.036,trade,
    lights:narrow?1:trade==='chair'?2:3,return:trade==='tailor'?'bow':'splay',
    shelves:trade==='butcher'?0:trade==='fruit'||trade==='chair'||trade==='barber'?1:2,
    awning:[103,106,113,117].includes(no),arched:trade==='drugs'})
  if(trade==='fruit')produce(display,w)
  if(trade==='butcher')butcher(display,w,entry)
  if(narrow)sash(front,'upper',0,5.108,.931,1.606,2,2)
  else if(davis){
    for(const k of sides){
      sash(front,'upper-'+k,k*w*.214,5.051,1.086,1.703,2,2)
      gauged(front,k*w*.214,5.903,1.086,stock,stone)
    }
  }else{
    // No 112 onwards, wide three-light boxes under pairs of narrow
    // attic sashes. Google Jul 2014 Rhs3qqiFwGfezEGeKOhsiA. The four
    // north of Adelaide have dormers behind a parapet (OGmaIZ6E7SKH5bqa5uLlNQ).
    for(const k of [-1,0,1])sash(front,'upper-'+(k+1),k*1.028,5.04,k?.743:1.173,1.794,k?1:2,2)
    front.box(0,6.069,.032,3.245,.192,.148,stone)
    front.box(0,3.972,.018,3.164,.125,.182,stone)
  }
  for(const k of sides){
    if(k===corner){
      const side=model.elevation('side',face(p,k*w/2,-d/2,k*pi/2),{width:d,skin:true})
      for(const j of [-1,0,1])sash(side,'landing-'+j,j*d*.297,5.013,1.041,1.684,2)
      side.opening({id:'return',kind:'fixed',x:-k*d*.243,y:1.719,width:2.53,height:1.992,lights:3,rows:2})
      side.box(-k*d*.243,2.885,.035,2.8,.243,.227,tint)
      side.box(-k*d*.243,.588,.023,2.8,.214,.177,tint)
      side.course({y:3.587,height:.192,depth:.188,material:stone})
      if(gray)for(let j=0;j<8;j++)side.box(-k*(d/2-.255),3.897+j*.293,.033,j%2?.521:.287,.23,.132,stone)
    }
    p.gable(k*(w/2-.087),h,-d/2,.174,r,d,buff)
  }
  const wings=[{width:w,depth:d+.158,y:h,z:-d/2,rise:r}]
  if(gable||!davis&&!narrow){
    const width=gable?w:w*.748,z=gable?0:-.94
    const eaves=gable?h:h+.683,rise=r-(eaves-h)
    const plane=face(p,0,z)
    gableFace(plane,{width,base:h,eaves,rise,wall:buff})
    const g=model.elevation('gable',plane,{width,base:h,top:h+r})
    const y=h+(gable?.907:1.061),height=gable?1.365:1.103
    for(const k of sides)sash(g,'attic-'+k,k*.468,y,.748,height,2,2)
    for(const k of sides)g.beam(k*width/2,eaves+.056,.042,0,h+r+.111,.042,.129,gray?stone:black)
    if(gray){
      g.box(0,y+height/2+.118,.045,1.994,.164,.198,stone)
      g.box(0,y+height/2+.289,.077,.225,.268,.193,stone)
    }
    const length=d/2+z+.096
    wings.push({z:z+.096-length/2,y:eaves,width:length,depth:width,rise,yaw:pi/2})
    if(!gable){
      for(const k of sides)p.box(k*(width/2-.072),h+.312,z-.608,.146,.719,1.216,buff)
    }
  }
  if(!gray&&!davis){
    p.box(0,h+.175,-.059,w,.498,.243,buff)
    p.box(0,h+.438,-.046,w,.125,.384,stone)
  }
  roofPlanes(p,{wings,colour:slate,thickness:.086})
  p.box(0,h-.048,-d-.065,w,.141,.156,black)
  if(gable||davis)p.box(0,h-.068,.07,w,.139,.163,black)
  if(!narrow)chimney(p,.381-w/2,-d*.571,h+r-.376,4)
  rainpipe(front,.118-w/2,h)
  yard(model,p,rear,{no,d,h,end:d+(gray?7.62:davis?8.16:10.11),wing,hand:entry||1})
}

export function waltonEast(s){
  // Stations preserve each surveyed bend. The longitudinal divisions
  // round the chapel follow the long garden boundaries on the 25-inch
  // plate. The service additions are read separately from the front.
  function row(a,b,first,cuts,wings){
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    const width=Math.hypot(b[0]-a[0],b[1]-a[1])
    for(let j=0;j<wings.length;j++){
      const start=cuts[j],end=cuts[j+1]??width
      const t=(start+end)/2/width
      const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t
      const p=placed(s.level(x,z),x,z,yaw,0)
      p.w=end-start
      p.ground=placed(s,x,z,yaw,0)
      const no=first==='101a'?(j===0?first:101+j):first+j
      if(no<=101)house(p,no,wings[j])
      else shop(p,no,wings[j])
    }
  }
  row([-380,-752.6],[-375.8,-738.1],91,[0,3.9,7.63,11.36],[3.81,0,2.74,4.19])
  row([-364.42,-710.5],[-346.75,-686.18],96,[0,5.741,10.58,15.43,20.34,25.1],[2.14,2.82,1.93,2.51,2.24,2.05])
  row([-346.75,-686.18],[-335.48,-670.62],'101a',[0,2.411,6.544,10.749,14.981],[0,4.61,3.46,4.08,5.18])
  row([-323,-660.7],[-301.18,-638.12],106,[0,5.16,10.61,15.65,20.77,26.03],[6.26,2.84,5.51,4.15,0,5.74])
  row([-293.06,-628.6],[-267.54,-603.71],112,[0,5.31,10.38,15.52,20.44,25.53,30.66],[3.37,4.51,2.2,3.63,3.54,2.84,5.14])
}
