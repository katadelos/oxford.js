import {column,arcade} from '../../architecture/arcade.js'
import {clock} from '../../architecture/clock.js'
import {witneyGreenEast,southIsland} from './witneyGreenEast.js'
import {churchGreenWest} from './witneyGreenWest.js'
import {hip} from '../../architecture/hipped.js'
import * as T from 'three'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings,nearby} from '../../architecture/nearby.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {site} from '../../core/site.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {run,face,shell,pitch,door,opening,arch,pi,sides,trim,lead,iron,pane,oak} from '../../architecture/range.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {witneyPalace} from './witneyPalace.js'
import {churchyard} from './witneyChurchyard.js'
import {witneyLeys} from './witneyLeys.js'

// Witney, c.1913. OS 25-inch SP3509N/S; EA 1 m DSM/DTM, SP35NE.
// Follow the OS for siting (the modern roofs are generally 2–3 m
// farther east), contemporary roof heights for surviving fabric.
const stone='#baab90',dressed='#d5c2a1',shade='#a59378',lime='#e6dfce'
const tile='#766958',slate='#56575a',brick='#925943',green='#435449',gilt='#caab65'

function sash(f,x,y,w,h,n=3,rows=4){
  framedSash(f.box,x,y,0,w,h,pane,lime,dressed,n,rows,1,f.cut?.(x,y,w,h)??.044)
  f.box(x,y+h/2+.12,.055,w+.46,.173,.206,dressed)
}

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

