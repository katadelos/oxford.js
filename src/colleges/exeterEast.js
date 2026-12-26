import {hoodMould} from '../architecture/hood.js'
import {flues} from './exeterTurl.js'
import {Color} from 'three'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {groundSection} from '../architecture/circulation/groundSection.js'
import {path,lawn,parcel} from '../landscape/cover.js'
import {portals} from '../architecture/portal.js'
import {crossGable} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {streetRange} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,stack,gradedSill,groundLevel} from '../architecture/range.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {roundel} from '../architecture/gothic/tracery.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {placed,retain} from '../core/placement.js'
import {schoolsPoint,schoolsAngle} from '../survey/radcliffeSurvey.js'

const stone='#c3ac89',trim='#decaab',edge='#ac926f',slate='#595858',lead='#514e4c'
const wall=material('ashlar',stone)
const librarySource='OS 25-inch city plate. F J Hall, POX0119116 and POX0119117, 1890–1900. Taunt POX0087386, north gable.'
const libraryGuess='Rear lighting, stair wing, finials, stone colour and sections inferred. Original west door before the modern change of entrance.'
const range=(id,depth,eaves,rise,source,inferred)=>({id,period:1913,depth,eaves,wall,roof:{rise,cover:slate},source,inferred})

// Four small quatrefoils share one circular opening. The wedges left between
// their outer rings and the enclosing circle are glass too (POX0119116).
function wheel(f,order,x,i){
  const y=10.65
  f.part('wheel-'+i,{kind:'tracery',x,y,width:2.23,height:2.23})
  order.repeat(f,x,y,.114,['wheel'],g=>{
    const trace=stoneTrace(mouldings(g,1250)),glass=stoneTrace(glassFaces(g,1251))
    const panel=[[-1.94,-1.23],[-1.94,-.05],[0,2.91],[1.94,-.05],[1.94,-1.23]]
    const ring=roundel(0,0,1.098),ash=new Color(stone),light=new Color(trim)
    const cuts=[roundel(0,0,.135,4,pi/4)]
    for(let j=0;j<4;j++){
      const a=j*pi/2,c=Math.cos(a),t=Math.sin(a)
      cuts.push(roundel(.603*c,.603*t,.393,4,a+pi/4))
      cuts.push([[.37,.37],[.5,.45],[.64,.47],[.82,.415],[.916,.378],
        [.823,.568],[.705,.705],[.568,.823],[.378,.916],[.415,.82],[.47,.64],[.45,.5]]
        .map(([u,v])=>[u*c-v*t,v*c+u*t]))
    }
    trace.plane(ash,0,panel,[ring])
    trace.bevel(ash,panel,0,panel,-.25)
    trace.plane(ash,-.25,panel,[ring])
    const back=insetContour(ring,.068)
    trace.bevel(light,ring,0,back,-.125)
    trace.plane(light,-.125,back,cuts)
    for(const cut of cuts){
      const throat=insetContour(cut,.023)
      trace.bevel(ash,cut,-.125,throat,-.19)
      trace.bevel(ash,throat,-.19,throat,-.25)
      glass.plane(new Color('#39454b'),-.25,throat)
    }
  })
  for(const k of sides)f.beam(x+k*2.01,y-.083,0,x,y+3.01,0,.179,trim)
}

function course(f,y,height=.15,depth=.23,material=trim){
  f.course({y,height,depth,z:.037,material})
}

function casement(f,id,x,y,lights,h=1.82){
  f.opening({id,x,y,width:.56*lights+.17,height:h,lights,kind:'square',rows:Math.round(h/.29),bars:0,trim:wall})
}

