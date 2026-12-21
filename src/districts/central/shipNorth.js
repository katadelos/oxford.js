import {shipCorner as corner,sixteenEnd as shops,walkersEnd as walker,giles,broadCorner} from '../../survey/turlCorner.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {streetRange,projection} from '../../architecture/stoneRange.js'
import {streetHouse,sash,slateRoof} from '../../architecture/streetHouse.js'
import {hippedRange} from '../../architecture/hipped.js'
import {throughRange} from '../../architecture/passage.js'
import {crossGable} from '../../architecture/gable.js'
import {arch,face,run,stack,pitch,brick,iron,slate,trim,oak,sides} from '../../architecture/range.js'

// North side, west to east. 25-inch City plate SP514063. The churchyard
// rails and Walker's Turl return fix the ends. Compare the separate jetties
// and roof breaks in POX0071163 (1939), POX0077496 (1979) and June 2022
// Street View. The listing descriptions distinguish later roof windows.
const plaster=tint=>material('render',tint)
const lime=plaster('#e2d9c6'),buff=plaster('#caba9f'),grey=plaster('#c0c2b8')
const white='#e9dfc8',green='#24443c',blue='#293642',red='#763729'
const roof={...slateRoof,chimney:brick,parapet:false}
const church=[310.28,134.1],coach=[319.12,131.6],four=[330.83,128.12],five=[335.44,126.73]
const six=[339.85,125.43],eight=[345.79,123.69],nine=[349.07,122.78],ten=[352.64,121.78]
const eleven=[356.27,120.78],twelve=[360.78,119.55],thirteen=[365.05,118.45]
const fourteen=[373.93,115.89],sixteen=[385.09,112.45],end=[396.65,108.76]
const annexe=[405.31,105.91]
function site(id,from,to,depth,eaves,wall,rise,he){
  return {id:id.includes('/')?id:'ship-street/'+id,period:1913,from,to,depth,eaves,wall,roof:{...roof,rise},
    source:'Historic England '+he+'. POX0071163, POX0077496, Street View June 2022 and April 2026.',
    inferred:'Party walls and heights scaled from OS plan and surviving fabric. Rear openings, shop fittings and colours estimated.'}
}
function light(f,id,x,y,width,height,lights=3,rows=4,kind='sash'){
  f.opening({id,x,y,width,height,lights,rows,kind,trim:material('paint',white)})
}
function door(f,x,paint=green,id='door',fanlight='square'){
  f.door({id,x,width:.98,height:2.13,sill:.105,paint,trim:white,fanlight,fanHeight:.46})
}
function course(f,y,h=.135,d=.29,c=white){
  f.box(0,y,d*.27,f.w,h,d,c)
}
function hood(f,x,y,w){
  f.box(x,y,.075,w+.23,.126,.218,white)
  f.box(x,y+.086,.116,w+.36,.057,.316,trim)
}
function ledge(f,h){
  course(f,h+.27,.69,.23,f.wall??lime)
  course(f,h+.63,.102,.35,trim)
}
function west(){
  // 1–2 share the cornice, two dormers and a blind sash over the west end.
  const spec=site('1-2',church,coach,10.34,9.85,lime,2.73,'1067775')
  const {front:f}=streetHouse({...spec,bays:4,cornice:true,
    roof:{...spec.roof,dormers:[-2.39,2.38]},storeys:[{kind:'projection'},{kind:'projection'}],
    shop:{x:2.51,width:4.02,name:'',trade:'parcels',entry:-1,tint:blue}})
  for(const y of [5.12,8.08]){
    for(const [i,x] of [-2.16,-.46,1.57,3.5].entries())
      light(f,'sash-'+y+'-'+i,x,y,1.04,y<6?1.96:1.44,i===0?3:2)
    f.box(-3.81,y,.035,1.09,y<6?1.96:1.44,.08,'#c5baa5')
  }
  door(f,-.43)
  light(f,'parlour',-2.17,1.76,1.08,1.81)
  light(f,'west',-3.79,1.76,.93,1.81)
  const side=f.elevation('churchyard',face(f,-f.w/2,-5.17,-Math.PI/2),{width:10.34})
  for(const y of [1.64,5.12,8.08])for(const x of [-2.57,2.73])
    light(side,'return-'+y+'-'+x,x,y,x<0?.69:1.02,1.58,2)
  const a=run(...coach,...four),x=-a.w/2+1.64
  const inn=site('3',coach,four,9.44,10.25,lime,2.83,'1047124')
  const {ends}=throughRange(a,inn,{id:'coachway',x,width:2.54,height:3.09,lintel:white})
  pitch(a,0,10.25,-4.72,a.w,9.44,2.83,slate,lime)
  stack(a,4.85,12.77,-4.72,3,brick)
  for(const [j,{upper,flanks}] of ends.entries()){
    const t=flanks[1]
    for(let i=0;i<4;i++)light(t,'office-'+i,(i-1.5)*2.11,1.64,1.22,1.99,2,2)
    for(let i=-2;i<=2;i++)for(const y of [5.07,8.34])
      light(upper,'upper-'+i+'-'+y,i*2.38,y,1.19,y<7?2.13:1.67)
    course(upper,10.14,.22,.46)
    arch(upper,j?-x:x,2.71,1.25,.39,.074,.137,white)
  }
  streetHouse({...site('4',four,five,8.72,9.57,lime,2.74,'1067749'),
    roof:{...roof,rise:2.74,dormers:[0]},bays:2,cornice:true,rooms:{bays:2,entrance:1},storeys:[sash,sash]})
  streetHouse({...site('5',five,six,8.2,9.51,lime,2.6,'1369469'),
    bays:2,cornice:true,storeys:[sash,sash],shop:{name:'',trade:'cloth',entry:-1,arched:true,lights:3,tint:oak}})
}

