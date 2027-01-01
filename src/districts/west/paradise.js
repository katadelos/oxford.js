import {paradiseCourts} from './paradiseStreetCourts.js'
import {frontage,depth as farmersDepth} from '../../survey/farmers.js'
import {farmersRooms,farmersCasement,jettyFront,verge,eaves,spout,rainPipe,flueHead,serviceHead,yardCoping,tapHood} from './farmersRooms.js'
import {farmersBill,farmersLantern} from './farmersFurniture.js'
import {oldMalthouse} from './paradiseStreetMalt.js'
import {paving,divide} from './churchSouthFabric.js'
import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {facingDepth as leaf} from '../../core/facade.js'
import {run,face,gradedSill,stack,wall,iron,slate,oak,stone,pi,sides} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'

const wash=material('render','#dbc6a2'),tile='#794936',tar='#352b28',paint='#364339',chalk='#e6d9bd'
const red=material('brick','#96513d'),rubble=material('rubble','#b7a17f')
const period=1907

function light(f,id,x,y,width,height,lights=3,rows=4,kind='sash',trim=chalk){
  f.opening({id,x,y,width,height,lights,rows,kind,trim:material('paint',trim)})
}

function entry(f,id,x,width,height,col=paint,options={}){
  const sill=gradedSill(f,x,width,.12)
  f.door({id,x,width,height,sill,paint:col,trim:tar,...options})
  f.box(x,sill-.13,.147,width+.23,.246,.415,stone)
}

function gable(model,id,f,width,base,eaves,rise,wall){
  gableFace(f,{width,base,eaves,rise,wall})
  return model.elevation(id,f,{width,base,top:eaves+rise,wall})
}

function range(id,from,to,depth,eaves,rise,wall,source,inferred,cover=tile,ends=sides){
  return streetRange({id:'paradise/'+id,from,to,depth,eaves,wall,gableEnds:ends,
    roof:{rise,cover},period,source,inferred})
}