// Butter Cross. NHLE 1213348; V&A O596520 (Atkins), Britain Express
// Witney 7520/7523, Geograph 1834584. Thirteen piers including the
// shaft on the stepped base. The open market floor remains traversable.
function butterCross(){
  const f=site(0,0,-15396.86,-3067.63,-.105)
  const model=building(face(f,0,4.155),{id:'witney/butter-cross',period:1912,width:7.73,depth:8.31,eaves:2.97,
    wall:material('wood',oak),source:'OS SP3509, NHLE 1213348, Taunt POX0116195 and POX0116190 (1900), POX0170262',
    inferred:'Bargeboard carving, dial marks and vane simplified. Timber colour inferred.'})
  f.footprint(0,0,7.73,8.31)
  for(const x of [-3.46,-1.15,1.15,3.46])for(const z of [-3.75,-1.25,1.25,3.75]){
    if(Math.abs(x)<3&&Math.abs(z)<3)continue
    column(f,{x,z,top:2.94,radius:.241,shaft:stone,cap:dressed})
  }
  for(let i=0;i<3;i++)f.box(0,.22*i-.08,0,2.42-.46*i,.61,2.42-.46*i,stone)
  f.obstacle(0,0,2.42,2.42)
  f.cyl(0,2.14,0,.341,.38,2.94,dressed,12)
  for(const k of sides){
    f.box(k*1.15,2.97,0,.232,.33,8.18,oak)
    f.box(0,2.99,k*1.25,7.83,.33,.237,oak)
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
    g.box(0,5.97,0,.183,3.76,.16,oak)
    g.box(0,5.83,0,3.09,.15,.17,oak)
    for(const k of sides){
      for(let j=0;j<9;j++){
        const x=.15+.26*j,h=Math.min(1.74,(2.57-x)*1.19)
        g.beam(k*x,4.19,.031,k*(x+.41*h),4.19+h,.031,.038,{ornament:oak})
      }
      for(let j=0;j<4;j++){
        const x=.16+.31*j,h=(1.46-x)*1.23
        g.beam(k*x,5.88,.031,k*(x+.41*h),5.88+h,.031,.038,{ornament:oak})
      }
      g.beam(k*2.76,4.13,.119,0,8.17,.119,.173,oak)
      for(let j=0;j<10;j++){
        const x=.21+j*.25
        g.cyl(k*x,7.94-1.46*x,.115,.137,.137,.104,oak,10,0,pi/2)
      }
      g.cyl(k*2.63,4.27,.125,.234,.234,.148,oak,12,0,pi/2)
    }
    g.cyl(0,8.23,0,.021,.118,.91,{ornament:oak},8)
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
  f.cyl(0,10.78,0,.043,.056,1.37,iron,8)
  f.ball(0,10.51,0,.166,.17,.165,gilt)
  f.box(.19,11.21,0,.69,.156,.061,gilt)
}

// NHLE 1213347, Town Hall. BLB photographs 102407 and 102408:
// southern pediment and tripartite sash, Tuscan arcade, one blocked
// arch to the north and ashlar return over a keyed eastern doorway.
function townHall(){
  const f=site(0,0,-15398.64,-3085.59,-.049)
  const width=7.52,depth=12.56,base=4.72,eaves=8.32,rise=2.59
  const ashlar=material('ashlar',stone),dress=material('ashlar',dressed)
  const hall=building(f,{id:'witney/town-hall',period:1912,width,depth,eaves,wall:ashlar,
    source:'OS SP3509S, NHLE 1213347, POX0116190 (1900), POX0170261/62, Commons 137121591/92 (2023)',
    inferred:'Upper floor depth, rear enclosure joinery and lean-to roof pitch. Later lobby fittings omitted.'})
  // The meeting room spans the market. Only the supports and enclosed
  // northern bay reach the ground. Leave both cross aisles clear.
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

  // Blocked west arch and the recessed doors under the northern bay.
  f.box(0,1.81,-10.52,7.24,5.43,3.53,ashlar)
  f.obstacle(0,-10.44,7.24,3.85)
  const lobby=hall.elevation('under-hall',face(f,0,-8.6),{width:7.24,base:-.87,top:4.4,skin:true})
  lobby.door({id:'entry',x:1.42,width:1.69,height:2.41,paired:true,fanlight:'square',fanHeight:.51,paint:oak})
  const east=face(f,5.87,-10.47,pi/2)
  east.box(0,2.64,-1.16,4.32,8.17,2,ashlar)
  east.block(0,-1.08,4.32,2.16)
  east.box(0,7.14,-1.09,4.52,.218,2.58,slate,0,0,.32)
  const entry=hall.elevation('east-entry',east,{width:4.32,base:-1.44,top:6.73,skin:true})
  light(entry,'stair',0,5.51,1.21,1.82)
  entry.door({id:'double-door',width:1.62,height:2.53,paired:true,paint:oak})
  for(const k of sides)for(let j=0;j<7;j++)entry.box(k*.981,j*.39+.18,.081,j%2?.28:.37,.375,.25,dress)
  entry.box(0,2.83,.132,2.36,.32,.47,dress)
  entry.box(0,2.81,.271,.36,.54,.244,trim)
  f.box(3,9.21,-8.42,.83,3.21,.74,ashlar)
  f.box(3,10.92,-8.42,.97,.22,.93,trim)
}

// NHLE 1053046 after Street's 1865–69 work; north transept and porch
// in British Listed Buildings 102823, Britain Express 7475 and Geograph
// 868862. Witney District Museum gives 156 ft to the spire tip. Tracery,
// carving and lucarnes summarised, lead pitches from the DSM sections.
function buttress(f,x,h){
  f.box(x,h/2-.72,.426,.79,h+1.44,.88,stone)
  for(const height of [.76,h*.59,h])f.box(x,height,.467,.92,.234,1.02,dressed,0,0,.34)
  f.obstacle(x,.42,.79,.88)
}

function crossing(f){
  f.box(0,11.18,0,8.51,24.96,8.51,stone)
  f.block(0,0,8.51,8.51)
  for(const y of [14.18,22.91,23.53]){
    f.box(0,y,0,8.93,.23,8.93,dressed)
    f.box(0,y-.19,0,8.74,.14,8.74,shade)
  }
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,4.255)
    // POX0170213 and POX0064631 (c.1947). Tall single arches with
    // boarded stages below the heads. Blind middle bay towards the Leys
    // in POX0440514. East and west shutter divisions are inferred.
    for(const x of [-2.24,0,2.24]){
      lancet(side,x,14.68,1.43,7.64,1,1.36,true)
      if(i===0&&x===0){
        side.box(x,17.84,.231,1.41,6.32,.092,stone)
        side.gable(x,20.98,.231,.093,1.34,1.41,stone,pi/2)
      }else{
        side.box(x,16.39,.231,1.43,3.42,.092,shade)
        for(const y of [16.27,18.09,20.18])side.box(x,y,.284,1.54,.145,.15,dressed)
      }
    }
    for(const k of sides)side.box(k*3.72,19.53,.142,.54,6.65,.397,dressed)
    for(let j=-6;j<=6;j++)side.box(j*.63,23.21,.17,.24,.26,.54,dressed)
    // Gabled spire lights set across the facets, with recessed louvres.
    const lucarne=face(side,0,-.115)
    lucarne.box(0,26.61,-1.03,2.56,6.04,2.06,stone)
    pitch(face(lucarne,0,-1.12,pi/2),0,29.56,0,2.24,2.64,3.51,shade,stone)
    lancet(lucarne,0,24.11,1.69,5.42,2,1.66,true)
    lucarne.ball(0,32.96,.12,.25,.411,.31,trim)
  }
  for(const x of sides)for(const z of sides){
    const u=3.57*x,v=3.57*z
    f.box(u,24.76,v,1.24,2.58,1.24,stone)
    f.box(u,26.08,v,1.49,.29,1.49,dressed)
    f.cyl(u,28.68,v,.074,.931,5.02,stone,4,0,0,pi/4)
    f.ball(u,31.31,v,.21,.31,.21,trim)
  }
  f.cyl(0,35.02,0,.071,4.47,22.81,stone,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const t=(i+.5)*pi/4
    f.beam(4.49*Math.sin(t),23.61,4.49*Math.cos(t),0,46.47,0,.119,dressed)
  }
  // Scalloped change of stage on the spire (Taunt POX0116186,
  // 1900 and POX0440509). Heights estimated against the pinnacles.
  for(let i=0;i<8;i++){
    const facet=face(f,0,0,i*pi/4)
    for(const k of sides)facet.beam(0,35.78,1.995,k*.876,35.02,2.129,.119,shade)
  }
  f.ball(0,46.42,0,.19,.25,.19,gilt)
  f.box(0,46.96,0,.073,1.15,.073,iron)
  f.box(0,47.19,0,.624,.068,.067,iron)
}

