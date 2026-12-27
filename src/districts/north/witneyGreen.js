import {parishChurch} from './witneyMary.js'
import {witneyGreenSouth} from './witneyGreenSouth.js'
import {column,arcade} from '../../architecture/arcade.js'
import {clock} from '../../architecture/clock.js'
import {witneyGreenEast,southIsland} from './witneyGreenEast.js'
import {churchGreenWest} from './witneyGreenWest.js'
import {hip,hippedRange} from '../../architecture/hipped.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {ironwork} from '../../architecture/railings.js'
import {finial,vane} from '../../architecture/roofs/crowns.js'
import {caseMould,ledge,eavesLine} from './witneyDressings.js'
import * as T from 'three'
import {nearby,mouldings} from '../../architecture/nearby.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {site} from '../../core/site.js'
import {standard} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {face,pitch,pi,sides,trim,lead,iron,oak,stack} from '../../architecture/range.js'
import {witneyPalace} from './witneyPalace.js'
import {churchyard} from './witneyChurchyard.js'
import {witneyLeys} from './witneyLeys.js'

// Witney, c. March 1905. OS 25-inch SP3509N/S; EA 1 m DSM/DTM, SP35NE.
// Follow the OS for siting (the modern roofs are generally 2–3 m
// farther east), contemporary roof heights for surviving fabric.
const stone='#baab90',dressed='#d5c2a1',shade='#a59378',lime='#e6dfce'
const tile='#766958',slate='#56575a',brick='#925943',green='#435449'

function panels(f,points,colour){
  // Keep the Butter Cross roof and lead cap to one draw each, even in
  // long views from the mills. Each triangle retains its own normal.
  const {vertices,pose}=nearby(f,'roof panels/'+colour,batch=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.vertices,3))
    g.computeVertexNormals()
    return new T.Mesh(g,new T.MeshLambertMaterial({color:colour,side:T.DoubleSide}))
  })
  const point=new T.Vector3()
  for(const p of points)point.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
}

// Taunt POX0116195 (1900). Scallops cut back from the lower edge of
// each board. The little piercings and the rolled ends read in shadow
// against the two banks of diagonal boarding. Piercing shapes estimated.
function bargeboard(g,k){
  const trace=stoneTrace(mouldings(g)),faceColour=new T.Color('#795237'),edge=new T.Color(oak)
  const length=Math.hypot(2.74,4.01),c=2.74/length,s=4.01/length
  const point=(u,v)=>[k*(c*u-s*v),8.17-s*u-c*v]
  const outline=[point(.021,-.055),point(length,-.055),point(length,.12)]
  const holes=[]
  for(let i=7;i>=0;i--){
    const u=.52+i*.55
    for(const [a,b] of [[.275,.123],[.184,.141],[.126,.238],[.081,.299],[0,.327],
      [-.081,.299],[-.126,.238],[-.184,.141]])outline.push(point(u+a,b))
    holes.push(Array.from({length:12},(_,j)=>{
      const t=j*pi/6,r=.075-.012*Math.cos(4*t)
      return point(u+r*Math.cos(t),.192+r*Math.sin(t))
    }))
  }
  outline.push(point(.245,.123),point(.16,.12))
  trace.plane(faceColour,.206,outline,holes)
  trace.plane(edge,.113,outline,holes)
  for(const a of [outline,...holes])trace.bevel(edge,a,.113,a,.206)
  g.beam(k*2.77,4.12,.15,0,8.18,.15,.094,oak)
  for(const [r,z,tint] of [[.212,.18,'#775338'],[.16,.213,oak],[.096,.233,'#906946']])
    g.cyl(k*2.53,4.22,z,r,r,.046,tint,16,0,pi/2)
}