// No.20. Phipson's 1901 watercolour POX0077887 gives the oxblood dado and
// return. Museum of Oxford City Stories 920 image 2, early 1900s, shows
// two thresholds, the high central light, lamp, poster and successive
// stacks. Image 1, 2025, shows the left gable beyond the middle.
// NHLE 1111745 locates the jetty on the north. Omit modern hanging sign.
export function jollyFarmers(){
  const p=run(...frontage),w=p.w,d=farmersDepth,h=5.34
  const base=-1.22,soffit=2.36,jetty=.41,breast=2.58
  const source='OS 25-inch PH, POX0077887 (1901), MOX City Stories 920.2, NHLE 1111745, EA DSM ridge ~8 m'
  const model=building(p,{id:'paradise/jolly-farmers',width:w,depth:d,eaves:h,
    roof:{rise:2.53,cover:tile},period,source:source+', CAMRA Oxford guide (2015), two surviving low-beamed rooms',wall:wash,
    inferred:'Jetty depths, tile colours, joinery profiles, leadwork, drainage, rear openings, lettering, poster, room division and fittings'})
  const dado=material('render','#874330')
  p.footprint(0,-d/2,w,d)
  const bar=model.elevation('front',p,{base,top:soffit,wall:dado,skin:true})
  const back=model.elevation('rear',face(p,0,-d,pi),{base,wall:wash,skin:true})
  farmersRooms(bar,back,base,soffit,dado)
  bar.course({y:.19,height:.33,depth:.084,material:'#5e3025'})
  tapHood(p,-3.17,2.08,2.35)
  p.box(0,(soffit+breast)/2,(jetty+leaf-d)/2,w+.035,breast-soffit,d+jetty-leaf,tar)
  const fronts=[{id:'east',span:3.15,rise:2.39,z:.59},{id:'west',span:2.86,rise:2.51,z:.49}]
    .map((g,i)=>({...g,x:sides[i]*(w-g.span)/2}))
  jettyFront(p,fronts)
  p.box(0,(h+breast)/2,(jetty-d)/2,w,h-breast,d+jetty-2*leaf,wash)
  const ridge=(jetty-d)/2
  const wings=[{width:w+.14,y:h,z:ridge,depth:d+jetty+.16,rise:2.53}]
  for(const k of sides)p.gable(k*(w/2-.088),h,ridge,.176,2.53,d+jetty,wash)
  for(const {id,x,span,rise,z} of fronts){
    const depth=z-ridge
    const f=gable(model,id+'-gable',face(p,x,z),span,breast,h,rise,wash)
    p.box(x,(h+breast)/2,(z+jetty)/2-leaf,span,h-breast,z-jetty,wash)
    p.box(x,breast-.079,(z+jetty)/2,span,.166,z-jetty,tar)
    wings.push({x,y:h,z:(z+ridge+.12)/2,width:depth+.12,depth:span+.102,rise,yaw:pi/2})
    verge(f,span/2+.051,h,rise,.118)
    farmersCasement(f,'chamber',0,4.02,1.34,1.23,3,4)
    farmersCasement(f,'loft',0,6.12,1.02,.81,3,3)
  }
  const centre=model.elevation('landing',face(p,.145,jetty),{width:w-6.01,base:breast,skin:true})
  farmersCasement(centre,'stair',-.725,4.47,.91,1.28,2,4)
  // The lower end disappears into the deeper cheek, clear of the
  // head of the stair light. Concealed runs within the jets are inferred.
  eaves(centre,-1.351,1.351,h-.068,.037,.025)
  spout(centre,[[-1.207,h-.141,.131],[-1.207,h-.183,.131],[-1.237,h-.21,.131],
    [-1.374,h-.219,.131]])
  eaves(back,-w/2+.038,1.565,h-.066,.048,.037)
  rainPipe(back,-w/2+.155,h-.263,.136,0)
  for(const {x,z} of fronts){
    const k=Math.sign(x),u=k*(w/2-.131)
    rainPipe(p,u,h-.202,z+.103,z,{jog:true})
    spout(p,[[u,h-.047,z-.023],[u,h-.047,z+.079],[u,h-.065,z+.103],[u,h-.093,z+.103]])
  }
  for(const k of sides)verge(face(p,k*w/2,ridge,k*pi/2),wings[0].depth/2,h,2.53,.069)

  const chimneys=[[-3.88,8.22],[3.91,7.79]]
  roofPlanes(p,{wings,colour:tile,thickness:.096,openings:chimneys.map(([x])=>({
    plan:roofFootprint({x,z:ridge,width:.946,depth:.736}),apron:.12,upstand:.133}))})
  for(const [x,y] of chimneys)flueHead(p,x,y,ridge,red)
  farmersLantern(p)
  const flank=face(p,w/2,-2.59,pi/2)
  farmersBill(face(flank,-1.219,0))
  // Phipson's dark vertical goes all the way up the verge to the
  // shoulder of the chimney. Read it as an open vent, not an eaves outlet.
  rainPipe(flank,-.2,8.734,.157,0,{vent:true})
  farmersCasement(back,'attendant',3.24,3.96,.94,.95,2,3)
  // Two successive gables in Phipson. The rear roof runs east, lower,
  // towards the small still-house and turns with the splay of the yard.
  const tail=4.247
  const rear=range('jolly-farmers/return',p.survey(w/2+1.501,-d-tail),
    p.survey(w/2-5.959,-d-tail),tail,4.92,1.83,wash,
    source,'Rear windows, rubble height and roof pitch')
  const west=rear.ends[-1],band={y:.745,height:3.17+2*(bar.datum-west.datum),depth:.066,material:dado}
  west.course(band)
  west.box(-tail/2,band.y,0,.066,band.height,.066,dado)
  // Carry the band round the exposed shoulder, to the return of the
  // main range. Its top follows a single level across the two datums.
  rear.rear.course({...band,from:rear.rear.w/2-1.501,to:rear.rear.w/2})
  farmersCasement(west,'landing',.14,3.42,.68,.87,2,3)
  rainPipe(west,-2.01,4.715,.122,.033,{sideFeed:true})
  eaves(rear.rear,rear.rear.w/2-1.504,rear.rear.w/2,4.872,.081,-.024)
  spout(west,[[-2.299,4.781,-.12],[-2.299,4.773,.077],[-2.254,4.771,.122],
    [-2.07,4.765,.122],[-2.021,4.736,.122]])
  eaves(rear.front,-3.76,3.76,4.852,.084,.044)
  rainPipe(rear.front,-3.529,4.634,.163,0)
  farmersCasement(rear.front,'yard',-.41,3.51,1.05,1.07,2,3)
  entry(rear.front,'cellar',-1.76,.92,1.96,oak)
  serviceHead(rear.front,-1.76,.92,1.96,gradedSill(rear.front,-1.76,.92,.12))
  const outhouse=range('jolly-farmers/still',[-2.94,471.88],[-3.28,473.89],2.13,2.43,.94,red,
    source,'Yard door, eaves and roof pitch')
  entry(outhouse.front,'door',0,.82,1.94,oak)
  serviceHead(outhouse.front,0,.82,1.94,gradedSill(outhouse.front,0,.82,.12))
  eaves(outhouse.front,-.99,.99,2.353,.086,.029)
  rainPipe(outhouse.front,-.849,2.155,.172,0)
  const yard=run(-8.33,470.3,-10.62,481.3),t=.35
  const screen=building(yard,{id:'paradise/jolly-farmers/yard',period,source,width:yard.w,
    eaves:2.54,depth:t,wall:red,inferred:'Door detail, coping height and bond'})
  const door=screen.elevation('front',yard,{base:-1.2,skin:true})
  yard.box(0,.67,-(t+leaf)/2,yard.w,3.74,t-leaf,red)
  yard.block(0,-t/2,yard.w,t)
  yardCoping(yard,t)
  entry(door,'yard',-2.8,1.05,2.13,paint,{kind:'boarded'})
  serviceHead(door,-2.8,1.05,2.13,gradedSill(door,-2.8,1.05,.12))
  for(const edge of [[-10.62,481.3,-9.98,485.1],[-9.98,485.1,-7.74,488.03],[-7.74,488.03,-3.06,489.98]])
    wall(...edge,2.18,red)
}

