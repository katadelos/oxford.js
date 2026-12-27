import {Color} from 'three'
import {facingDepth} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {run,face,groundLevel,gradedSill,slate,oak,stone,trim,iron,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {paving,divide} from './churchSouthFabric.js'
import {squareRows,railing} from './paradiseSquareRows.js'
import {broadleaf,standard} from '../../landscape/trees.js'

// c.1907. Hassall et al., Oxoniensia 49 (1984), pp.273–4, fig.62
// distinguishes the little school playground from the large garden east
// of it. Use the 1898 revision for party walls and outbuildings. At the
// join (b=507) carry the north sheet's rectory walls onto the southern
// plate, checking against the wing, the west row and the smithy.
const plan='OS 25-inch, Oxfordshire XXXIX.3 (rev. 1898), adjoining city inset and Hassall fig.62'
const prefix='paradise-square/'
const tile='#8a5239',sand='#cdbb98',lead='#636264'
const rubble=material('rubble','#aa9d83'),ash=material('ashlar',sand)
const buff=material('brick','#948067')
const parish='Taunt POX0105858, POX0105891, POX0105880. School POX0203233, POX0029470. Rectory NHLE 1047175, POX0203432, POX0203384.'

function plot(id,source,inferred){
  return {id:prefix+id,period:1907,source:plan+'. '+source,inferred}
}

// The school transoms cross the wall plate. Keep the end leaf continuous
// up to the ridge, with the same rebate below and above the eaves.
function parishRange(site,id,x,z,w,d,eaves,rise,wall=rubble,turn=0,hips=[0,0]){
  const f=face(site,x,z,turn),base=-1.3
  const model=building(f,{...plot(id,parish,'Roof pitches, hidden faces and exact heights'),
    width:w,depth:d,eaves,wall,base,roof:{rise,cover:tile}})
  const t=facingDepth
  f.box(0,(eaves+base)/2,-d/2,w-2*t,eaves-base,d-2*t,wall)
  f.block(0,-d/2,w,d)
  const front=model.elevation('front',f,{skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  const ends=sides.map((k,i)=>{
    const side=face(f,k*w/2,-d/2,k*pi/2),height=hips[i]?0:rise
    if(height)gableFace(side,{width:d,eaves,rise,base,wall})
    return model.elevation(k<0?'left-gable':'right-gable',side,{width:d,top:eaves+height,skin:!height})
  })
  const wing={x:x-d/2*Math.sin(turn),z:z-d/2*Math.cos(turn),y:eaves+.07,
    width:w+.19,depth:d+.2,rise,yaw:turn,hip:hips}
  return {front,rear,left:ends[0],right:ends[1],wing}
}

function cinquefoil(f,id,x,y,r,blind=false){
  const c=new Color(sand),s=r+.075
  const hole=roundel(x,y,r,5),rebate=insetContour(hole,.036)
  const field=[[x-s,y-s],[x+s,y-s],[x+s,y+s],[x-s,y+s]]
  f.opening({id,x,y,width:s*2,height:s*2,kind:'tracery',lights:1,bars:0},()=>{
    const trace=stoneTrace(mouldings(f,1150))
    trace.plane(c,.014,field,[hole])
    trace.bevel(c,hole,.014,rebate,-.038)
    trace.bevel(c,rebate,-.038,rebate,-.126)
    if(blind)trace.plane(new Color('#80745f'),-.126,rebate)
    else stoneTrace(glassFaces(f,1151)).plane(new Color('#39434c'),-.126,rebate)
  })
}

function window(f,id,x,y,n,h,bars=1,w=.594*n){
  stoneLight(f,id,x,y,w,h,n,bars,{trim:ash,rows:Math.max(2,Math.round(h/.52))})
  f.box(x,y+h/2+.073,.016,w+.27,.147,.164,ash)
  for(const k of sides)f.box(x+k*(w/2+.065),y,.017,.13,h,.156,ash)
}

// The east-facing pair are unequal. In Taunt POX0105891 the taller
// southern gable has three heads and a pierced five-leaf light. Its
// northern neighbour has just three tall lancets. Graham POX0203233
// shows the change in transom level, south buttress and valley. Omit
// the later flat-roofed additions and chain link shown in POX0128820.
function school(){
  const site=run(-22.85,544.08,6.67,549.8)
  const base=face(site,-site.w/2,0)
  const order=gothicOrder(site,{stone:'#bcaa89',trim:sand,style:'earlyEnglish'})
  const hall=parishRange(base,'school/girls',15.58,6.34,28.84,6.34,4.18,3.46)
  const wing=parishRange(base,'school/infants',22.08,15.42,8.08,9.08,4.18,4.03)
  const north=parishRange(base,'school/north',9.45,0,10.22,4.91,4.18,2.73)
  roofPlanes(base,{wings:[hall.wing,wing.wing,north.wing],colour:tile,thickness:.12})
  function group(f,count,sill,h,rail){
    const w=.785
    for(let j=0;j<count;j++){
      order.window(f,{id:'lancet-'+(j+1),x:(j-(count-1)/2)*.863,sill,
        width:w,height:h,rise:.49,jamb:.057,pitch:0,rail:.09,
        design:{tiers:[{head:rail},{rise:.41,cusps:3}]}})
    }
    f.box(0,sill-.057,.029,count*.863+.114,.115,.235,ash)
  }
  group(wing.right,3,1.66,2.78,1.27)
  cinquefoil(wing.right,'cinquefoil',0,5.23,.62)
  group(hall.right,3,1.48,3.57,2.05)
  group(hall.left,2,2.17,2.46,1.39)
  order.label(hall.left,{spring:3.63,width:2.62,rise:1.51,stops:false})
  group(north.left,3,1.63,2.88,1.57)
  group(wing.left,3,1.56,2.94,1.6)
  order.buttresses(wing.front,{axes:[-3.65,3.61],base:-.28,
    stages:[{top:1.43,width:.53,depth:.63},{top:3.24,width:.45,depth:.39,weather:.39}]})
  order.finish()
  window(wing.front,'south-bank',0,2.61,6,2.04,1,4.42)
  for(const [j,x] of [-7.62,-3.29,.96].entries()){
    window(hall.front,'yard-'+j,x,2.61,4,2.19,1)
    if(j<2)hall.front.box(x+2.12,1.27,.15,.47,3.98,.38,rubble)
  }
  for(const x of [-12.83,2.33,6.6,10.78])window(hall.rear,'north-'+x,-x,2.76,4,2.01)
  window(north.rear,'north-west',-2.71,2.64,4,2.17)
  window(north.rear,'north-east',1.64,2.64,4,2.17)
  hall.front.box(-9.78,3.628,.06,.92,8.946,.64,rubble)
  hall.front.box(-9.78,8.08,.05,1.07,.154,.8,ash)
  threshold(hall.front,'playground',-11.74,1.26)
  const cover=face(hall.front,-11.74,.684)
  roofPlanes(cover,{wings:[{y:2.82,width:1.45,depth:1.7,rise:.88,yaw:pi/2}],colour:tile,thickness:.093})
  cover.box(0,2.797,.653,1.573,.141,.133,oak)
  for(const k of sides){
    cover.beam(k*.797,2.835,.675,0,3.65,.675,.119,oak)
    cover.box(k*.714,2.828,0,.119,.113,1.368,oak)
    cover.beam(k*.714,2.344,-.697,k*.714,2.838,.475,.126,oak)
  }
  for(const {x,z,y,rise} of [wing.wing,hall.wing]){
    base.box(x,y+rise+.09,z,.79,.28,.62,lead)
    base.box(x,y+rise+.26,z,.98,.08,.77,slate)
  }
}

function threshold(f,id,x,width=1.03,paint=oak){
  const sill=gradedSill(f,x,width,.138)
  f.door({id,x,width,sill,height:2.13,kind:'boarded',paint,trim:'#73624e'})
  f.box(x,sill-.16,.18,width+.25,.313,.49,stone)
  return sill
}

// West side in Graham POX0128818 and POX0203431. The three narrow
// lights are beside the gate, not in the house beyond. The low roof
// dies against the return. Compare Geograph 1321325 without the modern
// parking entrance. The leaf and the pierced head remain separate.
function porch(base){
  const arch=parishRange(base,'rectory/gate',-1.08,3.69,2.16,2.04,2.64,1.95)
  const screen=parishRange(base,'rectory/porch',-2.16,.51,2.28,2.16,2.64,.85,rubble,-pi/2)
  roofPlanes(base,{wings:[arch.wing,screen.wing],colour:tile,thickness:.108})
  const gate=arch.left,order=gothicOrder(base,{stone:sand,trim:'#caba97',style:'earlyEnglish'})
  // A single cranked pair of straps, both hung from the south jamb.
  // POX0128818 shows the narrow letter slit and knocker opposite.
  const sill=gradedSill(gate,0,1.036,.124),head=sill+2.13
  const depth=gate.aperture({x:0,width:1.036,base:sill,top:head,part:'door'})
  gate.part('door',{kind:'entrance',leaf:'boarded',x:0,z:-.103,y:sill+1.065,
    width:1.036,height:2.13,sill,leafHeight:2.13,depth})
  gate.box(0,sill-.149,.089,1.21,.298,.429,stone)
  gate.box(0,sill+1.065,-.122,1.036,2.13,.082,'#372719')
  for(let j=-4;j<=4;j++)
    gate.box(j*.115,sill+1.065,-.065,.11,2.13,.049,'#78604a')
  gate.box(0,sill+.076,-.02,1.027,.151,.049,'#66503c')
  const fittings=retain(gate,'gate-iron'),bars=retain(screen.front,'porch-bars')
  fittings.box(0,sill+1.153,-.03,.218,.073,.04,iron)
  fittings.cyl(-.327,sill+1.006,-.03,.057,.057,.059,iron,4,0,pi/2)
  fittings.cyl(-.327,sill+1.006,.01,.033,.033,.071,iron,8,0,pi/2)
  for(const k of sides){
    gate.box(k*.615,head/2,.039,.189,head+.11,.25,ash)
    gate.beam(0,4.652,.05,k*1.08,2.61,.05,.111,sand)
  }
  gate.box(0,head+.057,.047,1.18,.115,.225,ash)
  order.label(gate,{spring:head+.12,width:1.14,rise:.84,stops:false})
  cinquefoil(gate,'tympanum',0,head+.465,.202,true)
  gate.box(0,3.82,.04,.377,.41,.119,ash)
  gate.box(0,3.82,.106,.288,.312,.029,'#524b3f')
  for(const k of sides)fittings.beam(k*.096,3.87,.131,0,3.73,.131,.036,sand)
  fittings.beam(-.081,3.841,.131,.081,3.841,.131,.034,sand)
  for(const y of [sill+.31,head-.31]){
    fittings.box(.27,y,-.025,.504,.051,.045,iron)
    fittings.cyl(.037,y,-.018,.061,.061,.048,iron,4,0,pi/2)
    fittings.cyl(.292,y,-.018,.046,.046,.048,iron,4,0,pi/2)
    fittings.cyl(.505,y,-.024,.043,.043,.176,iron,8)
  }
  for(const x of [-.603,0,.603]){
    order.window(screen.front,{id:'porch-light-'+x,x,sill:1.01,width:.557,height:1.404,rise:.375,
      jamb:.055,design:{},pitch:0})
    bars.box(x,1.67,-.054,.032,1.21,.046,trim)
    bars.box(x,1.66,-.051,.44,.037,.042,trim)
    for(const k of sides)bars.beam(x,2.03,-.055,x+k*.103,2.258,-.055,.029,trim)
  }
  order.finish()
}

function rectory(){
  // The later brick wing has a broad north stack between two lower
  // lights and a narrower return stack. Its gable is higher than Street's
  // rubble range. EA DSM/DTM (1 m) p99 10.8 m, Earth plan at (-5,510).
  const north=run(-11.64,505.21,-4.17,506.66)
  const base=face(north,-north.w/2,0)
  const west=parishRange(base,'rectory/brick',0,5.205,10.41,north.w,6.33,4.24,buff,-pi/2,[0,3.87])
  const east=parishRange(base,'rectory/stone',9.27,2.445,15.47,5.76,5.91,3.27,rubble,-pi/2,[0,2.985])
  const link=parishRange(base,'rectory/stair',north.w,5.4,9.56,9.27-north.w,5.84,1.98,rubble,-pi/2,[0,1.97])
  const garden=parishRange(base,'rectory/garden',15.98,10.68,1.9,5.78,5.91,3.27)
  const shed=parishRange(base,'rectory/service',4.25,-5.29,10.84,3.12,2.32,1.46)
  const stair=parishRange(base,'rectory/landing',8.48,.62,2.55,2.46,5.68,1.92,rubble,0,[1.27,1.28])
  // Two short projections against the south wall on the OS. Graham
  // POX0203386 shows why the deep one is off-axis. It carries two
  // banks of transomed lights and a pair on the return, under a hip.
  // The neighbour stops at one storey to clear a little hood above.
  const library=parishRange(base,'rectory/south',3.36,12.51,4.07,2.1,6.33,2.21,buff,0,[2.13,2.13])
  const hip={...library.wing,z:10.15,width:4.92,depth:4.27,yaw:-pi/2,hip:[0,2.26]}
  const hood={x:11.06,z:9.81,width:2.024,depth:1.65,y:5.871,rise:.924,hip:1.012}
  roofPlanes(base,{wings:[west.wing,east.wing,link.wing,stair.wing,shed.wing,hip,hood,
    {...garden.wing,x:14.57,width:4.9}],colour:tile,thickness:.126})
  for(const k of sides){
    window(west.left,'service-'+k,k*2.04,1.68,2,1.89)
    for(let i=0;i<3;i++)west.left.box(k*(.83+i*.081),9.72-i*.327,.022,.255,.325,.192,ash)
    west.left.cyl(k*.336,11.33,.15,.153,.176,.56,'#b69776',9)
  }
  west.left.box(0,4.96,.119,1.48,12.07,.586,buff)
  west.left.box(0,10.96,.129,1.65,.205,.78,ash)
  window(west.front,'gate-chamber',-2.72,4.76,3,1.93)
  window(west.front,'south-chamber',3.51,4.73,2,1.62)
  west.front.box(1.12,4.08,.167,1.06,10.81,.62,buff)
  for(const y of [6.491,6.755,9.47])west.front.box(1.12,y,.149,1.25,.218,.76,ash)
  for(const [name,y,h] of [['lower',1.707,2.16],['upper',4.827,2.192]]){
    for(const k of sides)window(library.front,name+'-'+k,k*.941,y,3,h,1,1.597)
    window(library.right,name+'-east',0,y,2,h)
    window(library.left,name+'-west',0,y,2,h)
  }
  window(west.right,'south-landing',2.61,3.643,2,1.6,0)
  window(link.right,'stair',0,4.52,1,1.35,0)
  window(stair.rear,'half-landing',0,3.16,2,1.55,0)
  window(east.left,'north',0,4.81,2,1.55,0)
  // Chimney, little tiled hood and a cross gable form the 1:2
  // grouping on the lawn elevation. POX0203384, 3386, 3476, 411618.
  window(garden.right,'lawn-lower',0,1.752,3,2.74,1,2.1)
  window(garden.right,'lawn-upper',0,5.19,3,1.452,0,1.91)
  garden.right.box(0,.28,.106,5.82,.126,.265,ash)
  const lawn=east.rear
  window(lawn,'drawing-room',.74,1.74,3,2.16)
  window(lawn,'bedroom',.74,4.92,3,1.43,0)
  roofPlanes(lawn,{wings:[{x:.74,z:-.26,y:5.827,width:2.65,depth:1.56,rise:1.19,hip:[1.31,1.31]}],colour:tile,thickness:.117})
  lawn.box(4.06,3,.239,1.48,7.67,.76,rubble)
  lawn.box(4.06,7.236,.221,.83,3.46,.72,ash)
  lawn.cyl(4.06,9.18,.22,.147,.173,.59,'#b49070',8)
  window(lawn,'north-room',6.51,1.72,2,1.99)
  window(lawn,'north-room-upper',6.51,4.65,2,1.64,0)
  const south=east.right
  south.aperture({x:-1.09,width:3.23,base:-.19,top:3.39,part:'bay'})
  south.bay({id:'bay',x:-1.09,width:3.23,frontWidth:2.49,projection:1.03,lights:3,
    joinery:'square',surround:ash,y:1.84,height:2.75,base:-.19,top:3.39,
    roof:{out:.117,ridge:[[-.74,4.023,0],[.74,4.023,0]],colour:tile,thickness:.07}})
  window(south,'bay-chamber',-1.09,5.02,2,1.58,0)
  threshold(shed.front,'washhouse',-1.34,.9)
  window(shed.front,'store',2.56,1.39,2,.856,0)
  porch(base)
  const edge=(x,z)=>base.survey(x,z)
  divide([edge(-2.16,-.63),edge(-2.16,-7.38),edge(-1.17,-8.41)],1.83,rubble)
  divide([edge(-2.16,3.69),[-19.69,536.57],[-21.75,544.29]],2.06,rubble)
  divide([edge(9.67,-8.41),[33.88,505.48]],1.87,rubble)
  // Taunt CC73/00299 (POX0105858), 1901. The corner rises above
  // both walls with a dressed quoin. No opening at this end.
  divide([[33.88,505.48],[36.01,505.89],[35.63,508.09]],2.47,rubble)
  const corner=run(33.88,505.48,36.01,505.89)
  corner.box(corner.w/2,.827,0,.28,3.24,.28,ash)
  divide([[35.63,508.09],[31.22,534.66],[26.88,561.21]],1.85,rubble)
  divide([[-19.69,536.57],[-14.1,537.99]],1.71,rubble)
}

// Taunt POX0105891 and 0105880 (1908) look north. An iron fence
// divides the bare playground from the planted beds, then an orchard.
// The span by the school wall is an inferred entrance to the yard.
function grounds(s){
  const north=[-23.84,555.16],south=[-24.31,557.55]
  divide([[-23,550.51],north],1.795,rubble)
  divide([south,[-25.09,562.12],[3.51,567.64]],1.535,rubble)
  const gate=run(...north,...south)
  for(const k of sides){
    const x=k*gate.w/2
    gate.box(x,.597,0,.426,2.94,.48,rubble)
    gate.box(x,2.06,0,.576,.145,.60,ash)
    gate.block(x,0,.43,.5,false)
    const leaf=face(gate,x,-.727,pi/2)
    leaf.box(0,.875,0,1.395,1.453,.096,oak)
    for(const y of [.32,1.43])leaf.box(0,y,.056,1.38,.124,.05,iron)
    leaf.beam(-.61*k,.36,.07,.61*k,1.396,.07,.081,iron)
    leaf.obstacle(0,0,1.38,.134)
  }
  paving(-24.25,556.31,-21.47,556.79,2.096)
  const yard=run(-23.45,554.47,-6.65,557.72)
  for(let j=0;j<4;j++)paving(...yard.survey(-8.4,2.23*j-1.57),...yard.survey(8.4,2.23*j-1.57),2.23,'#a9977c')
  for(const [a,b] of [[[5.56,555.23],[3.51,567.64]],[[3.51,567.64],[26.15,571.82]],
    [[26.15,571.82],[26.88,561.21]]])railing(a,b,1.09,.31)
  paving(32.84,508.21,23.81,562.18,1.279)
  paving(7.11,545.47,26.03,549.14,1.13)
  const kitchen=run(5.21,566.75,24.78,570.37)
  for(let i=0;i<7;i++){
    const g=face(kitchen,(i-3)*2.648,-8.27,pi/2)
    const draw=mouldings(g,185)
    // Each furrow follows the fall to the end of the bed. The last
    // two are still being worked in Taunt's photograph.
    const soil=new Color(i<2?'#685039':'#584431'),leaf=new Color(i<4?'#526433':'#465528')
    for(let j=0;j<8;j++){
      const x=1.976*j-7.904,u=x+1.976
      const pt=(x,z,h)=>[x,groundLevel(g,x,z)+h,z]
      draw(soil,pt(x,-1.13,.055),pt(u,-1.13,.055),pt(u,1.13,.055),pt(x,1.13,.055))
      if(i>=2)for(const z of [-.716,0,.716]){
        const h=(i===5||i===6)?.304:.174
        for(const k of sides)draw(leaf,pt(x,z+k*.277,.055),pt(u,z+k*.277,.055),pt(u,z,h),pt(x,z,h))
      }
    }
  }
  for(const [x,z,h] of [[10,524,10],[30,516,8],[-10,527,8],[20,512,10],[23,530,6]])
    broadleaf(s,x,z,h,true)
  for(const [x,z,h] of [[10,539,5],[17.2,540,4.3],[23.6,541.4,4.7],[12,532,4.3],[4,526,4.7]])
    standard(s,x,z,h,'orchard')
  for(const [x,z,h] of [[-55,545,7],[-55,561,9]])broadleaf(s,x,z,h,true)
  const wood=streetRange({...plot('rectory/fuel',parish,'Use and lean-to colours'),
    from:[-8.83,540.04],to:[-8.28,535.12],depth:3.35,eaves:2.78,wall:rubble,roof:{rise:1.61,cover:tile}})
  threshold(wood.front,'store',.45,1.48)
}

export function paradiseSquare(s){
  rectory()
  school()
  grounds(s)
  squareRows()
}
