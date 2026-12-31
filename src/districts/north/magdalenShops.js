// The west side in 1907. The advertising elevation is unusually helpful
// about the case divisions and their lettering. Its six equally spaced
// southern windows do NOT divide the surviving original to either side
// of the centre. Keep Quinton's extension on the wider two house plots.
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {face,pi,sides,stack,groundLevel} from '../../architecture/range.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {retain} from '../../core/placement.js'
import {ivy} from '../../landscape/shoots.js'
import {pavedApron} from '../../survey/pavedApron.js'

const source='Oxford Historical Pageant Souvenir (1907), scan p.72. Bidwells, 1–12 Magdalen Street, 2025, figs 10–13, 1874 OS, 1897, 1909, 1911. OS 25-inch north inset.'
const inferred='Dimensions, changes of level, bracketing, colours, stock, blinds in use, return elevations, yard uses and roofs inferred.'
const stone=material('ashlar','#c5b391'),pale='#e3d3b0',slate=material('slate','#515559')
const red=material('brick','#984f39'),brown=material('brick','#8f513d'),wash=material('render','#c9bfa6')
const oak='#493224',iron='#34332f',draper='#223f39',lead='#5c5d60'
const corners=[[239.51,78.63],[237.57,72.36],[235.54,65.75],[232.37,55.25],[223.69,27.59]]

function shop(i,id,wall,eaves,depth,rise){
  const g=mitredRange({id:'magdalen-shops/'+id,period:1907,source,inferred,
    from:corners[i],to:corners[i+1],previous:corners[i-1],next:corners[i+2],
    frontDepth:i===3?.988:.842,depth,eaves,wall,roof:{rise,cover:slate,frontFascia:false}})
  const f=g.rear,n=Math.round(f.w/3.1)
  eavesGutter(f,f.w,eaves-.049)
  fallPipe(f,f.w/2-.217,eaves-.049,groundLevel(f,f.w/2-.217,.2),.162)
  for(let j=0;j<n;j++){
    const x=f.w*((j+.5)/n-.5)
    if(!j)f.door({id:'delivery',x,width:1.258,height:2.36,kind:'boarded',paint:oak})
    else light(f,x,1.894,1.144,1.512)
    for(let y=4.877;y<eaves-.91;y+=3.133)light(f,x,y,1.21,1.616)
  }
  for(const k of n<3?[1]:sides)stack(g.front,k*(g.front.w/2-.731),eaves+rise-.27,-depth/2,3,brown)
  return g
}
function light(f,x,y,width,height,lights=2,rows=4,kind='sash'){
  f.opening({id:'light-'+x+'-'+y,x,y,width,height,kind,lights,rows})
}
function sill(f,x,y,w){
  f.box(x,y-.071,.068,w+.211,.142,.317,stone)
  f.box(x,y-.017,.134,w+.26,.051,.277,pale)
  f.box(x,y-.061,.216,w+.22,.022,.059,'#927d64')
}
function band(f,y,p){
  f.moulding({y,colour:pale,profile:[[0,-.115],[p*.49,-.115],[p*.49,-.065],[p*.67,-.065],
    [p*.722,-.046],[p*.735,-.034],[p*.735,-.012],[p,-.012],[p,.053],[p*.96,.074],[0,.109]]})
}
function surround(f,x,y,w,h){
  light(f,x,y,w,h,2,2)
  sill(f,x,y-h/2,w)
  for(const k of sides){
    const u=x+k*(w/2+.071)
    f.box(u,y,.042,.143,h+.04,.18,stone)
    f.box(u+.034*k,y,.128,.044,h+.049,.041,pale)
    f.box(u-.052*k,y,.122,.016,h+.044,.034,pale)
  }
  f.box(x,y+h/2+.081,.074,w+.316,.164,.218,stone)
  f.box(x,y+h/2+.161,.159,w+.39,.047,.118,pale)
}
function pediment(f,x,y,w,round=false){
  f.box(x,y,.124,w,.132,.34,pale)
  f.box(x,y+.071,.143,w+.064,.034,.356,stone)
  f.box(x,y-.095,.074,w-.143,.067,.206,stone)
  if(!round){
    f.gable(x,y+.046,.107,.204,w*.196,w,pale,pi/2)
    for(const k of sides){
      f.beam(x+k*w*.525,y+.052,.219,x,y+.052+w*.208,.219,.105,stone)
      f.beam(x+k*w*.52,y+.097,.272,x,y+.097+w*.208,.272,.048,pale)
    }
  }else{
    const n=26
    for(let i=0;i<n;i++){
      const a=i*pi/n,b=(i+1)*pi/n
      const at=t=>[x-.5*w*Math.cos(t),y+.048+.229*w*Math.sin(t)]
      const [u,v]=at(a),[U,V]=at(b)
      f.box((u+U)/2,y+.032+(v+V-2*y)/4,.113,U-u+.004,(v+V)/2-y,.208,stone)
      f.beam(u,v,.212,U,V,.212,.115,pale)
      f.beam(u,v+.034,.268,U,V+.034,.268,.041,stone)
    }
  }
}