// Greyfriars, NHLE 1369431. The two early C18 entrances face at
// right angles. Street View RVfQSX7VCgvZJwvNIRmzPA (Sept 2024) shows
// an arched hood over the roundel, scrolled feet, a recessed segmental
// head, fluted jambs and an outer step. Garden carving inferred by analogy.
function portal(f,x){
  entry(f,'doorway',x,1.12,2.17,tar,{kind:'boarded',trim:chalk})
  const g=retain(face(f,x,0),'greyfriars-carving'),stonework=new Color(chalk)
  const path=(r,y,rise)=>Array.from({length:21},(_,i)=>{
    const t=pi*i/20
    return [-r*Math.cos(t),y+rise*Math.sin(t),.118]
  })
  const bead=[[-.073,0],[.066,0],[.105,.028],[.129,.092],[.149,.11],[.149,.15],[-.073,.15]]
  for(const k of sides){
    g.box(k*.747,1.38,.084,.316,2.73,.206,chalk)
    for(let j=-1;j<=1;j++)g.box(k*.747+j*.073,1.32,.197,.035,2.26,.043,'#ccba9d')
    g.box(k*.747,2.394,.122,.397,.16,.291,chalk)
    const coil=Array.from({length:25},(_,i)=>{
      const r=.19-i*.006,t=i*.301
      return [k*(.673+r*Math.cos(t)),3.204+r*Math.sin(t),.223]
    })
    sweep(g,stonework,coil,[[-.02,-.03],[.07,-.03],[.07,.03],[-.02,.03]],{up:[0,0,1],closed:true,caps:true})
  }
  g.box(0,2.632,.064,1.785,.564,.17,chalk)
  sweep(g,stonework,path(.671,2.281,.208),bead,{up:[0,0,1],closed:true,caps:true})
  g.box(0,2.581,.181,.215,.247,.19,chalk)
  sweep(g,stonework,[[-.98,2.783,.094],[.98,2.783,.094]],
    [[-.096,0],[.091,0],[.102,.049],[.225,.121],[.245,.173],[-.096,.173]],{closed:true,caps:true})
  g.box(0,3.118,.051,1.467,.356,.196,chalk)
  g.cyl(0,3.31,.127,.475,.475,.237,chalk,28,0,pi/2)
  g.cyl(0,3.31,.252,.328,.328,.024,'#af9c7e',28,0,pi/2)
  for(let j=0;j<8;j++){
    const t=j*pi/4
    g.ball(.18*Math.cos(t),3.31+.18*Math.sin(t),.284,.099,.094,.057,chalk)
  }
  g.ball(0,3.31,.296,.125,.125,.094,chalk)
  sweep(g,stonework,path(.777,3.238,.602),bead,{up:[0,0,1],closed:true,caps:true})
}

