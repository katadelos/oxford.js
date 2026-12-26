import {Color} from 'three'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {face,pi,sides,trim,oak} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {columnRow} from '../architecture/classical/completeOrder.js'
import {shellNiche} from '../architecture/baroque/pediment.js'
import {carving} from '../architecture/ornament/relief.js'
import {drapedStatue,posedStatue} from '../architecture/ornament/figureRelief.js'
import {armorialShield,headwear,crown} from '../architecture/ornament/heraldry.js'
import {wallOpening,openingContour} from '../architecture/masonry/deepOpening.js'
import {archPath} from '../architecture/profiles.js'
import {stagedTower} from '../architecture/roofs/tower.js'

// July 1904. OS 25-inch outline, room and opening stations from the
// RCHME plan (also POX0066128). Local southings increase towards the hall.
const wall=material('weatheredAshlar','#c6b693'),dress=material('ashlar',trim)
const cover=material('slate','#696864'),axis=1.14
function range(f,id,width,depth,eaves,rise,gableEnds=[]){
  f.w=width
  return streetRange({id:'wadham/'+id,depth,eaves,wall,roof:{rise,cover},gableEnds,period:1904,
    source:'RCHME Wadham College, plan POX0066128, Taunt POX0099657, POX0099698',
    inferred:'Heights, stone sections, service fenestration and statuary poses'},f)
}
function pointed(f,id,x,width=2.34,y=6.76,height=4.86,lights=3,bars=0,rise=width*.51,options={}){
  f.opening({id,x,width,y,height,lights,bars,rise,kind:'tracery',rows:10,trim:dress,...options})
  const g=carving(f,{colour:trim,range:190})
  const spring=y+height/2-rise
  g.tube(archPath(x,spring,width/2+.12,rise+.14,true).map(([u,v])=>[u,v,.057]),.081)
  for(const k of sides)g.block(x+k*(width/2+.12),spring,.005,.19,.18,.17,.024)
}

// Moulded stone returns to the oak instead of running a rectangular
// doorcase across the spring of the arch.
function archDoor(f,id,x,sill,width,height,rise,pointed=true,depth=.122){
  const head=sill+height,span=width+.45,top=head+.23
  const g=face(f,x,0),leaf=openingContour({width,sill,head,rise,pointed})
  const rebate=f.cut?f.aperture({x,base:sill,width:span,top,part:id}):-depth
  const courseContour=openingContour({width:span,sill,head:top,rise:rise+top-head,pointed})
  f.part(id,{kind:'entrance',x,y:sill+height/2,width,height,sill,rise,depth:rebate,
    leaf:'panelled',leafHeight:height,z:-depth,courseContour})
  const layers=[[0,.14],[.041,.104],[.048,.062],[.083,.033],[depth,0]].map(([depth,d])=>({
    depth,cut:openingContour({width:width+2*d,sill,head:head+d,rise:rise+d,pointed})
  }))
  wallOpening(g,{width:span,top,base:sill,depth,layers,front:new Color(trim)})
  const wood=carving(g,{colour:oak,range:500})
  wood.slab(leaf,-depth-.096,.096)
  for(const i of [-1,0,1])wood.block(i*width*.38,sill+(height-rise)/2,-depth-.01,.066,height-rise,.055)
  for(const y of [.13,.51,.92])wood.block(0,sill+(height-rise)*y,-depth,width,.083,.054)
  for(const k of sides)wood.oval(k*.085,sill+1.06,.067-depth,.048,.046,.06)
  return {span,top,intrados:leaf.slice(1,-1)}
}

