import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {face,pi,run,sides,stack} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {portico} from '../../architecture/classical/portico.js'
import {archPath} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {compoundPier} from '../../architecture/masonry/compoundPier.js'
import {carving} from '../../architecture/ornament/relief.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {retain} from '../../core/placement.js'
import {plot,sash,entry} from './newRoadShops.js'
import {worklight,workshopEnd,laneHouse,yardGate,yardDrain} from './newRoadLane.js'
import {border,gardenWall,gatePier,rail} from './newRoadEdges.js'
import {standard,shrub} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {flatArch} from '../../architecture/masonry/brickwork.js'

const brick=material('brick','#955845'),pale=material('render','#c4b497'),stone='#c4b291'
const trim='#e1d0b1',ash=material('ashlar',stone),iron='#283233',slate='#515054'
const record='OS city. OA Worcester Street Car Park fig 10. Kelly’s, Oxford p.246 (Leicester p16445coll4/51951), Bulwarks Lane to no.14. Kelly’s p.297, Leicester p16445coll4/49354. Anchor Hotel, Pubwiki 1911.'
const guess='Street numbers apportioned to map divisions. Trades guide fittings. Elevations, glazing, pitches, materials and yard uses conjectural.'
const anchor=record+' Taunt POX0105694 locates the fork and iron enclosure, Minn POX0149519 looks across to the north frontage.'

