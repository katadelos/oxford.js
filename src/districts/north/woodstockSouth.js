import {crossGable} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {hippedRange} from '../../architecture/hipped.js'
import {yardGate} from '../../architecture/yardGate.js'
import {streetRange,gateTower,projection} from '../../architecture/stoneRange.js'
import {bowWindow} from '../../architecture/bow.js'
import {run,face,pi,sides,pitch,arch} from '../../architecture/range.js'
import {material,masonry} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {dryWall} from './duckWalls.js'
import {villageHedge} from './duckHedges.js'
import {broadleaf,standard} from '../../landscape/trees.js'
import {parcel,path,gravel,pasture,lawn,clay} from '../../landscape/cover.js'

// High Street, even numbers, c.1905. OS 25-inch, Town Hall to Oxford
// Street, and EA 1m DSM/DTM SP44420–44660 16620–16740. An undated card
// entitled "High Street, Woodstock, with Cromwell's House" shows the
// paired bows and mostly domestic eastern section before modern refitting.
// Colours, shop stock, divisions of yard ranges, gates and the earliest
// shop windows are inferred. No north-side inn names on this side.
const stone='#bda98b',buff='#c7b69a',pale='#ddd2b9',render='#e0d9ca',trim='#e6d9bb'
const slate='#53575b',stoneSlate='#736b5f',tile='#874f39'
const green='#324940',claret='#67332d',oak='#553827',iron='#302f2a',blue='#314151'

function specification(ends,depth,eaves,r,colour,cover,kind){
  const [a,b,A,B]=ends
  return {id:'woodstock/south/'+kind+'-'+Math.abs(a)+'-'+Math.abs(b),from:[a,b],to:[A,B],
    period:1905,source:'OS 25-inch SP 4416, High Street and rear lanes. Listed ranges identified below.',
    inferred:'Yard use, rear elevations, openings, paint and roof divisions',
    depth,eaves,wall:material(colour===render?'render':'ashlar',colour),
    roof:{kind:'pitched',rise:r,cover:material('slate',cover)}}
}

