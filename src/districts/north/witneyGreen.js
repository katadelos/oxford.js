import {parishChurch} from './witneyMary.js'
import {witneyGreenSouth} from './witneyGreenSouth.js'
import {column,arcade} from '../../architecture/arcade.js'
import {clock} from '../../architecture/clock.js'
import {witneyGreenEast,southIsland} from './witneyGreenEast.js'
import {churchGreenWest} from './witneyGreenWest.js'
import {hip} from '../../architecture/hipped.js'
import * as T from 'three'
import {nearby} from '../../architecture/nearby.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {site} from '../../core/site.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {run,face,shell,pitch,door,opening,arch,pi,sides,trim,lead,iron,pane,oak} from '../../architecture/range.js'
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

function frontage(ends,d,h,r,n,entry,wall=stone,roof=tile,dormers=[]){
  const f=run(...ends)
  const rear=shell(f,d,h,r,wall,roof)
  const w=f.w/n
  for(let j=0;j<n;j++){
    const x=w*(j-(n-1)/2)
    if(j===entry)door(f,x,1.12,2.32,green)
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

function westFront(){
  churchGreenWest()
  for(const [x,z,length,d] of [[-15435,-3029,26,5.3],
    [-15433,-3000,25,6.3],[-15436,-2981,21,5.52],[-15434,-2960,22,6.3],[-15435,-2951,20,4.45],
    [-15434,-2931,38,5.7],[-15432,-2912,18,4.9],[-15434,-2891,24,6.92],[-15431,-2807,29,5.18]])
    outbuilding([x-length,z,x,z-.89],d,4.91,2.28)
}

export function witneyGreen(g){
  islands()
  parishChurch()
  witneyGreenSouth()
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
  for(const [x,z,w,d] of [[-15355,-3017,18,6],[-15353,-3008,20,5],[-15350,-2997,16,5],
    [-15346,-2974,25,7],[-15343,-2965,21,6],[-15341,-2947,29,5],[-15338,-2934,17,6],
    [-15327,-2873,29,6],[-15322,-2856,22,6]])
    outbuilding([x+w,z-w*.154,x,z],d,4.94,2.32)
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
