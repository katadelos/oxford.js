import {site} from '../../core/site.js'
import {facingDepth} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,pi,sides,iron,oak,gradedSill,pediment,arch} from '../../architecture/range.js'
import {portals} from '../../architecture/portal.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {dryWall} from '../north/duckWalls.js'
import {path,parcel,lawn} from '../../landscape/cover.js'

// OS SP2608, parcels 35, 37–39, 47. Holy Rood, NHLE 1357113.
// The broad porch projects towards the school. The long pitch sweeps
// across the south aisle uninterrupted, almost down to the door head.
// Heights, belfry shutters, colours and undated yard stones estimated.
const stone='#bea987',trim='#d1c4aa',edge='#aa9779',cover='#7c7569'
const wall=material('rubble',stone),dress=material('ashlar',trim)
const church={wall,period:1913,base:-1.65,source:'OS SP2608 plot 35. Holy Rood, NHLE 1357113',
  inferred:'Levels, coping, belfry, north porch and aisle fenestration'}
function course(g,y,mitres=[1,1]){
  g.moulding({y,mitres,colour:trim,profile:[[-.02,-.093],[.134,-.093],[.142,.02],[.037,.094],[-.02,.094]]})
}
const trefoil={rise:.39,cusps:3}
function tower(s,order,portal){
  const f=face(s,-8.04,2.22),w=4.48,d=4.92,h=12.95
  const b=building(f,{...church,id:'shilton/tower',width:w,depth:d,eaves:h,roof:{type:'flat',cover:iron}})
  f.box(0,(h+church.base)/2,-d/2,w-2*facingDepth,h-church.base,d-2*facingDepth,wall)
  f.block(0,-d/2,w,d)
  for(const [id,x,z,yaw,width] of [['west',-w/2,-d/2,-pi/2,d],['north',0,-d,pi,w],
    ['east',w/2,-d/2,pi/2,d],['south',0,0,0,w]]){
    const g=b.elevation(id,face(f,x,z,yaw),{width,skin:true})
    if(id==='west'){
      portal(g,{id:'west-door',width:1.42,cut:true,height:2.45,spring:2.02})
      order.label(g,{width:2.08,spring:2.77,drop:.71})
      order.window(g,{id:'west-light',width:1.84,sill:3.49,height:3.18,rise:1.08,
        design:{lights:[trefoil,trefoil]}})
    }
    if(id!=='east'){
      const turn=id==='north'?[0,1]:id==='south'?[1,0]:[1,1]
      course(g,.31,turn)
      course(g,7.61,turn)
    }
    g.opening({id:'belfry',kind:'pointed',x:0,y:10.61,width:1.44,height:2.24,rise:.65,lights:2,rows:1,bars:0})
    for(const k of sides)for(let j=0;j<10;j++){
      const width=.56-Math.max(0,j-8)*.15
      g.box(k*(.068+width/2),9.66+j*.172,.01,width,.053,.158,oak,0,0,.43)
    }
    order.label(g,{width:1.55,spring:11.08,rise:.762,drop:.183})
    course(g,h-.11)
    order.battlement(g,{from:[-width/2,h],to:[width/2,h],count:3,low:.6,high:1.12})
    for(const k of sides)g.box(k*(width/2-.18),h+.86,-.177,.36,.62,.362,stone)
  }
  for(const k of sides){
    const spur=b.elevation('buttress-'+k,face(f,-w/2+.104,k>0?-.095:-d+.095,k>0?-pi/4:-3*pi/4),{width:.93})
    order.buttresses(spur,{axes:[0],base:-1.34,stages:[
      {top:3.19,width:.94,depth:1.31},{top:7.68,width:.79,depth:.96},{top:10.25,width:.69,depth:.56,weather:.48}]})
  }
  f.cyl(-1.55,14.28,-.71,.023,.042,2.52,iron,8)
  f.box(-1.55,15.23,-.71,.91,.031,.038,iron)
  f.box(-1.87,15.28,-.71,.39,.218,.031,iron)
}

