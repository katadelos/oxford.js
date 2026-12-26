import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {jesusChapel} from './jesusChapel.js'
import {jesusRear} from './jesusRear.js'
import {recordFlag} from '../survey/streetProfile.js'
import {world,angle} from '../survey/southRoads.js'
import {gradedSill} from '../architecture/range.js'
import {Color} from 'three'
import {archPath} from '../architecture/profiles.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {hoodMould} from '../architecture/hood.js'
import {facetedBay,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {carving,scroll,leaf} from '../architecture/ornament/relief.js'
import {carvedFace} from '../architecture/ornament/sculpture.js'
import {facingDepth} from '../core/facade.js'
import {broadleaf} from '../landscape/trees.js'
import {ivy} from '../landscape/shoots.js'
import {panel} from '../architecture/craft/oak.js'
import {placed,retain} from '../core/placement.js'

const P=Math.PI,R=P/2,D=[-1,1],base=-1.5,stone='#c8b38d',trim='#e4d4ad',aged='#af9874'
const ash=material('ashlar',stone),dress=material('ashlar',trim),lead='#505452',slate='#626665'
const courseProfile=[[0,-.09],[.085,-.09],[.129,-.048],[.129,.037],[0,.086]]

// Early 1913, before the December fire. College History pp.92–97:
// 1815 slates and battlements in First Quad, Buckler's 1854–56 outer
// front, Bodley & Garner's 1884 lodgings. OS 25-inch court and path axes.
export function jesus(s){
  const p=placed(s.level(385,161),385,161,P/10,0),g=placed(s,385,161,P/10,0)
  thresholdFlags(g)
  firstCourt(g)
  turl(p)
  market(p)
  lodgings(p)
  jesusChapel(p)
  jesusRear(s,p,g)
  garden(s,p,g)
}

// The private strip between the OS building line and the back of the
// public flags widens westward on Market Street. Local stations projected
// from marketSurvey, with a small lap under the public paving at the bend.
function thresholdFlags(g){
  function apron(f,stations){
    const route=stations.map(([x,d])=>f.survey(x,d/2))
    for(let j=1;j<stations.length;j++){
      const [a,d]=stations[j-1],[b,D]=stations[j],n=Math.ceil((b-a)/1.12)
      const width=(b-a)/n
      for(let i=0;i<n;i++){
        const x=a+(i+.5)*width,depth=d+(D-d)*(i+.5)/n
        const rows=Math.ceil(depth/1.26),pitch=depth/rows
        for(let k=0;k<rows;k++)
          f.box(x,-.013,(k+.5)*pitch,width-.009,.183,pitch-.006,(i+k)%3?'#b4a993':'#b9ad97')
        recordFlag?.(...world(...f.survey(x,depth/2)),f.yaw-angle,width,depth,0,route)
      }
    }
  }
  apron(placed(g,0,20.65,0,0),[[-1.45,4.19],[3.67,3.39],[21.61,2.34],[43.65,.86]])
  apron(placed(g,43.65,0,R,0),[[-21.5,.93],[7.56,.87],[10.3,.93]])
  // Allow for the plinth below the east light and the thicker rubble wall.
  apron(placed(g,43.82,0,R,0),[[10.3,.76],[19.1,.92]])
  apron(placed(g,43.89,0,R,0),[[19.1,.85],[36.55,1.15]])
  apron(placed(g,0,-39.58,P,0),[[-40.86,.6],[-36.1,.71],[-5.54,.16],[6.53,.13]])
}

function firstCourt(g){
  // The walk from the Turl meets the cross walk seven metres north
  // of the screens. Keep the grass edges on the two different axes.
  const flag='#b7a990'
  g.box(22.5,0,1.5,28,.09,23.6,flag)
  g.box(3.525,.008,5.1,9.95,.09,3,'#9e907a')
  g.box(40.075,.01,-2,7.15,.09,3.3,'#998f7e')
  for(const [x,X] of [[11.2,21.25],[23.75,34.4]]){
    for(const [z,Z] of x<20?[[-8.12,3.87],[6.33,11.22]]:[[-8.12,-3.24],[-.76,11.22]]){
      g.box((x+X)/2,.044,(z+Z)/2,X-x,.09,Z-z,'#748443')
      for(const u of [x,X])g.box(u,.06,(z+Z)/2,.094,.063,Z-z,'#b09f83')
      for(const v of [z,Z])g.box((x+X)/2,.06,v,X-x,.063,.094,'#b09f83')
    }
  }
  for(const [x,z,length,a] of [[30.125,-2,12.75,0],[14.875,5.1,12.75,0],[22.5,1.5,23.6,R]]){
    const paving=placed(g,x,z,a,0),n=Math.round(length/1.14),pitch=length/n
    for(let i=-1;i<=1;i++)for(let j=0;j<n;j++)
      paving.box((j+.5-n/2)*pitch,-.048,i*.813,pitch-.013,.198,.8,(j+i)%3?flag:'#b1a48e')
  }
}

function battlements(f,w,y,count,cap=trim){
  f.box(0,y+.28,-.17,w,.58,.36,ash)
  f.box(0,y-.03,.025,w,.124,.25,aged)
  const step=w/(count-.4)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*step
    f.box(x,y+.91,-.17,.6*step,.68,.36,ash)
    f.box(x,y+1.265,-.17,.6*step+.055,.104,.46,cap)
    if(i)f.box(x-step/2,y+.579,-.17,.4*step,.094,.46,cap)
  }
}

