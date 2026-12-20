import {facade} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {run,face,pi,sides,pitch,arch,passage} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'
import {parcel,path,gravel,pasture} from '../../landscape/cover.js'

// High Street, even numbers, c.1910. OS 25-inch, Town Hall to Oxford
// Street, and EA 1m DSM/DTM SP44420–44660 16620–16740. An undated card
// entitled "High Street, Woodstock, with Cromwell's House" shows the
// paired bows and mostly domestic eastern section before modern refitting.
// Colours, shop stock, divisions of yard ranges, gates and the earliest
// shop windows are inferred. No north-side inn names on this side.
const stone='#bda98b',buff='#c7b69a',pale='#ddd2b9',render='#e0d9ca',trim='#e6d9bb'
const slate='#53575b',stoneSlate='#736b5f',tile='#874f39',glass='#38454d'
const green='#324940',claret='#67332d',oak='#553827',iron='#302f2a',blue='#314151'

function mass(f,d,h,r,wall,roof,twice=false){
  const w=f.w
  const core=(side,...args)=>wall===render?side.box(...args,wall):masonry(side,...args,wall)
  core(f,0,h/2-1,-d/2,w,h+2,d-.32)
  f.block(0,-d/2,w,d)
  const rear=face(f,0,-d,pi)
  for(const side of [f,rear]){
    side.cut=facade(side,w,h,-2,(...args)=>core(side,...args))
    side.box(0,.16,.041,w,.57,.14,stone)
    side.box(0,h-.23,.078,w,.211,.25,trim)
    side.box(0,h-.08,.102,w,.129,.293,iron)
  }
  if(r){
    const n=twice?2:1
    for(let i=0;i<n;i++)pitch(f,0,h,-d*(i+.5)/n,w,d/n,r,roof,wall)
  }
  return rear
}

function sash(f,x,y,w=1.08,h=1.49,lights=3,rows=4){
  const z=f.cut?.(x,y,w,h)??.026
  framedSash(f.box,x,y,0,w,h,glass,trim,pale,lights,rows,1,z)
  f.box(x,y+h/2+.125,.054,w+.31,.172,.163,pale)
  f.box(x,y+h/2+.147,.094,.22,.242,.141,buff)
}

function pots(f,x,y,z,n=2,c=tile){
  const w=.368*n+.198
  masonry(f,x,y-.19,z,w,2.7,.73,c,0,c===tile?'brick':'ashlar')
  for(const v of [.84,1.13])f.box(x,y+v,z,w+.18,.136,.89,c)
  for(let i=0;i<n;i++){
    const u=x+.368*(i-(n-1)/2)
    f.cyl(u,y+1.52,z,.125,.151,.67,'#ab7057',9)
    f.cyl(u,y+1.83,z,.148,.148,.1,'#8d543e',9)
  }
}

function door(f,x,c,hood=false){
  const z=f.cut(x,1.335,1.11,2.51)
  f.box(x,1.17,z,1.09,2.2,.064,{inset:c})
  for(const k of sides){
    f.box(x+k*.616,1.32,.051,.129,2.56,.21,pale)
    for(const [v,h] of [[.48,.49],[1.12,.47],[1.83,.65]]){
      f.box(x+k*.241,v,z+.039,.424,h,.044,iron)
      f.box(x+k*.241,v,z+.066,.361,h-.067,.052,c)
    }
    f.box(x+k*.184,2.39,z+.038,.029,.32,.064,trim)
    if(hood)f.beam(x+k*.59,2.24,.084,x+k*.59,2.71,.73,.071,iron)
  }
  f.box(x,2.41,z-.016,1.08,.36,.041,{inset:glass})
  f.box(x,2.71,.098,1.65,.21,.407,pale)
  f.box(x,.042,.19,1.49,.144,.61,buff)
  f.ball(x+.378,1.03,.014,.059,.062,.061,'#ad8555')
  if(hood){
    f.box(x,2.76,.41,1.96,.143,.93,pale)
    f.gable(x,2.84,.44,.85,.45,1.91,pale,pi/2)
    for(const k of sides)f.box(x+k*.52,3.065,.48,1.16,.092,1.04,slate,0,-k*.417)
  }
}

