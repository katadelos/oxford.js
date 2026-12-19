import {run,face,shell,pitch,passage,wall,door,sash,opening,pediment,arch,stack,sides,pi,trim,slate} from '../central/highSouthStone.js'
import {parcel,gravel,clay,path} from '../../landscape/cover.js'

// Witney, c. March 1905. NLS OS 25-inch SP 3509
// and SP 3510. Divisions read across the street from the facing plot;
// EA 1 m DSM/DTM E434500–436700 N206800–211000 for ridge directions
// and heights. The C20 shop fascias are omitted. Unidentified shops,
// most yard uses, exact glazing and the colours are conjectural.
const stone='#c4b296',ash='#cdbb9c',wash='#e0d7bf',lime='#e7e1cf',ochre='#c6ac85'
const tile='#847866',red='#8d6047',brick='#925a45',wood='#50352a',green='#264739'
const lead='#606268',cream='#e8e0cc',glass='#324049',brass='#d0b174',iron='#343330'

function shop(f,x,w,colour,bay=false){
  const depth=bay?.69:.28,width=w-(bay?1.16:0)
  const p=face(f,x,depth)
  p.box(0,.24,-depth/2,width,.88,depth+.03,colour)
  p.box(0,1.79,0,width,2.2,.085,glass)
  const count=Math.max(2,Math.round(width/.93))
  for(let i=0;i<=count;i++){
    const u=width*(i/count-.5)
    p.box(u,1.78,.075,.059,2.27,.087,colour)
    if(i===0||i===count){
      p.box(u,1.5,.06,.14,3.14,.19,colour)
      p.box(u,2.98,.1,.24,.2,.28,trim)
    }
  }
  for(const y of [.65,2.54,2.93])p.box(0,y,.078,width,.078,.11,colour)
  if(bay)for(const k of sides){
    const side=face(p,k*(width/2+.258),-.32,k*.89)
    side.box(0,.29,0,.91,.84,.18,colour)
    opening(side,0,1.8,.69,2.09,1,1,colour)
  }
  f.box(x,3.09,depth/2,w+.13,.43,depth+.21,colour)
  f.box(x,3.36,depth/2,w+.34,.15,depth+.48,trim)
}

function attic(f,x,h,c,w=1.57){
  const d=face(f,x,-.6)
  d.box(0,h+.56,-.81,w,1.34,1.65,c)
  opening(d,0,h+.58,w-.35,1,2,1,cream)
  pitch(face(d,0,-.88,pi/2),0,h+1.24,0,2.13,w+.15,.56,tile,c)
}

// Each row gives a front from left to right, then depth, eaves,
// ridge rise, bay order (sash, door, display, bay), wall and roof.
function range(ends,d,h,r,bays,c,roof,attics=[],colour=green){
  const f=run(...ends)
  const back=bays.includes('g')?yardEntrance(f,d,h,r,bays,c,roof):shell(f,d,h,r,c,roof)
  const step=f.w/bays.length,third=h>7.5
  for(let i=0;i<bays.length;i++){
    const x=(i+.5)*step-f.w/2,w=Math.min(1.39,step*.56)
    if(third)sash(f,x,h-1.19,w,1.48,3)
    sash(f,x,third?4.76:h-1.24,w,1.74,3)
    if(bays[i]==='d')door(f,x,1.12,2.61,colour)
    if(bays[i]==='s')sash(f,x,1.76,w+.1,1.97,3)
    if(bays[i]==='b'||bays[i]==='w')shop(f,x,step-.27,colour,bays[i]==='b')
    opening(back,x,h-1.34,w,1.43,2,1)
    if(bays[i]==='g')continue
    if(i===0)door(back,-x,.96,2.27,wood)
    else opening(back,-x,1.58,w,1.33,2,1)
  }
  if(third)f.box(0,3.56,.045,f.w,.16,.26,trim)
  if(c===wash||c===ash)for(let x=.22-f.w/2;x<f.w/2;x+=.51)f.box(x,h-.34,.14,.19,.26,.32,trim)
  for(const u of attics)attic(f,u*f.w,h,c)
  stack(f,-f.w/2+.81,h+r-.45,-d/2,3,brick)
  if(f.w>13.2)stack(f,f.w/2-.81,h+r-.45,-d/2,2,stone)
  return f
}

function clock(f,y,z,r){
  f.cyl(0,y,z,r+.12,r+.12,.18,trim,32,0,pi/2)
  f.cyl(0,y,z+.1,r,r,.09,'#2a3639',32,0,pi/2)
  for(let j=0;j<12;j++){
    const t=j*pi/6
    f.box(.8*r*Math.sin(t),y+.8*r*Math.cos(t),z+.16,.044,.17*r,.048,brass,0,-t)
  }
  for(const [x,v] of [[-.42,.29],[.53,.48]])f.beam(0,y,z+.18,r*x,y+r*v,z+.18,.057,brass)
}

