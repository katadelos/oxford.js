import {retain} from '../../core/placement.js'
import {face,gradedSill,groundLevel,pi,run,sides,stack} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gableFace,joinedGable} from '../../architecture/gable.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {pitchSection} from '../../architecture/roofs/cover.js'
import {flashBreast} from '../../architecture/roofs/chimney.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {hoodMould} from '../../architecture/hood.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {loft,revolve} from '../../architecture/geometry/surfaces.js'
import {material,reliefColour} from '../../architecture/materials.js'

const wall=material('rubble','#b8a587'),dress=material('ashlar','#cfbb98')
const stone=material('slate','#786e5d'),clay=material('tile','#905b44')
const oak=material('wood','#504036'),lead=material('lead','#716f6b')
const brick=material('brick','#955b48'),paint=material('paint','#233d4b')
const cove=stockSection('garsington-cove',[
  [-.5,-.5],[-.09,-.5],[-.08,-.27],[.01,-.05],[.19,.13],[.5,.23],[.5,.5],[-.5,.5]
])(dress)

function lights(f,id,x,y,n,height,spacing=.58,room){
  const width=n*spacing+.08
  // The head belongs to each light. Let their chamfers meet on a
  // narrow stone web with a single cill under the complete opening.
  const chamber=room??{station:f.survey(x,0),use:id==='landing'?'landing':id.startsWith('cellar-')?'store':undefined}
  for(let i=0;i<n;i++){
    const shift=spacing*(i-(n-1)/2)
    f.opening({id:id+'-'+i,kind:'segmental',rise:.142,
      x:x+shift,y,width:spacing-.106,height,lights:1,chamber:{...chamber,shift},
      bars:0,trim:dress,sill:dress,rows:Math.round(height/.253)})
  }
  f.box(x,y-height/2-.084,.05,width+.132,.122,.267,dress)
  return width
}

function threshold(f,id,x,width,height,colour){
  const sill=gradedSill(f,x,width,.115)
  historicDoor(f,{id,x,width,height,sill,head:'segmental',paint:colour.tint,trim:dress.tint})
  const bed=groundLevel(f,x,.25)-.36
  f.box(x,(sill+bed)/2,.14,width+.44,sill-bed,.47,dress)
  return sill+height
}

// The Green, SP5802. The public house stands at the end of the drive
// beyond the low cottage. Compare the 25-inch P.H. outline with SODC
// Neighbourhood Plan photograph 8 and the two obliques from The Green
// (April 2026). No projecting porch on the plan. The yard side of the
// cottage has two high lights, clear of its stack and the drive below.
const crossSite={period:1907,wall,source:'OS 25-inch SP5802. Garsington Neighbourhood Plan photo 8. The Green, April 2026.',
  inferred:'Heights, early joinery, rear openings, use of the stepped yard ranges and roof steps estimated.'}
function casement(f,id,x,y,width,height,lights=2){
  f.opening({id,x,y,width,height,lights,kind:'casement',rows:3,trim:'#e1dfce',sill:dress})
}

// At the rear the low workroom meets a blank bay of the long wall.
// The join is below the eaves. Dress the shoulder down each rake.
function yardWing(host,range,x,width,length,height,rise){
  const f=face(host,x-width/2,-range.depth-length/2,-pi/2)
  f.w=length
  const {ends,front:side}=streetRange({...crossSite,id:range.id+'-wing',depth:width,eaves:height,
    gableEnds:[-1],roof:{rise,cover:stone}},f)
  const front=ends[-1]
  const sill=gradedSill(front,-.72,1.11,.093)
  front.door({id:'yard',x:-.72,sill,width:.976,height:1.94,kind:'boarded',paint:'#443b2f'})
  front.box(-.72,sill-.247,.076,1.214,.494,.389,dress)
  casement(front,'light',.986,1.49,.923,.987)
  casement(side,'side',0,1.433,1.128,.943)
  for(const k of sides)front.beam(k*(width/2+.062),height+.061,-length+.058,
    0,height+rise+.181,-length+.058,.158,lead)
}