function mass(ends,d,h,r,colour,cover,twice=false,kind='high'){
  const spec=specification(ends,d,h,r,colour,cover,kind)
  const f=run(...ends),width=f.w
  if(!twice)return streetRange(spec,f)
  const {wall,roof}=spec
  const model=building(f,{...spec,width,roof:{...roof,kind:'double-pitched'}})
  f.box(0,h/2-1,-d/2,width,h+2,d-2*facingDepth,wall)
  f.block(0,-d/2,width,d)
  for(const z of [-d/4,-3*d/4])pitch(f,0,h,z,width,d/2,r,roof.cover,wall)
  const front=model.elevation('front',f,{base:-2,skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{base:-2,skin:true})
  for(const side of [front,rear]){
    side.course({y:.16,z:.041,height:.57,depth:.14,material:stone})
    side.box(0,h-.23,.078,width,.211,.25,trim)
    side.box(0,h-.08,.102,width,.129,.293,iron)
  }
  return {model,front,rear}
}

function sash(f,x,y,width=1.08,height=1.49,lights=3,rows=4){
  f.opening({id:'sash-'+x.toFixed(2)+'-'+y,kind:'sash',x,y,width,height,lights,rows})
  f.box(x,y+height/2+.125,.054,width+.31,.172,.163,pale)
  f.box(x,y+height/2+.147,.094,.22,.242,.141,buff)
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
  f.door({id:'entry-'+x.toFixed(2),x,width:1.11,height:2.15,sill:.08,paint:c,trim:pale,
    fanlight:'square',fanHeight:.36})
  if(hood){
    for(const k of sides)f.beam(x+k*.59,2.24,.084,x+k*.59,2.71,.73,.071,iron)
    f.box(x,2.76,.41,1.96,.143,.93,pale)
    f.gable(x,2.84,.44,.85,.45,1.91,pale,pi/2)
    for(const k of sides)f.box(x+k*.52,3.065,.48,1.16,.092,1.04,slate,0,-k*.417)
  }
}

function display(f,x,w,c){
  f.opening({id:'display-'+x.toFixed(2),kind:'fixed',x,y:1.7,width:w,height:2.01,
    lights:4,rows:1,trim:material('paint',c)})
  f.box(x,.37,.09,w,.72,.29,c)
  f.box(x,.69,.195,w,.106,.397,iron)
  f.box(x,2.32,.101,w,.062,.119,trim)
  for(const k of sides){
    f.box(x+k*(w/2+.088),1.42,.147,.193,2.91,.28,c)
    f.box(x+k*(w/2+.088),2.71,.201,.34,.165,.43,buff)
  }
  f.box(x,2.97,.151,w+.59,.4,.37,c)
  f.box(x,3.22,.177,w+.72,.12,.53,iron)
}

function bow(f,x,y){
  bowWindow(f,{id:'bow-'+x.toFixed(2)+'-'+y,x,width:2.12,projection:.62,lights:6,rows:4,
    base:y-1.45,sill:y-.835,head:y+.835,top:y+1.45,paint:buff,frame:trim})
}

function dormer(f,x,h,c){
  const p=face(f,x,-.42)
  const wall=material('render',c)
  p.box(0,h+.73,-.9-facingDepth/2,1.52,1.46,1.8-facingDepth,wall)
  pitch(face(p,0,-1,pi/2),0,h+1.45,0,2,1.53,.61,slate,c)
  sash(f.elevation('dormer-'+x.toFixed(2),p,{width:1.52,base:h,top:h+1.46,wall,skin:true}),
    0,h+.78,.95,.896,2,2)
}

function house(ends,d,h,r,base,bays,second=0,wall=stone,roof=slate,attic=0,double=false){
  const {front:f,rear:back}=mass(ends,d,h,r,wall,roof,double)
  const w=f.w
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
  const {front:f,rear}=mass([-6457.63,-10184.49,-6471.46,-10189.67],7.1,6.21,2.15,buff,stoneSlate)
  const w=f.w
  door(f,0,blue,true)
  arch(f,0,2.4,.71,.39,.148,.124,stone)
  sash(f,0,4.43,.94,.92,3,2)
  display(f,-3.62,4.37,green)
  door(rear,0,oak)
  for(const x of [-5.44,-2.26,2.26,5.44]){
    sash(rear,x,4.54,1.02,1.39)
    sash(rear,x,1.65,1.02,1.32)
  }
  for(const k of sides){
    const x=k*3.65
    for(const dx of [-1.13,1.13]){
      sash(f,x+dx,4.58,1.18,1.87)
      if(k>0)sash(f,x+dx,1.69,1.18,1.69)
    }
    const gable=crossGable(f,'gable-'+k,{x,z:.15,width:6.64,eaves:6.21,rise:3.21,depth:4.25,
      wall:material('ashlar',buff),cover:material('slate',stoneSlate),coping:oak})
    sash(gable,0,7.46,1.48,1.02,3,2)
    pots(f,k*(w/2-.6),8.44,-3.55,2,stone)
    f.cyl(k*.52,4.82,.16,.055,.055,2.7,iron,9)
  }
}

function carriage(ends,d,h,r){
  const s=run(...ends),spec=specification(ends,d,h,r,stone,stoneSlate,'arch')
  const model=building(s,{...spec,width:s.w})
  const [f,rear]=gateTower(model,s,{...spec,radius:1.58,spring:2.86,rise:.71})
  sash(rear,0,4.85,1.08,1.38)
  pitch(f,0,h,-d/2,f.w,d,r,stoneSlate,stone)
  sash(f,0,4.85,1.16,1.48)
  f.box(0,h-.104,.134,f.w,.206,.32,pale)
  path([f.point(0,1),f.point(0,-d-5)],2.97)
}

// POX0158245 (c.1890–1910), east past the Town Hall. POX0170308
// (1910–30) clarifies the bays behind the buses. Their projection and
// the glazing below the hoods are estimated.
function marketBay(f,x,square=false){
  f.bay({id:'bay-'+x,x,width:2.72,frontWidth:square?2.72:1.82,projection:.51,
    base:0,top:2.91,y:1.66,height:1.85,lights:2,rows:2,surround:trim,trim})
}

// Market Place 7, NHLE 1281474. Two gables with three-light attics.
function twinGables(){
  const {front:f,rear}=mass([-6536.59,-10219.29,-6544.72,-10222.88],8.58,5.77,2.58,buff,stoneSlate)
  door(f,0,green)
  for(let i=-4;i<4;i++){
    const x=(i+.5)*.23
    f.box(x,2.99-.32*x*x,.38,.23*Math.hypot(1,.64*x)+.025,.125,.85,pale,0,-Math.atan(.64*x))
  }
  for(const k of sides){
    const x=k*f.w/4
    f.beam(k*.71,2.31,.09,k*.71,2.81,.68,.061,iron)
    for(const y of [1.68,4.42]){
      f.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:1.29,height:1.64,lights:2,rows:4})
      f.box(x,y+.92,.049,1.68,.16,.15,oak)
    }
    const attic=crossGable(f,'attic-'+k,{x,z:.13,width:f.w/2,eaves:5.77,rise:2.58,depth:4.42,
      wall:material('ashlar',buff),cover:material('slate',stoneSlate),coping:stone})
    attic.opening({id:'mullions',kind:'casement',x:0,y:6.72,width:1.49,height:.99,lights:3,rows:2})
    pots(f,k*(f.w/2-.55),8.19,-4.29)
    sash(rear,x,4.43)
    if(k<0)door(rear,x,oak)
    else sash(rear,x,1.62)
  }
}