function printingOffice(lots){
  // No. 11 before the steel and concrete replacement (Oxfordshire
  // Buildings Index, O Monthly, Sept 1932, p.14). Bind the turn along
  // Bulwarks Lane to the same flank that cuts off the corner yard.
  const times=plot('11',[[115.8,334.41],[124.1,338.59],[127.42,332.71],[114.71,324.1]],
    9.636,brick,{record,guess,pitch:.651})
  const f=times.front
  f.shop({id:'paper',trade:'paper',name:'OXFORD  TIMES',number:'11',x:1.01,width:f.w-2.165,entry:-1,tint:'#2d433c',style:'iron',lights:3})
  entry(f,'offices',-3.486,1.236)
  for(const x of [-3.138,0,3.138]){
    for(const y of [5.217,8.023]){
      sash(f,'office-'+x+'-'+y,x,y,1.419,1.816,2)
      f.box(x,y+1.04,.041,1.738,.224,.199,ash)
    }
    worklight(times.left,'lane-'+x,x,2.614,1.838,2.704)
    for(const y of [5.319,8.028])sash(times.left,'return-'+x+'-'+y,x,y)
  }
  times.belt.moulding({y:4.013,colour:trim,profile:[[0,-.083],[.141,-.083],[.165,.067],[0,.106]]})
  workshopEnd(times.left,9.636,3.138)
  flatArch(times.left,{width:1.116,field:brick,brick:'#a54831',joint:.006,
    positions:[5.319,8.028].flatMap(y=>[-3.138,0,3.138].map(x=>({x,y:y+.8665})))})
  stack(f,1.835,11.305,-3.678,4,brick)
  const parts=[
    ['back',[[112.43,303.808],[112.815,307.62],[118.031,306.95],[117.68,302.91]],5.24,brick],
    ['stores',[[112.815,307.62],[113.216,311.61],[118.617,311.14],[118.031,306.95]],5.938,pale],
    ['case',[[113.216,311.61],[113.691,316.027],[119.036,315.308],[118.617,311.14]],6.32,brick],
    ['press',[[113.691,316.027],[114.71,324.1],[120.237,327.844],[119.036,315.308]],6.685,brick]
  ]
  for(const [id,plan,h,wall] of parts){
    const p=plot('bulwarks-'+id,plan,h,wall,{gables:[1,3],pitch:.617,record,guess})
    const g=p.front
    if(id==='press'){
      for(const x of [-2.552,0,2.552]){
        for(const y of [2.003,4.981])worklight(g,'case-'+x+'-'+y,x,y,1.786,2.252)
      }
      workshopEnd(g,h,2.552)
      yardGate(p.rear,-1.917,2.195)
      for(const x of [-2.923,0,2.923])worklight(p.rear,'loft-'+x,x,4.908,1.768,2.115)
      for(const x of [-4.541,2.923])worklight(p.rear,'room-'+x,x,1.75,1.768,1.837)
      yardDrain(p.rear,h)
    }else{
      laneHouse(p,id,h)
      sash(p.rear,'back',0,h-1.398)
      if(id!=='stores')stack(g,g.w/2-.591,h+1.321,-2.61,2,brick)
    }
  }
  // The narrow oblique range across the back of the printers follows
  // the school passage. The later inset merges it with the room north
  // of the passage. Retain the lane and give each roof its own eaves.
  const shop=plot('11-workroom',[[137.265,321.736],[123.612,326.442],[128.863,332.383],[138.318,326.262]],
    5.602,brick,{record,guess,gables:[1,3]})
  for(let j=-2;j<=2;j++){
    const x=2.789*j
    if(!j)entry(shop.front,'passage',0,1.885,iron)
    else shop.front.opening({id:'press-'+j,kind:'fixed',x,y:1.799,width:1.867,height:1.788,lights:4,rows:3})
    sash(shop.front,'over-'+j,x,4.328,1.248,1.503)
    if(j%2)sash(shop.rear,'court-'+j,x,4.117,1.456,1.674)
  }
  entry(shop.rear,'store',0,1.426)
  for(const side of [shop.front,shop.rear])yardDrain(side,5.602)
  ivy(shop.rear,[[-4.55,1.746,.023,.733,1.538],[-5.048,3.725,.017,.347,1.139]])
  stack(shop.s,-2.977,6.836,-2.399,3,brick)
  const prints=plot('11-print',[[124.1,338.59],[132.233,342.684],[134.24,338.536],[126.372,334.57]],
    6.84,pale,{gables:[1,3],record,guess})
  for(const x of [-2.958,0,2.958]){
    sash(prints.front,'clerks-'+x,x,5.107)
    if(x===0)entry(prints.front,'public',0,1.331,iron)
    else prints.front.opening({id:'notices-'+x,x,y:1.924,kind:'fixed',width:2.315,height:2.087,lights:2,rows:2})
    sash(prints.rear,'court-'+x,x,4.914)
  }
  for(const side of [prints.front,prints.rear])yardDrain(side,6.84)
  stack(prints.front,-2.27,7.844,-2.021,2,brick)
  const butcher=plot('12',[[132.233,342.684],[137.602,345.409],[139.587,341.244],[134.24,338.536]],
    6.296,brick,{gables:[1],record,guess})
  butcher.front.shop({id:'counter',width:butcher.front.w-.133,entry:1,style:'oak',tint:'#6c3029',lights:3})
  for(const k of sides)sash(butcher.front,'rooms-'+k,1.322*k,4.964,1.067,1.434)
  entry(butcher.rear,'service',-.93)
  for(const side of [butcher.front,butcher.rear])yardDrain(side,6.296)
  sash(butcher.right,'end',0,4.761,1.138,1.694,3)
  parcel([[119.7,326],[139,318],[148,340],[138,344],[127,334]],gravel)
  // The public lane has its own paving. Let the chapel passage, the
  // far narrower service passage and the hotel yard drain separately.
  parcel([[117.68,302.91],[122.821,310.287],[125.596,316.118],[121.02,323.21],
    [123.612,326.442],[121.24,328.137],[119.037,315.308]],gravel)
  // Join both ends to the school wall and annexe. The gate opens
  // onto the strip of clinker outside the school playground.
  const play=run(119.611,303.427,121.882,304.035)
  gardenWall([[117.68,302.91],[119.611,303.427]],1.834,{wall:brick})
  for(const k of sides)gatePier(play,k*play.w/2,1.936,.38)
  gardenWall([[121.882,304.035],[132.706,306.932]],1.856,{wall:brick,green:true})
  gardenWall([[123.596,310.606],[122.301,307.38],[121.882,304.035]],1.856,{wall:brick,green:true})
  gardenWall([[138.318,326.262],[138.728,326.744]],1.914,{wall:brick})
  gardenWall([[128.863,332.383],[129.877,336.337]],1.631,{wall:brick,green:true})
  path([[138.88,345.956],[140.15,340.883],[138.048,335.154],[135.471,330.023]],2.446,gravel)
  border(lots,[[121.512,305.153],[122.013,307.829],[123.913,311.605]],.956,.487)
  for(const [x,z,h] of [[121.116,306.033,1.445],[122.163,309.337,.919],[125.143,314.866,1.433],
    [131.269,333.075,1.647],[131.072,334.754,.816],[139.536,339.249,.957]])shrub(lots,x,z,h)
  standard(lots,133.034,332.539,5.827,'ash',{spread:.826})
}