function innCourt(){
  const cottage=run(7111.64,4178.86,7112.95,4192.4)
  const low={...crossSite,id:'garsington/cross-cottage',eaves:3.12,depth:6.47,
    roof:{rise:3.08,cover:clay},gableEnds:[1]}
  const brows=[-2.52,1.18].map(x=>streetDormer(x,low,
    {width:1.89,lights:3,maxHeight:1.001,maxRise:.904,z:-.166}))
  low.roof.crossings=brows.map(b=>b.wing)
  const {front,rear,ends,model}=streetRange(low,cottage)
  for(const [i,b] of brows.entries())b.build(model,front,i)
  for(const [i,x] of [-4.531,-1.09,3.924].entries())casement(front,'room-'+i,x,1.486,1.58,1.26,3)
  threshold(front,'door',1.185,.969,1.987,paint)
  for(const k of sides){
    casement(ends[1],'attic-'+k,k*1.34,3.788,1.029,.904)
    stack(cottage,k>0?6.205:-2.149,5.717,-low.depth/2,2,'#995738')
  }
  casement(rear,'pantry',4.429,1.468,1.245,1.141)
  yardWing(cottage,low,1.232,4.124,4.957,2.279,.705)

  const yard=run(7136.77,4186.79,7138.85,4200.16)
  const pub={...crossSite,id:'garsington/three-horseshoes',eaves:4.935,depth:5.613,
    roof:{rise:2.628,cover:stone},gableEnds:[-1]}
  const bar=streetRange(pub,yard)
  for(const [i,x] of [-4.691,-1.978,1.461,4.376].entries()){
    casement(bar.front,'upper-'+i,x,3.727,1.078,1.155)
    if(i!==2)casement(bar.front,'bar-'+i,x,1.483,1.413,1.306,3)
    if(i<2)casement(bar.rear,'rear-'+i,i?2.729:-x,1.538,1.264,1.152)
  }
  threshold(bar.front,'entry',1.407,1.059,2.093,paint)
  bar.front.box(1.406,2.69,.081,4.504,.62,.153,oak)
  yard.sign('THREE HORSESHOES',1.406,2.691,.173,4.29,.492,oak.tint,'#e1d6ae')
  stack(yard,.651,7.021,-pub.depth/2,3,'#995738')
  yardWing(yard,pub,2.372,7.912,9.36,2.997,1.78)
}

// The lower OS range is crossed by two party lines. A single level
// floor here would emerge more than a metre above the meadow. Follow
// their stations and take each sill separately from the slope. The
// single step in the upper range is inferred from the fall to its lane.
function yardRow(id,from,to,depth,cuts){
  const row=run(...from,...to)
  let start=0,previous
  for(const [i,stop] of [...cuts,row.w].entries()){
    const width=stop-start
    const f=run(...row.survey(start-row.w/2,0),...row.survey(stop-row.w/2,0))
    const wide=width>7.5,w=wide?2.729:1.121,x=wide?.788:-.877
    const sill=gradedSill(f,x,w,.078),eaves=3.144,rise=depth*.403
    const {front}=streetRange({...crossSite,id:'garsington/'+id+'-'+i,depth,eaves,
      roof:{rise,cover:stone}},f)
    const base=groundLevel(f,x-w/2,.201)-.317
    front.door({id:'leaves',width:w,x,sill,height:wide?2.384:1.983,kind:'boarded',paired:wide,paint:'#654733'})
    front.box(x,(sill+base)/2,.049,w+.334,sill-base,.355,dress)
    front.box(x,sill+(wide?2.49:2.089),.028,w+.53,.203,.222,oak)
    casement(front,'yard',wide?-width*.328:.937,1.748,1.107,.864)
    if(i)for(const k of sides){
      // Bed the lower slates in a flashing on the uphill gable.
      const seat=eaves+previous-f.datum
      front.beam(-width/2-.043,seat+.094,k*depth/2-depth/2,
        -width/2-.043,seat+rise+.11,-depth/2,.143,lead)
    }
    previous=f.datum
    start=stop
  }
}