// Corn Exchange, 1863, NHLE 1289140. Geograph 7194449 viewed from
// the west: stepped quoins, balcony, central pediment and open gable.
// The clock hands and carving are interpretative.
function exchange(){
  const f=run(-15382.91,-3142.58,-15381.13,-3129.25)
  const w=f.w
  f.block(0,-5.13,w,10.26)
  f.box(0,4.07,-5.13,w,10.13,10.26,stone)
  pitch(face(f,0,-5.13,pi/2),0,9.03,0,10.26,w,2.05,slate,stone)
  for(const [y,h,z] of [[.45,.56,.32],[4.45,.27,.28],[9,.29,.51],[9.49,.68,.21],[9.86,.21,.42]]){
    f.box(0,y,.05,w+.22,h,z,trim)
  }
  for(let i=0;i<26;i++)f.box((i-12.5)*.5,8.76,.25,.19,.23,.43,trim)
  for(const k of sides){
    for(let i=0;i<20;i++)f.box(k*(w/2-.39),.62+i*.412,.09,.86,.369,.36,ash)
    const x=k*3.83
    opening(f,x,2.37,2.28,2.62,3,1,cream)
    arch(f,x,3.62,1.47,.33,.2,.31,trim)
    for(let j=-4;j<=4;j++)f.box(x+j*.316,3.91-.014*j*j,.19,.282,.54,.43,ash,0,-j*.054)
    for(const j of sides)for(let i=0;i<6;i++)f.box(x+j*1.31,1.24+i*.415,.11,.36,.38,.39,ash)
    f.beam(k*1.68,3.68,.19,k*1.68,4.44,1.12,.36,trim)
    f.ball(k*1.68,4.16,.62,.33,.38,.47,ash)
    f.box(k*1.72,5.06,.99,.49,.98,.53,trim)
    f.ball(k*1.72,5.81,.99,.23,.26,.23,ash)
  }
  for(const x of [-3.83,0,3.83]){
    opening(f,x,6.6,1.57,2.42,2,1,cream)
    f.box(x,8.04,.24,2.29,.21,.55,trim)
    for(const k of sides)f.box(x+k*.85,7.84,.16,.23,.36,.46,trim)
  }
  arch(f,0,8.16,1.19,.55,.2,.19,trim)
  door(f,0,1.95,2.66,wood)
  f.cyl(0,2.55,.11,.98,.98,.14,glass,24,0,pi/2)
  arch(f,0,2.56,1.17,1.19,.28,.34,trim)
  for(let i=-3;i<=3;i++)f.beam(0,2.55,.22,.98*Math.sin(i*pi/8),2.55+.98*Math.cos(i*pi/8),.22,.05,cream)
  f.box(0,4.57,.56,4.47,.28,1.38,trim)
  f.box(0,5.41,1,3.81,.15,.31,trim)
  for(let i=-6;i<=6;i++)f.beam(i*.227,4.7,1,(i+(i%2===0?.6:-.6))*.227,5.4,1,.105,trim)
  f.box(0,10.49,-.13,3.12,1.74,.79,ash)
  pediment(f,0,11.32,3.32,.79,trim)
  clock(f,10.47,.38,.61)
  for(const k of sides){
    f.ball(k*1.58,11.64,.05,.19,.21,.19,stone)
    f.beam(k*1.53,10.63,.06,k*2.61,9.81,.06,.35,ash)
    const side=face(f,k*w/2,-5.13,k*pi/2)
    for(const x of [-2.36,2.25])opening(side,x,6.51,1.33,2.43,2,1)
  }
  const hall=face(f,6.1,-23.78,pi/2)
  hall.w=26.96
  shell(hall,12.2,5.56,3.31,stone,slate)
  for(let i=-2;i<=2;i++)opening(hall,i*5.28,3.14,1.93,2.93,3,2)
}

// 13 Market Square heritage statement, November 2025, p.11 figs 9–11.
// 1876 OS, Gazette 11 March 1905 (E. F. Hicks) and 1900s market
// photograph looking east. The drug stores fascia is visible to the
// right of 13. No.13 NHLE 1213293, No.15 NHLE 1213294.
function marketEast(){
  // Cross Keys, NHLE 1213291. Preserve the narrow gap at its north end.
  const keys=range([-15402.54,-3230.1,-15399.03,-3214.36],8.6,5.98,2.78,'ssdsss',stone,tile,[],wood)
  keys.sign('CROSS KEYS',-1.29,3.33,.17,4.16,.51,green,cream)
  range([-15395.49,-3214.04,-15392.62,-3200.56],9.18,7.98,2.53,'wdss',wash,slate,[],wood)
  range([-15392.62,-3200.56,-15391.08,-3191.65],7.7,6.68,3.21,'dsb',ash,tile,[-.23,.23])
  range([-15391.02,-3191.65,-15389.79,-3181.73],12.38,6.62,3.15,'wdw',stone,tile,[-.26,.27],wood)
  const hicks=range([-15389.61,-3181.6,-15388.82,-3173.59],11.63,6.59,3.52,'dw',wash,tile,[-.23,.22],wood)
  hicks.sign('E. F. HICKS',hicks.w/4,3.09,.273,3.21,.34,wood,cream)
  const drugs=range([-15387.68,-3173.4,-15386.13,-3164.41],11.97,6.56,3.26,'wwd',ochre,tile,[-.26,.26],green)
  drugs.sign('WITNEY DRUG STORES',0,6.11,.21,8.58,.58,green,cream)
  range([-15386.13,-3164.41,-15384.77,-3155.44],10.42,6.33,3.12,'bds',stone,tile,[0])
  range([-15384.73,-3154.65,-15383.19,-3148.84],13.84,6.27,2.77,'sd',wash,slate,[],wood)
  // OS crosses either side of the exchange. The covered passages
  // remain open at ground level. Upper rooms and arches inferred.
  for(const [a,b,A,B,d] of [
    [-15383.67,-3148.44,-15382.93,-3142.7,8.51],
    [-15381.11,-3129.12,-15380.44,-3124.13,7.26]
  ]){
    const gate=run(a,b,A,B)
    passage(gate,d,5.93,1.85,2.65,.63,ochre)
    pitch(gate,0,5.93,-d/2,gate.w,d,2.19,tile,ochre)
    sash(gate,0,4.52,1.35,1.67,3)
  }
  exchange()
  range([-15381.13,-3123.35,-15380.22,-3115.84],9.51,6.13,2.66,'ds',ochre,tile,[],green)
  range([-15380.22,-3115.84,-15378.69,-3104.76],10.47,6.29,2.73,'ssds',wash,tile,[-.28,.28])
  range([-15378.69,-3104.76,-15376.38,-3090.03],15.31,7.91,2.78,'sdsss',ash,slate)
  // Crown Lane exits beneath the upper rooms. Arch moulding inferred.
  const crown=run(-15376.38,-3090.03,-15374.69,-3078.42)
  passage(crown,10.43,7.44,1.91,2.73,.66,stone)
  pitch(crown,0,7.44,-5.215,crown.w,10.43,2.91,tile,stone)
  for(const u of [-3.78,0,3.78]){
    sash(crown,u,6.18,1.37,1.62,3)
    if(u)sash(crown,u,1.76,1.41,1.73,3)
  }
  stack(crown,4.83,9.83,-5.2,3,brick)
}

