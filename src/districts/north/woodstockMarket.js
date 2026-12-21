import {facingDepth} from '../../core/facade.js'
import {lamp,pendant} from '../central/pavement.js'
import {run,face,wall,pi,pitch,gradedSill,arch,stack,trim,brick,slate,iron,pane,pediment} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {streetRange,gateTower} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'

// Woodstock c.1905. OS 25-inch SP4416NW/NE at BM 327.3, Bank, P.O.
// and Inn; EA 1m DSM/DTM E444280–444640 N216690–216840. The surviving
// roof lines lie several metres north of the OS fronts. Keep the OS
// setbacks throughout. Sign painting, colours and unlisted shop glazing
// are interpretations. No present-day business names carried back.
const ash='#cdb893',lime='#e2d5b9',rubble='#baa98a',stone='#847767'
const green='#294539',red='#633129',cream='#eae2cb',blue='#303e46'
const sides=[-1,1]

function premises(ends,d,h,r,c,cover,gate=0){
  const s=run(...ends)
  const role=c===rubble?'rubble':c===ash?'ashlar':c==='#9a5c46'?'brick':'render'
  const spec={id:'woodstock/market/'+ends.slice(0,2).map(Math.abs).join('-'),period:1905,
    source:'OS 25-inch SP4416 NW/NE, EA DSM and DTM',
    inferred:'Roof divisions, rear openings, shop use and colours',
    width:s.w,depth:d,eaves:h,wall:material(role,c),roof:{rise:r,cover}}
  if(!gate)return streetRange(spec,s)
  const model=building(s,spec)
  const [front,rear]=gateTower(model,s,{...spec,radius:gate,spring:2.95,rise:.7})
  pitch(s,0,h,-d/2,s.w,d,r,cover,spec.wall)
  return {front,rear,model}
}

function light(f,x,y,w,h,n=2){
  f.opening({id:'sash-'+x+'-'+y,kind:'sash',x,y,width:w,height:h,lights:n,rows:4,
    trim:material('paint',cream)})
  f.box(x,y+h/2+.13,.06,w+.34,.21,.19,trim)
  f.box(x,y+h/2+.16,.11,.2,.31,.18,ash)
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
  f.door({id:'door-'+x,x,width:w,height:2.21,sill:gradedSill(f,x,w),paint:c,trim,
    fanlight:'square',fanHeight:.39,paired:w>1.35})
  for(const k of sides)f.box(x+k*(w/2+.09),1.34,.063,.17,2.86,.18,trim)
  f.box(x,2.81,.11,w+.48,.14,.27,trim)
}
function display(f,x,w,n,c,arched=false){
  f.part('case-'+x,{kind:'display',x,y:1.5,width:w,height:3,projection:.44})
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
  const g=face(f,x,-.32),wall=material('rubble',rubble)
  g.box(0,h+.785,-1.06-facingDepth/2,1.58,1.57,2.12-facingDepth,wall)
  const front=f.elevation('dormer-'+x,g,{width:1.58,base:h,top:h+1.57,wall,skin:true})
  front.opening({id:'light',kind:'casement',x:0,y:h+.96,width:1.04,height:.97,
    lights:2,rows:2,trim:material('paint',cream)})
  pitch(face(g,0,-1.02,pi/2),0,h+1.57,0,2.29,1.74,.69,roof,lime)
}
// The outer wall is registered once, including the occupied cheeks of
// carriage passages. Put the sash openings clear of the arch head.
function range(ends,d,h,r,n,c=ash,roof=slate,gate=0){
  const {front:f,rear}=premises(ends,d,h,r,c,roof,gate),w=f.w
  if(gate){
    arch(f,0,2.95,gate+.09,.7,.1,.26,trim)
    for(const k of sides){
      f.box(k*(gate+.12),1.41,.06,.27,3.12,.32,trim)
      f.box(k*(gate+.12),2.95,.09,.48,.19,.43,trim)
    }
    pendant(f,0,3.54,-d*.56)
    path([f.point(0,1.4),f.point(0,-d-1)],gate*1.88)
  }
  const xs=Array.from({length:n},(_,i)=>w*((i+.5)/n-.5))
  f.bays=xs
  f.yard=rear
  const levels=h>7.5?[gate?Math.max(4.63,h-3.86):h-3.86,h-1.22]:[gate?4.56:h-1.42]
  for(const x of xs)for(const y of levels){
    const top=h>7.5&&y>h-2
    if(!gate||Math.abs(x)>gate+.48||y>4.66)light(f,x,y,Math.min(w/n*.47,1.28),top?1.23:1.67)
    rear.opening({id:'yard-'+x+'-'+y,kind:'sash',x:-x,y,width:1.04,height:top?1.1:1.34,lights:2,rows:4})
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
  // The low stalls clear the first-floor sills and the projecting oriel.
  if(n&&h>=8.54){
    f.shop({id:'stall',width:f.w-.24,entry:k,tint:paint})
    return f
  }
  entrance(f,k*(f.w/2-1.01),paint)
  display(f,-k*.93,f.w-2.37,Math.ceil((f.w-2.37)/1.45),paint)
  return f
}
function wing(ends,d,h,r,roof=stone){
  const {front:f}=premises(ends,d,h,r,rubble,roof)
  const n=Math.floor(f.w/3.5)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5)
    if(i===0)f.door({id:'yard-door',kind:'boarded',x,width:1.36,height:2.09,sill:gradedSill(f,x,1.36),paint:green,paired:true})
    else f.opening({id:'lower-'+i,kind:'casement',x,y:1.46,width:1.22,height:1.21,lights:2,rows:3})
    if(h>4.6)f.opening({id:'upper-'+i,kind:'casement',x,y:h-1.17,width:1.1,height:1.23,lights:2,rows:3})
  }
}