// Picture Oxon POX0440534 (undated) shows the boarded gates and open
// lattice. POX0064629 (c.1947) shows the same orders with gates open.
// Gate survival in 1913 and depth of the inner threshold are uncertain.
function northPortal(entry){
  entry.part('gates',{kind:'entrance',x:0,y:1.775,width:2.48,height:3.55,spring:2.31})
  const path=archPath(0,2.31,1.24,1.24,false,16).reverse()
  const quad=mouldings(entry),stonework=new T.Color(dressed)
  const profile=[[0,-.59],[0,-.43]]
  for(let j=0;j<4;j++){
    const r=-j*.21,z=-.43+j*.15
    profile.push([r-.04,z+.034],[r-.17,z+.034],[r-.21,z],[r-.21,z+.15])
    for(const k of sides){
      const x=k*(1.345+j*.21)
      entry.box(x,.62,(z-.62)/2,.21,3.36,z+.62,stone)
      entry.cyl(x,1.13,z+.039,.094,.105,2.06,dressed,10)
      entry.cyl(x,2.2,z+.039,.146,.094,.16,trim,8)
      entry.box(x,2.298,z+.039,.26,.09,.29,trim)
      entry.box(x,.076,z+.039,.23,.19,.25,shade)
    }
  }
  profile.push([-.91,.17],[-.91,-.02])
  section(path,profile,(a,b,c,d)=>quad(stonework,a,b,c,d))
  const edge=archPath(0,2.31,2.08,2.08,false,16),fill=new T.Color(stone)
  for(let i=1;i<edge.length;i++){
    const [x,y]=edge[i-1],[u,v]=edge[i]
    quad(fill,[x,y,0],[u,v,0],[u,4.4,0],[x,4.4,0])
  }
  // A dark inner leaf behind the lattice and the deep round soffit.
  entry.cyl(0,2.31,-.62,1.25,1.25,.085,'#30271f',32,0,pi/2)
  entry.box(0,1.03,-.62,2.51,2.61,.1,'#30271f')
  // Short lattice rails fall below the compact scene's individual
  // fitting threshold. Keep them together with the gate at street level.
  const lattice={ornament:'#c9ab7e'},strap={ornament:iron},boards='#896848'
  for(const k of sides){
    const x=k*.62
    entry.box(x,.88,-.482,1.225,1.99,.096,boards)
    for(let j=-2;j<=2;j++)entry.box(x+j*.203,.93,-.43,.023,1.83,.015,strap)
    for(const y of [.31,1.88,2.54])entry.box(x,y,-.413,1.22,.072,.061,y<1?strap:boards)
    for(const u of [-.57,.57])entry.box(x+u,1.24,-.399,.081,2.59,.084,boards)
    for(const sign of sides)for(let j=-3;j<=3;j++){
      const t=j*.246,a=Math.max(-.295,-.54-t),b=Math.min(.295,.54-t)
      entry.beam(x+t+a,2.21+sign*a,-.435,x+t+b,2.21+sign*b,-.435,.053,lattice)
    }
    entry.ball(k*.168,1.65,-.373,.051,.09,.056,strap)
  }
  entry.box(0,-.045,-.13,2.55,.133,.99,dressed)
  entry.obstacle(0,-.48,2.48,.12)
}