function pipe(f,x,h){
  f=retain(f,'rainwater')
  f.cyl(x,h/2-.25,.209,.059,.059,h+.5,lead,8)
  for(const y of [1,3.51,6.85,h-.44])f.box(x,y,.142,.158,.065,.29,lead)
  f.box(x,h-.17,.196,.32,.34,.312,lead)
  f.box(x,h,.19,.395,.062,.36,lead)
}
function flues(p,x,z,h,a=0){
  const f=placed(p,x,z,a,0)
  f.box(0,(h+9.25)/2,0,1.16,h-9.25,.64,ash)
  for(const k of D){
    f.box(k*.298,h+.51,0,.537,1.04,.56,dress)
    f.box(k*.298,h+1.025,0,.59,.123,.61,aged)
    f.box(k*.298,h+1.09,0,.348,.012,.354,'#514b42')
  }
  for(const y of [h-.2,h])f.box(0,y,0,1.31,.116,.78,dress)
}

function room(f,id,x,y,lights,h,arched=false,width=.61*lights+.06){
  const spec={id,x,y,width,height:h,kind:'square',lights,bars:0,rows:Math.round(h/.33),trim:dress}
  if(arched)stoneLights(f,spec,false,f.patterns)
  else f.opening(spec)
  hoodMould(f,{x,spring:y+h/2+.13,radius:width/2+.144,drop:.222,colour:stone})
}

function stair(f,x,id){
  f.door({id,x,width:1.055,height:2.42,sill:.108,paint:'#36241c',trim,kind:'boarded'})
  f=retain(f,id)
  f.box(x,.057,.124,1.34,.126,.48,aged)
  f.box(x+.34,1.14,.018,.103,.23,.056,lead)
  f.ball(x+.34,1.14,.08,.051,.052,.05,'#ad8851')
}

function belt(f,levels,mitres=[0,0]){
  f.moulding({y:.209,profile:[[0,-.295],[.101,-.295],[.101,.225],[.038,.295],[0,.295]],colour:aged,mitres})
  for(const y of levels)f.moulding({y,profile:courseProfile,colour:stone,mitres})
}

function turl(p){
  const b=placed(p,43.65,-2,R,0),inside=placed(p,36.5,-2,-R,0)
  const model=building(placed(b,-7.175,0,0,0),{id:'jesus/turl',period:1913,width:30.95,depth:7.15,eaves:9.6,base,wall:ash,
    source:'POX0104286, 1890s. Street View kqEKAfCXSVttF_u3wn73Vw, March 2026. Commons: Tower first quad Jesus College.',
    inferred:'Southern spacing, heraldic colours, gate ironwork and stack sections.'})
  // Split the core through both skins. At the Market return the outer
  // 16 cm belongs to the south elevation, not the chamber behind it.
  for(const [z,Z] of [[-10.3,-3.65],[-.35,20.65]]){
    const d=Z-z-(Z===20.65?facingDepth:0)
    p.box(40.075,4.05,z+d/2,7.15-2*facingDepth,11.1,d,ash)
    p.block(40.075,(z+Z)/2,7.15,Z-z)
  }
  p.box(40.075,6.725,-2,6.83,5.75,3.3,ash)
  for(const k of D){
    b.box(k*1.73,1.15,-3.575,.16,5.4,7.15,ash)
    const span=k<0?19.22:4.87,centre=k*(3.43+span/2)
    const f=model.elevation(k<0?'south':'north',placed(b,centre,0,0,0),{width:span,skin:true})
    f.patterns=new Map()
    const rows=k<0?[-8.11,-4.84,-1.68,1.83,5.37,8.18]:[0]
    belt(f,[.46,3.36,6.68,9.62,10.41],k<0?[1,0]:[0,0])
    f.box(0,9.996,-.139,span,.8,.278,ash)
    for(const [i,u] of rows.entries()){
      const narrow=k<0&&(i===2||i===5)
      for(const [j,y,h] of [[0,2.014,1.967],[1,5.106,2.165],[2,8.168,1.648]])
        room(f,'room-'+i+'-'+j,u,y,narrow?2:3,h,true,narrow?1.31:1.961)
    }
    repeatLights(f)
    for(const u of k<0?[-6.39,.09,6.807]:[1.83])pipe(f,u,9.55)
  }
  // Straight across the inner wall: the third floor steps up at the
  // tower. Two doorways flank the arch and a four-light spans it.
  for(const [id,x,w,stations] of [['court-north',-5.865,4.87,[-4.41]],['court-south',9.365,11.87,[4.46,7.99,11.31,14.16]]]){
    const f=model.elevation(id,placed(inside,x,0,0,0),{width:w,skin:true})
    belt(f,[3.21,6.56,9.57],x>0?[0,-1]:[0,0])
    battlements(f,w,9.6,Math.round(w/1.03))
    for(const [i,u] of stations.entries()){
      const a=u-x
      if(!i)stair(f,a,'stair')
      else room(f,'lower-'+i,a,1.87,i===3?2:3,1.94)
      room(f,'upper-'+i,a,5.02,i===3?2:3,2.03)
      room(f,'attic-'+i,a,7.96,2,1.35)
    }
    if(x>0)pipe(f,.42,9.45)
  }
  const f=model.elevation('gateway',b,{width:6.86,top:14.48,skin:true})
  const rear=model.elevation('court-gate',inside,{width:6.86,top:14.48,skin:true})
  portals({stone,trim})(f,{id:'passage',width:3.3,height:3.85,spring:2.689,depth:7.15,gates:true,cut:true,rear})
  belt(rear,[3.21,6.56])
  room(rear,'four-light',0,5.21,4,1.94)
  room(rear,'upper',0,8.52,2,1.71,true)
  gateway(model,f,rear,p)
  // No Turl ridge through the tower.
  roofPlanes(p,{colour:slate,thickness:.085,wings:[
    {x:40.075,z:-7.865,width:4.87,depth:7.15,yaw:R,y:9.6,rise:1.91},
    {x:40.075,z:11.04,width:19.22,depth:7.15,yaw:R,y:9.6,rise:1.91,hip:[3.57,0]},
    {x:24.29,z:16.975,width:31.58,depth:7.35,y:9.6,rise:1.98}
  ]})
  for(const z of [-8.73,4.24,10.91,17.53])flues(p,42.87,z,11.61,R)
}