// Four trios of blind fields flank the four glazed lights in a continuous
// fifteen-arch order. Only the narrow shafts project in front of the labels.
function arcade(order,f){
  for(let i=0;i<15;i++){
    const x=(i-7)*1.22,blind=i%4!==1
    order.window(f,{id:'arcade-'+i,x,sill:4.79,width:1.19,height:3.93,rise:.78,
      jamb:.087,glass:'#374248',pitch:blind?0:.199,design:{blind,rise:.653,cusps:3}})
  }
  const shafts=retain(f,'arcade-shafts')
  for(let i=0;i<16;i++){
    const x=(i-7.5)*1.22
    shafts.cyl(x,6.33,.035,.063,.063,3.12,edge,8)
    for(const [y,r,h] of [[4.84,.109,.18],[7.86,.129,.14],[7.96,.156,.076]])
      shafts.cyl(x,y,.04,r,r*.8,h,trim,8)
  }
}

function library(s){
  const b=placed(s.level(...schoolsPoint(-55,-12)),...schoolsPoint(0,0),schoolsAngle,0)
  const a=face(b,-54.85,-11.93),order=gothicOrder(a,{style:'decorated',stone,trim,edge})
  a.w=21.3
  const axes=[-7.32,-2.44,2.44,7.32]
  const spec=range('exeter/library',7.4,9.49,4.17,librarySource,libraryGuess)
  const {front:f,rear,ends}=streetRange({...spec,gableEnds:[-1,1]},a,(frame,{width,depth,eaves,rise})=>{
    const wings=[{width,depth,y:eaves,z:-depth/2,rise}]
    for(const x of axes)wings.push({x,z:-1.841,y:eaves+1.05,width:3.78,depth:3.88,yaw:pi/2,rise:3.02})
    roofPlanes(frame,{wings,colour:slate,thickness:.09})
  })
  arcade(order,f)
  const crest=retain(f,'crest')
  for(const [i,x] of axes.entries()){
    wheel(f,order,x,i)
    for(const k of sides){
      // The cheek dies into the main pitch, just behind the wheel.
      const cheek=face(f,x+k*1.941,0,k*pi/2)
      stoneTrace(mouldings(cheek,1200)).plane(new Color(stone),0,[[0,9.44],[0,10.56],[k*1.012,10.56]])
    }
    crest.cyl(x,13.79,.022,.055,.098,.37,trim,8)
    crest.ball(x,13.947,.022,.085,.104,.085,trim)
    if(!i){
      f.door({id:'west-door',x,width:1.247,height:2.27,kind:'boarded',paired:true,sill:gradedSill(f,x,1.25)})
      order.label(f,{x,width:1.922,spring:2.44,rise:1.36,drop:2.31})
      order.label(f,{x,width:1.625,spring:2.44,rise:1.15,drop:2.31})
    }else order.window(f,{id:'lower-'+i,x,sill:1.418,width:1.477,height:2.61,rise:.5,
      design:{lights:Array(2).fill({tiers:[{head:1.08},{rise:.45,cusps:3}]})}})
    if(i>0)f.box(x,1.33,.015,1.68,.149,.29,trim)
    if(i<3)for(const y of [1.87,6.41])casement(rear,'rear-'+i+'-'+y,-x,y,3,2.23)
  }
  order.buttresses(f,{axes:[-10.2,-4.88,0,4.88,10.2],base:-.65,stages:[
    {width:1.012,depth:.811,top:.51},{width:.928,depth:.717,top:1.93},
    {width:.836,depth:.516,top:3.3},{width:.726,depth:.331,top:4.61,weather:.56}]})
  const end=ends[-1]
  order.window(end,{id:'west',sill:4.74,width:3.56,height:6.04,rise:2.07,
    design:{lights:Array(3).fill({rise:.9,cusps:3})}})
  for(const x of [-1.82,1.82])casement(end,'study-'+x,x,2.435,2,2.19)
  for(const g of [f,end,rear,ends[1]])for(const y of [.397,4.596,9.184])
    g.moulding({y,mitres:[1,1],colour:trim,profile:[[0,-.08],[.118,-.08],[.166,-.028],[.166,.025],[0,.08]]})
  for(const x of [-6.58,6.58,9.38])f.cyl(x,2.314,.169,.058,.058,4.67,lead,9)
  // OS north return, close to but independent of Selden End.
  const returnFrame=face(b,-48.76,-29.41,-pi/2)
  returnFrame.w=20.16
  const wing=streetRange({...range('exeter/library-return',5.53,8.86,3.02,librarySource,libraryGuess),gableEnds:[-1]},returnFrame)
  order.window(wing.ends[-1],{id:'north',sill:4.42,width:2.95,height:5.685,rise:1.69,
    design:{lights:Array(3).fill({rise:.72,cusps:3})}})
  for(const f of [wing.front,wing.rear]){
    for(let i=-2;i<=2;i++){
      const x=i*3.75
      if(f===wing.front&&i===2)f.door({id:'stair',x,width:1.31,height:2.48,sill:gradedSill(f,x,1.31)})
      else casement(f,'lower-'+i,x,2,2)
      order.window(f,{id:'upper-'+i,x,sill:4.749,width:1.86,height:3.47,rise:.961,
        design:{lights:[{rise:.63,cusps:3},{rise:.63,cusps:3}]}})
    }
    course(f,4.42)
  }
  const lobby=face(b,-50.315,-19.33)
  lobby.w=3.11
  const vestibule=streetRange(range('exeter/library-stair',3.07,6.15,1.173,librarySource,libraryGuess),lobby)
  casement(vestibule.rear,'landing',0,3.936,2)
  order.finish()
}