// Butter Cross. NHLE 1213348; V&A O596520 (Atkins), Britain Express
// Witney 7520/7523, Geograph 1834584. Thirteen piers including the
// shaft on the stepped base. The open market floor remains traversable.
function butterCross(){
  const f=site(0,0,-15396.86,-3067.63,-.105)
  const model=building(face(f,0,4.155),{id:'witney/butter-cross',period:1905,width:7.73,depth:8.31,eaves:2.97,
    wall:material('wood',oak),source:'OS SP3509, NHLE 1213348, Taunt POX0116195 and POX0116190 (1900), POX0170262',
    inferred:'Bargeboard piercings, dial marks, vane and timber colour estimated.'})
  f.footprint(0,0,7.73,8.31)
  for(const x of [-3.46,-1.15,1.15,3.46])for(const z of [-3.75,-1.25,1.25,3.75]){
    if(Math.abs(x)<3&&Math.abs(z)<3)continue
    column(f,{x,z,top:2.94,radius:.241,shaft:stone,cap:dressed})
  }
  for(let i=0;i<3;i++)f.box(0,.22*i-.08,0,2.42-.46*i,.61,2.42-.46*i,stone)
  f.obstacle(0,0,2.42,2.42)
  f.cyl(0,2.14,0,.341,.38,2.94,dressed,12)
  for(const k of sides){
    f.box(k*1.15,2.97,0,.232,.33,7.96,oak)
    f.box(0,2.99,k*1.25,7.52,.33,.237,oak)
  }
  for(let i=0;i<4;i++){
    const side=face(f,0,0,i*pi/2)
    const w=i%2?4.39:4.08,d=i%2?4.08:4.39
    side.box(0,2.99,d-.58,w*1.88,.32,.23,oak)
    const a=[-w,2.97,d],b=[w,2.97,d],A=[-2.66,4.19,2.66],B=[2.66,4.19,2.66]
    panels(side,[a,b,B,a,B,A],tile)
    side.beam(...a,...A,.148,tile)
    const g=model.elevation(['south','east','north','west'][i],face(side,0,2.66),{width:5.32,base:4.14,top:8.07})
    // Paired fields of diagonal boarding behind the carved bargeboards.
    // Both are visible in Taunt, before the later plain infill.
    g.gable(0,4.14,-.095,.19,3.93,5.32,material('wood','#82634a'),pi/2)
    g.part('boarding',{kind:'gable',x:0,y:6.105,width:5.32,height:3.93})
    g.box(0,5.97,0,.183,3.76,.16,oak)
    g.box(0,5.83,0,3.09,.15,.17,oak)
    for(const k of sides){
      for(let j=0;j<9;j++){
        const x=.15+.26*j,h=Math.min(1.64,(2.62-x)/1.09)
        g.beam(k*x,4.19,.031,k*(x+.41*h),4.19+h,.031,.038,{ornament:oak})
      }
      for(let j=0;j<4;j++){
        const x=.16+.31*j,h=(1.46-x)/1.09
        g.beam(k*x,5.88,.031,k*(x+.41*h),5.88+h,.031,.038,{ornament:oak})
      }
      bargeboard(g,k)
    }
    finial(face(g,0,.104),{y:8.048,height:.61,radius:.09,colour:new T.Color(oak)})
    for(let j=-12;j<=12;j++)side.box(j*.27,2.81,d-.52,.121,.19,.14,oak)
    const ridge=[0,8.07,2.82],centre=[0,8.07,0]
    for(const k of sides){
      const corner=[k*2.81,4.16,2.81]
      panels(side,[corner,ridge,centre],tile)
      side.beam(...corner,...ridge,.151,shade)
    }
    side.beam(...centre,...ridge,.149,tile)
    const dial=face(side,0,.78)
    if(i%2)clock(dial,8.77,.047,.594,{rim:shade,face:lime,marks:iron})
    else{
      dial.cyl(0,8.77,.057,.69,.69,.123,shade,24,0,pi/2)
      dial.cyl(0,8.77,.122,.617,.617,.032,i===0?dressed:oak,24,0,pi/2)
      if(i===0){
        for(let j=-5;j<=5;j++){
          const a=j*pi/12
          dial.beam(.44*Math.sin(a),8.77-.44*Math.cos(a),.15,.6*Math.sin(a),8.77-.6*Math.cos(a),.15,.021,{ornament:iron})
        }
        dial.beam(0,8.93,.14,0,8.63,.5,.052,{ornament:iron})
      }else dial.sign('1683',0,8.77,.155,.57,.213,oak,trim)
    }
  }
  f.box(0,8.42,0,1.56,2.39,1.56,lime)
  f.box(0,9.59,0,1.88,.17,1.88,lead)
  // Square bell-shaped lead cap. The upper courses narrow to the vane.
  for(const k of [0,1,2,3]){
    const cap=face(f,0,0,k*pi/2)
    const rings=[[1,9.64],[.84,9.7],[.66,9.97],[.37,10.23],[.09,10.38]]
    for(let j=1;j<rings.length;j++){
      const [a,y]=rings[j-1],[b,v]=rings[j]
      panels(cap,[[-a,y,a],[a,y,a],[b,v,b],[-a,y,a],[b,v,b],[-b,v,b]],lead)
    }
  }
  vane(f,{y:10.33,size:.85})
}

