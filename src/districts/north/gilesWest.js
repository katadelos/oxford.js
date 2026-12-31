import {facade} from '../../core/facade.js'
import {light as glazing,lobby,putty,ledge} from '../../union/streetFabric.js'
import {ivy} from '../../landscape/shoots.js'
import {shrub,standard} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {spray} from '../../architecture/beddingPlants.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'
import {Color} from 'three'
import {section,archPath} from '../../architecture/profiles.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {mouldings} from '../../architecture/nearby.js'
import {run,face,pediment,pitch,stack,sides,pi,oak,iron,slate} from '../../architecture/range.js'
import {districtUnit} from '../../architecture/constructionUnit.js'
import {eagleAndChild} from './eagle.js'
import {yardLane} from './eagleYardLane.js'

const white='#dfd5be',buff='#cdb999',pale='#e7d8ba',ash='#bdaa8b',green='#284137'
const brick=material('brick','#985d47'),stone=material('ashlar',buff),cap=material('ashlar',pale)
const render=material('render',white),lead='#626261'

// The hood is continuous around the head, even on the narrow pair at
// Matthews where short individual voussoirs disappear at street distance.
function arch(f,x,y,r,rise,z,w,colour){
  const draw=mouldings(f),stone=new Color(colour)
  section(archPath(x,y,r,rise,false,10),[[-w/2,0],[-w/2,z],[-w*.235,z+.024],
    [w*.286,z+.024],[w/2,z],[w/2,0]],(...points)=>draw(stone,...points))
}

function mansard(f,h,d,r){
  const rise=r*.68,run=1.07
  const draw=mouldings(f),stone=new Color(f.fabric.tint)
  for(const k of sides){
    const x=k*f.w/2
    draw(stone,[x,h,0],[x,h+rise,-run],[x,h+rise,-d+run],[x,h,-d])
  }
  for(const k of sides){
    f.box(0,h+rise/2,-d/2+k*(d-run)/2,f.w+.06,.13,Math.hypot(run,rise)+.08,slate,0,0,k*Math.atan2(rise,run))
    f.box(0,h+rise,-d/2+k*(d/2-run),f.w+.08,.13,.19,lead)
  }
  pitch(f,0,h+rise,-d/2,f.w,d-2*run,r-rise,slate,f.fabric)
}

// Endpoints run north to south. The northern jamb is on the right.
function house(no,from,to,depth,eaves,rise,wall,source,roof='pitch'){
  const p=run(...to,...from),width=p.w
  const spec={id:'st-giles/'+no,width,depth,eaves,wall,base:-.79,roof:{rise,cover:slate},
    period:1899,source:'Oxford History, St Giles west tour '+no+'; '+source,
    inferred:'DSM heights, opening sizes and reveals, colours, shop fittings, rear and return lights'}
  const leaf=.806,rear=.387,end=no===31?1:no===56?-1:0,side=end?.391:0
  if(no===43||no===44){
    // The two street chords turn ten degrees at the shared jamb.
    // Carry their bisector through both roofs and the back rooms.
    const turn=no===43?{previous:[146.07,-282.57]}:{next:[140.33,-298.15]}
    const {front,rear:back}=mitredRange({...spec,...turn,frontDepth:leaf,rearDepth:rear},p)
    const count=Math.floor(width/3)
    for(let i=0;i<count;i++)for(let j=0;j<2;j++)
      light(back,'room-'+j+'-'+i,axis(back,i,count),1.74+j*3.06,1.08,1.58,'sash',2)
    stack(front,width/2-(no===43?.78:1.263),eaves+rise,-depth/2,3,brick)
    front.fabric=wall
    return front
  }
  const model=building(p,spec)
  p.box(-side*end/2,(eaves-.79)/2,-(depth+leaf-rear)/2,width-side,eaves+.79,depth-leaf-rear,wall)
  p.block(0,-depth/2,width,depth)
  const q=face(p,0,-depth,pi)
  p.cut=facade(p,width,eaves,-.79,wall,leaf)
  q.cut=facade(q,width,eaves,-.79,wall,rear)
  const f=model.elevation('front',p),back=model.elevation('rear',q)
  f.facing={depth:leaf,left:0,right:0}
  back.facing={depth:rear,left:0,right:0}
  if(end){
    const g=face(p,width*end/2,-(depth+leaf-rear)/2,end*pi/2)
    g.cut=facade(g,depth-leaf-rear,eaves,-.79,wall,side)
    f.flank=model.elevation('return',g,{width:depth-leaf-rear})
    f.flank.facing={depth:side,left:0,right:0}
  }
  f.fabric=wall
  const count=Math.max(1,Math.floor(width/3))
  for(let i=0;i<count;i++)for(let j=0;j<2;j++)
    light(back,'room-'+j+'-'+i,axis(f,i,count),1.74+j*3.06,1.08,1.58,'sash',2)
  if(roof==='mansard')mansard(f,eaves,depth,rise)
  else if(roof==='end')pitch(face(p,0,-depth/2,pi/2),0,eaves,0,depth,width,rise,slate,wall)
  else pitch(p,0,eaves,-depth/2,width,depth,rise,roof==='stone'?'#867963':slate,wall)
  for(const k of width>12&&roof!=='end'?sides:[1]){
    const x=k*(width/2-.78)
    if(roof==='end')stack(f,0,eaves+rise,-depth+.87,3,brick)
    else stack(f,x,eaves+rise,-depth/2,no==='37a'?4:3,no==='37a'?stone:brick)
  }
  return f
}
function axis(f,i,n){return f.w*((i+.5)/n-.5)}

