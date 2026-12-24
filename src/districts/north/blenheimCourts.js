import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {settingOut,bays,divide,mirror,plane,line,intersect} from '../../architecture/geometry/settingOut.js'
import {sweep,samples} from '../../architecture/geometry/surfaces.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {cornerBlock,cornerConsole,intersectingHoods} from '../../architecture/masonry/corners.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {posedStatue} from '../../architecture/ornament/figureRelief.js'
import {carving} from '../../architecture/ornament/relief.js'
import {beastHead} from '../../architecture/ornament/sculpture.js'
import {clock} from '../../architecture/clock.js'
import {site} from '../../core/site.js'
import {face,pi,sides,passage,arch,pitch} from '../../architecture/range.js'
import {parcel,gravel} from '../../landscape/cover.js'

// Blenheim, c.1912. The registered OS 25-inch plate gives the open
// stable yard, the orangery glazing and the three aligned carriage arches.
// EA DSM and DTM, SP 43900 16300 at 1 m: the service ranges stand
// 11–13 m, clock towers 24 m, cistern gate 15 m and Orangery 8–9 m.
// Use the house frame and surviving ridges at the small OS offset.
// HE MOX1718 describes Vanbrugh's orders and Chambers' east gate. Use
// the plan for handedness: the Orangery and kitchen yard lie to the east.
// Views: East Kitchen Court Gate (print captioned 1890), Geograph
// 1001940 from the Great Court, Flickr 52393748525, RIBA 2025 Orangery
// south elevation. Yard glazing, lead pitches, stable fittings and the
// treatment of sculpture are interpretations.
const stone='#c9b28a',light='#dbc79e',shade='#a18b6e',lead='#66676a'
const pane='#38454c',frames='#ede4cf',gold='#cfac5e',iron='#282d2e'
// Geograph 1001940 (2008) from the Great Court: paired banded orders,
// recumbent lions, blind backing to the single high clock. Gallery
// Plogmann 32687, kitchen side: lower dial beneath the segmental hood.
// Use the surviving faces for detail only. West tower details inferred.
const source='Blenheim OS 25-inch, EA DSM SP439163, HE MOX1718, East Kitchen Court Gate 1890, Geograph 1001940, Plogmann 32687'
const wall=material('ashlar',stone),dress=new Color(light),block=new Color(stone)
const plan=settingOut({
  axis:-62,east:51,west:get=>mirror(get('east')),cistern:133,
  drive:get=>line([get('west'),0,get('axis')],[get('cistern'),0,get('axis')]),
  eastFace:get=>plane([get('east'),0,0],[1,0,0]),
  westFace:get=>plane([get('west'),0,0],[-1,0,0]),
  eastGate:get=>intersect(get('drive'),get('eastFace')),
  westGate:get=>intersect(get('drive'),get('westFace')),
  north:['axis',-6],south:['axis',6]
},{},{'clock tower too narrow':s=>s.south-s.north>=12})
const {axis}=plan
function record(f,id,width,depth,eaves){
  return building(f,{id:'blenheim/courts-'+id,period:1912,width,depth,eaves,wall,base:-2,source,
    inferred:'Yard glazing, west tower detail, roof pitches and sculpture.'})
}

function disk(f,x,y,z,r,c){
  f.cyl(x,y,z,r,r,.059,c,28,0,pi/2)
}

function sash(f,id,x,y,width,h,round=true,lights=3,rows=4){
  const height=round?h+width/2:h
  f.opening({id,x,y:y+height/2,width,height,kind:round?'fan':'sash',lights,rows,
    glass:material('glass',pane),trim:material('paint',frames),sill:material('ashlar',light)})
}