function frontage(){
  // Nos. 9–11 and 5, NHLE 1052853 and 1052852 respectively.
  const west=house([-6559.61,-10228.85,-6570.04,-10232.91],10.65,6.38,2.58,'ds ',3,0,buff,stoneSlate,2)
  marketBay(west,west.w/3)
  carriage([-6554.83,-10227.02,-6559.61,-10228.85],9.16,6.36,2.48)
  const east=house([-6544.72,-10222.88,-6554.83,-10227.02],9.04,6.14,2.59,' ds',2,0,render,slate,1)
  marketBay(east,-east.w/3)
  twinGables()
  const five=house([-6528.3,-10215.52,-6536.59,-10219.29],9.31,6.38,2.49,' p ',3,0,render,slate,2)
  for(const k of sides)marketBay(five,k*five.w/3,k<0)
  house([-6517.71,-10210.72,-6528.3,-10215.52],7.17,6.33,2.77,'dsg',3,0,stone,stoneSlate)
  // Nos. 6–8, NHLE 1203683, dated 1710. Early C19 bow on the west.
  house([-6501.79,-10203.18,-6517.71,-10210.72],11.24,9.11,2.61,'sdsdb',5,5,buff,stoneSlate,0,true)
  house([-6491.88,-10198.27,-6501.79,-10203.18],8.88,8.34,2.1,'gds',3,3,pale,slate,0,true)
  // 12–14 endowed pair with central doors (1281586), 16–18 stucco (1052875).
  house([-6479.97,-10193.1,-6491.14,-10197.88],8.17,6.19,2.55,'sddss',5,0,buff,slate,3,true)
  house([-6471.46,-10189.67,-6479.97,-10193.1],9.43,6.35,2.26,'gdg',3,0,render,slate,2)
  anciente()
  house([-6441.84,-10179.87,-6457.63,-10184.49],6.77,6.83,2.74,'gddg',4,0,stone,slate,3)

  // Side lane. No.24 (1203670), c.1770–80, five bays over shopfronts.
  const corner=house([-6420.45,-10174.21,-6435.1,-10177.72],13.32,9.54,2.99,'ggpgg',5,5,buff,slate,0,true)
  const side=corner.elevation('lane',face(corner,corner.w/2,-6.66,pi/2),{width:13.32})
  for(const x of [-4.44,0,4.44])for(const y of [1.62,4.91,8.02])sash(side,x,y)
  house([-6413.76,-10172.49,-6420.45,-10174.21],9.21,7.19,2.35,'gd',2,0,stone)
  // Cromwell House (1203664), paired bow and C17 roof. No.30 (1052873).
  house([-6405.3,-10170.43,-6413.76,-10172.49],7.89,6.35,2.9,'bb',2,0,stone,stoneSlate)
  house([-6399.11,-10169.28,-6405.3,-10170.43],7.65,6.68,2.43,'sd',2,0,render)
  house([-6393.62,-10168.27,-6399.11,-10169.28],6.58,6.51,2.67,'ds',2,0,pale)
  // 34 (1368020), 38–40 (1368019), 46–48 (1203659), 50 (1052872).
  house([-6387.78,-10167.04,-6393.62,-10168.27],9.78,6.93,2.33,'gd',2,0,buff)
  house([-6382.03,-10165.86,-6387.78,-10167.04],10.63,6.96,2.32,'sd',2,0,render)
  house([-6369.08,-10163.37,-6382.03,-10165.86],11.62,8.67,2.27,'gdgs',3,4,stone,slate,0,true)
  house([-6360.76,-10161.62,-6369.08,-10163.37],10.52,8.17,2.28,'gds',3,3,buff)
  house([-6349.78,-10159.14,-6360.76,-10161.62],9.19,5.95,2.99,'spsd',3,0,stone,stoneSlate,3)
  house([-6344.58,-10157.91,-6349.78,-10159.14],9.17,5.87,2.49,'sps',2,0,render)
}

// Narrow wings run back to the long garden strips on the OS plate.
// Keep a break at the lane west of No.24 and below the carriage arch.
function yard(ends,d,h,r,wall,roof){
  const {front:f,rear:back}=mass(ends,d,h,r,wall,roof,false,'yard')
  const w=f.w
  const n=Math.max(1,Math.round(w/4.6))
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(i===0||h<3.5)door(f,x,oak)
    else sash(f,x,1.54,1.01,1.27,2,3)
    // Smaller high-level lights on the outer walls of single-storey stores.
    if(h<=4.7&&w>6)back.opening({id:'yard-light-'+i,kind:'casement',x:-x,
      y:h-.96,width:1.07,height:.81,lights:2,rows:2,trim:material('paint',green)})
    if(h>4.7){
      sash(f,x,h-1.05,1.02,1.21,2)
      sash(back,-x,h-1.05,.99,1.22,2)
    }
  }
  if(h>4.7)pots(f,w/2-.61,h+r,-d/2)
}

