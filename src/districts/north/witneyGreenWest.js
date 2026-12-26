import {westYards} from './witneyGreenYards.js'
import {Color} from 'three'
import {grammarSchool} from './witneyGreenGrammar.js'
import {mouldings} from '../../architecture/nearby.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {projection,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {cherub} from '../../architecture/baroque/figures.js'
import {column} from '../../architecture/classical/orders.js'
import {pediment} from '../../architecture/classical/portico.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'
import {consoleBracket} from '../../architecture/ornament/relief.js'
import {mullions,ledge,eavesLine,caseMould} from './witneyDressings.js'
import {hip} from '../../architecture/hipped.js'
import {building} from '../../architecture/building.js'
import {ironwork} from '../../architecture/railings.js'
import {path} from '../../landscape/cover.js'
import {streetRange,gateTower,stoneLight} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {run,face,pitch,pi,sides,trim,oak,stack,brick} from '../../architecture/range.js'

const wall=material('rubble','#b9aa91'),dress=material('ashlar','#d4c3a4')
const cover='#756959',paint=material('paint','#e2dacb')

function plate(f,id,x,y,width,height){
  f.opening({id,kind:'sash',x,y,width,height,lights:1,rows:2,trim:paint})
}

// Street View Apr 2025 T7uRhSozoLBWpTYnccmbSQ and the south oblique
// show the parapet returning against the upper lights of the centre.
function pilaster(f,x,base,top){
  f.box(x,(base+top)/2,.086,.34,top-base,.23,dress)
  ledge(f,base,.47,x,.195)
  ledge(f,top-.282,.471,x,.18,true)
}

// The centre steps up from the outer gables in short kneelers. Keep
// the Venetian opening clear through both leaves of the shaped face.
function clinchGable(front){
  const g=front.elevation('attic-0',face(front,0,.208),{width:6.45,base:9.26,top:12.976})
  const trace=stoneTrace(mouldings(g,1600)),c=new Color(wall.tint),holes=[]
  const flank=[[3.225,9.26],[3.225,9.57],[2.694,9.886],[2.445,10.216],[2.384,10.506],
    [2.125,10.506],[2.125,10.887],[1.655,11.26],[1.291,11.859],[1.291,12.028],[.91,12.028]]
  const line=[...flank.map(([u,v])=>[-u,v]),[0,12.976],...flank.reverse()]
  g.cut=(x,y,w,h)=>{
    holes.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,y+b*h/2]))
    return -.12
  }
  g.opening({id:'centre',kind:'fan',x:0,y:10.906,width:1.04,height:2.03,lights:1,rows:2,trim:paint})
  hoodMould(g,{spring:11.401,radius:.59,rise:.59,colour:trim})
  for(const k of sides){
    plate(g,'side-'+k,k*1.016,10.506,.622,1.23)
    pilaster(g,k*1.514,9.55,10.994)
  }
  trace.plane(c,0,line,holes)
  trace.plane(c,-.25,line,holes)
  for(const path of [line,...holes])trace.bevel(c,path,0,path,-.25)
  runMoulding(g,{path:line.map(p=>[...p,0]),plane:'elevation',colour:trim,
    section:[[-.065,-.279],[-.065,.12],[.041,.12],[.081,.071],[.113,.071],[.113,-.279]]})
  ledge(g,9.48,4.56)
  pitch(face(front,0,-2.87,pi/2),0,9.26,0,5.62,6.45,3.12,cover,wall,[])
}