function parishChurch(){
  const p=site(0,0,-15376.74,-2745.61,-.376)
  crossing(p)
  const masonry=material('ashlar',stone)
  // POX0170213, looking across the gate. Seven lights under net tracery.
  // Positions of the upper foils are estimated through the branches.
  const northHead={
    lightRise:.123,
    paths:sides.flatMap(k=>[
      [[k/7,0],[k*.16,.19],[k*.25,.29],[k*.39,.37]],
      [[k*3/7,0],[k*.4,.19],[k*.29,.32],[k*.13,.42],[0,.52]],
      [[k*5/7,0],[k*.68,.17],[k*.54,.32],[k*.39,.37],[k*.24,.52],[k*.17,.68]],
      [[k*3/7,0],[k*.48,.2],[k*.61,.29],[k*.77,.34],[k*.92,.39]],
      [[k*5/7,0],[k*.76,.17],[k*.88,.25],[k*.96,.27]],
      [[k/7,0],[k*.1,.22],[0,.31]]
    ]),
    roundels:[[0,.72,.222,.202,5],...sides.map(k=>[k*.506,.494,.18,.155,4])]
  }
  function body(x,z,w,d,h,r,c=lead){
    p.box(x,h/2-.86,z,w,h+1.72,d,stone)
    pitch(p,x,h,z,w,d,r,c,stone)
    p.block(x,z,w,d)
    p.box(x,.67,z,w+.29,.195,d+.29,dressed)
  }
  body(-13.68,0,18.85,8.51,12.78,1.54)
  body(10.73,0,12.95,8.49,8.97,3.75,tile)
  const east=face(p,17.205,0,pi/2)
  for(const x of [-2.02,0,2.02])lancet(east,x,2.14,1.31,x?5.71:7.48,1,1.59)
  for(const k of sides){
    buttress(east,k*3.78,8.33)
    const choir=face(p,10.73,k*4.245,k<0?pi:0)
    for(const x of [-4.33,-1.8,.73])lancet(choir,x,2.17,.92,5.17,1,1.16)
    lancet(choir,4.06,1.76,2.26,5.26,3,1.52)
    const front=face(p,0,k*20.125,k<0?pi:0)
    const arm=face(p,0,k*12.19,pi/2)
    const transept=building(front,{id:'witney/st-mary/'+(k<0?'north':'south')+'-transept',
      source:k<0?'POX0170213, POX0116186 (1900)':'POX0440512, POX0440514',
      inferred:'Upper tracery and subsidiary light divisions estimated from oblique views.',
      period:1913,width:8.51,depth:15.87,eaves:10.51,base:-1.635,wall:masonry})
    arm.box(facingDepth*k/2,4.44,0,15.87-facingDepth,12.15,8.51-2*facingDepth,masonry)
    arm.block(0,0,15.87,8.51)
    pitch(arm,0,10.51,0,15.87,8.51,1.61,lead,stone,[])
    const end=transept.elevation('end',front,{skin:true})
    end.opening({id:'great-window',kind:'tracery',x:0,y:6.185,width:k<0?5.82:5.16,
      height:7.71,lights:k<0?7:5,rise:2.93,pattern:k<0?northHead:'panel',
      rows:14,bars:k<0?0:1,trim:material('ashlar',dressed)})
    front.box(0,2.03,.16,8.65,.22,.46,dressed)
    for(const j of sides){
      buttress(front,j*3.83,k<0?9.36:2.73)
      for(const h of [10.62,11.14])front.beam(j*4.37,h,.07,0,h+1.65,.07,.24,trim)
      if(k<0){
        front.box(j*3.83,6.24,.916,.673,1.49,.128,shade)
        front.gable(j*3.83,7.02,.87,.69,.94,.931,trim,pi/2)
      }
    }
    front.gable(0,11.03,-.08,.36,1.65,8.51,stone,pi/2)
    front.box(0,10.77,-.08,8.51,.52,.36,stone)
    // POX0440514 looks NW past the south transept's eastern doorway.
    const outer=transept.elevation('east',face(p,4.255,k*12.19,pi/2),{width:15.87,skin:true})
    const inner=transept.elevation('west',face(p,-4.255,k*12.19,-pi/2),{width:15.87,skin:true})
    for(const x of [-5.61,-1.07,3.72]){
      if(k>0&&x< -5){
        outer.opening({id:'door',kind:'pointed',x,y:2.29,width:2.48,height:4.96,
          rise:1.56,lights:1,bars:0,rows:1,glass:material('wood',oak)})
        outer.box(x,1.53,-.022,.052,3.49,.053,iron)
      }else outer.opening({id:'bay-'+x,kind:'tracery',x,y:4.275,width:2.48,height:5.27,
        lights:3,rise:1.96,rows:10,bars:0,pattern:'panel'})
    }
    if(k<0)inner.opening({id:'west-light',kind:'tracery',x:-5.51,y:4.275,width:2.61,
      height:5.27,lights:3,rise:1.96,rows:10,bars:0,pattern:'panel'})
    for(const x of [-3.14,1.46,6.34])buttress(outer,x,7.64)
    for(const side of [inner,outer]){
      side.box(0,10.78,0,15.98,.63,.35,stone)
      for(const y of [9.42,11.12])side.box(0,y,.08,16.12,.18,.44,dressed)
    }
    const clerestory=face(p,-13.68,k*4.255,k<0?pi:0)
    for(let i=-2;i<=2;i++)lancet(clerestory,i*3.66,9.11,2.01,3.09,3,.93)
    clerestory.box(0,12.99,0,18.92,.632,.42,dressed)
    for(let i=-14;i<=14;i++)clerestory.box(i*.652,12.57,.178,.27,.28,.419,trim)
    const aisleD=k<0?6.28:5.23
    body(-13.68,k*(4.255+aisleD/2),18.85,aisleD,7.15,1.05)
    const aisle=face(p,-13.68,k*(4.255+aisleD),k<0?pi:0)
    for(let j=-2;j<=2;j++){
      const x=j*3.66
      if(k>0?j<2:j===2||j===0)lancet(aisle,x,1.61,2.13,4.57,3,1.57)
      if(k>0?j<2:j!==1&&j!==2)buttress(aisle,x-1.75,6.38)
    }
    aisle.box(0,7.52,.02,18.91,.78,.43,stone)
    aisle.box(0,7.99,.02,19.06,.204,.665,trim)
  }
  // POX0440512 and POX0440509 from the Leys. Three-light chapel
  // below a single slope running down from the transept's west wall.
  const chapel=face(p,-6.78,20.52)
  chapel.box(0,3.08,-5.48,5.05,9.5,10.96,stone)
  chapel.block(0,-5.48,5.05,10.96)
  const chapelWest=face(chapel,-2.525,-5.48,-pi/2)
  for(const x of [-2.69,2.69])lancet(chapelWest,x,2.84,2.51,3.97,3,.86)
  buttress(chapelWest,0,6.67)
  chapel.box(0,8.61,-5.48,5.39,.19,11.2,lead,0,.299)
  for(const z of [0,-10.96]){
    panels(chapel,[[-2.525,7.83,z],[2.525,7.83,z],[2.525,9.39,z]],stone)
    chapel.beam(-2.66,7.96,z,2.66,9.6,z,.24,dressed)
  }
  lancet(chapel,0,2.84,2.51,3.97,3,.86)
  chapel.box(0,2.63,.072,5.11,.18,.33,dressed)
  buttress(chapel,-2.14,5.95)
  body(-6.38,-12.76,4.25,4.45,6.56,1.08)
  const porch=face(p,-17.33,-10.54,pi)
  porch.box(0,5.46,1.954,5.09,2.12,3.908,masonry)
  porch.box(0,1.62,1.725,5.09,5.49,3.45,stone)
  porch.footprint(0,2.03,5.09,4.09)
  porch.obstacle(0,1.725,5.09,3.45)
  for(const k of sides){
    porch.box(k*2.312,1.62,3.76,.466,5.49,.63,stone)
    porch.obstacle(k*1.892,3.76,1.306,.63)
  }
  const plane=face(porch,0,4.068)
  const model=building(plane,{id:'witney/st-mary/north-porch',period:1913,width:5.09,
    source:'OS SP3509, POX0440534, POX0064629',
    inferred:'Arch mouldings and gate proportions estimated. Date of gate removal unknown.',
    depth:4.068,eaves:6.52,wall:masonry})
  const entry=gableFace(model.elevation('north',plane,{top:8.34}),
    {width:5.09,base:4.4,eaves:6.52,rise:1.82,wall:masonry})
  northPortal(entry)
  pitch(face(porch,0,2.05,pi/2),0,6.52,0,4.49,5.39,1.82,tile,stone,[1])
  for(const k of [-1,0,1])entry.opening({id:'porch-light-'+k,kind:'pointed',
    x:k*1.21,y:k?5.61:6.065,width:k?.756:.741,height:k?1.44:1.69,
    lights:1,bars:0,rows:4,rise:k?.391:.48})
  const west=face(p,-23.105,0,-pi/2)
  lancet(west,0,3.58,5.77,7.94,5,2.95)
  for(const k of sides){
    buttress(west,k*3.77,10.07)
    // The west return is glimpsed in POX0076726 (1870–90).
    // Widths and divisions follow the adjacent aisle lights.
    lancet(west,k*(4.255+(k<0?3.14:2.615)),1.61,2.68,4.57,3,1.57)
  }
  door(west,0,1.66,2.66,oak)
}

