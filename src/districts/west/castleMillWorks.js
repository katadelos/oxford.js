import {Color,Shape,ExtrudeGeometry} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {west} from './castleMillPlan.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stockLoft,stockSection} from '../../architecture/geometry/stock.js'
import {brickFace} from '../../architecture/masonry/brickwork.js'
import {gableFace,wallInfill} from '../../architecture/gable.js'
import {face,pi,sides,run} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {site} from '../../core/site.js'
import {facade} from '../../core/facade.js'
import {placed,retain} from '../../core/placement.js'
import {bearing,millPoint,eastRace} from './castleMillRace.js'

const period='July 1907',yard=-5.90,eaves=9.12,rise=2.16
const brick=material('brick','#a57655'),returnBrick=material('brick','#aa8162')
const foot=material('rubble','#8e826c'),quoins=material('ashlar','#c9b795')
const metal=material('iron','#38352e'),wood=material('wood','#73553f'),board=material('wood','#867157')
const tar=material('wood','#3e332b'),slate=material('slate','#666467')
const paint=material('paint','#d0c2a7'),woodPaint=material('paint',wood.tint),glass=material('glass','#2f3736')
const source='OHC POX0582104 OS 1876, Taunt POX0102438 July 1907, POX0102494 and POX0102483 1901, POX0089619 1903, POX0086995.'
const inferred='Lost building. Scale from quay and tower. Slate and brick tones, inner structure, covered headrace and gear inferred.'

// Oxford City Council, Modern Oxford 1800–1950, p.51: corn until 1929.
// July 1907 shows loading doors folded back and a flat timber floor
// projecting into the angle. No projecting penthouse or outside wheel.
// Four ledges on the cart doors, three on the loft door. A diagonal
// shows on the right cart leaf. Infer board edges, bolts and straps.
const planking=stockLoft('castle-mill-plank',[-.5,.5].map(y=>
  [[-.5,-.5],[.5,-.5],[.5,.36],[.49,.448],[.468,.5],[-.48,.5],[-.5,.38]]
    .map(([x,z])=>[x,y,z])))(board)
const ledge=stockSection('castle-mill-ledge',[[-.5,-.5],[.44,-.5],[.5,-.467],[.5,.423],[.29,.5],[-.5,.5]])(wood)
const brace=stockLoft('castle-mill-brace',[-.5,.5].map(z=>
  [[-.5,-.5,z],[-.29,-.5,z],[.5,.5,z],[.29,.5,z]]))(wood)
const rubbed=['#87513c','#995e41'].map(c=>reliefColour(c,'brick'))
const pointing=reliefColour('#997964','render')
function folded(f,x,y,w,h,angle=0,cart=false){
  const leaf=retain(face(f,x,.154,angle),'mill-shutter')
  leaf.box(0,y,0,w,h,.078,wood)
  const n=Math.ceil(w/.185)
  for(let i=0;i<n;i++)leaf.box(((i+.5)/n-.5)*w,y,.045,w/n-.009,h-.025,.036,planking)
  for(const k of cart?[-1,-1/3,1/3,1]:[-1,0,1]){
    const v=y+k*h*.378
    leaf.box(0,v,.09,w-.021,.116,.061,ledge)
    if(Math.abs(k)===1){
      leaf.box(0,v,.123,w*.74,.048,.026,metal)
      for(const u of [-.31,0,.31])leaf.cyl(u*w,v,.136,.012,.01,.008,metal,8,0,pi/2)
    }
  }
  // Each end seats against a ledge. Set out the same diagonal across
  // all three fields, the two intermediate ledges left full depth.
  if(cart&&angle>0)for(const i of [-1,0,1])
    leaf.box(i*w*.293,y+i*h*.252,.088,w*.307,h*.252-.116,.054,brace)
}