// Return the entire section at the masonry arris. The end skins stop
// short by facingDepth to avoid a double corner but the cornice must not.
function courses(belt,h){
  const run=(y,section,colour=light)=>belt.moulding({y,profile:section.points,colour})
  run(-.08,profile(-.02).projection(.21).fillet(.79).weather(.05,.04),shade)
  run(.75,profile(-.02).projection(.29).fillet(.12).weather(.14,.07))
  if(h>10){
    run(6.765,profile(-.02).projection(.26).fillet(.19).ovolo(.08,.09))
    run(7.045,profile(-.02).projection(.36).fillet(.12).weather(.21,.06),shade)
  }
  // Keep the architrave clear of the high fanlights in the low ranges.
  const drop=h>10?1.36:h>7?1.17:.68
  run(h-drop,profile(-.02).projection(.2).fillet(drop*.26),shade)
  run(h-drop*.74,profile(-.02).projection(.22).ovolo(.105,.08).projection(.091)
    .fillet(drop*.23).weather(.39,.063))
  run(h-.183,profile(-.02).projection(.31).fillet(.153).weather(.25,.051))
}

// The lead roof falls behind a parapet. Keep the tall ranges contiguous
// at the corners, with the clock and gate passages cut right through.
function range(f,id,x,z,w,d,h,r,wrap=true){
  const p=face(f,x,z),front=face(p,0,d/2),b=record(front,id,w,d,h)
  p.box(0,h/2-1,0,w-2*facingDepth,h+2,d-2*facingDepth,wall)
  p.block(0,0,w,d)
  p.box(0,h+.02,0,w-.7,.12,d-.7,shade)
  const a=w>=d?p:face(p,0,0,pi/2)
  pitch(a,0,h+.09,0,Math.max(w,d)-1.33,Math.min(w,d)-1.33,r,lead,shade)
  const result={}
  for(const k of sides){
    const end=face(p,k*w/2,0,k*pi/2),side=face(p,0,k*d/2,k===1?0:pi)
    const east=k>0?'east':'west',south=k>0?'south':'north'
    result[south]=b.elevation(south,side,{skin:true})
    result[east]=b.elevation(east,end,{skin:true,width:d-2*facingDepth})
  }
  if(wrap)courses(perimeter([result.south,result.east,result.north,result.west]),h)
  return result
}

function urn(f,x,y,z,scale=1){
  for(const [v,R,r,h] of [[.11,.31,.34,.22],[.42,.19,.26,.48],[.85,.43,.22,.49],
    [1.18,.42,.49,.22],[1.41,.23,.4,.27]])
    f.cyl(x,y+v*scale,z,R*scale,r*scale,h*scale,light,10)
  f.ball(x,y+1.63*scale,z,.167*scale,.212*scale,.167*scale,gold)
}

function doric(f,x,z,h,r,rustic=false){
  f.cyl(x,h/2,z,r*.82,r,h,stone,16)
  for(const [y,m,t] of [[.31,1.22,.61],[.74,1.15,.21],[h-.5,.96,.15],[h-.25,1.19,.29]])
    f.cyl(x,y,z,r*m,r*m,t,light,16)
  if(rustic)for(let y=1.05;y<h-.7;y+=.58){
    const radius=r*(1.066-.178*y/h)
    f.cyl(x,y,z,radius,radius,.49,light,16)
  }
  f.box(x,h,z,r*2.63,.22,r*2.63,light)
}

function portico(f,x,h){
  for(const k of sides){
    for(const u of [2.26,3.38])doric(f,x+k*u,.84,h,.448)
    f.box(x+2.83*k,h+.46,.8,2.54,.79,1.93,light)
    f.box(x+2.83*k,h+.938,.8,2.7,.24,2.12,shade)
    f.beam(x+k*4.24,h+1.05,1.75,x,h+2.75,1.75,.26,light)
    f.beam(x+k*4.24,h+1.05,.16,x,h+2.75,.16,.26,light)
    f.box(x+2.12*k,h+1.9,.955,4.56,.18,1.75,lead,0,-k*Math.atan2(1.7,4.24))
    f.obstacle(x+2.83*k,.84,2.1,.96)
  }
  f.box(x,h+.46,.85,3.12,.79,1.73,wall)
  f.box(x,h+.938,.85,3.04,.24,1.93,light)
  f.gable(x,h+1,1.579,.28,1.69,8.31,stone,pi/2)
}