function stack(f,x,z,y,n=2){
  f.box(x,y,z,.42*n+.18,2.37,.693,brick)
  for(const h of [.867,1.16])f.box(x,y+h,z,.42*n+.291,.118,.818,'#865440')
  for(let i=0;i<n;i++)f.cyl(x+(i-(n-1)/2)*.42,y+1.53,z,.106,.138,.682,'#ac6a4b',8)
}

function dormer(f,x,h){
  const d=face(f,x,-.47)
  d.box(0,h+.691,-.941,1.52,1.46,1.91,stone)
  pitch(face(d,0,-.92,pi/2),0,h+1.41,0,2.15,1.71,.63,slate,dressed)
  sash(d,0,h+.755,1.14,1.08,2,2)
}

function bay(f,x){
  const front=face(f,x,.84)
  front.box(0,.163,-.41,1.89,1.22,.879,stone)
  front.box(0,2.84,-.421,2.98,.189,1.182,lead)
  sash(front,0,1.77,1.52,1.96,3,4)
  for(const k of sides){
    const side=face(f,x+k*1.12,.432,k*.596)
    side.box(0,.19,0,.86,1.15,.23,stone)
    sash(side,0,1.77,.756,1.96,1,4)
  }
  f.obstacle(x,.475,2.68,.94)
}

