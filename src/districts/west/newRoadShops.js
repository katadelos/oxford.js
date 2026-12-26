import {perimeter} from '../../architecture/geometry/perimeter.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {face,sides,stack,gradedSill,pi} from '../../architecture/range.js'
import {quadRange} from '../../architecture/masonry/quadRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {carving} from '../../architecture/ornament/relief.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {boundary} from './newRoadCanal.js'

const clay=material('brick','#93503e'),ash=material('ashlar','#caaf8c')
const stucco=material('render','#d4c4ad'),buff=material('render','#b8a084')
const slate='#545257',tile='#7c4941',trim='#dfcba8',oak='#53352b',iron='#283431',gilt='#e4c381'
const source='OS city. OA Worcester Street Car Park fig 10 (1900). Kelly’s Oxford, p.246, Leicester p16445coll4/51951. Taunt POX0105694 (Aug 1907), POX0105706 (1888), Minn POX0149519 (Aug 1913).'
const inferred='Plot depths, stock, colours, elevations outside the photographs and rear lights inferred. Directory occupations guide display types.'

// The two shop rows converge on a short, almost north-south face.
// Keep all four survey planes on each house, including the oblique
// party walls. Gable indices refer to front, right, back and left.
export function plot(id,outline,eaves,wall,{pitch=.598,gables=[],cover=slate,record=source,guess=inferred}={}){
  const spec={id:'new-road/'+id,period:1907,eaves,wall,source:record,inferred:guess,
    roof:{kind:gables.length?'pitched':'hipped',cover}}
  const range=quadRange(outline,spec)
  const edges=outline.map((_,i)=>gables.includes(i)?{pitch:Infinity}:{})
  roofOnPlan(range.s,{plan:range.plan,y:eaves,pitch,edges,colour:cover,wall,thickness:.098})
  range.belt.moulding({y:eaves-.138,colour:wall===clay?ash:trim,
    profile:[[-.013,-.121],[.052,-.121],[.071,-.055],[.141,-.034],[.161,.092],[-.013,.133]]})
  return range
}

export function sash(f,id,x,y,width=1.116,height=1.733,lights=2,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows})
}

export function entry(f,id,x,width=1.08,paint=oak){
  const sill=gradedSill(f,x,width,.114)
  f.door({id,x,width,paint,sill,height:2.17,fanlight:'square',fanHeight:.421,paired:width>1.44})
}

// A plain iron casting with the belt wheel standing proud of the arm.
// Merchants' furnishings are lost. Use the period machine as the
// identifying silhouette beneath the Singer wall advertisement.
function machine(f,x){
  const stand='#613c28'
  f.box(x,.72,.357,.829,.108,.313,stand)
  const c=carving(f,{x,y:.772,z:.369,colour:'#292828',range:90})
  c.block(0,.014,0,.613,.037,.156,.008)
  c.slab([[-.25,.198],[-.257,.369],[.121,.394],[.22,.306],[.251,.033],
    [.102,.033],[.084,.23],[.049,.258],[-.153,.252],[-.165,.193]],0,.095,.019)
  c.block(-.21,.128,.057,.009,.177,.014)
  const brass=c.tint('#c69449')
  brass.block(0,.315,.096,.322,.018,.004)
  brass.block(.003,.415,.024,.016,.103,.02)
  const ring=Array.from({length:16},(_,i)=>[.246+.117*Math.cos(i*pi/8),.312+.117*Math.sin(i*pi/8),.064])
  c.tube(ring,.018,{loop:true,steps:5})
  for(const p of ring.filter((_,i)=>!(i%4)))c.tube([[.246,.312,.064],p],.009,{steps:4})
}