function anchorHotel(){
  // 'Hotel' on the town plan falls across the carriageway. Kelly's
  // puts No.13 east of the lane, between Butterfield and Challenor.
  const hotel=plot('anchor',[[141.036,347.173],[151.279,352.33],[146.389,342.14],[144.704,340.311]],
    10.628,pale,{record:anchor,guess,pitch:.781})
  const f=hotel.front
  f.door({id:'lobby',width:1.737,height:2.344,sill:.152,kind:'glazed',paired:true,
    fanlight:'festoon',fanHeight:.532,paint:'#4d2f22'})
  for(const k of sides){
    f.bay({id:'saloon-'+k,x:3.197*k,width:3.694,projection:.665,frontWidth:2.329,
      joinery:'fixed',lights:3,returnLights:1,y:1.847,height:2.088,rows:3,bars:1,
      trim:'#513831',surround:'#63402c',base:-.167,top:3.017,courses:[.595]})
    f.obstacle(3.197*k,.34,2.755,.652)
    for(const x of [1.271*k,4.027*k]){
      sash(f,'bedroom-'+x,x,5.435,1.394,1.978,3)
      sash(f,'attic-'+x,x,8.753,1.211,1.718,3)
    }
  }
  for(const y of [3.757,6.868,10.23])hotel.belt.moulding({y,colour:trim,profile:[[0,-.091],[.158,-.091],[.213,.082],[0,.134]]})
  f.box(0,3.377,.119,8.936,.572,.324,'#473830')
  f.sign('ANCHOR  HOTEL',0,3.386,.293,7.327,.476,'#473830','#ead2a2')
  for(const x of [-2.28,.061,2.39]){
    for(const y of [2.122,5.543,8.802])sash(hotel.left,'return-'+x+'-'+y,x,y,1.17,1.766,2)
  }
  yardDrain(hotel.left,10.628,hotel.left.w/2-.31)
  stack(f,-1.251,12.827,-2.907,4,brick)
  const offices=plot('14',[[151.279,352.33],[157.52,355.412],[154.396,349.019],[148.981,347.541]],
    8.416,brick,{record,guess,pitch:.724})
  entry(offices.front,'door',1.772,1.144)
  for(const y of [1.972,4.677,7.144]){
    sash(offices.front,'office-'+y,-1.182,y,1.472,1.667,3)
    if(y>3)sash(offices.front,'east-'+y,1.772,y,1.018,1.644)
  }
  sash(offices.right,'court',0,5.126,.832,1.447)
  ivy(offices.right,[[-2.246,1.956,.06,.928,1.71],[-1.531,3.291,.078,1.866,.813],
    [.312,2.013,.071,1.807,1.36],[1.738,3.753,.015,1.189,.754],[2.428,5.358,.016,.482,1.825]])
  yardDrain(offices.front,8.416)
  stack(offices.front,.21,9.372,-1.993,2,brick)
  // The thin rear buildings in OA fig.10 close the hotel court
  // against the chapel. South end attached to No.13 on the city plate.
  const mews=plot('anchor-yard',[[138.728,326.744],[144.704,340.311],[148.924,339.016],[143.229,325.293]],
    5.292,brick,{record,guess,pitch:.627,gables:[1,3]})
  for(const x of [-5.76,-2.91,0,2.91,5.76]){
    if(x<0)entry(mews.front,'door-'+x,x,1.166)
    else mews.front.opening({id:'yard-'+x,x,y:1.843,width:1.654,height:1.813,kind:'fixed',rows:3,lights:3})
    sash(mews.front,'loft-'+x,x,4.092,1.018,1.256)
  }
  yardDrain(mews.front,5.292)
  gardenWall([[146.389,342.14],[149.101,342.042],[150.06,341.41]],1.736,{wall:brick,green:true})
  // The mews and chapel walls are nearly parallel, with a hand's
  // breadth between them. Close the slit at each end of the party line.
  gardenWall([[143.934,327.437],[144.293,327.437]],2.026,{wall:brick})
  gardenWall([[149.239,339.016],[148.794,339.016]],2.026,{wall:brick})
}