// Project only the upper storeys. Each projection is a cut elevation,
// including the soffit, deep sash linings and the exposed side cheeks.
function jetty(b,h,z=.41,base=3.12){
  const f=b.front,w=f.w-.04
  const upper=projection(b.model,'jetty',face(f,0,z),{width:w,depth:z+.04,base,top:h,wall:b.wall})
  course(upper,base+.096,.174,.18)
  course(upper,h-.09,.186,.35)
  for(const x of [-w*.45,0,w*.45]){
    f.beam(x,base-.43,.075,x,base-.045,z,.122,oak)
    f.box(x,base-.067,z*.49,.14,.122,z+.14,trim)
  }
  return upper
}
function house(spec){
  const b=spec.rightBoundary?mitredRange(spec):streetRange(spec)
  b.wall=spec.wall
  stack(b.front,b.front.w/2-.51,spec.eaves+spec.roof.rise-.32,-spec.depth/2,2,brick)
  for(let i=0;i<Math.round(b.front.w/3);i++)for(let y=1.57;y<spec.eaves-.68;y+=2.98)
    light(b.rear,'rear-'+i+'-'+y,b.front.w*((i+.5)/Math.round(b.front.w/3)-.5),y,1.07,1.46,2)
  return b
}
function bracketed(){
  const b=house(site('6',six,eight,8.98,9.52,buff,2.22,'1047086')),f=jetty(b,9.52)
  door(b.front,-2.04)
  light(b.front,'casement',.52,1.71,2.43,1.48,3,4,'casement')
  for(const k of sides){
    for(let i=0;i<13;i++)f.box(k*(f.w/2-.244),3.44+i*.48,.046,i%2?.41:.62,.44,.137,white)
    for(const y of [5.03,8.02])light(f,'sash-'+y+'-'+k,1.31*k,y,1.18,y<7?1.99:1.54)
    f.box(k*1.31,6.13,.096,.25,.31,.18,trim)
  }
  for(const x of [-.43,1.08])light(b.front,'cellar-'+x,x,.41,1.04,.39,3,1,'fixed')
  const shop=house(site('8',eight,nine,8.69,8.89,lime,2.03,'1369470'))
  shop.front.shop({name:'',trade:'parcels',tint:green,entry:-1,return:'square'})
  const a=jetty(shop,8.89,.51,3.73)
  for(const y of [5.11,7.59])light(a,'front-'+y,0,y,1.33,1.61,2)
  const n=house(site('9',nine,ten,8.09,8.66,grey,2.31,'1047087')).front
  door(n,1.02,blue)
  light(n,'ground',-.71,1.44,1.46,1.69,3,4,'casement')
  n.bay({id:'oriel',width:2.72,frontWidth:1.49,projection:.5,y:4.44,height:1.89,lights:1,columns:3,returnColumns:1,rows:4,surround:grey})
  light(n,'second',0,7.32,1.29,1.62)
}

