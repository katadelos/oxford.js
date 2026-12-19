import * as T from 'three'
import {site} from '../../core/site.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {run,face,shell,pitch,door,opening,arch,pi,sides,trim,lead,iron,pane,oak} from '../central/highSouthStone.js'
import {lancet,tip} from '../../colleges/collegeGothic.js'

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
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:colour,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}

export function hip(f,w,d,h,r,colour){
  const a=w/2+.11,b=d/2+.11,t=Math.max(0,a-b)
  const p=[[-a,h,b],[a,h,b],[a,h,-b],[-a,h,-b]]
  const l=[-t,h+r,0],u=[t,h+r,0]
  panels(f,[p[0],p[1],u,p[0],u,l,p[1],p[2],u,p[2],p[3],l,p[2],l,u,p[3],p[0],l],colour)
  for(const [i,v] of p.entries())f.beam(...v,...(i===1||i===2?u:l),.114,colour)
  if(t)f.beam(...l,...u,.129,colour)
}

function clock(f,y,r){
  f.cyl(0,y,.064,r+.085,r+.085,.134,gilt,24,0,pi/2)
  f.cyl(0,y,.15,r,r,.074,'#2c3546',24,0,pi/2)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    f.box(.82*r*Math.sin(a),y+.82*r*Math.cos(a),.207,.059,r*.224,.055,lime,0,-a)
  }
  f.beam(0,y,.234,-.45*r,y+.25*r,.234,.049,gilt)
  f.beam(0,y,.239,.59*r,y+.49*r,.239,.043,gilt)
}

// Butter Cross. NHLE 1213348; V&A O596520 (Atkins), Britain Express
// Witney 7520/7523, Geograph 1834584. Thirteen piers including the
// shaft on the stepped base. The open market floor remains traversable.
function butterCross(){
  const f=site(0,0,-15396.86,-3067.63,-.105)
  f.footprint(0,0,7.73,8.31)
  for(const x of [-3.46,-1.15,1.15,3.46])for(const z of [-3.75,-1.25,1.25,3.75]){
    if(Math.abs(x)<3&&Math.abs(z)<3)continue
    f.cyl(x,1.18,z,.207,.256,3.24,stone,12)
    for(const y of [.21,2.68])f.cyl(x,y,z,.31,.338,.19,trim,12)
    f.box(x,2.83,z,.65,.18,.65,shade)
    f.obstacle(x,z,.49,.49)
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
    side.gable(0,4.14,2.56,.18,3.86,5.24,dressed,pi/2)
    const ridge=[0,8.07,2.82],centre=[0,8.07,0]
    for(const k of sides){
      const corner=[k*2.81,4.16,2.81]
      panels(side,[corner,ridge,centre],tile)
      side.beam(...corner,...ridge,.151,shade)
    }
    side.beam(...centre,...ridge,.149,tile)
    const dial=face(side,0,.78)
    clock(dial,8.77,.594)
  }
  f.box(0,8.42,0,1.56,2.39,1.56,lime)
  f.box(0,9.59,0,1.88,.17,1.88,lead)
  hip(f,1.86,1.86,9.63,.81,lead)
  f.cyl(0,10.78,0,.043,.056,1.37,iron,8)
  f.ball(0,10.51,0,.166,.17,.165,gilt)
  f.box(.19,11.21,0,.69,.156,.061,gilt)
}