function light(f,id,x,y,width,height,kind='sash',lights=3){
  if(kind==='blind'){
    const z=f.cut(x,y,width,height)
    f.box(x,y,z,width,height,.087,material('render','#c3b49d'))
    f.box(x,y-height/2-.04,.017,width+.14,.09,.23,buff)
    return
  }
  const room=kind==='sash'&&width>.93&&y<6
  glazing(f,id,x,y,width,height,lights,kind,4,putty,
    {blind:room&&x<0?.243:0,drape:room&&x>0?'#c8b794':null,lift:room&&x>1?.153:0})
}

function casework(f,shop){
  return recessedShop(f,{id:'display',setback:.439,base:-.79,shop})
}

function frame(f,x,y,w,h,head){
  const t=y+h/2
  for(const k of sides)f.box(x+k*(w/2+.055),y,.016,.11,h,.122,cap)
  f.box(x,t+.054,.023,w+.22,.108,.139,cap)
  if(head==='triangle')pediment(f,x,t+.159,w+.16,.35)
  else if(head==='round'){
    arch(f,x,t+.142,w/2+.156,.37,.167,.106,pale)
    f.box(x,t+.136,.112,w+.42,.095,.34,cap)
  }else if(head)f.box(x,t+.153,.078,w+.394,.101,.276,cap)
}

function entrance(f,x,sill=.19,paint=green,fanlight='round',width=1.16,height=2.21){
  lobby(f,x,width,height,{id:'entry-'+x.toFixed(2),step:sill,paint,trim:pale,
    round:fanlight==='round',fan:fanlight==='round'?width/2+.07:.4,setback:.414})
  const steps=Math.ceil(sill/.17),dy=sill/steps
  for(let i=0;i<steps;i++)f.box(x,sill-(i+.5)*dy,.13+i*.26,width+.31,dy+.015,.329,stone)
}
function order(f,x,h,w,head){
  for(const k of sides){
    const u=x+k*(w/2-.203)
    f.box(u,.209,.173,.316,.419,.377,stone)
    f.cyl(u,h/2+.085,.161,.108,.141,h-.44,pale,12)
    f.cyl(u,h-.156,.161,.156,.114,.095,buff,12)
    f.box(u,h-.083,.17,.36,.103,.401,cap)
  }
  f.box(x,h+.084,.139,w,.224,.416,stone)
  f.box(x,h+.234,.16,w+.079,.083,.482,cap)
  if(head==='split'){
    for(const k of sides)f.beam(x+k*w*.52,h+.282,.246,x+k*.212,h+.632,.246,.129,pale)
  }else if(head)pediment(f,x,h+.31,w-.17,.43)
}

function cornice(f,y,blocks=false){
  for(const [dy,h,d] of [[-.28,.107,.18],[-.092,.15,.373],[.011,.062,.453]])
    f.box(0,y+dy,.036,f.w,h,d,cap)
  if(blocks){
    const n=Math.floor(f.w/.362)
    for(let i=0;i<n;i++)f.box(axis(f,i,n),y-.199,.115,.149,.134,.209,{ornament:buff})
  }
}
function parapet(f,h){
  f.box(0,h+.278,-.101,f.w,.576,.299,f.fabric)
  f.box(0,h+.59,-.108,f.w+.041,.096,.422,cap)
}
function band(f,y){f.course({y,height:.144,depth:.256,material:stone})}