// RCHME East Range photograph. Below the ruff the men's doublets
// break out into trunk hose. Only Dorothy has a skirt to the plinth.
function doublet({joint,loft,oval}){
  joint(0,.956)
  for(const k of sides){
    const x=k*.108
    loft([[0,.063,.12,.059,x],[.058,.067,.131,.062,x],[.084,.046,.062,0,x],
      [.238,.063,.067,-.012,x],[.462,.055,.057,.02,x],[.593,.059,.069,.02,x],
      [.62,.112,.132,.025,x],[.762,.127,.166,.006,x],[.939,.089,.112,0,x]],'white')
    oval('white',x,.605,.014,.084,.056,.099)
  }
  loft([[.846,.173,.12],[.921,.216,.154],[1,.155,.14],[1.044,.181,.139],
    [1.274,.203,.16],[1.329,.254,.144],[1.39,.217,.151],[1.44,.081,.082]],'white')
  for(let i=0;i<16;i++){
    const a=i*pi/8
    oval('white',.123*Math.cos(a),1.435,.123*Math.sin(a),.049,.042,.046)
  }
}
function niche(f,x,base,king=false){
  const radius=king?.61:.46,spring=base+(king?1.95:1.74),top=spring+radius+.062
  f.cut(x,(base+top)/2,2*radius+.06,top-base)
  shellNiche(f,{x,y:spring,z:0,radius,depth:.49,width:2*radius+.06,base,top,colour:'#b39e79',flutes:king?0:11})
  const bed=king?7.89:4.42
  f.box(x,(base+bed)/2,.01,radius*2+.12,base-bed,1.02,dress)
  f.part(king?'james-i':x<0?'nicholas':'dorothy',{kind:'statue',x,y:(base+top)/2,width:2*radius,height:top-base})
  // Hand positions inferred from silhouette.
  const figure=x>0?drapedStatue:posedStatue
  const statue=figure(f,{...(x>0?{}:{dress:doublet}),x,y:base,z:king?.071:-.072,height:king?2:1.73,
    lady:x>0,look:-x*.11,twist:x*.08,step:.055,bow:.09,colour:trim,
    hands:king?[[-.34,1.12,.25],[.093,.88,.28]]:[[-.066,.98,.25],[.048,1.04,.24]]})
  if(!king)return
  headwear(f,statue,g=>crown(g,{arches:true}),{size:.215,colour:trim})
  for(const [y,r,h] of [[top,.772,.132],[top+.103,.83,.076],[top+.19,.858,.1]])
    f.cyl(0,y,0,r,r,h,trim,8,0,0,pi/8)
  for(let i=-1;i<=1;i++){
    const a=i*pi/4,b=face(f,.711*Math.sin(a),.711*Math.cos(a),a)
    const g=carving(b,{colour:trim})
    for(const k of sides){
      g.tube([[0,top-.04,0],[k*.119,top-.067,0],[k*.13,top-.154,0],[k*.225,top-.14,0],[k*.293,top-.31,0]],.044)
      g.oval(k*.293,top-.316,0,.052,.097,.05)
    }
  }
}

