import {lamp,pendant} from '../central/pavement.js'
import {run,face,wall,pi,pitch,shell,passage,arch,door,opening,stack,trim,brick,slate,iron,pane,pediment} from '../central/highSouthStone.js'
import {framedSash} from '../../core/sash.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

// Woodstock c.1905. OS 25-inch SP4416NW/NE at BM 327.3, Bank, P.O.
// and Inn; EA 1m DSM/DTM E444280–444640 N216690–216840. The surviving
// roof lines lie several metres north of the OS fronts. Keep the OS
// setbacks throughout. Sign painting, colours and unlisted shop glazing
// are interpretations. No present-day business names carried back.
const ash='#cdb893',lime='#e2d5b9',rubble='#baa98a',stone='#847767'
const green='#294539',red='#633129',cream='#eae2cb',blue='#303e46'
const sides=[-1,1]

function light(f,x,y,w,h,n=2){
  framedSash(f.box,x,y,0,w,h,pane,cream,trim,n,3,1,f.cut?.(x,y,w,h)??.04)
  f.box(x,y+h/2+.13,.06,w+.34,.21,.19,trim)
  f.box(x,y+h/2+.16,.11,.2,.31,.18,ash)
  f.box(x,y-h/2-.08,.09,w+.31,.13,.29,trim)
}
function hood(f,x,w=1.85){
  f.box(x,2.91,.42,w,.16,1.02,trim)
  for(const k of sides){
    const u=x+k*(w/2-.14)
    f.beam(u,2.26,.09,u,2.84,.84,.048,iron)
    f.box(u,2.81,.46,.05,.06,.86,iron)
  }
}
function entrance(f,x,c=green,w=1.09){
  door(f,x,w,2.26,c)
  f.box(x,2.59,.064,w,.31,.074,pane)
  for(const k of sides)f.box(x+k*w/6,2.59,.11,.04,.31,.06,cream)
  for(const k of sides)f.box(x+k*(w/2+.09),1.34,.063,.17,2.86,.18,trim)
  f.box(x,2.81,.11,w+.48,.14,.27,trim)
}
function display(f,x,w,n,c,arched=false){
  const a=face(f,x,.17)
  a.box(0,1.37,-.09,w,3.22,.32,c)
  a.box(0,1.6,.086,w-.22,1.96,.068,{inset:pane})
  for(let i=0;i<=n;i++){
    const u=(i/n-.5)*(w-.22)
    a.box(u,1.62,.14,.084,2.04,.107,c)
    if(arched&&i<n)arch(a,u+(w-.22)/(2*n),2.31,(w-.22)/(2*n),.26,.18,.076,c)
  }
  for(const y of [.6,2.01,2.6])a.box(0,y,.155,w,.092,.15,c)
  for(const k of sides){
    const u=k*(w/2-.064)
    a.box(u,1.42,.15,.18,3.08,.24,c)
    for(const y of [.35,2.63,2.88])a.box(u,y,.17,.27,.15,.32,c)
  }
  a.box(0,3,.12,w+.24,.17,.48,c)
  a.box(0,.52,.19,w+.13,.13,.27,c)
}
function dormer(f,x,h,roof){
  const g=face(f,x,-.68)
  g.box(0,h+.82,-1.05,1.58,1.55,2.12,rubble)
  opening(g,0,h+.86,1.04,1.06,2,1)
  pitch(face(g,0,-1.02,pi/2),0,h+1.57,0,2.29,1.74,.69,roof,lime)
}
// The outer wall is registered once, including the occupied cheeks of
// carriage passages. Put the sash openings clear of the arch head.
function range(ends,d,h,r,n,c=ash,roof=slate,gate=0){
  const f=run(...ends),w=f.w
  if(gate){
    passage(f,d,h,gate,2.95,.7,c)
    pitch(f,0,h,-d/2,w,d,r,roof,c)
    arch(f,0,2.95,gate+.09,.7,.1,.26,trim)
    for(const k of sides){
      f.box(k*(gate+.12),1.41,.06,.27,3.12,.32,trim)
      f.box(k*(gate+.12),2.95,.09,.48,.19,.43,trim)
    }
    pendant(f,0,3.54,-d*.56)
    path([f.point(0,1.4),f.point(0,-d-1)],gate*1.88)
  }else shell(f,d,h,r,c,roof)
  const xs=Array.from({length:n},(_,i)=>w*((i+.5)/n-.5))
  f.bays=xs
  const rear=face(f,0,-d,pi)
  const levels=h>7.5?[h-3.86,h-1.22]:[h-1.42]
  for(const x of xs)for(const y of levels){
    const top=h>7.5&&y>h-2
    if(!gate||Math.abs(x)>gate+.48||y>4.66)light(f,x,y,Math.min(w/n*.47,1.28),top?1.23:1.67)
    opening(rear,-x,y,1.04,top?1.1:1.34,2,2)
  }
  f.box(0,h-.15,.09,w+.08,.17,.39,trim)
  f.box(0,h-.36,.04,w,.1,.21,ash)
  for(const k of sides){
    if(w>8||k===1)stack(f,k*(w/2-.74),h+r-.45,-d/2,w>9?3:2,brick)
  }
  return f
}
function house(ends,d,h,r,n,index,c,roof){
  const f=range(ends,d,h,r,n,c,roof)
  f.bays.forEach((x,i)=>i===index?entrance(f,x):light(f,x,1.67,1.31,1.75))
  return f
}
function shop(ends,d,h,r,n,c,paint,reverse=false,roof=slate){
  const f=range(ends,d,h,r,n,c,roof),k=reverse?-1:1
  entrance(f,k*(f.w/2-1.01),paint)
  display(f,-k*.93,f.w-2.37,Math.ceil((f.w-2.37)/1.45),paint)
  return f
}
function wing(ends,d,h,r,roof=stone){
  const f=run(...ends)
  shell(f,d,h,r,rubble,roof)
  const n=Math.floor(f.w/3.5)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i===0)door(f,x,1.36,2.09,green)
    else opening(f,x,1.46,1.22,1.21,2,1)
    if(h>4.6)opening(f,x,h-1.17,1.1,1.23,2,1)
  }
}