// NHLE 1213347, Town Hall. BLB photographs 102407 and 102408:
// southern pediment and tripartite sash, Tuscan arcade, one blocked
// arch to the north and ashlar return over a keyed eastern doorway.
function townHall(){
  const f=site(0,0,-15398.64,-3085.59,-.049)
  f.footprint(0,-6.28,7.52,12.56)
  f.box(0,6.36,-6.28,7.52,3.78,12.56,stone)
  f.box(0,4.62,-6.28,7.94,.34,12.87,dressed)
  f.box(0,8.21,-6.28,7.87,.215,12.95,trim)
  pitch(face(f,0,-6.28,pi/2),0,8.32,0,12.82,7.56,2.59,tile,dressed)
  for(const k of sides){
    f.beam(k*4.07,8.31,.289,0,11.22,.289,.235,trim)
    f.box(k*3.46,6.51,.064,.54,3.42,.174,dressed)
    const side=face(f,k*3.76,-6.28,k*pi/2)
    for(const x of [-3.94,0,3.94])sash(side,x,6.47,1.21,2.42,2,3)
  }
  sash(f,0,6.52,1.41,2.31)
  for(const k of sides)sash(f,k*1.12,6.52,.444,2.31,1,4)
  // A continuous masonry spandrel over each row of openings.
  function arcade(side,count,pitch){
    for(let i=0;i<count;i++){
      const x=pitch*(i-(count-1)/2),r=pitch/2
      const p=new T.Shape()
      p.moveTo(x-r,4.48)
      for(let j=0;j<=18;j++){
        const t=j*pi/18
        p.lineTo(x-r*Math.cos(t),2.72+1.53*Math.sin(t))
      }
      p.lineTo(x+r,4.48)
      p.closePath()
      const geom=new T.ExtrudeGeometry(p,{depth:.52,bevelEnabled:false})
      const beam=new T.Mesh(geom,new T.MeshLambertMaterial({color:stone}))
      beam.position.z=-.52
      beam.castShadow=beam.receiveShadow=true
      side.add(beam)
      arch(side,x,2.72,r,1.53,.038,.13,dressed)
    }
  }
  arcade(f,2,3.24)
  for(const k of sides)arcade(face(f,k*3.76,-6.28,k*pi/2),3,3.95)
  for(const k of sides){
    const x=k*3.36
    for(const z of [-.33,-12.21]){
      for(let j=0;j<12;j++)f.box(x,j*.398-.093,z,.928,.376,.924,dressed)
      f.box(x,4.44,z,1.07,.17,1.14,trim)
      f.obstacle(x,z,.94,.94)
    }
  }
  for(const x of [-3.45,0,3.45])for(const z of [-.241,-4.31,-8.26]){
    if(x&&z===-.241)continue
    f.cyl(x,1.29,z,.211,.262,2.93,stone,14)
    for(const y of [.154,2.62])f.cyl(x,y,z,.313,.342,.17,dressed,14)
    f.box(x,2.79,z,.68,.185,.68,trim)
    f.obstacle(x,z,.541,.541)
  }
  f.box(0,1.81,-10.44,7.24,5.43,3.69,stone)
  f.obstacle(0,-10.44,7.24,3.69)
  const rear=face(f,5.87,-10.47,pi/2)
  rear.box(0,2.64,-1.08,4.32,8.17,2.16,stone)
  rear.block(0,-1.08,4.32,2.16)
  rear.box(0,7.14,-1.09,4.52,.218,2.58,slate,0,0,.32)
  sash(rear,0,5.51,1.21,1.82)
  door(rear,0,1.62,2.66,oak)
  rear.box(0,2.97,.168,2.26,.32,.47,dressed)
  rear.box(0,2.91,.271,.32,.51,.244,trim)
  f.box(3,9.21,-8.42,.83,3.21,.74,stone)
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
  for(const y of [14.18,16.81,22.91,23.53]){
    f.box(0,y,0,8.93,.23,8.93,dressed)
    f.box(0,y-.19,0,8.74,.14,8.74,shade)
  }
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,4.255)
    for(const x of [-2.24,0,2.24]){
      lancet(side,x,17.71,1.24,4.69,1,1.29,true)
      lancet(side,x,14.68,.72,1.55,1,.66)
    }
    for(const k of sides)side.box(k*3.72,19.53,.142,.54,6.65,.397,dressed)
    for(let j=-6;j<=6;j++)side.box(j*.63,23.21,.17,.24,.26,.54,dressed)
    // Gabled spire lights set across the facets, with recessed louvres.
    const lucarne=face(side,0,-.916)
    lucarne.box(0,26.61,-.78,2.56,6.04,1.66,stone)
    pitch(face(lucarne,0,-.76,pi/2),0,29.56,0,1.94,2.64,3.51,shade,stone)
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
  f.ball(0,46.42,0,.19,.25,.19,gilt)
  f.box(0,46.96,0,.073,1.15,.073,iron)
  f.box(0,47.19,0,.624,.068,.067,iron)
}

