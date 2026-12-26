import {retain} from '../../core/placement.js'
import {streetRange,projection,gateTower} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {run,face,slate,pi,sides,stack,brick,oak,trim,iron,pitch,pediment} from '../../architecture/range.js'
import {hoodMould,keyedSurround} from '../../architecture/hood.js'
import {crossGable} from '../../architecture/gable.js'
import {path} from '../../landscape/cover.js'
import {exchange} from './witneyExchange.js'
import {light,entry,bay,crossing,plot,dormer,ash,stone,wash,lime,wood,ochre,green,tile} from './witneyShops.js'
import {ledge,quoins,caseMould,eavesLine} from './witneyDressings.js'

function framed(f,id,x,y,w,h,n=2,rows=2,key=false){
  light(f,id,x,y,w,h,n,rows)
  caseMould(f,x,y-h/2,w,y+h/2)
  if(key)for(let j=-1;j<=1;j++)f.box(x+j*.17,y+h/2+.107,.074,.159,j?.211:.318,.195,trim)
}
function yard(rear,h,xs,door){
  for(const x of xs){
    light(rear,'room-'+x,x,h-1.28,1.19,1.44,2,3,'casement')
    if(h>7.7)light(rear,'middle-'+x,x,4.42,1.23,1.52)
    if(x===door)entry(rear,'back',x,.98,2.14,wood,null,'boarded')
    else light(rear,'lower-'+x,x,1.51,1.19,1.34,2,2,'casement')
  }
}

// POX0572053 (1974), NHLE 1213291. The carriage bay is part of the
// six-window range. Retain the rendered gabled porch but omit modern
// glazing and the low extensions either side of it.
function keys(){
  const spec=plot('cross-keys',[-15403.61,-3234.89,-15399.03,-3214.36],8.6,5.98,2.78,stone,tile,
    'POX0572053, NHLE 1213291')
  const {front:f,rear,lower}=crossing(spec,-8.23,3.55,2.89)
  const [bar,u]=lower(1.06)
  for(const x of [-8.23,-5.18,-2.07,4.21,7.87]){
    light(f,'chamber-'+x,x,4.47,1.41,1.38,2,3,'casement')
    f.box(x,5.266,.058,1.74,.16,.165,wood)
    light(rear,'yard-'+x,-x,4.47,1.12,1.26,2,2,'casement')
  }
  for(const x of [-3.25,5.97]){
    const [floor,v]=lower(x)
    light(floor,'bar-'+x,v,1.691,3.79,1.664,5,3,'casement')
    floor.box(v,2.626,.066,4.16,.18,.213,wood)
  }
  const p=face(bar,u,1.08)
  const porch=projection(bar,'porch',p,{width:3.81,base:-.61,top:5.98,depth:1.12,wall:lime})
  crossGable(porch,'head',{x:0,width:3.81,depth:3.68,eaves:5.98,rise:1.51,wall:lime,cover:tile})
  bar.obstacle(u,.54,3.81,1.08)
  light(porch,'chamber',0,4.59,1.29,1.34,2,3,'casement')
  entry(porch,'entry',0,1.23,2.21,wood)
  ledge(porch,2.86,2.14,0,.04,true)
  porch.sign('CROSS KEYS',0,3.46,.064,3.36,.504,green,trim)
  const [back,v]=lower(-2.3,true)
  entry(back,'yard-entry',v,1.03,2.14,wood,null)
  stack(f,-3.69,8.39,-4.3,3,brick)
}

function covered(id,ends,d){
  const s=run(...ends),h=5.93
  const spec=plot(id,ends,d,h,2.19,ochre,tile,'X on either side of Corn Exchange, arch inferred')
  const model=building(s,{...spec,width:s.w})
  const [front,rear]=gateTower(model,s,{...spec,radius:1.84,spring:2.59,rise:.608})
  pitch(s,0,h,-d/2,s.w,d,2.19,tile,ochre)
  light(front,'sash',0,4.62,1.35,1.67,3)
  light(rear,'loft',0,4.62,1.16,1.3,2,2,'casement')
  path([s.survey(0,3.2),s.survey(0,-d-5.1)],2.96)
}