// Three silver stags passant, two over one. The arms are on the
// spandrel of the street arch, not high up on the court tower.
function stags(f,x,y,z,size){
  const field=carving(f,{x,y,z,size,colour:'#214836'})
  field.slab([[-.44,.41],[.44,.41],[.41,-.07],[.31,-.27],[0,-.49],[-.31,-.27],[-.41,-.07]],0,.076,.024)
  for(const [a,b] of [[-.193,.181],[.193,.181],[0,-.122]]){
    const g=carving(f,{x:x+a*size,y:y+b*size,z:z+.076*size,size,colour:'#e3dfcb'})
    g.oval(.012,0,.013,.111,.041,.022,7)
    g.tube([[-.065,0,.015],[-.115,.081,.015],[-.154,.084,.015]],.023,{steps:4})
    for(const k of D){
      g.tube([[-.105,.089,.013],[-.109+k*.024,.128,.014],[-.088+k*.039,.155,.014]],.008,{steps:4})
      for(const u of [-.065,.075])g.tube([[u,0,.011],[u+.03*k,-.059,.015],[u+.047*k-.014,-.093,.016]],.01,{steps:4})
    }
  }
}

function gateway(model,f,rear,p){
  const relief=retain(f,'gate-spandrels')
  rear=retain(rear,'court-lantern')
  p.box(40.075,14.49,-2,6.72,.05,6.47,lead)
  p.box(40.075,12.04,-2,6.83,4.88,6.86,ash)
  for(const k of D){
    const side=placed(p,40.075,-2+k*3.43,k===1?0:P,0)
    battlements(side,7.15,14.48,5)
    const b=k>0?relief:rear
    battlements(b,6.86,14.48,5)
    for(let i=-3;i<=3;i++){
      b.box(i*1.024,14.29,.081,.218,.32,.244,aged)
      leaf(b,{x:i*1.024,y:14.13,z:.204,size:.32,veins:false})
    }
    for(const j of D){
      b.box(j*1.929,4.899,.043,.065,.492,.106,lead)
      b.box(j*1.929,4.899,.049,.491,.064,.115,lead)
    }
  }
  // Return the label at the spring course. The two coloured bosses
  // are much smaller than the tracery of the projecting window.
  hoodMould(f,{spring:4.51,radius:2.38,drop:1.87,thickness:.204,colour:aged})
  for(const k of D){
    relief.cyl(k*1.897,3.969,.138,.288,.288,.309,trim,16,0,R)
    relief.cyl(k*1.897,3.969,.296,.244,.244,.045,k<0?'#944c39':'#224534',16,0,R)
    if(k>0)stags(f,1.897,3.969,.32,.37)
    else for(const j of [-1,0,1])leaf(f,{x:-1.897+.079*j,y:3.85,z:.318,size:.218,angle:-j*.29,colour:'#cda354',veins:false})
    scroll(f,{x:k*1.476,y:4.153,z:.245,size:.245,angle:k*R})
  }
  f.part('oriel',{kind:'bay',x:0,y:6.85,width:3.37,height:3.46,projection:1.09})
  const bay=facetedBay(model,f,{id:'gateway-oriel-front',faces:[{id:'gateway-oriel-left'},{},{id:'gateway-oriel-right'}],
    plan:cantedPlan({width:3.37,frontWidth:1.928,projection:1.09}),base:5.12,top:9.095,wall:ash,
    support:{strips:[[[4.53,.49,.12],[4.65,.57,.23],[4.88,.73,.51],[5.03,.93,.87],[5.12,1]]]}})
  for(const [i,b] of bay.leaves.entries()){
    stoneLights(b,{id:'tier-1-light-1',kind:'square',x:0,y:6.917,width:b.w-.22,height:2.76,lights:i===1?3:1,rows:7,trim:dress},true)
    const count=i===1?6:4
    for(let j=0;j<count;j++){
      const x=b.w*((j+.5)/count-.5)
      const foil=carving(b,{x,y:8.849,z:.014,colour:'#65574a'})
      const loop=Array.from({length:20},(_,i)=>{
        const t=i*P/10,r=.093-.024*Math.cos(4*t)
        return [r*Math.cos(t),r*Math.sin(t)]
      })
      foil.slab(loop,-.018,.025,.008)
    }
  }
  for(const y of [5.13,5.33,8.48,8.59,9.09])bay.band(y,trim,courseProfile)
  // The shield sits on the sloping bed beneath the oriel.
  f.cyl(0,4.82,.424,.294,.185,.436,stone,8,0,R)
  stags(f,0,4.82,.633,.555)
  // The soffit ribs spread from the bed beside the shield to the
  // arrises and mullions. Their feet die into the top of the label.
  const rib=carving(f,{colour:trim,range:380})
  for(const k of D)for(const u of [.36,.94,1.41]){
    const z=u>1?.394:1.09
    rib.tube([[k*u*.59,4.537,.133],[k*u*.65,4.65,z*.255],
      [k*u*.78,4.88,z*.53],[k*u*.955,5.03,z*.914],[k*u,5.124,z]],.033,{steps:5})
  }
  room(f,'upper',0,11.862,2,2.06,true,1.783)
  // The narrow stair turret rises clear at the chapel side of the tower.
  p.box(42.29,15.905,-5.1,2.27,2.85,2.27,ash)
  for(let i=0;i<4;i++){
    const b=placed(p,42.29+1.295*Math.sin(i*R),-5.1+1.295*Math.cos(i*R),i*R,0)
    const t=model.elevation('turret-'+i,b,{width:2.59,base:14.48,top:17.33,skin:true})
    battlements(t,2.59,17.33,3)
    t.opening({id:'slit',kind:'square',x:0,y:15.94,width:.43,height:1.04,lights:1,rows:3,bars:0})
  }
  p.box(42.29,12.04,-5.91,2.59,4.88,.96,ash)
  // The court lantern hangs under the order, outside the gate swing.
  rear.cyl(0,3.83,.346,.023,.023,.64,lead,6)
  rear.beam(0,4.14,0,0,4.14,.346,.044,lead)
  rear.cyl(0,3.43,.346,.087,.063,.193,'#d2cdb3',6)
  for(const y of [3.32,3.54])rear.cyl(0,y,.346,.089,.121,.058,lead,6)
}
// Street View Op2a-zDU6Cn0LTW-QrNbHQ and ceaV_-UpsJgeVoHjTDXzWg,
// March 2026. The broad cross gable straddles the end of the hall.
// The drip rises over its four-light and falls twice towards the Turl.
function market(p){
  const centre=24.275,b=placed(p,centre,20.65,0,0)
  const model=building(b,{id:'jesus/market',width:38.75,depth:7.35,eaves:9.6,base,wall:ash,period:1913,
    outline:[[8.5,13.3],[36.5,13.3],[36.5,20.65],[8.5,20.65]].map(([x,z])=>p.survey(x,z)),
    source:'OS 25-inch. Street View Op2a-zDU6Cn0LTW-QrNbHQ, March 2026. Commons: First Quad, Jesus College.',
    inferred:'Ends obscured in street views, window widths, stair spacing, ridge intersections.'})
  p.box(22.5,4.05,16.975,28,11.1,7.03,ash)
  p.block(22.5,16.975,28,7.35)
  const f=model.elevation('market',b,{skin:true})
  belt(f,[.46],[0,1])
  for(const y of [9.62,10.41])f.moulding({y,from:12.1-centre,profile:courseProfile,colour:stone,mitres:[0,1]})
  for(const y of [3.36,6.68]){
    const u=8.5-centre
    f.moulding({y,profile:courseProfile,to:u-1.61,colour:stone})
    f.moulding({y,profile:courseProfile,from:u+1.61,colour:stone,mitres:[0,1]})
    hoodMould(f,{x:u,spring:y+.383,radius:1.61,drop:.383,colour:stone})
  }
  f.patterns=new Map()
  const stations=[[5.93,1],[8.5,4],[11.47,2],[14.03,2],[16.7,1],[19.7,3],[22.84,3],
    [26.2,3],[29.5,3],[32.39,2],[35.2,1],[38.34,2],[41.58,3]]
  for(const [i,[x,n]] of stations.entries()){
    const u=x-centre
    if(i===1){
      f.opening({id:'cross',x:u,y:2.17,width:2.59,height:2.61,lights:4,kind:'square',bars:1,rows:7,trim:dress})
      room(f,'cross-upper',u,5.45,4,2.05,true)
      room(f,'cross-attic',u,8.24,4,2.4,true)
    }else{
      const low=i===4||i===9||i===10
      room(f,'lower-'+i,u,low?1.49:1.89,n,low?1.32:1.85)
      room(f,'upper-'+i,u,5.02,n,2.06,true)
      if(i!==4&&i!==10)room(f,'attic-'+i,u,8.11,Math.min(2,n),1.42)
    }
  }
  repeatLights(f)
  for(const x of [12.69,24.48,37.04])pipe(f,x-centre,9.61)
  p.box(27.875,9.94,20.501,31.55,.68,.298,ash)
  p.box(27.875,10.31,20.51,31.55,.119,.443,trim)
  const end=retain(placed(p,8.5,20.65,0,0),'market-gable')
  end.gable(0,9.6,-.09,.18,3.83,7.2,ash,R)
  for(const k of D)end.beam(k*3.6,9.63,0,0,13.48,0,.19,trim)
  end.cyl(0,13.58,0,.066,.114,.391,trim,8)
  end.ball(0,13.82,0,.107,.126,.107,stone)
  roofPlanes(end,{colour:slate,thickness:.115,wings:[{z:-1.98,width:3.64,depth:7.2,y:9.59,yaw:R,rise:3.83,hip:[0,1.45]}]})
  // The inner wall retains Hughes's long battlement. Counted from
  // the kitchen end in First Quad, Jesus College and the reverse
  // in Jesus College first quad from entrance. East return inferred.
  const court=model.elevation('court',placed(p,22.5,13.3,P,0),{width:28,skin:true})
  belt(court,[3.21,6.56,9.57],[-1,0])
  battlements(court,28,9.6,24)
  for(const [i,x] of [-12.39,-9.39,-6.31,-3.19,.17,3.39,6.46,9.36,12.39].entries()){
    const n=i===2||i===7?2:3
    if(i===1||i===5)stair(court,x,'stair-'+i)
    else room(court,'lower-'+i,x,1.84,n,1.89)
    room(court,'upper-'+i,x,5.01,n,2.04)
    room(court,'attic-'+i,x,8.02,2,1.362)
  }
  for(const x of [-7.86,4.94,10.84])pipe(court,x,9.51)
  for(const x of [14.9,22.14,29.73,35.51])flues(p,x,17.05,12.18)
  ivy(court,[[7.5,3.25,.218,5.6,.434],[5.07,1.63,.237,.412,1.48],[11.02,1.83,.194,.48,1.57]])
}
// Bodley & Garner, 1884. Commons: Jesus College Third Quad (west
// return), Jesus College Oxford Quad 2, and College History p.96.
// The short wing has its own roof, dying into the longer garden range.
function lodgings(p){
  const model=building(placed(p,.175,-36.4,P,0),{id:'jesus/lodgings',period:1913,width:13.65,depth:17.3,base,eaves:9.6,wall:ash,
    outline:[[-6.65,-36.4],[7,-36.4],[7,-19.1],[-1.45,-19.1],[-1.45,-26.63],[-6.65,-26.63]].map(([x,z])=>p.survey(x,z)),
    source:'OS 25-inch. College History pp.95–96. Commons: Jesus College Third Quad, Lodgings front door, Jesus College lodgings and chapel.',
    inferred:'Garden and Ship Street openings, concealed flues and the west return behind the north range.'})
  p.box(2.775,4.05,-27.67,8.13,11.1,17.14,ash)
  p.block(2.775,-27.75,8.45,17.3)
  p.box(-3.97,4.05,-31.515,5.04,11.1,9.45,ash)
  p.block(-4.05,-31.515,5.2,9.77)
  function side(id,x,z,a,w,rows,door){
    const f=model.elevation(id,placed(p,x,z,a,0),{width:w,skin:true})
    const turns={garden:[0,1],ship:[1,1],yard:[1,1],return:[1,-1],service:[-1,0]}
    belt(f,[3.27,6.6],turns[id])
    battlements(f,w,9.6,Math.round(w/1.35),stone)
    for(const [i,[u,n]] of rows.entries()){
      if(i===door)stair(f,u,'garden-door')
      else room(f,'lower-'+i,u,1.95,n,1.98)
      room(f,'upper-'+i,u,5.03,n,2.19)
      room(f,'attic-'+i,u,8.08,Math.min(3,n),1.53)
    }
    return f
  }
  const east=side('garden',7,-27.75,R,17.3,[[-6.72,3],[-3.25,2],[.07,3],[3.38,2],[6.53,3]],3)
  pipe(east,-1.62,9.54)
  pipe(east,5.06,9.54)
  side('ship',.175,-36.4,P,13.65,[[-4.98,3],[-1.56,3],[1.52,2],[4.49,3]])
  side('yard',-6.65,-31.515,-R,9.77,[[-2.71,4],[2.37,3]])
  side('return',-4.05,-26.63,0,5.2,[[0,3]])
  // The north range of Second Quad abuts the rest of this wall.
  side('service',-1.45,-25.065,-R,3.13,[[0,3]])
  p.box(-1.37,4.05,-21.3,.16,11.1,4.4,ash)
  roofPlanes(p,{colour:slate,thickness:.107,wings:[
    {x:2.775,z:-27.75,width:17.3,depth:8.45,rise:3.68,y:9.6,yaw:R,hip:[0,4.1]},
    {x:-1.94,z:-31.515,width:9.42,depth:9.77,rise:3.29,y:9.6,hip:[3.42,0]}
  ]})
  flues(p,2.76,-33.67,13.33)
  flues(p,2.76,-22.01,13.39)
  const b=placed(p,-1.45,-14.37,-R,0)
  const bay=facetedBay(model,b,{id:'west-oriel',plan:cantedPlan({width:2.65,frontWidth:2.65,projection:.81}),
    base:4.05,top:7.18,wall:ash,support:{strips:[[[3.69,.83,.13],[3.81,.89,.62],[4,1,.93],[4.05,1]]]}})
  for(const [i,f] of bay.leaves.entries()){
    const n=i===1?5:1
    for(const [j,y,h] of [[0,5.168,1.392],[1,6.48,1.022]])
      stoneLights(f,{id:'lights-'+j,kind:'square',x:0,y,width:f.w-.172,height:h,lights:n,rows:4,trim:dress},j===1)
  }
  for(const y of [4.07,4.29,5.92,7.18])bay.band(y,stone,courseProfile)
  const parapet=retain(b,'oriel-crest')
  for(let i=-4;i<=4;i++){
    const x=i*.288
    parapet.box(x,7.32,.756,.119,.264,.13,ash)
    parapet.ball(x,7.48,.756,.074,.095,.074,trim)
  }
  const entry=model.elevation('first-court',placed(p,11.88,-10.3,0,0),{width:2.24})
  hoodedDoor(entry)
}