function gardenWall(id,a,b,h){
  const boundary=wall(...a,...b,h)
  const garden=building(boundary,{id:'woodstock/'+id,period:1905,
    source:'OS SP4416 NW/NE, garden boundaries',inferred:'Wall height and coping',
    width:boundary.w,depth:.414,eaves:h,wall:material('rubble','#bba886'),
    outline:[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,z])=>boundary.survey(x*boundary.w/2,z*.207))})
  garden.elevation('street',face(boundary,0,.207),{base:-1.22})
  garden.part('coping',{kind:'coping',x:0,y:h,width:boundary.w+.118,height:.152,depth:.549})
}

function park(g){
  // POX0117214 (Taunt, 1900), looking east from Chaucer's House.
  // Three small gabled dormers before the quoined brick pair.
  const cottage=house([-6687,-10267.8,-6675,-10267.1],8.9,5.86,3.04,3,1,rubble,stone)
  for(const x of cottage.bays)dormer(cottage,x,5.86,stone)
  // NHLE 1262221. Brick pair with a continuous stone band and five bays.
  const pair=range([-6674.9,-10267.1,-6659.8,-10265.9],10.1,8.96,3.24,5,'#9a5c46')
  for(const [i,x] of pair.bays.entries()){
    if(i===0||i===3)entrance(pair,x,blue)
    else light(pair,x,1.64,1.34,1.77)
  }
  hood(pair,pair.bays[3])
  for(const y of [.43,3.21,6.17])pair.course({y,z:.05,height:.21,depth:.23,material:trim})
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
  const f=range([-6636.6,-10263.9,-6610.8,-10262.6],15.07,9.01,3.45,4,'#dfd1b4',stone)
  for(const u of [-9.76,3.1,9.65]){
    light(f,u,1.77,1.51,1.96)
    for(const k of sides)light(f,u+k*1.34,1.77,.73,1.96,1)
  }
  for(const u of [-5.28,-2.99])entrance(f,u,red)
  tree(g,-6606,-10266,12,513)
  // The garden wall follows the boundary, including the offset from
  // the house. Keep the opening beside the post office.
  gardenWall('fletcher-garden-wall',[-6610,-10262],[-6601,-10261],1.26)
  parcel([[-6610,-10262],[-6601,-10261],[-6602,-10299],[-6633,-10296],[-6633,-10278],[-6610,-10274]],lawn)
  tree(g,-6606.7,-10284.2,9.1,530)
  tree(g,-6618.2,-10290.6,12.5,531)
  // NHLE 1262220, 2–8 Park Street. Geograph 7329609 shows the
  // arched transoms, pale muntins and projecting sign looking west.
  const {front:po}=premises([-6597.5,-10256.5,-6573.3,-10256.1],6.65,5.79,2.87,rubble,stone)
  const {rear:back}=premises([...po.point(-po.w/2,-6.65),...po.point(po.w/2,-6.65)],6.3,5.79,2.81,rubble,stone)
  for(const u of [-9,-4,1,6,10])light(back,u,4.35,1.2,1.5)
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
  // OS yard returns. The narrow lane west of the brick pair continues
  // beyond these ranges. Outbuilding heights and stalls are inferred.
  wing([-6687.8,-10288.7,-6687.8,-10277],4.1,5.41,2.17)
  wing([-6671.34,-10286.4,-6671.34,-10277.19],5.71,4.96,2.3)
  wing([-6679.8,-10279.6,-6680.4,-10284.3],3.08,3.15,1.8)
  wing([-6631.98,-10279.41,-6632.61,-10285.14],4.31,5.47,2.27)
  wing([-6580.5,-10276.2,-6581.6,-10293.9],4.5,5.18,2.4)
  wing([-6580.5,-10287.9,-6577.1,-10289.1],4.93,3.67,1.86)
  wing([-6580,-10282,-6577,-10282.5],4,3.05,1.77)
  // The long lines north of the bank and the Ryres house are
  // boundaries between gardens, without the building stipple.
  gardenWall('park/ryres-close',[-6640.24,-10287.26],[-6644.25,-10305.12],1.13)
  gardenWall('park/brick-close',[-6661.62,-10279.42],[-6661.56,-10303.91],1.34)
  parcel([[-6661.4,-10286],[-6640.1,-10287.4],[-6644.4,-10305],[-6661.3,-10303.9]],lawn)
  broadleaf(g,-6654.7,-10293.4,8.36)
  broadleaf(g,-6648.46,-10301.4,7.82)
  wing([-6593.35,-10303.26,-6592.71,-10291.44],4.56,3.83,2.21)
  wing([-6676.4,-10283.5,-6675.3,-10278],4.05,3.9,1.91)
  wing([-6573.1,-10270.2,-6573.1,-10294.6],3.83,4.81,2.08)
  wing([-6647.56,-10276,-6647.56,-10284.37],5.03,5.64,2.67)
}

