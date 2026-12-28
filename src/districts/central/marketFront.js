import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {marketGrid,marketAngle,aisles,edge} from '../../survey/marketSurvey.js'
import {building} from '../../architecture/building.js'
import {face,sides,pi} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {carving} from '../../architecture/ornament/relief.js'
import {ironBar,spear} from '../../architecture/craft/wrought.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {glazing} from '../../architecture/glasshouse.js'
import {marketLight} from './marketGlazing.js'

const stone='#d6c7aa',cream='#ece2ca',iron='#313938',slate='#565555'
const wall=material('ashlar',stone),ash=reliefColour(wall)
const dress=reliefColour('#e2d5ba','ashlar'),recessStone=reliefColour('#cabc9f','ashlar')
const slope=Math.atan(.35),stretch=Math.hypot(1,.35),width=edge*2*stretch
const axes=aisles.map(u=>-u*stretch),bay=4.95
const cornice=profile(0,0).projection(.053).ovolo(.048,.042).fillet(.03).projection(.047)
  .fillet(.063).weather(.143,.026).points
function ledge(f,x,y,w){
  runMoulding(f,{path:[[x-w/2,y,0],[x+w/2,y,0]],section:cornice,colour:stone})
}

// Oxford City Council, Heritage Statement (2015), fig.12. The ox steps
// into the water with a raised foreleg. Model in the plane of the lintel.
function cartouche(f){
  const seal=carving(f,{colour:stone,y:3.38,z:-.004}),raised=seal.tint(cream)
  const oval=Array.from({length:24},(_,i)=>[.321*Math.cos(i*pi/12),.394*Math.sin(i*pi/12)])
  seal.slab(oval,0,.073,.014)
  raised.tube(oval.map(([u,v])=>[u,v,.077]),.021,{loop:true})
  for(const d of sides){
    raised.tube([[d*.265,.21,.078],[d*.355,.162,.069],[d*.388,.244,.045],[d*.344,.265,.07]],.035)
    raised.tube([[-.097,d*.369,.068],[.084,d*.369,.068],[.126,d*.362,.121],[-.087,d*.362,.139]],.042)
  }
  for(let j=0;j<4;j++){
    const y=-.125-j*.049,r=.302-j*.024
    raised.tube(Array.from({length:19},(_,i)=>[(i/9-1)*r,y+.011*Math.cos(i*pi/3),.078]),.012,{steps:4})
  }
  raised.oval(.043,.079,.082,.166,.102,.073)
  raised.oval(-.105,.096,.087,.084,.093,.069)
  raised.tube([[-.133,.125,.099],[-.195,.104,.118],[-.229,.033,.121]],.052,{scale:t=>1-.46*t,caps:true})
  raised.tube([[-.188,.124,.12],[-.23,.154,.145],[-.239,.197,.131]],.016,{scale:t=>1-.89*t})
  raised.tube([[.185,.114,.108],[.229,.061,.11],[.233,-.006,.098],[.27,-.037,.087]],.012)
  for(const [a,b,c,y] of [[-.092,-.106,-.103,-.121],[-.125,-.18,-.162,-.07],[.105,.092,.081,-.126],[.151,.176,.157,-.12]])
    raised.tube([[a,.057,.109],[b,-.044,.098],[c,y,.091]],.026,{scale:t=>1-.52*t})
  for(const d of sides)f.sign(d<0?'18':'97',d*.411,3.68,.007,.19,.142,stone,'#867456')
}