export function behindCross(){
  innCourt()
  yardRow('lower-yard',[7040.19,4170.83],[7060.96,4168.81],4.978,[10.23,15.18])
  yardRow('upper-yard',[7061.4,4136.29],[7074.71,4135.43],4.31,[5.62])
}

// OS 25-inch SP5802. The mapped east wall faces the green. Compare
// South Oxfordshire's Garsington Character Study and Neighbourhood
// Plan photograph 4, checked from SP 581 022 in April 2026 imagery.
// The two big gables light the classrooms. The little pair belong
// to the school house. Rear lights, joins and belfry section inferred.
export function oldSchool(){
  const s=run(7094.2,4262.05,7090.7,4237.9)
  const ext=4.11,eaves=4.25,depth=7.92,rise=3.42
  const main=face(s,ext/2,0)
  main.w=s.w-ext
  const record={period:1907,source:'OS 25-inch SP5802. SODC Garsington Character Study and Neighbourhood Plan photograph 4. East front April 2026.',
    inferred:'Belfry, heights, joins and rear openings estimated. The later low wall is not legible on the OS plan.'}
  const school={...record,id:'garsington/old-school',depth,eaves,wall,roof:{rise,cover:stone},gableEnds:sides,eavesTrim:false}
  const breaks=[[-7.58,4.78,3.02,.43],[-2.84,1.98,1.34,.22],[1.52,1.98,1.34,.22],[7.15,5.49,3.37,.43]]
  const bays=breaks.map(([x,width,rise,z])=>({x,width,rise,z}))
  // A single room behind each broad gable, also lit from the back.
  // Use its front as the common lamp station. Books, desk and
  // registers are inferred, separate from the house in the middle.
  const classroom=i=>({station:main.survey(bays[i].x,bays[i].z),use:'classroom'})
  school.roof.crossings=bays.map(g=>joinedGable(school,g).wing)
  const {front,rear,ends}=streetRange(school,main)
  front.course({y:.43,z:.046,height:.144,depth:.226,material:dress})
  let edge=-main.w/2
  for(const [i,{x,width,rise,z}] of bays.entries()){
    const room=i===0||i===3
    const end=face(main,x,z),id=(room?'room-':'house-')+i
    // Keep one uninterrupted reveal across the wall plate.
    gableFace(end,{width,base:-1.32,eaves,rise,wall})
    const g=front.elevation(id,end,{width,base:-1.32,top:eaves+rise,wall})
    front.abut(g,{base:-1.32,top:eaves})
    const gap=x-width/2-edge
    if(gap>.01)front.box(edge+gap/2,eaves-.11,.055,gap,.17,.215,cove)
    edge=x+width/2
    for(const k of sides){
      g.box(k*(width/2-.113),eaves/2-.66,-z/2,.226,eaves+1.32,z,wall)
      g.beam(k*width/2,eaves+.062,.018,0,eaves+rise+.166,.018,.219,dress)
      g.box(k*(width/2-.102),eaves-.063,.061,.366,.316,.32,dress)
    }
    g.course({y:.43,z:.046,height:.144,depth:.226,material:dress})
    if(room){
      const w=lights(g,'schoolroom',0,2.22,3,2.29,.78,classroom(i))
      hoodMould(g,{radius:w/2+.12,spring:3.535,drop:.38,colour:dress})
      g.opening({id:'loft',kind:'square',x:0,y:5.47,width:.36,height:.93,lights:1,bars:0,trim:dress})
    }else{
      lights(g,'upper',0,4.102,2,1.442,.54)
      const head=threshold(g,'entry',i===1?-.153:.153,.94,1.99,paint)
      hoodMould(g,{x:i===1?-.153:.153,spring:head+.09,radius:.657,rise:.21,drop:.34,colour:dress})
    }
  }
  front.box((edge+main.w/2)/2,eaves-.11,.055,main.w/2-edge,.17,.215,cove)
  lights(front,'house',-.674,1.42,2,1.39,.56)
  front.box(-.674,3.29,.048,1.12,.8,.123,dress)
  for(const k of sides){
    front.box(-.674,3.29+k*.438,.104,1.261,.079,.211,dress)
    front.box(-.674+k*.593,3.29,.099,.074,.799,.163,dress)
    lights(rear,'schoolroom-'+k,k*7.19,2.41,3,2.164,.72,classroom(k>0?0:3))
    lights(rear,'upper-'+k,k*1.74,3.423,2,1.21)
    lights(rear,'house-'+k,k*1.74,1.428,2,1.206)
  }
  threshold(rear,'garden',0,.946,1.931,oak)
  lights(ends[1],'end',0,2.12,3,2.32,.76,classroom(3))
  for(const [x,n] of [[-3.32,2],[4.43,3]])schoolStack(main,x,eaves+rise,-depth/2,n)
  bell(main,-.68,eaves+rise,-depth/2)

  // Narrow south bay with a lower drip over the entrance.
  const south=face(s,-main.w/2,-.249)
  south.w=ext
  const low=streetRange({...record,id:'garsington/school-south',depth:depth-.498,eaves:3.03,
    roof:{rise:3.87,cover:stone},wall,gableEnds:[-1]},south)
  threshold(low.front,'entry',ext/2-.77,.813,1.892,paint)
  lights(low.rear,'rear',0,1.715,2,1.384)
  schoolStack(south,-.81,6.9,.249-depth/2,1)
}