// NHLE 1052851. Three-bay front to the Star, with an open stable
// entry offset beside the house and a long wing behind its left end.
function market(){
  const inn=house([-6568.1,-10259.8,-6556,-10259.75],10.7,9.13,3.79,3,1,lime,stone)
  hood(inn,0)
  inn.sign('THE STAR INN',0,3.47,.13,6.3,.64,green,'#e3c77e')
  for(const k of sides)inn.box(k*4.01,.35,.08,3.83,.7,.23,rubble)
  wing([-6563,-10271,-6563,-10300],5,5.58,2.55)
  wing([-6562.9,-10294,-6549,-10295],5.1,2.97,2.03)
  wing([-6562.7,-10285.2,-6556.4,-10285.9],3.91,3.41,1.82)
  wing([-6549.62,-10280.16,-6550.12,-10290.47],5.46,4.91,2.31)
  wing([-6544.11,-10285.3,-6544.31,-10294.06],5.88,4.88,2.28)
  wing([-6557.31,-10293.7,-6557.28,-10289.98],1.83,3.38,1.72)
  // The two narrow roof strips converge at the back of the Star.
  wing([-6543.7,-10294.5,-6547,-10309],4.76,3.49,1.91)
  wing([-6538.95,-10285.15,-6539.21,-10294.8],4.68,4.51,2.06)
  wing([-6539.63,-10295.17,-6543.05,-10306.71],3.73,3.71,1.82)
  range([-6555.9,-10259.75,-6550.2,-10259.65],10.3,8.94,3.41,2,ash,stone,1.68)
  shop([-6550,-10259.65,-6542.2,-10259.55],9.43,8.98,3.16,2,rubble,green)
  house([-6542,-10259.55,-6533.4,-10259.45],7.9,6.42,3.11,3,1,lime)
  range([-6533.3,-10259.45,-6528,-10259.4],9,8.73,2.92,2,rubble,slate,1.41)
  shop([-6527.9,-10259.4,-6519.8,-10259.5],11.41,8.54,3.07,2,ash,red,true)
  shop([-6519.7,-10259.5,-6512.36,-10259.98],9.65,6.19,3.33,3,lime,green,false,stone)
  // No.1 Market Street, NHLE 1052855, two-storey canted oriel.
  // The later ground-floor window is replaced by a conjectural stall.
  const f=shop([-6510,-10260.1,-6502.3,-10261.9],10.4,8.89,3.03,0,rubble,blue)
  f.bay({id:'oriel',width:3.62,frontWidth:2.12,projection:1.01,lights:1,columns:3,
    returnColumns:2,rows:4,base:3.28,top:8.48,courses:[3.36,6.16,8.39],
    tiers:[{y:4.82,height:2.39},{y:7.31,height:1.81}]})
  // NHLE 1281460 and 1368009. Two-bay three-storey house at No.7
  // and lower attic shop at No.17. Intermediate divisions read from OS.
  // POX0136195 (1900–10), west towards the hall. Attic lights,
  // bowed glazing and a clipped tree on this side. Plot division inferred.
  const low=range([-6502.15,-10261.95,-6494,-10264.3],10,5.97,2.95,2,ash,stone)
  entrance(low,-2.84)
  low.bay({id:'stall',x:1.15,width:4.56,frontWidth:3.29,projection:.52,lights:3,
    columns:2,rows:4,y:1.66,height:1.87,base:0,top:2.83})
  for(const u of low.bays)dormer(low,u,5.97,stone)
  house([-6493.8,-10264.4,-6486.1,-10266.6],9.24,8.47,2.9,2,0,lime)
  shop([-6486,-10266.6,-6478.7,-10268.7],9.81,8.11,3.04,2,rubble,blue)
  house([-6478.6,-10268.7,-6469,-10271.5],9.84,6.27,3.48,3,1,ash,stone)
  const end=shop([-6468.9,-10271.6,-6456,-10275.6],10.8,6.34,3.1,3,rubble,green,true,stone)
  for(const u of [-4.1,0,4.1])dormer(end,u,6.34,stone)
  shop([-6456,-10275.6,-6443.3,-10279.6],9.36,8.43,3.61,4,lime,red)
  // Keep the hatched Star entry open to the yard. The cross range
  // is behind the cart turning space, with a smaller west return.
  wing([-6562.83,-10277.25,-6556.64,-10277.25],5.91,4.37,2.04)
  wing([-6553.1,-10275.4,-6545.3,-10275.6],3.97,3.31,1.68)
  wing([-6555.8,-10300.4,-6558.3,-10308.5],4.81,4.87,2.18)
  wing([-6551.4,-10270.3,-6543.7,-10270.5],4.24,3.28,1.87)
  wing([-6531.5,-10271,-6531.5,-10280.94],4.32,4.95,2.12)
  wing([-6504.62,-10277.1,-6505.04,-10285.1],4.71,3.29,1.75)
  wing([-6487.54,-10276.4,-6488.63,-10279.28],3.68,4.62,1.92)
  wing([-6495,-10291.2,-6489,-10291.9],4.51,3.33,1.65)
  wing([-6531.98,-10281.32,-6532.34,-10313.99],6.32,4.71,2.11)
  wing([-6523.51,-10274.37,-6524.74,-10281.27],3.47,4.53,1.91)
  wing([-6509.51,-10271.96,-6510.14,-10278.92],4.48,4.72,2.17)
  wing([-6515,-10272,-6516,-10284.2],3.78,4.71,2.11)
  wing([-6514.27,-10297.66,-6514.41,-10305.23],4.52,3.17,1.48)
  wing([-6501.91,-10297.7,-6502.62,-10304.92],7.68,4.12,2.39)
  wing([-6506.33,-10273.58,-6501.7,-10273.68],3.53,3.37,1.64)
  wing([-6497,-10276,-6499.54,-10289.96],4.12,4.71,2.11)
  wing([-6476.16,-10280.29,-6477.9,-10287.49],4.1,4.71,2.11)
  wing([-6466,-10286,-6479,-10304],5.1,4.71,2.11)
}
// NHLE 1052822, Nos.26 and 28. Geograph photograph reproduced by
// England Rover (2018/12, looking north along Oxford Street): staggered
// parapets, quoins and pale surround to the courtyard arch. Use the OS
// courtyard before modern conversion. Exclude later applied shop signs.
function marlborough(g){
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
    const cheek=a.elevation('pier-'+k,face(a,k*3.54,.16),{base:-.67,top:3.69,width:2.21,skin:true})
    light(cheek,0,1.76,1.18,1.72)
    dormer(a,k*2.31,9.38,stone)
  }
  for(const y of [3.98,4.48])a.box(0,y,.21,5.64,.19,.78,trim)
  a.box(0,4.22,.21,5.2,.43,.49,lime)
  for(let i=-12;i<=12;i++)a.box(i*.36,8.91,.18,.15,.18,.22,trim)
  // OS SP4416 NE, P.H. Rotate about the front, with the arch
  // centred at x=12.3. The western service court is open behind the
  // house. The stable ranges stop short of the transverse boundary.
  const p=(x,z)=>f.point(x,z)
  const left=house([...p(3.88,-9.84),...p(4.57,-23.81)],5.61,6.06,2.27,4,1,rubble,stone)
  for(const x of [-4.8,4.8])dormer(left,x,6.06,stone)
  wing([...p(6.26,-23.7),...p(6.03,-9.89)],4.41,4.8,2.07)
  wing([...p(4.61,-24.18),...p(5.85,-49.65)],5.91,5.04,2.19)
  wing([...p(-1.38,-41.55),...p(-1.15,-47.43)],2.91,3.29,1.62)
  wing([...p(15.46,-10.03),...p(15.61,-24.34)],1.51,3.49,1.54)
  wing([...p(15.78,-27.58),...p(17.11,-48.53)],3.45,4.68,1.79)
  wing([...p(17.4,-48.83),...p(17.76,-61.29)],5.52,4.91,2.1)
  wing([...p(17.91,-48.86),...p(22.39,-48.96)],4.98,3.18,1.64)
  parcel([p(10.57,-9.5),p(13.92,-9.5),p(13.92,-25),p(11.42,-48.48),
    p(6.12,-48.48),p(4.99,-24.16),p(10.61,-24.16)],gravel)
  path([p(12.27,-9.6),p(12.21,-25.6),p(8.96,-32.18),p(9.1,-46.8)],2.83)
  eastGardens(g,p)
}