// 13 Market Square, HGHS Nov 2025 p.11 figs 9–11. Gazette 11 March
// 1905 and 1900s fair postcard. Two narrow gables at Hicks, wider
// pairs above the drug store board. Ground cases hidden by fair stalls.
function fairRow(){
  const hicks=streetRange(plot('hicks',[-15389.61,-3181.6,-15388.82,-3173.59],11.63,6.59,3.52,wash,tile,
    'NHLE 1213293, HGHS p.11 figs 9–11, Witney Gazette 11 March 1905'))
  for(const x of [-1.92,1.81]){
    light(hicks.front,'sash-'+x,x,5.047,1.31,1.79)
    dormer(hicks.front,x,6.59)
  }
  hicks.front.shop({id:'barber',x:.84,width:5.36,name:'E. F. HICKS',trade:'barber',entry:-1,
    number:'13',tint:wood,style:'oak',lights:3,return:'square'})
  entry(hicks.front,'rooms',-2.864,1.01,2.29,wood)
  stack(hicks.front,-3.31,9.887,-5.82,2,brick)
  yard(hicks.rear,6.59,[-2,1.72],1.72)
  const {front:f,rear}=streetRange(plot('drug-stores',[-15387.68,-3173.4,-15386.13,-3164.41],
    11.97,6.78,3.26,ochre,tile,'NHLE 1213294, HGHS p.11 fig. 11'))
  for(const x of [-2.9,0,2.93])light(f,'sash-'+x,x,4.99,1.22,1.687,2,3)
  for(const k of sides)dormer(f,k*2.31,6.78,3)
  for(let x=-4.27;x<4.54;x+=.51)f.box(x,6.548,.131,.144,.227,.331,trim)
  f.sign('WITNEY DRUG STORES',0,6.192,.209,8.89,.59,green,trim)
  f.shop({id:'dispensary',x:-.97,width:6.69,trade:'drugs',style:'iron',tint:green,
    entry:0,arched:true,return:'splay',lights:2})
  entry(f,'house',3.303,1.19,2.306,green,'round')
  keyedSurround(f,{x:3.303,base:.11,width:1.28,spring:2.532,rise:.553})
  stack(f,-3.72,9.88,-6,3,brick)
  yard(rear,6.78,[-2.59,.12,2.85],-2.59)
}

// Taunt POX0118737 (1888). Three segmental caps over the balcony,
// then two tiers of paired panes. The iron diamonds and return depth
// are interpreted from the oblique. No secure trade attribution.
function balconyShop(){
  const {front:f,rear}=streetRange(plot('balcony-shop',[-15378.74,-3105.36,-15377.07,-3094.66],
    11.47,13.14,1.92,ash,slate,'Taunt POX0118737 (1888)'))
  f.shop({id:'showroom',width:f.w-1.18,style:'oak',tint:wood,entry:0,awning:'striped',awningTint:'#857364'})
  for(const x of [-2.78,0,2.78]){
    for(const [level,y,h] of [['first',5.377,2.68],['second',8.74,2.14],['third',11.61,1.78]]){
      framed(f,level+x,x,y,1.46,h,2,2)
      light(rear,level+x,-x,y,1.27,h-.34)
    }
    hoodMould(f,{x,spring:6.977,radius:1.118,rise:.529,thickness:.204})
    for(const k of sides)f.box(x+k*.81,6.82,.133,.2,.29,.36,trim)
  }
  quoins(f,13)
  ledge(f,12.86,f.w+.31,0,.147,true)
  f.box(0,13.431,-.104,f.w,.652,.419,ash)
  ledge(f,13.72,f.w+.19)
  const rail=retain(f,'balustrade')
  rail.box(0,3.81,.451,9.09,.172,1.143,iron)
  for(const y of [3.93,4.83]){
    rail.box(0,y,.973,9.12,.067,.059,iron)
    for(const k of sides)rail.box(k*4.5,y,.486,.071,.067,.973,iron)
  }
  for(let i=0;i<=18;i++){
    const x=(i-9)*.5
    rail.box(x,4.37,.971,.041,.918,.041,iron)
    if(i<18)for(const k of sides)for(const j of sides)
      rail.beam(x+.25,4.38+k*.444,.97,x+.25+j*.238,4.38,.97,.033,iron)
    if(i%3===0)rail.beam(x,3.24,.1,x,3.75,.91,.078,iron)
  }
  entry(rear,'stores',1.47,1.68,2.36,oak,null,'boarded')
  stack(f,3.78,14.62,-5.7,3,brick)
}