function singer(){
  // In 1888 an advert for paperhangings occupies the same wall.
  // The 1913 view has four round badges. Taunt's 1907 print shows
  // the single large Singer device and two very narrow sash axes.
  const p=plot('1',[[151.6,371.25],[142.56,366.704],[143.84,376.743],[151.4,374.6]],9.193,stucco,{pitch:.522})
  const f=p.front
  for(const [i,y] of [5.166,7.969].entries()){
    sash(f,'corner-'+i,-1.162,y,.893,i?1.39:1.681,2,2)
    sash(f,'end-'+i,2.387,y,1.049,i?1.433:1.596,2,2)
    sash(p.rear,'castle-'+i,1.874,y,.956,i?1.463:1.628,2,2)
  }
  const sign=face(f,-3.313,0),red='#813833'
  sign.box(0,6.36,.036,3.084,5.165,.091,red)
  // Two stars in the dark bowls of an immense outlined S. The
  // intervening words are legible on the Taunt view, the rest of
  // the painted scrollwork is an interpretation of its light edges.
  sign.sign('SINGER',0,8.496,.086,2.922,.538,red,gilt)
  sign.sign('SEWING',0,6.398,.127,2.81,.484,red,gilt)
  sign.sign('MACHINES',0,4.289,.086,2.816,.463,red,gilt)
  const rim=carving(sign,{y:6.398,z:.104,colour:gilt,range:185})
  const guard=retain(f,'guard')
  for(const k of sides){
    const g=rim.child(0,0,0,1,k<0?pi:0)
    g.tube([[.835,1.703],[.172,1.757],[-.696,1.686],[-1.07,1.5],
      [-1.231,1.171],[-1.186,.845],[-.951,.584],[-.558,.424],[1.104,.033]].map(p=>[...p,0]),
      .081,{section:[[-.951,-.194],[.951,-.194],[.951,.166],[-.951,.166]]})
    g.slab(Array.from({length:16},(_,j)=>{
      const r=j%2?.127:.298
      return [-.223+r*Math.cos(j*pi/8),1.082+r*Math.sin(j*pi/8)]
    }),-.024,.041)
    g.block(1.459,.021,-.031,.046,4.981,.063)
    g.block(0,2.491,-.031,2.975,.046,.063)
    const y=k<0?4.278:7.191
    f.box(2.387,y,.16,1.115,.152,.318,iron)
    for(let j=-4;j<=4;j++)guard.cyl(2.387+j*.113,y+.184,.294,.013,.013,.296,iron,5)
    f.box(2.387,y+.322,.254,1.135,.044,.103,iron)
  }
  f.shop({id:'machines',x:-1.83,width:6.228,tint:iron,style:'oak',entry:0,lights:1})
  for(const x of [-3.523,-.174])machine(f,x)
  f.shop({id:'second',x:3.152,width:3.634,tint:'#5b352f',trade:'stationer',entry:1,lights:1})
  p.left.door({id:'corner',width:1.66,height:2.339,kind:'glazed',paint:iron,paired:true,fanlight:'square',fanHeight:.497})
  p.left.box(0,3.389,.085,p.left.w,.656,.237,iron)
  p.left.sign('SINGER',0,3.391,.214,p.left.w-.194,.52,iron,gilt)
  p.rear.opening({id:'display',x:1.966,y:1.714,width:1.954,height:2.029,kind:'fixed',lights:2,rows:2})
  perimeter([p.rear,p.left],{closed:false}).moulding({y:.44,colour:'#776958',
    profile:[[0,-.39],[.114,-.39],[.114,.35],[0,.396]]})
  stack(f,1.224,11.227,-3.57,4,clay)
  const wing=plot('singer-return',[[140.5,377.8],[143.84,376.743],[142.56,366.704],[139,371]],8.542,clay,
    {pitch:.772,gables:[0,2]})
  entry(wing.front,'door',-.918,1.0,iron)
  sash(wing.front,'office',.682,1.7,1.123,1.602,3)
  for(const y of [4.731,7.338])sash(wing.front,'rooms-'+y,0,y,1.362,1.528,2,2)
}