// No. 26, built c.1900 for the Clinches. NHLE 1212251 and the view
// north in POX0116171: two tall square bays flanking the double door.
// Ridge and bay spacing follow EA after allowing for the local OS offset.
// Centre gable outline simplified; slate colour and rear lights inferred.
export function churchGreenWest(){
  westYards()
  grammarSchool()
  bullInn()
  georgianHouses()
  doubleGable()
  gabledHouses()
  const {front,rear,ends}=streetRange({id:'witney/church-green-26',period:1905,
    source:'OS SP3509S, EA SP35NE, NHLE 1212251, POX0116171 (1912)',
    inferred:'Centre gable profile simplified. Roof colour, side and garden windows estimated.',
    from:[-15422.04,-2867.04],to:[-15422.18,-2886.72],wall,depth:11.48,eaves:9.26,
    roof:{rise:3.12,cover},gableEnds:[1]})
  path([front.survey(0,0),front.survey(0,3.541)],2.47)
  for(const y of [.467,3.23,6.342,8.934])ledge(front,y,front.w,0,0,y>6)
  eavesLine(front,9.26,sides)
  for(const k of sides){
    const x=k*6.56
    front.bay({id:k<0?'south-bay':'north-bay',x,width:5.32,frontWidth:3.934,projection:1.48,
      lights:4,aperture:.761,returnAperture:.964,mullion:.19,surround:dress,trim:paint,
      base:-.64,top:6.49,courses:[.44,3.31,6.49],tiers:[{y:1.87,height:2.15},{y:4.99,height:2.09}]})
    front.block(x,.74,5.32,1.48)
    for(const offset of [-1.8,-.6,.6,1.8])plate(front,'upper-'+(x+offset),x+offset,7.92,1,1.72)
    for(const j of sides)pilaster(front,x+j*2.65,6.5,9.21)
    plate(front,'side-light-'+k,k*1.99,1.79,.92,1.99)
    pilaster(front,k*2.88,.12,3.31)
    for(const y of [.57,1.23,1.89,2.55])front.box(k*2.88,y,.15,.45,.18,.29,trim)
    column(front,{x:k*1.21,z:.414,y:.1,height:2.964,radius:.183,order:'doric',colour:dress.tint})
    front.box(k*1.21,-.151,.414,.604,.502,.604,dress)
    front.obstacle(k*1.21,.414,.604,.604)
    ledge(front,6.446,3.99,x,1.476)
    for(const y of [4.99,7.92]){
      plate(front,'middle-'+k+'-'+y,k*.69,y,1.14,y<6?2.09:1.72)
      pilaster(front,k*1.66,y<6?3.4:6.5,y<6?6.4:9.13)
    }
  }
  front.box(0,3.079,.43,3.34,.181,1.04,dress)
  ledge(front,3.106,3.43,0,.911)
  stoneBalustrade(front,{stations:[-1.34,1.34],z:.613,bed:()=>3.104,stone:dress,cap:dress,spacing:.31})
  front.door({id:'entrance',width:1.87,height:2.32,paired:true,fanlight:'square',fanHeight:.52,paint:'#33493c'})
  hoodMould(front,{spring:3.18,radius:3.17,thickness:.21,colour:trim})
  for(const i of [-1,0,1]){
    if(i===0)clinchGable(front)
    else crossGable(front,'attic-'+i,{x:i*6.56,width:6.45,eaves:9.26,rise:3.12,
      depth:5.74,wall,cover,z:.17})
    for(const y of [1.79,4.85,7.8])plate(rear,'garden-'+i+'-'+y,i*6.56,y,1.54,1.8)
  }
  for(const x of [-8.83,-2.82,8.72]){
    stack(front,x,12.46,-5.74,3,dress)
    front.box(x,12.67,-5.74,1.51,.14,.84,trim)
  }
  for(const x of [-3.55,.05,3.65])for(const y of [1.81,4.89,7.83])
    plate(ends[1],'drive-'+x+'-'+y,x,y,1.31,1.81)
}

// The EA SP35NE roof breaks separate 16, 18, 20 and 22. Register the
// party lines to the gap beside 22 and the lane north of No. 2, not
// to the catalogue points inside the houses. Ends run south to north.
function range(number,from,to,depth,eaves,rise,source,inferred,stone=wall){
  const result=streetRange({id:'witney/church-green-'+number,period:1905,from,to,wall:stone,
    source:'OS SP3509S, EA SP35NE, '+source,inferred:inferred+' Rear openings estimated.',
    depth,eaves,roof:{rise,cover}})
  const {rear}=result
  const n=Math.floor(rear.w/3.2)
  for(let i=0;i<n;i++){
    const x=rear.w*((i+.5)/n-.5)
    plate(rear,'upper-'+i,x,eaves-1.41,1.19,1.61)
    if(i===0)rear.door({id:'service',x,width:1.03,height:2.12})
    else plate(rear,'lower-'+i,x,1.59,1.16,1.47)
  }
  return result.front
}