function display(f,x,w,c){
  const h=2.01,z=f.cut(x,1.7,w,h)
  f.box(x,1.7,z-.016,w,h,.04,{inset:glass})
  f.box(x,.37,.09,w,.72,.29,c)
  f.box(x,.69,.195,w,.106,.397,iron)
  for(let i=0;i<5;i++)f.box(x+(i/4-.5)*w,1.7,.077,i%4?.045:.153,h,.19,c)
  f.box(x,2.32,.101,w,.062,.119,trim)
  for(const k of sides){
    f.box(x+k*(w/2+.088),1.42,.147,.193,2.91,.28,c)
    f.box(x+k*(w/2+.088),2.71,.201,.34,.165,.43,buff)
  }
  f.box(x,2.97,.151,w+.59,.4,.37,c)
  f.box(x,3.22,.177,w+.72,.12,.53,iron)
}

function bow(f,x,y){
  for(let i=-1;i<=1;i++){
    const a=i*.62
    const p=face(f,x+Math.sin(a)*1.21,.622-(1-Math.cos(a))*1.21,a)
    p.box(0,y-.885,-.074,.807,.47,.21,buff)
    framedSash(p.box,0,y,0,.72,1.67,glass,trim,pale,2,4)
    p.box(0,y+.959,-.038,.88,.15,.319,slate)
  }
  f.box(x,y-.95,.241,1.91,.346,.624,buff)
  f.box(x,y+.936,.279,1.92,.17,.641,slate)
  f.obstacle(x,.29,2.08,.651)
}

function dormer(f,x,h,c){
  const p=face(f,x,-.42)
  p.box(0,h+.73,-.9,1.52,1.51,1.8,c)
  pitch(face(p,0,-1,pi/2),0,h+1.45,0,2,1.53,.61,slate,c)
  sash(p,0,h+.854,.95,.896,2,2)
}

function house(ends,d,h,r,base,bays,second=0,wall=stone,roof=slate,attic=0,double=false){
  const f=run(...ends),w=f.w
  const back=mass(f,d,h,r,wall,roof,double)
  const paint=wall===pale?claret:wall===render?blue:green
  for(let i=0;i<base.length;i++){
    const x=w*((i+.5)/base.length-.5),code=base[i]
    if(code==='s')sash(f,x,1.705,1.19,1.75)
    if(code==='d'||code==='p')door(f,x,paint,code==='p')
    if(code==='g')display(f,x,Math.min(3.42,w/base.length-.57),paint)
    if(code==='b')bow(f,x,1.62)
  }
  if(h>6.6)f.box(0,3.491,.052,w,.19,.25,pale)
  for(let i=0;i<bays;i++){
    const x=w*((i+.5)/bays-.5)
    if(base==='bb'&&i===1)bow(f,x,4.52)
    else sash(f,x,second?4.98:4.54,1.13,second?1.71:1.51,3,wall===render?2:4)
    sash(back,-x,4.49,1.03,1.42)
    if(i===0)door(back,-x,oak)
    else sash(back,-x,1.52)
  }
  for(let i=0;i<second;i++)sash(f,w*((i+.5)/second-.5),h-1.17,1.06,1.27,3,2)
  for(let i=0;i<attic;i++)dormer(f,w*((i+.5)/attic-.5),h,wall)
  for(const k of sides){
    if(k<0||w>9)pots(f,k*(w/2-.65),h+r-.23,-d/(double?4:2),w>10?3:2,roof===stoneSlate?stone:tile)
    f.cyl(k*(w/2-.091),h/2,.161,.055,.055,h,iron,8)
  }
  return f
}

// NHLE 1052874 and BLB photograph 125599. No.20 projects two gables
// from the eaves with the little square light between them.
function anciente(){
  const f=run(-6457.63,-10184.19,-6471.46,-10189.14),w=f.w
  mass(f,7.1,6.21,2.15,buff,stoneSlate)
  door(f,0,blue,true)
  arch(f,0,2.4,.71,.39,.148,.124,stone)
  sash(f,0,4.43,.94,.92,3,2)
  display(f,-3.62,4.37,green)
  for(const k of sides){
    const x=k*3.65
    for(const dx of [-1.13,1.13]){
      sash(f,x+dx,4.58,1.18,1.87)
      if(k>0)sash(f,x+dx,1.69,1.18,1.69)
    }
    pitch(face(f,x,-2.03,pi/2),0,6.21,0,4.13,6.64,3.21,stoneSlate,buff)
    sash(face(f,0,.15),x,7.46,1.48,1.02,3,2)
    for(const j of sides)f.beam(x,9.47,.176,x+3.4*j,6.18,.176,.173,oak)
    pots(f,k*(w/2-.6),8.44,-3.55,2,stone)
    f.cyl(k*.52,4.82,.16,.055,.055,2.7,iron,9)
  }
}