function dormer(f,x,h,w,wall=render,z=-.364){
  const g=face(f,x,z)
  g.box(0,h+.829,-1.414,w,1.681,2.092,wall)
  g.cut=facade(g,w,h+1.669,h-.012,wall,.368)
  const roof=f.elevation('attic-'+x,g,{width:w,base:h-.012,top:h+1.669,wall})
  pitch(face(g,0,-1.23,pi/2),0,h+1.659,0,2.47,w,w*.41,slate,wall)
  for(const k of sides)g.beam(k*(w/2+.054),h+1.684,.081,0,h+1.713+w*.41,.081,.097,pale)
  glazing(roof,'sash',0,h+.931,Math.min(1.24,w-.27),1.149,2)
}

function rails(f,x,y,z,w,height=1){
  const n=Math.ceil(w/.163)
  const paint={ornament:iron}
  for(const dy of [.108,height-.094,height])f.box(x,y+dy,z,w,.04,.053,paint)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5),g=i===0||i===n?.059:.025
    f.box(u,y+height/2,z,g,height+.065,g,paint)
    if(i%4===0||i===n){
      f.cyl(u,y+height+.054,z,.021,.038,.086,paint,9)
      f.ball(u,y+height+.105,z,.036,.036,.036,paint)
      for(const h of [.117,height-.139])f.box(u,y+h,z,.052,.026,.052,paint)
    }
  }
}
function balcony(f,x,y,w,d){
  f.box(x,y-.093,d/2,w,.187,d,stone)
  f.box(x,y-.035,d/2,w+.084,.07,d+.102,cap)
  rails(f,x,y,d,w)
  for(const k of sides)rails(face(f,x+k*w/2,d/2,pi/2),0,y,0,d)
}

function flank(f,d,k,n,h){
  const q=f.flank
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    const x=k*(q.w/2+d*((i+.5)/n-1)+.806),y=h*(j+.53)/3,height=j===2?1.28:1.77
    light(q,'side-'+j+'-'+i,x,y,1.26,height)
    ledge(q,x,y+height/2+.011,1.53)
  }
}