function sash(f,x,y,width,height,lights=3,rows=2){
  f.opening({kind:'sash',id:'sash-'+x+'-'+y,x,y,width,height,lights,rows,trim:paint})
  ledge(f,y+height/2+.056,width+.332,x,0,false,'#776953')
}

function dormer(f,x,eaves,lights,hipped=false){
  const width=lights*.52+.39
  const d=face(f,x,-.61)
  d.box(0,eaves+.65,-1.07,width,1.31,1.81,wall)
  const roof=face(d,0,-1,pi/2)
  if(hipped)hip(roof,2.12,width,eaves+1.29,.52,cover)
  else pitch(roof,0,eaves+1.29,0,2.12,width,.65,cover,wall)
  const front=f.elevation('dormer-'+x,d,{width,base:eaves,top:eaves+1.29,skin:true})
  front.opening({id:'casement',kind:'casement',x:0,y:eaves+.66,width:width-.25,height:1.05,lights,rows:2})
}

function georgianHouses(){
  const sixteen=range(16,[-15423.45,-2944.51],[-15423.51,-2953.18],6.43,5.09,2.76,
    'NHLE 1212225, BLB 102779','Secondary entrance and attic joinery before modern alterations uncertain.')
  const eighteen=range(18,[-15423.24,-2935.58],[-15423.43,-2944.48],6.43,5.09,2.76,
    'NHLE 1367918, BLB 117564','Door leaf and rear stack location inferred.')
  for(const p of [sixteen,eighteen])eavesLine(p,5.09)
  for(const k of sides){
    for(const y of [1.42,3.86]){
      const x=k*2.19
      sash(sixteen,x,y,1.28,1.49,4,4)
      hoodMould(sixteen,{x,spring:y+.93,radius:.93,thickness:.084})
    }
    stack(sixteen,k*3.96,7.88,-3.21,2,brick)
    dormer(sixteen,k*2.12,5.09,2)
    dormer(eighteen,k*2.23,5.09,2)
  }
  for(const x of [-2.61,0,2.61])for(const y of x?[1.51,3.83]:[3.83]){
    eighteen.opening({kind:'casement',id:'case-'+x+'-'+y,x,y,width:1.46,height:1.23,lights:3,rows:3})
    hoodMould(eighteen,{x,spring:y+.77,radius:.89})
  }
  sixteen.door({id:'entrance',width:1.02,height:1.97,fanlight:'square',fanHeight:.32,paint:oak})
  eighteen.door({id:'entrance',width:1.23,height:2.2,paint:'#30493e'})
  for(const p of [sixteen,eighteen]){
    hoodMould(p,{spring:2.53,radius:.89})
    path([p.survey(0,0),p.survey(0,4.46)],1.26)
  }
  stack(eighteen,-1.14,6.88,-4.72,2,brick)

  // The Masonic Hall and former rectory have different centres:
  // two Venetian openings at 20 and a Tuscan porch at 22.
  const hall=range(20,[-15422.74,-2918.57],[-15423.17,-2935.48],9.21,7.13,2.47,
    'NHLE 1212242, BLB 102389, POX0572100 (1974)','Earlier leaf, fan glazing and hidden roof inferred.')
  const rectory=range(22,[-15421.52,-2904.31],[-15421.59,-2917.69],7.13,5.56,2.69,
    'NHLE 1053059, BLB 102642, POX0572099 (1974), POX0009835 (2001)','Door panels and dormer casement inferred.')
  for(const k of sides){
    for(const x of [k*3.61,k*6.38])for(const y of [1.91,5.43])sash(hall,x,y,1.23,2.16,3,4)
    for(const x of [k*2.35,k*4.83])for(const y of [1.46,4.17])sash(rectory,x,y,1.08,1.61,3,4)
    for(let i=0;i<17;i++){
      const w=i%2?.31:.53
      hall.box(k*(hall.w-w)/2,(i+.5)*.403,.053,w,.391,.19,dress)
    }
    for(const y of [1.64,5.25])plate(hall,'venetian-'+k+'-'+y,k*.99,y,.45,1.41)
    stack(hall,k*7.91,9.46,-4.61,2,dress)
    stack(rectory,k*6.21,8.26,-3.56,2,brick)
    column(rectory,{x:k*.94,z:.98,y:.069,height:2.371,radius:.161,order:'tuscan',colour:trim})
    rectory.box(k*.94,-.15,.98,.546,.438,.546,dress)
    rectory.obstacle(k*.94,.98,.546,.546)
    dormer(rectory,k*3.59,5.56,2)
  }
  hall.box(0,7.48,-.08,hall.w,.94,.46,wall)
  ledge(hall,7.898,hall.w+.17,0,.144)
  ledge(hall,6.842,hall.w,0,0,true)
  for(const k of sides){
    caseMould(hall,k*.99,.93,.45,2.35)
    caseMould(hall,k*.99,4.54,.45,5.96)
  }
  hall.opening({id:'venetian',kind:'fan',x:0,y:5.53,width:1.16,height:2.15,lights:3,rows:3})
  hall.door({id:'entrance',width:1.18,height:2.49,fanlight:'round',fanHeight:.59,paint:oak})
  for(const spring of [2.61,6.025])hoodMould(hall,{spring,radius:.65,rise:.65,colour:trim})
  sash(rectory,0,4.17,1.08,1.61,3,4)
  rectory.door({id:'entrance',width:1.28,height:2.3,paint:'#393230'})
  rectory.box(0,2.54,.64,2.49,.21,1.47,trim)
  pediment(rectory,{y:2.71,z:1.38,width:2.64,rise:.697,colour:trim})
  eavesLine(rectory,5.56,[1])
  for(const f of [hall,rectory])path([f.survey(0,0),f.survey(0,4.26)],1.74)
}