// POX0118737 shows the white face before the later strip. POX0572071,
// POX0650473 and POX0650449 give five upper bays, the square-headed
// way under the second, door and porch, then the lane behind it.
function crown(){
  const spec=plot('crown',[-15377.07,-3094.66,-15374.69,-3078.42],10.43,9.27,2.39,wash,slate,
    'POX0118737, POX0572071, POX0650473, POX0650449')
  const {front:f,rear,lower}=crossing(spec,-2.81,3.48,3.147)
  for(const x of [-6.37,-2.81,.34,2.98,6.39]){
    const end=Math.abs(x)>6
    light(f,'upper-'+x,x,7.919,1.37,1.68,2,4)
    light(f,'chamber-'+x,x,4.985,1.397,2.119,2,4)
    for(const y of [6.187,8.911])f.box(x,y,.064,1.77,.208,.194,ash)
    for(const y of [4.81,7.81])light(rear,'court-'+y+'-'+x,-x,y,1.23,1.52)
    if(x===-2.81)continue
    const [l,u]=lower(x)
    if(end){
      light(l,'tripartite-'+x,u,1.654,2.35,2,4,4)
      for(const k of sides)l.box(u+.61*k,1.66,.019,.113,2.04,.15,trim)
    }else if(x<1)light(l,'office',u,1.64,1.45,1.91,2,4)
    else{
      entry(l,'inn',u,1.52,2.043,wood,'round')
      for(const k of sides){
        l.cyl(u+k*1.13,1.473,.641,.139,.169,2.79,trim,12)
        for(const y of [.23,2.758])l.box(u+k*1.13,y,.641,.42,.27,.42,ash)
      }
      l.box(u,2.937,.41,2.96,.236,1.074,trim)
      for(const k of sides)l.obstacle(u+k*1.13,.641,.409,.409)
    }
  }
  const [l,u]=lower(1.41,true)
  entry(l,'service',u,1.13,2.21,oak,null,'boarded')
  ledge(f,9.086,f.w,0,.062,true)
  f.box(0,9.636,-.11,f.w,.663,.33,wash)
  ledge(f,9.947)
  for(const k of sides)stack(f,k*7.07,11.24,-5.4,3,brick)
}

// Individual breaks on SP3509, from the inn towards the Town Hall.
// POX0137301 (1900) gives the hipped end over a continuous shop.
function neighbours(id,ends,d,h,r,material,cover,axes,attics,shop,colour,source){
  const {front:f,rear}=streetRange(plot(id,ends,d,h,r,material,cover,source))
  for(const x of axes){
    light(f,'room-'+x,x,h>7.5?4.91:h-1.31,1.34,1.664,3)
    if(h>7.5)light(f,'top-'+x,x,h-1.067,1.23,1.31,2,3)
  }
  yard(rear,h,axes,axes[0])
  for(const x of attics)dormer(f,x,h)
  if(shop!=null)f.shop({id:'display',entry:shop,width:f.w-.61,style:'oak',tint:colour,return:'splay'})
  else{
    entry(f,'entry',axes[0],1.12,2.19,colour)
    for(const x of axes.slice(1))light(f,'lower-'+x,x,1.687,1.46,1.793,3)
  }
  stack(f,-f.w/2+.77,h+r-.46,-d/2,3,brick)
  return f
}