function schoolStack(f,x,y,z,n){
  const w=.405*n+.142
  flashBreast(f,x,y,z,w)
  f.box(x,y-.154,z,w,1.84,.735,wall)
  f.box(x,y+.746,z,w+.143,.161,.872,dress)
  for(let i=0;i<n;i++){
    const u=x+.405*(i-(n-1)/2)
    f.box(u,y+1.244,z,.38,1.173,.53,dress)
    f.box(u,y+1.801,z,.435,.145,.622,dress)
    f.box(u,y+1.882,z,.393,.085,.563,dress)
    f.box(u,y+1.93,z,.218,.02,.29,oak)
  }
}

function bell(f,x,y,z){
  const frame=retain(face(f,x,z),'school-bell')
  flashBreast(f,x,y,z,1.06)
  frame.box(0,y-.087,0,1.08,1.124,1.08,dress)
  frame.box(0,y+.486,0,1.195,.123,1.195,lead)
  for(const k of sides)for(const j of sides){
    frame.box(k*.433,y+1.161,j*.433,.106,1.254,.106,oak)
    frame.beam(k*.433,y+1.316,j*.433,0,y+1.761,j*.433,.081,oak)
  }
  frame.box(0,y+1.734,0,1.062,.127,1.061,oak)
  frame.cyl(0,y+1.503,0,.022,.026,.449,oak,8)
  revolve(frame,reliefColour('#826f4a','iron'),[[1.36,.075],[1.316,.134],[1.23,.17],[1.078,.209],
    [1.01,.274],[.974,.278],[.963,.239],[1.206,.141]].map(([v,r])=>[y+v,r]),{steps:16})
  frame.ball(0,y+.962,0,.063,.073,.063,lead)
  frame.cyl(0,y+1.981,0,.069,.874,.464,lead,4,0,0,pi/4)
  frame.cyl(0,y+2.318,0,.018,.047,.348,lead,8)
}