// OS SP4416 NE. Work in metres along the Marlborough front and back
// from it. Each return follows its own party line. Narrow planted plots
// to either side of the stable courts have inferred deciduous planting.
function eastGardens(g,p){
  for(const [x,z,X,Z,d,h,r] of [
    [-46.37,-20.43,-45.57,-23.39,5.37,3.17,1.38],
    [-31.72,-20.54,-31.03,-36.8,4.27,4.79,2.21],
    [-26.83,-10.87,-26.57,-30.56,4.23,4.62,2.06],
    [-22.78,-22.54,-23.19,-10.91,3.66,4.93,1.92],
    [-4.44,-9.99,-4.14,-18.26,4.51,3.86,1.91],
    [-7.54,-41.38,-6.93,-49.4,4.78,3.47,1.57],
    [-4.24,-49.98,-3.71,-62.63,6.41,4.74,2.08],
    [-3.57,-48.1,.33,-48.11,10.85,3.48,1.77],
    [1.18,-57.3,5.61,-57.34,11.58,3.19,1.68],
    [-23.48,-62.81,-14.84,-62.67,4.74,3.18,1.63],
    [-13.73,-63.38,-4.03,-63.12,4.52,3.48,1.71],
    [17.37,-40.74,20.86,-40.66,5.31,3.47,1.49],
    [18.01,-54.52,21.38,-54.58,9.61,3.42,1.84],
    [17.43,-10.52,21.26,-10.42,19.14,4.93,1.97],
    [21.91,-37.76,23.81,-37.92,7.37,3.22,1.67],
    [23.65,-53.59,34.44,-53.74,3.03,3.66,1.57],
    [28.1,-17.3,28.32,-41.19,3.14,3.21,1.59],
    [34.32,-17.4,34.62,-41.54,5.64,5.36,2.41],
    [37.14,-10.4,44.95,-10.49,11.91,5.17,2.41],
    [43.06,-25.01,47.66,-25.23,5.99,3.49,1.72],
    [47.97,-9.16,53.49,-9.08,5.51,4.87,2.24],
    [57.81,-29.19,57.65,-24.56,3.11,3.19,1.41],
    [24.95,-61.87,30.09,-61.65,3.3,3.18,1.71],
    [44.24,-59.87,50.21,-59.84,3.91,3.28,1.83]
  ])wing([...p(x,z),...p(X,Z)],d,h,r)
  // The separate coach entry south of the inn opens into a small
  // turning court. Keep the access along the west flank of its range.
  parcel([p(23.11,-10.5),p(36.73,-10.5),p(36.73,-16.96),p(23.11,-16.96)],gravel)
  path([p(31.46,-9.45),p(31.46,-13.7),p(23.42,-13.7),p(23.42,-35.8)],1.93)
  for(const [id,x,z,X,Z,h] of [
    ['chapel-yard',-49.78,-25.31,-48.92,-58.7,1.21],
    ['inn-garden',-13.04,-23.14,-12.11,-40.99,1.47],
    ['inn-east',22.02,-12.38,22.18,-36.63,1.79],
    ['station-close',42.71,-31.65,43.08,-52.76,1.18],
    ['station-cross',43.36,-31.8,51.28,-31.3,1.12],
    ['station-return',51.28,-31.3,51.55,-57.36,1.28]
  ])gardenWall('market/'+id,p(x,z),p(X,Z),h)
  for(const [x,z,X,Z] of [[-28,-32,-14,-57],[-12,-23,-2,-40],[37,-32,51,-52],[52,-33,61,-57]])
    parcel([p(x,z),p(X,z),p(X,Z),p(x,Z)],lawn)
  for(const [x,z,h,seed] of [[-24,-44,8.91,541],[-18,-53,10.6,542],[-8,-29,7.23,543],
    [39,-44,8.17,544],[47,-36,6.28,545],[56,-50,10.29,546],[57,-37,7.24,547]])
    tree(g,...p(x,z),h,seed)
}