// NHLE 1213347, Town Hall. BLB photographs 102407 and 102408:
// southern pediment and tripartite sash, Tuscan arcade. Use the open
// arcades in POX0116192. The infill and present stair date to 1930.
function townHall(){
  const f=site(0,0,-15398.64,-3085.59,-.049)
  const width=7.52,depth=12.56,base=4.72,eaves=8.32,rise=2.59
  const ashlar=material('ashlar',stone),dress=material('ashlar',dressed)
  const hall=building(f,{id:'witney/town-hall',period:1905,width,depth,eaves,wall:ashlar,
    source:'OS SP3509S, NHLE 1213347, Taunt POX0116190/92 (1900), POX0170261/62, Witney TC Town Hall Info Flyer p.2',
    inferred:'Town House display projection, rail spacing, early east stair enclosure and entrance joinery.'})
  // The meeting room spans the market. Only the supports and enclosed
  // stair on the east reach the ground. Leave both cross aisles clear.
  f.footprint(0,-depth/2,width,depth)
  f.box(0,(base+eaves)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,ashlar)
  f.box(0,4.55,-depth/2,7.89,.34,12.87,dress)
  f.box(0,8.21,-depth/2,7.87,.215,12.95,trim)
  pitch(face(f,0,-depth/2,pi/2),0,eaves,0,depth,width,rise,tile,dress,[])
  function light(p,id,x,y,w,h,lights=3,rows=2){
    p.opening({id,kind:'sash',x,y,width:w,height:h,lights,rows,trim:material('paint',lime)})
    for(const k of sides)p.box(x+k*(w/2+.066),y,.041,.132,h,.134,dress)
    p.box(x,y+h/2+.071,.053,w+.28,.15,.17,dress)
    p.box(x,y-h/2-.061,.067,w+.31,.124,.22,trim)
  }
  for(const k of sides){
    const end=face(f,0,k<0?-depth:0,k<0?pi:0)
    gableFace(end,{width,base,eaves,rise,wall:ashlar})
    const p=hall.elevation(k<0?'north':'south',end,{base,top:eaves+rise})
    if(k>0){
      light(p,'centre',0,6.42,1.23,2.42,3,4)
      for(const j of sides)light(p,'side-'+j,j*1.12,6.42,.43,2.42,1,4)
      p.cyl(0,8.83,.25,.04,.054,5.56,lime,8)
      for(const y of [7.72,8.38])p.box(0,y,.127,.137,.124,.32,iron)
    }
    for(const j of sides){
      p.beam(j*3.94,8.31,.096,0,11.03,.096,.232,trim)
      p.box(j*3.43,6.46,.054,.59,3.48,.174,dress)
    }
    const side=hall.elevation(k<0?'west':'east',face(f,k*width/2,-depth/2,k*pi/2),
      {width:depth,base,skin:true})
    for(const x of k<0?[-3.95,0,3.95]:[-3.95])light(side,'sash-'+x,x,6.43,1.23,2.25)
  }
  const spring=2.72
  function loggia(id,s,count,span,rise){
    const p=hall.elevation(id,s,{width:count*span,base:0,top:4.4})
    arcade(p,{id:'arch',count,span,spring,rise,top:4.4,depth:.58,wall:ashlar,trim:dressed})
  }
  loggia('south-loggia',face(f,0,0),2,3.36,1.52)
  loggia('west-loggia',face(f,-3.76,-6.27,-pi/2),3,3.96,1.57)
  loggia('east-loggia',face(f,3.76,-4.29,pi/2),2,3.96,1.57)
  for(const k of sides){
    const x=k*3.36
    for(const z of [-.33,-12.21]){
      f.box(x,1.89,z,.873,5.11,.87,ashlar)
      for(let j=0;j<12;j++)f.box(x,j*.368+.184,z,.975,.341,.964,dress)
      f.box(x,4.39,z,1.07,.16,1.13,trim)
      f.obstacle(x,z,.975,.964)
    }
    for(const z of [-4.29,-8.25])column(f,{x:k*3.46,z,top:spring,radius:.214,shaft:stone,cap:dressed})
  }
  column(f,{x:0,z:-.29,top:spring,radius:.214,shaft:stone,cap:dressed})

  // A grille across the last west arch, daylight through to the
  // east and a shop window looking south beneath the chamber. The
  // Town House bay survived until 1925 (Witney TC, Town Hall, p.2).
  ironwork(face(f,-3.48,-11.82,-pi/2),{width:3.47,height:1.92,spacing:.112,rails:[.18,1.53,1.73]})
  const lobby=hall.elevation('under-hall',face(f,0,-12.08),{width:6.09,base:-.87,top:4.4,skin:true})
  f.box(0,1.76,-12.406,6.09,5.28,.39,ashlar)
  f.obstacle(0,-12.36,6.09,.56)
  lobby.door({id:'entry',x:2.09,width:1.12,height:2.34,fanlight:'square',fanHeight:.51,paint:oak})
  lobby.bay({id:'display',x:-.82,width:3.63,frontWidth:2.78,projection:1.19,base:-.31,
    top:3.03,y:1.73,height:2.17,lights:3,columns:2,rows:4,returnColumns:2,
    trim:green,surround:green,courses:[.37,3.03]})
  lobby.obstacle(-.82,.59,3.63,1.19)
  ledge(lobby,3.065,3.01,-.82,1.165,false,green)
  const east=face(f,5.87,-10.47,pi/2)
  east.box(0,2.64,-1.16,4.32,8.17,2,ashlar)
  east.block(0,-1.08,4.32,2.16)
  east.box(0,7.14,-1.09,4.52,.218,2.58,slate,0,0,.32)
  const entry=hall.elevation('east-entry',east,{width:4.32,base:-1.44,top:6.73,skin:true})
  light(entry,'stair',0,5.51,1.21,1.82)
  entry.door({id:'double-door',width:1.62,height:2.53,paired:true,paint:oak})
  caseMould(entry,0,.12,1.62,2.68)
  ledge(entry,2.75,2.13)
  f.box(3,9.21,-8.42,.83,3.21,.74,ashlar)
  f.box(3,10.92,-8.42,.97,.22,.93,trim)
}