export function marketEast(){
  keys()
  neighbours('inn-south',[-15395.49,-3214.04,-15392.62,-3200.56],9.18,7.98,2.53,wash,slate,[-4.82,-1.5,1.65,4.99],[],null,wood)
  neighbours('fair-north',[-15392.62,-3200.56,-15391.08,-3191.65],7.7,6.68,3.21,ash,tile,[-3.1,.05,2.94],[-2.16,2.03],1,green)
  neighbours('fair-corner',[-15391.02,-3191.65,-15389.79,-3181.73],12.38,6.62,3.15,stone,tile,[-3.3,-.12,3.21],[-2.61,2.41],0,wood,'HGHS fig.11')
  fairRow()
  neighbours('exchange-north',[-15386.13,-3164.41,-15384.77,-3155.44],10.42,6.33,3.12,stone,tile,[-2.92,.17,3.12],[0],1,green)
  neighbours('narrow',[-15384.73,-3154.65,-15383.19,-3148.84],13.84,6.27,2.77,wash,slate,[-1.51,1.43],[],null,wood)
  covered('north-way',[-15383.67,-3148.44,-15382.93,-3142.7],8.51)
  covered('south-way',[-15381.11,-3129.12,-15380.44,-3124.13],7.26)
  exchange()
  const narrow=neighbours('exchange-south',[-15381.13,-3123.35,-15380.22,-3115.84],9.51,6.322,2.66,
    lime,slate,[-1.92,1.78],[],1,green,'POX0118737')
  eavesLine(narrow,6.322)
  const shop=neighbours('parapet-shop',[-15380.22,-3115.84,-15378.74,-3105.36],10.47,7.32,2.73,
    wash,tile,[0],[],0,wood,'POX0118737')
  framed(shop,'outer-left',-1.24,6.01,.79,1.79)
  framed(shop,'outer-right',1.24,6.01,.79,1.79)
  ledge(shop,7.155,shop.w,0,.061,true)
  balconyShop()
  crown()
}

// NHLE 1213446 and POX0137301 (1900). A lower projecting bar dies
// against the carriage pier. The coat of arms is indicated by its
// shield and foliate scrolls. Its heraldic charges are unresolved.
function marlborough(){
  const spec=plot('marlborough',[-15427.51,-3111.85,-15428.71,-3135.13],11.17,8.97,2.81,wash,slate,
    'NHLE 1213446, POX0137301 (1900)')
  const {front:f,rear,lower}=crossing(spec,9.45,3.48,3.26)
  for(const x of [-9.13,-4.867,-.63,3.46,8.65]){
    framed(f,'upper-'+x,x,7.664,1.339,1.629,2,3)
    framed(f,'first-'+x,x,4.943,1.451,2.11,2,4)
    for(const y of [4.613,7.48])light(rear,'court-'+x+'-'+y,-x,y,1.18,1.583)
  }
  const [l,u]=lower(-4.867)
  entry(l,'inn',u,1.384,2.332,wood)
  bay(l,u-4.26,3.57,'#66503a',false,2,4)
  for(const k of sides)l.beam(u+k*.791,2.401,.06,u+k*.791,2.863,.626,.108,trim)
  l.box(u,2.958,.337,2.249,.211,.834,trim)
  const bar=projection(l,'bar',face(l,u+7.231,1.089),{base:-.5,top:3.064,width:10.237,depth:1.12,wall:ash})
  l.obstacle(u+7.231,.526,10.236,1.124)
  for(const x of [-3.24,0,3.24]){
    light(bar,'bar-'+x,x,1.73,x?2.752:1.22,1.956,x?4:2,3)
    if(x)for(const k of sides)bar.box(x+k*.716,1.73,.007,.129,2.01,.15,trim)
  }
  ledge(bar,2.967,bar.w+.11,0,.132,true)
  f.sign('MARLBOROUGH HOTEL',2.36,3.467,1.228,10.252,.448,wood,trim)
  const crest=retain(f,'shield')
  crest.box(-4.867,3.473,.232,.63,.603,.187,ash)
  for(const k of sides)crest.beam(-4.867+k*.25,3.23,.232,-4.867,3.06,.232,.179,ash)
  for(const k of sides){
    crest.ball(-4.867+k*.399,3.524,.232,.128,.292,.134,trim)
    crest.beam(-4.867+k*.55,3.228,.232,-4.867,3.068,.232,.105,trim)
    stack(f,k*10.57,11.22,-5.6,4,brick)
  }
  const [back,v]=lower(2.31,true)
  entry(back,'yard',v,1.37,2.21,wood)
  eavesLine(f,8.97,sides)
  const wing=streetRange(plot('marlborough-wing',[-15439.44,-3129.43,-15467.41,-3128.24],
    6.556,5.537,2.518,stone,tile,'NHLE 1213446, rear four-window range'))
  for(const x of [-11.43,-4.23,2.84,10.63]){
    dormer(wing.front,x,5.537,2,true)
    light(wing.front,'upper-'+x,x,4.24,1.24,1.59,2,3)
    light(wing.front,'lower-'+x,x,1.47,x===2.84?2.42:1.36,1.68,x===2.84?4:2,3)
  }
  entry(wing.front,'stores',-.417,1.43,2.184,oak,null,'boarded')
  stack(wing.front,-6.54,7.629,-3.318,3,brick)
  path([[-15424,-3133.13],[-15441.26,-3132.69],[-15447,-3133]],3.21)
}