function frontispiece(model,f){
  // HE CC49/00297 and /00300 catalogue, RCHME East Range, Oxford
  // Cabinet 11016970343. Four coupled orders, paired over panelled dies.
  // Projection and step heights estimated from plan and elevation.
  const stage=face(f,axis-2.1,1.01)
  const orders=[
    ['doric',.68,3.96,2.23,.164,.493],
    ['ionic',4.42,7.43,2.23,.151,.493],
    ['corinthian',7.89,10.99,2.23,.142,.461],
    ['composite',11.45,13.37,2.23,.124,.461]
  ]
  for(const [order,base,bearing,station,radius,pair] of orders){
    const width=2*station+1
    const p=model.elevation(order,stage,{width,base,top:bearing,skin:order!=='doric',wall})
    if(order==='doric'){
      // A coffered soffit, with a second order against the oak doors.
      const {span,top,intrados:rib}=archDoor(p,'hall-door',0,base,2.46,2.98,.74,true,.966)
      f.abut(p,{base,top:bearing})
      for(const k of sides)p.box(k*(width+span)/4,(bearing+base)/2,-.501,(width-span)/2,bearing-base,1.009,wall)
      p.box(0,(top+bearing)/2,-.502,span,bearing-top,1.011,wall)
      const g=carving(p,{colour:trim})
      g.slab([[-.21,3.996],[.21,3.996],[.117,3.594],[-.117,3.594]],-.045,.269,.018)
      for(const k of sides)g.oval(k*1.431,3.596,.024,.142,.142,.053)
      for(const d of [.14,.52,.91])g.tube(rib.map(([x,y])=>[x,y,-d]),.043)
      for(let i=0;i<rib.length;i+=2){
        const [x,y]=rib[i]
        g.tube([[x,y,-.14],[x,y,-.91]],.038)
      }
      stage.block(0,-.505,width,1.01)
      for(let i=0;i<4;i++)stage.box(0,.085*(i+1),.42-.31*i,6.11-i*.167,.17*(i+1),.32,dress)
      stage.box(0,.19,-.76,width,.98,.56,wall)
    }else{
      p.box(0,(base+bearing)/2,-.776,width,bearing-base,.472,wall)
      for(const k of sides)p.box(k*(width/2-.08),(base+bearing)/2,-.35,.16,bearing-base,.38,wall)
    }
    const foot=base+(order==='doric'?.832:order==='composite'?.361:.492)
    for(const k of sides){
      const x=k*station
      p.box(x,(foot+base)/2,.187,.927,foot-base,.616,dress)
      p.box(x,foot-.056,.21,.992,.112,.677,dress)
      p.box(x,(foot+base)/2,.505,.722,foot-base-.22,.051,wall)
      if(order==='doric')p.box(x,.184,-.257,1.043,.992,1.52,wall)
      if(order==='corinthian'||order==='composite'){
        p.box(k*1.178,(base+bearing)/2,.044,.216,bearing-base,.141,dress)
        p.box(k*1.178,bearing-.103,.102,.357,.206,.218,dress)
      }
    }
    columnRow(p,sides.map(k=>({x:k*station,z:.17})),{order,base:foot,bearing,radius,pair,trim})
    for(const [h,w,d,offset] of [[.109,.098,1.51,.0545],[.217,0,1.44,.2175],[.134,.232,1.63,.393]])
      p.box(0,bearing+offset,d/2-1.011,width+w,h,d,dress)
    if(order==='ionic'){
      for(const k of sides)niche(p,1.147*k,4.77)
      p.box(0,5.66,.034,1.19,1.56,.123,dress)
      p.box(0,5.66,.104,1.031,1.39,.031,'#927c5c')
      for(const k of sides){
        p.box(.285*k,6.757,.021,.5,.548,.141,dress)
        p.cyl(.285*k,7.03,.021,.25,.25,.141,trim,18,0,pi/2)
      }
    }
    if(order==='corinthian')niche(p,0,8.12,true)
    if(order==='composite'){
      armorialShield(p,{x:0,y:12.31,z:-.021,size:1.16,colour:trim,
        division:'quarterly',field:['#b29c77',trim,trim,'#b29c77']})
      p.box(0,11.612,.112,1.53,.183,.42,dress)
      crown(carving(p,{y:12.96,z:.135,size:.415,colour:trim}),{arches:true})
    }
  }
  const g=carving(stage,{colour:trim,range:400})
  const hood=archPath(0,13.83,1.93,.544,false)
  g.slab(hood,-1.01,1.294)
  g.tube(hood.map(([x,y])=>[x,y,.31]),.106)
  for(let i=1;i<14;i++){
    const [x,y]=hood[2*i]
    g.oval(x,y+.145,.277,.057,.101,.068)
    g.oval(x,y+.252,.276,.047,.066,.051)
  }
  for(const k of sides){
    const y=13.83
    stage.cyl(k*2.23,y+.144,.16,.107,.174,.288,trim,8)
    stage.ball(k*2.23,y+.382,.16,.14,.18,.14,trim)
  }
}