// The island is seen end-on from the Marlborough. Four small upper
// sashes and two dormers in POX0137301, a long low blind hard against
// the loggia in POX0170261. Keep the two shops on different bearings.
function islandShops(){
  const cloth=material('render','#cec1aa'),buff=material('rubble',stone)
  const sash=(p,id,x,y,w,h,n=3)=>p.opening({id,x,y,width:w,height:h,kind:'sash',
    lights:n,rows:4,trim:material('paint',lime)})
  const {model,front,left:north,rear}=hippedRange({id:'witney/market-square-north-shop',period:1905,
    from:[-15405.41,-3122.56],to:[-15404.73,-3111.76],depth:11.97,eaves:6.71,wall:cloth,
    roof:{rise:4.14,cover:tile},source:'OS SP3509, Taunt POX0137301 (1900), POX0170261',
    inferred:'East return, west door, paint and shop joinery. Fascia too small to read.'})
  north.shop({id:'shop',width:10.66,tint:'#40362e',entry:0,lights:3})
  for(const x of [-4.35,-1.45,1.45,4.35])sash(north,'upper-'+x,x,5.02,1.09,1.57)
  eavesLine(north,6.71,sides)
  for(const x of [-2.24,2.24]){
    const dormer=face(north,x,-.84)
    const p=projection(model,'dormer-'+x,dormer,{base:7.04,top:8.38,width:1.61,depth:2.05,wall:buff})
    p.opening({id:'casement',x:0,y:7.767,width:1.32,height:1.06,kind:'casement',lights:3,rows:3})
    hip(face(dormer,0,-1.025),1.61,2.05,8.38,.546,tile)
  }
  for(const x of [-3.54,0,3.54]){
    sash(front,'upper-'+x,x,4.96,1.12,1.63)
    if(x)sash(front,'lower-'+x,x,1.82,1.29,1.85)
    sash(rear,'upper-'+x,x,4.91,1.24,1.59)
  }
  front.door({id:'side',width:1.12,height:2.35,paint:green,fanlight:'square',fanHeight:.414})
  rear.shop({id:'return',width:7.62,x:1.03,tint:'#544637',entry:1})
  stack(rear,-4.16,8.31,-5.59,2,brick)

  // The shop bay at the southern end is set out inside the Town Hall
  // above. The front and rear shops stop short of the two arcade piers.
  const house=streetRange({id:'witney/market-square-town-house',period:1905,
    from:[-15404.73,-3111.76],to:[-15404.01,-3097.87],depth:11.97,eaves:5.98,
    wall:cloth,roof:{rise:3.66,cover:tile},gableEnds:[1],
    source:'OS SP3509, Witney TC Town Hall Info Flyer p.2, POX0170166 and POX0170261',
    inferred:'East side openings, upper sash spacing and roof junction.'})
  house.front.shop({id:'west',width:10.73,x:-.31,tint:'#403027',entry:-1,awning:'plain'})
  house.front.door({id:'side',x:5.96,width:1.04,height:2.18,paint:oak})
  for(const x of [-4.88,-1.73,1.44,4.72])sash(house.front,'upper-'+x,x,4.762,1.17,1.58,2)
  for(const x of [-2.31,1.32,4.93]){
    sash(house.rear,'upper-'+x,x,4.79,1.22,1.43)
    if(x<4)sash(house.rear,'lower-'+x,x,1.71,1.38,1.65)
  }
  house.rear.door({id:'east',x:4.93,width:1.19,height:2.18,paint:green})
  eavesLine(house.front,5.98,[1])
  stack(house.front,-6.12,9.65,-6.34,3,brick)
}