function yards(g){
  for(const [a,b,A,B,d,h,r,roof] of [
    [-6562.2,-10218,-6563.97,-10204.9,3.91,4.72,1.64],
    [-6566.02,-10203.8,-6565.89,-10185.13,7.34,4.82,2.35],
    [-6551.55,-10214.3,-6555.1,-10200.53,5.91,4.72,1.69],
    [-6536.88,-10208.56,-6538.56,-10202.61,4.26,3.22,1.44,tile],
    [-6539.08,-10202.16,-6543.44,-10194.24,8.64,4.88,1.97],
    [-6527.58,-10203.55,-6531.84,-10189.11,5.77,3.31,1.47],
    [-6520.68,-10198.22,-6526.48,-10182.61,6.47,4.72,2.1],
    [-6514.11,-10194.83,-6517.96,-10186.66,3.43,3.31,1.38],
    [-6508.92,-10193.84,-6516.7,-10173.1,4.41,4.31,1.37,tile],
    [-6500.93,-10190.41,-6511.35,-10164.4,5.32,3.25,1.77],
    [-6482.59,-10182.62,-6485.18,-10173.46,5.71,5.1,2.51],
    [-6477.09,-10181.06,-6478.99,-10174.24,4.81,3.32,1.52,tile],
    [-6471,-10178.97,-6473.9,-10159.73,5.41,5.14,1.59,tile],
    [-6465.71,-10171.46,-6467.73,-10159.65,2.33,2.97,1.43],
    [-6458.13,-10169.12,-6459.35,-10160.54,3.08,4.54,1.97],
    [-6431.28,-10162.99,-6433.96,-10150.04,2.57,4.18,1.66],
    [-6415.31,-10161.49,-6415.41,-10147.26,3.52,4.01,1.34,tile],
    [-6418.83,-10162.65,-6419.22,-10155.68,3.36,4.81,1.79],
    [-6407.95,-10162.19,-6408.07,-10152.45,6.92,3.37,1.62],
    [-6392.9,-10155.07,-6390.7,-10148.77,5.36,5.87,1.78],
    [-6376.21,-10143.54,-6371.97,-10144.21,7.85,3.98,1.51],
    [-6362.63,-10151.45,-6358.95,-10136.1,2.86,4.31,1.29],
    [-6350.62,-10135.85,-6340.28,-10135.82,3.19,3.24,1.51,tile]
  ])yard([a,b,A,B],d,h,r,stone,roof??slate)
  for(const ends of [[-6553.17,-10141.61,-6547.58,-10141.68],[-6541,-10140.3,-6528,-10141.1],
    [-6506.21,-10142.71,-6498,-10144],[-6497,-10145,-6484,-10147],[-6483,-10148,-6473,-10149],
    [-6469.3,-10148.91,-6463.84,-10149.56]])
    yard(ends,4.7,3.18,1.48,buff,stoneSlate)

  yard([-6495.15,-10187.79,-6497.85,-10180.86],3.84,3.56,1.75,buff,tile)
  yard([-6490.9,-10186.31,-6492.87,-10182.45],7.16,4.92,1.76,stone,slate)
  yard([-6464.04,-10168.91,-6459.84,-10167.56],4.71,3.24,1.46,buff,slate)
  yard([-6464.95,-10162.3,-6459.98,-10160.67],4.45,3.15,1.51,buff,stoneSlate)
  yard([-6548,-10144.9,-6544.53,-10144.91],11.13,3.44,1.74,buff,stoneSlate)
  yard([-6541.22,-10145.2,-6537.11,-10145.33],10.41,4.92,1.82,buff,slate)
  yard([-6537,-10145.95,-6533.4,-10145.97],5.4,3.21,1.32,buff,tile)
  yard([-6533.16,-10145.98,-6528.14,-10146.2],6.76,4.32,1.84,stone,stoneSlate)
  yard([-6527.64,-10141.5,-6521.7,-10141.77],8.13,4.86,1.84,buff,stoneSlate)
  yard([-6565.92,-10180.84,-6558.46,-10181.07],3.75,3.12,1.23,stone,tile)

  yard([-6397.67,-10158.81,-6398.04,-10155.28],4.32,3.85,1.62,buff,slate)
  yard([-6472.72,-10150.2,-6469.85,-10150.73],5.41,3.22,1.56,buff,tile)
  yard([-6463.41,-10149.3,-6457.77,-10149.93],3.66,3.07,1.45,stone,slate)
  yard([-6514.32,-10142.71,-6509.72,-10142.88],5.22,3.37,1.66,stone,tile)

  // OS SP 4416. The PH faces the bend opposite the through lane.
  // Keep the alley behind the eastern gardens and gaps between sheds.
  yard([-6501.06,-10148.9,-6501.58,-10156.75],3.54,4.9,1.64,buff,slate)
  yard([-6498.2,-10150.1,-6493.1,-10150.6],5.9,3.1,1.71,stone,tile)
  yard([-6485.2,-10153.1,-6474.2,-10154.1],6.8,4.92,1.88,stone,stoneSlate)
  yard([-6379.21,-10142.92,-6380.88,-10154.47],4.28,4.13,1.56,buff,slate)
  // The long wing widens below the dogleg, stopping at the lane range.
  yard([-6391.12,-10148,-6389.32,-10138.38],4.81,3.22,1.58,buff,slate)
  yard([-6389.32,-10138.38,-6386.31,-10124.63],5.57,3.47,1.72,stone,slate)
  yard([-6385.71,-10120.98,-6381.43,-10121.34],3.84,3.12,1.34,buff,tile)
  yard([-6453.14,-10130.76,-6446.1,-10131.69],4.13,3.31,1.32,buff,slate)
  yard([-6364.37,-10130.13,-6359.02,-10131.24],3.4,3.17,1.32,stone,tile)
  yard([-6353.71,-10135.81,-6350.54,-10136.21],6.39,3.61,1.69,stone,slate)

  parcel([[-6569,-10234],[-6518,-10216],[-6443,-10185],[-6442,-10177],[-6520,-10211],[-6570,-10230]],gravel)
  parcel([[-6439,-10183],[-6382,-10169],[-6340,-10164],[-6344,-10158],[-6408,-10170],[-6438,-10177]],gravel)
  gardens(g)
}