function park(g){
  house([-6687,-10267.8,-6675,-10267.1],8.9,5.86,3.04,3,1,rubble,stone)
  // NHLE 1262221. Brick pair with a continuous stone band and five bays.
  const pair=range([-6674.9,-10267.1,-6659.8,-10265.9],10.1,8.96,3.24,5,'#9a5c46')
  for(const [i,x] of pair.bays.entries()){
    if(i===0||i===3)entrance(pair,x,blue)
    else light(pair,x,1.64,1.34,1.77)
  }
  hood(pair,pair.bays[3])
  for(const y of [.43,3.21,6.17])pair.box(0,y,.05,pair.w,.21,.23,trim)
  for(const k of sides)for(let i=0;i<20;i++)pair.box(k*(pair.w/2-.19),.22+i*.436,.05,i%2?.43:.64,.42,.16,trim)
  // NHLE 1262100. Ryres' house and the narrower refronted bank.
  const georgian=house([-6659.7,-10265.9,-6645,-10264.6],10.2,9.57,3.14,4,2)
  const x=georgian.bays[2]
  for(const k of sides){
    georgian.cyl(x+k*.91,1.5,.29,.144,.19,2.79,trim,12)
    for(const y of [.18,2.79])georgian.box(x+k*.91,y,.29,.48,.22,.58,trim)
  }
  pediment(face(georgian,x,.34),0,3.04,2.47,.61)
  const bank=house([-6644.9,-10264.6,-6636.8,-10263.9],9.1,8.81,3,3,1,lime)
  bank.sign('BANK',0,3.15,.14,3.09,.49,blue,cream)
  // Fletcher's House, NHLE 1252554, stucco and paired entrances.
  const f=range([-6636.6,-10263.9,-6610.8,-10262.6],11.4,9.01,3.45,4,'#dfd1b4',stone)
  for(const u of [-9.76,3.1,9.65]){
    light(f,u,1.77,1.51,1.96)
    for(const k of sides)light(f,u+k*1.34,1.77,.73,1.96,1)
  }
  for(const u of [-5.28,-2.99])entrance(f,u,red)
  tree(g,-6606,-10266,12,513)
  wall(-6610,-10262,-6601,-10261,1.26)
  // NHLE 1262220, 2–8 Park Street. Geograph 7329609 shows the
  // arched transoms, pale muntins and projecting sign looking west.
  const po=run(-6597.5,-10256.5,-6573.3,-10256.1)
  shell(po,6.65,5.79,2.87,rubble,stone)
  const second=face(po,0,-6.68)
  second.w=po.w
  shell(second,6.3,5.79,2.81,rubble,stone)
  for(const u of [-9.7,-5.46,-.77,4.43,9.53]){
    light(po,u,4.39,1.46,1.79)
    if(u< -2)light(po,u,1.61,1.43,1.68)
    if(u!==4.43)dormer(po,u,5.79,stone)
  }
  for(const u of [-11,-2.94,11.04])stack(po,u,8.28,-3.32,3,u< -10?ash:brick)
  entrance(po,4.43,green)
  hood(po,4.43)
  for(const u of [.43,8.57])display(po,u,5.18,4,cream,true)
  po.box(4.43,3.52,1.15,.078,.08,2.34,iron)
  for(const k of sides){
    po.box(4.43,3.35,1.48+k*.55,.04,.38,.04,iron)
    face(po,4.43+k*.064,1.48,k*pi/2).sign('POST OFFICE',0,2.86,0,1.49,.66,blue,cream)
  }
  wing([-6687,-10277,-6687,-10306],5.38,5.41,2.17)
  wing([-6646,-10276,-6646,-10309],5.72,5.64,2.67)
}