// A segmental pediment rises from each pair of console blocks. The
// lantern and the bell stage have different widths and depths, so set
// out the two perimeters independently in their measured wall planes.
function hoods(lower,upper){
  intersectingHoods(lower,{base:15.41,depth:1.65,steps:26,stone,trim:light,
    height:(t,d,z)=>10.685+Math.sqrt((6.62-d)**2-((4.2+z)*(2*t-1))**2),
    section:[[-.29,-.08],[-.29,.52],[-.15,.52],[-.15,.38],[.06,.38],[.06,.23],[.19,.23],[.19,-.08]]})
  for(const joint of lower.corners)
    cornerBlock(joint,{width:1.54,projection:.56,y:15.395,height:.86,colour:light})

  // The precise sweep of the stone between the hoods is inferred.
  const ramp=samples(14,t=>[.255+.19*t+1.31*t**3,19.59-3.39*t+.17*t**3])
  for(const joint of upper.corners){
    cornerConsole(joint,{ramp,base:15.405,back:-.23,toe:[2.02,16.15],width:.66,colour:stone,
      edge:{inset:[.091,.101],projection:.053,colour:light}})
    joint.frame.box(.025,19.665,0,.58,.15,.78,light)
    joint.frame.box(1.834,16.116,0,.508,.19,.82,light)
    joint.before.face.part('console',{kind:'corbel',x:joint.before.to,y:17.76,width:1.75,height:4.36})
  }
}

function belfry(f,b){
  f.box(0,13.5,0,8.17,3.86,8.57,wall)
  f.box(0,19.24,0,5.19,7.96,5.43,wall)
  for(const [y,w,t,c] of [[12.45,9.48,.38,light],[22.28,5.87,.49,light],[22.78,6.16,.23,shade],
    [23,5.52,.3,light],[23.34,3.28,.5,shade],[23.74,2.31,.39,lead],[24.06,1.47,.33,lead]])
    f.box(0,y,0,w,t,w+.19,c)
  const bells=[],lantern=[]
  for(let i=0;i<4;i++){
    const front=i%2===0
    const side=face(f,0,0,i*pi/2)
    const upper=b.elevation('lantern-'+i,face(side,0,front?2.72:2.61),{base:16.36,top:23,width:front?5.19:5.43})
    const lower=b.elevation('bell-'+i,face(side,0,front?4.295:4.095),{base:11.55,top:17.3,width:front?8.19:8.59})
    bells.push(lower)
    lantern.push(upper)
    const clockFace=i===0?upper:lower
    if(front){
      const y=i===0?20.52:15.15,r=i===0?1.31:1.17
      clockFace.part('dial',{kind:'clock',x:0,y,width:2*r,height:2*r})
      clock(clockFace,y,i===0?.187:.315,r,{rim:gold,face:'#315880',marks:gold})
    }
    if(i!==0)sash(upper,'light',0,18.6,1.57,2.17,true,2,3)
    else for(const k of sides)upper.box(k*1.13,20.09,.056,1.11,1.78,.151,{inset:iron})
    for(const x of divide(-1.08,1.08,6)){
      const h=2.48+Math.sqrt(1.32**2-x*x)
      lower.box(x,12.52+h/2,.068,.046,h,.047,'#575449')
    }
    const aperture=[[-1.32,12.52],...samples(24,t=>[-1.32*Math.cos(pi*t),15+1.32*Math.sin(pi*t)]),[1.32,12.52]]
    stoneTrace(mouldings(lower,640)).plane(new Color(iron),.035,aperture)
    arch(lower,0,15,1.47,1.47,.266,.298,light)
    for(const k of sides){
      lower.box(k*3.61,14.32,.2,.67,1.45,.53,stone)
      lower.box(k*3.61,13.56,.19,.88,.18,.62,light)
      lower.box(k*1.73,13.99,.18,.48,3.37,.47,light)
      upper.box(k*2.17,19.24,.137,.58,6.2,.44,light)
    }
  }
  hoods(perimeter(bells),perimeter(lantern))
  for(const k of sides)for(const j of sides)urn(f,k*2.41,23.14,j*2.47,.87)
  f.ball(0,24.81,0,.699,.699,.699,gold)
}