// John Townesend I, 1698. Commons: Lodgings front door. Plain oval
// cartouche under a concave shell. Undercutting of foliage conjectural.
// The north wall owns the aperture, sharing the doorway station.
function hoodedDoor(f){
  f.part('principal',{kind:'entrance',x:0,y:2.068,width:2.13,height:4.136})
  f.box(0,1.425,-.119,1.52,2.63,.071,'#40241a')
  for(const k of D){
    f.box(k*.693,1.425,-.052,.134,2.63,.17,dress)
    for(const [y,h] of [[.11,.884],[.994,.492],[1.486,.724],[2.21,.53]])
      panel(placed(f,k*.312,-.081,0,y),{width:.623,height:h,style:'raised',colour:'#48281b'})
  }
  f=retain(f,'principal-canopy')
  f.box(0,-.098,.136,1.72,.424,.45,aged)
  const brass='#bb9a5c'
  f.box(-.34,1.854,-.026,.243,.08,.048,brass)
  f.ball(-.47,1.325,-.008,.064,.066,.072,brass)
  const knocker=carving(f,{y:2.08,z:-.013,colour:brass})
  knocker.oval(0,.103,0,.052,.071,.036)
  knocker.tube(archPath(0,-.11,.05,.14,false,6).map(([x,y])=>[x,-y-.1,.057]),.014)
  const shell=mouldings(f,640),colour=new Color('#dbc8a4')
  const at=(u,v)=>[.982*Math.cos(u)*Math.cos(v),3.245+.849*Math.sin(u)*Math.cos(v),.88-.86*Math.sin(v)]
  for(let i=0;i<24;i++)for(let j=0;j<7;j++){
    const a=P*i/24,b=P*(i+1)/24,c=R*j/7,d=R*(j+1)/7
    shell(colour,at(a,c),at(b,c),at(b,d),at(a,d))
  }
  // Hollow return, open towards the visitor. The carved lip lies on
  // the projecting edge, with the scrolls set back inside it.
  for(let i=0;i<24;i++){
    const a=P*i/24,b=P*(i+1)/24
    const back=u=>[.982*Math.cos(u),3.245+.849*Math.sin(u),0]
    shell(colour,back(a),back(b),at(b,0),at(a,0))
  }
  const rim=placed(f,0,.88,0,0)
  hoodMould(rim,{spring:3.245,radius:.982,rise:.849,thickness:.121,colour:stone})
  const g=carving(f,{y:3.637,z:.142,colour:trim})
  g.oval(0,0,0,.204,.236,.087)
  g.oval(0,0,.05,.159,.201,.057)
  for(const k of D){
    f.box(k*.872,3.254,.466,.265,.134,1.062,dress)
    f.beam(k*.872,2.879,.05,k*.872,3.206,.778,.129,stone)
    scroll(f,{x:k*.354,y:3.627,z:.188,size:.324,angle:k*1.36})
    for(let i=0;i<3;i++)leaf(f,{x:k*(.183+i*.102),y:3.371,z:.221,size:.342,angle:-k*(.51+i*.27)})
  }
  const mask=carving(f,{y:3.049,z:.048,size:.289,colour:stone})
  mask.oval(0,0,0,.43,.445,.117)
  carvedFace(mask)
}
// Buckler's low arched heads sit inside square labels. The rebate follows
// each individual light, including the two small cusps on the oriel.
function repeatLights(f){
  for(const {stations,draw} of f.patterns.values())repeatRelief(f,stations,draw)
}
function stoneLights(f,spec,cusps=false,patterns){
  f.opening(spec,({x,y,width:w,height:h,lights:n,rows})=>{
    f.box(x,y-h/2-.04,.012,w+.15,.092,.19,'#c1ad89')
    if(!patterns)return lightStone(f,x,y,w,h,n,rows,cusps)
    const key=[w,h,n,rows].join('/')
    if(!patterns.has(key))patterns.set(key,{stations:[],draw:g=>lightStone(g,0,0,w,h,n,rows,false)})
    patterns.get(key).stations.push({x,y})
  })
}

