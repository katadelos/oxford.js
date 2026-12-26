// Oxford History, The High, 116–125. 1907, before Bellamy replaced
// Druce, and before the 1911 musical putti and paired shafts at Acott's.
// The Foster auction notice (JOJ 23 Sep 1893, transcribed there) and the
// city OS sheet both put all three shops cheek by jowl west of Alfred St.
// Keep 126 and the corner fixed. The west portion absorbs the uncertainty
// in the plot widths at the change of bearing, not a fictitious lane.
import {retain} from '../../core/placement.js'
import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {face,pi,sides,gradedSill,groundLevel} from '../../architecture/range.js'
import {sash} from '../../architecture/streetHouse.js'
import {casing,ledge} from './highDressings.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {eastOfWheatsheaf} from './highShops.js'

const slate='#56585d',brick=material('brick','#a17258'),cream='#e1d7c2'
const [west,corner,east]=eastOfWheatsheaf
const [purnell,dairy,wine,acott]=west.plots
const [bank,russell,chronicle,druce,smith,press]=east.plots
const fraction=(purnell.weight+dairy.weight)/west.plots.reduce((n,p)=>n+p.weight,0)
const join=west.from.map((x,i)=>x+(west.to[i]-x)*fraction)
function house(plot,settings,shop){
  return {...plot,city:true,...settings,shop:{...plot.shop,...shop}}
}

// Eaves of the three former Foster premises meet. Salter gives 125
// 6 yd 1 ft 6 in. 116 was appreciably wider than 117. The latter pair
// on Bellamy POX0103632 share a parapet but not the same sash spacing.
export const alfredRows=[
  {...west,to:join,plots:[purnell,dairy]},
  {from:join,to:corner.to,plots:[
    house(wine,{hangingSign:null,weight:6.91,depth:12.31,rise:2.303},{number:125,lights:3,return:'splay'}),
    house(acott,{weight:8.38,depth:11.12,rise:1.86},{number:124,entry:0,lights:2}),
    house(corner.plots[0],{weight:6.27,depth:11.31,rise:1.82,eaves:10.493,levels:2,wall:wine.wall},
      {number:123,lights:2,style:'iron'})]},
  {...east,plots:[
    house(bank,{weight:10.38,depth:14.04,rise:3.741,wall:material('brick','#b39976')}),
    house(russell,{weight:7.24,depth:13.91,rise:3.741,wall:material('brick','#baa07a')},
      {number:120,lights:3,arched:true}),
    house(chronicle,{weight:4.48,depth:12.947,rise:1.704},{number:119,font:'egyptian',lights:2}),
    house(druce,{weight:6.09,depth:12.63,rise:1.807},{number:118,name:'G. C. DRUCE',lights:3,shelves:3}),
    house(smith,{weight:4.77,depth:12.51,rise:2.05},{number:117,lights:2,shelves:3}),
    house(press,{weight:6.94,depth:12.51,rise:2.05},{number:116,lights:4,return:'square'})]}
]

// The sign arm fixes back into the pier between the two sashes. Tie
// the low railing into both ends of the shared parapet.
export function shopIronwork(f,plot){
  const g=retain(f,'acott-parapet')
  for(const k of sides){
    const x=k*(f.w/2-.098)
    g.box(x,plot.eaves+.652,.018,.067,.584,.085,'#382f26')
    g.box(x,plot.eaves+.488,.024,.19,.118,.214,'#938473')
  }
  if(plot.id==='high-street/125'){
    const x=-f.w/6,iron='#382f26'
    g.box(x,4.66,.023,.146,.362,.168,iron)
    g.box(x,4.718,.936,.064,.077,1.962,iron)
    g.beam(x,4.512,.061,x,4.718,.716,.059,iron)
    for(const k of sides){
      g.box(x,4.474,1.335+k*.338,.041,.482,.041,iron)
      f.sign('WINES',x+k*.048,3.962,1.335,1.052,.716,plot.shop.tint,'#e2c688',k*pi/2)
    }
  }
}

// Bellamy shows two shallow boxes on the Depository, with wide sash
// divisions above. Smith's shop next door has fine iron cresting.
export function depository(front){
  const f=retain(front,'press-window-boxes')
  for(const k of sides){
    const x=k*f.w/4,y=4.393
    f.box(x,y,.214,1.519,.276,.434,'#655043')
    for(let i=-4;i<=4;i++)f.box(x+i*.169,y,.439,.019,.316,.026,'#3f342d')
    for(const v of [-.132,.145])f.box(x,y+v,.441,1.559,.029,.039,'#3f342d')
    for(const j of sides)f.beam(x+j*.53,y-.341,.025,x+j*.53,y-.126,.371,.053,'#43382c')
  }
}