function lantern(f,x){
  // Two transomed lights on each of eight faces. The louvres share
  // a lead ogee, with the seam passing over the corner posts.
  function lights(g,{width,y,top}){
    const height=top-y
    for(const k of sides)g.box(k*width/4,y+height/2,-.06,width/2,height,.039,'#434441')
    for(const u of [0,-width/2])g.box(u,y+height/2,0,u?.124:.057,height,.114,trim)
    for(const v of [y+.085,y+.61*height,top-.085])g.box(0,v,0,width,.084,.115,trim)
  }
  stagedTower(f,{x,z:-5,curb:{bottom:13.21},
    stages:[{y:15.48,top:16.98,radius:1.066,panel:lights}],
    crown:{section:[[17.19,1.24],[17.32,1.194],[17.52,.968],[17.69,.615],[17.82,.38],
      [18.02,.212],[18.32,.128],[18.52,.06]]}})
}
function formalDoor(f,id,x){
  archDoor(f,id,x,.1,1.5,2.59,.75,false)
  for(const k of sides){
    f.box(x+k*.876,1.21,.098,.159,2.2,.26,dress)
    f.box(x+k*.883,1.94,.12,.277,.144,.33,dress)
    f.beam(x+k*1.07,2.916,.16,x+k*.27,3.33,.16,.147,trim)
  }
  f.box(x,2.926,.106,2.13,.156,.34,dress)
  f.cyl(x,3.268,.111,.098,.19,.478,trim,8)
  f.ball(x,3.562,.11,.126,.152,.126,trim)
}
function pinnacles(f,eaves){
  for(const k of sides){
    f.box(k*4.68,eaves+.28,0,.59,1.2,.62,dress)
    f.cyl(k*4.68,eaves+1.44,0,.05,.419,1.27,trim,4,0,0,pi/4)
    f.ball(k*4.68,eaves+2.14,0,.117,.16,.117,trim)
  }
}
export function wadhamEast(s){
  choir(s)
  cloister(s)
  library(s)
  const main=face(s,20,2.1,-pi/2)
  const {model,front,rear,ends}=range(main,'hall',57,10,10.44,4.63,sides)
  frontispiece(model,front)
  // Four openings on either side. The organ bay pair is recorded
  // as blocked. The matching southern
  // doorway is a sham, including the leaf (RCHME, East Range).
  for(const k of sides){
    for(const [i,d] of [4.52,8.52,12.52,16.52].entries()){
      const x=axis-2.1+k*d
      pointed(front,(k>0?'hall-':'ante-')+i,x,2.34,6.95,4.602,3,0,1.22,{blind:k<0&&i>=2})
    }
    formalDoor(front,k<0?'ante-chapel':'sham-door',axis-2.1+k*14.52)
    const pipe=axis-2.1+k*6.52
    front.cyl(pipe,5.11,.238,.069,.069,9.94,'#545556',9)
    front.box(pipe,9.863,.209,.347,.336,.349,'#646467')
    for(const y of [1.19,3.36,5.98,7.962])front.box(pipe,y,.137,.23,.095,.367,'#545556')
    lantern(main,axis-2.1+k*15.23)
  }
  archDoor(front,'garden-passage',-24.1,.1,1.27,2.18,.39)
  const centre=axis-2.1
  front.course({y:.947,height:.169,depth:.412,material:dress,from:centre-17.58,to:centre+19.46})
  front.course({y:9.897,height:.169,depth:.412,material:dress})
  front.box(axis-2.1,10.641,-.18,37.1,.402,.492,wall)
  for(let i=-15;i<=15;i++){
    front.box(axis-2.1+i*1.204,11.124,-.18,.653,.564,.492,wall)
    front.box(axis-2.1+i*1.204,11.423,-.18,.714,.089,.561,dress)
  }
  for(const k of sides){
    pointed(ends[-1],'garden-'+k,k*1.96,2.68,6.25,5.76)
    for(const [i,z] of (k===-1?[-23.9,-20.49,-7.1,-3.29]:[6.34,10.21,14.02]).entries())
      pointed(rear,(k<0?'chapel-':'hall-')+i,2.1-z,2.28,6.87,4.76)
  }
  pointed(ends[1],'high-table',0,5.56,6.39,6.17,6,1,1.72)
  pinnacles(ends[1],10.44)
  rear.opening({id:'senior-common-room',kind:'fan',x:.83,y:6.96,width:2.53,height:4.68,lights:4,rows:6})
  for(const k of sides)rear.opening({id:'sash-'+k,kind:'sash',x:.83+k*2.115,y:6.33,width:1.01,height:3.38,lights:2,rows:3})
  rear.bay({id:'high-table-bay',x:2.1-27.87,width:4.19,frontWidth:2.89,projection:1.21,
    base:3.34,y:6.45,height:5.29,top:9.59,courses:[3.56,9.59],brackets:true,
    joinery:'square',lights:4,returnLights:1,bars:2,trim:dress,surround:wall})
}