// The four paired sash stations and step up above the hipped corner
// show in both Taunt views. Keep the exposed end pier at the step.
function trade(){
  const pair=plot('2-3',[[142.56,366.704],[131.3,361.028],[133,370.8],[139,371]],10.251,
    material('render','#c4b091'),{gables:[1,3],pitch:.532})
  const f=pair.front
  for(const x of [-4.7,-1.613,1.357,4.42]){
    for(const y of [5.399,8.594]){
      sash(f,'room-'+x+'-'+y,x,y,1.169,y<7?1.891:1.699,2,2)
      f.box(x,y+.5*(y<7?1.891:1.699)+.097,.064,1.438,.193,.179,trim)
    }
  }
  f.shop({id:'stationer',width:f.w/2-.083,x:-f.w/4,trade:'paper',entry:-1,tint:'#353427',lights:2})
  f.shop({id:'fruiterer',width:f.w/2-.083,x:f.w/4,entry:1,tint:'#2e4636',lights:2})
  for(let i=0;i<4;i++){
    const x=.718+i*.917
    f.box(x,.729,.353,.835,.192,.391,'#85563a')
    for(let j=0;j<6;j++)f.ball(x+(j%3-1)*.194,.866+.085*Math.floor(j/3),.396,.099,.097,.078,i%2?'#a45436':'#a2a243')
  }
  // Back to back with Castle Street. Blank party wall to No.3,
  // west-facing workroom door in the narrow yard of No.4.
  for(const x of [-3.697,4.813])stack(f,x,12.229,-3.124,5,clay)
  const needles=plot('4',[[131.3,361.028],[126.51,358.613],[128.715,370.998],[133,370.8]],8.97,buff,{gables:[0,2],pitch:.888})
  needles.front.shop({id:'needles',entry:1,width:needles.front.w-.11,trade:'wool',tint:'#524333'})
  for(const y of [5.154,7.756])sash(needles.front,'upper-'+y,0,y,1.692,1.615,3)
  for(const y of [2.119,5.154,7.756])sash(needles.right,'sash-'+y,-4.427,y,.956,1.461)
  entry(needles.right,'workroom',2.613)
  stack(needles.front,1.47,9.62,-5.91,2,clay)
  const pub=plot('swan-and-castle',[[126.51,358.613],[119.258,354.96],[117.35,362.56],[122.487,365.129]],9.622,clay,
    {pitch:.818,gables:[1,3],cover:tile,record:source+' Pubwiki Oxford 1911 census, 5 New Road.'})
  pub.front.shop({id:'bar',trade:'pub',entry:0,width:pub.front.w-.094,tint:'#603127',arched:true,
    name:'SWAN  &  CASTLE',lights:2})
  for(const k of sides){
    pub.front.opening({id:'saloon-'+k,x:k*1.971,y:5.331,kind:'segmental',width:2.03,height:2.232,lights:2,rows:4,rise:.253})
    sash(pub.front,'rooms-'+k,k*1.971,8.058,1.338,1.767,2,2)
    sash(pub.rear,'back-'+k,k*1.427,5.198)
  }
  pub.front.moulding({y:6.966,colour:trim,profile:[[0,-.091],[.112,-.091],[.188,.091],[0,.129]]})
  const bracket=retain(pub.front,'pub-bracket')
  bracket.beam(3.523,4.71,-.039,3.523,4.71,1.259,.058,iron)
  bracket.beam(3.523,5.179,-.039,3.523,4.71,1.182,.044,iron)
  pub.front.box(3.523,4.203,.823,.082,1.017,.784,oak)
  for(const k of sides)pub.front.sign('SWAN',3.523+k*.045,4.202,.823,.72,.242,oak,gilt,k*pi/2)
  stack(pub.front,2.361,12.509,-3.393,4,clay)
  const paper=plot('6-7',[[119.258,354.96],[113.47,352.047],[111.994,359.953],[117.35,362.56]],9.141,stucco,
    {gables:[1],pitch:.58})
  for(const k of sides){
    paper.front.shop({id:'shop-'+k,x:k*paper.front.w/4,width:paper.front.w/2-.073,
      tint:k===1?'#354444':'#4a302a',trade:k===1?'paper':'clock',entry:k,lights:1})
    for(const y of [5.119,7.841])sash(paper.front,'room-'+k+'-'+y,k*1.609,y,1.171,1.667)
    for(const y of [2.069,5.241,7.802])sash(paper.right,'court-'+k+'-'+y,k*1.986,y,1.091,1.62)
  }
  for(const y of [.679,1.363])paper.front.box(-1.239,y,.365,.474,.026,.382,oak)
  stack(paper.front,-2.05,10.669,-4.29,3,clay)
  const print=plot('journal-yard',[[111.994,359.953],[113.297,373.871],[116.184,373.196],[115.978,361.892]],5.764,clay,
    {gables:[1,3],pitch:.71})
  entry(print.front,'yard-door',-3.95)
  for(const x of [-4.71,-1.973,1.255,4.967]){
    print.front.opening({id:'up-'+x,x,y:4.151,width:1.56,height:2.052,lights:3,rows:4,kind:'fixed'})
    if(x>0)sash(print.front,'down-'+x,x,1.57,1.17,1.459)
  }
  parcel([[115.978,361.892],[122.487,365.129],[128.715,370.998],[116.184,373.196]],gravel)
  boundary([[116.184,373.196],[124.39,371.2],[128.715,370.998]],1.922,clay)
  boundary([[122.487,365.129],[124.39,371.2]],1.846,clay)
  boundary([[116.28,362.28],[117.03,367.93]],1.74)
}