// NHLE 1213352. Set both Venetian centres between the same narrow
// side lights, with a lunette in the pediment, not a second clock.
function postOffice(){
  const {front:f,rear}=streetRange(plot('post-office',[-15429.47,-3229.28,-15429.13,-3248.56],
    12.42,7.37,3.41,ash,tile,'NHLE 1213352, POX0116178 (1904), POX0560956'))
  for(const x of [-7.73,-4.11,4.11,7.73]){
    framed(f,'office-'+x,x,1.938,1.67,2.25,1,2,true)
    framed(f,'room-'+x,x,5.426,1.63,2.07,1,2,true)
  }
  entry(f,'post',0,1.391,2.253,green,'round')
  light(f,'venetian',0,5.628,1.48,2.483,1,2,'fan')
  for(const k of sides){
    for(const [y,h] of [[1.754,1.74],[5.306,1.748]]){
      light(f,'flank-'+y+'-'+k,k*1.357,y,.585,h,1,2)
      f.box(k*1.041,y,.072,.123,h+.13,.186,trim)
      f.box(k*1.294,y+h/2+.121,.105,1.129,.153,.28,trim)
    }
    dormer(f,k*7.674,7.37,2,true)
    stack(f,k*6.36,10.107,-8.86,3,ash)
  }
  for(const y of [2.582,6.175])keyedSurround(f,{x:0,base:y-1.961,width:1.534,spring:y,rise:.743})
  f.sign('POST OFFICE',0,3.914,.161,4.039,.436,green,trim)
  pediment(f,0,7.537,11.48,2.61)
  for(let i=-21;i<=21;i++)f.box(i*.442,7.177,.197,.162,.177,.36,trim)
  ledge(f,7.284,f.w+.11,0,.143,true)
  f.box(0,7.611,-.064,f.w,.61,.258,ash)
  hoodMould(face(f,0,.251),{spring:8.137,radius:1.053,rise:1.052,thickness:.17})
  f.cyl(0,8.137,.269,.985,.985,.072,'#374040',28,0,pi/2)
  f.box(0,7.631,.342,2.24,1.026,.102,ash)
  ledge(f,8.033,2.261,0,.377)
  yard(rear,7.37,[-7.18,-3.45,0,3.84,7.21],3.84)
}

function batt(){
  const {front:f,rear}=streetRange(plot('batt-house',[-15430.4,-3180.03,-15430.43,-3196.06],
    10.73,9.22,3.06,ash,tile,'NHLE 1289128, POX0572066'))
  for(const x of [-5.92,-2.96,0,2.96,5.92]){
    if(x)framed(f,'ground-'+x,x,1.841,1.471,2.158,1,2,true)
    framed(f,'first-'+x,x,5.054,1.47,2.029,1,2,true)
    framed(f,'attic-'+x,x,7.96,1.358,1.512,1,2)
  }
  entry(f,'entrance',0,1.283,2.36,'#3b3024')
  pediment(f,0,3.101,2.727,.649)
  for(const k of sides){
    f.box(k*.937,1.607,.153,.274,2.836,.321,trim)
    for(const y of [.276,2.858])f.box(k*.937,y,.154,.422,.243,.44,trim)
    dormer(f,k*4.132,9.22)
    stack(f,k*7.18,11.97,-5.41,3,ash)
  }
  quoins(f,9.221)
  for(const y of [3.397,6.571,8.973])ledge(f,y,f.w,0,.12,y>8)
  f.box(0,9.524,-.056,f.w,.677,.326,ash)
  ledge(f,9.798)
  yard(rear,9.22,[-5.83,-2.8,2.92,5.82],-2.8)
  const turret=projection(rear,'stairs',face(rear,0,2.22),{base:-.71,top:8.51,width:3.18,depth:2.39,wall:stone})
  rear.block(0,1.11,3.18,2.22)
  for(const y of [2.96,6.16])light(turret,'landing-'+y,0,y,1.27,2.23,2,5)
  pitch(face(turret,0,-1.11,pi/2),0,8.51,0,2.26,3.18,1.4,tile,stone)
}