// SP4416 NW/NE, High Street to the lane behind the PH. Parcel boundaries
// follow the plotted bends. Wall versus hedge, garden planting and gravel
// are inferred. Leave access to the yards at the ends of the divisions.
function gardens(g){
  parcel([[-6566,-10180],[-6535,-10179],[-6540,-10157],[-6566,-10147]],lawn)
  parcel([[-6528,-10178],[-6511,-10162],[-6513,-10148],[-6538,-10157]],pasture)
  parcel([[-6433,-10149],[-6414,-10144],[-6414,-10119],[-6433,-10118]],lawn)
  parcel([[-6412,-10143],[-6398,-10146],[-6395,-10119],[-6412,-10120]],pasture)
  parcel([[-6456,-10174],[-6445,-10171],[-6447,-10154],[-6461,-10151]],gravel)
  parcel([[-6358,-10135],[-6339,-10135],[-6340,-10122],[-6356,-10120]],clay)
  dryWall([[-6556.7,-10197],[-6556.4,-10174],[-6557.72,-10138.7]],1.38)
  dryWall([[-6546.4,-10185.3],[-6547.59,-10157.16]],1.22)
  villageHedge([[-6531.9,-10180.1],[-6536.21,-10159.81]],1.26)
  villageHedge([[-6521.86,-10179.34],[-6525.86,-10159.63],[-6533.1,-10153.24]],1.07)
  dryWall([[-6512.08,-10166.42],[-6518.8,-10155.91],[-6520.9,-10140.82]],1.29)
  villageHedge([[-6490.85,-10180.94],[-6497.11,-10158.11]],1.34)
  dryWall([[-6482.1,-10172.1],[-6485.74,-10160.52]],1.58)
  dryWall([[-6438.26,-10160.2],[-6438.17,-10148.55],[-6439.3,-10109.31]],1.54)
  villageHedge([[-6427.3,-10148.54],[-6430.11,-10118.57]],1.37)
  dryWall([[-6412.2,-10144.5],[-6412.09,-10108.4]],1.39)
  villageHedge([[-6404.71,-10145.5],[-6401.1,-10117.73]],1.14)
  dryWall([[-6347.98,-10129.36],[-6347.29,-10120.14]],1.21)
  for(const [x,z,h] of [
    [-6562,-10165,7.2],[-6551,-10177,6.4],[-6550.77,-10158,5.1],[-6540,-10167,7.4],
    [-6529,-10172,5.2],[-6516,-10152,5.7],[-6501,-10164,5.12],[-6479,-10163,4.9],
    [-6424,-10141,6.32],[-6422,-10125,6.87],[-6408,-10131,5.72],[-6354,-10127,4.86]
  ])broadleaf(g,x,z,h)
}