// Each dormer breaks through the pitch behind a baluster bay.
// Its apron disappears behind the open rail. A solid dark strip here
// would hide the changing light between the standards at street level.
function dormer(f,x,y,dormerId){
  const g=face(f,x,-1.196)
  g.box(0,y+.852,-1.492,1.427,1.943,2.578,slate)
  const cheek=f.elevation('roof-'+dormerId,g,{width:1.425,wall:stone,skin:true,base:y,top:y+1.788})
  light(cheek,0,y+.894,.93,1.322,2,2)
  pediment(g,0,y+1.738,1.657,true)
}
function parapet(f,l,r,y){
  const n=Math.round((r-l)/2.61),w=(r-l)/n
  f.box((r+l)/2,y+.897,.018,r-l,.122,.322,pale)
  f.box((r+l)/2,y+.972,.026,r-l+.038,.053,.371,stone)
  for(let j=0;j<=n;j++){
    const u=l+j*w
    f.box(u,y+.456,.039,.296,.884,.364,stone)
    f.box(u,y+.79,.039,.349,.126,.388,pale)
    f.box(u,y+.208,.039,.362,.225,.387,pale)
    if(j===n)continue
    const count=Math.max(4,Math.round((w-.336)/.264))
    for(let i=0;i<count;i++){
      const x=u+.168+(i+.5)*(w-.336)/count
      f.cyl(x,y+.284,.036,.103,.055,.308,pale,9)
      f.cyl(x,y+.594,.036,.055,.103,.307,pale,9)
      f.cyl(x,y+.435,.036,.109,.109,.044,stone,9)
      f.box(x,y+.788,.036,.181,.094,.177,stone)
    }
  }
}
function crown(f,x,y){
  const t=retain(f,'attic-crest')
  // Fan-shaped shoulders and a recessed oval panel under the flag.
  t.box(x,y+.68,.058,1.175,1.361,.517,stone)
  for(const k of sides){
    for(let j=0;j<12;j++){
      const at=i=>[x+k*(.564+1.662*Math.sin(pi*i/24)),y+.042+1.177*Math.cos(pi*i/24)]
      const [a,b]=at(j),[c,d]=at(j+1)
      t.box((a+c)/2,y+(b+d-2*y)/4,-.048,Math.abs(a-c)+.003,(b+d)/2-y,.293,stone)
      t.beam(a,b,.151,c,d,.151,.153,pale)
      t.beam(a,b+.045,.216,c,d+.045,.216,.044,stone)
      if(j%2===1)t.beam(x+k*.568,y+.035,.106,a,b,.106,.065,pale)
    }
    t.box(x+k*.578,y+.631,.213,.11,1.25,.221,pale)
  }
  for(const [a,z,col] of [[.47,.336,pale],[.401,.366,'#ac9b7b'],[.369,.388,pale]])
    t.ball(x,y+.664,z,a,1.27*a,.045,col)
  pediment(t,x,y+1.285,1.556,true)
  t.cyl(x,y+1.782,.054,.086,.158,.227,pale,10)
  t.ball(x,y+1.937,.054,.089,.147,.089,stone)
  f.cyl(x,y+1.376,-.563,.026,.071,5.794,oak,12)
}