function parishChurch(){
  const p=site(0,0,-15376.74,-2745.61,-.376)
  crossing(p)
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
    const arm=face(p,0,k*12.19,pi/2)
    arm.box(0,4.44,0,15.87,12.15,8.51,stone)
    arm.block(0,0,15.87,8.51)
    pitch(arm,0,10.51,0,15.87,8.51,1.61,lead,stone)
    const front=face(p,0,k*20.125,k<0?pi:0)
    lancet(front,0,2.33,5.82,7.71,k<0?7:5,2.93)
    front.box(0,2.03,.16,8.65,.22,.46,dressed)
    for(const j of sides){
      buttress(front,j*3.83,9.36)
      front.beam(j*4.48,10.72,.07,0,12.36,.07,.26,trim)
      front.box(j*3.83,6.24,.916,.673,1.49,.128,shade)
      front.gable(j*3.83,7.02,.87,.69,.94,.931,trim,pi/2)
    }
    const outer=face(p,4.256,k*12.19,pi/2)
    for(const x of [-5.61,-1.07,3.72])lancet(outer,x,1.64,2.48,5.27,3,1.96)
    for(const x of [-3.14,1.46,6.34])buttress(outer,x,7.64)
    const clerestory=face(p,-13.68,k*4.255,k<0?pi:0)
    for(let i=-2;i<=2;i++)lancet(clerestory,i*3.66,9.11,2.01,3.09,3,.93)
    clerestory.box(0,12.99,0,18.92,.632,.42,dressed)
    for(let i=-14;i<=14;i++)clerestory.box(i*.652,12.57,.178,.27,.28,.419,trim)
    const aisleD=k<0?6.28:5.23
    body(-13.68,k*(4.255+aisleD/2),18.85,aisleD,7.15,1.05)
    const aisle=face(p,-13.68,k*(4.255+aisleD),k<0?pi:0)
    for(let j=-2;j<=2;j++){
      const x=j*3.66
      if(k>0||j===2||j===0)lancet(aisle,x,1.61,2.13,4.57,3,1.57)
      buttress(aisle,x-1.75,6.38)
    }
    aisle.box(0,7.52,.02,18.91,.78,.43,stone)
    aisle.box(0,7.99,.02,19.06,.204,.665,trim)
  }
  body(-6.78,15.04,5.05,10.96,7.03,1.63)
  body(-6.38,-12.76,4.25,4.45,6.56,1.08)
  const porch=face(p,-17.33,-10.54,pi)
  porch.box(0,2.68,2.03,5.09,7.64,4.09,stone)
  porch.block(0,2.03,5.09,4.09)
  pitch(face(porch,0,2.05,pi/2),0,6.52,0,4.49,5.39,1.82,tile,stone)
  const entry=face(porch,0,4.068)
  entry.cyl(0,2.31,.093,1.24,1.24,.15,oak,22,0,pi/2)
  entry.box(0,1.03,.121,2.48,2.62,.148,oak)
  for(let j=0;j<4;j++){
    const r=1.32+j*.21,z=.21+j*.071
    arch(entry,0,2.31,r,r,z,.201,dressed)
    for(const k of sides)entry.cyl(k*r,1.09,z,.111,.121,2.48,trim,8)
  }
  for(const k of sides)lancet(entry,k*1.21,4.89,.756,1.44,1,.391)
  lancet(entry,0,5.22,.741,1.69,1,.48)
  const west=face(p,-23.105,0,-pi/2)
  lancet(west,0,3.58,5.77,7.94,5,2.95)
  for(const k of sides)buttress(west,k*3.77,10.07)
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
  frontage([-15400.64,-3056.79,-15399.27,-3043.92],10.62,5.53,2.72,4,2,dressed,slate)
  const end=frontage([-15399.24,-3043.78,-15398.06,-3028.44],9.65,8.79,3.46,4,1,lime,tile)
  const south=face(end,end.w/2,-4.825,pi/2)
  for(const x of [-3.02,0,3.02])for(const y of [1.69,4.87,7.51])sash(south,x,y,1.47,1.88)
  parcel([[-15408,-3124],[-15391,-3125],[-15388,-3083],[-15407,-3082]],gravel)
  parcel([[-15404,-3072],[-15389,-3074],[-15384,-3027],[-15400,-3025]],gravel)
}