// NHLE 1052851. Three-bay front to the Star, with an open stable
// entry offset beside the house and a long wing behind its left end.
function market(){
  const inn=house([-6568.1,-10259.8,-6556,-10259.75],10.7,9.13,3.79,3,1,lime,stone)
  hood(inn,0)
  inn.sign('THE STAR INN',0,3.47,.13,6.3,.64,green,'#e3c77e')
  for(const k of sides)inn.box(k*4.01,.35,.08,3.83,.7,.23,rubble)
  wing([-6563,-10271,-6563,-10300],5,5.58,2.55)
  wing([-6562,-10294,-6549,-10295],5.1,2.97,2.03)
  range([-6555.9,-10259.75,-6550.2,-10259.65],10.3,8.94,3.41,2,ash,stone,1.68)
  shop([-6550,-10259.65,-6542.2,-10259.55],9.43,8.98,3.16,2,rubble,green)
  house([-6542,-10259.55,-6533.4,-10259.45],7.9,6.42,3.11,3,1,lime)
  range([-6533.3,-10259.45,-6528,-10259.4],9,8.73,2.92,2,rubble,slate,1.41)
  shop([-6527.9,-10259.4,-6519.8,-10259.5],11.41,8.54,3.07,2,ash,red,true)
  shop([-6519.7,-10259.5,-6512.36,-10259.98],9.65,6.19,3.33,3,lime,green,false,stone)
  // No.1 Market Street, NHLE 1052855, two-storey canted oriel.
  // The later ground-floor window is replaced by a conjectural stall.
  const f=shop([-6510,-10260.1,-6502.3,-10261.9],10.4,8.89,3.03,0,rubble,blue)
  for(const y of [3.36,6.16,8.51])f.box(0,y,.52,3.45,.19,1.12,trim)
  for(const y of [4.82,7.31]){
    light(face(f,0,1.01),0,y,1.9,y<6?2.39:1.81,3)
    for(const k of sides)light(face(f,k*1.46,.52,k*.89),0,y,1.04,y<6?2.39:1.81)
  }
  // NHLE 1281460 and 1368009. Two-bay three-storey house at No.7
  // and lower attic shop at No.17. Intermediate divisions read from OS.
  shop([-6502,-10262,-6494,-10264.3],10,5.97,2.95,2,ash,cream,true)
  house([-6493.8,-10264.4,-6486.1,-10266.6],9.24,8.47,2.9,2,0,lime)
  shop([-6486,-10266.6,-6478.7,-10268.7],9.81,8.11,3.04,2,rubble,blue)
  house([-6478.6,-10268.7,-6469,-10271.5],9.84,6.27,3.48,3,1,ash,stone)
  const end=shop([-6468.9,-10271.6,-6456,-10275.6],10.8,6.34,3.1,3,rubble,green,true,stone)
  for(const u of [-4.1,0,4.1])dormer(end,u,6.34,stone)
  shop([-6455.9,-10275.6,-6443.3,-10279.6],9.36,8.43,3.61,4,lime,red)
  for(const [a,b,A,B,d] of [[-6538,-10270,-6538,-10307,5.59],[-6522,-10272,-6524,-10306,4.6],
    [-6514,-10271,-6516,-10295,4.7],[-6497,-10276,-6501,-10298,5],
    [-6480,-10281,-6487,-10302,4.79],[-6466,-10286,-6479,-10304,5.1]])wing([a,b,A,B],d,4.71,2.11)
}
// NHLE 1052822, Nos.26 and 28. Geograph photograph reproduced by
// England Rover (2018/12, looking north along Oxford Street): staggered
// parapets, quoins and pale surround to the courtyard arch. Use the OS
// courtyard before modern conversion. Exclude later applied shop signs.
function marlborough(){
  const f=range([-6405.8,-10268.8,-6398.4,-10255.7],9.7,9.84,3.14,4,ash,stone)
  for(const x of f.bays)light(f,x,1.82,1.26,1.84)
  entrance(f,0,blue,1.39)
  hood(f,0,2.89)
  for(const y of [3.27,9.56,10.16])f.box(0,y,.04,f.w,.24,.37,trim)
  f.box(0,9.89,-.12,f.w,.64,.46,ash)
  for(const k of sides)for(let i=0;i<21;i++)f.box(k*(f.w/2-.24),.22+i*.44,.037,i%2?.58:.43,.421,.16,trim)
  f.sign('MARLBOROUGH ARMS',0,3.88,.12,8.76,.73,red,'#eed5a1')
  const a=range([-6398.3,-10255.6,-6393.7,-10247.45],9.78,9.38,3.62,2,ash,stone,1.73)
  for(const k of sides){
    a.box(k*2.11,1.89,.18,.52,4.08,.59,lime)
    for(const y of [.31,3.59,3.81])a.box(k*2.11,y,.24,.71,.21,.69,trim)
    light(a,k*3.54,1.76,1.18,1.72)
    dormer(a,k*2.31,9.38,stone)
  }
  for(const y of [3.98,4.48])a.box(0,y,.21,5.64,.19,.78,trim)
  a.box(0,4.22,.21,5.2,.43,.49,lime)
  for(let i=-12;i<=12;i++)a.box(i*.36,8.91,.18,.15,.18,.22,trim)
  // The two long wings present their windows to the yard.
  const p=(x,z)=>f.point(x,z)
  const left=house([...p(-1.18,-10.13),...p(-1.18,-34.1)],5.9,6.06,2.64,4,1,rubble,stone)
  for(const x of [-8.6,1.9,8.6])dormer(left,x,6.06,stone)
  wing([...p(11.11,-33.5),...p(11.11,-10.2)],5.26,5.34,2.62)
  range([...p(-6.93,-34.5),...p(16,-34.5)],6.2,5.62,2.48,6,rubble,slate,1.58)
  parcel([p(-1,-9.5),p(11,-9.5),p(11,-34.5),p(-1,-34.5)],gravel)
}