export function gilesWest(s){
  let start=[101.26,-436.79]
  function next(no,x,z,...args){
    const f=house(no,start,[x,z],...args)
    start=[x,z]
    return f
  }
  // NHLE 1068551: blocked central opening, casements above, four dormers.
  // Charles Wiblin in 1891, Alfred by 1901. The initials for 1899
  // are uncertain. Hanging stock inferred from the Covered Market.
  let f=next(31,103.51,-426.16,11.1,9.04,2.04,stone,'NHLE 1068551')
  const shop=casework(f,{name:'WIBLIN   •   FAMILY BUTCHER',tint:'#4e372d',entry:0,return:'square',lights:3})
  for(const k of sides){
    shop.box(k*2.89,2.446,.352,4.251,.036,.036,{ornament:iron})
    for(const [dx,len] of [[1.171,.724],[1.802,.925],[2.293,.837],[3.175,1.181],[3.872,.682],[4.59,.891]]){
      const x=k*dx
      shop.box(x,2.372,.352,.016,.172,.016,{ornament:iron})
      const joint=[[0,.036],[.241,.056],[.526,.172],[.798,.192],[.96,.122],[1,.047]]
      const rings=joint.map(([t,r])=>samples(10,a=>[x+k*.077*t+r*Math.cos(2*pi*a),
        2.316-t*len,.352+.753*r*Math.sin(2*pi*a)],true))
      loft(shop,new Color(len>.86?'#c49272':'#e3c3a0'),rings,{caps:true,range:44})
    }
  }
  for(let i=0;i<5;i++){
    const x=axis(f,i,5)
    light(f,'upper-'+i,x,5.02,1.21,1.83,i===2?'blind':'sash')
    light(f,'attic-'+i,x,7.73,1.17,1.37,'casement',2)
  }
  band(f,6.39)
  parapet(f,9.04)
  for(let i=0;i<4;i++)dormer(f,axis(f,i,4),9.04,1.62,stone,-.74)
  flank(f,11.1,1,3,9.04)

  // Shop divisions conjectural. 33 and 33A each have a single upper axis.
  for(const [no,x,z,d,h,r,n,shop] of [
    [32,104.83,-419.64,10.68,8.37,2.75,2,{tint:green,entry:-1}],
    [33,106.69,-411.57,11.26,9.13,2.73,1,{name:'G. BLAKE & CO.',tint:oak,trade:'chair',lodging:true}],
    ['33a',107.72,-406.68,8.66,9.16,2.67,1,{name:'A. T. WALKER',tint:'#3b4549',trade:'china',entry:1}]
  ]){
    f=next(no,x,z,d,h,r,no===32?material('render','#d8bfae'):render,no===32?'Oxford History 32–33A':'NHLE 1068561')
    casework(f,shop)
    for(let i=0;i<n;i++){
      light(f,'upper-'+i,axis(f,i,n),4.96,1.36,1.78)
      light(f,'top-'+i,axis(f,i,n),h-1.29,1.32,1.36)
    }
    cornice(f,h)
  }
  // The inferred rear of 33A stops short of the turn into Bridgwater’s Yard.
  // NHLE 1047141 and the 1845 letting notice for 35: rusticated lower storey, one iron balcony, pierced
  // parapet. The slight change of bearing at each party line survives.
  start=[108.13,-405.19]
  for(const [no,x,z] of [[34,109.21,-400.71],[35,110.83,-394.78],[36,112.56,-388.37]]){
    f=next(no,x,z,11.87,11.89,3.25,stone,'NHLE 1047141; Jackson’s Oxford Journal 29 Nov 1845','mansard')
    const step=f.w/3,w=Math.min(step*.653,1.29)
    entrance(f,-step,.62,green,'round',Math.min(w,1.127))
    for(let i=0;i<3;i++){
      const u=axis(f,i,3)
      if(i)light(f,'round-'+i,u,2.342,w,2.501,'fan')
      light(f,'drawing-'+i,u,5.93,w,2.586)
      frame(f,u,5.93,w,2.586)
      light(f,'bed-'+i,u,9.54,w,1.94)
    }
    for(let i=0;i<11;i++)f.course({y:.204+i*.374,height:.349,depth:.109,material:stone})
    rails(f,step/2,.07,.948,step*2,1.168)
    f.obstacle(step/2,.49,step*2,.953)
    balcony(f,0,4.224,f.w,.765)
    band(f,8.29)
    cornice(f,11.89)
    stoneBalustrade(f,{stations:[-f.w/2+.231,f.w/2-.231],z:-.086,bed:()=>11.89,stone,cap,pierWidth:.405,collision:false})
  }

  // 37 and 37A have five axes each. The doorway belongs to the first
  // house. The second has five sashes even at ground level (NHLE 1068569).
  start=[114.09,-386.21]
  f=next(37,117.86,-374.11,13.54,10.51,2.15,stone,'NHLE 1047142')
  entrance(f,0,.24,'#2f3e51','square')
  order(f,0,2.979,2.141,true)
  for(let i=0;i<5;i++){
    const x=axis(f,i,5)
    for(const [j,y,h] of [[0,1.82,1.94],[1,5.38,2.12],[2,8.84,1.52]]){
      if(!j&&i===2)continue
      light(f,j+'-'+i,x,y,1.34,h)
      frame(f,x,y,1.34,h,j!==1)
    }
  }
  band(f,3.64)
  band(f,7.19)
  cornice(f,10.51,true)
  parapet(f,10.51)

  f=next('37a',121.83,-360.11,12.72,11.26,3.07,material('ashlar','#c3a781'),'NHLE 1068569')
  for(let i=0;i<5;i++){
    const x=axis(f,i,5)
    light(f,'lower-'+i,x,1.91,1.43,2.13)
    light(f,'piano-'+i,x,5.629,1.43,2.297)
    frame(f,x,5.629,1.43,2.297,i%2?'round':'triangle')
    light(f,'upper-'+i,x,9.353,1.43,1.739)
    frame(f,x,9.353,1.43,1.739)
    for(const k of sides)f.box(x+k*.563,8.283,.073,.156,.29,.222,stone)
  }
  band(f,3.69)
  cornice(f,11.26,true)

  f=next('38-39',127.52,-339.91,14.72,14.67,3.68,render,'NHLE 1369418','mansard')
  for(let i=0;i<8;i++){
    const x=axis(f,i,8)
    if(i===0||i===7)entrance(f,x,.451,oak)
    else light(f,'lower-'+i,x,2.043,1.38,2.791,'fan')
    for(const [j,y,h] of [[1,5.643,2.59],[2,9.271,1.91],[3,12.994,1.61]])
      light(f,j+'-'+i,x,y,1.387,h)
    if(i%2===0)dormer(f,x+f.w/16,14.67,1.594)
  }
  balcony(f,0,4.009,f.w-.12,.764)
  rails(f,0,.083,.917,f.w*.75,1.149)
  f.obstacle(0,.456,f.w*.75,.944)
  band(f,7.623)
  cornice(f,11.204)

  // NHLE 1047143. Both crested bays rise from the pavement. The
  // entrance is on the north side, leaving the pair uninterrupted.
  f=next('39a',130.21,-330.29,9.31,7.32,2.23,material('ashlar',ash),'NHLE 1047143','stone')
  for(const k of sides){
    const x=k*f.w/4
    f.bay({id:'bay-'+k,x,width:3.679,frontWidth:2.59,projection:.865,joinery:'square',
      lights:4,returnLights:1,base:-.24,top:6.808,surround:buff,trim:pale,
      courses:[.424,3.424,6.808],tiers:[{y:1.973,height:2.177},{y:5.173,height:2.397}]})
    for(let j=-5;j<=5;j++)f.box(x+j*.239,6.999,.844,.152,.269,.146,{ornament:buff})
    const g=face(f,x,.032)
    g.box(0,7.578,-1.739,4.71,.563,3.48,stone)
    pitch(face(g,0,-1.739,pi/2),0,7.84,0,3.484,4.71,2.009,'#867963',stone)
    for(const t of sides)g.beam(t*2.408,7.831,.063,0,9.927,.063,.174,pale)
    g.box(0,8.029,.018,1.241,1.239,.06,{window:{kind:'square',lights:2,rows:3,bars:1,trim:pale,glass:'#38484c',sill:pale}})
  }
  f.obstacle(0,.435,f.w-.82,.87)

  // No 40, NHLE 1068575. The south gable is tile-hung, its partner
  // roughcast. The trellis and its lead cap stand inside the garden.
  f=house(40,[119.92,-325.66],[123.17,-313.07],9.14,6.41,3.38,render,'NHLE 1068575')
  f.bay({id:'garden',width:4.51,frontWidth:2.89,projection:1.284,base:-.24,top:6.47,
    lights:2,columns:3,returnColumns:2,rows:4,surround:white,courses:[3.147,6.47],
    tiers:[{y:1.712,height:1.921},{y:4.879,height:1.874}]})
  f.obstacle(0,.636,3.611,1.272)
  for(const k of sides){
    const x=k*4.375
    if(k<0)light(f,'south',x,1.712,1.393,1.921)
    else entrance(f,x)
    light(f,'upper-'+k,x,4.879,1.393,1.874)
    dormer(f,x,6.41,4.138,k<0?material('tile','#925e48'):render,.059)
  }
  f.box(0,6.782,.015,4.476,.733,.323,render)
  f.box(0,7.173,.015,4.574,.091,.449,cap)
  for(const k of sides){
    const x=4.375+k*.907
    f.box(x,1.576,1.164,.082,3.172,.082,oak)
    for(let j=0;j<5;j++)for(const t of sides)f.beam(x,.282+j*.55,.624+t*.49,x,.832+j*.55,.624-t*.49,.042,{ornament:oak})
  }
  f.box(4.375,3.166,.592,2.136,.122,1.458,lead)
  const wall=run(136.06,-313.81,130.21,-330.29)
  for(const k of sides){
    wall.box(k*4.86,.614,0,7.81,1.93,.47,material('rubble',ash))
    wall.box(k*4.86,1.631,0,7.81,.12,.563,stone)
    wall.block(k*4.86,0,7.81,.47)
    wall.box(k*1.09,1.073,0,.491,2.31,.62,stone)
    wall.ball(k*1.09,2.37,0,.258,.258,.258,pale)
  }

  // No 40 lay behind a garden. Set the route out from the ball
  // finials and turn towards the off-centre porch. Bed positions,
  // foliage, iron gates and the curve of the walk are inferred.
  const porch=f.survey(4.375,1.47)
  parcel([[119.92,-325.66],[130.21,-330.29],[136.06,-313.81],[123.17,-313.07]],lawn)
  path([[133.39,-322.14],[131.74,-321.58],[129.84,-321.286],[127.95,-321.531],
    [125.71,-323.172],[124.34,-323.872],porch],1.239,{...gravel,colour:'#c3aa87'})
  pavedApron(wall,-.795,-.645,1.59,1.174,2,2,.061,.069)
  pavedApron(f,3.516,0,1.718,1.705,2,3,.093,.029)
  for(const k of sides){
    wall.obstacle(k*1.09,0,.491,.62)
    for(const [y,d,w] of [[.138,.412,.61],[1.647,.124,.53],[2.158,.131,.596]])
      wall.box(k*1.09,y,0,w,d,w+.09,stone)
    const hinge=face(wall,k*.901,-.358,-k*1.79)
    const leaf=face(hinge,-k*.428,0)
    rails(leaf,0,.11,0,.821,1.303)
    leaf.obstacle(0,0,.821,.063)
    for(const y of [.303,1.33])hinge.cyl(0,y,0,.033,.033,.127,iron,12)
    for(let i=0;i<11;i++){
      const x=k*(1.847+i*.612)
      shrub(s,...wall.survey(x,-.814-.123*Math.sin(i)),.87+.197*Math.cos(i*.73))
    }
    ivy(wall,[[k*1.52,.825,.247,.347,.816],[k*2.287,1.248,.245,.881,.362],
      [k*6.882,.596,.239,1.29,.541],[k*6.41,1.016,.241,.674,.55]])
    ivy(f,[[4.375+k*.907,1.452,1.186,.124,1.472],[4.375+k*.828,2.78,1.251,.301,.377]])
  }
  for(const [a,b,h] of [[125.61,-327.111,5.437],[127.108,-316.151,6.845]])
    standard(s,a,b,h,'orchard',{spread:.534})
  ivy(f,[[-5.994,1.615,.029,.504,1.631],[-5.54,3.309,.067,.937,.612],
    [-3.106,.751,.039,.714,.804],[-2.811,1.738,.028,.415,1.459]])

  // Before the 1956 refacing. NHLE 1047144 gives four gables and a
  // different pediment order from 37A. The early finish is conjectural.
  start=[136.06,-313.81]
  f=next(41,138.34,-305.79,10.46,8.81,2.07,material('weatheredAshlar',buff),'NHLE 1047144')
  entrance(f,axis(f,3,4),.104,oak,'square',1.01,2.053)
  order(f,axis(f,3,4),2.665,1.788,'split')
  for(let i=0;i<4;i++){
    const x=axis(f,i,4)
    for(const [j,y,h] of [[0,1.571,1.717],[1,4.523,1.766],[2,7.218,1.341]]){
      if(i===3&&!j)continue
      light(f,j+'-'+i,x,y,1.142,h)
      frame(f,x,y,1.142,h,j===2?(i===0||i===3?'triangle':'round'):true)
    }
    pitch(face(f,x,-1.396,pi/2),0,8.81,0,2.811,f.w/4,1.114,slate,stone)
    for(const k of sides)f.beam(x+k*f.w/8,8.824,.088,x,9.978,.088,.104,pale)
  }
  f=next(42,140.33,-298.15,11.83,9.65,2.25,render,'Oxford History 42, Geekie residence')
  for(const k of sides)for(let j=0;j<3;j++)light(f,j+'-'+k,k*1.755,1.714+j*3.223,1.5,j===2?1.491:1.961)
  cornice(f,9.65)

  // NHLE 1047145. No 42 is entered through the northern door of 43.
  f=next(43,144.51,-288.89,10.19,8.99,2.29,render,'NHLE 1047145')
  entrance(f,0,.132,green,'square',1.103,2.141)
  entrance(f,4.098,.132,oak,'square',.968,2.079)
  for(const k of sides){
    for(let j=0;j<3;j++)f.box(k*(.619+.047*j),1.449,.061,.029,2.656,.151,pale)
    f.box(4.098+k*.641,1.401,.041,.184,2.638,.181,cap)
    f.ball(k*.664,2.801,.1,.098,.098,.071,buff)
  }
  pediment(f,4.098,2.758,1.507,.31)
  for(const [i,x] of [-3.534,-1.761,2.031].entries())light(f,'lower-'+i,x,1.498,1.182,1.7)
  for(const k of [-1,0,1]){
    if(k)light(f,'upper-'+k,k*3.193,4.624,1.411,1.856)
    else for(const t of [-1,0,1])light(f,'tripartite-'+t,t*.952,4.624,t?.586:1.121,1.856,'sash',t?1:3)
    light(f,'attic-'+k,k*3.193,7.499,1.294,1.37,'casement',2)
  }
  cornice(f,8.99)
  f.sign('W   P   1660',1.583,7.56,.055,1.259,.39,white,oak)
  f=next(44,146.07,-282.57,10.06,10.65,2.82,material('render','#c5ae91'),'NHLE 1068622')
  for(const k of sides){
    const x=k*f.w/4
    if(k<0)entrance(f,x,.114,green,'square',1.143,2.017)
    else light(f,'lower',x,1.428,1.449,1.821)
    f.box(x,2.708,.107,1.934,.114,.369,cap)
    for(const t of sides)f.box(x+t*.782,2.501,.067,.15,.342,.223,stone)
    for(let j=1;j<=3;j++){
      const y=1.639+2.598*j,h=j===3?1.357:1.781
      light(f,j+'-'+k,x,y,1.357,h)
      frame(f,x,y,1.357,h)
    }
  }
  cornice(f,10.65)

  // Insall 49–51 St Giles (2024), pl. 2.22: Henry Minn, July 1911.
  // The outer balconies project independently at the level of the porch.
  // The string passes straight through the springing of all four arches.
  f=next('45-46',149.13,-267.27,11.22,10.65,3.16,material('render','#e5dfcf'),'NHLE 1047146; Minn 1911 pl. 2.22')
  const span=f.w/4
  // Set the second course between the three porch bases. The iron
  // areas beyond the two outside piers retain their own stone beds.
  pavedApron(f,-3.7535,0,7.507,.7355,9,1,.087)
  for(const k of sides){
    pavedApron(f,k<0?-3.2885:.2325,.7355,3.056,.3155,4,1,.087)
    const w=f.w/2-3.7535
    f.box(k*(3.7535+w/2),-.094,.5255,w,.36,1.051,stone)
    for(let j=0;j<4;j++)f.box(k*(3.7535+(j+.5)*w/4),.074,.5255,w/4-.006,.041,1.051,cap)
  }
  for(const k of sides){
    for(let j=0;j<25;j++){
      const w=j%2?.58:.94
      f.box(k*(f.w-w)/2,.219+j*.406,.014,w,.372,.129,render)
    }
    entrance(f,k*span/2,.279,oak,'square',1.271,2.43)
    for(const t of sides)light(f,'ground-'+k+'-'+t,k*1.5*span+t*.481,1.779,.834,2.207,'sash',2)
    balcony(f,k*1.5*span,3.881,2.144,.731)
    for(const t of sides)f.beam(k*1.5*span+t*.737,3.197,.061,k*1.5*span+t*.737,3.705,.631,.152,buff)
    rails(f,k*f.w*.369,.043,.914,f.w*.256,1.219)
    f.obstacle(k*f.w*.369,.451,f.w*.256,.94)
  }
  for(const k of [-1,0,1]){
    f.obstacle(k*3.521,.968,.465,.465)
    f.box(k*3.521,1.866,.968,.333,3.423,.333,stone)
    f.box(k*3.521,.219,.968,.465,.544,.465,cap)
    f.box(k*3.521,3.309,.968,.488,.191,.488,cap)
  }
  f.box(0,3.544,.609,7.624,.387,1.239,stone)
  balcony(f,0,3.881,7.756,1.342)
  for(let i=0;i<4;i++){
    const x=axis(f,i,4)
    light(f,'arched-'+i,x,5.486,1.621,2.994,'fan')
    arch(f,x,6.173,.895,.906,.089,.112,pale)
    light(f,'top-'+i,x,8.957,1.362,1.798)
    frame(f,x,8.957,1.362,1.798,true)
  }
  band(f,6.173)
  cornice(f,10.65,true)
  // No 47 gave way to Wellington Place c.1840 (Insall, pp.27–29).
  districtUnit(s,'north/eagle',eagleAndChild)
  yardLane(s)

  // Insall pls 2.21 and 2.23. The narrow blocked sashes flank the two
  // houses, not each window. Godfrey replaced Bellamy in 1898.
  start=[151.68,-254.42]
  for(const [no,x,z,k,shop] of [
    [50,152.69,-249.35,1,{name:'F. GODFREY',trade:'antiques',tint:oak,entry:-1}],
    [51,153.59,-244.27,-1,{name:'F. W. GIBBS',trade:'confectioner',tint:'#5f3931',entry:1}]
  ]){
    f=next(no,x,z,9.45,9.36,2.18,stone,'NHLE 1047106; Insall pls 2.21–23','end')
    casework(f,shop)
    for(const [j,y,h] of [[1,5.173,2.107],[2,7.947,1.742]]){
      light(f,'blind-'+j,k*1.838,y,.739,h,'blind')
      if(no===50)light(f,'sash-'+j,-.369,y,1.395,h,'sash',2)
      else if(j===2)light(f,'pair',.364,y,1.576,h,'sash',2)
      else for(const t of [-1,0,1])light(f,'tripartite-'+t,.364+t*.869,y,t?.486:1.121,h,'sash',t?1:3)
    }
    for(const t of sides)f.beam(t*f.w/2,9.41,.039,0,11.61,.039,.14,pale)
    cornice(f,9.36)
    band(f,6.68)
  }
  // All three paired heads are legible in Minn, c.1910. Use the exposed
  // dark flank shown there in preference to the later rendered finish.
  f=next(52,154.33,-240.49,9.23,12.48,1.97,brick,'NHLE 1047107; Insall pl. 2.21','end')
  casework(f,{name:'F. MATTHEWS',tint:green,trade:'cigars',entry:-1,return:'square'})
  for(const k of sides){
    f.beam(k*1.98,12.48,.118,0,14.54,.118,.194,white)
    f.box(k*1.81,6.31,.028,.197,12.52,.24,buff)
  }
  for(const y of [5.012,8.042,11.097]){
    for(const k of sides){
      light(f,'round-'+y+'-'+k,k*.53,y,.74,1.892,'fan',2)
      arch(f,k*.53,y+.576,.422,.418,.077,.097,buff)
      f.box(k*1.564,y+.317,.075,.726,.117,.188,stone)
    }
    band(f,y-1.109)
    arch(f,0,y+.317,1.213,1.142,.088,.149,buff)
    arch(f,0,y+.317,1.389,1.318,.039,.065,ash)
  }

  // The two bays straddle Lisemore's door. The one to the north has
  // smaller panes, like its dormer. Leave the full opening to Drewett's.
  start=[154.62,-239.06]
  f=next('53-54',156,-231.42,10.55,6.96,3.59,render,'NHLE 1369439; Insall pls 2.21, 2.23','stone')
  casework(f,{name:'J. LISEMORE',tint:oak,trade:'china',entry:0,return:'bow'})
  f.box(4.59,4.92,-4.53,1.51,4.07,9.06,render)
  f.box(4.59,7,-4.53,1.66,.15,9.24,slate)
  f.box(4.59,3.093,.027,1.506,.451,.198,stone)
  f.box(4.59,3.342,.052,1.537,.101,.263,cap)
  arch(f,4.59,2.647,.731,.291,.083,.121,buff)
  for(const k of sides){
    const x=k*2.032
    f.bay({id:'bay-'+k,x,width:2.921,frontWidth:2.094,projection:.694,base:3.714,top:6.598,
      lights:2,columns:k>0?2:1,returnColumns:2,rows:4,surround:white,tiers:[{y:5.152,height:2.132}]})
    dormer(f,x,6.96,3.479,render,.047)
  }

  f=next(55,156.79,-226.31,10.03,10.36,2.93,render,'NHLE 1047108','mansard')
  // Minn POX0108709. Two low groups of climbing foliage on No 55
  // leave the door order and the shop immediately adjoining it clear.
  entrance(f,0,.219,green,'square',1.069)
  for(const k of sides){
    ivy(f,[[k*2.31,1.367,.031,.292,1.426],[k*2.023,2.687,.048,.574,.773],[k*1.874,.443,.076,.732,.426]])
    for(let j=-1;j<=1;j++)spray(f,k*1.691+.192*j,.832,.142,j+3,k===1?'#bb7865':'#d1a16f')
  }
  order(f,0,3.011,2.023)
  for(const k of sides){
    light(f,'ground-'+k,k*1.711,1.838,1.07,1.944)
    dormer(f,k*1.272,10.36,1.454)
  }
  for(const [j,y,h] of [[1,5.352,1.966],[2,8.549,1.578]])
    for(let i=0;i<5;i++)light(f,j+'-'+i,axis(f,i,5),y,.738,h,i===2?'blind':'sash',2)
  band(f,3.612)
  cornice(f,10.36)
  parapet(f,10.36)

  f=next(56,159.65,-219.86,13.45,10.48,2.91,stone,'NHLE 1369440','mansard')
  casework(f,{name:'MRS A. COOK   •   TEA & GROCERY',tint:green,entry:-1,trade:'tea'})
  for(const k of sides){
    const x=k*f.w/4
    light(f,'upper-'+k,x,5.381,1.479,2.167)
    light(f,'top-'+k,x,8.639,1.392,1.661)
    dormer(f,x,10.48,1.564)
  }
  cornice(f,10.48)
  parapet(f,10.48)
  flank(f,13.45,-1,4,10.48)
}