// Wesleys Oxford, Woodstock Methodist Church, woodstock-200.gif.
// Gable, flanking shafts, ball finial and projecting porch from the
// surviving west elevation. Height and lateral windows inferred.
function chapel(){
  const nave=run(-6420.4,-10299.7,-6404.9,-10308.2)
  const half=nave.w/2,depth=7.96,porchWidth=3.96,projection=1.61
  const near=(depth-porchWidth)/2,far=near+porchWidth
  const outline=[[-half,0],[half,0],[half,-depth],[-half,-depth],[-half,-far],
    [-half-projection,-far],[-half-projection,-near],[-half,-near]].map(p=>nave.survey(...p))
  const {front,rear,ends}=streetRange({id:'woodstock/wesleyan',period:1905,outline,
    source:'OS SP4416 NE, Wesleys Oxford Woodstock Methodist Church',
    inferred:'Eaves, window heads and porch depth',
    depth,eaves:7.91,wall:material('rubble',rubble),roof:{rise:3.54,cover:slate},gableEnds:[-1]},nave)
  for(const side of [front,rear])for(const x of [-5.8,-1.94,1.94,5.8])
    side.opening({id:'light-'+x,x,y:4.13,kind:'segmental',width:1.37,height:3.26,lights:2,bars:2})
  const g=ends[-1]
  g.opening({id:'great',x:0,y:6.13,kind:'segmental',width:2.62,height:2.78,rise:.73,lights:4,bars:1})
  for(const k of sides){
    g.opening({id:'side-'+k,x:k*2.8,y:4.21,kind:'segmental',width:.89,height:3.14,rise:.43,lights:1,bars:2})
    g.cyl(k*1.57,7.44,.11,.16,.2,6.06,trim,10)
    for(const y of [4.76,6.44,10.07,10.48])g.cyl(k*1.57,y,.11,.25,.24,.18,ash,10)
    g.beam(0,11.52,.04,k*4.07,7.89,.04,.13,trim)
  }
  g.cyl(0,11.64,0,.18,.24,.38,trim,10)
  const porch=g.elevation('porch',face(g,0,projection),{width:porchWidth,base:-.59,top:4.35,skin:true,wall:material('ashlar',lime)})
  g.box(0,1.88,.72,porchWidth,4.94,1.44,ash)
  g.block(0,projection/2,porchWidth,projection)
  g.box(0,4.47,.86,4.22,.26,1.83,trim)
  porch.door({id:'entry',width:1.86,height:2.76,paired:true,kind:'boarded',sill:.16,paint:'#523527'})
  arch(porch,0,2.93,1.15,.54,.12,.16)
}