// Recumbent lions on the Great Court porticoes. The body faces along
// the plinth and the head turns to the court. Geograph 1001940 fixes
// the pose and the inward direction. Paw and mane details are inferred.
function lion(f,k){
  const x=4.26*k,y=12.005,z=1.12
  f.part(k>0?'right-lion':'left-lion',{kind:'statue',x,y:y+.79,z,width:3.46,height:1.58})
  f.box(x,11.86,z,3.49,.29,1.56,light)
  const g=carving(face(f,x,z,-k*pi/2),{y,colour:light,range:590})
  // Cross sections from rump to breast. Haunches, shoulders and neck
  // settle on the same folded rear legs and outstretched forelegs.
  const rings=[[-1.32,.11,.55,.16],[-1.23,.31,.49,.28],[-.92,.41,.49,.428],
    [-.45,.35,.463,.324],[-.19,.36,.44,.371],[.22,.43,.493,.444],
    [.54,.439,.578,.474],[.77,.37,.634,.488],[.91,.286,.621,.397],[.992,.129,.663,.223]]
  g.skin(rings.map(([u,w,h,d])=>samples(18,t=>[w*Math.cos(2*pi*t),h+d*Math.sin(2*pi*t),u],true)),true,true,true)
  for(const j of sides){
    // A tucked hind leg folds back below the haunch. Turn the
    // elbow with a gradual radius to keep the knee off the plinth.
    g.tube([[j*.184,.561,-.976],[j*.287,.579,-.856],[j*.36,.489,-.693],[j*.39,.341,-.619],
      [j*.411,.238,-.692],[j*.425,.184,-.86]],.234,{scale:t=>1.1-.62*t,steps:14})
    g.tube([[j*.399,.229,-.793],[j*.42,.143,-.917],[j*.424,.119,-.886],[j*.415,.119,-.383]],
      .11,{steps:10,caps:true})
    g.tube([[j*.244,.571,.588],[j*.273,.496,.475],[j*.307,.367,.407],[j*.319,.255,.439],
      [j*.341,.177,.553],[j*.311,.132,.936],[j*.313,.117,1.35]],
      .196,{scale:t=>1.08-.59*t,steps:12,caps:true})
    for(const [a,b] of [[.419,-.344],[.314,1.389]]){
      g.oval(j*a,.106,b,.156,.113,.198)
      for(let i=-1;i<=1;i++)g.oval(j*a+i*.085,.066,b+.127,.062,.065,.102,7)
    }
  }
  const head=carving(face(f,k*3.422,z,-k*.48),{y:y+1.197,colour:light,range:590})
  beastHead(head.child(0,0,.01,1.148))
  for(let i=0;i<20;i++){
    const a=i*pi*.1,u=Math.sin(a),v=Math.cos(a)
    head.tube([[.277*u,.247*v,-.064],[.414*u,.33*v,-.088],[.471*u,.385*v-.117,-.093],
      [.391*u,.367*v-.372,-.022]],.108,{scale:t=>1.14-.92*t})
  }
  head.oval(0,-.195,-.099,.388,.395,.331,16)
  for(let i=-4;i<=4;i++){
    const u=i*.251
    head.tube([[u*.332,-.187,.112],[u*.349,-.314,.217],[u*.359,-.511,.202],
      [u*.333,-.742+.177*Math.abs(u),.154]],.077,{scale:t=>1.2-.94*t,steps:8})
  }
  g.tube([[-.121,.46,-1.16],[-.023,.574,-1.446],[k*.246,.396,-1.542],[k*.408,.145,-1.49],
    [k*.512,.083,-1.224],[k*.461,.273,-1.09]],.049)
  g.oval(k*.45,.32,-1.078,.069,.126,.089)
}