function oxfordStreet(){
  // East side NHLE 1052820, 1281413 and 1052823. Quoined pair,
  // St Margaret's fanlight and the two houses before the documented
  // 1947 refacing. Adjacent shop uses and rear elevations uncertain.
  const pair=range([-6445,-10331,-6432.4,-10314.8],10.7,8.91,3.59,6,ash,stone)
  for(const [i,x] of pair.bays.entries()){
    if(i===1||i===4)entrance(pair,x,i===1?blue:green)
    else light(pair,x,1.68,1.29,1.88)
    if(i%2===0)dormer(pair,x,8.91,stone)
  }
  const m=house([-6432.25,-10314.65,-6427.2,-10307.1],10.27,8.72,3.08,2,1,ash)
  arch(m,m.bays[1],2.52,.74,.65,.19,.15)
  for(const k of sides)m.beam(m.bays[1],2.46,.19,m.bays[1]+k*.39,2.97,.19,.04,cream)
  shop([-6427.1,-10307,-6421.9,-10298.1],9.18,6.32,3.04,3,rubble,blue,true)
  house([-6421.85,-10298,-6417.5,-10290],8.84,8.14,3.28,3,1,lime)
  shop([-6417.4,-10289.8,-6411.8,-10279.6],10.7,8.24,3.34,3,ash,green)
  house([-6411.7,-10279.4,-6406,-10269],9.27,6.14,2.89,3,0,rubble,stone)
  marlborough()
  shop([-6393.6,-10247.3,-6388.5,-10238.5],10.2,8.68,3.02,3,ash,red,true)
  range([-6388.4,-10238.3,-6384.6,-10231.8],10.05,8.37,3.01,2,lime,slate,1.36)
  house([-6384.5,-10231.6,-6379.3,-10222.4],9.8,5.98,2.89,3,1,rubble,stone)
  shop([-6379.2,-10222.3,-6375.5,-10215.7],8.63,7.86,2.84,2,ash,blue)
  house([-6375.4,-10215.6,-6369.5,-10205.2],10.07,6.29,3.24,4,2,lime)
  for(const [a,b,A,B,d] of [[-6420,-10319,-6397,-10332,5.92],[-6409,-10296,-6383,-10310,4.72],
    [-6400,-10282,-6377,-10294,5.4],[-6374,-10241,-6344,-10257,4.18],
    [-6365,-10222,-6334,-10239,6.39]])wing([a,b,A,B],d,4.91,2.29)
  // West side above the Market Street turn.
  shop([-6432,-10280,-6438.6,-10290.2],7.86,8.4,2.86,3,ash,green)
  house([-6438.7,-10290.3,-6444.5,-10299.4],8.04,6.01,2.66,3,1,rubble)
  shop([-6444.6,-10299.5,-6453.2,-10310.7],9.41,7.98,3.14,3,lime,blue,true)
  house([-6453.3,-10310.8,-6461.8,-10320.6],9.38,8.4,3.17,4,2,ash)
}