// The two Alfred corners differ. A low, square-ended fascia at Foster's
// turns onto the side displays, with a service door in the last bay.
export function fosterReturn(b,f,{depth,wall,returnSign,shop,eaves:h}){
  const g=b.elevation('return',face(f,-f.w/2,-depth/2,-pi/2),{width:depth,skin:true,wall})
  for(let j=0;j<4;j++){
    const x=depth*((j+.5)/4-.5)
    for(const [i,y] of [5.611,8.578].entries()){
      const height=i?1.735:2.198
      g.opening({...sash,id:'floor-'+(i+1)+'-'+(j+1),x,y,width:1.13,height})
      casing(g,x,y,1.13,height,{hood:!i})
    }
    if(j===0)g.door({id:'workroom',x,width:1.171,height:2.339,fanlight:'square',fanHeight:.373,
      sill:gradedSill(g,x,1.171),paint:shop.tint})
    else{
      g.opening({id:'display-'+(j+1),kind:'fixed',x,y:1.81,width:2.27,height:2.26,lights:3,rows:2,trim:shop.tint})
      for(const k of sides)g.box(x+k*1.206,1.462,.051,.152,3.096,.173,shop.tint)
      g.box(x,.452,.053,2.293,.413,.175,shop.tint)
    }
  }
  g.sign(returnSign,0,3.378,.131,depth-.089,.577,shop.tint,'#dfc983')
  for(const y of [3.694,h-.324])ledge(g,0,y,depth,cream,true)
  g.box(0,h+.214,-.052,depth,.562,.339,wall)
  ledge(g,0,h+.463,depth,'#b2a597')
}

// Party ends abut the adjoining ridges. The rear windows are deductions
// from yard width and usage. Shorten the backs at 116–119 to the OS
// court before setting out the service doors. Blue Boar owns the wings.
export function alfredBack(b,s,w,plot){
  const {depth:d,eaves:h,rise,francis,id}=plot
  const g=b.elevation('rear',face(s,0,-d,pi),{skin:true,wall:brick})
  const n=Math.max(2,Math.round(w/2.576))
  for(let j=0;j<n;j++){
    const behindStore=id==='high-street/124'&&j>0&&j<n-1
    const x=w*((j+.5)/n-.5)
    if(!j)g.door({id:'service',x,width:1.058,height:2.26,sill:gradedSill(g,x,1.058),paint:'#534534'})
    else if(!behindStore)g.opening({...sash,id:'workshop-'+j,x,y:1.818,width:1.291,height:1.66,lights:3})
    for(const [i,y] of [5.337,8.374].entries())
      g.opening({...sash,id:'room-'+i+'-'+j,x,y,width:1.013,height:i?1.494:1.862,lights:2})
  }
  gutter(g,{path:[[-w/2,h,0],[w/2,h,0]]})
  const u=id==='high-street/124'?-w/2+.269:w/2-.269
  downpipe(g,{path:[[u,h-.263,.116],[u,.226,.116],[u,.102,.235]]})
  const cross=id==='high-street/118'||id==='high-street/123'||id==='high-street/124'
  const wing=cross?{width:d,depth:w,yaw:pi/2,hip:1.736}:{width:w,depth:d}
  const openings=[]
  // Bellamy's tall stacks step up to the west. The bank and Russell
  // share their brick firewall. Keep the two stacks off the stair side.
  for(const x of francis?[-w/2+.414]:[w/2-.446]){
    const z=-d*(francis?.395:.478),top=h+rise+(francis?.635:1.168)
    const fit=roofStack(s,{x,z,yaw:pi/2,base:h-.126,shoulder:h+.432,sill:top-.731,top,
      width:1.416,depth:.61,flues:3,colour:new Color(francis?'#9b7955':'#8c5d45')})
    openings.push({...fit,apron:.067,upstand:.145})
    s.flue(x,top+.778,z)
  }
  roofPlanes(s,{wings:[{...wing,z:-d/2,y:h+.024,rise}],openings,colour:slate,thickness:.103})
  if(!cross)for(const k of sides)s.gable(k*(w/2-.086),h,-d/2,.172,rise,d,brick)
  if(id==='high-street/124')acottWing(b,g,w)
  if(id==='high-street/118'||id==='high-street/117'){
    for(let i=0;i<4;i++){
      const z=.464+i*.872
      g.box(0,groundLevel(g,0,z)-.085,z,w-.048,.216,.863,'#ac9e86')
    }
  }
}

// The older room behind Acott's is documented, the position and
// single-storey section inferred from the long return on plan.
function acottWing(b,g,w){
  // Leave the east end clear of the skew Alfred Street return.
  const d=4.721,h=4.435,span=w*.398,x=-.45
  const t=face(g,x,d,0)
  t.box(.08,(h-.7)/2,-(d+.16)/2,span-.16,h+.7,d-.16,brick)
  for(const k of sides)t.gable(k*(span/2-.088),h,-d/2,.176,1.217,d,brick)
  t.block(0,-d/2,span,d)
  const end=b.elevation('store-end',t,{width:span,top:h,base:-.7,wall:brick,skin:true})
  end.door({id:'store',x:0,width:1.641,height:2.617,sill:gradedSill(end,0,1.641),paired:true,paint:'#463329'})
  const side=b.elevation('store-side',face(t,-span/2,-d/2,-pi/2),{width:d,base:-.7,top:h,skin:true,wall:brick})
  for(const k of sides)side.opening({...sash,id:'yard-'+k,x:k*1.103,y:2.104,width:1.287,height:1.624})
  const r=span/2
  roofPlanes(t,{faces:[[[-r,h,0],[r,h,0],[r,h+1.217,-d/2],[-r,h+1.217,-d/2]],[[-r,h+1.217,-d/2],[r,h+1.217,-d/2],[r,h,-d],[-r,h,-d]]],colour:slate,thickness:.111})
  gutter(t,{path:[[-r,h,0],[r,h,0]]})
}