// NHLE 1047686, SP 58220 01958, before Tylden's loggia and the new
// garden. OS 25-inch footprint and Garsington Neighbourhood Plan,
// photographs 1–3. Lower side bays are included in the mapped width.
// Ridges, stair head, basement levels and the hidden returns estimated.
export function manor(){
  const f=run(7229.65,4538,7209.15,4538.86)
  const width=14.32,depth=13.32,eaves=6.38,rise=3.78
  const centre=face(f,0,0)
  centre.w=width
  const record={period:1907,source:'OS 25-inch SP5801. NHLE 1047686 and 1001095. Garsington Neighbourhood Plan photographs 1–3.',
    inferred:'Before Tylden. Roof section, lead flat, stair turret, wings and basement levels inferred.'}
  const spec={...record,id:'garsington/manor',wall,eaves,depth,roof:{rise,cover:clay},eavesTrim:false}
  const dormers=[-4.36,0,4.36].map(x=>streetDormer(x,{...spec,depth:depth/2},
    {width:2.34,lights:3,maxRise:1.08}))
  const {front,rear,model}=streetRange(spec,centre,g=>{
    const d=depth/2,{fall,thickness}=pitchSection(d,rise)
    const y=eaves+thickness/2
    const wings=dormers.map(g=>g.wing)
    for(const z of [-d/2,-1.5*d]){
      wings.push({z,width,depth:d+.216,rise:rise+fall*.108,y:y-fall*.108})
      parapets(g,width,z,d,eaves,rise)
    }
    // The two short ridges close the ring around a square lead flat.
    // Its level is set by the intersection with all four inward pitches.
    for(const k of sides)wings.push({x:k*d/2,z:-d,y,width:d,depth:d,rise,yaw:pi/2})
    const seat=y+1.05*fall
    const flat=roofFootprint({z:-d,width:2.1,depth:2.1})
    const openings=[]
    for(const k of sides)for(const z of [-d/2,-d*1.5]){
      const x=k*(width/2-.415)
      openings.push({plan:roofFootprint({x,z,width:.816,depth:1.56}),apron:.144,upstand:.188})
      chimney(g,x,z,y+rise)
    }
    const leadFlat={points:flat.map(([x,z])=>[x,seat,z]),colour:lead}
    roofPlanes(g,{wings,openings,faces:[leadFlat],thickness,colour:clay})
    stairHead(face(g,0,-d),seat)
  })
  for(const [i,dormer] of dormers.entries())dormer.build(model,front,i)
  for(const side of [front,rear]){
    side.box(0,eaves-.139,.063,width,.293,.28,cove)
    side.course({y:.784,height:.128,depth:.252,z:.044,material:dress})
  }
  for(const k of sides){
    for(const [i,n] of [2,3,2].entries()){
      const x=k*(1.948+i*2.121)
      lights(front,'upper-'+k+'-'+i,x,4.833,n,1.436)
      lights(front,'lower-'+k+'-'+i,x,1.972,n,1.629)
    }
    hoodMould(front,{x:k*4.033,spring:2.954,radius:2.932,drop:.191,colour:dress})
    lights(rear,'lower-'+k,k*5.468,2.146,4,1.642)
    lights(rear,'upper-'+k,k*5.468,4.908,3,1.452)
  }
  lights(front,'landing',0,4.833,1,1.436)
  for(const x of [-2.65,-.95,.95,2.65]){
    lights(rear,'lower-'+x,x,2.146,1,1.642)
    lights(rear,'upper-'+x,x,4.908,1,1.452)
  }
  for(const x of [-5.412,-2.84,.782,4.175])lights(rear,'cellar-'+x,x,.414,2,.524,.46)
  const sill=gradedSill(front,0,1.7,.158)
  historicDoor(front,{id:'north',head:'round',kind:'panelled',hardware:'brass',paired:true,
    width:1.346,height:2.58,columns:2,sill,trim:dress.tint})
  front.box(0,sill-.235,.176,1.922,.47,.582,dress)
  porch(front,sill+2.58)

  for(const k of sides){
    const wing=face(f,k*(f.w+width)/4,0)
    wing.w=(f.w-width)/2
    const h=5.626,r=2.947
    const low=streetRange({...record,id:'garsington/manor-'+(k<0?'east':'west'),wall,depth,eaves:h,
      roof:{rise:0,cover:clay},gableEnds:[k],eavesTrim:false},wing,g=>{
      const wings=[]
      for(const z of [-depth/4,-depth*.75]){
        wings.push({z,y:h+.082,width:g.w,depth:depth/2,rise:r})
        parapets(g,g.w,z,depth/2,h,r,[k])
      }
      roofPlanes(g,{wings,thickness:.143,colour:clay})
    })
    if(k<0)eastDoor(low.ends[k])
    for(const a of [low.front,low.rear]){
      lights(a,'chamber',0,4.356,2,1.297)
      lights(a,'lower',0,1.867,a===low.rear?3:2,1.466)
      a.box(0,h-.132,.053,a.w,.29,.28,cove)
    }
  }
  forecourt()
}