// Taunt POX0099698 (1880) and POX0099657 (1901). The upper set-off
// aligns with the spring. Only the choir windows take a transom.
function buttress(f,x,height){
  const scale=height/10.44
  let low=-.91
  for(const [level,depth] of [[2.41,1.18],[7.47,.87],[10.44,.54]]){
    const top=level*scale
    f.box(x,(top+low)/2,depth/2,.634,top-low,depth,wall)
    f.box(x,top-.101,depth/2,.761,.187,depth+.087,dress)
    f.box(x,top+.084,depth/2,.769,.189,depth+.076,dress,0,0,.21)
    low=top
  }
  f.block(x,.59,.635,1.18)
}
function choir(s){
  const {front,rear,ends}=range(face(s,40.5,-9.25),'chapel',21,10,10.44,4.63,[1])
  for(const f of [front,rear]){
    for(let i=-2;i<=2;i++){
      const aboveWalk=f===front&&i===-2
      pointed(f,'choir-'+(i+3),i*4.1,2.738,aboveWalk?6.91:6.29,aboveWalk?4.84:6.08,3,1,1.68,{pattern:'panel'})
    }
    for(let i=0;i<=5;i++){
      if(i<=1&&f===front)continue // west responds swallowed by the cloister
      buttress(f,(i-2.5)*4.046,10.44)
    }
    f.box(0,10.77,-.169,21,.66,.388,wall)
    f.box(0,11.116,-.169,21,.113,.51,dress)
    for(const y of [.76,2.99])f.course({y,height:.154,depth:.388,material:dress})
  }
  pointed(ends[1],'van-linge',0,5.66,6.36,7.91,5,1,2.93,{pattern:'panel'})
  pinnacles(ends[1],10.44)
}

function cloister(s){
  const {front}=range(face(s,34.52,3.375,pi/2),'cloister',25.25,4.52,3.67,.514)
  for(const k of sides){
    for(const [i,x] of [3.41,6.78,10.16].entries())
      stoneLight(front,'cloister-'+k+'-'+i,k*x,1.932,2.086,1.776,3,0,{trim:dress})
    archDoor(front,'paired-'+k,k*.708,.09,.954,2.17,.335)
  }
  const hood=carving(front,{colour:trim})
  hood.tube(archPath(0,2.136,1.47,.72,true).map(([x,y])=>[x,y,.076]),.078)
  for(const k of sides){
    for(let i=0;i<4;i++)hood.oval(k*1.276+.082*Math.cos(i*pi/2),2.708+.082*Math.sin(i*pi/2),.044,.083,.083,.075)
  }
  front.box(0,2.942,.048,3.112,.128,.25,dress)
  front.box(0,3.981,-.135,25.25,.622,.314,wall)
  front.box(0,4.312,-.135,25.25,.121,.432,dress)
}

function library(s){
  // The kitchen is below the library. The two south chimney breasts
  // pass through the low annexe. Its windows are conjectural.
  const {front,rear,ends}=range(face(s,40.5,25.46),'library',21,9.46,9.51,4.245,[1])
  for(const [i,x] of [-9.14,-6.87,-2.69,-.12,2.44,7.17,9.19].entries())
    stoneLight(front,'library-'+i,x,7.266,1.363,2.408,2,0,{trim:dress})
  archDoor(front,'kitchen',-7.62,.16,1.403,2.46,.361)
  for(const [i,x] of [-8.295,-4.46,-.46,3.49].entries()){
    stoneLight(rear,'kitchen-'+i,x,2.93,2.299,2.278,3,0)
    for(const k of sides)stoneLight(rear,'books-'+i+'-'+k,x+k*.846,7.266,1.219,2.408,2,0)
  }
  for(const x of [-10.14,-6.45,-2.46,1.53,5.41])buttress(rear,x,9.51)
  pointed(ends[1],'library-east',0,3.42,7.18,4.268,3,0,1.68)
  for(const k of sides)stoneLight(ends[1],'larder-'+k,k*2.31,2.465,1.51,1.97,2,0)
  const annex=range(face(s,43.05,27.97),'annexe',15.9,2.51,3.549,.804,[1])
  for(const x of [-6.36,-1.43,1.18,6.51])stoneLight(annex.front,'service-'+x,x,1.992,1.317,1.495,2,0)
  archDoor(annex.front,'yard',3.557,.156,1.18,2.144,.27)
  for(const x of [-4.699,5.062]){
    const stack=face(front,x,.485)
    stack.box(0,7.392,0,1.872,7.734,1.182,wall)
    stack.box(0,11.24,0,2.06,.244,1.334,dress)
    for(const k of sides)stack.box(k*.422,12.56,0,.765,2.441,.741,wall)
    for(const y of [13.476,13.853])stack.box(0,y,0,1.88,.235,.962,dress)
    stack.flue(0,13.97,0)
  }
}
