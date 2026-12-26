import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,stack} from '../architecture/range.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {hippedRange} from '../architecture/hipped.js'
import {ironwork} from '../architecture/railings.js'
import {battlement,gothicOrder,blindPanel} from '../architecture/gothic/orders.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {portals} from '../architecture/portal.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {ivy} from '../landscape/shoots.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'

const wall=material('weatheredAshlar','#bda882'),trim=material('ashlar','#d7c39b')
const stone=new Color(trim.tint),lead='#757875',tiles='#807365'
// Ridge ends surveyed independently on the 25-inch OS. The same face
// owns the survey plane, collision and cut openings through the facing.
function range(site,[x,z],[u,v],depth){
  const s=face(face(site,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x)),0,depth/2)
  s.w=Math.hypot(x-u,z-v)
  return s
}
function spec(id,s,depth,eaves,source,inferred){
  return {id:'corpus-christi/'+id,width:s.w,depth,eaves,wall,period:1908,source,inferred}
}
function crenels(f,y,count){
  f.box(0,y-.08,0,f.w,.16,.45,trim)
  battlement(f,{from:[-f.w/2,y],to:[f.w/2,y],count,low:.45,high:1.06,stone:wall,trim})
}
function light(f,id,x,y,n=2,w=n*.65,h=1.73){
  stoneLight(f,id,x,y,w,h,n,0,{trim})
}
function plinth(f){
  f.course({y:-.026,height:.984,depth:.169,material:material('weatheredAshlar','#aa9778')})
  f.course({y:.492,height:.103,depth:.293,material:trim})
}
function entry(f,id,x,width=1.11){
  historicDoor(f,{id,x,width,height:2.25,rise:.36,trim:trim.tint,paint:'#493228'})
  f.box(x,2.6,.035,width+.49,.102,.25,trim)
}

// POX0112676, 1908. The two diagonal sets spring from the reveals
// inside the folded doors. Rib layout and the bosses are simplified.
// Keep the ribs on the same compressed two-centred intrados as portal.
function vault(f,r,spring,rise,d){
  const peak=r*1.43,R=(r*r+peak*peak)/(2*r),angle=Math.acos(1-r/R)
  // Carry one lining through the gate pocket. Tuck the first spring
  // inside the leaves and keep both fans on that continuous surface.
  const head=[]
  for(let i=-12;i<=12;i++){
    const a=angle*(1-Math.abs(i)/12)
    head.push([Math.sign(i)*(r-R*(1-Math.cos(a))),spring+rise/peak*R*Math.sin(a)-.021])
  }
  loft(f,new Color('#afa081'),[0,-d].map(z=>head.map(([x,y])=>[x,y,z])),{closed:false,range:1500})
  const relief=carving(f,{colour:trim.tint,range:1050})
  for(const [a,b] of [[-.39,-d/2],[-d/2,-d+.39]]){
    for(const z of [a,b]){
      if(z===a&&a===-d/2)continue
      relief.tube(head.map(([x,y])=>[x,y-.019,z]),.091)
      for(const k of sides){
        f.cyl(k*(r-.029),spring-.14,z,.139,.065,.31,trim.tint,8)
        f.ball(k*(r-.029),spring-.296,z,.08,.088,.08,trim.tint)
      }
    }
    for(const end of [a,b])for(const shift of [.25,.5]){
      relief.tube(head.map(([x,y])=>[x,y-.048,end+(a+b-2*end)*shift*(1-Math.abs(x/r))]),.066)
    }
    for(const t of [.25,.5,.75]){
      const z=a+(b-a)*t,y=spring+rise-.087
      relief.oval(0,y-.046,z,.184,.149,.184)
      for(let i=0;i<6;i++)relief.oval(.116*Math.sin(i*pi/3),y-.151,z+.116*Math.cos(i*pi/3),.069,.077,.069)
    }
  }
  relief.tube([[0,spring+rise-.07,0],[0,spring+rise-.07,-d]],.082)
  const z=.32-d
  f.cyl(0,4.05,z,.018,.018,.73,'#3f392d',6)
  f.cyl(0,3.67,z,.041,.17,.132,'#3f392d',6)
  f.cyl(0,3.468,z,.139,.105,.279,'#b09e73',6)
  f.cyl(0,3.295,z,.117,.033,.08,'#3f392d',6)

}