function parapets(g,width,z,d,eaves,rise,ends=sides){
  for(const k of ends){
    const x=k*(width/2-.138)
    g.gable(x,eaves,z,.276,rise,d,wall)
    for(const t of sides){
      const b=z+t*d/2
      g.beam(x,eaves+.109,b,x,eaves+rise+.191,z,.328,dress)
      g.box(x,eaves-.012,b,.442,.271,.49,dress)
      g.box(x,eaves-.217,b,.309,.149,.331,dress)
    }
    g.box(x,eaves+rise+.27,z,.338,.323,.338,dress)
    g.box(x,eaves+rise+.466,z,.435,.086,.435,dress)
    g.ball(x,eaves+rise+.682,z,.198,.198,.198,dress)
  }
}

function chimney(f,x,z,y){
  f.box(x,y-.593,z,.816,2.431,1.56,wall)
  f.box(x,y+.624,z,.926,.145,1.662,dress)
  for(const k of sides){
    f.box(x,y+1.318,z+k*.373,.605,1.374,.635,brick)
    f.box(x,y+1.862,z+k*.373,.724,.112,.713,brick)
    f.box(x,y+2.022,z+k*.373,.704,.113,.715,brick)
    f.box(x,y+2.08,z+k*.373,.348,.016,.368,oak)
    f.flue(x,y+2.11,z+k*.373)
  }
}

function stairHead(f,y){
  const top=y+2.48
  f.box(0,y+.944,0,1.607,2.167,1.607,oak)
  for(let i=0;i<4;i++){
    const g=face(f,0,0,i*pi/2)
    g.box(0,top-.354,.751,1.573,.699,.162,wall)
    g.box(0,top-.69,.818,1.713,.107,.119,oak)
    g.box(0,top,.818,1.713,.132,.131,oak)
    for(const u of [-.767,0,.767])g.box(u,top-.35,.818,.118,.615,.131,oak)
  }
  const rings=[[0,1.061],[.17,.842],[.69,.681],[.998,.421],[1.17,.047]]
    .map(([v,r])=>[[-r,top+v,r],[r,top+v,r],[r,top+v,-r],[-r,top+v,-r]])
  loft(f,reliefColour(clay.tint,'tile'),rings,{smooth:false,caps:true,range:1600})
  f.cyl(0,top+1.272,0,.027,.073,.234,lead,8)
}

function porch(f,head){
  const hood=material('wood','#977850')
  f.box(0,head+.072,.13,.275,.374,.308,dress)
  for(const k of sides){
    f.box(k*.946,head-.315,.111,.208,.682,.318,hood)
    f.box(k*.946,head-.011,.369,.235,.146,.825,hood)
    f.beam(k*.946,head-.516,.191,k*.946,head-.08,.698,.143,hood)
  }
  // The hood curves across the door while its sheet falls away from
  // the facade. Carry the same arc out over the ends of the brackets.
  const arc=Array.from({length:17},(_,i)=>{
    const x=(i-8)*.161,y=head+.019+Math.sqrt(8.49-x*x)-2.611
    return [[x,y,0],[x,y-.068,.861],[x,y+.021,.861],[x,y+.101,0]]
  })
  loft(f,reliefColour(hood.tint,'wood'),arc,{smooth:false,caps:true})
}