function lightStone(f,x,y,w,h,n,rows,cusps){
  const rim=stoneTrace(mouldings(f,900)),stone=new Color('#dbc79f')
  const bottom=y-h/2,top=y+h/2,l=x-w/2,r=x+w/2
  const outside=[[l,bottom],[l,top],[r,top],[r,bottom]],holes=[]
  const pitch=(w-.056)/n,a=pitch/2-.043
  for(let i=0;i<n;i++){
    const u=l+.028+(i+.5)*pitch,spring=top-.086-a*.8
    const head=cusps?[[-1,0],[-.98,.18],[-.84,.34],[-.56,.38],[-.64,.5],[-.52,.63],[-.27,.71],[0,.87],
      [.27,.71],[.52,.63],[.64,.5],[.56,.38],[.84,.34],[.98,.18],[1,0]].map(([dx,dy])=>[u+a*dx,spring+a*dy]):
      archPath(u,spring,a,a*.8,true,4)
    const path=[[u-a,bottom+.065],...head,[u+a,bottom+.065]]
    holes.push(path)
    const throat=insetContour(path,.027)
    rim.bevel(stone,path,-.012,throat,-.051)
    rim.bevel(stone,throat,-.051,throat,-.137)
    glazedLight(f,throat,-.129,{glass:'#394648',grid:{columns:[.5],rows:Array.from({length:rows-1},(_,i)=>(i+1)/rows)}},6400)
  }
  rim.plane(stone,-.012,outside,holes)
}