function carriage(ends,d,h,r){
  const f=run(...ends)
  passage(f,d,h,1.58,2.86,.71,stone)
  pitch(f,0,h,-d/2,f.w,d,r,stoneSlate,stone)
  sash(f,0,4.85,1.16,1.48)
  f.box(0,h-.104,.134,f.w,.206,.32,pale)
  path([f.point(0,1),f.point(0,-d-5)],2.97)
}

function frontage(){
  house([-6559.61,-10228.4,-6570.04,-10231.12],9.17,6.38,2.58,'dgs',3,0,buff,stoneSlate,2)
  carriage([-6554.83,-10226.71,-6559.61,-10228.4],9.16,6.36,2.48)
  house([-6544.72,-10222.95,-6554.83,-10226.71],7.38,6.14,2.59,'gds',3,0,render)
  house([-6536.59,-10219.81,-6544.72,-10222.95],8.58,5.77,2.58,'sps',2,0,buff,slate,2)
  house([-6528.3,-10216.12,-6536.59,-10219.81],9.31,6.38,2.49,'gd',2,0,pale)
  house([-6517.71,-10211.56,-6528.3,-10216.12],7.17,6.33,2.77,'dsg',3,0,stone,stoneSlate)
  // Nos. 6–8, NHLE 1203683, dated 1710. Early C19 bow on the west.
  house([-6501.79,-10204.43,-6517.71,-10211.56],12.47,9.11,2.61,'sdsdb',5,5,buff,stoneSlate,0,true)
  house([-6491.88,-10199.88,-6501.79,-10204.43],10.41,8.34,2.1,'gds',3,3,pale,slate,0,true)
  // 12–14 endowed pair with central doors (1281586), 16–18 stucco (1052875).
  house([-6479.97,-10192.99,-6491.14,-10199.57],9.32,6.19,2.55,'sddss',5,0,buff,slate,3,true)
  house([-6471.46,-10189.14,-6479.97,-10192.99],9.43,6.35,2.26,'gdg',3,0,render,slate,2)
  anciente()
  house([-6441.84,-10179.14,-6457.63,-10184.19],6.77,6.83,2.74,'gddg',4,0,stone,slate,3)

  // Side lane. No.24 (1203670), c.1770–80, five bays over shopfronts.
  const corner=house([-6420.45,-10174.01,-6437.05,-10178.16],13.32,9.54,2.99,'ggpgg',5,5,buff,slate,0,true)
  const side=face(corner,corner.w/2,-6.66,pi/2)
  for(const x of [-4.44,0,4.44])for(const y of [1.62,4.91,8.02])sash(side,x,y)
  house([-6413.76,-10172.51,-6420.45,-10174.01],9.21,7.19,2.35,'gd',2,0,stone)
  // Cromwell House (1203664), paired bow and C17 roof. No.30 (1052873).
  house([-6405.3,-10170.43,-6413.76,-10172.51],7.89,6.35,2.9,'bb',2,0,stone,stoneSlate)
  house([-6399.11,-10169.32,-6405.3,-10170.43],7.65,6.68,2.43,'sd',2,0,render)
  house([-6393.62,-10168.23,-6399.11,-10169.32],6.58,6.51,2.67,'ds',2,0,pale)
  // 34 (1368020), 38–40 (1368019), 46–48 (1203659), 50 (1052872).
  house([-6387.78,-10167.02,-6393.62,-10168.23],7.81,6.93,2.33,'gd',2,0,buff)
  house([-6382.03,-10165.93,-6387.78,-10167.02],7.75,6.96,2.32,'sd',2,0,render)
  house([-6369.08,-10163.69,-6382.03,-10165.93],11.62,8.67,2.27,'gdgs',3,4,stone,slate,0,true)
  house([-6360.76,-10162.26,-6369.08,-10163.69],10.52,8.17,2.28,'gds',3,3,buff)
  house([-6349.78,-10159.78,-6360.76,-10162.26],8.54,5.95,2.99,'spsd',3,0,stone,stoneSlate,3)
  house([-6344.17,-10158.64,-6349.78,-10159.78],8.2,5.87,2.49,'sps',2,0,render)
}