function niche(f,x){
  // Taunt POX0087657, high round-headed blind recesses. The front
  // halves of each intrados and the soffit share one curved arris.
  const r=.693,y=8.22,b=5.82
  const mouth=[[x-r,b],...archPath(x,y,r,r,false,14),[x+r,b]]
  const fill=stoneTrace(mouldings(f,520)),edge=new Color(stone)
  f.aperture({x,width:2*r,base:b,top:y+r})
  f.part('niche-'+x,{kind:'niche',x,y:(y+r+b)/2,width:2*r,height:y+r-b})
  fill.bevel(edge,mouth,0,mouth,-.153)
  fill.plane(new Color('#ab987a'),-.153,mouth)
  for(const k of sides)fill.plane(edge,0,[...mouth.slice(1,-1).filter(([u])=>k*(u-x)>=0),[x+k*r,y+r]])
  f.box(x,b-.066,.074,1.65,.133,.339,trim)
}

// Taunt's later view (POX0087657) has the open attic balustrade
// absent in POX0149894 (1870). The Tirah monument places it after 1900.
function chapel(){
  const g=streetRange({id:'new-road/baptist',period:1907,from:[150.06,341.41],to:[163.64,335.72],
    depth:15.15,eaves:10.603,gableEnds:sides,wall:ash,roof:{kind:'pitched',rise:3.186,cover:slate},
    source:'HE 1047202. POX0149894 (1870) and POX0087657 (Taunt CC54/00413). Oxon Buildings Index, 1865 heightening, fence 1873.',
    inferred:'Attic balustrade date, dimensions, returns, back lights, garden fixtures and colours.'})
  const f=g.front
  const attic=retain(f,'chapel-balustrade')
  portico(f,{width:5.465,columns:[-2.219,-1.459,1.459,2.219],depth:1.62,returns:[],
    podium:.246,steps:2,splay:.098,tread:.279,height:4.049,beam:.717,rise:1.062,order:'doric',
    radius:.237,responds:false,flutes:0,dentils:0,modillions:0,drain:false,colour:stone,trim})
  f.door({id:'entrance',width:2.441,height:3.174,paired:true,paint:'#48352b',sill:.246,
    fanlight:'square',fanHeight:.61})
  f.opening({id:'gallery',kind:'fan',x:0,y:7.903,width:2.862,height:2.416,lights:5,rows:2})
  f.box(0,6.598,.123,3.324,.187,.384,trim)
  for(const k of sides){
    const x=4.683*k
    f.opening({id:'aisle-'+k,kind:'fan',x,y:3.06,width:1.382,height:2.927,lights:3,rows:4})
    niche(f,x)
    for(const v of [2.137,6.934]){
      f.box(k*v,7.399,.102,.521,4.558,.248,ash)
      for(const y of [5.306,9.398])f.box(k*v,y,.154,.714,.169,.311,trim)
      f.box(k*v,9.612,.177,.831,.191,.364,trim)
      for(const t of sides)attic.cyl(k*v+t*.251,9.506,.313,.101,.127,.117,stone,10,0,pi/2)
    }
    const side=g.ends[k]
    for(const u of [-5.739,-2.868,0,2.868,5.739]){
      // The shallow return from New Inn Hall Street (unionWest)
      // ends against this flank at u=-5.3. Leave its party wall blind.
      const attached=k===1?u===-5.739:u<5.739
      const lights=attached?[7.782]:[2.914,7.782]
      for(const y of lights)side.opening({id:'hall-'+u+'-'+y,x:u,y,width:1.719,
        height:3.252,kind:'fan',lights:3,rows:6})
    }
    sash(g.rear,'vestry-'+k,4.913*k,2.168,1.357,2.152,3)
  }
  for(let j=1;j<=11;j++)f.course({y:j*.416,z:.001,height:.023,depth:.018,material:'#948778',assembly:'rustication'})
  for(const y of [1.246,5.027,9.842,10.492])f.moulding({y,colour:trim,
    profile:[[0,-.162],[.151,-.162],[.158,-.101],[.247,-.044],[.295,.072],[0,.174]]})
  for(const i of [-2,-1,0,1,2]){
    const x=i*3.512
    f.box(x,11.055,-.063,.428,.962,.527,ash)
    attic.cyl(x,11.641,-.044,.189,.136,.233,stone,10)
    attic.ball(x,11.855,-.044,.204,.213,.204,trim)
    if(i===2)continue
    for(let j=1;j<=10;j++){
      const u=x+j*3.512/11
      attic.cyl(u,10.953,-.044,.069,.124,.563,trim,6)
      attic.cyl(u,11.296,-.044,.112,.069,.166,stone,6)
    }
  }
  f.box(0,11.45,-.063,f.w,.137,.511,trim)
  // Hold the public school passage to the mapped bend. The hallway
  // length follows the OS, its front set against the north kerb.
  const hall=streetRange({id:'new-road/chapel-room',period:1907,from:[121.02,323.21],to:[140.654,316.251],
    depth:5.07,eaves:5.85,wall:brick,roof:{kind:'pitched',rise:1.94,cover:slate},source:record,inferred:guess})
  for(let i=-3;i<=3;i++){
    if(i===-3)entry(hall.front,'door',i*2.939)
    else hall.front.opening({id:'school-'+i,kind:'fan',x:i*2.939,y:3.071,width:1.549,height:2.916,lights:3,rows:5})
    if(Math.abs(i)>1)sash(hall.rear,'back-'+i,i*2.939,3.052,1.241,2.652,3,6)
  }
  yardDrain(hall.front,5.85)
  gardenWall([[138.96,311.47],[139.46,311.47]],1.996,{wall:brick})
  const annexe=plot('schoolroom',[[126.72,315.811],[135.911,312.553],[132.706,306.932],[123.596,310.606]],
    5.464,brick,{record,guess,gables:[1,3]})
  for(const g of [annexe.left,annexe.right]){
    entry(g,'door',-1.986)
    for(const x of [.016,1.856])sash(g,'light-'+x,x,2.714,1.227,2.399,3,6)
  }
}