function frontage(ends,d,h,r,n,entry,wall=stone,roof=tile,dormers=[],bays=[]){
  const f=run(...ends)
  const rear=shell(f,d,h,r,wall,roof)
  const w=f.w/n
  for(let j=0;j<n;j++){
    const x=w*(j-(n-1)/2)
    if(j===entry)door(f,x,1.12,2.32,green)
    else if(bays.includes(j))bay(f,x)
    else sash(f,x,1.64,Math.min(1.43,w*.55),1.61)
    sash(f,x,Math.min(h-.99,4.51),Math.min(1.32,w*.52),1.48,2,3)
    if(h>7.5)sash(f,x,h-1.23,1.13,1.26,2,3)
    if(dormers.includes(j))dormer(f,x,h+.14)
    if(j%2===0)sash(rear,x,4.13,1.16,1.23,2,3)
  }
  for(const k of sides){
    stack(f,k*(f.w/2-.68),-d/2,h+r-.31)
    f.box(k*(f.w/2-.27),h/2,.104,.097,h,.116,iron)
  }
  f.box(0,h-.18,.152,f.w,.138,.171,lead)
  f.entry=(entry-(n-1)/2)*w
  return f
}

function outbuilding(ends,d,h,r){
  const f=run(...ends)
  shell(f,d,h,r,stone,slate)
  const n=Math.max(1,Math.round(f.w/5.61))
  for(let j=0;j<n;j++){
    const x=f.w*((j+.5)/n-.5)
    if(j===0)door(f,x,1.56,2.21,oak)
    else opening(f,x,1.61,1.31,1.07,2,1,lime)
    if(h>4.39)opening(f,x,h-1.09,1.12,1.11,2,1,lime)
  }
}