function gable(f,x,width,eaves,rise,depth,lights=1){
  const end=crossGable(f,'gable-'+x,{x,width,eaves,rise,depth,wall,cover,z:.18})
  stoneLight(end,'attic',0,eaves+.97,lights*.56,1.17,lights,0)
  end.ball(0,eaves+rise+.18,.04,.13,.18,.13,trim)
}

function gothic(f,x,y,w,n){
  mullions(f,'light-'+x+'-'+y,x,y,w,1.86,n,{cross:true,rise:.189,hood:n>1})
}

// Street View k7jgNTkCcYrnVWfgNzDgKw, Apr 2025. Three star piercings
// on the front and one on each splay, with pairs of smaller drillings.
// The two-light face and single returns share one folded cornice.
function orielHouseBay(f){
  const x=-2.1,width=3.47,frontWidth=2.17,depth=1.16
  f.part('canted',{x,y:1.56,width,height:3.894,projection:depth,kind:'bay'})
  const bay=projection(face(f,x,0),cantedPlan({width,frontWidth,projection:depth}))
  const {leaves}=bay.storey(f,{id:'canted-front',base:-.78,top:2.921,wall:dress,
    faces:[{id:'canted-left'},{id:'canted-front'},{id:'canted-right'}]})
  f.obstacle(x,depth/2,width,depth)
  const stone=new Color(dress.tint),bed=new Color('#aa9576')
  bay.band(2.87,stone,[[-.14,0],[.046,0],[.106,.074],[.106,.132],[-.14,.132]])
  bay.band(3.42,bed,[[-.14,-.02],[.094,-.02],[.094,.058],[-.14,.126]])
  bay.deck(2.921,dress)
  f.box(x,3.2,.015,3.437,.416,.025,'#655442')
  for(const [i,p] of leaves.entries()){
    const n=i===1?3:1,span=(p.w-.141)/n
    mullions(p,'lights',0,1.677,p.w-.296,2.213,n===3?2:1,{cross:true,rise:.225})
    const t=stoneTrace(mouldings(p,380)),r=p.w/2
    const outline=[[-r,2.993],[r,2.993],[r,3.412],[-r,3.412]],holes=[]
    for(let j=0;j<=n;j++){
      const a=span*(j-n/2)
      for(const h of [3.104,3.307])
        holes.push(Array.from({length:10},(_,k)=>[a+.048*Math.sin(k*pi/5),h+.048*Math.cos(k*pi/5)]))
      if(j===n)break
      holes.push(Array.from({length:16},(_,k)=>{
        const d=k%2?.115:.168
        return [a+span/2+d*Math.sin(k*pi/8),3.201+d*Math.cos(k*pi/8)]
      }))
    }
    for(const z of [.043,-.084])t.plane(stone,z,outline,holes)
    for(const h of holes)t.bevel(bed,h,.043,h,-.084)
  }
}

