import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {stagedTower} from '../architecture/roofs/tower.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {openingContour,wallOpening,glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {repeatColumn} from '../architecture/classical/orders.js'
import {carving,carvedLeaf,garland,rosette} from '../architecture/ornament/relief.js'
import {material,reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {section} from '../architecture/profiles.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {leadLight} from './hertfordLights.js'
import {loggia} from './hertfordGallery.js'

const trim='#dfc9a3',dress=reliefColour(trim,'ashlar'),bath=material('ashlar','#d3bd99')
const ash=material('weatheredAshlar','#bfa989'),lead=reliefColour('#717474','lead')
const lip=profile(-.017).projection(.121).ovolo(.034,.031).fillet(.009)
  .projection(.013).drip(.018,.009).projection(.016).fillet(.06).weather(.202,.042).points
const entablature=profile(-.026).projection(.117).fillet(.037).projection(.037)
  .fillet(.014).cymaRecta(.056,.043).fillet(.013).projection(.015).drip(.019,.009)
  .projection(.021).fillet(.064).projection(-.009).fillet(.005).ovolo(.043,.047)
  .fillet(.015).weather(.29,.043).points

function shaftLight(g,{width,y,top,bearing}){
  // POX0122934. Only the westward facet has the little paired light.
  // The tall plane over the roundel facing the court is blank.
  if(Math.abs(bearing-pi/4)>.01){
    g.box(0,(y+top)/2,-.136,width,top-y,.272,ash)
    return
  }
  const cut=openingContour({width:.643,sill:6.17,head:7.519,rise:.08})
  const glass=openingContour({width:.552,sill:6.216,head:7.473,rise:.08})
  wallOpening(g,{width,base:y,top,depth:.275,front:ash,lining:dress,
    layers:[{depth:0,cut},{depth:.061,cut:glass},{depth:.226,cut:glass},{depth:.275,cut}]})
  stoneTrace(glassFaces(g,900)).plane(new Color('#616969'),-.181,glass)
  g.box(0,6.82,-.056,.083,1.351,.224,dress)
  for(const k of sides){
    g.box(k*.371,6.843,.037,.118,1.37,.141,bath)
    for(let j=1;j<6;j++)g.box(k*.16,6.211+.199*j,-.164,.245,.014,.022,lead)
  }
  for(const y of [6.047,7.513])course(g,dress,[[-.467,y,0],[.467,y,0]],lip)
  rosette(g,{y:7.861,z:.023,size:.31,colour:dress,petals:6})
}

function stairTower(f){
  const x=12.92,z=.29,radius=1.413,g=face(f,x,z)
  f.part('stair',{kind:'tower',x,z,y:8.8,width:3.25,height:17.6,depth:3.25})
  const corners=roofFootprint({radius,sides:8})
  g.footprintPolygon(corners)
  for(let i=0;i<4;i++)g.obstacle(0,0,2*radius*Math.tan(pi/8),2*radius,i*pi/4)
  const angles=samples(8,t=>2*pi*t,true)
  for(const a of angles){
    const b=face(g,radius*Math.sin(a),radius*Math.cos(a),a)
    b.box(0,2.148,-.181,2*radius*Math.tan(pi/8),5.702,.362,ash)
    if(Math.cos(a)<-.1)continue
    b.cyl(0,4.511,.028,.212,.212,.074,bath,32,0,pi/2)
    rosette(b,{y:4.511,z:.059,size:.309,colour:'#ae9875',petals:8})
    if(!a){
      b.box(0,3.78,.034,.28,.389,.163,bath)
      for(let j=0;j<4;j++)b.box(0,3.65+j*.065,.117,.287,.033,.065,dress)
    }
  }
  for(const y of [.251,.594,3.935,4.824,6.024]){
    // Sweep in outward order around all eight arrises.
    sweep(g,dress,corners.map(([u,v])=>[u,y,v]),y===3.935?entablature:lip,{loop:true,closed:true})
  }
  const shaftRadius=1.291
  const places=angles.map(a=>({x:shaftRadius*Math.sin(a+pi/8),z:shaftRadius*Math.cos(a+pi/8),y:11.411,yaw:a+pi/8}))
  for(const {x,z,y,yaw} of places)g.box(x,y-.057,z,.394,.114,.399,bath,yaw)
  repeatColumn(g,places,{height:1.847,radius:.125,order:'ionic',colour:trim,horizon:false,flutes:0})
  stagedTower(g,{stages:[
    {y:4.965,top:10.932,radius,colour:dress,panel:shaftLight,
      cornice:[[0,0],[.14,.062],[.23,.062],[.29,.101],[.58,.101],[.64,.143],[.71,.185],[.91,.185],[1,.066]]},
    {y:11.411,top:13.258,radius:1.343,colour:dress,panel:(b,{width,y,top})=>{
      const light=openingContour({width:.362,sill:y+.133,head:top-.138,rise:.181})
      wallOpening(face(b,0,-.31),{width:width-.255,base:y,top,depth:.196,front:ash,
        layers:[{depth:0,cut:light},{depth:.196,cut:light}],lining:dress})
      stoneTrace(glassFaces(b,900)).plane(new Color('#5f6769'),-.467,light)
      for(let j=0;j<6;j++)b.box(0,y+.315+j*.205,-.419,.37,.028,.042,lead)
    }},
    {y:13.691,top:15.076,radius:1.119,colour:dress,panel:(b,{width,y,top})=>{
      const slit=openingContour({width:.271,sill:y+.063,head:top-.072,rise:.1355})
      wallOpening(b,{width,base:y,top,depth:.235,front:bath,
        layers:[{depth:0,cut:slit},{depth:.235,cut:slit}],lining:dress})
      for(const k of sides)b.box(k*.26,14.398,.025,.195,1.351,.208,bath)
      for(let i=0;i<6;i++)b.box(0,13.838+i*.187,-.071,.272,.051,.132,lead,0,0,.46)
    }}],crown:{colour:reliefColour('#7e827e','lead'),sides:16,seams:1,
      rib:[[-.019,0],[-.019,.02],[-.011,.027],[.009,.027],[.017,.023],[.017,0]],
      section:[[15.244,1.232],[15.36,1.243],...samples(14,t=>[15.36+1.16*Math.sin(t*1.45),1.243*Math.cos(t*1.45)]).slice(1)]},
    terminal:(s,y)=>{
      revolve(s,lead,[[y,.148],[y+.087,.148],[y+.147,.079],[y+.24,.069],[y+.263,.127],
        [y+.298,.127],[y+.331,.053],[y+1.371,.042]],{steps:18,caps:true})
      s.ball(0,y+.19,0,.159,.167,.159,'#aa9054')
      for(const k of [-1,0,1]){
        s.box(k*.295,y+1.036,0,.071,.164,.071,lead)
        s.ball(k*.295,y+1.067,0,.085,.088,.085,'#af945d')
      }
      s.box(0,y+1.007,0,.726,.069,.069,lead)
    }})
}

// Jackson's drawings (Insall pls 19–23) establish the transom, the
// west service bay and the two longer lights beyond the cottage. Taunt
// POX0122944 and POX0122934 show straight heads over the orders as built.
function chapelBays(f,bays,north){
  const columns=[],leaves=[]
  for(const [i,x] of bays.entries()){
    const low=north&&i>1?3.52:5.128,span=6.517-low
    for(const k of sides){
      const u=x+k*.706
      leadLight(f,{id:'light-'+i+'-'+k,x:u,bottom:6.734,top:10.418,width:1.079,fan:true,rows:13})
      leadLight(f,{id:'lower-'+i+'-'+k,x:u,bottom:low,top:6.422,width:1.074,rise:.272,rows:Math.round(span/.212)})
      const v=x+k*1.526
      f.box(v,(low+10.785)/2,.059,.294,10.785-low,.195,bath)
      for(const a of sides)f.box(v+a*.128,(low+10.68)/2,.163,.022,10.68-low,.031,dress)
      f.box(v,10.616,.109,.386,.182,.362,bath)
      for(const y of [low-.088,6.494,10.693])course(f,dress,[[v-.207,y,.126],[v+.207,y,.126]],lip)
      leaves.push({x:v,y:10.399,z:.156})
    }
    f.box(x,(low+6.58)/2,.063,.237,span+.063,.241,bath)
    f.box(x,6.593,.116,.395,.132,.409,bath)
    columns.push({x,y:6.659,z:.122})
    course(f,dress,[[x-1.699,6.429,.067],[x+1.699,6.429,.067]],entablature)
    course(f,dress,[[x-1.709,10.835,.072],[x+1.709,10.835,.072]],lip)
    for(let j=-10;j<=10;j++)f.box(x+j*.125,10.758,.091,.074,.162,.224,dress)
  }
  repeatColumn(f,columns,{height:4.096,radius:.124,order:'corinthian',colour:trim,horizon:false,flutes:0})
  repeatRelief(f,leaves,g=>{
    const stem=carving(g,{size:.269,colour:dress})
    for(const k of [-1,0,1])carvedLeaf(stem.child(.103*k,0,0,.814,-k*.357),{curl:.72})
  })
}

function gable(g,east){
  const draw=mouldings(g,1500),trace=stoneTrace(draw),a=g.w/2
  const outline=[[-a,11.54],[0,15.97],[a,11.54]],holes=[]
  for(const k of east?sides:[0]){
    const x=k*1.968,y=east?12.382:13.162,r=east?.476:.498
    const ring=samples(48,t=>[x-r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t)],true)
    holes.push(ring)
    trace.bevel(dress,ring,0,ring,-.231)
    stoneTrace(glassFaces(g,1200)).plane(new Color('#535957'),-.189,ring)
    for(let j=-2;j<3;j++){
      const u=j*r/3,v=Math.sqrt(r*r-u*u)
      g.box(x+u,y,-.161,.017,v*2,.023,lead)
      g.box(x,y+u,-.156,v*2,.017,.023,lead)
    }
    section([...ring,ring[0]],[[0,0],[0,.057],[.033,.073],[.049,.073],[.049,.062],
      [.076,.062],[.106,.117],[.14,.117],[.148,.109],[.153,-.01]],(...p)=>draw(dress,...p))
  }
  trace.plane(reliefColour(ash),0,outline,holes)
  section(outline,[[0,-.141],[0,.058],[.071,.142],[.124,.142],[.137,.121],
    [.148,.121],[.167,.199],[.231,.199],[.27,-.141]],(...p)=>draw(dress,...p))
  revolve(g,dress,[[15.964,.209],[16.096,.212],[16.153,.143],[16.351,.093],[16.428,.134],
    [16.492,.134],[16.524,.077],[16.807,.046]],{steps:12,caps:true})
  for(const k of sides){
    g.box(k*4.468,5.753,.129,.698,12.157,.466,bath)
    course(g,dress,[[k*4.468-.426,11.622,.199],[k*4.468+.426,11.622,.199]],entablature)
  }
}