// The Visitor’s Guide to Oxford, Corpus Christi, pp.36–37: angels
// supporting the monstrance, arms either side. POX0089536 and New
// (1922, OXCCPL21 fig 7) locate the three vertical recesses. The
// small relief is a reading of the subject, not a copy of the arms.
function orielCarving(f){
  const g=carving(f,{y:5.904,z:1.002,colour:trim.tint,range:320})
  g.block(0,0,0,2.635,.423,.044,.011)
  g.child(0,0,.044,1,0,.51).block(0,0,0,2.528,.381,.018)
  g.oval(0,.061,.093,.091,.091,.039,12)
  g.block(0,-.062,.094,.033,.191,.057)
  g.block(0,-.148,.086,.162,.031,.076)
  for(const k of sides){
    const shield=g.child(.941*k,0,.056)
    shield.slab([[-.16,.169],[.16,.169],[.136,-.063],[0,-.176],[-.136,-.063]],0,.08,.019)
    const a=g.child(.319*k,0,.077)
    a.oval(0,.092,.043,.061,.074,.057)
    a.slab([[0,-.103],[k*.249,.164],[k*.354,.167],[k*.287,.013],[k*.133,-.087]],0,.036)
    for(let i=0;i<3;i++)a.tube([[k*.058,-.069,.053],[k*(.197+i*.05),.115,.045]],.013)
    a.slab([[k*.113,-.169],[-k*.096,-.169],[-k*.056,.039],[k*.041,.027]],.018,.068)
    for(const v of [-.069,.039])a.tube([[0,-.012,.081],[-k*.119,v-.05,.119],[-k*.255,v,.086]],.024)
    for(const u of [k*.578,k*1.252])g.block(u,0,.054,.047,.389,.071)
  }
  for(const [x,base,width,height] of [[-2.031,5.684,.679,2.731],[2.031,5.684,.679,2.731],[0,8.49,1.199,4.972]]){
    const recess=face(f,x,.017)
    recess.cyl(0,base-.137,.126,width*.592,width*.207,.328,trim.tint,8)
    recess.box(0,base,.152,width+.112,.103,.441,trim)
    blindPanel(placed(recess,0,0,0,base),{width,height,margin:.084,depth:.117,stone:trim,recess:'#988464'})
    recess.box(0,base+height,.113,width+.219,.121,.433,trim)
    for(const k of sides)recess.cyl(k*width*.465,base+height/2,.123,.055,.067,height,trim.tint,8)
  }
}