// NHLE 1053058 identifies the carved angel. Its face is worn even
// in the close view. Fit the winged head under the necking, above
// the carriage arch, leaving the silhouette of the older opening.
function angelOriel(f){
  f.part('oriel',{x:0,y:4.94,width:1.72,height:2.56,projection:.86,kind:'bay'})
  f.part('angel',{x:0,y:3.55,width:.64,height:.59,kind:'carving'})
  const stone=new Color('#c2ad8d'),weathered=new Color('#a59174')
  const arc={angle:pi,start:-pi/2,steps:24,caps:true}
  revolve(f,stone,[[3.254,.219],[3.831,.394],[3.881,.441],[3.955,.691],[4.039,.851],
    [4.132,.89],[4.192,.848],[4.318,.726]],{...arc,creases:[1,2,5]})
  revolve(f,weathered,[[6.017,.722],[6.124,.767],[6.189,.87],[6.278,.884],[6.389,.727]],arc)
  // Three narrow lights between radiating stone jambs. Bed the glass
  // inside the curved sill. The arrises return to the wall at both ends.
  for(const k of [-1,0,1]){
    const a=k*pi/3,side=face(f,0,0,a)
    const p=f.elevation('oriel-'+(k<0?'left':k?'right':'front'),face(side,0,.653),
      {width:.754,base:4.297,top:6.037,skin:true,wall:dress})
    p.opening({id:'light',x:0,y:5.171,width:.514,height:1.626,lights:1,rows:3,kind:'casement',
      trim:paint,sill:false})
    const j=face(f,0,0,a+pi/6)
    j.box(0,5.168,.701,.119,1.766,.183,dress)
  }
  f.box(-.701,5.168,0,.183,1.766,.119,dress)
  cherub(f,{x:0,y:3.698,z:.409,size:.546,colour:weathered,range:90})
}