function islands(){
  townHall()
  butterCross()
  frontage([-15404.7,-3111.63,-15404.08,-3098.61],12.01,5.66,2.92,3,0,lime,slate)
  frontage([-15405.41,-3122.56,-15404.73,-3111.76],11.97,6.71,3.03,3,1,stone,tile,[0,2])
  southIsland()
  parcel([[-15408,-3124],[-15391,-3125],[-15388,-3083],[-15407,-3082]],gravel)
  parcel([[-15404,-3072],[-15389,-3074],[-15384,-3027],[-15400,-3025]],gravel)
}

// West side, north to south. NHLE 1212225 (16; BLB 102474), 1053059
// (22, the former rectory), 1212251 (26), 1367919 (28–38). The other
// plot divisions follow the plate. Unidentified fronts, attic lights
// and service wings are provisional. The inn signs are not known.
function westFront(){
  churchGreenWest()
  for(let i=0;i<6;i++){
    const z=-2866.77+4.08*i
    const f=run(-15421.95,z+4.08,-15421.95,z)
    shell(f,6.29,4.97,2.25,stone,tile)
    door(f,i%2?.987:-.987,.879,2.04,green)
    opening(f,i%2?-.82:.82,1.46,1.23,1.22,2,1,lime)
    opening(f,0,3.77,1.34,1.18,2,1,lime)
    if(i%2)stack(f,-1.88,-3.12,7.08)
  }
  frontage([-15419.16,-2806.95,-15419.61,-2813.61],9.21,5.71,3.03,2,0,stone,tile)
  frontage([-15418.46,-2791.79,-15419.08,-2806.83],8.85,6.31,2.56,4,2,dressed,slate)
  frontage([-15417.96,-2782.16,-15418.39,-2791.69],10.53,5.66,3.37,3,1,stone,tile,[1])
  for(const [x,z,length,d] of [[-15435,-3029,26,5.3],
    [-15433,-3000,25,6.3],[-15436,-2981,21,5.52],[-15434,-2960,22,6.3],[-15435,-2951,20,4.45],
    [-15434,-2931,38,5.7],[-15432,-2912,18,4.9],[-15434,-2891,24,6.92],[-15431,-2807,29,5.18]])
    outbuilding([x-length,z,x,z-.89],d,4.91,2.28)
}

export function witneyGreen(g){
  islands()
  parishChurch()
  westFront()
  eastFront()
  grammarSchool(g)
  churchyard(g)
  witneyPalace(g)
  tombs()
  witneyLeys(g)
}

// East of the green. NHLE 1212014 (No.1; BLB photo 103164), 1053084
// (Fleece Hotel), 1367893 (St Mary's School) and 1053044 (Wychwood).
// The Oxford Journal Illustrated index records the Electric Theatre
// opening in January 1913. Its hall follows the OS, fascia unknown.
function eastFront(){
  witneyGreenEast()
  outbuilding([-15335.18,-3067.52,-15362.98,-3063.82],6.49,4.08,2.43)
  outbuilding([-15330.35,-3041.11,-15359.6,-3036.81],7.54,3.58,2.42)
  const theatre=run(-15360.18,-3045.43,-15328.76,-3050.18)
  shell(theatre,10.77,5.46,3.35,brick,slate)
  for(let j=-2;j<=2;j++)opening(theatre,j*5.22,3.04,1.36,2.33,3,2,dressed)
  frontage([-15350.87,-2940.82,-15348.64,-2929.92],9.82,5.96,3.03,3,1,stone,tile,[1])
  school()
  const wych=frontage([-15339.78,-2882.24,-15334.9,-2861.12],9.43,6.12,3.48,5,2,stone,tile,[1,3])
  for(const k of sides)wych.beam(k*1.16,2.55,.19,k*.19,3.17,.19,.148,trim)
  frontage([-15334.84,-2860.89,-15331.78,-2846.23],10.71,5.66,2.83,3,0,stone,slate,[1])
  frontage([-15330.69,-2827.43,-15328.26,-2813.84],7.88,5.34,2.55,4,1,stone,tile)
  for(const [x,z,w,d] of [[-15355,-3017,18,6],[-15353,-3008,20,5],[-15350,-2997,16,5],
    [-15346,-2974,25,7],[-15343,-2965,21,6],[-15341,-2947,29,5],[-15338,-2934,17,6],
    [-15327,-2873,29,6],[-15322,-2856,22,6]])
    outbuilding([x+w,z-w*.154,x,z],d,4.94,2.32)
}