const hallSource='OS city. Taunt POX0087385, 1870. NHLE 1369639, restoration 1905. Exeter Register 2024 p.68, clock 1820, glazing 1906–14. Geograph 2070998, Commons Exeter College Quad Oxford-6104451171.'
const hallGuess='Unresolved heraldry, clock face details, kitchen stack positions, Brasenose Lane undercroft and date of removal of north chimney. Retain the lane stack alone.'

function clockPorch(f,order,x){
  const width=4.77,depth=2.17,h=7.68,top=1.338
  const p=face(f,x,depth)
  f.part('clock',{x,width,kind:'porch',height:h,y:h/2,projection:depth})
  f.box(x,h/2-.34,depth/2-.08,width,h+.68,depth-.16,wall)
  f.block(x,depth/2,width,depth,false)
  const g=f.elevation('porch',p,{width,base:-.9,top:h,skin:true})
  const opening=portals({stone,trim})
  opening(g,{id:'hall-door',cut:true,width:2.12,height:5.13,spring:4.28})
  const stair=groundSection({x:0,z:0,run:1.902,count:7,halfWidth:t=>1.751+.728*t})
  const foot=gradedSill(g,0,4.84,0,1.9)
  stair.masonry(g,top,foot,{wall,stone:edge,base:Math.min(foot-.26,-.38)})
  g.obstacle(0,.951,4.91,1.902)
  for(const k of sides){
    const u=2.19*k
    g.box(u,3.605,.096,.443,8.14,.563,wall)
    for(const y of [.39,1.41,5.477,7.692])g.box(u,y,.126,.601,.189,.696,trim)
    order.pinnacle(g,{x:u,y:7.774,z:.127,width:.423,height:1.259,shaft:.623,crockets:3})
    for(let i=0;i<2;i++){
      const a=k*(1.273+.401*i)
      g.opening({id:'panel-'+k+'-'+i,x:a,y:6.59,width:.34,height:1.342,kind:'pointed',rise:.262,lights:1,bars:0})
    }
  }
  for(const y of [5.554,7.553])g.box(0,y,-depth/2+.026,width+.14,.239,depth+.341,trim)
  g.box(0,h,-depth/2,width,.108,depth,lead)
  const dial=retain(g,'hall-clock'),y=6.548,gold='#e6b458'
  for(const [r,z,c] of [[.946,.128,edge],[.89,.199,trim],[.814,.267,'#20212a']])
    dial.cyl(0,y,z,r,r,.134,c,48,0,pi/2)
  for(let j=0;j<12;j++){
    const a=j*pi/6,c=Math.cos(a),s=Math.sin(a)
    dial.beam(.584*s,y+.584*c,.344,.751*s,y+.751*c,.344,.056,gold)
    for(const q of [.584,.75])dial.beam(q*s-.052*c,y+q*c+.052*s,.345,q*s+.052*c,y+q*c-.052*s,.345,.027,gold)
  }
  dial.beam(-.49,y+.383,.368,.096,y-.075,.368,.052,gold)
  dial.beam(.362,y+.241,.388,-.073,y-.047,.388,.074,gold)
  dial.ball(0,y,.402,.091,.091,.049,gold)
}