function gate(site,order){
  const d=7.31,s=range(site,[616.52,422.38],[608.86,422.64],d)
  const top=13.57,r=1.81,spring=3.17,crown=4.43
  const b=building(s,{...spec('gate',s,d,top,
    'Taunt POX0112676 (1908), POX0070122, POX0079621; Oxford Archaeology OXCCPL21 figs 6–7.',
    'Order profiles, vault ribs, oriel depth, parapet height and stair slit levels.'),
    joins:[{to:'corpus-christi/porters-lodge',axis:true}]})
  const back=face(s,0,-d,pi)
  const front=b.elevation('front',s,{base:crown,skin:true})
  const court=b.elevation('court',back,{base:crown,skin:true})
  const passage={id:'gate',width:2*r,height:crown,depth:d,spring,gates:true}
  portals({stone:trim.tint,trim:'#c3ad87'})(front,passage)
  court.part('gate',{kind:'passage',x:0,y:crown/2,...passage})
  const w=s.w/2-r
  for(const k of sides){
    const x=k*(r+w/2)
    s.block(x,-d/2,w,d)
    s.box(x,crown/2-.61,-d/2,w,crown+1.22,d-2*facingDepth,wall)
    const cheek=b.elevation(k===1?'west':'east',face(s,x,0),{width:w,base:-1.22,top:crown,skin:true})
    light(cheek,'single',k*.32,2.31,1,.59,1.81)
    const jamb=b.elevation(k===1?'lodge':'stairs',face(back,-x,0),{width:w,base:-1.22,top:crown,skin:true})
    entry(jamb,'door',-k*.205,.92)
    s.box(k*(r+.53),2.55,.055,.137,5.43,.251,trim)
    const round=carving(s,{x:k*1.954,y:4.54,z:.121,colour:trim.tint,range:900})
    round.oval(0,0,0,.3,.3,.137)
    round.child(0,0,.152,1,0,.54).oval(0,0,0,.221,.221,.047)
    round.tube(Array.from({length:24},(_,i)=>[.244*Math.sin(i*pi/12),.244*Math.cos(i*pi/12),.202]),.042,{loop:true})
    round.slab([[-.129,.129],[.129,.129],[.111,-.054],[0,-.147],[-.111,-.054]],.157,.107,.022)
  }
  s.box(0,(crown+top)/2,-d/2,s.w,top-crown,d-2*facingDepth,wall)
  vault(s,r,spring,crown-spring,d)
  s.box(0,4.94,.092,r*2+1.28,.17,.38,trim)
  // The oriel's projecting chest is carried back into the square label.
  const bed=[[4.98,1.71,.243],[5.076,1.71,.243],[5.128,1.949,.41],[5.179,1.949,.41],
    [5.267,2.271,.613],[5.369,2.765,.836],[5.449,2.918,.907],[5.512,2.918,.907],
    [5.539,3.243,1.036],[5.609,3.243,1.036]]
  loft(s,stone,bed.map(([y,width,z])=>
    [[-width/2,y,-.018],[-width/2+.27,y,z],[width/2-.27,y,z],[width/2,y,-.018]]),{smooth:false,caps:true})
  for(const k of [-1,0,1]){
    const rib=carving(s,{colour:trim.tint,range:640})
    rib.tube(bed.slice(2,-1).map(([y,width,z])=>[k*(width/2-.372),y,z]),.057)
  }
  front.bay({id:'oriel',width:3.2,frontWidth:2.66,projection:1,base:5.56,top:8.35,
    lights:4,returnLights:1,joinery:'square',y:7.13,height:1.54,bars:0,surround:wall,trim,courses:[5.65,6.16,8.08,8.35]})
  orielCarving(front)
  for(const k of sides){
    light(front,'flank-'+k,k*3.12,6.07,1,.6)
    light(front,'upper-'+k,k*3.12,9.83,1,.6)
    light(front,'pair-'+k,k*1.53,11.91,2,1.29,1.69)
    light(court,'upper-'+k,k*.978,11.56,1,.83,1.95)
    light(court,'stair-'+k,k*3.12,5.93,1,.61,1.66)
    front.box(k*3.14,10.83,-.18,1.39,.49,.36,wall)
    front.box(k*3.14,7.57,0,1.39,.12,.245,trim)
    front.box(k*3.14,3.79,0,1.39,.12,.245,trim)
  }
  pair(order,court,'president',0,7.21,4)
  ivy(court,[[2.14,5.195,.069,.285,2.131],[2.366,6.944,.075,.467,.361]])
  court.box(0,8.56,.054,3.589,.091,.382,trim)
  court.box(0,9.54,.03,s.w,.215,.383,trim)
  s.box(0,top-.055,-d/2,s.w,.186,d,lead)
  for(const f of [front,court])crenels(f,top,5)
  for(const k of sides){
    const end=b.elevation('return-'+k,face(s,k*s.w/2,-d/2,k*pi/2),{width:d,base:10.89})
    crenels(end,top,4)
  }
  const turret=b.elevation('turret',face(back,3.084,.29),{width:1.86,base:8.1,top:15.24,skin:true})
  turret.box(0,11.67,-1.046,1.86,7.14,1.772,wall)
  for(const y of [9.1,11.78,14.24])light(turret,'slit-'+y,0,y,1,.326,1.02)
  for(let i=0;i<4;i++)crenels({...face(face(turret,0,-.966,i*pi/2),0,.966),w:1.93},15.24,2)
}