// Narrow wings run back to the long garden strips on the OS plate.
// Keep a break at the lane west of No.24 and below the carriage arch.
function yard(ends,d,h,r,wall,roof){
  const f=run(...ends),w=f.w
  const back=mass(f,d,h,r,wall,roof)
  const n=Math.max(1,Math.round(w/4.6))
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(i===0||h<3.5)door(f,x,oak)
    else sash(f,x,1.54,1.01,1.27,2,3)
    if(h>4.7){
      sash(f,x,h-1.05,1.02,1.21,2)
      sash(back,-x,h-1.05,.99,1.22,2)
    }
  }
  if(h>4.7)pots(f,w/2-.61,h+r,-d/2)
}

function yards(g){
  for(const [a,b,A,B,d,h,r,roof] of [
    [-6561,-10218,-6565,-10197,5.51,4.72,1.64],
    [-6557.2,-10196,-6557.9,-10185,5.83,3.28,1.67],
    [-6548.1,-10214.3,-6552.41,-10192.86,5.1,4.72,1.69],
    [-6542,-10212,-6546.87,-10195,4.35,3.22,1.44,tile],
    [-6534.52,-10208,-6539.81,-10189,5.17,4.88,1.97],
    [-6527,-10203,-6535,-10180,4.2,3.31,1.47],
    [-6518.01,-10196.67,-6522.91,-10184.41,6.47,4.72,2.1],
    [-6508.92,-10193.84,-6519.81,-10170.1,4.41,4.31,1.37,tile],
    [-6497.33,-10189.41,-6509.35,-10162.4,5.32,3.25,1.77],
    [-6482.59,-10182.62,-6489.78,-10165.46,5.71,5.1,2.51],
    [-6472.54,-10178.97,-6477.09,-10162.03,4.39,5.14,1.59,tile],
    [-6459.68,-10177.5,-6466.38,-10160.91,4.58,2.97,1.43],
    [-6445.53,-10172.56,-6446.11,-10161.3,4.45,4.54,1.97],
    [-6434.53,-10162.89,-6436.25,-10142.48,4.81,4.18,1.66],
    [-6418.2,-10161.75,-6417.9,-10146.1,3.82,4.01,1.34,tile],
    [-6412.15,-10160.13,-6410.63,-10152.38,3.91,4.81,1.79],
    [-6402.3,-10160.28,-6398.19,-10140.92,5.27,3.37,1.62],
    [-6388.93,-10156.79,-6386.81,-10145.05,4.75,5.87,1.78],
    [-6374.11,-10151.7,-6372.92,-10136.66,4.01,3.98,1.51],
    [-6355.3,-10150.21,-6354.82,-10137.6,4.13,4.31,1.29],
    [-6348.72,-10147.51,-6340.63,-10134.78,3.81,4.64,2.1,tile]
  ])yard([a,b,A,B],d,h,r,stone,roof??slate)
  for(const ends of [[-6542,-10144,-6556,-10143.8],[-6528,-10147,-6538,-10146],
    [-6521,-10142,-6498,-10144],[-6497,-10145,-6484,-10147],[-6483,-10148,-6473,-10149],
    [-6471,-10150,-6457,-10151],[-6328,-10132,-6343,-10132],[-6383,-10135,-6394,-10135]])
    yard(ends,4.7,3.18,1.48,buff,stoneSlate)

  parcel([[-6569,-10234],[-6518,-10216],[-6443,-10185],[-6442,-10177],[-6520,-10211],[-6570,-10230]],gravel)
  parcel([[-6439,-10183],[-6382,-10169],[-6340,-10164],[-6344,-10158],[-6408,-10170],[-6438,-10177]],gravel)
  parcel([[-6552,-10180],[-6519,-10179],[-6530,-10152],[-6563,-10151]],pasture)
  for(const [x,z] of [[-6560,-10162],[-6551,-10177],[-6546,-10156],[-6537,-10167],[-6526,-10172],
    [-6519,-10159],[-6499,-10157],[-6470,-10158],[-6427,-10146],[-6405,-10140],[-6365,-10139]])
    tree(g,x,z,5.7+Math.abs(x+z)%4,x)
}

export function woodstockSouth(g){
  frontage()
  yards(g)
}