function elliston(){
  const {front:f,ends}=shop(3,'elliston',stone,13.909,15.94,4.578)
  const l=-f.w/2,r=-l,c=r-9.834
  const axis=[l,l+9.54,c-2.29,c+2.29,r]
  const cases=[
    ['HOUSE FURNISHERS, DECORATORS','trunks'],['DRAPERS, SILK MERCERS','cloth'],
    ['HOSIERS, GLOVERS','wool'],['MILLINERS & COSTUMIERS','hats']
  ]
  for(let i=0;i<4;i++){
    const a=axis[i],b=axis[i+1],x=(a+b)/2,w=b-a,[name,trade]=cases[i]
    // The deep piers step out to the back of the common walk. Fit
    // each sill course between the stone bases, up to the shop door.
    const start=a+(i===0?.398:.222),span=b-(i===3?.398:.222)-start
    pavedApron(f,start,0,span,.497,Math.round(span/.847),1,.116,.101)
    recessedShop(f,{id:'case-'+i,x,width:w,setback:.798,
      shop:{tint:draper,entry:i===2?0:-1,displayOnly:i===1,lights:i===2?1:i===1?3:2,
        name,font:'roman',style:'iron',trade,shelves:2}})
    if(i===1||i===3)shopBlind(f,{id:'canvas-'+i,x,width:w-.416,tint:'#aa9366',
      striped:true,stripePitch:.211,head:[3.027,.091],rail:[2.409,2.427],pivot:[2.11,.013],drop:.192})
    if(i===2)continue
    for(let j=-1;j<=1;j++){
      const u=x+j*(w-.088)/3
      for(const [y,h] of [[5.785,2.079],[9.115,1.996],[12.139,1.644]])surround(f,u,y,1.211,h)
      pediment(f,u,7.069,1.968,j===0)
      dormer(f,u,13.92,i+'-'+j)
    }
  }
  const rail=retain(f,'shop-balustrade')
  for(let i=0;i<5;i++){
    const u=axis[i]+(i===0?.176:i===4?-.176:0)
    rail.box(u,2.018,.174,.36,3.88,.476,pale)
    f.obstacle(u,.231,.432,.488)
    for(const y of [.176,.491,3.063,3.567,3.807])rail.box(u,y,.246,.43,.119,.458,stone)
    rail.box(u,3.978,.19,.408,.447,.402,stone)
    rail.gable(u,4.167,.19,.478,.287,.563,pale,pi/2)
  }
  for(const [a,b] of [[l+.368,c-2.47],[c+2.47,r-.368]]){
    for(const y of [3.852,4.223])rail.box((a+b)/2,y,.161,b-a,.03,.044,iron)
    const n=Math.round((b-a)/.221)
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*(b-a)/n
      rail.cyl(x,4.068,.16,.013,.013,.529,iron,7)
      rail.cyl(x,4.348,.16,.004,.046,.102,iron,6)
      rail.ball(x,4.191,.158,.039,.046,.031,'#978059')
    }
  }
  f.sign('ELLISTON & CAVELL',c,3.991,.247,4.041,.477,draper,'#f3dfaf')
  for(const y of [8.059,10.674,13.531,13.822])band(f,y,y>13?.367:.213)
  for(const k of sides){
    f.box(c+k*2.079,10.003,.078,.427,11.955,.329,pale)
    for(const y of [4.56,7.963,10.694,13.873,15.934])f.box(c+k*2.079,y,.109,.553,.176,.386,stone)
    for(let j=0;j<17;j++)f.box(k*(r-.218),4.48+.535*j,.038,j%2?.446:.58,.525,.172,pale)
  }
  for(const y of [5.74,9.084,12.11])for(let j=-1;j<=1;j++)surround(f,c+1.194*j,y,.92,y<10?2:1.561)
  pediment(f,c,10.207,1.372,true)
  f.box(c,13.983,-1.455,4.387,3.757,2.57,stone)
  const top=f.elevation('attic',face(f,c,0),{wall:stone,width:4.354,skin:true,base:13.909,top:15.97})
  for(let j=-1;j<=1;j++)surround(top,j*1.186,14.871,.876,1.301)
  f.box(c,15.973,.079,4.639,.239,.581,pale)
  crown(f,c,16.059)
  parapet(rail,l+.154,c-2.248,13.899)
  parapet(rail,c+2.248,r-.154,13.899)
  const side=ends[1]
  for(let i=-2;i<=2;i++){
    const x=i*2.832+.21
    for(const y of [5.797,9.123,12.092])surround(side,x,y,1.348,y>10?1.64:1.96)
    if(i===2)side.door({id:'lane',x,width:1.611,paired:true,height:2.744,paint:draper})
    else light(side,x,2.163,1.72,2.247,3,4)
  }
  for(const y of [3.769,8.059,10.674,13.531])band(side,y,.238)
}