function greyfriars(s){
  const source='Greyfriars, NHLE 1369431, Hassall et al. fig.62, OS 25-inch and 2024 street fabric'
  const inferred='Window joinery and colour, service entrances and rear schedule'
  const lime=material('render','#d4c49f'),ochre=material('render','#d8b879')
  // POX0077887 and MOX 920.2 show a tall exposed flank above the PH.
  // Keep the older house between the pub and west range. Exclude the
  // modern link described in NHLE. kdvmW5vN07tEDiITO12Jhw, Sept 2024.
  const house=range('greyfriars/house',[8.71,461.28],[2.08,461.13],6.01,7.91,2.38,lime,source,inferred)
  for(const x of [-1.55,1.58])for(const y of [4.13,6.82])light(house.front,'room-'+x+'-'+y,x,y,1.15,1.28)
  light(house.front,'lower',1.33,1.55,1.08,1.38)
  entry(house.front,'hall',-1.76,1.03,2.21,paint,{fanlight:'square',fanHeight:.36})
  stack(house.front,2.55,10,-3.14,2,red)
  const west=range('greyfriars/west',[20.29,461.15],[8.71,461.28],7.27,8.14,2.82,lime,source,inferred)
  for(const y of [4.21,6.85])for(const x of [-3.91,-.65,2.98])light(west.front,'room-'+x+'-'+y,x,y,1.28,1.42)
  light(west.front,'small',2.9,1.71,.68,.71,2,2,'casement')
  stack(west.front,4.83,10.58,-3.69,4,red)
  for(const y of [1.68,4.37,6.91])for(const x of [-1.67,1.56])light(west.ends[-1],'court-'+x+'-'+y,x,y,1.23,1.45)
  for(const {front,rear} of [house,west]){
    front.course({y:.222,height:.36,depth:.061,material:tar})
    downpipe(front,{head:false,path:[[.69,7.8,.117],[.69,.14,.117],[.69,.059,.238]]})
    for(const y of [1.57,4.16,6.74])for(const k of sides){
      const x=k*rear.w*.241
      if(y===1.57&&k<0)entry(rear,'rear-door',x,.97,2.15,oak)
      else light(rear,'rear-'+k+'-'+y,x,y,1.05,y>6?1.16:1.41)
    }
  }
  const east=range('greyfriars/east',[33.19,458.72],[31.42,470.16],5.68,7.95,2.84,ochre,source,inferred)
  const street=east.ends[-1]
  for(const [x,y] of [[-1.3,1.66],[1.43,1.66],[1.43,4.46],[-1.3,6.91]])light(street,'street-'+x+'-'+y,x,y,1.05,1.42)
  street.course({y:.179,height:.32,depth:.061,material:tar})
  portal(east.front,0)
  for(const x of [-3.61,3.55])for(const y of [1.68,4.38,6.92])light(east.front,'garden-'+x+'-'+y,x,y,1.2,1.5)
  for(const y of [1.64,4.28,6.94])for(const k of sides)light(east.ends[1],'orchard-'+k+'-'+y,k*1.21,y,1.08,1.32)
  stack(east.front,.92,10.17,-3.02,4,red)
  const p=run(33.09,459.22,20.31,461.18),depth=.41
  const model=building(p,{id:'paradise/greyfriars/wall',period,source,width:p.w,eaves:2.992,
    wall:lime,depth,inferred:'Moulding profiles, relief and timber leaf'})
  const gate=model.elevation('front',p,{base:-1,skin:true})
  p.box(0,.996,-(depth+leaf)/2,p.w,3.992,depth-leaf,lime)
  p.box(0,3.013,-.19,p.w+.026,.127,.526,stone)
  p.block(0,-depth/2,p.w,depth)
  portal(gate,-4.86)
  entry(gate,'service',5.12,.87,2.12,oak,{kind:'boarded'})
  wall(19.94,468.5,31.42,470.16,2.17,rubble)
  tree(s,26.45,465.2,7.6)
}