function light(f,id,x,level,w=1.47,state='glass'){
  const top=level===2,y=[1.85,4.88,8.22][level],h=top?1.39:1.58
  const opening={id,x,y,width:w,height:h,kind:top?'fixed':'segmental',
    lights:w>2?6:4,rows:3,bars:0,rise:top?0:.146,trim:paint,glass}
  if(state==='blind'||state==='boarded'){
    f.opening(opening,()=>{
      f.box(x,y,-.127,w,h,.062,state==='blind'?brick:wood)
      if(state==='boarded')for(const k of sides)folded(f,x+k*w/4,y,w/2-.018,h-.03)
      f.box(x,y-h/2,.019,w+.13,.09,.26,quoins)
    })
  }else{
    f.opening(opening)
    if(state==='open')for(const k of sides)folded(f,x+k*w*.75,y,w*.5-.04,h-.063,k*.15)
  }
  if(!top){
    // Thin fan of gauged bricks over a shallow segment, no stone imposts.
    const quad=mouldings(f),n=w>2?17:11
    const edge=(t,d,z)=>[x+t*(w/2+.071+d*.3),y+h/2-.146*t*t+d,z]
    for(let j=0;j<n;j++){
      const wedge=(z,gap=0)=>{
        const a=(j+gap)*2/n-1,b=(j+1-gap)*2/n-1
        return [edge(a,0,z),edge(b,0,z),edge(b,.195,z),edge(a,.195,z)]
      }
      quad(pointing,...wedge(.024))
      brickFace(quad,rubbed[j%2],wedge(.034,.026),wedge(-.005,.012))
    }
  }
}

// S-shaped through-ties at the floor line, POX0102483.
function tie(f,x,y){
  const anchor=retain(f,'mill-tie')
  anchor.box(x,y,.067,.16,.18,.104,metal)
  const pts=[[-.32,.36],[-.32,.5],[-.19,.58],[-.057,.54],[.001,.4],[0,-.4],[.06,-.54],[.19,-.58],[.32,-.5],[.32,-.36]]
  for(let j=1;j<pts.length;j++){
    const [u,v]=pts[j-1],[U,V]=pts[j]
    anchor.beam(x+u,y+v,.114,x+U,y+V,.114,.054,metal)
  }
}

function loading(f){
  const x=-3.33,hoist=retain(f,'mill-hoist')
  for(const [id,y,w,h] of [['cart',.045,2.95,2.69],['loft',3.16,1.38,2.39]]){
    f.aperture({x,width:w,base:y,top:y+h,part:id})
    f.part(id,{kind:'entrance',x,y:y+h/2,width:w,height:h})
    f.box(x,y+h+.097,.026,w+.36,.194,.26,wood)
    for(const k of sides){
      f.box(x+k*(w/2-.064),y+h/2,-.02,.124,h,.26,board)
      if(id==='cart'||k<0)folded(f,x+k*w*.739,y+h/2,w*.495,h-.055,k*.11,id==='cart')
    }
  }
  f.part('hoist',{kind:'hoist',x,y:4.68,z:.87,width:3.11,height:4.33,depth:1.97})
  for(let j=0;j<8;j++)hoist.box(x,3.11,.183*j+.074,3.01,.1,.176,board)
  for(const k of sides){
    const u=x+k*1.31
    hoist.box(u,2.95,.622,.159,.214,1.74,wood)
    hoist.beam(u,2.26,.012,u,2.86,1.16,.13,wood)
  }
  hoist.box(x,6.31,.88,.159,.201,2.28,tar)
  hoist.beam(x,5.79,0,x,6.26,1.26,.12,tar)
  hoist.cyl(x,6.13,1.82,.178,.178,.117,metal,12,pi/2)
  hoist.beam(x,6.13,1.99,x,3.67,1.99,.034,'#a88861')
  hoist.beam(x,3.67,1.99,x+.13,3.59,1.99,.045,metal)
  hoist.beam(x+.13,3.59,1.99,x+.18,3.7,1.99,.045,metal)
}