// The west side reads from Corn Street north towards the post office.
// Marlborough Hotel NHLE 1213446, Batt House 1289128, Nos. 8–12
// 1213413 and 1213430, Post Office 1213352. Plate-glass bays and
// banking doors are approximate where the listing describes C20 work.
function marketWest(){
  const draper=range([-15426.6,-3080.64,-15426.88,-3102.08],13,8.63,2.91,'wwdww',wash,slate,[],wood)
  for(let i=0;i<36;i++)draper.box((i-17.5)*.57,3.12,.287,.143,.16,.051,brass,0,pi/4)
  const end=face(draper,-draper.w/2,-6.5,-pi/2)
  for(const x of [-4,0,4]){
    shop(end,x,3.7,wood)
    for(const h of [4.69,7.24])sash(end,x,h,1.18,1.65)
  }
  range([-15426.8,-3102.18,-15427.26,-3111.71],13.16,8.13,2.16,'sds',ash,slate)
  const hotel=range([-15427.51,-3111.85,-15428.71,-3135.13],11.17,8.67,2.81,'bdsss',stone,slate,[],wood)
  hotel.sign('MARLBOROUGH HOTEL',0,3.56,.19,7.41,.57,wood,cream)
  hotel.ball(-4.63,6.12,.19,.52,.64,.16,trim)
  range([-15428.64,-3135.81,-15427.93,-3146.78],9.24,7.82,2.78,'ssd',wash,tile)
  range([-15428,-3146.78,-15428.3,-3154.24],8.57,8.91,3.17,'sd',ash,tile)
  range([-15429.57,-3154.48,-15429.61,-3163.92],11.94,8.82,3.28,'sds',stone,tile)
  range([-15429.62,-3163.92,-15430.36,-3180.03],10.5,6.27,2.74,'wsds',wash,tile,[-.28,.28],green)
  const batt=range([-15430.4,-3180.03,-15430.43,-3196.06],10.73,8.82,3.06,'ssdss',ash,tile)
  pediment(batt,0,3.04,2.59,.61)
  for(const k of sides)batt.box(k*.94,1.64,.21,.24,3.05,.42,trim)
  range([-15430.37,-3196.06,-15430.43,-3204.97],9.34,6.28,2.32,'wd',wash,slate)
  range([-15430.43,-3204.97,-15430.1,-3210.38],7.57,6.49,2.49,'db',lime,tile)
  range([-15430.1,-3210.38,-15429.64,-3220.54],9.77,6.45,2.95,'bdw',ash,slate,[],wood)
  range([-15429.64,-3220.54,-15429.49,-3227.87],8.8,5.79,2.45,'bd',wash,slate)
  const post=range([-15429.47,-3229.28,-15429.13,-3248.56],12.42,7.37,3.41,'ssdss',ash,tile,[-.38,.38])
  pediment(post,0,7.63,11.54,2.49)
  post.cyl(0,8.36,.27,.74,.74,.12,glass,20,0,pi/2)
  post.box(0,7.93,.36,2.17,.84,.1,trim)
  for(const k of sides){
    opening(post,k*1.18,1.84,.54,1.84,1,2)
    opening(post,k*1.18,5.91,.55,1.58,1,1)
  }
  arch(post,0,2.69,.71,.68,.21,.16)
  post.sign('POST OFFICE',0,3.88,.22,4.08,.52,green,cream)
}

// Nos. 1–5 High Street. NHLE 1213224 and British Listed Buildings
// 101213224-102453, looking towards the twin return gables. The
// mullions and finials survive; lower commercial glazing is inferred.
function crossGables(){
  const f=run(-15420.27,-3256.08,-15412.34,-3279.03)
  shell(f,9.74,6.36,3.81,stone,tile)
  for(const [i,x] of [-9.7,-5.15,-.63,3.83,8.73].entries()){
    const w=i===4?5.25:4.41
    const g=face(f,x,-2.21,pi/2)
    pitch(g,0,6.36,0,4.71,w,3.86,tile,stone)
    for(const k of sides)f.beam(x+k*w/2,6.4,.24,x,10.36,.24,.22,trim)
    f.cyl(x,10.42,.21,.1,.19,.54,trim,8)
    f.ball(x,10.77,.21,.137,.173,.137,trim)
    opening(face(f,x,.23),0,7.26,1.39,1.39,2,1)
    opening(f,x,4.61,2.36,1.64,3,1)
    f.box(x,5.64,.17,2.97,.17,.41,trim)
    if(i===2)door(f,x,1.3,2.41,wood)
    else shop(f,x,w-.34,i<2?wood:green)
  }
  const end=face(f,-f.w/2,-4.87,-pi/2)
  for(const k of sides){
    const x=k*2.37
    pediment(end,x,6.32,4.82,3.81,stone)
    opening(face(end,0,.31),x,7.46,1.42,1.51,2,1)
    opening(end,x,4.6,2,1.61,3,1)
    shop(end,x,4.02,wood)
  }
  stack(f,4.11,10.04,-4.83,4,stone)
}

// The former Field House, No.33, NHLE 1213221. Timber porch and
// sash spacing after British Listed Buildings 101213221-103585.
// The OS Congregational chapel itself stands back in a separate yard.
function fieldHouse(){
  const f=run(-15381.11,-3371.07,-15374.84,-3391.23)
  shell(f,8.73,5.88,3.24,stone,red)
  for(const u of [-8.09,-4.05,-.84,4.38,8.54])sash(f,u,4.43,1.25,1.59,3)
  for(const x of [-8.09,3.79,6.35])sash(f,x,1.6,1.33,1.72,3)
  for(const x of [-3.55,8.68])door(f,x,1.08,2.32,green)
  for(const x of [-4.55,-2.55])f.box(x,1.27,1.01,.19,2.66,.19,cream)
  f.box(-3.55,2.76,.61,2.71,.31,1.55,cream)
  f.box(-3.55,2.99,.61,2.92,.13,1.73,lead)
  for(const x of [-9.17,-.98,9.17])stack(f,x,9.22,-4.41,2,brick)
}