// The plain leaves hinge against the skew reveals, each with a straight
// row of arrowheads. The tips stop short of the bars across the lintel.
const clear=3.43
function leaves(f,centres){
  // The opened gates follow the avenues, not the normal of the skew
  // front. Fix each pivot just inside the return of the stone reveal.
  const hinges=centres.flatMap(x=>sides.map(d=>({x:x+d*(clear/2-.063),z:-.65,yaw:pi/2-slope})))
  const hardware=retain(f,'market-gate'),metal=material('iron',iron)
  for(const [i,h] of hinges.entries()){
    const d=sides[i%2]
    const leaf=face(f,h.x,h.z,h.yaw)
    leaf.obstacle(clear/4,0,clear/2,.079)
    for(const y of [.56,2.39]){
      hardware.box(h.x+d*.112,y,h.z+.019,.229,.136,.146,metal)
      hardware.cyl(h.x,y,h.z,.047,.047,.253,metal,10)
      hardware.cyl(h.x,y+.076,h.z,.068,.068,.109,metal,12)
    }
  }
  repeatRelief(f,hinges,leaf=>{
    const span=clear/2
    for(const y of [.18,.56,2.39,2.61])
      ironBar(leaf,[[0,y,0],[span,y,0]],{width:.052,depth:.055,colour:iron})
    for(let i=0;i<=12;i++){
      const u=i*span/12
      ironBar(leaf,[[u,.08,0],[u,2.68,0]],{width:i===0||i===12?.051:.031,depth:.038,colour:iron})
      spear(leaf,{x:u,y:2.67,height:.192,colour:iron})
    }
  })
}

function passage(f,x,w,carriage=false){
  const g=face(f,x,0),height=carriage?2.95:3.61,top=carriage?3.88:3.8
  const depth=.61
  const cut=openingContour({width:clear,sill:0,head:height,steps:1})
  wallOpening(g,{width:w,depth,top,layers:[{cut,depth:0},{cut,depth}],front:wall,back:wall,lining:ash})
  for(const d of sides){
    g.block(d*(w+clear)/4,-depth/2,(w-clear)/2,depth)
  }
  if(!carriage)return
  f.part('gate',{kind:'passage',x,y:1.94,z:.08,width:w,height:top,depth})
  for(const d of sides){
    const post=d*2.056
    g.box(post,1.58,.064,.552,3.16,.156,wall)
    for(const [y,h,b] of [[.23,.46,.686],[2.41,.08,.68],[3.21,.22,.61]])
      g.box(post,y,.087,b,h,.194,wall)
    for(const y of [.46,2.45,3.32])ledge(face(g,post,.126),0,y,.68)
    ironBar(g,[[d*.42,3.052,.029],[d*1.72,3.052,.029]],{width:.071,depth:.06,colour:iron})
  }
  for(const y of [2.46,2.9])ironBar(g,[[-1.72,y,-.156],[1.72,y,-.156]],{width:.078,depth:.085,colour:iron})
  for(let i=-11;i<=11;i++)ironBar(g,[[i*.146,2.46,-.156],[i*.146,2.93,-.156]],{width:.032,depth:.038,colour:iron})
  cartouche(g)
}

// Fig.13. Six blind openings share the impost level of the carriageway.
function arcade(f,x){
  const w=bay/3
  f.block(x,-.305,bay,.61)
  for(const d of [-1,0,1]){
    const g=face(f,x+d*w,0)
    const recess=width=>openingContour({width,sill:.41,head:2.46+width/2,rise:width/2,steps:7})
    wallOpening(g,{width:w,top:3.88,depth:.61,front:wall,back:wall,lining:dress,blindColour:recessStone,
      layers:[{depth:0,cut:recess(1.364)},{depth:.038,cut:recess(1.286)},{depth:.134,cut:recess(1.286)}]})
    const key=carving(g,{colour:stone})
    key.slab([[-.072,3.06],[.072,3.06],[.119,3.43],[-.119,3.43]],-.04,.133,.01)
    for(const k of sides)g.box(k*.732,2.46,.016,.186,.084,.132,wall)
  }
  f.box(x,.19,.036,bay,.38,.113,wall)
  ledge(f,x,.346,bay)
}