function tailrace(s){
  // 1930 clearance photographs POX0106712/13 show a segmental barrel,
  // solid pier between the races and the square-headed side sluice.
  const spring=-1.04,rise=.64,half=1.74
  const {intrados}=jointedArch(face(s,0,4.2),{width:2*half,spring,rise,base:-2.1,key:false,band:.242,depth:.35,
    rows:4,count:19,palette:['#92765d','#9e7559','#93624c'].map(c=>reliefColour(c,'brick'))})
  const arch=new Shape()
  arch.moveTo(-half,0)
  for(const [x,y] of intrados)arch.lineTo(x,y)
  arch.lineTo(half,0)
  arch.closePath()
  const {vertices,pose}=wallInfill(s,foot)
  const crown=new ExtrudeGeometry(arch,{depth:11.2,bevelEnabled:false})
  crown.translate(0,0,-7.035).applyMatrix4(pose)
  vertices.push(...crown.attributes.position.array)
  for(const [a,b,d] of [[-13.75,-half,7],[half,2.15,7],[2.15,7,17],[10,11.9,17]])
    s.box((a+b)/2,-1.08,d/2-7,b-a,2.16,d,foot)
  s.box(8.5,-.15,1.5,3,.30,17,wood)
  // The arched race continues beneath the cart standing. Its paving
  // runs into the loading doorway without stepping across open water.
  s.box(-2.87,-1.075,2.1,2.26,2.15,4.2,foot)
  s.box(1.945,-1.075,2.1,.41,2.15,4.2,foot)
  s.box(-.925,-.042,2.1,6.15,.108,4.2,'#ac9a80')
  s.box(-.925,.416,4.095,6.15,.816,.226,brick)
  s.box(-.925,.846,4.095,6.15,.084,.289,foot)
  s.obstacle(-.925,4.095,6.15,.26)
}

