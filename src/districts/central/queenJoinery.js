import {face,gradedSill,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {facade} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {caseMoulding,shelfFittings} from '../../architecture/shopJoinery.js'
import {goods} from '../../architecture/shopStock.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {recessedShop} from '../../architecture/shopfront.js'

export const bath=material('ashlar','#d9c7a6'),buff=material('ashlar','#bda682')
export const red=material('brick','#a35740'),stock=material('brick','#b39167')
export const lime=material('render','#dfd2b8'),oak=material('wood','#503326')
export const metal=material('iron','#343634'),brass=material('brass','#b89050')
export const slate=material('slate','#535458'),clay=material('tile','#834a39')
export const cream='#efe1bf',pine='#29483e',blue='#243749',wine='#632d29',ink='#292d2e'
export const drip=profile(-.028,0,.0008).projection(.103).drip(.014,.007)
  .projection(.019).fillet(.031).projection(-.011).astragal(.009).weather(.115,.027).points
export const crown=profile(-.037,0,.0008).projection(.092).astragal(.012).projection(.009)
  .fillet(.009).ovolo(.058,.055).projection(.038).drip(.023,.011).projection(.024)
  .fillet(.046).projection(-.019).cymaRecta(.056,.069).fillet(.021).weather(.281,.042).points

export function band(f,y,colour,section=drip,width=f.w,x=0,z=0){
  course(f,colour,[[x-width/2,y,z],[x+width/2,y,z]],section)
}

const nose=stockSection('queen-step',[[-.5,-.5],[.39,-.5],[.39,.22],[.48,.24],[.5,.38],[.47,.46],[-.5,.5]])
export function doorstep(f,x,w,z,sill,end=.151){
  const d=end-z
  f.box(x,sill-.155,(end+z)/2,w,.31,d,nose(buff))
  for(const k of sides)f.box(x+k*(w/2-.021),sill-.005,(end+z)/2,.007,.008,d-.06,metal)
  f.box(x,sill+.002,z+.063,w-.038,.006,.031,brass)
  for(let j=-1;j<=1;j++)f.cyl(x+j*w*.406,sill+.006,z+.063,.004,.004,.002,metal,6)
}

// Taunt POX0105739 (1907), OHC POX0137616 (c.1911). Individual lintel,
// stall and door heights. The angled pane, bead and narrow stall return
// follow the same two corners. Board thickness and fittings inferred.
function showcase(f,a,b,left,right,{tint,trade,stall,head,lights,rows=2,splay=.274,style,displayTrades}){
  const l=a+(left?splay:0),r=b-(right?splay:0),span=r-l,x=(l+r)/2
  const n=lights??Math.max(1,Math.round(span/1.27))
  const glass=.61,rail=head-(style==='bar'?.49:.314),height=head-stall
  const paint=material(style==='brass'?'wood':'paint',tint)
  const strip=style==='brass'?brass:paint,bead=caseMoulding(f)
  const plan=[[l,glass],[r,glass]]
  if(left)plan.unshift([a,.108])
  if(right)plan.push([b,.108])
  const transom=style==='bar'?material('glass','#56605c'):material('glass','#92805f')
  f.box((a+b)/2,head/2,.05,b-a,head,.072,{inset:'#28221e'})
  f.box(x,stall/2-.18,.325,span,stall+.36,.565,paint)
  f.obstacle(x,.32,span,.61)
  const body=retain(f,'case')
  for(let j=1;j<plan.length;j++){
    const [u,v]=plan[j-1],[U,V]=plan[j],length=Math.hypot(U-u,V-v)
    const g=face(f,(u+U)/2,(v+V)/2,Math.atan2(v-V,U-u))
    // clearPane's stock reveal is 130 mm. Here the mitred bars run
    // along the glass line itself, on all three faces of the case.
    clearPane(face(g,0,.13),0,(rail+stall)/2,length,rail-stall)
    if(v!==V){
      g.box(0,stall/2-.124,-.037,length,stall+.248,.073,paint)
      g.obstacle(0,-.026,length,.052)
    }
    const count=v===V?n:1,unit=length/count
    for(let i=0;i<count;i++){
      const p=unit*(i+.5-count/2)
      g.box(p,(rail+head)/2,-.047,unit,head-rail,.035,transom)
      g.box(p,stall*.51,.004,unit-.056,stall*.63,.022,paint)
      for(const k of sides){
        const h=stall*(.51+k*.314)
        g.box(p,h,.021,unit-.092,.022,.019,strip)
        g.box(p,h-k*.014,.027,unit-.092,.006,.006,brass)
        g.box(p+k*(unit/2-.043),stall*.51,.021,.017,.64*stall,.018,strip)
      }
      const divisions=style==='bar'?4:2
      for(let t=1;t<divisions;t++)g.box(p+unit*(t/divisions-.5),(rail+head)/2,-.018,.021,head-rail,.052,strip)
      if(style==='bar'){
        g.box(p,stall+(rail-stall)*.39,-.042,unit,.742,.024,material('glass','#99a197'))
        for(const k of sides)g.box(p,stall+(rail-stall)*.39+k*.329,-.029,unit-.086,.008,.009,brass)
      }
      if(i){
        const u=p-unit/2
        g.box(u,(stall+head)/2,-.015,.053,height,.092,strip)
        for(const k of sides)g.box(u+k*.029,(stall+head)/2,.013,.009,height,.022,brass)
      }
    }
  }
  for(const [u,v] of plan){
    body.box(u,(head+stall)/2,v-.014,.063,height,.076,strip)
    f.box(u,(head+stall)/2,v+.029,.014,height,.011,brass)
  }
  for(const [u,closed] of [[a,!left],[b,!right]])if(closed)f.box(u,head/2,.32,.054,head,.57,paint)
  bead(tint,plan,[[.035,.015],[.121,.015],[.136,.008],[.142,0]])
  bead(tint,plan,[[stall-.107,0],[stall-.096,.046],[stall-.086,.051],
    [stall-.067,.052],[stall-.057,.074],[stall-.034,.074],[stall-.016,.042],[stall,0]])
  bead(brass,plan,[[stall-.062,.075],[stall-.055,.079],[stall-.049,.079],[stall-.044,.075]])
  bead(tint,plan,[[rail-.045,-.021],[rail-.036,.031],[rail-.027,.038],[rail+.022,.038],
    [rail+.026,.027],[rail+.034,.027],[rail+.047,-.021]])
  const fit=shelfFittings(f,style==='brass'||trade==='dairy')
  for(let row=0;row<rows;row++){
    const stock=displayTrades?.[row]??trade
    const pitch=stock==='boots'?.308:stock==='hats'?.51:stock==='cloth'?.716:.561
    const y=stall+.026+row*.665,m=Math.max(1,Math.floor((span-.047)/pitch))
    fit(x,span,y,row)
    for(let j=0;j<m;j++)goods(f,l+span*(j+.5)/m,y+.0225,j+(x<0?0:4),row,{trade:stock,spacing:pitch,shelves:rows})
  }
}

// Keep the whole backing inside the reserved masonry. The outer sill
// is graded on each doorway, independently of the plate floor.
export function shop(f,spec){
  const {id='case',width=f.w,x=0,entry=0,name,tint,top,style,blind,depth=.574,
    stall=.55,pier=.162,door=1.02,displayOnly=false}=spec
  if(!top)return recessedShop(f,{id,width,x,setback:depth,shop:{...spec,id:'shop'}})
  const a=Math.max(x-width/2,f.facing.left-f.w/2),b=Math.min(x+width/2,f.w/2-f.facing.right)
  const w=b-a,u=(a+b)/2,edge=w/2-pier,fan=style==='bar'?.645:style==='brass'?.52:.398,head=top-fan-.16
  const paint=material('paint',tint)
  f.aperture({x:u,width:w,base:-1.42,top,part:id})
  f.part(id,{kind:'shopfront',x:u,y:top/2,height:top,width:w,projection:.73-depth,trade:spec.trade})
  const plane=face(f,u,-depth)
  plane.cut=facade(plane,w,top,-1.42,paint,f.facing.depth-depth)
  const g=f.elevation(id,plane,{width:w,base:-1.42,top,wall:paint})
  const doors=displayOnly?[]:entry==='both'?sides.map(k=>k*(edge-door/2)):[entry*(edge-door/2)]
  let start=-edge
  for(let i=0;i<=doors.length;i++){
    const p=doors[i],last=i===doors.length,end=last?edge:p-door/2
    if(end-start>.01)showcase(g,start,end,i>0,!last,{...spec,head,stall})
    if(last)break
    const sill=gradedSill(g,p,door,.096,depth+.045),height=Math.min(2.385,head-sill-.258)
    g.door({id:'door-'+i,x:p,z:.062,width:door-.079,height,sill,paint:tint,trim:tint,
      kind:'glazed',paired:door>1.42,fanlight:'square',fanHeight:head-sill-height-.081})
    doorstep(g,p,door,.012,sill,depth+.115)
    g.obstacle(p,.046,door,.07)
    start=p+door/2
  }
  for(const k of sides){
    const p=k*(w/2-pier/2)
    g.box(p,head/2-.17,.316,pier,head+.34,.654,paint)
    g.box(p,.127,.327,pier+.055,.534,.72,paint)
    for(const y of [.383,head-.165]){
      band(g,y,paint,drip,pier+.042,p,.614)
      for(const t of sides)g.cyl(p+t*pier*.32,y+.029,.685,.005,.005,.107,brass,6,0,pi/2)
    }
    for(const j of [-1,0,1])g.box(p+j*pier*.235,head/2+.093,.648,.009,head-.753,.013,style==='brass'?brass:paint)
    g.obstacle(p,.326,pier,.71)
  }
  g.box(0,(head+top)/2,.308,w,top-head,.774,paint)
  band(g,head-.063,paint,drip,w,0,.659)
  band(g,top-.243,paint,crown,w,0,.626)
  if(name)g.sign(name,0,head+.455*fan,.699,w-.204,fan-.057,tint,cream,0,{font:spec.font??'roman'})
  if(blind)shopBlind(g,{id:'roller',width:w-.077,tint,head:[head,.804],rail:[blind[0],blind[1]+depth],
    pivot:[1.98,.683],striped:!!blind[2],stripePitch:blind[2]})
  return g
}

// Narrow service doors and upper store rooms facing the courts.
export function service(f,x,id='service',kind='boarded'){
  const sill=gradedSill(f,x,.943,.088)
  f.door({id,x,width:.943,height:2.071,sill,kind,trim:'#735141',paint:'#543d2b'})
  doorstep(f,x,1.128,-.088,sill)
}
export function sash(f,id,x,y,width,height,lights=2,rows=2,extra={}){
  f.opening({id,x,y,width,height,lights,rows,kind:'sash',...extra})
}

export function clock(f,x){
  const h=4.61,z=1.134
  const g=retain(f,'projecting-sign')
  g.box(x,5.448,.042,.12,.831,.113,metal)
  g.box(x,5.251,.919,.057,.061,1.8,metal)
  g.beam(x,5.817,.102,x,5.262,1.37,.052,metal)
  for(const y of [5.127,5.748])g.cyl(x,y,.103,.014,.014,.024,brass,6,0,pi/2)
  for(const j of sides)g.cyl(x,5.104,z+j*.246,.016,.016,.316,metal,8)
  for(const k of sides){
    const side=face(g,x,z,k*pi/2)
    for(const [d,r,c] of [[.043,.482,metal],[.103,.44,brass],[.116,.408,cream]])
      side.cyl(0,h,d,r,r,.09,c,56,0,pi/2)
    for(let i=0;i<60;i++){
      const a=i*pi/30
      side.box(.358*Math.sin(a),h+.358*Math.cos(a),.164,i%5?.006:.024,i%5?.024:.069,.012,metal,0,-a)
    }
    side.beam(-.146,h+.127,.179,0,h,.179,.032,metal)
    side.beam(.269,h+.124,.184,0,h,.184,.021,metal)
    side.cyl(0,h,.179,.031,.031,.059,brass,10,0,pi/2)
  }
}