function gateway(f,k){
  // Local +Z looks into the Great Court on both sides. The opposite
  // elevation has flush pilasters and a smaller clock over the service yard.
  const d=k>0?14:16
  const [x,,z]=k>0?plan.eastGate:plan.westGate
  const gate=face(f,x,z,-k*pi/2)
  const w=plan.south-plan.north
  const b=record(gate,k>0?'east-gate':'west-gate',w,d,25.51)
  const a=b.elevation('front',gate),back=b.elevation('rear',face(a,0,-d,pi))
  passage(a,d,11.61,2.47,4.13,1.71,stone)
  for(const side of [a,back]){
    side.part('passage',{x:0,y:2.92,width:4.94,height:5.84,kind:'passage'})
    side.part('fanlight',{x:0,y:8.414,width:4.252,height:2.128,kind:'fanlight'})
    for(const j of sides){
      for(let i=0;i<18;i++)side.box(j*4.25,.295+i*.565,.023,3.49,.53,.163,i%2?stone:light)
      if(side===a){
        doric(side,j*3.33,1.01,10.03,.625,true)
        for(const y of divide(.51,9.58,17))side.box(j*5.23,y,1.01,1.24,.499,1.28,light)
        side.box(j*5.23,9.955,1.01,1.61,.2,1.64,light)
        side.obstacle(j*4.28,1,3.08,1.32)
      }
      side.box(j*4.28,10.61,.49,3.8,.93,1.98,stone)
      side.box(j*4.28,11.24,.52,4.04,.39,2.17,light)
      side.box(j*4.28,11.58,.52,3.62,.31,1.86,shade)
      if(side===a)lion(side,j)
    }
    stoneTrace(mouldings(side,640)).plane(new Color(pane),.148,
      samples(34,t=>[2.126*Math.cos(pi*t),7.35+2.126*Math.sin(pi*t)]))
    side.box(0,7.34,.241,4.98,.14,.25,light)
    arch(side,0,7.35,2.25,2.19,.226,.197,light)
    for(let i=1;i<8;i++){
      const angle=pi*i/8
      side.beam(0,7.35,.238,2.09*Math.cos(angle),7.35+2.09*Math.sin(angle),.238,.06,frames)
    }
    for(const r of [.612,1.393]){
      const rail=samples(20,t=>[r*Math.cos(pi*t),7.35+r*Math.sin(pi*t),.24])
      sweep(side,dress,rail,[[-.023,-.025],[.023,-.025],[.023,.025],[-.023,.025]],{up:[0,0,1],closed:true,range:240})
    }
    for(const [y,r,rise,depth] of [[4.13,2.47,1.71,.226],[7.35,2.26,2.19,.34]]){
      for(let i=0;i<13;i++){
        const extra=i===6?1.18:.72
        const rail=samples(3,t=>{
          const u=(i+.014+.972*t)*pi/13
          return [r*Math.cos(u),y+rise*Math.sin(u),depth]
        })
        sweep(side,i===6?dress:block,rail,[[0,-.22],[extra,-.22],[extra,.08],[0,.08]],{
          up:[0,0,1],caps:true,closed:true,range:350})
      }
    }
    side.box(0,10.74,.27,12.38,.33,.77,light)
    side.box(0,11.33,.33,12.71,.31,.995,light)
  }
  belfry(face(a,0,-d/2),b)
}

function baysOfWing(f,n,w){
  for(const {index,centre:x} of bays(Array(n).fill(w/n))){
    sash(f,'lower-'+index,x,1.61,1.31,3.61,true,3,6)
    sash(f,'upper-'+index,x,7.79,1.34,1.63,false,3,3)
  }
}