function hall(b){
  const w=33.96,m=46.95-w/2,a=face(b,m,17,pi)
  a.w=w
  const spec=range('exeter/hall',10,11.29,4.566,hallSource,hallGuess)
  const {model,front:f,rear,ends}=streetRange({...spec,gableEnds:[-1,1]},a)
  const order=gothicOrder(a,{stone,trim,edge})
  // Four broad three-light windows between the oriel and the screens.
  // The upper transom carries a row of paired, narrow foiled lights.
  const light={tiers:[{head:2.467},{head:4.363,arch:.52,cusps:3,rise:.485},
    {lights:[{rise:.258,cusps:3},{rise:.258,cusps:3}],mullion:.074}]}
  function hallLight(g,id,x){
    order.window(g,{id,x,sill:3.596,width:3.116,height:6.729,rise:.815,pitch:.245,
      design:{lights:[light,light,light],mullion:.153}})
    order.label(retain(g,'hall-labels'),{x,width:3.299,spring:9.51,rise:.924,drop:.32})
    g.box(x,3.514,.074,3.315,.178,.384,trim)
  }
  const centres=[33.194,29.201,25.208,21.215]
  for(const [i,u] of centres.entries()){
    hallLight(f,'light-'+i,m-u)
    if(i!==1)hallLight(rear,'lane-'+i,u-m)
    if(i<3)casement(f,'cellar-'+i,m-u,1.089,2,.898)
    else f.door({id:'undercroft',x:m-u,width:1.154,height:2.014,sill:gradedSill(f,m-u,1.154),kind:'boarded'})
  }
  const bay=facetedBay(model,face(f,m-37.01,0),{id:'oriel',base:-.61,top:11.29,wall,
    plan:[[-1.854,0],[-1.35,1.007],[1.35,1.007],[1.854,0]]})
  for(const [i,g] of bay.leaves.entries()){
    g.opening({id:'banquet',x:0,y:6.293,width:g.w-.256,height:6.786,
      kind:'square',lights:i===1?3:1,bars:2,rows:16})
    order.battlement(g,{from:[-g.w/2,11.29],to:[g.w/2,11.29],count:i===1?2:1})
  }
  f.obstacle(m-37.01,.499,3.277,1.018)
  for(const y of [.537,2.49,10.928])bay.weather({y,rise:.086,out:.139,thickness:.18,colour:trim})
  const axes=centres.map(u=>m-u-1.997)
  order.buttresses(f,{axes,base:-.64,stages:[
    {width:.741,depth:.738,top:.65},{width:.666,depth:.623,top:2.495},
    {width:.598,depth:.488,top:6.37},{width:.516,depth:.345,top:10.93}]})
  for(const g of [f,rear]){
    for(const y of [.524,2.45,10.961])course(g,y,.181,.319)
    order.battlement(g,{from:[-w/2,11.29],to:[w/2,11.29],count:24})
  }
  const x=m-17.22
  order.window(f,{id:'screens',x,sill:7.766,width:3.086,height:2.55,rise:.815,
    design:{lights:Array(6).fill({rise:.287,cusps:3}),mullion:.085}})
  clockPorch(f,order,x)
  for(const u of [16.844,37.01])hallLight(rear,'lane-'+u,u-m)
  for(const u of [16.844,21.215,25.208,29.201,33.194,37.01,42.552])casement(rear,'cellar-'+u,u-m,1.11,2,.865)
  const end=ends[-1]
  order.window(end,{id:'east',x:0,sill:3.62,width:4.694,height:7.83,rise:1.968,
    design:{lights:Array(5).fill(light)}})
  for(const k of sides)end.beam(5.022*k,11.31,.068,0,16.071,.068,.268,trim)
  const pipes=retain(f,'hall-pipes')
  for(const u of [19.218,27.204]){
    const x=m-u
    f.cyl(x,5.51,.686,.078,.078,11.22,lead,9)
    f.box(x,10.934,.42,.324,.437,.671,lead)
    for(const y of [2.265,5.522,8.934])pipes.box(x,y,.498,.142,.09,.542,lead)
  }
  rear.box(29.201-m,7.095,-.202,1.93,15.23,.96,wall)
  stack(rear,29.201-m,14.415,-.202,3,wall)
  order.finish()
  const kitchen=face(b,(4.06+12.99)/2,17,pi)
  kitchen.w=8.93
  const rooms=streetRange(range('exeter/kitchen',10,11.29,2.47,hallSource,hallGuess),kitchen)
  for(const g of [rooms.front,rooms.rear]){
    for(const [i,u] of [-3.151,0,3.151].entries()){
      for(const [j,y] of [2.081,5.668,9.234].entries()){
        if(!j&&i===2)g.door({id:'kitchen',x:u,width:1.26,height:2.515,sill:gradedSill(g,u,1.26)})
        else casement(g,'service-'+i+'-'+j,u,y,i===1?2:3)
      }
    }
    for(const y of [.613,3.994,7.552,10.92])course(g,y)
    g.box(0,11.486,-.094,g.w,.478,.373,wall)
    g.box(0,11.74,-.094,g.w,.158,.492,trim)
  }
  stack(kitchen,0,13.679,-5,4,wall)
}