function venetian(f,x,i){
  const depth=2.72,eaves=5.88,rise=1.84,base=3.88
  const g=crossGable(f,'gable-'+i,{x,width:bay,base,eaves,rise,depth,wall,cover:slate,coping:stone})
  g.box(0,(base+eaves)/2,-(depth+.16)/2,bay,eaves-base,depth-.16,wall)
  g.gable(0,eaves,-(depth+.16)/2,depth-.16,rise,bay,wall,pi/2)
  ledge(g,0,base-.05,bay)
  f.part(i?'venetian-'+i:'venetian',{kind:'window',x,y:5.42,z:.05,width:3.48,height:2.6})
  for(const k of [-1,0,1]){
    const h=k?1.46:2.104,u=1.056*k
    g.opening({id:k<0?'left':k?'right':'centre',kind:k?'sash':'fan',x:u,y:4.29+h/2,
      width:k?.676:.942,height:h,lights:2,rows:4,sill:false,trim:material('paint',cream)})
    if(k)ledge(g,u,5.76,1.038)
    else{
      const arc=openingContour({width:.978,sill:4.29,head:6.414,rise:.489,steps:10}).slice(1,-1)
      runMoulding(g,{path:arc.map(([u,v])=>[u,v,0]),plane:'elevation',colour:stone,
        section:[[0,-.015],[.118,-.015],[.118,.062],[.094,.086],[.016,.086],[0,.062]]})
      carving(g,{colour:stone}).slab([[-.081,6.37],[.081,6.37],[.13,6.75],[-.13,6.75]],-.013,.154,.016)
    }
  }
  ledge(g,0,4.126,3.47)
  g.box(0,7.88,.004,.461,.372,.461,wall)
  ledge(g,0,7.985,.37)
  g.ball(0,8.301,0,.201,.201,.201,{ornament:stone})
}

// The two projecting timber hoods and the deeper louvred ventilator.
// The last stone gable clips the western end of the first hood.
const join=axes[0]-2.5*bay
const heads=[
  {index:1,left:axes[1]-3*stretch,right:join,eave:4.84,rise:.82,peak:6.89,plate:5.53},
  {index:2,left:axes[2]-3*stretch,right:axes[2]+3*stretch,eave:4.84,rise:.82,peak:8.54,plate:6.8},
  {index:3,left:-width/2,right:axes[3]+4.29,eave:5.03,rise:1.36,peak:8.86,plate:7,vent:true}
]
function canopy(f,{index,left,right,eave,rise,peak,plate,vent}){
  const w=right-left,x=(left+right)/2,axis=axes[index]
  const v=face(f,x,0),hip=vent?2.1:1.32
  f.part(index===2?'canopy':'canopy-'+index,{kind:'canopy',x,y:(3+eave+rise)/2,z:.84,
    width:w,height:eave+rise-3,depth:1.77})
  // A half-hip against the window wall. A complete roof would run
  // through the glazing and project into the first truss of the aisle.
  const high=eave+rise,L=-w/2,R=w/2
  const a=[L,eave,1.72],b=[R,eave,1.72],c=[R-(index===1?0:hip),high,0],d=[L+hip,high,0]
  const faces=[[a,b,c,d],[a,d,[L,eave,0]]]
  if(index!==1)faces.push([b,[R,eave,0],c])
  roofPlanes(v,{faces,colour:material('slate',slate),lining:'#ae9874',thickness:.091})
  const rail=material('paint',cream)
  // Board the back of the hood between the transom and the stepped
  // bottom rail of the clerestory. There is no rear slope here.
  loft(v,reliefColour('#917357','wood'),[-.123,.003].map(z=>
    [[L,eave,z],[R,eave,z],[c[0],high,z],[d[0],high,z]]),
    {caps:true,smooth:false,range:640})
  const head=t=>eave+rise*Math.min(1,(t-L)/hip,index===1?1:(R-t)/hip)
  for(const [l,r] of [[L,d[0]],[d[0],c[0]],[c[0],R]]){
    if(l===r)continue
    v.beam(l,head(l),.069,r,head(r),.069,.148,material('lead','#7a7972'))
  }
  gutter(v,{path:[[-w/2,eave,1.71],[w/2,eave,1.71]]})
  v.box(0,eave-.097,1.679,w,.176,.149,cream)
  v.box(0,3.81,.073,w,.179,.264,cream)
  for(const k of sides){
    const u=k*(w/2-.183)
    v.box(u,(eave+3.12)/2,.135,.188,eave-3.12,.26,rail)
    v.box(u,eave-.162,.888,.172,.173,1.732,rail)
    v.beam(u,3.33,.18,u,eave-.17,1.619,.147,rail)
    v.box(u,3.255,.146,.217,.159,.313,cream)
  }
  if(vent){
    for(let j=0;j<9;j++)v.box(0,3.93+j*.121,.086,w-.49,.061,.25,'#72513b',0,0,-.46)
    for(let j=-2;j<=2;j++)v.box(j*1.46,4.414,.239,.086,1.091,.093,cream)
  }else{
    const pane=f.elevation('transom-'+index,face(v,0,.119),{width:w,base:3.8,top:eave+.04,skin:true,wall:material('paint',cream)})
    marketLight(pane,{x:0,id:'lights',kind:'fixed',y:(3.87+eave)/2,width:w-.471,height:eave-3.87,
      lights:10,rows:2,trim:cream,sill:false})
  }
  const start=Math.max(axis-3*stretch,left),end=Math.min(axis+3*stretch,right)
  const rake=u=>peak-Math.abs(u-axis)*(peak-plate)/(3*stretch)
  // Continue the splayed clerestory to the actual arris of the lead
  // apron. Only the windward cheeks between roof and hood are boarded.
  const panes=glazing(f,{paint:cream,pitch:.638,bay:.638,lap:3.98})
  const stations=[start,axis,end,...[d[0],c[0]].map(t=>x+t).filter(p=>p>start&&p<end)].sort((a,b)=>a-b)
  const sill=p=>[p,head(p-x),.035],top=p=>[p,rake(p),.035]
  for(let j=1;j<stations.length;j++){
    const l=stations[j-1],r=stations[j]
    panes.light(sill(l),sill(r),top(r),top(l))
  }
  panes.bar(sill(end),top(end))
  panes.finish()
  for(const p of [start,end])f.beam(p,rake(p),.108,axis,peak,.108,.152,rail)
  f.box((start+end)/2,plate,.108,end-start,.12,.173,rail)
}