function school(){
  const school=run(-15345.76,-2921.06,-15338.72,-2884.34)
  shell(school,7.91,4.43,3.94,stone,tile)
  for(const x of [-14.51,-6.81,-1.91,7.26,13.81]){
    opening(school,x,2.19,2.38,2.69,3,1,dressed)
    if(x>-10){
      const d=face(school,x,.14)
      d.box(0,4.96,-1.31,2.76,1.97,2.78,stone)
      pitch(face(d,0,-1.32,pi/2),0,5.93,0,3.18,2.78,1.6,tile,stone)
      opening(d,0,5.08,1.54,1.45,2,1,dressed)
    }
  }
  for(const x of [-10.55,2.54]){
    const f=face(school,x,1.51)
    f.box(0,2.08,-.78,3.84,5.78,1.66,stone)
    pitch(face(f,0,-1.55,pi/2),0,4.96,0,3.34,4.07,2.64,tile,stone)
    f.obstacle(0,-.75,3.81,1.52)
    door(f,0,1.61,2.67,oak)
    lancet(f,0,3.36,.81,1.79,1,.69)
  }
  const back=run(-15335.86,-2912.59,-15288.13,-2921.24)
  shell(back,9.85,4.57,3.79,stone,tile)
  for(let i=-6;i<=6;i++)opening(back,i*3.61,2.49,1.92,2.49,3,1,dressed)
}

// Witney Grammar School, NHLE 1212271 (1660). U-plan, central hall,
// cross windows with lunettes and diamond-set flues. Approach avenue
// follows the OS orchard marks; specimen sizes and positions inferred.
function grammarSchool(g){
  const f=run(-15570.26,-2798.94,-15573.78,-2829.37)
  f.box(0,3.39,-4.08,f.w,9.41,8.16,lime)
  f.block(0,-4.08,f.w,8.16)
  hip(face(f,0,-4.08),f.w,8.16,8.08,3.83,slate)
  door(f,0,1.99,2.72,oak)
  f.sign('HENRI BOX   A.D. 1660',0,3.28,.22,2.68,.43,dressed,iron)
  for(const x of [-6.24,-2.43,2.43,6.24]){
    opening(f,x,4.68,1.99,3.21,2,1,trim)
    f.cyl(x,6.22,.08,.978,.978,.119,pane,18,0,pi/2)
    arch(f,x,6.22,1.04,1.02,.17,.134,trim)
  }
  for(const k of sides){
    const wing=face(f,k*11.78,5.66)
    wing.box(0,3.31,-2.83,6.83,9.61,5.66,lime)
    wing.block(0,-2.83,6.83,5.66)
    pitch(face(wing,0,-4.68,pi/2),0,8.12,0,9.46,6.83,3.39,slate,lime)
    for(const y of [2.56,6.01])opening(wing,0,y,2.37,2.46,2,1,trim)
    opening(wing,0,9.29,1.43,1.37,2,1,trim)
    for(const x of [6.01,11.79]){
      const n=x<10?3:6
      for(let j=0;j<n;j++)f.box(k*x+(j%3-1)*.612,12.01,-4.52+Math.floor(j/3)*.66,.442,2.59,.442,dressed,pi/4)
    }
    for(let i=0;i<13;i++)tree(g,-15553+i*10.36,-2816.48-i*.89+k*5.89,7.35+(i%3)*1.58)
  }
  path([[-15570,-2814],[-15545,-2816],[-15424,-2825]],3.33)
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
  for(let i=0;i<37;i++){
    const t=site(0,0,...f.point(8.2+(i%4)*3.48+.49*Math.sin(i),10.5+Math.floor(i/4)*2.99+.41*Math.cos(i*7)),-.376)
    const h=.88+.21*Math.sin(3.8*i)
    t.box(0,h/2-.23,0,.159,h+.46,.64,stone)
    if(i%4)t.cyl(0,h,0,.32,.32,.16,stone,12,pi/2)
    else t.box(0,h,0,.22,.09,.72,dressed)
    t.obstacle(0,0,.21,.64)
  }
}