function ranges(s){
  const outline=[[-13.75,0],[2.15,0],[2.15,10],[11.9,10],[11.9,-7],[-13.75,-7]]
  const model=building(s,{id:'castle-mill/works',period,source,inferred,width:25.65,depth:17,eaves,
    wall:brick,roof:{rise,cover:slate},outline:outline.map(p=>millPoint(...p))})
  s.footprintPolygon(outline)
  s.obstacle(-5.8,-3.5,15.9,7)
  s.obstacle(7.025,1.5,9.75,17)
  tailrace(s)
  // A hollow corner behind the two open loading doors.
  s.box(-5.72,eaves/2,-3.5,15.74,eaves,6.68,brick)
  s.box(7.025,eaves/2,-3.42,9.43,eaves,6.84,returnBrick)
  s.box(7.025,eaves/2,7,9.43,eaves,5.68,returnBrick)
  s.box(9.66,eaves/2,2.08,4.16,eaves,4.16,tar)
  for(const y of [1.56,4.58])for(const z of [.21,1.6,3.47])s.box(6.09,y,z,.21,3.07,.24,wood)
  for(const y of [.011,3.016,6.11,eaves-.1])s.box(4.945,y,2.08,5.27,.18,4.16,tar)
  const yardFace=model.elevation('front',face(s,-5.8,0),{width:15.9,skin:true})
  // Keep the 195 mm return between the cart entrance and the yard,
  // including the short lift between window head and door lintel.
  const loadingFace=model.elevation('loading',face(s,2.15,5,-pi/2),{width:10,wall:returnBrick})
  loadingFace.cut=facade(retain(loadingFace,'mill-loading-wall'),loadingFace.w,eaves,0,returnBrick)
  const rear=model.elevation('head',face(s,-.925,-7,pi),{width:25.65,skin:true})
  const side=model.elevation('east',face(s,11.9,1.5,pi/2),{width:17,skin:true,wall:returnBrick})
  const west=face(s,-13.75,-3.5,-pi/2)
  gableFace(west,{width:7,base:0,eaves,rise,wall:brick})
  const street=model.elevation('street',west,{width:7,top:eaves+rise})
  for(const k of sides){
    const x=7.025+k*2.4375,g=face(s,x,10)
    gableFace(g,{width:4.875,base:0,eaves,rise,wall:returnBrick})
    const f=model.elevation(k<0?'west-gable':'east-gable',g,{width:4.875,top:eaves+rise,wall:returnBrick})
    f.opening({id:'loft',x:0,y:eaves+.71,width:.92,height:1.26,kind:'fixed',lights:2,rows:3,trim:woodPaint,glass})
    for(const t of sides){
      f.beam(t*2.414,eaves,.056,0,eaves+rise,.056,.115,tar)
      f.box(t*.6,eaves+.744,.051,.12,1.488,.11,wood)
    }
    f.box(0,eaves,.057,4.85,.134,.128,tar)
    for(const u of k<0?[-1.08,1.26]:[-.51])
      f.opening({id:'vent-'+u,kind:'fixed',x:u,y:4.98,width:.81,height:.77,lights:2,rows:2,trim:woodPaint,glass})
    if(k<0)f.door({id:'tail',x:.82,width:1.29,height:2.31,kind:'boarded',paint:tar,trim:wood,sill:.015})
  }
  // South yard face counted left to right on POX0102494. Blank brick
  // over the wide light, a blocked stack in bay 3, shutters in bay 5.
  for(const [i,x] of [-5.84,-2.53,.46,3.75,6.42].entries()){
    if(i===1)yardFace.door({id:'hatch',x,width:1.68,sill:.027,height:2.54,kind:'boarded',paint:tar,trim:wood})
    else light(yardFace,'meal-'+i,x,0,i===0?2.58:1.49,i>=3?'boarded':'glass')
    if(!i)continue
    light(yardFace,'stone-'+i,x,1,1.41,i===2?'blind':i===1?'open':'glass')
    light(yardFace,'bin-'+i,x,2,1.38,i===2?'blind':'glass')
  }
  tie(yardFace,2.17,5.19)
  loading(loadingFace)
  for(const [i,x] of [.19,2.92].entries()){
    for(const level of [0,1,2])light(loadingFace,'return-'+level+'-'+i,x,level,1.41,i===0&&!level?'boarded':'glass')
    tie(loadingFace,x-1.34,5.13)
  }
  light(loadingFace,'loft-over-stage',-3.33,2,1.19)
  for(const x of [-5.83,-1.35,3.21,7.63])for(const j of [1,2])light(rear,'race-'+x+'-'+j,x,j,1.31)
  for(const x of [-4.73,.14,4.76])light(side,'high-'+x,x,2,1.27)
  for(const j of [1,2])light(street,'lane-'+j,-.38,j,1.24)
  for(const x of [2.15,11.9])for(let i=0;i<19;i++){
    const w=i%2?.53:.29,d=i%2?.29:.53
    s.box(x+(x<7?1:-1)*(w/2-.031),.24+i*.48,10.031-d/2,w,.466,d,quoins)
  }
  roofPlanes(s,{wings:[{x:-4.62,z:-3.5,y:eaves+.086,width:18.52,depth:7.21,rise},
    ...[4.5875,9.4625].map(x=>({x,z:1.5,y:eaves+.086,yaw:pi/2,width:17.21,depth:4.875,rise}))],
    colour:'#777575',thickness:.116})
  for(const f of [yardFace,loadingFace,rear,side])f.box(0,eaves-.105,.072,f.w,.112,.153,metal)
  for(const [x,z] of [[7.025,10.12],[-13.65,.126],[11.5,-7.13]])
    s.cyl(x,eaves/2-.122,z,.061,.061,eaves-.075,metal,8)
}

export function castleMillWorks(){
  const base=site(0,0,...millPoint(0,0),bearing)
  const s=placed(base,0,0,0,yard-base.datum)
  ranges(s)
  headrace(s)
  quay(s)
}