function davenport(){
  // Wilkinson, 1875. JOJ 16 October p.6d (Oxfordshire Buildings Index,
  // New Rd 8/9) singles out a pointed turret bay and iron casements.
  // The 1910 valuation plan puts the court offices against Bath Court.
  const record=source+' Oxfordshire Buildings Index New Rd 8,9. OCC survey for valuation, 5 Oct 1910.'
  const off=plot('8-10',[[109.85,350.47],[89.6,340.23],[85.71,348.16],[107.611,358.678]],9.947,clay,
    {pitch:.756,gables:[1,3],cover:tile,record,guess:inferred+' Turret position and ironwork inferred.'})
  const f=off.front
  const ironLight=(g,id,x,y,width=1.6,height=1.927)=>{
    g.opening({id,kind:'square',x,y,width,height,rows:5,bars:1,lights:2,trim:ash})
  }
  for(const [i,x] of [-9.437,-6.382,-3.316,3.249,6.551,9.566].entries()){
    if(i===0||i===4)entry(f,'entrance-'+i,x,1.447)
    else ironLight(f,'lower-'+i,x,1.931)
    ironLight(f,'clerks-'+i,x,5.088,1.788,2.116)
    ironLight(f,'upper-'+i,x,8.247,1.438,1.665)
    for(const y of [3.298,6.413,9.416])f.box(x,y,.068,2.032,.109,.235,ash)
  }
  f.bay({id:'turret',x:0,width:3.669,projection:1.037,frontWidth:1.644,joinery:'casement',
    base:3.448,top:10.321,lights:2,columns:1,rows:4,returnLights:1,surround:ash,trim:iron,
    courses:[6.727,9.918],tiers:[{y:5.114,height:2.313},{y:8.278,height:1.847}],
    support:{strips:[[[2.84,.434,.12],[2.973,.511,.41],[3.328,.937,.918],[3.448,1]]]},
    roof:{out:.144,colour:slate,ridge:[[0,13.943,-.245]],thickness:.063}})
  f.cyl(0,14.014,-.245,.019,.055,.991,iron,8)
  ironLight(f,'under-turret',0,1.68,1.77,1.763)
  for(const g of [off.left,off.right]){
    for(const x of [-2.131,1.975]){
      for(const y of [1.923,5.218,8.265])ironLight(g,'court-'+x+'-'+y,x,y,1.608,1.843)
    }
  }
  for(const x of [-6.749,3.113,5.615]){
    for(const y of x<0?[8.287]:[1.943,5.228,8.287])ironLight(off.rear,'yard-'+x+'-'+y,x,y,1.328,1.693)
  }
  for(const k of sides)stack(f,k*9.731,12.671,-4.67,4,clay)
  off.belt.moulding({y:3.124,colour:ash,profile:[[0,-.126],[.091,-.126],[.144,.041],[0,.096]]})
  const wings=[
    ['diocesan',[[85.71,348.16],[80.968,358.45],[83.41,359.673],[88.25,349.38]],5.741],
    ['registry-wing',[[95.114,352.676],[90.109,365.109],[93.911,366.78],[99.631,354.846]],6.724],
    ['court-offices',[[104.155,367.884],[107.611,358.678],[102.426,356.188],[99.587,367.954]],6.373]
  ]
  for(const [id,outline,h] of wings){
    const wing=plot(id,outline,h,clay,{pitch:.636,gables:[1,3],record})
    for(const x of [-.321,-.062,.234,.369]){
      if(x===-.321)entry(wing.front,'door',x*wing.front.w)
      else ironLight(wing.front,'court-'+x,x*wing.front.w,1.742,1.126,1.487)
      sash(wing.front,'room-'+x,x*wing.front.w,h-1.377,1.089,1.443,3)
    }
    stack(wing.front,1.478,h+1.33,-1.81,2,clay)
  }
  boundary([[80.968,358.45],[79.077,362.667],[90.109,365.109]],1.94)
  boundary([[93.911,366.78],[99.587,367.954]],1.861)
  boundary([[104.155,367.884],[107.568,376.204]],1.896)
  parcel([[79.077,362.667],[85.71,348.16],[107.611,358.678],[104.155,367.884]],gravel)
}

export function bathCourt(){
  singer()
  trade()
  davenport()
  path([[111.8,350],[108,367],[111,379],[113.8,386]],2.893,gravel)
}