function oxfordStreet(g){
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
  chapel()
  house([-6421.92,-10298.13,-6417.72,-10290.06],9.56,8.14,3.28,3,1,lime)
  shop([-6417.64,-10289.94,-6412.04,-10279.52],10.38,8.24,3.34,3,ash,green)
  house([-6411.91,-10279.33,-6405.8,-10268.8],9.74,6.14,2.89,3,0,rubble,stone)
  marlborough(g)
  shop([-6393.7,-10247.45,-6388.6,-10238.57],9.82,8.68,3.02,3,ash,red,true)
  range([-6388.6,-10238.57,-6384.69,-10231.84],9.51,8.37,3.01,2,lime,slate,1.36)
  house([-6384.69,-10231.84,-6379.54,-10222.39],9.23,5.98,2.89,3,1,rubble,stone)
  shop([-6379.54,-10222.39,-6375.67,-10215.77],8.45,7.86,2.84,2,ash,blue)
  house([-6375.67,-10215.77,-6370.55,-10206.93],9.68,6.29,3.24,4,2,lime)
  // OS bend. The fan of plots narrows towards the backs. Keep the
  // short street roofs separate from the deeper returns at the turn.
  house([-6461.4,-10348.9,-6453.7,-10341.1],9.28,5.83,2.91,3,1,rubble,stone)
  house([-6453.7,-10341.1,-6445,-10331],10.61,6.32,3.19,4,2,ash,stone)
  house([-6465.9,-10357.1,-6460,-10352.3],7.25,5.96,2.67,2,1,rubble,stone)
  wing([-6450.2,-10350.6,-6444,-10354.1],4.51,3.11,1.48)
  wing([-6452.3,-10354.8,-6445.7,-10359.8],6.34,4.8,2.11)
  wing([-6442,-10344,-6423.4,-10353.6],4.15,3.46,1.9)
  // The station approach runs along the southern party line. Leave
  // the break opposite the school's north wing and the two end yards.
  // Short projection behind the last Oxford Street house. The diagonal
  // strip beyond is an open way through to the station approach.
  wing([-6360.74,-10217.53,-6363.62,-10222.67],4.21,3.45,1.6)
  house([-6367.4,-10202.6,-6351.1,-10210.6],5.04,5.97,2.7,5,2,rubble,stone)
  house([-6351.1,-10210.6,-6340.7,-10216.4],6.04,5.65,2.44,3,1,ash,stone)
  wing([-6340.7,-10216.4,-6331.8,-10221.4],5.89,4.51,2.26)
  wing([-6331.6,-10221.5,-6325.9,-10224.8],5.28,3.29,1.95)
  // West side of the lane past the infirmary. The corner narrows
  // to a single room beside the eastern approach. OS shed heights inferred.
  house([-6304.8,-10238.51,-6310.2,-10249.35],8.52,5.78,2.75,3,2,rubble,stone)
  house([-6310.26,-10249.49,-6314.15,-10256.04],7.84,5.93,2.57,2,0,ash,stone)
  house([-6314.15,-10256.04,-6321.62,-10269.2],8.11,5.94,3.08,4,1,rubble,stone)
  wing([-6321.62,-10269.2,-6326.53,-10277.27],6.53,4.64,2.12)
  wing([-6338.9,-10257.6,-6333.3,-10247.6],3.48,3.1,1.6)
  wing([-6323.5,-10242.8,-6318.9,-10245.2],5.28,3.61,1.83)
  house([-6338.2,-10300.7,-6343,-10310.6],5.67,5.6,2.37,3,1,ash,stone)
  house([-6343.6,-10310.6,-6348.5,-10320.7],7.02,6.13,2.89,3,2,rubble,stone)
  wing([-6348.5,-10320.7,-6350.8,-10326.3],3.29,3.34,1.67)
  wing([-6357.4,-10340,-6361.4,-10350.6],5.19,4.96,2.29)
  wing([-6384.9,-10337.6,-6374.8,-10340.8],4.95,3.17,1.8)
  wing([-6379.1,-10354.3,-6370.7,-10357.4],4.53,3.86,1.74)
  wing([-6380.5,-10360.7,-6366.3,-10366.1],4.25,3.29,1.78)
  wing([-6433.1,-10333.8,-6420.7,-10339.9],3.62,3.69,1.71)
  // SP4416 NE. The two deep returns behind the pair step back
  // independently. Leave the narrow strip between them open.
  wing([-6426.8,-10326.6,-6413.1,-10333.5],4.12,4.93,2.08)
  wing([-6422.45,-10317.8,-6412.5,-10323.05],5.21,4.37,2.17,slate)
  wing([-6410.17,-10298.76,-6399.53,-10304.61],3.64,3.59,1.72)
  wing([-6418.4,-10310.12,-6409.8,-10314.79],3.56,3.16,1.49)
  // West side above the Market Street turn.
  shop([-6432,-10280,-6438.6,-10290.2],7.86,8.4,2.86,3,ash,green)
  house([-6438.7,-10290.3,-6444.5,-10299.4],8.04,6.01,2.66,3,1,rubble)
  shop([-6444.6,-10299.5,-6453.2,-10310.7],9.41,7.98,3.14,3,lime,blue,true)
  house([-6453.35,-10310.88,-6461.8,-10320.6],9.38,8.4,3.17,4,2,ash)
  house([-6461.8,-10320.6,-6470.2,-10329.9],9.12,6.25,3.08,3,1,rubble,stone)
  shop([-6470.35,-10330.02,-6478.1,-10337.35],8.05,6.41,3.02,3,ash,blue,true,stone)
  house([-6478.1,-10337.7,-6486.2,-10345.1],9.81,5.76,2.91,3,1,lime,stone)
  house([-6486.8,-10345.1,-6492.4,-10347.9],5.12,5.38,2.31,2,0,rubble,stone)
  wing([-6460.85,-10300.52,-6456.69,-10293.96],3.03,3.31,1.61)
  wing([-6459.6,-10291.4,-6454.5,-10285.9],4.87,4.63,2.04)
  wing([-6492.7,-10275.2,-6495.3,-10287.5],2.96,3.53,1.78)
  wing([-6459.3,-10301.9,-6470.6,-10317.3],5.13,4.85,2.18)
  wing([-6475,-10313.5,-6485,-10307.9],4.63,4.29,2.09)
  wing([-6484,-10329,-6490.6,-10318.3],4.23,3.08,1.94)
}