export function corpusEntrance(ground){
  const site=ground.level(611.32,440.91)
  const order=gothicOrder(site,{stone:wall.tint,trim:trim.tint})
  gate(site,order)
  street(site,order)
  chambers(site,order)
  hall(site,order)
  order.finish()
  service(site)
}

// POX0113141 and POX0112687: the heads are paired under a level
// label with little returns. The great lights have no stone transom.
function pair(order,f,id,x,y,n=2){
  const width=n*.716+.114
  order.window(f,{id,x,sill:y-.942,width,height:1.884,rise:.156,jamb:.083,mullion:.101,
    design:{lights:Array.from({length:n},()=>({rise:.223,round:true}))}})
  order.label(f,{x,width:width+.157,spring:y+1.05,drop:.347})
}
function hallWindow(order,f,id,x,n,w,sill,h,rise){
  order.window(f,{id,x,sill,width:w,height:h,rise,design:{lights:Array.from({length:n},()=>({rise:.464,cusps:3}))}})
  order.label(f,{x,width:w+.24,spring:sill+h-rise,rise:rise+.145})
  f.box(x,sill-.095,.063,w+.317,.155,.366,trim)
}
function roof(f,d,y,rise,attic,back=[]){
  const openings=[]
  for(const [plane,xs] of [[f,attic],[face(f,0,-d,pi),back]]){
    for(const x of xs){
      const cut=dormer(plane,{x,z:-.64,y:y+1.28*rise/d,pitch:2*rise/d,opening:1.73,lift:1.367,rise:.79})
      openings.push(plane===f?cut.plan:cut.plan.map(([u,v])=>[-u,-d-v]))
      f.part?.('dormer-'+(plane===f?'out-':'in-')+x,{kind:'dormer',x:plane===f?x:-x,y:y+1.28*rise/d+1.08,width:1.73,height:2.157})
    }
  }
  roofPlanes(f,{wings:[{width:f.w,depth:d,z:-d/2,y,rise}],openings,colour:tiles,thickness:.098})
  for(const k of sides)f.gable(k*(f.w/2-.105),y,-d/2,.21,rise,d,wall.tint)
}