function gabled(no,from,to,wall,h,he){
  const b=house(site(no,from,to,8.24,h,wall,2.89,he))
  const f=b.front,west=no==='10',u=west?f:jetty(b,h)
  door(f,west?1.07:-1.29,west?oak:blue)
  light(f,'lower',west?-.61:.55,1.5,west?1.44:2.02,1.64,3,4,west?'sash':'casement')
  light(u,'first',0,4.52,1.23,1.76)
  const g=crossGable(u,'attic',{x:0,width:u.w-.04,z:.12,eaves:h,rise:2.74,depth:4.13,wall,cover:slate,coping:oak})
  light(g,'light',0,h+.78,1.15,1.19,3)
  if(west)hood(g,0,h+1.43,1.15)
}

function centre(){
  gabled('10',ten,eleven,plaster('#956e64'),6.01,'1047088')
  const b=streetHouse({...site('11',eleven,twelve,8.67,11.93,lime,2.49,'1369471'),
    bays:1,storeys:[{kind:'projection'},{kind:'projection'},{kind:'projection'}],
    cornice:true,roof:{...roof,rise:2.49,dormers:[0],parapet:true}})
  const f=b.front
  for(let i=0;i<9;i++)f.course({y:.18+i*.36,z:.059,height:.343,depth:.17,material:'#b67854'})
  door(f,-1.48,white,'entry','round')
  light(f,'lower',.61,1.67,2.24,1.77,3,4,'casement')
  course(f,3.24,.22,.48)
  f.bay({id:'bow',x:.26,width:3.41,frontWidth:1.57,projection:.58,base:3.38,top:11.69,
    tiers:[{y:4.79,height:2.08},{y:7.72,height:1.86},{y:10.47,height:1.53}],lights:1,
    columns:3,returnColumns:2,rows:4,courses:[6.14,8.94],surround:lime})
  f.cyl(-2.08,5.91,.214,.061,.061,11.77,iron,8)
  gabled('12',twelve,thirteen,grey,6.24,'1047089')
  const c=house(site('13',thirteen,fourteen,9.04,9.69,lime,2.6,'1369472'))
  const u=jetty(c,9.69,.53)
  door(c.front,-.26,red)
  for(const k of sides)light(c.front,'ground-'+k,k*2.78,1.63,1.29,1.91)
  for(const x of [-2.77,0,2.77])for(const y of [5.01,8.12])
    light(u,'front-'+x+'-'+y,x,y,1.14,y<7?2.04:1.57)
  const attic=projection(c.model,'attic',face(c.front,0,-1.31),{base:10.31,top:11.62,depth:2.11,width:5.88,wall:lime})
  attic.box(0,11.66,-1.13,6.09,.14,2.54,slate)
  for(const x of [-1.97,0,1.97])light(attic,'window-'+x,x,10.99,1.43,.93,2,3,'casement')
}

function parapets(){
  // The moulded first floor and parapet continue over three doorways.
  const b=house(site('14-15',fourteen,sixteen,9.29,8.97,grey,1.77,'1047090'))
  const a=jetty(b,8.97,.37)
  ledge(a,8.97)
  for(const x of [-4.87,.53])door(b.front,x,green,'door-'+x)
  for(const x of [-3.24,-1.67,2.28,4.25])light(b.front,'parlour-'+x,x,1.57,1.22,1.72,2)
  for(const x of [-3.33,.11,3.27]){
    const w=x===.11?1.08:2.03
    for(const y of [4.82,7.58])light(a,'sash-'+x+'-'+y,x,y,w,y<6?1.91:1.42,w>2?4:2)
    hood(a,x,5.87,w)
  }
  const c=house(site('16',sixteen,end,8.93,8.97,lime,1.87,'1369473'))
  const f=jetty(c,8.97,.38)
  ledge(f,8.97)
  door(c.front,-4.91)
  door(c.front,1.71,blue,'lodging')
  for(const x of [-2.33,3.83])light(c.front,'ground-'+x,x,1.46,1.47,1.79,2)
  for(const x of [-3.57,-.32,3.56]){
    const w=x< -2?2.03:1.13
    light(f,'first-'+x,x,4.82,w,1.92,w>2?4:2)
    hood(f,x,5.88,w)
    light(f,'second-'+x,x,7.54,x===-.32?1.31:1.93,1.21,x===-.32?2:3,3,'casement')
  }
}