const eastSource='OS city plate. NHLE 1046720. Taunt POX0087385 (1870), east and south junction. Surviving return bays checked against Geograph 2071021 and 2070998.'
const eastGuess='Spacing between overlapping views, garden face, chamber doors, dormers and colours inferred. The two shields are left unpainted.'

function stairDoor(f,id,x){
  const sill=gradedSill(f,x,1.34)
  f.door({id,x,width:1.34,sill,height:2.29,kind:'boarded'})
  f.box(x,sill+2.53,.032,1.935,.217,.353,edge)
  f.box(x,sill+2.691,.048,2.067,.124,.409,trim)
  f.box(x,sill-.091,.157,1.763,.182,.379,edge)
}

function dormers(f,stations){
  // Shallow pediments and paired casements sit just behind the parapet.
  for(const [i,x] of stations.entries()){
    const g=crossGable(f,'garret-'+i,{x,width:1.379,eaves:12.246,rise:.39,depth:2.063,
      wall,cover:slate,z:-.713,base:11.471})
    g.opening({id:'pair',kind:'casement',x:0,y:11.919,width:1.124,height:.526,lights:2,rows:2,bars:0})
    for(const k of sides)g.box(k*.633,11.853,-.536,.107,.798,1.081,lead)
  }
}

function eastRange(b){
  const a=face(b,39.05,-.5,-pi/2)
  a.w=35
  const {front:f,rear}=streetRange(range('exeter/armagh',7.9,11.002,2.96,eastSource,eastGuess),a)
  // Triples alternate with narrower pairs. The southern stair door
  // stands right up against the Hall (Geograph 2070998).
  const axes=[-15.98,-12.76,-9.41,-6.22,-2.699,.637,4.181,7.56,11.162,14.816]
  const attic=[-16.33,-14.28,-12.23,-10.18,-8.13,-6.08,-4.03,-1.98,.07,2.12,4.17,6.22,8.27,10.32,12.37,14.42,16.47]
  for(const g of [f,rear]){
    for(const [i,z] of axes.entries()){
      const x=(g===f?1:-1)*(z+.5)
      for(const [j,y] of [2.002,5.681,9.344].entries()){
        if(!j&&(g===f?[1,5,9]:[1,7]).includes(i))stairDoor(g,'stair-'+i,x)
        else casement(g,'room-'+i+'-'+j,x,y,i%2?2:3,j===2?1.689:1.838)
      }
      if(i===0||i===8){
        g.box(x,7.492,.073,.912,.787,.25,trim)
        g.box(x,7.52,.177,.73,.619,.154,edge)
        g.cyl(x,7.496,.28,.276,.278,.113,stone,6,0,pi/2)
      }
    }
    course(g,.467,.243,.316,edge)
    course(g,10.263,.174,.267,trim)
    g.box(0,11.134,-.114,35,.396,.318,wall)
    g.box(0,11.39,-.114,35,.125,.417,trim)
    for(const x of [-10.514,-4.013,6.394,13.502]){
      g.cyl(x,5.303,.142,.065,.065,10.978,lead,9)
      g.box(x,10.784,.186,.316,.363,.352,lead)
    }
    dormers(g,attic)
  }
  for(const x of [-10.48,.027,10.474])flues(retain(f,'east-flues'),x)
}