function lancet(f,x,y,w,h){
  const r=w*.52
  f.box(x,y+h/2,.046,w,h,.12,glass)
  f.gable(x,y+h,.062,.11,w*.92,w,glass,pi/2)
  for(const k of sides){
    f.box(x+k*r,y+h/2,.149,.153,h,.24,trim)
    for(let i=0;i<7;i++){
      const t=i/7,T=(i+1)/7
      f.beam(x+k*r*(1-t*t),y+h+t*w*.93,.16,x+k*r*(1-T*T),y+h+T*w*.93,.16,.14,trim)
    }
  }
  f.box(x,y,.12,w+.37,.14,.35,trim)
}

// Wesleyan Methodist chapel, 1850, NHLE 1213152. Geograph 2564220,
// west elevation. Four traceried lights, flanking lancets, five side bays.
function methodist(){
  const f=run(-15353.74,-3405.21,-15359.29,-3390.46)
  f.block(0,-15.75,f.w,31.5)
  f.box(0,4.32,-15.75,f.w,10.83,31.5,wash)
  pitch(face(f,0,-15.75,pi/2),0,9.73,0,31.5,f.w,5.86,slate,stone)
  f.gable(0,9.64,.21,.45,6.11,f.w,wash,pi/2)
  f.box(0,6.07,.51,8.37,13.62,1.19,wash)
  f.gable(0,12.87,.63,1.01,3.6,8.39,wash,pi/2)
  const p=face(f,0,1.16)
  for(let i=-1.5;i<2;i++)lancet(p,i*1.15,4.49,1.13,5.33)
  for(const k of sides){
    lancet(p,k*.98,10.09,1.31,.58)
    lancet(f,k*5.86,1.83,1.49,4.81)
    for(const [x,h] of [[3.92,12.68],[7.63,9.55]]){
      f.box(k*x,h*.48,.83,.81,h,1.75,stone)
      for(const y of [1.21,4.18,h*.73,h-.11])f.box(k*x,y,.83,1.01,.23,2,trim)
      f.gable(k*x,h,1.03,.91,.53,1.69,stone)
    }
    f.beam(k*4.38,12.78,1.18,0,16.68,1.18,.25,trim)
    const side=face(f,k*f.w/2,-15.75,k*pi/2)
    for(let j=-2;j<=2;j++){
      lancet(side,j*6.11,2.05,1.88,4.94)
      side.box(j*6.11+2.83,4.28,.13,.63,9.15,.65,stone)
    }
  }
  lancet(p,0,11.14,1.36,.19)
  lancet(p,0,.26,2.41,2.17)
  for(let i=-5;i<=5;i++)p.box(i*.19,1.28,.21,.18,2.33,.17,wood)
  p.box(0,16.91,0,.18,1.21,.18,stone)
  p.box(0,17.11,0,.81,.17,.18,stone)
}

// No.100, Blanket Hall, NHLE 1212999. 1721 hall and weavers' arms.
// Clock and escutcheon after the surviving close view (Shutterstock
// 612201806); fine heraldic detail and the turret profile approximate.
function blanketHall(){
  const f=range([-15239.38,-3617.07,-15240.34,-3605.61],11.51,7.45,2.65,'sds',ash,tile)
  f.box(0,3.46,.14,f.w,.17,.34,trim)
  for(const k of sides){
    for(let i=0;i<16;i++)f.box(k*5.43,.39+i*.449,.09,.68,.407,.34,trim)
    f.box(k*.91,1.57,.12,.32,3.13,.36,trim)
  }
  pediment(f,0,7.58,11.67,3.16,ash)
  clock(f,8.73,.35,1.18)
  f.box(0,7.04,.25,1.06,1.03,.37,trim)
  for(const [x,y] of [[-.28,7.18],[.28,7.18],[0,6.89]])f.ball(x,y,.47,.12,.12,.09,brass)
  for(const x of [-5.5,0,5.5]){
    const y=x===0?10.79:7.66
    f.cyl(x,y+.22,.21,.13,.25,.44,trim,10)
    f.ball(x,y+.63,.21,.26,.26,.26,stone)
  }
  f.box(0,10.21,-5.64,2.15,.63,2.15,cream)
  for(const i of sides)for(const j of sides)f.box(i*.77,11.42,-5.64+j*.77,.22,2.31,.22,cream)
  f.cyl(0,11.46,-5.64,.42,.68,.75,brass,12)
  f.cyl(0,12.56,-5.64,1.21,1.21,.26,cream,8)
  f.ball(0,12.79,-5.64,1.13,1,1.13,lead)
  f.cyl(0,14.06,-5.64,.059,.28,.99,lead,8)
  f.ball(0,14.65,-5.64,.16,.16,.16,brass)
}