// South of the PH the OS shows a second block around open courts.
// The shallow ranges along the southern boundary are provisional stores.
// Where plot divisions disappear under lettering, the roof breaks are estimates.
function backLanes(){
  // Long shallow terrace below the churchyard, divided at the OS cross walls.
  house([-6574.4,-10124.92,-6587.5,-10126.1],7.16,5.87,2.62,'sdds',4,0,buff,stoneSlate)
  house([-6557.8,-10123.45,-6574.4,-10124.92],7.04,5.74,2.48,'dssssd',6,0,stone,stoneSlate)
  house([-6545.3,-10122.37,-6557.8,-10123.45],6.71,5.91,2.51,'sdsd',4,0,stone,slate)
  house([-6533.8,-10121.35,-6545.3,-10122.37],6.48,5.68,2.45,'dssd',4,0,buff,slate)

  house([-6504.6,-10134.25,-6514.9,-10132.7],8.6,5.48,2.58,'dss',3,0,buff,stoneSlate)
  house([-6495.4,-10135.49,-6504.6,-10134.25],7.3,5.89,2.33,'sds',3,0,render)
  house([-6482.2,-10138.34,-6495.4,-10135.49],6.94,6.03,2.1,'sdds',4,0,stone,slate,2)
  house([-6467.1,-10140.98,-6482.2,-10138.34],6.02,5.63,2.49,'dssds',5,0,buff,stoneSlate)
  yard([-6460.81,-10142.19,-6467.1,-10140.98],5.61,3.24,1.64,stone,tile)
  house([-6446.2,-10143.13,-6460.2,-10142.31],7.26,5.84,2.34,'sdsds',4,0,stone)
  yard([-6504.63,-10110.04,-6505.71,-10118.41],3.96,4.87,2.11,stone,stoneSlate)
  yard([-6506.9,-10106.7,-6494.32,-10105.83],3.29,3.21,1.49,stone,slate)
  yard([-6490.2,-10105.3,-6483.7,-10105.2],4.13,3.4,1.36,stone,tile)
  yard([-6476.9,-10104.65,-6469.4,-10105.2],11.65,5.14,2.15,buff,slate)
  yard([-6473.32,-10116.78,-6474.12,-10126.62],3.35,3.12,1.51,stone,tile)
  yard([-6469.4,-10103.17,-6453.8,-10104.1],7.97,3.63,1.71,stone,stoneSlate)
  yard([-6454.91,-10126.41,-6455.45,-10134.1],4.33,3.34,1.32,buff,slate)
  yard([-6449.9,-10106.8,-6450.1,-10117.1],3.55,4.83,1.54,stone,slate)

  // Turn onto Oxford Street, then step down into the courtyard buildings.
  house([-6336.62,-10145.4,-6341.02,-10153.08],6.16,5.91,2.52,'dssds',5,0,buff,stoneSlate)
  house([-6331.46,-10136.36,-6336.62,-10145.4],6.21,5.72,2.37,'sds',3,0,stone)
  yard([-6325.98,-10126.61,-6331.46,-10136.36],6.5,4.93,2.21,stone,stoneSlate)
  yard([-6338.7,-10135.37,-6347.7,-10135.45],5.4,3.3,1.8,stone,tile)
  yard([-6362.67,-10136.16,-6366.82,-10151.84],4.22,4.88,1.97,stone,slate)

  yard([-6385.5,-10112.2,-6375.4,-10112.92],8.71,4.98,2.11,buff,slate)
  yard([-6388.8,-10119.34,-6385.7,-10119.57],4.82,3.13,1.52,stone,tile)
  for(const [a,b,A,B,d,h,r,cover] of [
    [-6433.27,-10109.6,-6422,-10109.9,6.88,3.1,1.58,slate],
    [-6422,-10109.9,-6413.2,-10110.5,8.09,4.81,1.94,stoneSlate],
    [-6402.2,-10111.2,-6395.6,-10111.6,4.43,3.2,1.47,tile],
    [-6395.6,-10111.6,-6385.6,-10112.2,7.12,5.03,2.11,slate],
    [-6375.1,-10113.1,-6365.3,-10113.6,6.83,4.74,1.92,stoneSlate],
    [-6373.07,-10121.43,-6375.18,-10129.47,3.68,3.23,1.41,tile],
    [-6365.3,-10113.6,-6359.5,-10113.9,5.08,3.17,1.39,slate],
    [-6359.5,-10113.9,-6341.3,-10115.2,4.64,3.09,1.63,stoneSlate],
    [-6339.5,-10116.1,-6329.9,-10120.3,5.2,3.16,1.52,slate]
  ])yard([a,b,A,B],d,h,r,stone,cover)
}

