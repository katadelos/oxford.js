import {Color} from 'three'
import {run,face,pi,slate,sides,oak,iron,stack,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {ironwork} from '../../architecture/railings.js'
import {red,brown,stock,dress,blue,period,os,mid,plot,entry,window,pipe,walk,fence} from './castlePlots.js'

// Church Street, 1907. H.W. Moore and Curtis, red brick with stone
// dressings (JOJ 14 Oct 1893 p.7d, Oxfordshire Buildings Index p.15).
// Hassall et al., Oxoniensia 49 pp.168–170 figs 8–9: the 1811 school
// room is behind No.31, later classrooms extend to its west. Use the
// broken OS school outline, not the street houses in the 1878 figure.
const source=os+'Oxfordshire Buildings Index p.15, JOJ 14 Oct 1893. Hassall et al., Oxoniensia 49 figs 8–9 and p.170.'
const inferred='Openings, stone profiles, number of teaching bays, roof breaks and entrance position conjectural.'
const bond=material('brick','#a04731'),sash=material('paint','#e5d8b9')
const h=8.962,d=9.069,rise=3.942

function surround(g,width,height,scale='medium'){
  jointedArch(g,{width:width+.068,spring:height-.312,rise:.333,base:-.03,depth:.168,
    band:.146,count:9,rows:4,scale,joint:.009,key:false})
}
function classroomLight(f,id,x,y,width,height,placements){
  window(f,id,x,y,width,height,'segmental',3,5,{rise:.312,bars:1,trim:dress})
  const point={x,y:y-height/2,z:.116}
  if(placements)placements.push(point)
  else repeatRelief(f,[point],g=>surround(g,width,height))
  f.box(x,y-height/2-.129,.079,width+.569,.14,.321,dress)
}

function pediment(f,x,w,r,id,z){
  const g=face(f,x,z)
  gableFace(g,{width:w,base:h,eaves:h,rise:r,wall:bond})
  const front=f.elevation(id,g,{width:w,top:h+r,base:h,wall:bond})
  window(front,'vent',0,h+.984,1.257,1.283,'segmental',2,3,{rise:.163,trim:dress})
  for(const k of sides){
    front.beam(k*(w/2+.048),h+.078,.06,0,h+r+.128,.06,.203,dress)
    front.box(k*(w/2-.139),h-.084,.016,.512,.492,.573,dress)
  }
  front.box(0,h+r+.038,.019,.294,.451,.364,dress)
  front.ball(0,h+r+.367,.016,.168,.185,.168,dress)
  return {x,z:z-d/4,width:d/2+.314,depth:w+.135,y:h,yaw:pi/2,rise:r}
}

function entrance(model,f){
  const z=.436,w=5.306
  const g=projection(model,'entrance',face(f,0,z),{width:w,base:-1.35,depth:z,top:h,wall:bond})
  f.abut(g,{base:-1.35,top:h})
  g.obstacle(0,-z/2,w,z)
  const sill=entry(g,'school-doors',0,oak,2.176,2.769,{paired:true,fanlight:'square',fanHeight:.476})
  const spring=sill+3.247
  const {intrados}=jointedArch(face(g,0,.226),{width:2.275,spring,rise:.694,depth:.325,
    base:sill,band:.345,count:13,rows:7,arris:.017,key:true})
  // The fanlight is inset behind the stone ring. Divide the head on
  // radii from the centre of the segment and stop at the transom.
  const radius=(1.1375**2+.694**2)/(2*.694),cy=spring+.694-radius
  stoneTrace(mouldings(g,800)).plane(new Color('#354041'),.036,intrados)
  for(let i=-3;i<=3;i++){
    const a=i*.247
    g.beam((spring-cy)*Math.tan(a),spring,.091,radius*Math.sin(a),cy+radius*Math.cos(a),.091,.042,oak)
  }
  for(const k of sides){
    g.box(k*2.414,4.115,.078,.431,9.36,.472,red)
    for(const y of [.573,4.536,8.543])g.box(k*2.414,y,.073,.517,.244,.572,dress)
  }
  classroomLight(g,'stair',0,6.772,3.115,3.262)
  g.part('surround',{kind:'arch',x:0,y:2.225,z:.223,width:3.182,height:4.456})
}

function technical(){
  const f=run(98.04,459.04,135.69,465.65)
  const {front,rear,model,ends}=streetRange({id:'castle-street/technical-school',period,source,inferred,
    depth:d,eaves:h,wall:bond,gableEnds:sides,roof:{rise,cover:slate}},f,()=>{})
  const wings=[{width:f.w+.166,depth:d+.211,y:h-.083,z:-d/2,rise:rise+.083}]
  entrance(model,front)
  wings.push(pediment(front,0,5.306,3.569,'stair-gable',.436))
  const holes=[],placements=[]
  for(const k of sides){
    const u=k*(f.w/2-4.177)
    wings.push(pediment(front,u,7.809,3.862,'gable-'+k,0))
    for(const [j,x] of [4.81,8.767,Math.abs(u)-1.814,Math.abs(u)+1.814].entries()){
      for(const [floor,y] of [2.523,6.665].entries()){
        classroomLight(front,k+'-'+floor+'-'+j,x*k,y,2.315,2.685,placements)
        if(floor||k<0)window(rear,'yard-'+k+'-'+floor+'-'+j,-k*x,y,1.583,2.398,'fixed',3,4,{trim:sash})
      }
    }
    for(const x of [2.946,6.77,10.756,18.89]){
      front.box(k*x,4.163,.062,.384,9.303,.385,red)
      front.box(k*x,4.512,.112,.462,.227,.405,dress)
    }
    pipe(front,k*10.341,8.881)
    const end=ends[k]
    for(const x of [-2.582,0,2.582]){
      classroomLight(end,'upper-'+x,x,6.714,1.472,2.591)
      if(x)window(end,'lower-'+x,x,2.457,1.553,2.443,'fixed',3,5,{trim:sash})
    }
    entry(end,'side-door',0,blue,1.51,2.427,{paired:true,fanlight:'square',fanHeight:.415})
    window(end,'apex',0,9.769,1.614,1.454,'segmental',2,3,{rise:.26})
    holes.push(roofStack(f,{x:k*8.856,z:-d/2,width:1.522,flues:3,base:h+2.27,shoulder:h+3.205,
      sill:h+4.118,top:h+5.356,colour:new Color('#a04831')}))
  }
  repeatRelief(front,placements,g=>surround(g,2.315,2.685),g=>surround(g,2.315,2.685,'coarse'))
  const belt=perimeter([front,ends[1],rear,ends[-1]])
  belt.moulding({y:.555,colour:dress,profile:[[0,-.113],[.153,-.113],[.153,.061],[0,.113]]})
  belt.moulding({y:4.483,colour:dress,profile:[[0,-.094],[.176,-.094],[.176,.057],[0,.107]]})
  belt.moulding({y:8.674,colour:dress,profile:profile().projection(.056).ovolo(.097,.096).fillet(.058).points})
  for(const k of sides)entry(rear,'playground-'+k,k*1.822,oak,1.267,2.46)
  roofPlanes(f,{wings,openings:holes,colour:slate,thickness:.15})
  return f
}

export function schools(){
  schoolYard(technical())
  hall()
}

// The tall east school is a separate range on a different bearing.
// Do not carry Moore's dressings across the gap. Keep the old room
// narrower than the return behind it and the west side yard open.
function schoolYard(f){
  const back=x=>f.survey(x,-d)
  const north=[129.49,433.68],southWest=back(12.19)
  const joint=z=>mid(north,southWest,(z-north[1])/(southWest[1]-north[1]))
  const old=plot('blue-coat',[north,southWest,back(f.w/2),[135.281,433.06]],6.074,brown,
    {pitch:.784,source,inferred})
  for(const x of [-7.21,-3.74,0,3.62,7.12]){
    window(old.left,'north-'+x,x/4,3.099,.53,1.06,'fixed',1,3)
    window(old.rear,'light-'+x,x,3.411,2.117,3.159,'fixed',3,5,{trim:sash})
  }
  window(old.front,'high',6.19,3.601,2.219,3.296,'fixed',3,6,{trim:sash})
  entry(old.front,'yard',2.959,oak,1.177,2.334)
  const extension=plot('workroom',[[107.23,442.97],joint(444.684),joint(434.22),[108.93,434.866]],
    5.87,red,{source,inferred,pitch:.734})
  for(const g of [extension.front,extension.rear]){
    for(let i=-2;i<=2;i++){
      if(!i&&g===extension.front)entry(g,'double',0,oak,1.893,2.674,{paired:true,fanlight:'square',fanHeight:.592})
      else window(g,'light-'+i,g.w*i/5,3.202,2.659,3.349,'segmental',4,6,{rise:.269,bars:1,trim:sash})
    }
    pipe(g,g.w/2-.227,5.761)
  }
  stack(extension.s,-8.127,8.47,-4.177,2,brown)
  const shed=plot('school-store',[[106.4,430.64],[103.81,441.98],[107.23,442.97],[109.663,430.996]],
    3.66,brown,{pitch:.45,source,inferred})
  entry(shed.front,'gate',-2.892,oak,1.202,2.173,{kind:'boarded'})
  window(shed.front,'light',2.156,2.21,1.712,1.128,'fixed',3,2)
  const link=plot('gallery',[back(-7.41),southWest,joint(453.11),[111.886,450.164]],4.292,red,
    {pitch:.496,source,inferred})
  for(let i=-2;i<=2;i++){
    if(i>0)window(link.rear,'high-'+i,i*3.334,2.29,2.159,2.053,'fixed',4,4)
    else if(i===0)entry(link.rear,'door',0,blue)
  }
  const east=run(138.02,436.41,139.51,463.01)
  const other=streetRange({id:'castle-street/east-school',period,source,inferred,depth:8.45,eaves:7.86,
    wall:stock,gableEnds:sides,roof:{rise:3.524,cover:slate}},east)
  for(const g of [other.front,other.rear]){
    for(let i=-3;i<=3;i++)for(const y of [2.272,5.957]){
      const x=i*3.593
      window(g,'school-'+i+'-'+y,x,y,2.022,2.533,'fixed',3,5,{trim:sash})
      g.box(x,y+1.359,.036,2.423,.188,.208,red)
    }
    g.course({y:4.016,z:.023,height:.152,depth:.186,material:red})
    pipe(g,-g.w/2+.238,7.784)
  }
  const south=other.ends[1]
  entry(south,'pupils',0,blue,1.61,2.433,{paired:true,fanlight:'square',fanHeight:.478})
  for(const x of [-2.755,0,2.755]){
    if(x)window(south,'side-'+x,x,2.272,1.141,2.477,'fixed',2,4)
    window(south,'upper-'+x,x,5.941,1.467,2.512,'segmental',2,4,{rise:.193})
  }
  window(south,'attic',0,8.77,1.099,1.273,'casement',2,2)
  for(const k of sides){
    window(other.ends[-1],'north-'+k,k*1.645,5.921,1.568,2.512,'fixed',2,5)
    stack(east,k*10.534,11.136,-4.238,3,brown)
  }
  // The iron screen stops twice at masonry posts. Leave the two
  // metre interval unblocked between the playground and the lane.
  for(const [a,b] of [[back(-f.w/2),[101.58,444.1]],[[102.41,441.13],[104.02,434.11]]]){
    const r=run(...a,...b)
    r.box(0,-.116,0,r.w,1.212,.342,red)
    r.box(0,.511,0,r.w,.13,.406,dress)
    r.obstacle(0,0,r.w,.342)
    ironwork(r,{x:-r.w/2,width:r.w,height:1.79,rails:[.678,1.545,1.705],spacing:.173})
    for(const k of sides){
      r.box(k*(r.w-.509)/2,.702,0,.509,2.62,.508,red)
      r.box(k*(r.w-.509)/2,2.043,0,.631,.175,.637,dress)
    }
  }
  walk([96.944,441.84],[106.53,444.339],1.358)
  walk([106.53,444.339],[124.17,447.054],1.29)
  fence([[104.02,434.11],[105.11,429.72],[116.21,430.758]],1.662)
}

function hall(){
  const f=run(92.54,409.32,90.51,424.41)
  const {front,rear,ends}=streetRange({id:'castle-street/hall',period,source:os,
    inferred:'Use unknown. Assembly room windows and low south porch estimated.',
    depth:11.15,eaves:6.375,wall:brown,gableEnds:sides,roof:{rise:4.265,cover:slate}},f)
  for(const g of [front,rear]){
    for(let j=0;j<4;j++){
      const x=(j-1.5)*3.431
      window(g,'hall-'+j,x,3.442,2.125,3.895,'segmental',3,6,{rise:.739,trim:sash})
      g.box(x,1.397,.058,2.533,.146,.312,dress)
    }
    g.box(0,.488,.062,g.w,.184,.219,red)
    pipe(g,-g.w/2+.25,6.326)
  }
  for(const k of sides){
    window(ends[k],'apex',0,7.492,2.116,1.786,'segmental',3,3,{rise:.342})
    for(const j of sides)window(ends[k],'end-'+j,3.714*j,3.421,1.816,3.621,'fixed',3,5)
    stack(f,k*5.27,10.64,-5.548,2,red)
  }
  entry(ends[-1],'north',0)
  const south=ends[1]
  const porch=plot('hall/porch',[[93.49,427.31],[98.36,427.99],south.survey(2.34,0),south.survey(-2.593,0)],
    3.694,red,{hip:true,pitch:.686})
  entry(porch.front,'porch',0,oak,1.868,2.533,{paired:true,fanlight:'square',fanHeight:.484})
  for(const g of [porch.left,porch.right])window(g,'side',0,2.156,.749,1.159)
  walk([95.767,428.143],[91.566,457.83],1.428)
}