function nave(s,order,portal){
  const f=face(s,0,5.97),w=11.6,d=9.22,h=3.28,n=5.36,peak=7.65
  const b=building(f,{...church,id:'shilton/nave',width:w,depth:d,eaves:h,roof:{type:'catslide',cover,rise:peak-h}})
  f.block(0,-d/2,w,d)
  f.box(0,(h+church.base)/2,-d/2,w-2*facingDepth,h-church.base,d-2*facingDepth,wall)
  const south=b.elevation('south',f,{skin:true})
  const north=b.elevation('north',face(f,0,-d,pi),{skin:true,top:n})
  portal(south,{id:'south-door',x:-1.91,cut:true,width:1.25,height:2.44,spring:1.8})
  for(const x of [1.06,4])order.window(south,{id:'aisle-'+x,x,width:1.42,height:1.82,sill:1.04,
    rise:.54,design:{lights:[trefoil,trefoil]}})
  order.window(north,{id:'square-head',x:2.94,width:2.1,height:2.14,rise:.13,sill:1.79,
    design:{lights:[trefoil,trefoil,trefoil]}})
  order.label(north,{x:2.94,width:2.33,spring:4.02,drop:.27})
  for(const g of [north,south])g.course({y:.24,height:.18,depth:.28,material:dress})
  const r=w/2+.095,ridge=-.24
  roofPlanes(s,{faces:[
    [[-r,n,-3.42],[r,n,-3.42],[r,peak,ridge],[-r,peak,ridge]],
    [[-r,peak,ridge],[r,peak,ridge],[r,h,6.14],[-r,h,6.14]]
  ],wings:[{x:2.24,z:-4.46,width:4.54,depth:4.68,y:3.13,rise:2.61,yaw:pi/2}],
  thickness:.12,colour:cover})
  for(const k of sides){
    const g=b.elevation('return-'+k,face(f,k*w/2,-d/2,k*pi/2),{width:d,skin:true})
    if(k>0)g.opening({id:'round-head',kind:'segmental',x:-3.15,y:1.83,width:.56,height:1.01,
      rise:.28,lights:1,bars:0,rows:3})
    const draw=mouldings(g,1300),paint=reliefColour(stone,'rubble')
    const end=[[-d/2*k,h,0],[1.6*k,peak-.1,0],[d/2*k,n-.06,0],[d/2*k,h,0]]
    draw(paint,...(k>0?end:end.reverse()))
    for(const [z,y] of [[-3.34,n],[6.05,h]])s.beam(k*5.79,y+.098,z,k*5.79,peak+.095,ridge,.19,trim)
  }
  // Open porch. A blocked inner doorway at the nave wall, no
  // collision box across the threshold or the flagstones inside.
  const p=face(s,2.24,-6.62,pi),entry=b.elevation('porch',p,{width:4.37,top:3.17,skin:true})
  portal(entry,{id:'outer-door',cut:true,width:1.83,height:2.86,depth:.42,spring:1.84})
  const ridgeFrame=face(p,0,-.091,pi/2)
  ridgeFrame.gable(0,3.17,0,.19,2.48,4.37,wall)
  for(const k of sides){
    p.box(k*1.966,.775,-1.74,.436,4.75,3.26,wall)
    p.obstacle(k*1.966,-1.74,.436,3.26)
    p.obstacle(k*1.55,-.164,1.27,.33)
    p.beam(0,5.81,.07,k*2.27,3.17,.07,.198,trim)
  }
}

function holyRood(){
  const s=site(0,0,-24288.5,-1799.12,-.038)
  const order=gothicOrder(s,{stone,edge,trim,style:'decorated'}),portal=portals({stone,trim})
  tower(s,order,portal)
  nave(s,order,portal)
  const east=face(s,9.78,2.77)
  east.w=7.96
  const {front,rear,ends}=streetRange({...church,id:'shilton/chancel',depth:6.29,eaves:4.55,
    roof:{rise:2.56,cover},gableEnds:[1]},east)
  const outer={tiers:[{head:2.05,...trefoil},{roundel:{y:2.397,radius:.217}}]}
  order.window(ends[1],{id:'east-window',width:2.44,height:3.94,rise:1.31,sill:1.42,
    design:{lights:[outer,{rise:.59,cusps:3},outer]}})
  order.label(ends[1],{width:2.67,spring:4.05,rise:1.47,drop:.19})
  for(const k of sides){
    const low=k<0,sill=low?.66:1.48
    const design=low?{lights:[trefoil,trefoil]}:{tiers:[
      {head:1.72,lights:[trefoil,trefoil]},{roundel:{y:2.12,radius:.27,foils:4}}]}
    order.window(front,{id:'bay-'+k,x:k*1.94,width:1.54,sill,height:4.15-sill,rise:.78,design})
    order.label(front,{x:k*1.94,width:1.75,spring:3.37,rise:.9,drop:.17})
    rear.opening({id:'north-'+k,kind:'pointed',x:k*1.88,y:2.74,width:.88,height:2.25,lights:1,bars:0,rows:6})
  }
  course(front,.24,[0,1])
  course(rear,.24,[1,0])
  course(ends[1],.24)
  order.finish()
}