// POX0572104/03/02/01 (1974), BLB 103586 and NHLE 1053058.
// Retain the open segmental entry under the oriel, before its C20 infill.
function gabledHouses(){
  const pair=range('2-4',[-15424.72,-3001.04],[-15425.19,-3020.36],7.19,5.73,3.39,
    'POX0572104 (1974)','Number of doors and paired gable spacing inferred.')
  // Street View FNU7u_12Vye5LeGIRG0kSQ, three gables and hipped
  // canted windows at the two ends. Offset the doors towards the centre.
  eavesLine(pair,5.73,sides)
  for(const i of [-1,0,1]){
    const x=i*6.39
    crossGable(pair,'gable-'+x,{x,width:5.62,eaves:5.73,rise:3.39,depth:3.67,wall,cover,z:.17})
    sash(pair,x,4.31,1.45,1.79,3,4)
    if(i){
      pair.bay({id:'bay-'+i,x,width:3.48,frontWidth:1.81,projection:.91,lights:1,columns:3,
        returnLights:1,returnColumns:1,rows:4,base:-.47,top:2.86,y:1.65,height:1.94,surround:dress,trim:paint})
      hip(face(pair,x,.39),3.53,1.2,2.87,.686,cover)
      pair.obstacle(x,.46,3.12,.92)
      pair.door({id:'entry-'+i,x:i*3.479,width:1.024,height:2.18,paint:'#414f55'})
      caseMould(pair,i*3.479,.11,1.024,2.31)
    }else sash(pair,0,1.51,1.72,1.64,3,4)
    stack(pair,x+2.49,8.91,-3.59,2,brick)
  }
  const six=range(6,[-15423.41,-2990.28],[-15423.63,-3000.96],8.45,7.65,3.19,
    'POX0572103 (1974)','Parapet height, earlier leaf and dormer arrangement estimated.')
  // Stop the parapet where the transverse gable meets it, clear of
  // the three-light attic in POX0572103.
  for(const [a,b] of [[-six.w/2,-2.644],[.564,six.w/2]]){
    six.box((a+b)/2,7.88,-.052,b-a,.81,.42,wall)
    ledge(six,8.19,b-a,(a+b)/2,.144,true)
  }
  ledge(six,3.423)
  ledge(six,6.69,six.w,0,0,true)
  ledge(six,3.031,2.36,-4.01,.246,true)
  for(const x of [-1.04,2.69])for(const y of [1.99,5.19])mullions(six,'group-'+x+'-'+y,x,y,2.97,2.23,3,{cross:true,plain:true})
  six.door({id:'entry',x:-4.01,width:1.24,height:2.36,fanlight:'square',fanHeight:.49})
  for(const k of sides)pilaster(six,-4.01+k*.91,0,3.19)
  gable(six,-1.04,4.32,7.65,3.19,4.23,3)
  stack(six,4.52,10.53,-4.22,3,dress)

  const eight=range(8,[-15422.71,-2980.73],[-15422.79,-2990.23],8.52,6.19,3.47,
    'NHLE 1053058, BLB 103586, POX0572102 (1974)','Timber door and overlight inferred.')
  eavesLine(eight,6.19)
  gable(eight,-2.37,4.7,6.19,3.47,4.26)
  for(const y of [1.71,4.62]){
    gothic(eight,-2.37,y,2.57,3)
    gothic(eight,1.02,y,1.14,1)
  }
  gothic(eight,3.27,4.62,1.14,1)
  eight.door({id:'entrance',x:3.27,width:1.14,height:2.25,kind:'boarded'})
  stack(eight,3.79,9.41,-4.26,2,dress)

  const oriel=range(10,[-15422.57,-2972.23],[-15422.71,-2980.7],9.92,6.4,3.57,
    'NHLE 1053058, POX0572101 (1974), POX0018578 (undated)','Tympana and parapet tracery simplified.',dress)
  for(const x of [-2.1,2.1]){
    gable(oriel,x,4.15,6.4,3.57,4.96)
    gothic(oriel,x,4.86,2.61,3)
  }
  orielHouseBay(oriel)
  gothic(oriel,3.32,1.69,1.16,2)
  oriel.door({id:'entry',x:1.27,width:1.39,height:2.39,fanlight:'square',fanHeight:.46})
  hoodMould(oriel,{x:1.27,spring:2.58,radius:.88,rise:.86,pointed:true,drop:2.58})
  stack(oriel,.21,10.22,-4.96,2,dress)

  const s=run(-15422.57,-2968.13,-15422.57,-2972.22)
  const site={id:'witney/church-green-10-passage',width:s.w,depth:9.92,eaves:6.4,wall:dress,
    period:1905,source:'NHLE 1053058, OS SP3509S, POX0572101, Street View k7jgNTkCcYrnVWfgNzDgKw Apr 2025',
    inferred:'Angel features, oriel sash division and passage width estimated.'}
  const [gate,court]=gateTower(building(s,site),s,{...site,radius:1.42,spring:2.59,rise:.56})
  pitch(s,0,6.4,-4.96,s.w,9.92,3.57,cover,dress)
  angelOriel(gate)
  mullions(court,'landing',0,4.774,1.458,1.706,2,{hood:true})
  path([[-15420,-2970.17],[-15434,-2970.17]],2.35)

  // POX0018578, looking north. Paired projecting ground windows,
  // three full floors, low forecourt railing against the north gable.
  const tall=range('south-of-oriel',[-15423.54,-2953.23],[-15423.61,-2968.08],9.87,9.21,2.78,
    'POX0018578, Street View FAubJDexeoGQlfk3P7nPhQ, Apr 2025','Leaf and guard details inferred.')
  ledge(tall,8.922,tall.w,0,0,true)
  eavesLine(tall,9.21,[1])
  for(const k of sides){
    const x=k*3.211
    tall.bay({id:'ground-'+k,x,width:3.27,frontWidth:1.87,projection:1.11,lights:2,
      returnLights:1,y:1.87,height:2.15,base:-.78,top:3.28,surround:dress,trim:paint})
    tall.block(x,.56,3.27,1.11)
    for(const u of [k*5.56,k*2.46])for(const y of [4.91,7.81]){
      plate(tall,'plate-'+u+'-'+y,u,y,1.34,1.98)
      caseMould(tall,u,y-.99,1.34,y+.99)
    }
    const entry=k*6.28
    tall.door({id:'entrance-'+k,x:entry,width:1.19,height:2.49,fanlight:'square',fanHeight:.44,paint:'#56332c'})
    caseMould(tall,entry,.1,1.19,3.06)
    ledge(tall,3.09,2.06,entry,.292,true)
    tall.box(entry,3.21,.152,1.99,.22,.32,dress)
    for(const j of sides)consoleBracket(tall,{x:entry+j*.77,y:2.51,size:.71,colour:dress.tint})
    stack(tall,k*6.72,11.92,-4.93,3,brick)
    ironwork(tall,{x:k<0?-5.21:.04,z:1.48,width:5.17,height:1.03,rails:[.18,.89]})
  }

}