// OS 25-inch SP 4416, south side of Rectory Lane. Leave the allotments
// between the long western court and County Police Station unbuilt.
// A. Saint, Three Oxford Architects, Oxoniensia 1970, Wilkinson catalogue
// (1862–3 Woodstock, QSE 4 and 14): stone, simplified executed frontage.
// Wings follow the OS steps. Bay counts, entrance and ridge heights inferred.
function rectoryLane(g){
  const station=house([-6322.14,-10111.34,-6335.8,-10110.08],5.93,6.68,2.97,'ssdss',5,0,buff,slate)
  station.box(0,3.28,.06,station.w,.16,.24,pale)
  yard([-6334.8,-10098.84,-6334.15,-10089.99],6.52,4.98,2.33,stone,slate)
  house([-6309.66,-10113.1,-6318.02,-10112.1],5.31,6.37,2.61,'dss',3,0,buff,slate)
  // Crossed rectangle on the plate. The cover is mapped, the segmental
  // profile and roof height inferred. Both ends open into the court route.
  const gateway=[-6318.02,-10112.1,-6322.14,-10111.34]
  const frame=run(...gateway),spec=specification(gateway,5.08,3.86,1.74,buff,slate,'court')
  const model=building(frame,{...spec,width:frame.w})
  gateTower(model,frame,{...spec,radius:1.45,spring:2.57,rise:.65})
  pitch(frame,0,spec.eaves,-spec.depth/2,frame.w,spec.depth,spec.roof.rise,spec.roof.cover,spec.wall)
  path([frame.point(0,1.5),frame.point(0,-10.5)],2.69)
  yard([-6317.74,-10106.66,-6316.59,-10093.38],5.06,4.8,2.23,stone,slate)
  yard([-6311.4,-10107.04,-6310.64,-10099.63],3.84,3.4,1.59,buff,slate)
  parcel([[-6335,-10109],[-6306,-10112],[-6304,-10088],[-6333,-10086]],gravel)

  house([-6487.89,-10098.37,-6503.44,-10098.71],5.22,5.79,2.48,'sdssds',6,0,stone,stoneSlate)
  yard([-6508.16,-10098.74,-6518.92,-10098.8],11.61,3.12,1.89,buff,slate)
  yard([-6503.69,-10098.72,-6507.72,-10098.74],10.29,3.18,1.22,buff,tile)
  yard([-6519.78,-10078.16,-6518.91,-10071.11],5.65,3.12,1.56,stone,tile)
  yard([-6469.18,-10094.41,-6475.87,-10094.3],4.1,3.47,1.26,buff,slate)
  yard([-6444.72,-10097.67,-6453.7,-10096.22],4.04,4.81,1.87,buff,slate)
  yard([-6438.82,-10097.63,-6443.62,-10096.25],3.18,3.14,1.47,stone,tile)
  yard([-6518.66,-10070.78,-6518.16,-10065.37],3.81,3.07,1.38,stone,tile)
  yard([-6529.54,-10105.8,-6534.19,-10104.27],4.77,3.2,1.44,stone,slate)
  // The southern orchard is the four printed trees inside the borough
  // boundary. The allotments continue east to the police yard. The OS
  // does not give the individual bed widths or crops.
  dryWall([[-6345.97,-10105.69],[-6343.74,-10084.18],[-6304.22,-10088.84],[-6305.45,-10110.12]],1.61)
  dryWall([[-6336.16,-10109.37],[-6345.97,-10105.69]],1.19)
  dryWall([[-6518.44,-10085.67],[-6485.32,-10089.45]],1.32)
  villageHedge([[-6512.43,-10064.89],[-6509.74,-10045.04]],1.33)
  villageHedge([[-6436.64,-10092.08],[-6431.37,-10054.18]],1.19)
  villageHedge([[-6464.68,-10050.07],[-6469.2,-10079.26],[-6467.86,-10083.22],[-6436.32,-10087.39]],1.21)
  parcel([[-6468.94,-10082.34],[-6436.64,-10087.3],[-6431.37,-10054.18],[-6464.68,-10050.07]],lawn)
  for(const [x,z,h] of [[-6457.48,-10077.96,6.56],[-6441.5,-10079.43,6.1],
    [-6456.7,-10063.41,6.85],[-6440.4,-10065.12,6.68]])standard(g,x,z,h,'orchard',{spread:.7})
  for(const [x,z,h] of [[-6566.84,-10103.06,7.25],[-6550.63,-10103.6,7.86],
    [-6566.3,-10089.25,6.88],[-6549.7,-10089.96,8.05]])broadleaf(g,x,z,h,true)
  parcel([[-6435,-10095],[-6347,-10106],[-6342,-10064],[-6430,-10054]],pasture)
  for(let i=0;i<11;i++){
    const x=-6434+7.8*i,z=-10093-.96*i
    parcel([[x,z],[x+6.4,z-.78],[x+10.86,z+35.6],[x+4.46,z+36.38]],i%3===1?lawn:clay)
  }
  path([[-6435,-10096],[-6347.98,-10106.4]],1.37)
  villageHedge([[-6464.64,-10050.12],[-6377.14,-10060.05],[-6282.26,-10070.66],[-6259.31,-10077.3]],1.25)
}