// OS SP4416 NW/NE. Northern back lane and the return down to
// the Star. Inferred two-storey stone houses and lower court ranges.
// Keep the unmapped spaces in front of the two detached ranges open.
function northernLane(){
  // Step down into the falling ground behind the lane.
  house([-6674.6,-10346.2,-6668.1,-10337.7],4.62,6.18,2.33,3,1,rubble,stone)
  wing([-6665.1,-10348.3,-6668.9,-10352.6],3.38,3.72,1.83)
  wing([-6666.8,-10336.5,-6662.6,-10331.6],5.8,4.96,2.41)
  wing([-6656.2,-10347.8,-6660,-10344.9],4.19,3.34,1.87)
  wing([-6686.1,-10342.6,-6680.5,-10343.9],3.54,3.25,1.69)
  house([-6635.1,-10340.6,-6623.5,-10343.4],5.75,5.81,3.09,3,1,ash,stone)
  house([-6623.5,-10343.4,-6612.6,-10347],5.94,5.62,2.95,3,0,rubble,stone)
  wing([-6680.1,-10324.4,-6674.4,-10326.8],4.14,3.19,1.72)
  wing([-6672.4,-10318.7,-6665.8,-10319.9],4.83,3.11,1.69)
  wing([-6663.8,-10321.5,-6660.4,-10322.8],3.8,2.94,1.46)
  wing([-6655.9,-10316.8,-6651.7,-10317.8],5.64,3.24,1.58)
  wing([-6655.7,-10309.6,-6640.5,-10311.8],4.84,3.96,1.91)
  wing([-6638,-10302.6,-6639.5,-10311.1],5.47,4.69,1.94)
  wing([-6663.1,-10304.1,-6666,-10314.9],5.92,4.83,2.07)
  wing([-6674.5,-10291.2,-6668.8,-10291.2],5.22,3.09,1.48)
  wing([-6643.9,-10328,-6638.9,-10329.4],5.27,3.43,1.76)

  house([-6582.3,-10342.7,-6579.7,-10334.8],5.39,5.62,2.72,2,0,rubble,stone)
  wing([-6574.2,-10336.9,-6568,-10336.2],6.41,4.96,2.11)
  wing([-6579.7,-10334.8,-6577,-10326.7],4.04,4.89,2.03)
  house([-6576.6,-10325,-6573.3,-10313],7.81,5.86,2.96,3,1,ash,stone)
  house([-6573.3,-10313,-6571.4,-10304],8.07,5.77,2.88,3,0,rubble,stone)
  wing([-6571.3,-10303.9,-6570.8,-10297.2],2.7,3.57,1.62)
  wing([-6555,-10305.3,-6550.8,-10306.5],5.12,3.18,1.57)
  wing([-6548.1,-10309.2,-6543.2,-10310.2],4.63,4.87,2.14)
  wing([-6538.3,-10307.2,-6539.3,-10314.3],3.6,5.12,2.22)

  // The long back building and its two short returns enclose a yard.
  house([-6526.1,-10351,-6532.6,-10350.9],8.04,6.13,3.02,2,0,ash,stone)
  house([-6514.4,-10350.4,-6526.1,-10351],7.53,6.29,3.15,4,2,rubble,stone)
  house([-6504.5,-10349.9,-6514.4,-10350.4],4.92,5.68,2.37,3,1,lime,stone)
  house([-6494.1,-10348.3,-6504.5,-10349.1],4.76,5.53,2.32,4,0,ash,stone)
  wing([-6525.9,-10343.3,-6525.4,-10336.1],5.41,4.91,2.29)
  wing([-6535.2,-10340.8,-6534.8,-10335.4],3.31,3.31,1.63)
  wing([-6534.8,-10331.6,-6522.4,-10332],3.41,3.16,1.59)
  wing([-6499.8,-10344.5,-6502.5,-10329.6],4.21,4.86,2.11)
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
  northernLane()
  oxfordStreet(g)
  // Chaucer’s House, 28 Park Street, NHLE 1262222. The older wing
  // follows the park boundary. Later right-hand door has a keyed head.
  // POX0117214. The circular stair lights align on the left,
  // beside keyed sashes. Mark the different masonry at the storey band.
  const chaucer=range([-6727,-10255.9,-6711,-10261.25],8.94,6.29,3.55,0,rubble,stone)
  for(const y of [1.67,4.83]){
    chaucer.cyl(-4.18,y,.035,.68,.68,.12,trim,28,0,pi/2)
    chaucer.cyl(-4.18,y,.101,.53,.53,.034,pane,28,0,pi/2)
    chaucer.box(-4.18,y,.139,.053,1.07,.064,cream)
    chaucer.box(-4.18,y,.139,1.07,.053,.064,cream)
    chaucer.part('round-'+y,{kind:'oculus',x:-4.18,y,width:1.36,height:1.36})
    for(const x of [-7.02,-.57,6.89])light(chaucer,x,y,1.13,1.79)
  }
  light(chaucer,3.01,4.83,1.11,1.72)
  entrance(chaucer,3.01,cream)
  for(const x of [-7,-3.5,0,3.5,7])light(chaucer.yard,x,4.76,1.04,1.33)
  chaucer.box(-3.45,3.29,.08,9.62,.19,.2,trim)
  arch(chaucer,3.01,2.68,.79,.41,.21,.18)
  wing([-6724.6,-10266.4,-6735.2,-10285.9],5.89,5.32,2.83)
  house([-6710.75,-10261.44,-6700.46,-10265.3],7,5.71,2.71,3,1,ash)
  // The OS lane runs on the east of the long outbuilding and
  // narrows between the detached stalls at its southern end.
  // SP4416 NW at BM 265. The low group beneath the lane
  // is broken around a yard, with three tree symbols on its west.
  house([-6700.46,-10265.3,-6694.62,-10267.21],6.92,5.39,2.45,2,0,rubble,stone)
  wing([-6701.91,-10375.64,-6711.89,-10375.9],4.53,4.73,2.08)
  house([-6712.04,-10375.9,-6718.29,-10375.8],9.23,5.81,2.42,2,1,rubble,stone)
  wing([-6718.45,-10375.82,-6721.83,-10375.91],5.29,3.37,1.63)
  wing([-6697.06,-10365.37,-6695.67,-10374.62],4.69,4.31,1.83)
  wing([-6681.1,-10371.72,-6683.16,-10360.25],4.79,4.75,2.02)
  wing([-6688.52,-10374.99,-6693.49,-10375.48],5.72,3.51,1.72)
  wing([-6708.41,-10343.56,-6697.17,-10345.05],4.13,3.42,1.67)
  wing([-6696.45,-10339.71,-6697.14,-10344.83],5.04,4.83,1.99)
  broadleaf(g,-6724.93,-10366.02,8.36,true)
  broadleaf(g,-6711.28,-10356.81,9.08,true)
  broadleaf(g,-6729.19,-10350.82,10.54,true)
  wing([-6693.5,-10293.7,-6693.8,-10307.5],5.42,4.74,2.14)
  wing([-6701.6,-10307.8,-6693.8,-10307.8],6.24,3.42,2.1)
  wing([-6695.1,-10322.2,-6695.7,-10330.6],5.4,5.23,2.3)
  wing([-6695.7,-10330.6,-6696.3,-10339.5],5.4,5.18,2.3)
  wing([-6698.2,-10277.1,-6693.2,-10277.4],3.37,3.04,1.42)
  wing([-6687.9,-10300.3,-6688.1,-10296.4],3.1,3.03,1.63)
  for(const [x,z,h] of [[-6743,-10277,13],[-6751,-10268,11],[-6757,-10261,15],
    [-6752,-10294,17],[-6729,-10305,13],[-6719,-10313,12],[-6714,-10340,12]])tree(g,x,z,h)
  park(g)
  market()
}