export function woodstockMarket(g){
  // Corner lights and the fittings under the coach arches are
  // indicative. Stand clear of the kerb and carriage entrances.
  for(const p of [[-6602,-10258.3],[-6543,-10241.4],[-6517,-10238.8],
    [-6469,-10253.8],[-6421,-10198.8],[-6371,-10189.2]])lamp(p)
  parcel([[-6696,-10269],[-6602,-10264],[-6574,-10258],[-6572,-10247],
    [-6600,-10247],[-6688,-10258]],gravel)
  parcel([[-6570,-10263],[-6510,-10264],[-6431,-10285],[-6425,-10271],
    [-6503,-10253],[-6568,-10248]],gravel)
  oxfordStreet()
  // Chaucer’s House, 28 Park Street, NHLE 1262222. The older wing
  // follows the park boundary. Later right-hand door has a keyed head.
  const chaucer=house([-6727,-10255.9,-6711,-10261.25],8.94,6.29,3.55,4,3,rubble,stone)
  chaucer.box(-2,3.29,.08,11.94,.19,.2,trim)
  arch(chaucer,chaucer.bays[3],2.68,.79,.41,.21,.18)
  wing([-6724.6,-10266.4,-6735.2,-10285.9],5.89,5.32,2.83)
  house([-6710.75,-10261.44,-6700.46,-10265.3],7,5.71,2.71,3,1,ash)
  wing([-6702.5,-10274,-6704.3,-10311],5.42,4.74,2.14)
  for(const [x,z,h] of [[-6743,-10277,13],[-6751,-10268,11],[-6757,-10261,15],
    [-6752,-10294,17],[-6729,-10305,13],[-6719,-10313,12],[-6708,-10343,12]])tree(g,x,z,h)
  park(g)
  market()
}