// H.G.W. Drinkwater, 1892. The Castle Tavern photos show four short
// ground windows along the east, a pair of cellar grilles, two unequal
// upper lights and a projecting cross gable carried by the joist ends.
// Use the surviving frame, omitting the new terrace, posters and lamps.
function paradiseHouse(){
  const p=run(45.11,460.18,38.94,459.16),w=p.w,d=13.1,h=6.44,rise=2.84
  const dark='#302729',plaster=material('render','#e2d4b9'),a=w/2,lobby=1.54,beam=3.48
  const model=building(p,{id:'paradise/paradise-house',period,width:w,depth:d,eaves:h,wall:plaster,
    roof:{rise,cover:tile},outline:[[-a,-lobby],[-a+lobby,0],[a,0],[a,-d],[-a,-d]].map(v=>p.survey(...v)),
    source:'Oxford Heritage Walks 5 n.241. OS PH. EA DSM 9–10m. OpenTable 84559081, 86795698-1',
    inferred:'Timber sections, period lettering, window divisions, entry steps and rear lights'})
  // Frame each opening with the jambs in the photograph. Posts upstairs
  // end on the bressummer and stop against the transoms of the big lights.
  const panel=(id,plane,width,base,top,wall)=>model.elevation(id,plane,{base,top,width,wall,skin:true})
  // Ground occupancy stops at the entrance returns. All five faces
  // have an outer leaf, so only the projected corner needs a soffit.
  p.block(lobby/2,-d/2,w-lobby,d)
  p.block(-a+lobby/2,-d/2-lobby/2,lobby,d-lobby)
  const east=face(p,-a,-d/2,-pi/2)
  const opening=(f,id,x,y,width,height,n)=>light(f,id,x,y,width,height,n,4,'casement',chalk)
  for(const [id,f,length,hand,windows] of [
    ['north',p,w,-1,[[-.59,.96],[1.66,.96]]],
    ['east',east,d,1,[[-5.39,1.05],[-3.08,1.05],[-.21,1.05],[3.67,1.05]]]]){
    const span=length-lobby,offset=-hand*lobby/2,g=face(f,offset,0)
    const plinth=panel(id+'-cellar',g,span,-1.21,1.39,red)
    const bar=panel(id+'-bar',face(f,offset,0),span,1.39,beam,plaster)
    for(const y of [1.39,3.33])bar.box(0,y,.063,span,.157,.159,dark)
    for(const u of sides)bar.box(u*(span/2-.046),2.39,.044,.118,2.05,.133,dark)
    for(const [i,[u,width]] of windows.entries()){
      const x=u-offset
      opening(bar,'bar-'+i,x,2.21,width,1.21,3)
      for(const k of sides)bar.box(x+k*(width/2+.065),2.39,.044,.115,1.92,.134,dark)
      bar.box(x,2.901,.058,width+.22,.112,.133,dark)
      if(hand===1&&i<2){
        light(plinth,'cellar-'+i,x,.66,1.03,.46,4,1,'fixed',tar)
        plinth.box(x,.969,.034,1.31,.122,.131,red)
      }
    }
  }
  const door=panel('lobby',face(p,-a+lobby/2,-lobby/2,-pi/4),lobby*Math.SQRT2,-1.21,beam,plaster)
  door.door({id:'entry',width:1.17,height:2.32,paint,trim:dark,sill:.334,fanlight:'square',fanHeight:.539})
  for(const k of sides){
    door.box(k*.982,1.19,.03,.18,4.58,.209,dark)
    door.beam(k*.95,2.65,.093,k*.64,3.43,.093,.13,dark)
    door.cyl(k*.89,2.29,.23,.137,.096,.33,{gas:'#ffd58a'},4)
    door.cyl(k*.89,2.52,.23,.033,.188,.14,iron,4)
  }
  for(let i=0;i<3;i++)door.box(0,.018+i*.115,.522-i*.19,1.56,.172,.36,stone)
  p.box(-a+lobby/2,beam-.028,-lobby/2,lobby+.104,.087,lobby+.104,dark)
  p.box(a-leaf/2,2.6,-d/2,leaf,7.68,d-2*leaf,plaster)
  const front=gable(model,'front',face(p,0,0),w,beam,h,rise,plaster)
  const rear=gable(model,'rear',face(p,0,-d,pi),w,-1.21,h,rise,plaster)
  for(const k of sides){
    light(rear,'chamber-'+k,k*1.48,5.11,1.25,1.45,3)
    if(k===1)entry(rear,'delivery',1.48,1.41,2.32,oak,{kind:'boarded',paired:true})
    else light(rear,'kitchen',-1.48,1.91,1.37,1.45,3)
  }
  function frame(f,len,x,width,n,top){
    const timber=retain(f,'drinkwater-'+top)
    for(const y of [3.54,4.38,6.41])timber.box(0,y,.056,len+.04,.136,.154,dark)
    const gap=width/2+.059
    for(const k of sides){
      const start=x+k*gap,distance=len/2-k*start,steps=Math.max(1,Math.round(distance/.47))
      for(let i=0;i<=steps;i++){
        const u=start+k*distance*i/steps
        timber.box(u,4.964,.046,.113,2.951,.121,dark)
        if(i%2===0)timber.beam(u,3.261,-.278,u,3.472,.074,.125,dark)
      }
    }
    const intervals=Math.round(width/.463)
    for(let i=1;i<intervals;i++)timber.box(x+width*(i/intervals-.5),3.972,.062,.11,.823,.136,dark)
    opening(f,'upper',x,(4.46+top)/2,width,top-4.46,n)
    if(top<6.271)timber.box(x,(top+6.36)/2,.054,.113,6.36-top,.131,dark)
  }
  function braces(f,width,r){
    for(let i=-4;i<=4;i++){
      const top=r*(1-Math.abs(i)/5)
      f.box(i*width/10,h+top/2,.084,.126,top,.18,dark)
    }
    for(const k of sides){
      f.beam(k*width/2,h,.15,0,h+r,.15,.181,dark)
      f.beam(k*.82,h+r*.63,.15,0,h+r*.29,.15,.11,dark)
    }
    f.box(0,h+r*.29,.118,width*.71,.14,.23,dark)
  }
  frame(front,w,1.54,2,4,6.045)
  braces(front,w,rise)
  const span=4.55,axis=(d-span)/2,projection=.36
  const upper=panel('east',face(east,-span/2,0),d-span,beam,h,plaster)
  frame(upper,d-span,span/2-.64,1.46,4,5.884)
  const bay=gable(model,'oriel',face(east,axis,projection),span,beam,h,2.72,plaster)
  frame(bay,span,0,2.33,6,6.217)
  braces(bay,span,2.72)
  east.box(axis,4.96,projection/2-leaf,span,h-beam,projection,plaster)
  east.box(axis,beam-.07,projection/2,span,.151,projection,dark)
  for(let i=-5;i<=5;i++)bay.beam(i*.439,3.17,-.39,i*.439,3.54,.073,.117,dark)
  const stacks=[[.29,-3.95,9.17,3],[.29,-10.85,9.17,3],[-2.34,-4.67,8.03,2]]
  roofPlanes(p,{wings:[{z:-d/2,y:h,width:d+.24,depth:w+.23,rise,yaw:pi/2},
    {x:-(a+projection+.155)/2,y:h,z:-span/2,width:a+projection+.155,depth:span+.15,rise:2.72}],
    openings:stacks.map(([x,z,y,n])=>({plan:roofFootprint({x,z,width:n*.388+.17,depth:.736}),
      apron:.092,upstand:.151})),colour:tile,thickness:.094})
  for(const [x,z,y,n] of stacks)stack(p,x,y,z,n,red)
  downpipe(east,{head:false,path:[[1.894,6.351,.174],[1.894,3.51,.174],[1.894,.143,.174],[1.894,.076,.27]]})
  east.box(-3.93,5.51,.198,3.87,.75,.18,paint)
  east.sign('PARADISE  HOUSE',-3.93,5.51,.297,3.67,.57,paint,chalk)
}
// The Baths on the north sheet of the composite map belong to the
// 1920s (OX095, History of Post-medieval Water Supply in Oxfordshire,
// and Illustrated Oxford Journal, May 1922, quoted in Bathing in
// Paradise). For 1907 follow Hassall et al., Oxoniensia 49 p.274 fig.62
// and OX19PS13 fig.2, the OS 1:500 town plan. The latter gives the
// dotted walks, trees and chequered ranges west of the central walk.
function garden(s){
  const source='OS 1878 town plan in OX19PS13 fig.2. Hassall et al. fig.62, 1880.'
  const inferred='Garden retained to 1907. Chequered fabric interpreted as glass. Frames and potting shed conjectural.'
  const shed=range('greyfriars/potting',[.82,482.05],[-.47,489.08],2.29,2.33,.78,red,source,inferred,slate)
  entry(shed.front,'shed',-1.27,.971,1.93,oak,{kind:'boarded'})
  light(shed.front,'bench',1.33,1.57,1.32,.773,3,2,'fixed',paint)
  const hot=range('greyfriars/glasshouse',[3.66,483.13],[10.62,484.16],3.05,2.031,1.05,red,source,
    inferred,material('glass','#596b65'))
  for(const f of [hot.front,hot.rear]){
    for(let i=-2;i<=2;i++){
      const x=i*1.31
      light(f,'frame-'+i,x,1.12,1.174,1.16,3,3,'fixed',paint)
      f.box(x-.655,1.22,.041,.077,1.53,.096,paint)
    }
    for(let i=-10;i<=10;i++)f.beam(i*.341,2.083,.064,i*.341,3.156,-1.525,.056,paint)
    f.box(0,2.02,.037,f.w,.188,.223,paint)
  }
  entry(hot.ends[-1],'entry',0,.817,1.87,paint,{kind:'glazed'})
  const cold=range('greyfriars/cold-house',[3.14,486.28],[6.26,486.79],1.68,1.469,.522,red,source,
    inferred,material('glass','#596b65'))
  light(cold.front,'lights',0,.767,2.83,.804,6,2,'fixed',paint)
  divide([[-1.11,471.34],[-4.39,489.58],[-3.06,489.98],[35.85,497.31],[41.63,473.01]],1.877,rubble)
  divide([[37.31,472.31],[32.45,496.65]],1.63,red)
  paving(5.88,467.64,2.13,489.21,1.2)
  paving(5.71,470.91,32.57,474.29,1.43)
  paving(15.48,471.83,11.62,491.03,1.069)
  paving(13.65,481.03,33.45,484.38,1.12)
  paving(3.38,489.33,32.13,494.94,1.01)
  for(const [a,b,h] of [[-2.52,474.09,4.97],[-6.9,474.93,4.13],[7.53,473.41,4.37],[12.37,476.88,4.95],
    [17.27,475.26,4.04],[18.34,484.16,5.41],[27.84,476.47,5.76],[24.43,491.79,4.2],
    [8.26,487.79,4.71],[31.36,487.78,3.95],[20.16,490.08,3.89]])tree(s,a,b,h)
}

export function paradise(s){
  jollyFarmers()
  greyfriars(s)
  paradiseHouse()
  garden(s)
  paving(-7.65,460.34,-7.91,466.45,2.383,'#aa9b84')
  paving(-8.1,466.33,-9.27,470.56,2.188,'#aa9b84')
  paving(-6.69,460.24,19.99,460.43,1.53,'#aa9b84')
  paving(20.07,460.49,33.31,458.43,1.27,'#aa9b84')
  paving(33.2,458.13,45.86,459.33,1.93,'#aa9b84')
  paving(45.98,459.51,43.32,473.48,2.27,'#aa9b84')
  oldMalthouse()
  paradiseCourts(s)
}