// The Bazaar's twin three-light frames, two curved display heads and
// left-hand entrance are visible on both dated plates. The three low
// attic gables belong to the stationer. The music rooms have one dormer.
function southern(){
  const {front:b}=shop(2,'bazaar',brown,11.748,13.18,2.93)
  recessedShop(b,{id:'wares',setback:.521,shop:{tint:'#2e2a28',trade:'china',entry:-1,
    lights:2,arched:true,name:'The DOMESTIC BAZAAR',font:'roman',shelves:3}})
  for(const y of [3.91,7.421,10.834,11.531])band(b,y,.237)
  for(const k of sides){
    const x=k*b.w/4
    for(const y of [5.69,9.081]){
      for(let j=-1;j<=1;j++){
        const u=x+j*1.294
        light(b,u,y,1.137,2.29,1,2)
        if(j>0)continue
        b.box(u+.647,y,.033,.157,2.374,.203,stone)
        b.box(u+.647,y,.153,.09,2.374,.064,pale)
      }
      for(const j of sides)b.box(x+2.058*j,y,.019,.268,2.445,.235,stone)
      b.box(x,y+1.211,.057,4.435,.208,.347,pale)
      sill(b,x,y-1.142,4.17)
    }
    for(let i=0;i<15;i++)b.box(k*(b.w/2-.217),4.214+i*.476,.046,i%2?.421:.595,.465,.143,stone)
  }
  const {front:e}=shop(1,'emberlin',wash,8.145,10.19,2.246)
  recessedShop(e,{id:'paper',setback:.544,shop:{tint:'#49352b',trade:'stationer',
    entry:-1,lights:2,name:'EMBERLIN',shelves:3}})
  for(const k of sides)light(e,k*1.584,4.791,1.368,1.744,3,4)
  for(let j=-1;j<=1;j++){
    const x=j*e.w/3
    const g=crossGable(e,'gable-'+j,{x,width:e.w/3,eaves:8.145,rise:1.385,depth:3.136,
      wall:wash,cover:slate,coping:lead,z:.045})
    light(e,x,6.832,.962,1.038,2,2,'casement')
    g.ball(0,9.681,.055,.071,.124,.072,lead)
  }
  for(const y of [5.904,8.098])e.box(0,y,.043,e.w,.13,.276,oak)
  const {front:t}=shop(0,'taphouse',wash,8.971,10.19,2.713)
  recessedShop(t,{id:'music',setback:.546,shop:{tint:'#34372f',trade:'music',
    entry:-1,lights:2,name:'TAPHOUSE',shelves:2}})
  for(const k of sides)for(const y of [4.854,7.339]){
    light(t,k*1.697,y,1.274,1.654,3,4)
    sill(t,k*1.697,y-.827,1.274)
  }
  t.sign('MUSIC\nROOMS',0,7.34,.018,1.927,1.128,wash.tint,'#534336')
  t.box(0,8.831,.141,t.w,.196,.297,pale)
  eavesGutter(t,t.w,8.984,.341)
  fallPipe(t,-t.w/2+.157,8.987,.027,.341)
  const g=crossGable(t,'loft',{x:0,width:1.421,eaves:9.764,rise:.568,base:8.971,
    depth:3.336,wall:wash,cover:slate,coping:lead,z:-.478})
  light(g,0,9.362,.851,.677,2,2,'casement')
  for(const k of sides)g.box(k*.648,9.343,-.93,.114,.787,1.853,lead)
}

// Long, narrow back ranges with open courts before the site amalgamations.
function yard(id,from,to,depth,eaves,n,wall,entry,cover=slate){
  const {front:f,rear:r,ends}=streetRange({id:'magdalen-shops/'+id+'-yard',period:1907,
    from,to,source,inferred,depth,eaves,wall,gableEnds:sides,roof:{rise:depth*.33,cover}})
  const w=f.w/n,door=w*(entry+.5-n/2)
  f.door({id:'entry',x:door,width:1.12,height:2.202,fanlight:'square',fanHeight:.277,paint:wall===red?draper:oak})
  f.box(door,2.704,.059,1.531,.169,.382,stone)
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2)
    if(i!==entry)light(f,x,1.68,1.248,1.442)
    if(eaves>5){
      light(f,x,eaves-1.612,1.162,1.418)
      light(r,-x,eaves-1.612,.993,1.204,2,3,'casement')
    }
    if(i<n-1&&i%2===0)f.box(x+w/2,3.061,.021,.093,.347,.073,iron)
  }
  for(const k of sides){
    const g=ends[k]
    if(eaves>5)light(g,0,eaves-1.591,1.106,1.457)
    if(k===-1)light(g,.847,1.687,.943,1.26,2,3,'casement')
    else g.door({id:'side',x:0,width:1.303,height:2.253,paint:oak,kind:'boarded'})
    if(k===-1&&n>4)ivy(g,[[-1.419,1.927,.082,1.04,1.489],[-1.604,3.211,.074,.711,1.015]])
  }
  for(const g of [f,r]){
    eavesGutter(g,g.w,eaves-.041)
    fallPipe(g,-g.w/2+.182,eaves-.041,groundLevel(g,-g.w/2+.182,.173))
  }
  if(n>2)stack(f,f.w/2-.694,eaves+depth*.33-.32,-depth/2,2,red)
}

export function magdalenShops(){
  elliston()
  southern()
  yard('high',[190.21,58.83],[213.47,50.49],5.52,6.54,7,brown,3)
  yard('middle',[191.72,66.72],[208.97,61.61],4.4,5.82,5,red,1,'#844e3d')
  yard('lime',[216.07,68.92],[196.4,74.08],4.332,5.84,6,wash,4)
  yard('east',[223.58,70.34],[216.97,72.21],5.08,4.66,2,red,0)
}