// Street ranges stop at the yards, Gloucester Place, the chapels
// and the two inns. Datum and bearing are local to each frontage.
function highStreet(){
  crossGables()
  fieldHouse()
  methodist()
  blanketHall()
  const west=[
    [-15385.37,-3357.06,-15383.99,-3361.11,8.89,6.13,2.59,'g',stone,tile],
    [-15261.3,-3610.45,-15258.91,-3619.53,8.56,5.68,2.65,'ds',stone,tile],
    [-15411.6,-3281,-15409.1,-3288.6,7.6,6.12,2.48,'dw',wash,slate],
    [-15409.1,-3288.6,-15405.8,-3297.4,8.72,6.02,2.83,'sdb',stone,tile,[-.21,.21]],
    [-15405.8,-3297.4,-15403.4,-3304.1,7.87,6.12,2.3,'wd',stone,tile],
    [-15398.9,-3319,-15396.1,-3327.7,9.33,6.14,2.7,'sdw',wash,tile],
    [-15396.1,-3327.7,-15392.5,-3339.5,8.58,7.6,2.63,'sgd',ash,slate],
    // NHLE 1213223, No.19, two upper three-pane sashes.
    [-15390.2,-3340.6,-15388.3,-3347.2,8.9,5.83,2.32,'wd',stone,tile],
    [-15388.3,-3347.2,-15385.4,-3357,8.86,6.13,2.58,'ssd',stone,tile,[-.21,.21]],
    [-15383.9,-3361.2,-15381.78,-3368.4,11.56,6.69,3.18,'db',lime,slate],
    [-15373.6,-3395.4,-15369.2,-3406.3,8.63,6.39,3.21,'bds',wash,tile,[0]],
    [-15368.4,-3409,-15361.9,-3424.4,11.5,7.95,3.01,'ssds',stone,slate],
    [-15361.7,-3425,-15355,-3438.8,8.8,7.79,2.82,'sdss',ash,tile],
    [-15354.6,-3439.1,-15348.45,-3450.2,9.7,7.76,2.69,'dwb',wash,slate],
    [-15347.9,-3451,-15339.2,-3464.9,9.8,6.55,2.9,'ssds',stone,tile,[-.29,0,.29]],
    [-15338.9,-3465.6,-15331.3,-3478.3,8.64,6.06,2.45,'bdsw',ochre,slate],
    [-15326.1,-3483.2,-15321.8,-3490.5,9.76,5.1,2.63,'sd',lime,tile],
    [-15320.2,-3493,-15314.6,-3503.9,9.69,5.78,2.53,'sds',stone,tile],
    [-15314.5,-3504,-15308.3,-3515.8,10.42,5.48,2.35,'ssds',ash,tile,[-.31,.31]],
    [-15306.8,-3517,-15301.9,-3526.3,10.27,5.83,2.69,'dbs',stone,slate],
    [-15301.9,-3526.3,-15296,-3536.7,9.94,6.18,2.88,'swd',wash,tile],
    [-15295.7,-3537.4,-15288.4,-3549.4,12.22,7.97,2.73,'ssds',stone,slate],
    [-15287.3,-3550.4,-15281.3,-3561.8,9.21,6.32,2.43,'sds',ash,red],
    [-15280.7,-3562.2,-15275.3,-3571.2,8.4,5.56,2.48,'wds',wash,tile],
    [-15272.1,-3578.7,-15267.4,-3594.2,10.64,7.96,2.93,'ssds',stone,slate],
    [-15267.4,-3594.2,-15262.7,-3609.9,7.71,5.58,2.32,'sdss',ochre,tile],
    [-15254.4,-3620.8,-15255.1,-3634.4,7.64,5.79,2.73,'sds',wash,tile],
    [-15255.1,-3634.4,-15256.3,-3645.3,8.24,5.44,2.28,'gdw',stone,tile],
    [-15256.9,-3646.5,-15259.1,-3662,8.16,5.57,2.62,'ssds',stone,red],
    [-15259.1,-3662,-15262.12,-3675.4,8.97,5.21,2.29,'ssd',wash,slate]
  ]
  const east=[
    [-15253.68,-3556.02,-15257.54,-3551.31,7.33,5.64,2.57,'g',stone,tile],
    [-15235.1,-3673.6,-15239.28,-3658.42,8.07,6.46,2.64,'sdgw',stone,tile,[-.24,.24]],
    [-15239.6,-3656.6,-15239.6,-3648.9,9.76,5.56,2.69,'db',wash,slate],
    [-15239.6,-3648.9,-15239.6,-3637.7,9.48,5.61,2.71,'sds',stone,tile],
    [-15239.6,-3637.7,-15239.6,-3628.2,8.98,6.86,2.41,'ssw',ash,red],
    [-15239.6,-3628.2,-15239.6,-3617.48,9.21,6.58,2.84,'gds',stone,tile,[-.25,.25]],
    [-15240.94,-3605.07,-15244.15,-3592.6,12.5,5.28,2.23,'sdss',lime,tile],
    [-15244.15,-3592.6,-15247.1,-3581.29,10.14,5.74,2.41,'ssw',stone,tile,[0]],
    [-15247.14,-3581.13,-15250.02,-3570.11,13.63,6.11,2.66,'sds',wash,slate],
    [-15250.02,-3570.11,-15253.61,-3556.2,10.6,6.22,2.32,'dgs',stone,tile],
    [-15259.1,-3550.97,-15264.6,-3542.1,9.72,5.64,2.45,'dws',ash,tile],
    [-15264.6,-3542.1,-15270.9,-3532,10.05,5.77,2.14,'ssgd',wash,slate],
    [-15270.9,-3532,-15277.7,-3521.23,9.27,6.1,2.39,'sds',stone,tile,[-.26,.27]],
    [-15277.7,-3521.23,-15285.63,-3508.6,10.46,5.89,2.61,'sbdw',stone,tile],
    [-15285.63,-3508.6,-15292.7,-3497.3,10.69,6.2,2.68,'ssds',ash,slate],
    [-15292.84,-3497.07,-15299.6,-3486.36,8.16,5.28,2.29,'sds',stone,red],
    [-15302.36,-3481.1,-15308.16,-3471.75,10.6,6.82,2.99,'dw',stone,tile],
    [-15308.16,-3471.75,-15315.83,-3459.3,9.24,6.28,2.87,'ssds',wash,slate],
    [-15315.83,-3459.3,-15323.83,-3446.22,10.88,7.86,2.32,'ssds',stone,tile],
    [-15323.83,-3446.22,-15329.9,-3436.33,8.78,6.62,2.37,'gdb',ash,slate],
    [-15329.9,-3436.33,-15335.61,-3427.08,10.5,6.53,2.51,'dgs',lime,slate],
    [-15335.61,-3427.08,-15341.1,-3418.1,10.13,5.7,2.29,'ds',stone,tile],
    [-15341.18,-3417.7,-15346.5,-3408.1,8.73,5.86,2.47,'ssw',wash,tile],
    [-15359.19,-3389.29,-15362.63,-3378.74,8.06,6.14,2.54,'sds',stone,tile],
    [-15362.63,-3378.74,-15367.09,-3364.73,8.62,6.17,2.67,'ssds',wash,slate],
    [-15367.09,-3364.73,-15371.14,-3352.18,8.31,5.45,2.17,'gsw',stone,tile],
    [-15371.14,-3352.18,-15374.39,-3342.03,10.3,6.41,2.6,'bd',ash,red],
    [-15374.39,-3342.03,-15378.2,-3329.98,12.9,6.27,2.62,'sdg',lime,tile],
    [-15378.2,-3329.98,-15382.26,-3317.35,10.1,7.72,2.61,'wdw',stone,slate],
    [-15382.26,-3317.35,-15387.16,-3301.9,10.32,7.81,2.76,'gsds',ash,tile],
    [-15387.16,-3301.9,-15390.93,-3290.16,10.1,6.22,2.91,'bds',stone,slate,[-.23,.23]],
    // Nos.10–14, NHLE 1213158. Rendered medieval range and early
    // nineteenth-century rebuild, interrupted by Gas House Lane.
    [-15390.93,-3290.16,-15394.6,-3278.56,12.2,6.23,2.64,'wdw',wash,tile],
    [-15396.4,-3274.1,-15400.52,-3260.73,10.07,6.11,2.71,'sdb',wash,slate,[-.26,.26]],
    [-15400.52,-3260.73,-15403.51,-3251.27,8.53,5.95,2.29,'wd',lime,tile],
    [-15403.5,-3250.91,-15406.3,-3241.52,11.19,6.33,2.62,'sds',stone,tile],
    [-15406.2,-3240.9,-15407.9,-3232.3,8.97,6.13,2.15,'db',ash,slate]
  ]
  for(const [x,z,X,Z,...style] of [...west,...east])range([x,z,X,Z],...style)
}