function wings(f,k){
  gateway(f,k)
  for(const j of sides){
    const north=j<0
    const d=north?13:12,z=north?plan.north-d/2:plan.south+d/2
    const w=k>0?10:17
    const id=(k>0?'east':'west')+(north?'-north':'-south')
    // At the re-entrant corners the same section turns back on a
    // negative mitre. At the tower it beds squarely into the masonry.
    const centre=k*(54+w/2),eaves=11.33
    const flank=range(f,id+'-flank',centre,z,w,d,eaves,.98,false)
    for(const u of [flank.east,flank.west])baysOfWing(u,4,d)
    for(const u of sides){
      const x=k*(54+w/2+u*2.92)
      f.box(x,11.93,z,1.48,2.51,1.78,stone)
      f.box(x,13.15,z,1.84,.27,2.14,light)
    }
    const lo=north?49.5:44,hi=k>0?75:72
    const mid=(hi+lo)/2,b=north?-87.5:-37.5
    const cross=range(f,id+'-return',k*mid,b,hi-lo,13,eaves,1.18,false)
    const [out,back]=north?[flank.east,flank.west]:[flank.west,flank.east]
    const returns=north?[cross.south,cross.east,cross.north,cross.west,cross.south]
      :[cross.north,cross.west,cross.south,cross.east,cross.north]
    const belt=perimeter([{face:out,from:-d/2},...returns,{face:back,to:d/2}],{closed:false})
    courses(belt,eaves)
    for(const joint of belt.corners)if(joint.turn>0)
      cornerBlock(joint,{width:1.12,projection:.14,y:4.985,height:9.97,colour:light})
    for(const u of sides){
      const front=u>0?cross.south:cross.north
      baysOfWing(front,7,hi-lo-2.1)
      for(const v of sides){
        const x=v*((hi-lo)/2-.42)
        front.part('corner-'+v,{kind:'pier',x,y:9.98,width:1.12,height:3.2})
      }
      baysOfWing(u>0?cross.east:cross.west,3,13)
    }
    for(const u of sides){
      const x=k*(mid+u*6.32)
      f.box(x,12.15,b,1.87,2.58,1.65,stone)
      f.box(x,13.43,b,2.23,.25,1.96,light)
    }
  }
}

function cistern(f){
  const gate=face(f,plan.cistern,axis,pi/2)
  const b=record(gate,'cistern',14,14,14.53)
  const front=b.elevation('front',gate)
  passage(front,14,14.53,3.03,6.2,2.89,stone)
  const rear=b.elevation('rear',face(front,0,-14,pi))
  for(const p of [front,rear]){
    p.part('passage',{kind:'passage',x:0,y:4.545,width:6.06,height:9.09})
    arch(p,0,6.24,3.51,3.48,.18,.66,shade)
    p.box(0,13.16,.22,14.57,.4,.69,light)
    p.box(0,14.5,.2,14.38,.27,.72,light)
    for(const k of sides){
      p.box(6.34*k,6.6,.194,1.16,13.26,.46,light)
      p.box(k*5.13,1.21,.19,3.93,2.58,.54,shade)
      for(const y of [2.5,6.15,12.57])p.box(5.17*k,y,.35,3.84,.29,.73,light)
      urn(p,k*5.95,14.59,.09,1.19)
      if(p===rear)continue
      const x=k*4.98
      p.box(x,7.85,.055,1.32,3.12,.139,{inset:shade})
      disk(p,x,9.42,.111,.656,shade)
      arch(p,x,9.42,.76,.76,.147,.18,light)
      // Blenheim Parkland Management Plan §3.8.9. The two attic
      // figures were moved into these niches. Geograph 2511697 (2011)
      // establishes the standing poses. Clothing and gestures inferred.
      p.part(k<0?'left-figure':'right-figure',{kind:'statue',x,y:7.979,z:.46,width:1.28,height:3.16})
      p.box(x,6.341,.348,1.32,.116,.73,light)
      posedStatue(p,{x,y:6.399,z:.486,height:3.16,detail:0,yaw:-.166*k,look:.269*k,colour:light,
        hands:k<0?[[-.206,1.153,.184],[.079,1.287,.221]]:[[-.034,1.252,.19],[.205,1.001,.161]]})
      arch(p,x,11.59,1.03,-.73,.224,.158,light)
      for(const j of sides)p.ball(x+j,11.56,.22,.183,.291,.23,light)
      const X=k*3.86
      p.box(X,2.05,.83,1.28,4.18,1.41,light)
      for(const i of sides)for(const j of sides)p.ball(X+i*.34,4.39,.83+j*.34,.273,.273,.273,iron)
      p.cyl(X,7.29,.83,.239,.729,5.33,light,4,0,0,pi/4)
      p.obstacle(X,.81,1.34,1.58)
      // The paired iron leaves stand open against the reveals.
      for(let i=0;i<16;i++)p.box(k*2.904,2.95,-.4-i*.184,.062,5.9,.059,iron)
      for(const y of [.26,2.74,5.63]){
        p.box(k*2.904,y,-1.78,.109,.112,3.1,iron)
        for(let i=0;i<5;i++)p.ball(k*2.88,y,-.66-.54*i,.126,.12,.126,gold)
      }
    }
  }
  for(const k of sides){
    const x=126,z=axis+k*18
    const wing=range(f,k>0?'cistern-south':'cistern-north',x,z,11,22,7.87,1.02)
    const outside=wing.east,inside=wing.west
    const end=k>0?wing.south:wing.north
    for(const x of [-3.59,0,3.59])sash(end,'end-'+x,x,1.12,1.74,3.42,true,3,5)
    for(let i=-2;i<=2;i++){
      const u=i*4.19
      outside.box(u,3.42,.19,1.09,6.91,.51,light)
      disk(outside,u,5.66,.483,.38,iron)
      sash(inside,'light-'+i,u,1.02,1.97,3.12,true,3,5)
    }
  }
  f.cyl(126,17.8,axis,.075,.113,6.61,iron,8)
}