function islands(){
  townHall()
  butterCross()
  islandShops()
  southIsland()
  parcel([[-15408,-3124],[-15391,-3125],[-15388,-3083],[-15407,-3082]],gravel)
  parcel([[-15404,-3072],[-15389,-3074],[-15384,-3027],[-15400,-3025]],gravel)
}

export function witneyGreen(g){
  islands()
  parishChurch()
  witneyGreenSouth()
  churchGreenWest()
  witneyGreenEast()
  schoolApproach(g)
  churchyard(g)
  witneyPalace(g)
  tombs()
  witneyLeys(g)
}

// The avenue on SP3509S stops before the east court of the school.
// Tree species and heights estimated from the orchard symbols.
function schoolApproach(g){
  for(const k of sides)for(let i=0;i<13;i++)
    standard(g,-15553+i*10.36,-2816.48-i*.89+k*5.89,7.35+(i%3)*1.58,'orchard',{spread:.47})
  path([[-15567,-2814.5],[-15545,-2816],[-15424,-2825]],3.33)
}

function tombs(){
  // No post-war memorial. Chest tombs south and west of the south
  // transept (NHLE 1053056); individual positions and lettering unknown.
  const f=site(0,0,-15376.74,-2745.61,-.376)
  for(let i=0;i<13;i++){
    const x=-18+(i%5)*4.89+.6*Math.sin(i*5)
    const t=site(0,0,...f.point(x,23+Math.floor(i/5)*3.13+.44*Math.cos(i)),i%3?-.376:-.415)
    t.box(0,.254,0,1.87,1.14,.83,stone)
    if(i%3)for(const k of sides)for(const j of sides)t.box(k*.88,.52,j*.39,.22,.63,.16,dressed)
    for(const y of [.149,.871])t.box(0,y,0,2.19,.17,1.04,dressed)
    t.obstacle(0,0,2.07,.98)
  }
  // Leave the turn of the chancel path outside the first grave.
  for(let i=1;i<=37;i++){
    const t=site(0,0,...f.point(8.2+(i%4)*3.48+.49*Math.sin(i),10.5+Math.floor(i/4)*2.99+.41*Math.cos(i*7)),-.376)
    const h=.88+.21*Math.sin(3.8*i)
    t.box(0,h/2-.23,0,.159,h+.46,.64,stone)
    if(i%4)t.cyl(0,h,0,.32,.32,.16,stone,12,pi/2)
    else t.box(0,h,0,.22,.09,.72,dressed)
    t.obstacle(0,0,.21,.64)
  }
}