// Old Congregational chapel. Footprint and forecourt from the OS.
// The elevation is conjectural, including the gallery lights.
function congregational(){
  const f=run(-15402.83,-3303.99,-15399.61,-3314.21),d=16.28
  f.block(0,-d/2,f.w,d)
  f.box(0,3.21,-d/2,f.w,8.54,d,stone)
  pitch(face(f,0,-d/2,pi/2),0,7.48,0,d,f.w,2.91,slate,stone)
  pediment(f,0,7.48,f.w,2.83,wash)
  door(f,0,1.91,2.85,wood)
  for(const x of [-3.29,0,3.29]){
    sash(f,x,5.24,1.49,2.1,3)
    if(x)sash(f,x,1.88,1.49,2.01,3)
  }
  for(const k of sides){
    f.box(k*(f.w/2-.32),3.69,.083,.59,7.48,.29,trim)
    const side=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-5.69,-1.89,1.89,5.69])opening(side,x,4.04,1.62,4.62,3,5,cream)
  }
}

// Rear ranges behind the Market Square shops. Individual yard
// divisions follow the OS. Door positions and uses are uncertain.
function marketYards(){
  for(const [x,z,X,Z,d,h] of [
    [-15390.1,-3221.4,-15363.3,-3222.8,5.6,4.84],
    [-15383.35,-3202.39,-15359.74,-3206.08,6.78,5.41],
    [-15384.14,-3193.69,-15363.9,-3197.33,4.61,4.54],
    [-15376.37,-3184.79,-15354.71,-3188.35,4.41,4.94],
    [-15376.4,-3175.17,-15357.56,-3177.94,4.37,4.18],
    [-15375.42,-3166.59,-15354.46,-3169.58,7.32,5.2],
    [-15373.91,-3157.9,-15354.35,-3160.7,5.29,4.44],
    [-15462.2,-3180.62,-15441.44,-3180.51,4.08,4.29],
    [-15462.69,-3189.61,-15441.73,-3189.5,6.24,4.9]
  ]){
    const f=run(x,z,X,Z)
    shell(f,d,h,d*.29,stone,tile)
    for(let u=2-f.w/2;u<f.w/2-1;u+=4.1){
      if(u<2&&u>=-2.1)door(f,u,1.43,2.39,wood)
      else opening(f,u,1.62,1.16,1.24,2,2,cream)
      opening(f,u,h-.81,.9,.82,2,1,cream)
    }
  }
}

// Crosses in the High Street frontage on SP3509 mark covered
// entrances. Carry the upper rooms across but leave the full depth
// of each passage clear. The arch profile is inferred.
function yardEntrance(f,d,h,r,bays,c,roof){
  const step=f.w/bays.length
  const back=face(f,0,-d,pi)
  for(let i=0;i<bays.length;i++){
    const x=step*(i+.5)-f.w/2
    if(bays[i]==='g'){
      const gate=face(f,x,0)
      gate.w=step
      passage(gate,d,h,Math.min(1.83,step/2-.28),2.49,.58,c)
    }else{
      f.box(x,h/2-.63,-d/2,step,h+1.26,d,c)
      f.block(x,-d/2,step,d)
    }
  }
  f.box(0,h-.147,-d/2,f.w+.219,.237,d+.27,trim)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  return back
}