function frontage(part){
  // Keep the hall's datum at the south links. Reverse the Market Street
  // chainage so local +Z points out and the west entrance is on the right.
  const hall=site(0,35,...marketGrid(0,35),marketAngle)
  const frame=face(hall,0,-48,pi+slope)
  const model=building(frame,{id:'covered-market/front',width,depth:2.72,eaves:5.88,period:1909,wall,
    source:'Oxford City Council, Covered Market Heritage Statement (2015), pp.15–16, figs.12–13.',
    inferred:'Skew returns, glazing divisions, canopy pitches, gate rails and relief depths.'})
  const f=model.elevation('front',frame,{top:8.86})
  if(!part||part==='gate'){
    passage(f,axes[0],bay,true)
    leaves(f,part?[axes[0]]:axes)
  }
  if(!part||part==='venetian')venetian(f,axes[0],0)
  if(part==='canopy'){
    canopy(f,heads[1])
    return
  }
  if(part)return
  for(let i=1;i<=2;i++){
    const x=axes[0]-i*bay
    arcade(f,x)
    venetian(f,x,i)
  }
  const sections=[[join,axes[0]+bay/2]]
  for(const head of heads){
    const x=axes[head.index],half=Math.min(x-head.left,head.right-x)
    passage(f,x,2*half)
    sections.push([x-half,x+half])
    canopy(f,head)
  }
  let cursor=-width/2
  for(const [a,b] of [...sections.reverse(),[width/2,width/2]]){
    const w=a-cursor,x=cursor+w/2
    if(w>.001){
      f.box(x,1.9,-.305,w,3.8,.61,wall)
      f.block(x,-.305,w,.61)
      ledge(f,x,3.66,w)
      f.box(x,.221,.025,w,.442,.143,wall)
      if(w>2)downpipe(face(f,x,0),{path:[[0,3.58,.179],[0,.36,.179],[0,.174,.319]]})
    }
    cursor=b
  }
}

export function marketFront(){frontage()}
export function marketFrontDetail(part){frontage(part)}