// POX0572068, 73, 75 and NHLE 1213413/1213430. No.12's canted
// display is to the right of the door. No.8 has a square return.
function hill(){
  const fourteen=neighbours('hill-14',[-15430.43,-3196.06,-15430.43,-3204.97],9.34,6.28,
    2.32,wash,slate,[-2.08,2.23],[],null,green,'POX0572068')
  caseMould(fourteen,-2.08,.06,1.23,2.806)
  const shops=[
    ['12',[-15430.43,-3204.97,-15430.1,-3210.38],7.57,6.49,2.49,lime,tile,[-1.241,1.021],-1.42,1,2.84],
    ['10',[-15430.1,-3210.38,-15429.64,-3220.54],9.77,6.45,2.95,ash,slate,[-3.23,-.176,3.19],-.39,-3.11,3.452],
    ['8',[-15429.64,-3220.54,-15429.49,-3227.87],8.8,5.79,2.45,wash,slate,[-1.64,1.921],1.966,-1.22,3.35]
  ]
  for(const [id,ends,d,h,r,c,cover,axes,x,u,w] of shops){
    const {front:f,rear}=streetRange(plot('hill-'+id,ends,d,h,r,c,cover,'NHLE 1213413, 1213430, POX0572073'))
    for(const a of axes)framed(f,'upper-'+a,a,h-1.326,1.236,1.619,id==='10'?1:2,id==='10'?2:3,id==='10')
    entry(f,'house',x,1.07,2.229,wood,id==='12'?'festoon':'square')
    bay(f,u,w,id==='12'?green:wood,id==='8',id==='12'?2:1,id==='12'?4:2)
    if(id==='10'){
      light(f,'plate',2.79,1.647,3.64,2.151,3,2,'fixed')
      ledge(f,2.893,4.027,2.79,.117)
      ledge(f,3.37)
    }else ledge(f,2.923,1.66,x,.132)
    stack(f,f.w/2-.68,h+r-.4,-d/2,2,brick)
    yard(rear,h,axes,axes[0])
  }
}

export function marketWest(){
  const bank=neighbours('bank-south',[-15426.88,-3102.08,-15427.26,-3111.71],13.16,
    8.87,2.16,ash,slate,[-3.13,.04,3.11],[],null,wood,'POX0137301')
  ledge(bank,3.281,bank.w,0,.142,true)
  marlborough()
  neighbours('bank-north',[-15428.64,-3135.81,-15428.18,-3146.78],9.24,7.82,2.78,wash,tile,[-3.44,.26,3.33],[],null,wood)
  neighbours('hill-south',[-15428.18,-3146.78,-15427.86,-3154.24],8.57,8.91,3.17,ash,tile,[-1.74,1.871],[],null,green)
  const eagle=neighbours('eagle',[-15429.57,-3154.48,-15429.61,-3163.92],11.94,8.82,3.28,stone,tile,[-3,.18,3.04],[],null,wood,'POX0572065')
  ledge(eagle,8.683,eagle.w,0,.063,true)
  neighbours('hill-middle',[-15429.62,-3163.92,-15430.36,-3180.03],10.5,6.27,2.74,
    wash,tile,[-6.23,-2.14,1.49,5.939],[-4.23,3.41],-1,green)
  batt()
  hill()
  postOffice()
}