// OXCCPL21 §§2.3.3–15 and figures 5–7. The 1737 third storey presents
// a continuous front even at the Hall. Figure 7 gives the five window
// axes west of the gate cheek as 2,2,2,1,2. The 1890 Taunt plate shows
// those holes continuing through three tiers, including the narrow one.
function street(site,order){
  for(const west of [true,false]){
    const d=west?6.82:6.93,y=7.97,screen=10.87
    const s=west?range(site,[608.86,422.64],[590.97,423.31],d):range(site,[631.87,421.93],[616.52,422.38],d)
    const b=building(s,{...spec(west?'porters-lodge':'hall-head',s,d,screen,
      'Oxford Archaeology OXCCPL21 figs 5–7. POX0091334 (1890), POX0118539 (1880), POX0113141.',
      'Eastern light counts, high Hall tracery, stack profile, attic pitches and rebates.'),
      joins:west?[]:[{to:'corpus-christi/gate',axis:true}]})
    const front=b.elevation('front',s,{base:-1.3,skin:true})
    const court=b.elevation('court',face(s,0,-d,pi),{base:-1.3,top:y,skin:true})
    s.block(0,-d/2,s.w,d)
    s.box(0,(y-1.3)/2,-d/2,s.w,y+1.3,d-2*facingDepth,wall)
    s.box(0,(screen+y)/2,-.34,s.w,screen-y,.36,wall)
    // Close the blind stair-end behind the higher street parapet.
    const k=west?1:-1
    const endScreen=b.elevation('parapet-return',face(s,k*s.w/2,-d/2,k*pi/2),{width:d,base:y,top:screen})
    endScreen.box(0,(screen+y)/2,-.169,d,screen-y,.338,wall)
    crenels(endScreen,screen,4)
    roof(court,d,y,2.74,west?[1.3,4.97]:[])
    const axes=west?[[-6.1,2],[-3.01,2],[.078,2],[3.12,1],[6.16,2]]:[[2.66,2],[5.62,1]]
    for(const [i,[x,n]] of axes.entries())for(const [j,v] of [2.31,6.07,9.53].entries()){
      light(front,'chamber-'+i+'-'+j,x,v,n,n===1?.589:1.378,j===2?1.59:1.79)
    }
    for(const v of [.635,3.79,7.57])front.course({y:v,height:.126,depth:.27,material:trim})
    for(let x=-s.w/2+.31;x<s.w/2;x+=.657)front.box(x,10.626,.074,.183,.31,.236,trim)
    crenels(front,screen,west?11:9)
    crenels(court,y,west?11:10)
    plinth(court)
    court.course({y:3.79,height:.119,depth:.23,material:trim})
    if(west){
      // The central south opening was blocked by 1848.
      entry(court,'west-stair',.686)
      for(const [i,x] of [3.51,6.694].entries()){
        pair(order,court,'lower-'+i,x,1.929)
        pair(order,court,'upper-'+i,x,5.828)
      }
      roofStack(s,{x:-4.37,z:-3.41,width:1.45,base:9.25,shoulder:10.75,sill:13.56,top:14.29})
      const end=b.elevation('west',face(s,s.w/2,-d/2,pi/2),{width:d,base:-1.3,top:y})
      for(const v of [.73,3.79,7.57])end.box(0,v,0,d,.12,.27,trim)
    }else{
      hallWindow(order,front,'hall-north',-3.19,5,4.27,3.94,6.01,1.69)
      pair(order,court,'room',-5.89,1.939)
      pair(order,court,'upper',-5.89,5.828)
      pair(order,court,'corner',-3.15,5.828)
      entry(court,'corner-door',-3.15)
      ivy(court,[[-4.459,3.461,.042,.28,3.107],[-5.064,4.09,.046,2.034,.414]])
      roofStack(s,{x:2.589,z:-3.46,width:1.426,base:9.25,shoulder:10.798,sill:13.45,top:14.31})
    }
  }
}