function kitchen(f){
  cistern(f)
  const north=range(f,'kitchen',97.75,-87.5,45.5,13,7.32,.85)
  const south=range(f,'orangery',97.75,-37.5,45.5,13,7.44,.96)
  for(const p of [north.south,south.north,south.south,north.north]){
    const orangery=p===south.south
    for(let i=-5;i<=5;i++){
      const x=i===0?0:Math.sign(i)*(5.29+(Math.abs(i)-1)*3.98)
      sash(p,'light-'+i,x,.38,2.57,4.29,true,4,6)
      for(const k of sides)p.box(x+k*1.386,4.67,.09,.202,.178,.24,light)
      const rail=samples(16,t=>[x+1.327*Math.cos(t*pi),4.67+1.327*Math.sin(t*pi),.013])
      sweep(p,dress,rail,[[-.012,-.055],[.097,-.055],[.097,.069],[.031,.069],[-.012,.036]],{
        up:[0,0,1],closed:true,range:190})
      if(!orangery){
        p.box(x,7.68,0,1.78,.73,.75,stone)
        p.box(x,8.08,0,1.97,.14,.84,light)
      }
    }
    if(p!==north.north)portico(p,0,6.44)
  }
}

function stables(f){
  const stalls=range(f,'stalls',-92,-88,40,12,4.83,2.31)
  const returnWall=range(f,'stalls-west',-106,-74.5,12,15,4.76,2.18).east
  const south=range(f,'stables',-92.5,-44.5,41,5,3.93,1.24).north
  const end=range(f,'stables-west',-108,-54.5,10,15,3.44,1.09).east
  const court=stalls.south,lane=stalls.north
  for(let i=-3;i<=3;i++){
    const x=i*5.42
    court.part('door-'+i,{kind:'door',x,y:1.97,width:3.46,height:4})
    court.box(x,1.97,.057,3.46,4,.111,shade)
    for(let n=0;n<14;n++)
      court.box(x+(n-6.5)*.225,1.8,.132,.209,3.67,.09,n%3?'#534432':'#614936')
    for(const k of sides){
      court.box(x+k*1.682,1.92,.174,.25,3.91,.285,light)
      for(const y of [.42,2.92])court.box(x+k*1.07,y,.205,.95,.089,.055,iron)
    }
    court.box(x,3.77,.213,3.81,.221,.334,light)
    sash(lane,'light-'+i,x,1.82,1.51,1.33,true,3,2)
  }
  for(const x of [-4.56,0,4.56])sash(returnWall,'light-'+x,x,1.26,1.71,1.78)
  for(let i=-5;i<=5;i++)sash(south,'light-'+i,i*3.62,1.12,1.21,1.42,true,3,2)
  for(const x of [-4.7,0,4.7])sash(end,'light-'+x,x,1.05,1.18,1.37)
}

export function blenheimCourts(){
  const f=site(0,0,-6891,-9577.5,-.567)
  for(const k of sides)wings(f,k)
  kitchen(f)
  stables(f)
  for(const [x,z,X,Z] of [[-111,-89,-58,-44],[58,-85,127,-36],[126,-79,154,-45],[-119,-66,144,-58]]){
    parcel([f.point(x,z),f.point(X,z),f.point(X,Z),f.point(x,Z)],gravel)
  }
}
