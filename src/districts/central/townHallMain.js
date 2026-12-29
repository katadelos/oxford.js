import {placed,retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {gableFace} from '../../architecture/gable.js'
import {face,gradedSill,groundLevel,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {wallOpening,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {brickFace,flatArch} from '../../architecture/masonry/brickwork.js'
import {sill} from '../../architecture/classical/portico.js'
import {arcSteps,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {eavesGutter,fallPipe,pipeSocket,pipeShoe} from '../../architecture/roofs/eavesIron.js'
import {downpipe,flashing} from '../../architecture/roofs/rainwater.js'
import {greatRoof} from './townHallMainRoof.js'

// Hare's first-floor hall over the Parade Room. The Builder, 9 July
// 1892 (Norbury, Oxoniensia LXV, figs 4–5) is a competition plan. In
// particular count the actual bays on the two long walls, not the
// supports of the proposed galleries. Keevill, Conservation Plan §3.7.2
// locates the Drill Corridor under the west end and the open light well.
const brick=material('brick','#955544'),dress=material('ashlar','#c9b798')
const lime=material('render','#d5c9ac')
const red=reliefColour('#a85943','brick'),cream=material('paint','#dcd5bf')
const lead=material('lead','#767677'),iron=material('iron','#373a37')
const pane=reliefColour('#485453'),white=reliefColour(cream)
const width=Math.hypot(427.46-393.61,353.84-349.37),depth=17.76
const end=.24,leaf=.30,base=-3.21,run=width-2*end
const bays=run-9.18,bay=bays/6,step=1.78
const ridge=22.55,fall=.99,eaves=ridge-fall*depth/2,deck=12.47
const weather=profile(-.27,0).projection(.303).drip(.019,.008)
  .projection(.023).fillet(.095).weather(.183,.039).line(-.132,-.023).points

// Thin painted iron in the service courts. On each head the intrados,
// bed joints, rebate and ends of the glazing bars use one radius. Keep
// the short lights behind the galleries distinct from the tall ones
// lighting the Parade Room below. Bar sections and ironwork inferred.
function yardLight(f,id,x,bottom,span,h,lights,rows,rise,finish=brick){
  const r=span/2,head=bottom+h,R=(r*r+rise*rise)/(2*rise),centre=head-R
  const angle=Math.asin(r/R),n=2*arcSteps(R,angle,.0008)
  const arc=(a,d)=>[(R+d)*Math.sin(a),centre+(R+d)*Math.cos(a)]
  const curve=d=>{
    const a=Math.asin((r+d)/(R+d))
    return samples(n,t=>arc((2*t-1)*a,d))
  }
  const contour=d=>[[-r-d,bottom-d],...curve(d),[r+d,bottom-d]]
  const g=face(f,x,0)
  f.opening({id,kind:'segmental',x,y:(bottom+head)/2,width:span+.08,height:h+.08,
    rise,lights,rows,bars:rows-1,trim:cream},()=>{
    const layers=[[0,0],[.118,0],[.133,-.014],[.236,-.014],[leaf,.008]]
      .map(([depth,d])=>({depth,cut:contour(d)}))
    const {draw}=wallOpening(g,{width:span+.08,base:bottom-.04,top:head+.04,
      depth:leaf,layers,front:finish,lining:finish,range:1600})
    stoneTrace(glassFaces(g,1600)).plane(pane,-.201,contour(-.024))
    const frame=[[-.041,-.213],[-.041,-.192],[-.028,-.18],[-.028,-.158],
      [-.021,-.151],[.003,-.151],[.003,-.213]]
    section([[-r,bottom],...curve(0),[r,bottom]],frame,(...points)=>draw(white,...points))
    const putty=[[-.028,-.206],[-.028,-.197],[-.015,-.185],[-.015,-.161],
      [-.011,-.157],[.011,-.157],[.015,-.161],[.015,-.185],[.028,-.197],[.028,-.206]]
    function bar(a,b){section([a,b],putty,(...points)=>draw(white,...points))}
    bar([-r,bottom+.019],[r,bottom+.019])
    for(let i=1;i<lights;i++){
      const u=span*i/lights-r
      bar([u,bottom+.034],[u,centre+Math.sqrt((R-.025)**2-u*u)])
    }
    for(let i=1;i<rows;i++){
      const y=bottom+(h-rise/2)*i/rows
      for(let j=0;j<lights;j++)bar([j*span/lights-r+.013,y],[(j+1)*span/lights-r-.013,y])
    }
    const count=2*Math.round(R*angle/.076)+1,joint=.003/R
    for(let i=0;i<count;i++){
      const a=(2*i/count-1)*angle+joint,b=(2*(i+1)/count-1)*angle-joint
      const block=[[a,0],[b,0],[b,.215],[a,.215]]
      const ring=z=>block.map(([v,d])=>[...arc(v,d),z])
      brickFace(draw,finish===lime?lime:red,ring(.008),ring(-.004))
    }
    sill(g,{width:span+.19,y:bottom,height:.117,projection:.106,colour:dress})
    g.box(0,bottom+.012,-.119,span,.033,.159,cream,0,0,.13)
  })
}

function casement(f,id,x,bottom,w,h,lights,rows){
  f.opening({id,x,y:bottom+h/2,width:w,height:h,lights,rows,kind:'casement',
    trim:cream,sill:dress})
}

function drill(f,x){
  const foot=gradedSill(f,x,2.15,.199)
  f.door({id:'drill-corridor',x,width:1.83,height:2.68,sill:foot,z:-.125,
    fanlight:'square',fanHeight:.67,paint:'#534131',trim:'#877358',kind:'boarded',paired:true})
  flatArch(f,{width:1.83,positions:[{x,y:foot+3.35}],field:brick,brick:red})
  f.box(x,foot-.241,-.005,2.15,.464,.36,dress)
  for(const k of sides){
    const u=x+k*.815
    f.box(u,foot+.205,-.087,.169,.337,.018,iron)
    for(const i of sides)for(const j of sides)f.ball(u+i*.056,foot+.205+j*.135,-.077,.008,.008,.008,iron)
  }
}

// The two narrow flights in the eastern block do not share levels with
// the gallery. The stagger at the drain is particularly clear from the
// High Street yards. The lowest south openings are conjectural.
function stair(f,k,station){
  const x=u=>station(bays+u)
  for(const u of [2.92,6.58])casement(f,'stair-top-'+u,x(u),10.82,1.62,2.29,3,2)
  casement(f,'landing',x(3.8),8.69,1.58,1.19,3,2)
  casement(f,'stair-upper',x(5.93),8.62,.57,1.28,1,2)
  casement(f,'landing-lower',x(2.13),5.17,1.62,1.39,3,2)
  for(const u of [4.11,5.93])casement(f,'stair-lower-'+u,x(u),5.21,.57,1.32,1,2)
  if(k>0){
    // The Ebor boundary wall meets the south range at 3.84 m. Leave
    // bearing for its coping beyond the last light in the police yard.
    yardLight(f,'south-room',x(2.07),1.42,2.48,2.03,4,2,.136)
    yardLight(f,'yard-store',x(6.87),1.86,1.58,1.59,3,2,.121)
  }else{
    yardLight(f,'north-room',x(2.72),1.42,3.31,2.03,6,2,.136)
    f.door({id:'escape',x:x(6.96),width:1.22,sill:gradedSill(f,x(6.96),1.42,.129),height:2.46,
      paint:'#54372a',trim:'#8a765a',kind:'boarded'})
  }
  const lip=eaves-.345
  eavesGutter(f,run-bays,lip,.25,x((run-bays)/2))
  fallPipe(f,x(5.02),lip,groundLevel(f,x(5.02))+.055,.25)
}

function gutterWalk(f,clerestory,k,station){
  const x=station(bays/2),lip=eaves+step*fall-.345
  // The parapet conceals a narrow lead-lined walk along the upper
  // lights. Cast shoes discharge on that walk. Hopper heads below
  // straddle the outlets rather than the centres of the windows.
  f.box(x,(deck+12.99)/2,-.128,bays,12.99-deck,.256,brick)
  course(f,dress,[[x-bays/2,12.99,0],[x+bays/2,12.99,0]],weather)
  f.box(x,deck+.014,-(step+.25)/2,bays,.032,step-.25,lead)
  for(let i=0;i<30;i++)f.box(station((i+.5)*bays/30),deck+.042,-(step+.25)/2,.038,.038,step-.25,lead)
  for(const z of [-.253,-step])f.box(x,deck+.069,z,bays,.138,.016,lead)
  eavesGutter(clerestory,bays,lip,.249)
  for(const j of [1,3,5]){
    const u=station(j*bay)
    fallPipe(clerestory,k*((j-3)*bay+.532),lip,deck+.03,.249)
    if(k>0&&j===3)continue
    const shoe=groundLevel(f,u,.28)+.238
    downpipe(f,{path:[[u,12.06,.339],[u,11.75,.339],[u,11.57,.223],[u,shoe,.223]],colour:iron})
    f.box(u,12.375,.215,.154,.084,.242,lead)
    const pipe=retain(f,'service-yard-pipe')
    for(let i=0;i<6;i++)pipeSocket(pipe,u,shoe+.2+i*(11-shoe)/6,.223,.055,iron)
    pipeShoe(pipe,u,shoe,.223,.055,iron)
  }
}

function longWall(model,s,k){
  const side=k===1?'south':'north'
  const station=u=>k*(u-run/2)
  const f=face(s,0,k===1?0:-depth,k===1?0:pi)
  // The two bays opposite the cells have a pale finish in the Earth
  // elevation. Its date is uncertain. Stop it against the piers on
  // either side of Lightwell A (Keevill, Gazetteer 31).
  const left=station(bay),right=station(3*bay)
  function lightwell(x,y,z,w,h,d){
    const a=x-w/2,b=x+w/2,l=Math.max(a,left),r=Math.min(b,right)
    if(l>=r)return f.box(x,y,z,w,h,d,brick)
    if(l>a+.001)f.box((a+l)/2,y,z,l-a,h,d,brick)
    f.box((l+r)/2,y,z,r-l,h,d,lime)
    if(b>r+.001)f.box((r+b)/2,y,z,b-r,h,d,brick)
  }
  f.cut=facade(f,run,eaves,base,k>0?lightwell:brick,leaf)
  f.cut(station(bays/2),(deck+eaves)/2,bays,eaves-deck)
  const wall=model.elevation(side,f,{width:run,base})
  const high=face(wall,station(bays/2),-step)
  high.cut=facade(high,bays,eaves+step*fall,deck,brick)
  const clerestory=model.elevation(side+'-clerestory',high,
    {width:bays,base:deck,top:eaves+step*fall})
  for(let j=0;j<6;j++){
    const x=station((j+.5)*bay)
    const u=k*(j-2.5)*bay
    casement(clerestory,'high-'+j,u,13.06,1.72,2.01,3,1)
    if(j){
      const p=station(j*bay)
      high.box(k*(j-3)*bay,13.911,.086,.63,2.882,.227,brick)
      high.box(k*(j-3)*bay,12.928,.37,.678,.915,.48,brick)
      high.box(k*(j-3)*bay,13.489,.378,.73,.103,.61,dress,0,0,.38)
      if(k<0||j!==3)wall.box(p,(base+12.35)/2,.053,.328,12.35-base,.144,k>0&&j<=2?lime:brick)
    }
    if(k===1&&j===3)continue // the cross range returns into this bay
    const finish=k>0&&x>left&&x<right?lime:brick
    if(k===1&&j===0)drill(wall,x)
    else if(j===0||j===5)yardLight(wall,'lower-'+j,x,1.33,2.19,3.11,3,3,.256)
    else yardLight(wall,'parade-'+j,x,1.93,2.87,2.04,4,2,.192,finish)
    yardLight(wall,'gallery-'+j,x,6.74,1.51,1.13,3,1,.094,finish)
    yardLight(wall,'upper-'+j,x,10.65,1.51,.99,3,1,.103,finish)
  }
  gutterWalk(wall,clerestory,k,station)
  wall.course({y:.43,height:.154,depth:.166,z:-.014,material:dress})
  stair(wall,k,station)
}

// Looking back from the Wheatsheaf yards the middle of this end is
// almost blank above the changing rooms: the organ stood against it.
// A single eye under a stringed brick apex, well above the small sashes.
function oculus(f,y){
  f.opening({id:'organ-loft-eye',x:0,y,width:1.48,height:1.48,kind:'fixed',lights:1,rows:1},()=>{
    const g=placed(f,0,0,0,y)
    const r=.664,n=arcSteps(r,2*pi,.0007)
    const ring=a=>samples(n,t=>[a*Math.sin(2*pi*t),a*Math.cos(2*pi*t)],true)
    const {draw}=wallOpening(g,{width:1.48,base:-.74,top:.74,depth:end,
      layers:[[0,r],[.028,r-.028],[.121,r-.028],[.144,r-.052],[end,r-.052]]
        .map(([depth,a])=>({depth,cut:ring(a)})),front:brick,lining:dress})
    stoneTrace(glassFaces(g,1600)).plane(pane,-.181,ring(r-.049))
    const lip=profile(.59,-.17).fillet(.143).line(.016,.018).fillet(.049)
      .astragal(.009).projection(.083).weather(.003,.013).line(.017,-.026).fillet(-.026)
    sweep(g,dress,ring(r).map(([x,v])=>[x,v,0]),
      lip.points.map(([a,z])=>[r-a,z]),{loop:true,up:[0,0,1]})
    for(let i=0;i<65;i++){
      const at=(u,d)=>[d*Math.sin(u),d*Math.cos(u)]
      const a=2*pi*i/65+.004,b=2*pi*(i+1)/65-.004
      const joint=z=>[at(a,.715),at(b,.715),at(b,.936),at(a,.936)].map(p=>[...p,z])
      brickFace(draw,red,joint(.007),joint(-.009))
    }
    for(const u of [-.303,0,.303]){
      const h=Math.sqrt(.6**2-u**2)
      g.box(u,0,-.158,.03,h*2,.044,iron)
    }
    g.box(0,0,-.135,1.21,.027,.043,iron)
  })
}

function gable(model,s,k){
  const a=depth/2,foot=eaves+.224,peak=ridge+.224
  const plane=face(s,k*width/2,-a,k*pi/2)
  gableFace(plane,{base,width:depth,eaves:foot,rise:peak-foot,wall:brick,thickness:end})
  const f=model.elevation(k>0?'organ-end':'west-gable',plane,{width:depth,base,top:peak})
  if(k>0){
    for(const j of sides){
      casement(f,'east-landing-'+j,j*6.71,3.49,1.02,1.23,2,2)
      casement(f,'east-stairs-'+j,j*6.71,7.01,1.02,1.27,2,2)
      casement(f,'east-low-'+j,j*3.84,1.86,1.06,1.79,2,2)
      casement(f,'east-room-'+j,j*3.84,5.64,1.07,1.59,2,2)
      casement(f,'east-centre-'+j,j*1.14,5.64,1.58,1.63,3,2)
    }
    casement(f,'east-rooms',0,1.87,3.86,1.78,7,3)
    oculus(f,14.07)
  }else{
    for(const j of sides)f.opening({id:'landing-'+j,x:j*1.67,y:15.33,width:1.45,height:1.48,
      kind:'square',lights:2,bars:0,rows:7,trim:dress})
    f.opening({id:'landing-centre',x:0,y:15.73,width:1.67,height:2.28,
      kind:'segmental',lights:2,bars:0,rows:9,rise:.8,trim:dress})
  }
  f.opening({id:'roof-void',x:0,y:19.74,width:2.22,height:.849,
    kind:'square',lights:5,bars:0,rows:3,trim:dress})
  for(const y of [19.11,20.25,21.21]){
    const h=.15,w=2*(peak-y-h)/fall
    f.box(0,y+h/2,.009,w,h,.112,dress)
  }
  // A projecting coping with a returned throat covers the whole wall.
  // The metal runs up the inner face and dresses the edge of each pitch.
  const rake=[[-a,foot,0],[0,peak,0],[a,foot,0]]
  sweep(f,dress,rake,[[-.163,-end-.087],[-.024,-end-.087],[-.024,-end-.068],[.014,-end-.068],
    [.014,-.063],[-.019,-.063],[-.019,.021],[-.024,.033],[-.024,.066],
    [-.115,.066],[-.115,.057],[-.103,.052],[-.113,.044],[-.155,.044]],
    {up:[0,0,1],closed:true,caps:true,range:1600})
  const inside=face(f,0,-end,pi)
  flashing(inside,{path:[[-a,eaves,0],[0,ridge,0],[a,eaves,0]],step:.203,width:.128})
}

export function mainHall(level){
  // Same NW and NE control points as the street survey. +X towards
  // the organ. EA DSM sections E451405 and E451422, datum 64m AOD:
  // one 1:1 pitch, lead flats at 13m, full eaves only at the east end.
  const s=placed(level,393.61,353.84,Math.atan2(4.47,33.85),0,-width/2,-depth)
  const cover=material('slate','#887d69') // Collyweston, before the Cumbrian reroofing
  const model=building(s,{id:'town-hall/main',period:1911,width,depth,eaves,wall:brick,
    roof:{kind:'pitched',rise:ridge-eaves,cover},
    source:'NHLE 1047153, Norbury figs 4–5, Keevill §3.7.2, EA DSM, Google Earth L22 (412,360.5) bearings 172.5°, 352.5°, 82.5°, 262.5°',
    inferred:'Original service glazing below the modern roofs, doors, iron sections, ventilator cap and finishes'})
  s.block(0,-depth/2,width,depth)
  s.box(0,(deck+base)/2,-depth/2,run,deck-base,depth-2*leaf,brick)
  const high=eaves+step*fall
  s.box((bays-run)/2,(deck+high)/2,-depth/2,bays,high-deck,depth-2*step-.32,brick)
  s.box(bays/2,(deck+eaves)/2,-depth/2,run-bays,eaves-deck,depth-2*leaf,brick)
  // The cheeks at the drop in eaves follow the roof rather than
  // running the clerestory back through the rooms over the stairs.
  for(const k of sides){
    const z=k===1?0:-depth
    const cheek=face(s,bays-run/2,z,-pi/2)
    const g=face(cheek,-k*step/2,0)
    g.box(0,(deck+eaves)/2,-.08,step,eaves-deck,.16,brick)
    const tri=[[-step/2,eaves],[step/2,eaves],[-k*step/2,high]]
    const trace=stoneTrace(mouldings(g,1600))
    trace.plane(brick,0,tri)
    trace.bevel(brick,tri,0,tri,-.16)
    longWall(model,s,k)
    gable(model,s,k)
  }
  greatRoof(s,{run,bays,depth,step,ridge,fall,brick,lead,cover})
}