// POX0089619, 1903. The two shuttered openings, flue and open side
// of the shed distinguish the head of the races from the tail. Mechanism
// inside unrecorded. Recess the floats upstream of the masonry barrel.
function headrace(s){
  const p=face(s,0,-18,pi),depth=11
  const b=building(p,{id:'castle-mill/sluice',period,source,inferred,width:8.2,depth,eaves:3.18,
    wall:board,roof:{rise:1.04,cover:slate}})
  const f=b.elevation('front',p,{base:0,skin:true})
  p.block(0,-depth/2,8.2,depth)
  for(const k of sides){
    const x=2.82*k
    f.opening({id:k<0?'left':'right',kind:'fixed',x,y:1.85,width:1.34,height:1.29,lights:3,rows:4,trim:woodPaint})
    p.box(k*3,-1.045,-5.5,2.2,2.09,11,foot)
    p.box(k*4.04,1.51,-5.56,.12,3.18,10.88,board)
    for(let j=0;j<17;j++)p.box(k*4.102,.117+j*.183,-5.56,.044,.055,10.88,wood)
  }
  for(let j=0;j<17;j++)f.course({y:.117+j*.183,z:.014,height:.054,depth:.04,material:wood,assembly:'sluice-boards'})
  f.door({id:'sluice-door',x:.44,width:1.37,sill:.035,height:2.62,kind:'boarded',paint:tar,trim:wood})
  for(const x of [-3.98,-1.88,1.88,3.98]){
    p.box(x,1.55,-.16,.17,3.1,.176,wood)
    p.box(x,-.11,-5.5,.19,.23,11,tar)
  }
  p.box(0,-.027,-2.57,8.2,.17,5.14,wood)
  p.box(0,-.027,-10.27,8.2,.17,1.46,wood)
  for(const k of sides)p.box(k*2.96,-.027,-7.34,2.28,.17,4.4,wood)
  p.box(0,3.13,-.12,8.39,.19,.23,tar)
  const struts=retain(p,'mill-sluice-frame')
  p.box(-3.04,3.77,-5.5,15.04,.14,11.44,slate,0,0,-.096)
  const closure=mouldings(p,640)
  closure(reliefColour(board),[-4.1,3.17,-.04],[4.1,3.17,-.04],[4.1,3.105,-.04],[-4.1,3.893,-.04])
  p.box(-4.039,3.488,-5.5,.136,1.061,10.91,board)
  for(const z of [-.12,-5.38,-10.8]){
    struts.box(-10.05,2.1,z,.172,4.38,.172,wood)
    struts.box(-7.13,3.93,z,6.36,.22,.16,tar,0,-.096)
    struts.beam(-10.05,2.91,z,-8.89,4.04,z,.161,wood)
    p.box(-7.08,-.012,z,6.11,.176,.25,wood)
  }
  for(let j=0;j<13;j++)p.box(-7.11,.106,-.12-.166*j,6.04,.104,.155,board)
  p.cyl(1.23,6.17,-2.14,.139,.169,5.73,metal,12)
  for(const y of [3.54,6.33,8.98])struts.cyl(1.23,y,-2.14,.209,.209,.143,metal,12)
  // Recessed breast wheel, radial spokes and twin hoops. Its pit is
  // screened by the head gate, only the sill shows from the lower race.
  const wheel=face(s,0,-10.61)
  const n=20,r=1.85,h=.35
  const rim=(x,i)=>[x,h+r*Math.cos(i*2*pi/n),r*Math.sin(i*2*pi/n)]
  for(let i=0;i<n;i++){
    const [,y,z]=rim(0,i)
    wheel.box(0,y,z,2.93,.355,.114,wood,0,0,2*pi*i/n)
    for(const k of sides){
      const x=k*1.33
      wheel.beam(...rim(x,i),...rim(x,i+1),.135,tar)
      if(i%4===0)wheel.beam(x,h,0,...rim(x,i),.17,wood)
    }
  }
  wheel.cyl(0,h,0,.192,.192,4.26,metal,12,pi/2)
  const sluice=retain(s,'mill-sluice')
  for(const [x,w,z] of [[0,3.89,-17.4],[8.52,3.32,-12.3]]){
    for(const k of sides){
      const u=x+k*w/2
      s.box(u,-.46,z,.24,3.13,.3,wood)
      s.box(u,-.71,z-.23,.115,1.9,.118,metal)
    }
    s.box(x,.981,z,w+.48,.212,.251,tar)
    s.box(x,-.52,z,w,1.07,.16,wood)
    for(let j=0;j<5;j++)s.box(x,-.938+j*.213,z-.095,w,.039,.025,tar)
    sluice.cyl(x,.71,z,.067,.067,2.09,metal,8)
    sluice.box(x,1.77,z,.76,.058,.066,metal)
  }
}