// Tirah memorial, unveiled July 1900. Oxford History, 'Tirah Memorial',
// 25 ft of Bath stone and a Doulting base. The graveyard enclosure
// to the east belongs to Queen Street. Keep its front rail unobstructed.
function memorial(){
  const s=run(170.817,354.719,172.463,354.001)
  const square=r=>[[-r,r],[r,r],[r,-r],[-r,-r]]
  const stages=[[-.61,1.22],[.342,1.22],[.424,1.093],[.613,1.093],[.748,.924],[.89,.856],
    [1,.735],[2.945,.735],[3.063,.848],[3.248,.848],[3.294,.647],[4.131,.647],
    [4.218,.734],[4.339,.734],[4.585,.483],[7.471,.144],[7.62,.01]]
  compoundPier(s,{free:true,colour:'#d0bb98',stages:stages.map(([y,w])=>({y,plan:square(w)}))})
  const c=carving(s,{y:3.713,z:.648,colour:'#a68c67'})
  c.tube(Array.from({length:24},(_,i)=>[.26*Math.cos(i*pi/12),.26*Math.sin(i*pi/12),.039]),.035,{loop:true})
  for(let i=0;i<16;i++){
    const t=i*pi/8
    c.child(.26*Math.cos(t),.26*Math.sin(t),.063,1,t+.32).oval(0,0,0,.044,.088,.032,6)
  }
  s.sign('52',0,3.713,.663,.295,.209,'#d0bb98','#745f45')
  s.block(0,0,2.44,2.44)
}