// The 1876 Town Plan (OXCCPL21 fig 6) gives three stairs, centred at
// approx. N–S stations 431,441,452. POX0078984 shows how little of
// the roof breaks forward between the paired dormers over the stairs.
function chambers(site,order){
  const d=7.66,y=7.95,s=range(site,[595.97,465.09],[594.74,426.33],d)
  const b=building(s,spec('west',s,d,y,
    '1876 OS 1:500 in OXCCPL21 fig 6. POX0078984 and POX0112698.',
    'Roof hatches and stacks, openings towards Christ Church, stair offsets and southern return.'))
  s.box(0,(y-1.3)/2,-d/2,s.w,y+1.3,d-2*facingDepth,wall)
  s.block(0,-d/2,s.w,d)
  const front=b.elevation('court',s,{base:-1.3,skin:true})
  // Ingram, Memorials of Oxford II, Corpus p.11 records the west
  // elevation raised to correspond with the 1737 street wall.
  const rear=b.elevation('lane',face(s,0,-d,pi),{base:-1.3,top:10.87,skin:true})
  rear.box(0,(10.87+y)/2,-.34,s.w,10.87-y,.36,wall)
  rear.course({y:7.57,height:.126,depth:.27,material:trim})
  crenels(rear,10.87,23)
  const stairs=[-6.72,4.36,14.95]
  roof(front,d,y,3.24,stairs.flatMap(x=>[x-1.026,x+1.026]))
  for(const x of [-4.944,6.109,16.411])downpipe(front,{path:[[x,7.617,.257],[x,7.299,.184],[x,.197,.184],[x,.093,.331]]})
  crenels(front,y,24)
  plinth(front)

  for(const f of [front,rear])f.course({y:3.79,height:.124,depth:.27,material:trim})
  for(const [i,x] of stairs.entries()){
    entry(front,'stair-'+i,x)
    pair(order,front,'landing-'+i,x,5.31,1)
    light(rear,'stair-'+i,-x,3.27,1,.617,1.441)
  }
  for(const [i,x] of [-9.192,-3.18,.86,7.87,11.53,18.034].entries()){
    pair(order,front,'room-'+i,x,1.972)
    pair(order,front,'upper-'+i,x,5.88)
  }
  for(const [i,x] of [-17.67,-11.69,-7.79,-.97,2.961,10.48,13.73,17.296].entries()){
    light(rear,'room-'+i,x,1.962)
    light(rear,'upper-'+i,x,5.851)
    light(rear,'attic-'+i,x,9.53,2,1.33,1.59)
  }
  for(const x of [-14.411,-1.12,9.68])roofStack(s,{x,z:-d/2,base:9.47,shoulder:11.45,sill:12.893,top:13.671,width:1.361})
}

// POX0113141 and POX0070122: three tall bays, the dark arch of
// the screens then a pair of smaller lights and the first stair.
// The OS marks stairs against the screens, not a crossed through-way
// like the two quad gates. The door here leads into the occupied range.
function hall(site,order){
  const d=9.18,y=8.03,s=range(site,[627.61,425.26],[628.46,455.58],d)
  const b=building(s,spec('hall',s,d,y,
    '1876 OS 1:500, POX0113141, POX0070122, POX0112687.',
    'Stair levels, second pair of dormers, kitchen side lights, glass and roof pitch.'))
  s.box(0,(y-1.3)/2,-d/2,s.w,y+1.3,d-2*facingDepth,wall)
  s.block(0,-d/2,s.w,d)
  const front=b.elevation('court',s,{base:-1.3,skin:true})
  const rear=b.elevation('back-quad',face(s,0,-d,pi),{base:-1.3,skin:true})
  roof(front,d,y,3.864,[3.493,5.534,11.865,13.926],[-11.62,-5.89,-1.23])
  for(const x of [-4.415,9.329])downpipe(front,{path:[[x,7.687,.257],[x,7.369,.184],[x,.197,.184],[x,.093,.331]]})
  crenels(front,y,19)
  plinth(front)
  // In POX0113141 ivy meets the high sills, leaving the wall below blind.
  ivy(front,[[-11.246,2.024,.019,.52,1.73],[-9.688,3.264,.093,4.504,.474],
    [-8.038,2.873,.027,.446,1.602],[-4.41,3.396,.018,.521,2.998],
    [-.472,3.83,.059,.481,3.146],[.021,6.73,.076,3.26,.617]])
  rear.box(0,y-.1,0,s.w,.201,.452,trim)
  for(const [i,x] of [-12.847,-9.523,-6.218].entries()){
    hallWindow(order,front,'hall-'+i,x,3,2.328,3.89,3.66,.46)
  }
  front.box(-9.6,3.717,.068,9.89,.181,.365,trim)
  historicDoor(front,{id:'screens',x:-2.724,width:1.897,height:2.978,rise:.613,paint:'#33241c',paired:true})
  order.label(front,{x:-2.724,width:2.262,spring:3.273,drop:.55})
  for(const [i,x] of [4.641,13.36].entries()){
    entry(front,'stair-'+i,x)
    pair(order,front,'landing-'+i,x,5.16,1)
  }
  for(const [i,x] of [1.014,7.815,10.758].entries()){
    pair(order,front,'lower-'+i,x,1.953)
    pair(order,front,'upper-'+i,x,5.864)
  }
  front.box(5.534,3.73,.021,19.268,.139,.302,trim)
  for(const [i,x] of [-13.518,-10.319,-6.738,-2.621].entries()){
    if(i===3)entry(rear,'back-stair',x)
    else light(rear,'room-'+i,x,1.956)
    light(rear,'upper-'+i,x,5.895)
  }
  light(rear,'kitchen-end',12.89,5.521,3,2.089,2.327)
  roofStack(s,{x:9.325,z:-4.59,base:10,shoulder:12.12,sill:13.5,top:14.19,width:1.613})
}