// Extend the limestone footings below the level of both races. The
// angled downstream nose, little tree platform, low walled yard and
// narrow shed against the prison side occur together in POX0102483.
function quay(s){
  const edge=(a,b,y,rail=false)=>{
    const l=run(...a,...b),h=y-l.datum
    l.box(0,h-1,0,l.w+.042,2,.4,foot)
    for(let j=0,n=Math.ceil(l.w/1.04);j<n;j++)
      l.box(((j+.5)/n-.5)*l.w,h+.05,0,l.w/n-.012,.122,.48,quoins)
    if(rail){
      l.box(0,h+.504,0,l.w,.827,.32,brick)
      l.box(0,h+.958,0,l.w+.04,.108,.368,foot)
      l.obstacle(0,0,l.w,.37)
    }
  }
  for(let j=1;j<eastRace.length;j++){
    if(j===3||j===4)continue
    edge(eastRace[j-1],eastRace[j],j<3?-5.78:-6.33)
  }
  edge(west[17],millPoint(-5,-7),-5.82,true)
  edge(millPoint(-4,4.2),west[19],-6.02,true)
  edge(millPoint(2.26,10.11),millPoint(3.05,14.83),-6.43)
  edge(millPoint(3.05,14.83),millPoint(6.72,14.83),-6.43)
  edge(millPoint(6.72,14.83),millPoint(6.86,10),-6.43)
  s.box(4.88,-1.06,12.37,3.84,1.11,4.74,foot)
  for(let j=0;j<3;j++)s.box(5.42,-.13-j*.185,10.16+j*.36,1.75,.21,.4,quoins)
  // The survey walk turns away from the channel before the west gable.
  // Close the wedge from the street to the headrace, and its counterpart
  // on the prison side of the tail. No public crossing here.
  const q=site(-80,380,-80,380)
  const cap=mouldings(q,1600)
  const panel=(h,...points)=>cap(new Color('#9f8b70'),...points.map(([x,z])=>[x,h-q.datum,z]))
  panel(-5.83,west[17],[-97.45,372],millPoint(-13.75,-7),millPoint(-5,-7))
  panel(-5.93,millPoint(-4,0),millPoint(-4,4.2),west[19])
  panel(-6.36,eastRace[4],eastRace[5],[-64,390],[-64,383])
  panel(-6.36,eastRace[5],eastRace[6],[-64,397],[-64,390])
  panel(-6.36,eastRace[6],eastRace[7],[-71.8,397.48],[-64,397])
  panel(-5.88,eastRace[0],eastRace[1],[-76,360],[-86.2,356.8])
  panel(-5.88,eastRace[1],eastRace[2],[-72,368],[-76,360])
  const from=[-69.57,391.88],to=[-68.91,386.98],r=run(...from,...to)
  const frame=placed(r,0,0,0,-6.37-r.datum)
  frame.w=r.w
  const {front,ends}=streetRange({id:'castle-mill/east-shed',period,source,
    inferred:'Low east bank shed, POX0102483. Width of return and east side access inferred.',
    depth:3.23,eaves:2.59,wall:foot,roof:{rise:.92,cover:slate},gableEnds:sides},frame)
  front.opening({id:'grille',kind:'fixed',x:-.92,y:1.69,width:.63,height:.98,lights:2,rows:3,trim:woodPaint})
  ends[1].door({id:'door',width:1.16,sill:.038,height:2.14,kind:'boarded',paint:tar,trim:board})
}