function palmer(b){
  const a=face(b,39.05,-20.57,-pi/2),h=11.52
  a.w=5.14
  const spec={id:'exeter/garden-gate',width:a.w,period:1913,depth:7.9,eaves:h,wall,source:eastSource,inferred:eastGuess}
  const model=building(a,spec)
  const faces=jointedPassage(model,a,{wall,depth:7.9,eaves:h,width:2.786,spring:2.433,rise:.792,
    id:'garden-passage',rear:'garden',ring:{key:false,count:13,band:.282}})
  const order=gothicOrder(a,{stone,trim,edge})
  for(const g of faces){
    for(const [i,y] of [5.633,9.19].entries())casement(g,'room-'+i,0,y,2)
    for(const y of [4.029,7.676,11.213])course(g,y,.164,.298)
  }
  a.box(0,h,-3.95,a.w,.137,7.94,lead)
  // The rougher medieval masonry is on the north jamb of the low arch,
  // where the stair is held by two buttresses (Geograph 2071021).
  const tower=face(b,39,-26.4375,-pi/2)
  tower.w=6.595
  const old=material('rubble','#b09b7c')
  const oldTower=building(tower,{id:'exeter/palmers-tower',period:1913,depth:8,eaves:12.536,source:eastSource,inferred:eastGuess,width:tower.w,wall:old})
  tower.box(0,5.563,-4,tower.w,13.946,7.68,old)
  tower.block(0,-4,tower.w,8)
  for(const [i,g] of [tower,face(tower,0,-8,pi)].entries()){
    const t=oldTower.elevation(i?'garden':'front',g,{base:-1.41,skin:true})
    if(i)stairDoor(t,'door',-.74)
    else stairDoor(t,'door',.963)
    casement(t,'stair',i?-.71:.71,5.537,2,1.563)
    casement(t,'upper',i?-.51:.51,10.228,1,1.603)
    course(t,12.31,.235,.382)
    order.battlement(t,{from:[-t.w/2,12.536],to:[t.w/2,12.536],count:6})
    order.buttresses(t,{axes:[-2.695,2.695],base:-.69,stages:[
      {width:.997,depth:.864,top:.73},{width:.889,depth:.731,top:5.51,weather:1.022},
      {width:.594,depth:.322,top:10.51,weather:1.412}]})
  }
  for(const k of sides)order.battlement(face(tower,k*tower.w/2,-4,k*pi/2),{from:[-4,12.536],to:[4,12.536],count:7})
  tower.box(0,12.555,-4,tower.w,.113,8,lead)
  const north=face(b,39,-33.03,-pi/2)
  north.w=6.59
  const lodging=streetRange({...range('exeter/north-return',8,11.74,3.889,eastSource,eastGuess),gableEnds:[-1]},north)
  // North gable from Blackhall. The Rector's return covers the eastern
  // 2.18 m. The uncovered pairs and single garret opening are inferred.
  const front=lodging.front,end=lodging.ends[-1]
  for(const y of [2.199,5.705,9.569]){
    for(const x of [-1.44,1.44])casement(front,'room-'+x+'-'+y,x,y,2)
    for(const x of [-.386,2.566]){
      casement(end,'return-'+x+'-'+y,x,y,2)
      hoodMould(end,{x,spring:y+1.052,radius:.79,drop:.311,colour:trim})
    }
  }
  casement(end,'loft',.39,12.72,2,1.487)
  hoodMould(end,{x:.39,spring:13.639,radius:.79,drop:.282,colour:trim})
  for(const k of sides)end.beam(k*4.049,11.78,.048,0,15.721,.048,.194,trim)
  for(const y of [4.144,7.703]){
    const band={y,colour:trim,profile:[[0,-.08],[.121,-.08],[.17,-.02],[.17,.029],[0,.08]]}
    front.moulding({...band,mitres:[1,0]})
    end.moulding({...band,from:-1.82,mitres:[0,1]})
  }
  order.finish()
}