// 1876 OS (OXCCPL21, fig 6) distinguishes the two courts. Use the
// later 25-inch turns and shallow additions along the Back Quadrangle.
// No 1961 kitchen extension (NHLE 1046711). Service lights and doors
// follow the room divisions where the court elevations are hidden.
function service(site){
  const rubble=material('rubble','#ad9c7e')
  function wing(id,from,to,d,y,r,source,finish=rubble){
    const s=range(site,from,to,d)
    return hippedRange({...spec(id,s,d,y,'OS 1:500 1876, Oxford 25-inch. '+source,
      'Roof sections, stack positions, door types, opening heights and obscured elevations.'),
      wall:finish,roof:{rise:r,cover:finish===wall?'#666660':tiles}},s)
  }
  // The small projection off the kitchen stops short of the return.
  // Stop at the west wall of Commoners, keeping the service
  // doorway and pantry on their stations along the surveyed ridge.
  const kitchen=wing('kitchen',[632.24,435.43],[647.41,435.377],10.08,6.92,3.41,'NHLE 1046711.')
  entry(kitchen.front,'service',-5.563,1.249)
  light(kitchen.front,'pantry',5.447,2.115,2,1.59,1.668)
  for(const [i,x] of [-5.21,-1.85,1.61,5.098].entries())light(kitchen.front,'high-'+i,x,5.909,3,2.179,1.35)
  entry(kitchen.rear,'yard',4.787,1.288)
  for(const [i,x] of [-5.31,-1.689,1.618].entries()){
    light(kitchen.rear,'work-'+i,x,2.282,2,1.49,1.93)
    light(kitchen.rear,'upper-'+i,x,5.166,2,1.49,1.686)
  }
  roofStack(kitchen.front,{x:1.85,z:-5.09,width:2.539,depth:1.204,flues:4,base:8.6,shoulder:10.55,sill:12.746,top:13.683,pots:false})
  const pantry=wing('kitchen-return',[636.72,441.83],[642.03,441.76],2.72,5.26,.95,'Back Quadrangle north projection.')
  entry(pantry.left,'yard',0,.927)
  light(pantry.front,'lower',0,1.97,3,2.394,1.48)
  light(pantry.front,'high',0,4.132,2,1.421,1.231)
  const lean=wing('chapel-yard',[644.53,453.24],[634.81,453.49],3.59,5.74,1.46,'Back Quadrangle south projection.')
  entry(lean.front,'east',-3.235)
  for(const [i,x] of [-.61,2.796].entries()){
    light(lean.front,'lower-'+i,x,1.88,2,1.41,1.578)
    light(lean.front,'upper-'+i,x,4.49,2,1.41,1.364)
  }
  light(lean.right,'end',0,1.88,1,.65,1.578)

  // From Merton Street the low boundary turns before the little
  // triangular end of the Grove range. Taunt POX0118539 (1880)
  // shows the coping, ironwork and the break beside the Hall.
  const fence=range(site,[644.09,414.51],[631.93,418.68],.38)
  const enclosure=building(fence,spec('yard-wall',fence,.38,2.95,'POX0118539, POX0091334, OS 25-inch.',
    'Width of the access, height of iron and gate handing.'))
  const street=enclosure.elevation('street',fence)
  const rail=street.w-2.64
  street.box(-1.32,.376,-.19,rail,2.12,.38,wall)
  street.box(-1.32,1.475,-.19,rail,.143,.566,trim)
  street.block(-1.32,-.19,rail,.38)
  ironwork(face(street,-street.w/2,-.19),{width:rail,height:2.898,spacing:.159,rails:[1.57,2.742]})
  street.part('service-gate',{kind:'passage',x:rail/2,y:1.52,width:2.64,height:3.04})
  for(const x of [-street.w/2,street.w/2-2.64,street.w/2]){
    street.box(x,1.398,-.19,.342,3.067,.472,wall)
    street.box(x,2.963,-.19,.459,.129,.567,trim)
    street.obstacle(x,-.19,.342,.472)
  }
  const bent=wing('yard-corner',[653.77,414.46],[644.82,417.56],6.38,7.69,2.011,'Eastern bend of Merton Street.')
  for(const [i,x] of [-2.981,.163,3.322].entries()){
    light(bent.front,'street-'+i,x,1.926)
    light(bent.front,'upper-'+i,x,5.691)
  }
  light(bent.right,'yard',0,5.67)
  light(bent.rear,'yard',-3.197,1.966)
  const north=wing('grove-north',[651.95,418.29],[653.07,430.39],6.12,7.89,2.31,'Merton Grove north leg.')
  entry(north.front,'yard',.456)
  for(const [i,x] of [-2.376,3.575].entries()){
    light(north.front,'office-'+i,x,1.919)
    light(north.front,'upper-'+i,x,5.917)
  }
  for(const [i,x] of [-4.154,-.664,2.839].entries()){
    light(north.rear,'upper-'+i,x,5.917)
    light(north.rear,'office-'+i,x,2.368,1,.674,1.265)
  }
  stack(north.front,1.52,10.59,-3.13,2,wall)
  // The 1737 building facing Merton Grove was refaced in 1890.
  // Sash proportions from the Fellows' Building, not a measured count.
  const commoners=wing('commoners',[651.66,430.16],[651.89,451.34],8.74,11.15,2.41,
    'NHLE 1046714; Ingram, Memorials of Oxford II, Corpus p.11.',wall)
  for(const f of [commoners.front,commoners.rear]){
    const yard=f===commoners.front
    for(const v of [.582,3.991,10.635])f.course({y:v,height:.172,depth:.306,material:trim})
    f.box(0,11.267,-.069,f.w,.412,.335,wall)
    f.box(0,11.54,-.069,f.w+.092,.143,.488,trim)
    for(const [i,x] of [-8.37,-4.18,0,4.18,8.37].entries()){
      for(const [j,y] of [2.173,5.966,9.169].entries()){
        if(yard&&i<2&&j<2)continue
        if(yard&&i===3&&!j){
          historicDoor(f,{id:'stair',x,width:1.388,height:2.409,kind:'panelled',head:'square',paint:'#4a4334'})
          f.box(x,2.761,.051,2.003,.163,.423,trim)
        }else f.opening({id:'lodging-'+i+'-'+j,x,y,width:1.321,height:j===2?1.763:2.137,kind:'sash',lights:3,rows:j===2?3:4})
      }
    }
  }
  for(const x of [-6.545,6.337])stack(commoners.front,x,13.728,-4.388,3,wall)
  const south=wing('grove-south',[652.87,451.32],[652.47,466.77],6.46,7.19,2.163,'Merton Grove to Fellows’ return.')
  for(const [i,x] of [-5.851,-1.819,2.04,5.624].entries()){
    light(south.rear,'lower-'+i,x,1.967)
    light(south.rear,'upper-'+i,x,5.484)
  }
  entry(south.front,'chapel-yard',-5.762)
  light(south.front,'upper',-5.762,5.484)
}