// OS 25-inch SP447165, Almshouses by BM 328.9. Caroline Court, 1797.
// Historic England research record 1013334 and Land East of Park View,
// Woodstock ES, Technical Appendix C1 Gazetteer LB8. Five entrances before
// the 1969 conversion. Omit the later rear wing. Sash divisions, heights,
// roof stacks, east outbuilding use and the gate's open position inferred.
function almshouses(){
  const source='OS SP447165, Caroline Court. Historic England 1013334, Park View ES Gazetteer LB8'
  const centre=8.47,step=.79
  function range(id,from,to,depth,eaves,rise){
    const frame=run(...from,...to),half=frame.w/2,u=centre/2
    const outline=id==='main'?[[-half,0],[-u,0],[-u,step],[u,step],[u,0],[half,0],
      [half,-depth],[-half,-depth]].map(point=>frame.survey(...point)):undefined
    return hippedRange({id:'woodstock/almshouses-'+id,period:1905,source,
      inferred:'Heights, openings at rear, sash divisions and roof stacks',
      from,to,depth,eaves,wall:material(id==='main'?'ashlar':'rubble',buff),
      roof:{kind:'hipped',rise,cover:slate},outline},frame)
  }
  const left=[-6268.5,-10086.65],right=[-6295.5,-10106.55]
  const {front,rear,model}=range('main',left,right,3.64,6.36,1.65)
  const w=front.w
  const middle=projection(model,'centre',face(front,0,step),{
    width:centre,base:-1.3,top:6.36,depth:step,wall:material('ashlar',buff)})
  middle.block(0,-step/2,centre,step)
  middle.box(0,6.23,-.37,centre+.22,.26,1.06,trim)
  middle.box(0,6.45,-.48,centre+.23,.12,1.27,slate,0,0,-.24)
  for(let i=-4;i<=4;i++){
    const central=Math.abs(i)<=1,f=central?middle:front
    const x=central?i*centre/3:Math.sign(i)*(centre/2+(Math.abs(i)-1.5)*(w-centre)/6)
    sash(f,x,4.72,1.15,1.58,3,4)
    sash(rear,-x,4.55,1.06,1.42,3,4)
    if(!central&&Math.abs(i)!==3){
      sash(f,x,1.61,1.23,1.75,3,4)
      sash(rear,-x,1.62,1.09,1.61,3,4)
      continue
    }
    door(f,x,green)
    if(!central){
      f.box(x,2.63,.081,.28,.36,.24,pale)
      f.cyl(x,3.26,.076,.345,.345,.14,pale,20,0,pi/2)
      door(rear,-x,oak)
    }else{
      f.box(x,2.74,.071,1.55,.28,.21,pale)
      for(let j=-7;j<=7;j++)f.box(x+j*.094,2.74,.183,.029,.19,.04,stone)
      f.box(x,2.93,.14,1.76,.13,.39,trim)
    }
  }
  middle.box(0,3.43,.065,2.25,.81,.15,pale)
  const lines=['THESE ALMSHOUSES','WERE BUILT AND ENDOWED','BY CAROLINE DUCHESS','OF MARLBOROUGH','A.D. MDCCXCVII']
  lines.forEach((text,i)=>middle.sign(text,0,3.69-i*.13,.15,text.length*.078,.128,pale,iron))
  for(const k of sides)pots(front,k*8.38,7.89,-1.82,3,stone)

  const west=[-6298.8,-10109.01]
  const out=range('west',west,[-6302.87,-10112.05],3.36,2.99,1.34)
  for(const k of sides){
    out.front.opening({id:'casement-'+k,x:k*1.27,y:1.56,width:1.08,height:1.21,kind:'casement',lights:2,rows:3})
    out.left.door({id:'door-'+k,x:k*.73,width:.92,height:2.15,paint:oak,trim:pale})
  }
  const gate=run(...right,...west)
  yardGate(gate,{clear:1.71,pier:.38,height:1.62,wall:material('rubble',stone),cap:buff,leaves:false})
  for(let i=0;i<8;i++)gate.box(-.91,.79,-.31-i*.208,.077,1.47,.2,oak)
  gate.obstacle(-.91,-1.04,.09,1.66)
  const east=range('east',[-6260.1,-10080.46],[-6265.05,-10084.1],3.31,3.18,1.27)
  door(east.front,-1.2,oak)
  sash(east.front,1.31,1.54,1.07,1.23,2,3)
}

export function woodstockSouth(g){
  frontage()
  yards(g)
  backLanes()
  rectoryLane(g)
  almshouses()
}