export function sixteenSite(){
  return {...site('turl-street/16',corner,shops,8.49,12.69,lime,1.45,'1047098, POX0410191'),
    roof:{rise:1.45,cover:slate}}
}
export function sixteenEntrance(f){
  // April 2026 view from the junction. Open spandrels, two concentric
  // lead bands and scalloped outer lights above the pair and both singles.
  f.door({id:'entrance',x:2.52,z:.111,width:1.46,height:2.24,sill:.12,paired:true,
    paint:white,trim:white,fanlight:'festoon',fanHeight:.92})
}
function cornerLights(f,axes,east=false){
  for(const [i,x] of axes.entries()){
    for(const y of [5.39,8.55,11.28]){
      if(east&&i===1&&y===8.55)f.box(x,y,.034,1.17,1.75,.085,'#c6bdac')
      else light(f,'storey-'+y+'-'+i,x,y,1.23,y<7?2.11:y<10?1.75:1.47)
      if(y<7)hood(f,x,6.56,1.22)
    }
  }
  for(let i=0;i<10;i++)f.course({y:.16+i*.33,z:.05,height:.31,depth:.144,material:'#cebfaa'})
  course(f,3.41,.24,.37)
  course(f,3.63,.096,.49)
  ledge(f,12.69)
}
export function turl(){
  // 16 turns onto Ship. POX0410191–2 show the blocked lights, the
  // three-bay return and the drop of a full storey to Nos 17–19.
  const a=house(site('turl-wing',end,annexe,7.74,10.98,lime,1.72,'1047098'))
  const r=jetty(a,10.98,.31)
  for(const x of [-3.53,3.41])door(a.front,x,blue,'rooms-'+x)
  light(a.front,'ground',-.71,1.6,1.74,1.75,2)
  light(r,'balcony',-.66,4.83,1.31,2.12)
  light(r,'stair',2.47,4.86,.71,1.25,2)
  light(r,'upper',-.66,8.71,1.27,1.79)
  hood(r,-.66,5.99,1.38)
  for(const y of [3.79,4.43])r.box(-.66,y,.44,1.67,.05,.048,iron)
  for(let i=-5;i<=5;i++)r.box(-.66+i*.157,4.11,.44,.028,.66,.031,iron)
  for(const k of sides)r.box(-.66+k*.79,3.79,.22,.061,.061,.44,iron)

  const b=hippedRange(sixteenSite())
  const f=b.front,g=b.left
  cornerLights(f,[-2.68,-.26,2.52],true)
  cornerLights(g,[-2.88,-.66,1.88])
  sixteenEntrance(f)
  for(const k of sides){
    const u=2.52+k*1.044
    f.box(u,1.75,.058,.455,3.67,.232,white)
    f.box(u,3.55,.101,.552,.14,.322,trim)
  }
  f.box(2.52,3.71,.126,2.73,.186,.398,white)
  for(const x of [-2.68,-.26]){
    light(f,'restaurant-'+x,x,1.71,1.42,2.08)
    hood(f,x,2.93,1.52)
    for(const k of sides)f.cyl(x+k*.56,2.83,.189,.068,.068,.068,trim,10,0,Math.PI/2)
  }
  for(const x of [-2.88,-.66,1.88])light(g,'restaurant-'+x,x,1.74,1.26,2.01)
  g.sign('SHIP STREET',3.24,3.42,.286,1.58,.241,iron,white)

  const boundary=walker.map((v,i)=>v+giles[i]-broadCorner[i])
  const row=house({...site('turl-street/17-19',shops,walker,4.44,10.27,grey,1.23,'1372887, POX0410192'),
    rightBoundary:boundary,previous:corner}).front
  for(const x of [-4.19,-2.07,.11,2.14,4.31]){
    light(row,'first-'+x,x,5.32,1.22,2.16)
    hood(row,x,6.51,1.24)
    light(row,'second-'+x,x,8.54,1.19,1.58)
  }
  ledge(row,10.27)
  const w=row.w
  for(const [id,x] of [['south',-.74],['north',.65]]){
    row.door({id,x,z:.046,width:.98,height:2.35,sill:.13,paint:white,trim:white,fanlight:'festoon',fanHeight:.89})
    hood(row,x,3.56,1.09)
  }
  light(row,'fan',-3.13,1.66,2.74,2.91,4,4,'fan')
  row.shop({id:'case',x:w/4+.63,width:w/2-1.26,name:'',entry:1,tint:blue,trade:'books',return:'square'})
  course(row,3.81)
}
export function shipRow(){
  west()
  bracketed()
  centre()
  parapets()
}
export function shipNorth(){
  shipRow()
  turl()
}