export function chapelExterior(q){
  const {front,rear,left:east,right:west}=q
  // Leave the cottage gable clear and land the west check on the
  // octagon. The two openings behind the gallery share those stations.
  const axes=[9.76,6.28,-4.72,-9.44]
  chapelBays(front,axes,true)
  chapelBays(rear,[-8.404,-4.102,.216,4.642,9.238],false)
  for(const f of [front,rear])for(const y of [3.984,4.783,10.996])f.moulding({y,profile:lip,colour:trim})
  front.door({id:'door',x:axes[0],width:1.625,height:2.694,sill:.133,paired:true,paint:'#523628',trim})
  for(const k of sides)front.box(axes[0]+k*.966,1.505,.079,.209,2.705,.209,bath)
  course(front,dress,[[axes[0]-1.152,2.849,.057],[axes[0]+1.152,2.849,.057]],entablature)
  loggia(front,axes.slice(0,2))
  stairTower(front)
  // The small light is below the blind western bay, beside the stair,
  // not the continuation of the long upper register (Insall pl. 22).
  rear.opening({id:'service',x:-11.926,y:2.68,width:1.219,height:1.488,kind:'square',lights:2,rows:3})
  west.opening({id:'vestry',x:0,y:2.537,width:.912,height:1.724,kind:'square',lights:2,rows:4})
  // POX0122912 from New College Lane, Insall §3.2.3. Five lights, the
  // taller centre single, two oculi. Relief of the garlands conjectural.
  leadLight(east,{id:'venetian',x:0,bottom:6.151,top:11.08,width:2.123,rows:17,columns:10,fan:true})
  for(const k of sides){
    for(const j of [0,1])leadLight(east,{id:'wing-'+k+'-'+j,x:k*(1.947+j*1.205),bottom:6.151,top:9.634,
      width:.928,rise:0,columns:4,rows:14})
    garland(east,{x:k*2.54,y:10.641,z:.038,width:2.014,drop:.389,count:16,colour:trim})
    course(east,dress,[[k*2.586-1.283,9.695,.16],[k*2.586+1.283,9.695,.16]],entablature)
  }
  east.box(0,6.044,.118,8.16,.16,.468,bath)
  repeatColumn(east,sides.flatMap(k=>[1.246,2.534,3.786].map(x=>({x:k*x,y:6.124,z:.139}))),
    {height:3.571,radius:.131,order:'ionic',flutes:0,colour:trim})
  course(east,dress,[[-4.104,5.864,.118],[4.104,5.864,.118]],entablature)
  for(const g of [east,west])gable(g,g===east)
  const end={pitch:Infinity,close:false}
  const mask=roofFootprint({x:12.92,z:.29,radius:1.343,sides:8})
  roofOnPlan(q.s,{plan:q.plan,y:11.54,pitch:4.43/4.94,edges:[{},end,{},end],
    abutments:[{plan:mask,apron:.087,upstand:.127}],thickness:.096,colour:'#716b60'})
}