function court(lots){
  const f=run(157.52,355.412,167.661,358.883),g=retain(f,'chapel-rail')
  for(const k of sides){
    const w=f.w/2-1.32,x=(1.32+f.w/2)*k/2
    f.box(x,-.095,0,w,1.158,.362,ash)
    f.box(x,.472,0,w,.115,.443,trim)
    f.obstacle(x,0,w,.381)
    rail(f,x-w/2+.046,x+w/2-.046,.523,0,1.338,'chapel-heads')
    for(let j=1;j<6;j++)g.box(x+w*(j/6-.5),.461,0,.006,.101,.451,'#9d896b')
    const u=1.324*k
    const post=face(g,u,0)
    post.box(0,.863,0,.286,2.303,.286,iron)
    const steps=[[-.263,.179],[.132,.179],[.204,.156],[1.771,.156],[1.784,.203],
      [1.917,.203],[1.96,.164],[2.014,.153]]
    compoundPier(post,{free:true,colour:iron,stages:steps.map(([y,r])=>({
      y,plan:[[-r,r],[r,r],[r,-r],[-r,-r]]
    }))})
    for(const x of [-.116,.116])post.box(x,1.001,.164,.028,1.383,.025,'#465150')
    for(const y of [.308,1.703])post.box(0,y,.164,.256,.032,.025,'#465150')
    g.cyl(u,2.09,0,.083,.215,.243,iron,6)
    g.box(u,2.176,0,.211,.058,.211,iron)
    f.cyl(u,2.511,0,.216,.129,.654,{gas:'#dacba7'},4)
    for(const j of [0,1,2,3]){
      const c=Math.cos(j*pi/2),s=Math.sin(j*pi/2)
      g.beam(u+c*.129,2.181,s*.129,u+c*.217,2.821,s*.217,.029,iron)
    }
    f.cyl(u,2.913,0,.035,.287,.207,iron,4)
    g.ball(u,3.077,0,.06,.129,.06,iron)
    f.obstacle(u,0,.339,.339)
    const leaf=face(g,u-k*.14,-.089,.619-k*.021)
    for(const y of [.136,.601,1.74])leaf.box(0,y,-.646,.031,.048,1.266,iron)
    for(let j=0;j<=8;j++)leaf.cyl(0,.948,-.033-j*.154,.016,.021,1.698,iron,5)
    leaf.obstacle(0,-.646,.045,1.262)
  }
  // Taunt CC54/00413 (POX0087657). A clipped hedge against the
  // rail, high dark crown on the right, ivy on the left. The centre
  // stays open all the way from the lamp standards to the fanlight.
  gatePier(f,f.w/2,2.083,.491)
  gardenWall([[167.661,358.883],[168.293,349.557]],.48,{rails:1.246})
  gardenWall([[163.978,339.316],[163.64,335.72]],1.858,{green:true})
  parcel([[157.52,355.412],[149.94,341.33],[163.64,335.72],
    [163.978,339.316],[168.293,349.557],[167.661,358.883]],lawn)
  path([[162.58,357.15],[160.68,349.52],[157.63,340.761]],2.04,gravel)
  path([[154.979,343.175],[151.658,344.031],[150.014,341.59]],1.177,gravel)
  border(lots,[[164.484,356.758],[166.982,357.405],[167.539,349.819],[164.057,341.343]],1.41,.698,'ivy')
  border(lots,[[158.306,354.611],[155.531,348.784],[154.762,347.349]],1.617,.845,'privet')
  border(lots,[[162.858,353.489],[160.873,346.526],[159.893,343.894]],.601,.469,'box')
  standard(lots,163.967,347.589,12.643,'chestnut',{spread:.814})
  standard(lots,166.572,352.704,10.267,'ash',{spread:.836})
  standard(lots,153.743,345.781,4.217,'holly',{spread:.755})
  for(const [x,z,h] of [[151.488,342.386,1.307],[153.15,345.734,1.877],[154.598,346.796,1.436],
    [156.476,349.085,1.612],[157.375,351.422,1.049],[157.995,353.17,1.821],
    [161.703,345.98,1.844],[162.903,348.023,1.567],[163.839,347.263,1.274],
    [163.697,352.426,1.625],[164.705,352.934,1.219],[165.107,354.729,1.373],
    [165.724,349.293,2.141],[165.733,351.305,1.641],[163.172,341.926,2.05],
    [162.506,343.534,1.891],[161.371,341.329,1.391]])shrub(lots,x,z,h)
}

export function chapelCorner(lots){
  printingOffice(lots)
  anchorHotel()
  chapel()
  court(lots)
  memorial()
}