// The former Bull has the exposed return at the north side of the lane.
// NHLE 1213490 identifies the C19 case and attic casements at No. 46.
function bullInn(){
  const {front,rear,ends}=streetRange({id:'witney/market-square-46',period:1905,
    source:'OS SP3509N, EA SP35NE, NHLE 1213490, BLB 102781',
    inferred:'Door leaf, return light and rear elevation. Trading sign unconfirmed.',
    from:[-15425.92,-3022.86],to:[-15425.97,-3037.77],depth:9.11,wall,
    eaves:6.58,roof:{rise:3.79,cover},gableEnds:[-1]})
  eavesLine(front,6.58,sides)
  ledge(front,6.251,front.w,0,0,true)
  for(const k of sides){
    const x=k*4.26
    front.bay({id:'bay-'+k,x,width:3.51,frontWidth:2.43,projection:.86,
      lights:3,returnLights:1,columns:1,rows:2,y:1.81,height:2.11,base:-.76,top:3.07,
      courses:[.46,2.99],surround:dress,trim:paint})
    front.block(x,.43,3.51,.86)
    for(const i of [-1,0,1])sash(front,x+i*.83,4.81,.72,2.08,2,4)
    ledge(front,5.937,2.78,x)
    caseMould(front,x,3.76,2.417,5.89)
    stack(front,k*6.96,10.25,-4.55,3,brick)
    for(let i=0;i<15;i++){
      const width=i%2?.31:.57
      front.box(k*(front.w-width)/2,(i+.5)*.421,.049,width,.408,.18,dress)
    }
    front.box(k*1.11,2.64,.29,.21,.52,.47,dress)
  }
  for(const x of [-4.26,0,4.26]){
    dormer(front,x,6.58,2,true)
    sash(rear,x,4.72,1.22,1.77)
  }
  sash(front,0,4.81,1.49,2.08,4,2)
  front.door({id:'entrance',width:1.55,height:2.2,fanlight:'square',fanHeight:.46,paint:'#cfbfab'})
  front.box(0,2.98,.34,2.79,.22,.88,dress)
  ledge(front,2.973,2.872,0,.756)
  ends[-1].door({id:'yard',x:-1.39,width:1.04,height:2.09,kind:'boarded'})
  plate(ends[-1],'lane',.51,1.75,.88,1.28)
}

// The 2001 view is anchored by the porch and end stacks of 22.
// The paired gables belong to the separate range beyond its south gate.
function doubleGable(){
  const f=range(24,[-15422.2,-2889.34],[-15422.31,-2903.97],9.65,7.31,3.36,
    'POX0009835 (2001), POX0116171 (1912)','Central canopy and side entry details estimated.')
  for(const k of sides){
    const x=k*4.46
    gable(f,x,5.54,7.31,3.36,4.82,3)
    for(const y of [1.91,5.14])mullions(f,'mullions-'+x+'-'+y,x,y,3.17,2.15,3,{plain:true})
    stoneLight(f,'middle-'+k,k*1.48,5.09,1.87,2.04,2,0)
    stack(f,k*6.69,10.55,-4.83,2,brick)
  }
  eavesLine(f,7.31,sides)
  ledge(f,3.269)
  dormer(f,0,7.31,3)
  f.door({id:'entrance',x:.87,width:1.38,height:2.39,fanlight:'square',fanHeight:.39})
  stoneLight(f,'porch-light',-1.26,1.91,1.71,2.07,2,0)
  caseMould(f,.87,.09,1.38,2.91)
  f.box(.87,3.059,.268,2.35,.165,.62,dress)
  ledge(f,2.997,2.57,.87,.526,true)
  for(const k of sides)consoleBracket(f,{x:.87+k*.978,y:2.411,size:.69,colour:dress.tint})
}