function garden(s,p,g){
  const face=(x,z,a=0)=>placed(p,x,z,a,0)
  const floor=(x,z,w,d,c,h)=>g.box(x,h-.045,z,w,.09,d,c)
  // NHLE 1046729 and the Street View looking southwest across the
  // junction. The rusticated gate cuts off the corner of the garden.
  // Return lengths, timber finish and panel heights estimated.
  const cut=2.72,shipEnd=43.64-cut,turlEnd=-39.34+cut
  floor((7+shipEnd)/2,-29.27,shipEnd-7,20.32,'#768448',.072)
  floor(shipEnd+cut/2,(turlEnd-19.11)/2,cut,-19.11-turlEnd,'#768448',.072)
  function wall(x,z,w,d){
    p.box(x,1.01,z,w,4.63,d,material('rubble',aged))
    p.box(x,3.33,z,w+.15,.21,d+.15,trim)
    p.block(x,z,w,d,false)
  }
  wall((shipEnd-6.615)/2,-39.34,shipEnd+6.615,.48)
  wall(43.64,(turlEnd-24.64)/2,.5,-24.64-turlEnd)
  const entry=face(shipEnd+cut/2,turlEnd-cut/2,3*P/4)
  gardenGate(retain(entry,'garden-gate'),cut*Math.SQRT2)
  const plaque=retain(face(shipEnd-1.06,-39.575,P),'ship-plaque')
  plaque.sign('SHIP STREET',0,.88,.05,1.22,.205,lead,'#f1ead6')
  for(const k of D)plaque.box(.54*k,.43,.017,.046,.9,.064,lead)
  for(const k of D)plaque.beam(-.73-k*.16,2.03,.008,-.73+k*.16,2.51,.008,.055,lead)
  wall(43.64,-19.88,.5,1.56)
  wall(-6.65,-37.81,.48,3.05)
  // Narrow barred garden entrance under a continuous coping.
  const gate=retain(face(43.64,-22.65,R),'garden-grille')
  for(const k of D)wall(43.64,-22.65+k*1.219,.5,1.57)
  gate.box(0,2.785,0,.892,1.089,.5,ash)
  gate.box(0,3.33,0,.961,.21,.65,trim)
  for(let i=-3;i<=3;i++)gate.box(i*.126,1.087,0,.036,2.322,.054,lead)
  for(const y of [.16,1.89])gate.box(0,y,0,.89,.063,.081,lead)
  gate.block(0,0,.87,.08)
  function walk(x,z,X,Z){
    g.box((x+X)/2,.066,(z+Z)/2,Math.hypot(X-x,Z-z)+.32,.064,1.28,'#b29d7d',Math.atan2(z-Z,X-x))
  }
  const path=[[7,-30],[9,-33],[15,-34.9],[23,-35.2],[33.7,-34.5],[29,-29],[24,-25.5],[17,-24.7],[11,-26],[7,-30]]
  path.slice(1).forEach((a,i)=>walk(...path[i],...a))
  walk(42,-34.1,24,-19.4)
  // The canopy hangs over the west wall in POX0064966 (c.1890)
  // and POX0104286. Keep the taller crowns back from the chapel glass.
  for(const [x,z,h] of [[10,-37,9],[21,-37.3,7],[38,-35.9,13.7],[37.9,-29.55,10.9],[13,-21,6],[22,-30,5],[32,-36,9.8]]){
    const [a,b]=g.point(x,z)
    broadleaf(s,a,b,h,true)
  }
  ivy(face(43.64,-32,R),[[-2.88,2.261,.343,2.3,1.43],[2.213,2.667,.352,1.932,1.029]])
}