// Inner verges of the two OS walks. Short transverse sections keep
// the slightly raised turf on grade without covering the gravel circuit.
function gardenLawn(s){
  const g=placed(s.level(515,130),515,130,0,0)
  const draw=mouldings(g,380),green=new Color('#798b48'),edge=new Color('#62663a')
  const sections=[
    [[490.1,130.63],[493.02,141.09]],[[497.7,126.21],[499,140.85]],
    [[505.25,122.65],[506,140.44]],[[512.9,120.58],[513,139.87]],
    [[518.72,119.12],[519,139.05]],[[525.19,116.55],[525,138.32]],
    [[530.01,115.11],[530,136.74]],[[535.54,114.24],[535,133.84]],
    [[538.51,114.72],[538.65,131.21]],[[540.66,116.12],[543,130.32]],
    [[544.04,120.34],[548.08,129.63]]]
  const rows=sections.map(([a,b])=>Array.from({length:9},(_,i)=>{
    const x=a[0]+(b[0]-a[0])*i/8-515,z=a[1]+(b[1]-a[1])*i/8-130
    return [x,groundLevel(g,x,z)+.062,z]
  }))
  const toe=([x,y,z])=>[x,y-.14,z]
  const lip=(a,b)=>draw(edge,a,b,toe(b),toe(a))
  for(const [j,row] of rows.entries()){
    if(j===0||j===rows.length-1)for(let i=0;i<8;i++)lip(row[i],row[i+1])
    if(!j)continue
    const prev=rows[j-1]
    for(let i=0;i<8;i++)draw(green,prev[i],prev[i+1],row[i+1],row[i])
    for(const i of [0,8])lip(prev[i],row[i])
  }
}

function garden(b,s){
  gardenLawn(s)
  // OS city, POX0119119. Radcliffe already supplies the curving paths,
  // planting, boundary wall and its raised east end. Keep its gravel clear.
  parcel([[482,123.6],[498,120.6],[519,114.3],[542,104.6],[546.5,119.1],
    [551.9,118.1],[556.9,135.9],[540.1,139.1],[515,142.4],[489.7,146.6]],{...lawn,priority:19})
  path([[36,-20.57],[49.4,-20.57],[49.66,-7.8],[49.7,3.93]].map(([x,z])=>b.survey(x,z)),2.337)
  path([b.survey(49.7,3.93),[487.7,130]],2.119)
  path([[487.7,130],schoolsPoint(-62.17,-11.93)],1.747)
}

export function exeterEast(b,s){
  library(s)
  hall(b)
  eastRange(b)
  palmer(b)
  garden(b,s)
}