// Chapel, NHLE 1066563. Keep the long lintel on the lane wall
// and the plain pair on the back gable. The offset to the boundary
// leaves a little court in front of the pointed lights.
function chapel(){
  const f=run(-24441.7,-1902.4,-24433,-1897)
  const {front,ends}=streetRange({id:'shilton/baptist',period:1913,wall,depth:6.48,
    eaves:4.84,roof:{rise:2.7,cover},gableEnds:sides,
    source:'OS SP2608 plot 47, NHLE 1066563',
    inferred:'Rear lights, canopy depth, outshut width and timber pattern'},f)
  const g=ends[1],order=gothicOrder(f,{stone,trim,edge})
  for(const k of sides)for(const side of [g,ends[-1]]){
    side.opening({id:'light-'+k,x:k*1.85,y:2.55,kind:'pointed',width:1.05,height:2.52,
      rise:.73,lights:2,bars:0,rows:5,trim:oak})
    if(side===g)order.label(g,{x:k*1.85,width:1.19,spring:3.08,rise:.84,drop:.18})
  }
  const sill=gradedSill(g,0,1.23)
  g.door({id:'door',width:1.23,height:2.14,paint:'#43574f',paired:true,sill})
  arch(g,0,sill+2.11,.68,.19,.15,.17,trim)
  pediment(g,0,sill+2.55,1.88,.42,dress)
  for(const k of sides)g.beam(k*.71,sill+2.21,.061,k*.71,sill+2.53,.368,.123,dress)
  g.opening({id:'head',kind:'pointed',x:0,y:4.11,width:1.07,height:1.51,rise:.61,lights:2,bars:0,rows:3,trim:oak})
  order.label(g,{width:1.16,spring:4.255,rise:.71,drop:.11})
  g.cyl(0,5.98,.043,.44,.44,.111,dress,30,0,pi/2)
  g.cyl(0,5.98,.087,.325,.325,.048,iron,30,0,pi/2)
  front.box(.98,2.6,.024,4.06,.22,.15,trim)
  front.box(-3.57,.76,.43,2.61,3.06,.86,wall)
  front.box(-3.57,2.48,.51,2.81,.124,1.35,cover,0,0,.56)
  front.obstacle(-3.57,.43,2.61,.86)
  order.finish()
}

export function churchClose(){
  holyRood()
  chapel()
  // School buildings on opposite sides of the short yard. Parcel
  // 39 fronts the green, the long room faces back towards its gate.
  for(const [id,ends,d,n] of [['green',[-24303.1,-1856.4,-24297.5,-1864.4],6.05,2],
    ['room',[-24267,-1840.6,-24278.6,-1832.8],6.15,4]]){
    const f=run(...ends)
    const {front,rear,ends:g}=streetRange({id:'shilton/school-'+id,period:1913,wall,
      source:'OS SP2608 plots 38 and 39',inferred:'Classroom arrangement, masonry, lights and roof',
      depth:d,eaves:3.94,roof:{rise:2.84,cover},gableEnds:[-1]},f)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      for(const side of [front,rear])side.opening({id:'light-'+j,kind:'casement',x,y:2.26,
        width:1.68,height:2.12,lights:3,rows:5})
    }
    g[-1].door({id:'entry',kind:'boarded',width:1.16,height:2.14,sill:gradedSill(g[-1],0,1.16)})
    g[-1].opening({id:'gable',kind:'pointed',x:0,y:4.09,width:1.17,height:1.94,lights:2,rows:3})
  }
  const north=[-24291,-1818]
  dryWall([north,[-24302,-1811],[-24309,-1800],[-24314,-1791],[-24297,-1764],
    [-24263,-1785],[-24263,-1797]],1.06)
  dryWall([[-24262,-1810],[-24265,-1817],[-24279,-1820]],.89)
  parcel([north,[-24314,-1791],[-24297,-1764],[-24263,-1785],[-24266,-1814]],lawn)
  path([[-24283,-1819],[-24293,-1812],[-24302,-1805],[-24302,-1799],[-24299,-1799]],1.34)
  path([[-24293,-1812],[-24286.6,-1809],[-24286.6,-1805.8]],1.13)
  for(const [a,b,h] of [[-24273,-1791,.82],[-24269,-1794,1.12],[-24271,-1788,.94],
    [-24279,-1783,.86],[-24283,-1787,1.21],[-24292,-1788,.79],[-24292,-1781,1.06],
    [-24302,-1789,1.01],[-24305,-1792,.67],[-24299,-1790,.84],[-24277,-1808,.87]]){
    const t=run(a,b,a+.03,b+.74)
    t.box(0,h/2-.15,0,.66,h+.3,.14,wall)
    t.cyl(0,h,0,.328,.328,.139,wall,16,0,pi/2)
    t.obstacle(0,0,.67,.16)
  }
}