// SP3509, southward from the bridge. OS cross-hatching gives the
// outer limits and breaks in the wings. The first four figures are
// the yard-facing corners. Millin's Yard and the eastern inn yards
// are particularly changed in the EA surface. Their heights and uses
// are less certain. C = cottage doors, L = loft, S = low service shed.
function courts(){
  // Fire Station marked off High Street. Millin's Yard, behind
  // No.101 (firestations.org.uk, Witney old fire station 1, 2016).
  // A small engine house approached through the arch. The timber
  // leaves and loft opening are inferred, not a measured elevation.
  const engine=run(-15289.9,-3637.9,-15288.8,-3644.8)
  shell(engine,6.49,4.64,2.59,stone,tile)
  for(const k of sides){
    engine.box(k*.946,1.51,.07,1.87,3.31,.18,'#763e2f')
    for(const y of [.53,2.69])engine.box(k*.93,y,.18,1.78,.09,.07,iron)
    for(let i=1;i<8;i++)engine.box(k*i*.237,1.53,.17,.024,3.21,.036,wood)
    engine.ball(k*.18,1.46,.23,.078,.08,.09,brass)
    opening(engine,k*2.61,2,.52,1.31,1,2,cream)
  }
  engine.box(0,3.23,.17,4.33,.24,.31,wood)
  opening(engine,0,3.94,1.62,.68,3,1)
  // Each lane leads from an X on the plate. Lines turn behind the
  // street ranges, leaving gardens between the long strips of gravel.
  for(const lane of [
    [[-15255,-3636.2],[-15265.1,-3637.4],[-15289.5,-3641.5]],
    [[-15239.4,-3664.4],[-15228,-3661.4],[-15208.8,-3657.1]],
    [[-15239.6,-3626.4],[-15230.6,-3626.4],[-15229.8,-3639.8],[-15213,-3640]],
    [[-15251.9,-3563.2],[-15240.4,-3560.1],[-15221,-3556.3]],
    [[-15255.5,-3553.6],[-15244.9,-3550],[-15224.1,-3545.2]],
    [[-15268.6,-3535.8],[-15255.9,-3528.2],[-15239.9,-3523]],
    [[-15325,-3444.6],[-15314.3,-3438.4],[-15274,-3428.4]],
    [[-15332.8,-3431.7],[-15322,-3425.2],[-15309.8,-3422.3]],
    [[-15384.7,-3359.1],[-15395,-3362.6],[-15417.1,-3371.2]],
    [[-15367.7,-3362.6],[-15353.7,-3358],[-15342.2,-3351.1]],
    [[-15394.3,-3333.6],[-15404,-3336.5],[-15424,-3341.4]],
    [[-15377.6,-3332],[-15362.7,-3327.6],[-15347.2,-3322.7]],
    [[-15382.8,-3315.4],[-15372.4,-3311.9],[-15342.4,-3305.9]]
  ])path(lane,2.51)
  // Long narrow property walls between the service wings, leaving
  // the carriage entries open. Coping and heights are conjectural.
  for(const [x,z,X,Z,h] of [
    [-15293.6,-3670.3,-15297.2,-3650.4,1.85],
    [-15297.2,-3650.4,-15300.8,-3623.2,1.73],
    [-15289.4,-3649.6,-15296.9,-3650.4,1.95],
    [-15289.2,-3644.8,-15278.5,-3643.6,1.83],
    [-15294.7,-3635.7,-15285.7,-3634.4,1.71],
    [-15295.1,-3620.7,-15298.2,-3611.6,1.69],
    [-15298.2,-3611.6,-15286.3,-3607.9,1.71],
    [-15203.5,-3650.9,-15201.4,-3618.1,1.74],
    [-15199,-3610.7,-15197.3,-3598.7,1.89],
    [-15197.3,-3598.7,-15220.2,-3593.1,1.63],
    [-15219.3,-3584.1,-15216.1,-3559,1.69],
    [-15216.1,-3559,-15199.9,-3557.2,1.76],
    [-15214.7,-3550.1,-15216.7,-3533.5,1.92],
    [-15383.6,-3481.2,-15387.7,-3461.3,1.49],
    [-15384.5,-3457.4,-15361.3,-3450.2,1.79],
    [-15422.3,-3358,-15425.9,-3344.6,1.88],
    [-15335.7,-3347.6,-15341.6,-3317.9,1.54],
    [-15443.7,-3269.8,-15461.8,-3277.2,1.76]
  ])wall(x,z,X,Z,h,stone)
  const wings=[
    [-15283.14,-3670.54,-15270.1,-3666.1,6.17,5.49,'C'],
    [-15279,-3662.9,-15267.7,-3661.2,4.31,4.83,'L'],
    [-15291,-3650.3,-15266,-3647.1,6.61,4.96,'L'],
    [-15279.4,-3642.3,-15265.4,-3640.8,4.37,3.23,'S'],
    [-15286.1,-3626.5,-15264.3,-3623.8,8.07,5.15,'C'],
    [-15285.1,-3619.9,-15265.5,-3617.4,3.18,2.99,'S'],
    [-15285.9,-3600.8,-15273.3,-3597.2,4.68,4.83,'L'],
    [-15312,-3589.8,-15283.1,-3582.2,5.39,5.49,'C'],
    // North side of the Gloucester Place entrance.
    [-15343,-3597.8,-15315.9,-3590.7,6.9,5.24,'C'],
    [-15316,-3578.1,-15286.1,-3569.1,4.1,4.31,'L'],
    [-15320.1,-3561.4,-15295.1,-3552.9,5.46,4.92,'L'],
    [-15342.7,-3566.6,-15322.3,-3559.9,6.44,5.29,'C'],
    [-15317.2,-3538.9,-15307.6,-3534.9,6.29,4.85,'L'],
    [-15335.2,-3531.8,-15314,-3523.5,6.11,5.23,'C'],
    [-15356,-3525,-15321,-3511.9,5.08,4.28,'L'],
    [-15356.5,-3504.2,-15327.7,-3498.2,5.74,5.32,'C'],
    [-15355.7,-3497.1,-15331.7,-3490.4,4.12,3.25,'S'],
    [-15380.4,-3486.6,-15341.8,-3476.7,6.61,5.52,'C'],
    [-15380,-3480,-15343.6,-3471.5,4.04,4.42,'L'],
    [-15382.4,-3466.7,-15354.4,-3457.6,7.9,5.3,'C'],
    [-15402,-3441.2,-15367.2,-3432.3,6.29,5.34,'L'],
    [-15398,-3427.6,-15374.6,-3422.2,4.53,3.39,'S'],
    [-15401,-3400.7,-15380,-3395.9,5.96,5.52,'C'],
    [-15398,-3382.1,-15393.2,-3397.9,5.67,4.87,'L'],
    [-15418.3,-3365.3,-15395.1,-3358.8,5.81,4.72,'L'],
    [-15419.6,-3356.6,-15396.8,-3349.7,5.78,5.17,'C'],
    [-15424.4,-3343.3,-15403.3,-3337.9,4.69,4.48,'L'],
    [-15438.6,-3331.6,-15406,-3321.8,4.13,3.13,'S'],
    [-15445.4,-3315.7,-15434.1,-3312.4,9.14,4.59,'L'],
    [-15444.2,-3282.1,-15426.8,-3274.8,7.14,4.95,'C'],
    [-15438.6,-3269.9,-15428.1,-3266.4,4.17,3.36,'S'],
    // EA ground climbs about three metres behind the Post Office.
    // Inferred party walls step the roofs and sills down the bank.
    [-15472.1,-3231.9,-15460.4,-3231.58,8.14,5.08,'C'],
    [-15460.4,-3231.58,-15454.5,-3231.42,8.14,5.08,'C'],
    [-15454.5,-3231.42,-15442.8,-3231.1,8.14,5.08,'C'],
    [-15472.2,-3218.1,-15462,-3218.15,9.61,5.67,'L'],
    [-15462,-3218.15,-15451.7,-3218.2,9.61,5.67,'L'],
    // Opposite Millin's Yard, then down behind Blanket Hall.
    [-15227.4,-3661.9,-15208.6,-3657.9,4.02,4.17,'L'],
    [-15229.4,-3654.2,-15216.2,-3653.3,5.59,4.71,'C'],
    [-15228.7,-3642.4,-15203.7,-3642.1,4.61,4.26,'L'],
    [-15205.3,-3630.3,-15205.7,-3641.8,6.33,3.27,'S'],
    [-15228.6,-3624.8,-15214,-3625.6,5.81,4.87,'L'],
    [-15226.2,-3608.6,-15199.3,-3613.2,5.2,4.97,'L'],
    [-15222.1,-3590,-15224.1,-3608,4.23,3.18,'S'],
    [-15232.4,-3580.7,-15205.1,-3587.5,6.87,5.33,'C'],
    [-15234.5,-3573.8,-15223.7,-3573.1,4.39,4.61,'L'],
    [-15237.1,-3560.4,-15221.2,-3558.2,9.48,5.27,'L'],
    [-15241.8,-3553.3,-15228.4,-3550.9,4.14,3.25,'S'],
    [-15249.7,-3544.6,-15230.5,-3537.7,5.27,4.68,'C'],
    [-15255.2,-3532.7,-15240.5,-3527.1,6.36,4.91,'L'],
    [-15261.2,-3519.9,-15240.8,-3511.9,5.53,5.12,'C'],
    [-15272.4,-3507.6,-15242.5,-3496.4,4.51,4.24,'L'],
    [-15277,-3500.9,-15259.3,-3494.2,4.39,3.16,'S'],
    [-15288.4,-3486.9,-15266.9,-3479.7,5.13,4.83,'C'],
    [-15291.6,-3481.6,-15267.4,-3473.6,4.94,4.47,'L'],
    [-15295.5,-3474.7,-15272.6,-3467.6,3.39,3.06,'S'],
    [-15309.1,-3450.1,-15294.2,-3446.9,4.04,4.39,'L'],
    [-15298.6,-3444.2,-15283.9,-3439.4,4.06,3.26,'S'],
    [-15319.3,-3431.8,-15302.8,-3427,6.54,5.36,'L'],
    [-15305.8,-3419.5,-15302.7,-3426.8,5.04,4.83,'C'],
    [-15329.1,-3419.1,-15316.7,-3415.2,3.53,3.02,'S'],
    [-15331,-3406.4,-15300.7,-3397.7,4.29,4.54,'L'],
    [-15348.8,-3375.1,-15322.1,-3366.3,6.64,5.69,'C'],
    [-15350.1,-3353.5,-15338.4,-3347.7,6.16,4.93,'L'],
    [-15360.1,-3340.1,-15337.6,-3333.2,4.39,4.69,'C'],
    [-15361.7,-3331.3,-15348.5,-3327.6,6.65,4.72,'L'],
    [-15361.8,-3317.8,-15341.6,-3311.4,4.19,3.11,'S'],
    [-15373.7,-3299.3,-15345.9,-3291.7,3.68,3.22,'S'],
    [-15377.9,-3289.9,-15342.6,-3279.2,5.76,5.19,'C'],
    [-15384.1,-3266.9,-15361.9,-3260.4,5.18,4.61,'L'],
    [-15393.3,-3253.2,-15371.3,-3250.2,4.1,3.26,'S']
  ]
  for(const [x,z,X,Z,d,h,type] of wings){
    const f=run(x,z,X,Z),cottages=type==='C',loft=type==='L'
    const count=Math.max(1,Math.round(f.w/(cottages?6.37:5.04)))
    const step=f.w/count,r=d*(loft?.39:.34)
    const back=shell(f,d,h,r,cottages?ash:stone,loft?slate:tile)
    for(let i=0;i<count;i++){
      const u=(i+.5)*step-f.w/2
      if(cottages){
        door(f,u-step*.23,1.03,2.13,wood)
        opening(f,u+step*.19,1.48,1.31,1.23,2,1)
        opening(f,u+.39,h-.94,1.19,1.26,2,1)
        opening(back,u,h-.94,1,1.06,2,1)
        if(i%2===0)stack(f,u-step/2+.61,h+r-.88,-d/2,2,brick)
      }else if(loft&&i===Math.floor(count/2)){
        door(f,u,2.69,2.33,wood)
        f.box(u,h-1.1,.073,1.56,1.81,.12,green)
        for(const k of sides)f.box(u,h-1.1+k*.61,.16,1.55,.1,.1,wood)
        f.box(u,h-.07,.86,.18,.23,1.99,wood)
        f.cyl(u,h-.56,1.66,.025,.025,.82,iron,6)
      }else{
        if(i%3===0)door(f,u,1.89,2.2,wood)
        else opening(f,u,1.48,1.42,1.12,3,1)
        if(loft)opening(f,u,h-.89,1.16,1.08,2,1)
      }
    }
  }
}

export function witneyMarket(){
  courts()
  marketEast()
  marketWest()
  marketYards()
  congregational()
  highStreet()
  parcel([[-15427,-3245],[-15404,-3244],[-15392,-3184],[-15380,-3081],[-15425,-3081]],gravel)
  parcel([[-15455,-3240],[-15433,-3240],[-15432,-3110],[-15454,-3110]],clay)
}