function eastDoor(f){
  const sill=gradedSill(f,0,1.4,.14)
  historicDoor(f,{id:'east',sill,head:'square',width:1.156,height:2.29,trim:dress.tint})
  f.box(0,sill-.26,.172,1.624,.52,.53,dress)
  const y=4.048
  f.opening({id:'oval',kind:'fixed',x:0,y,width:1.29,height:1.59,lights:1},()=>{
    const draw=stoneTrace(mouldings(f,640)),pale=reliefColour(dress)
    const oval=r=>Array.from({length:36},(_,i)=>{
      const t=pi*i/18
      return [(.41+r)*Math.sin(t),y+(.56+r)*Math.cos(t)]
    })
    draw.plane(reliefColour(wall),0,[[-.645,y-.795],[.645,y-.795],[.645,y+.795],[-.645,y+.795]],[oval(.196)])
    draw.bevel(pale,oval(.196),-.01,oval(.138),.12)
    draw.bevel(pale,oval(.138),.12,oval(.043),.12)
    draw.bevel(pale,oval(.043),.12,oval(0),-.125)
    stoneTrace(glassFaces(f,640)).plane(reliefColour('#4e606b','glass'),-.108,oval(0))
    const bars=retain(f,'oval')
    bars.box(0,y,-.081,.031,1.12,.035,lead)
    bars.box(0,y,-.081,.82,.031,.035,lead)
  })
}

// NHLE 1001095. Keep both leaves open into the gravel court. Their
// swept heads rise towards the hanging stiles (photograph 1).
function forecourt(){
  const f=retain(run(7228,4515,7214,4516),'forecourt-gate')
  const iron=material('iron','#393731'),axis=1
  for(const k of sides){
    const u=axis+k*2.156,level=groundLevel(f,u,0)
    const g=face(f,u,0)
    for(const [y,w,h] of [[-.013,.943,.746],[1.537,.819,2.487],[2.76,.91,.131],
      [2.877,.982,.114],[2.988,1.133,.135],[3.118,.806,.144],[3.231,.59,.112]]){
      g.box(0,y+level,0,w,h,w,dress)
    }
    g.ball(0,level+3.557,0,.293,.303,.293,dress)
    for(const t of sides)for(const j of sides)g.box(t*.33,level+1.552,j*.417,.085,2.158,.056,dress)
    g.obstacle(0,0,.947,.947)
    const edge=u+k*.408,w=f.w/2-k*edge,mid=edge+k*w/2
    f.box(mid,level+.066,0,w,.997,.437,dress)
    f.box(mid,level+.612,0,w,.129,.51,dress)
    f.obstacle(mid,0,w,.439)
    for(const y of [.737,1.724])f.box(mid,level+y,0,w,.052,.047,iron)
    const n=Math.round(w/.149)
    for(let j=0;j<n;j++){
      const x=edge+k*(j+.5)*w/n
      f.box(x,level+1.274,0,.028,1.246,.028,iron)
      f.cyl(x,level+1.918,0,.008,.05,.157,iron,4)
    }
    const gate=face(f,u-k*.461,-.057,pi/2),h=x=>level+1.732+.324*(1-x/1.681)**2
    for(const y of [.231,.956])gate.box(.841,level+y,0,1.688,.065,.075,iron)
    for(let i=0;i<=12;i++){
      const x=i*.14,y=h(x),size=i%12?.029:.071
      gate.box(x,(y+level+.23)/2,0,size,y-level-.061,size,iron)
      gate.cyl(x,y+.206,0,.008,.056,.173,iron,4)
      if(i)gate.beam(x-.14,h(x-.14),0,x,y,0,.061,iron)
    }
    for(const y of [.23,1.54])gate.box(.023,level+y,.046*k,.14,.093,.188,iron)
    gate.obstacle(.84,0,1.688,.076)
  }
}