// Closed, paired oak leaves. Use the same semicircle for the raised
// panels and the stone order, with the hinges below the imposts.
function gardenGate(f,width){
  const stone='#c9b99c',pale='#dacbb0',wood='#97653a',iron='#373029'
  const radius=1.055,spring=2.23,head=3.84
  const sill=gradedSill(f,0,2.45,.076,.72),drop=.105-sill
  f.block(0,0,width,.58,false)
  f.box(0,1.48,-.09,width,4.66,.41,material('ashlar',stone))
  f.box(0,head,0,width+.14,.18,.74,stone)
  f.box(0,head+.13,0,width+.26,.105,.83,pale)
  f.box(0,sill-.114,.39,2.45,.228,.74,stone)
  const panel=new Color('#82502e'),quad=mouldings(f)
  const arc=archPath(0,spring,radius,radius,false,18)
  for(let i=1;i<arc.length;i++){
    const [x,y]=arc[i-1],[u,v]=arc[i]
    quad(panel,[x,spring,.135],[u,spring,.135],[u,v,.135],[x,y,.135])
  }
  const face=placed(f,0,.146,0,0)
  hoodMould(face,{spring,radius:radius+.087,rise:radius+.087,drop:spring-sill+.12,thickness:.186,colour:pale})
  f.box(0,3.413,.29,.224,.326,.206,stone)
  const pier=width/2-.324
  for(const k of [-1,1]){
    const x=k*pier
    f.box(x,1.55,.021,.628,4.34,.623,stone)
    const pitch=(3.75-sill)/15
    for(let i=0;i<15;i++)f.box(x,sill+(i+.5)*pitch,.319,.65,pitch-.029,.156,i%3?stone:pale)
    f.box(x,sill-.12,.296,.69,.243,.192,stone)
    f.box(x,3.776,.114,.76,.147,.761,pale)
    f.box(k*1.158,spring,.241,.277,.112,.261,stone)
    f.box(k*.529,1.098-drop/2,.128,1.046,2.256+drop,.051,'#724625')
    for(let i=0;i<3;i++){
      const u=k*(.202+.325*i)
      for(const [y,h] of [[.56-.65*drop,.72+.7*drop],[1.614-.15*drop,.91+.3*drop]])
        f.box(u,y,.166,.244,h,.048,wood)
    }
    for(let i=0;i<4;i++){
      const u=.041+.321*i,h=Math.sqrt(radius*radius-u*u)
      f.box(k*u,spring+h/2,.169,.056,h,.067,wood)
    }
    for(const y of [.135-drop,1.025-.3*drop,2.163])f.box(k*.53,y,.17,1.033,.105,.077,wood)
    f.box(k*.579,2.166,.217,.907,.044,.04,iron)
    f.box(k*.037,1.18-drop/2,.184,.049,2.27+drop,.058,wood)
  }
  f.box(-.135,1.04-.3*drop,.222,.177,.069,.044,iron)
}