// West side, north to south. NHLE 1212225 (16; BLB 102474), 1053059
// (22, the former rectory), 1212251 (26), 1367919 (28–38). The other
// plot divisions follow the plate. Unidentified fronts, attic lights
// and service wings are provisional. The inn signs are not known.
function westFront(){
  frontage([-15426.08,-3050.41,-15426.16,-3069.25],8.82,6.52,3.23,5,2,dressed,tile,[0,2,4])
  frontage([-15426,-3037.79,-15426.04,-3050.35],8.19,6.08,3.16,4,1,stone,tile,[0,3])
  frontage([-15425.92,-3022.86,-15425.97,-3037.77],9.11,8.91,3.07,4,2,lime,slate)
  frontage([-15424.96,-3010.74,-15425.19,-3020.36],7.19,5.61,3.21,3,1,stone,tile,[1])
  frontage([-15423.41,-2988.34,-15423.87,-3010.68],8.45,6.58,3.23,6,3,dressed,tile,[0,2,5])
  frontage([-15422.57,-2970.56,-15422.78,-2987.86],11.82,7.85,3.66,5,1,stone,slate)
  frontage([-15423.54,-2957.62,-15423.61,-2970.29],9.87,9.25,3.03,3,1,dressed,slate)
  const sixteen=frontage([-15423.45,-2944.51,-15423.51,-2957.46],10.26,5.99,2.87,3,1,stone,slate)
  sixteen.box(0,2.71,.227,2.27,.193,.62,dressed)
  for(let j=0;j<23;j++)sixteen.box(j*.297-6.37,.71,1.42,.052,1.59,.062,iron)
  sixteen.box(-3.14,1.37,1.42,6.44,.064,.07,iron)
  sixteen.obstacle(-3.14,1.42,6.44,.09)
  frontage([-15423.24,-2935.58,-15423.43,-2944.48],6.43,5.72,2.67,3,0,stone,tile)
  const rectory=frontage([-15422.74,-2918.57,-15423.17,-2935.48],9.21,6.69,3.53,5,2,dressed,tile,[1,3])
  for(const k of sides){
    rectory.cyl(k*1.09,1.49,1.03,.142,.194,2.99,trim,12)
    rectory.obstacle(k*1.09,1.03,.38,.38)
  }
  rectory.box(0,3.03,.71,2.84,.259,1.53,trim)
  rectory.gable(0,3.15,.741,1.54,.759,2.91,stone,pi/2)
  frontage([-15421.52,-2904.31,-15421.59,-2918.25],7.13,6.05,2.77,4,1,stone,tile,[0,3])
  const gable=frontage([-15422.04,-2867.04,-15422.31,-2903.97],11.48,8.05,3.53,9,4,stone,tile)
  for(const x of [-12.18,0,12.18]){
    const h=face(gable,x,.1)
    pitch(face(h,0,-3.06,pi/2),0,8.04,0,6.32,11.74,3.62,tile,stone)
    sash(h,0,9.13,1.43,1.69)
    for(const k of sides)h.box(k*5.52,4.17,.091,.534,8.48,.33,dressed)
  }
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
  for(const [x,z,length,d] of [[-15436,-3042,32,6.2],[-15435,-3029,26,5.3],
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
  greenAndYard(g)
}

// East of the green. NHLE 1212014 (No.1; BLB photo 103164), 1053084
// (Fleece Hotel), 1367893 (St Mary's School) and 1053044 (Wychwood).
// The Oxford Journal Illustrated index records the Electric Theatre
// opening in January 1913. Its hall follows the OS, fascia unknown.
function eastFront(){
  frontage([-15374.54,-3078.31,-15373.46,-3065.39],7.84,7.99,3.45,3,1,lime,tile)
  frontage([-15372.04,-3056.27,-15369.97,-3037.21],9.72,7.17,3.21,5,2,stone,slate)
  frontage([-15369.88,-3036.98,-15368.66,-3025.69],7.68,6.27,3.34,3,1,stone,tile,[1])
  outbuilding([-15335.18,-3067.52,-15362.98,-3063.82],6.49,4.08,2.43)
  outbuilding([-15330.35,-3041.11,-15359.6,-3036.81],7.54,3.58,2.42)
  const theatre=run(-15360.18,-3045.43,-15328.76,-3050.18)
  shell(theatre,10.77,5.46,3.35,brick,slate)
  for(let j=-2;j<=2;j++)opening(theatre,j*5.22,3.04,1.36,2.33,3,2,dressed)
  const one=frontage([-15366.44,-3021.7,-15363.35,-3005.89],10,6.09,3.17,4,2,stone,tile,[0,1,3],[1,3])
  one.box(-5.88,1.57,.194,3.18,3.46,.14,oak)
  one.box(-5.88,3.33,.199,3.65,.23,.37,iron)
  frontage([-15363.31,-3005.82,-15360.84,-2991.34],9.26,6.4,3.31,4,1,dressed,tile,[0,3])
  frontage([-15360.71,-2991.27,-15358.76,-2978.56],7.72,7.94,3.15,3,1,stone,slate)
  frontage([-15358.59,-2978.51,-15356.91,-2967.06],9.83,7.91,3.42,3,2,lime,slate)
  const inn=frontage([-15356.73,-2966.8,-15354.39,-2954.91],11.09,6.89,3.22,3,1,lime,tile,[],[0,2])
  inn.box(0,3.13,.58,10.62,.217,1.35,iron)
  for(let i=-22;i<=22;i++)inn.box(i*.231,3.61,1.21,.046,.86,.052,iron)
  inn.box(0,4.06,1.21,10.47,.069,.084,iron)
  inn.sign('FLEECE HOTEL',0,3.61,1.27,4.47,.555,'#38312a','#e5d2a2')
  frontage([-15354.25,-2954.77,-15351.04,-2940.94],8.99,6.66,3.09,3,0,lime,tile)
  frontage([-15350.87,-2940.82,-15348.64,-2929.92],9.82,5.96,3.03,3,1,stone,tile,[1])
  school()
  const wych=frontage([-15339.78,-2882.24,-15334.9,-2861.12],9.43,6.12,3.48,5,2,stone,tile,[1,3])
  for(const k of sides)wych.beam(k*1.16,2.55,.19,k*.19,3.17,.19,.148,trim)
  frontage([-15334.84,-2860.89,-15331.78,-2846.23],10.71,5.66,2.83,3,0,stone,slate,[1])
  frontage([-15330.69,-2827.43,-15328.26,-2813.84],7.88,5.34,2.55,4,1,stone,tile)
  for(const [x,z,w,d] of [[-15355,-3017,18,6],[-15353,-3008,20,5],[-15350,-2997,16,5],
    [-15346,-2974,25,7],[-15343,-2961,21,6],[-15341,-2947,29,5],[-15338,-2934,17,6],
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

function greenAndYard(g){
  parcel([[-15403,-3016],[-15373,-2972],[-15361,-2901],[-15360,-2811],[-15400,-2798],[-15407,-2890]],lawn)
  parcel([[-15403,-2783],[-15355,-2802],[-15332,-2693],[-15394,-2671]],lawn)
  path([[-15404,-2841],[-15358,-2853]],1.84)
  path([[-15408,-2787],[-15403,-2760],[-15398.31,-2752.94]],1.77)
  path([[-15408,-2787],[-15370,-2758],[-15355,-2756],[-15358,-2740],[-15371,-2738]],1.65)
  // No post-war memorial. Chest tombs south and west of the south
  // transept (NHLE 1053056); individual positions and lettering unknown.
  const f=site(0,0,-15376.74,-2745.61,-.376)
  for(let i=0;i<13;i++){
    const t=site(0,0,...f.point(-18+(i%5)*4.89,23+Math.floor(i/5)*3.13),-.376)
    t.box(0,.254,0,1.87,1.14,.83,stone)
    for(const y of [.149,.871])t.box(0,y,0,2.19,.17,1.04,dressed)
    t.obstacle(0,0,2.07,.98)
  }
  for(let i=0;i<37;i++){
    const t=site(0,0,...f.point(7+(i%4)*3.48,8+Math.floor(i/4)*2.99),-.376)
    t.box(0,.16,0,.159,1.23,.64,stone)
    t.cyl(0,.77,0,.32,.32,.16,stone,12,pi/2)
    t.obstacle(0,0,.21,.64)
  }
  for(const [x,z,h] of [[-15401,-2775,9],[-15347,-2756,8],[-15391,-2708,9],[-15372,-2705,11]])tree(g,x,z,h)
  // Almshouses on the east boundary of the churchyard.
  const row=run(-15365.41,-2792.47,-15356.16,-2766.56)
  shell(row,6.05,3.02,2.93,stone,tile)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*row.w/6
    door(row,x-1.19,.92,2.08,green)
    opening(row,x+.81,1.49,1.23,1.24,2,1,trim)
    if(i%2)stack(row,x-2.26,-3.02,5.96)
  }
}
