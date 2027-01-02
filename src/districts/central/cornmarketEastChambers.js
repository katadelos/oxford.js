// Cornmarket at the beginning of 1907, BEFORE Shepherd rebuilt 6–7
// as Marlborough Chambers and exchanged places with Goodall & Sherratt.
// POX0104085 and Pantin pl V B give the old 3 + 5 upper sashes. The
// 33 feet of No. 6 in JOJ 10 May 1884 leaves 5.03 m of No. 7. Their
// parapets break at this line. Above the coachway the joint between
// Nos. 6 and 4 is at the CENTRE of the blind bay (Pantin pp 77–79).
import {face,pi,sides,slate} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {lettering} from './goldenLettering.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {downpipe,gutter,flashing} from '../../architecture/roofs/rainwater.js'
import {bracket,ironBar} from '../../architecture/craft/wrought.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {elevation,sash} from './cornmarket.js'
import {band,archivolt,crown} from './cornmarketEastJoinery.js'
import {shopThreshold as setback} from './goldenRooms.js'
import {crossStreet} from './goldenEntry.js'
import {shepherd,civetCat,cityDining} from './goldenShops.js'

const wash=material('render','#e0d3bb'),dress=material('ashlar','#ded0b1'),iron=material('iron','#423d37')
const lead=material('lead','#747373'),brick=reliefColour('#965e3d','brick'),roof=material('slate',slate)
const a=-16.763,b=-11.734,c=-1.676,d=1.801,e=5.868
const shopBack=5.86
// Room 10 of the north range returns behind Shepherd's. Its west
// gable abuts the recessed party wall, not the wall of the court.
const north=-11.25-(a+c)/2,south=-5.14-(a+c)/2,party=6.11
const tailorWidth=c+5.14

function shopHouse(id,left,right,depth,h,source,rearHeight=h){
  const s=face(crossStreet(),(left+right)/2,0)
  const width=right-left,base=3.64
  const model=building(s,{id,width,depth,eaves:h,period:1907,wall:wash,roof:{kind:'pitched',rise:1.935},
    source:'POX0089613 (1906), POX0104085, POX0103694, POX0103683 (1907), Pantin pls IV A and V B. '+source,
    inferred:'Paint, lighting and stock, party walls and rear fenestration outside the plates. Roof intersections and stack heights.'})
  const f=elevation(model,'front',s,{base,skin:true})
  const shop=elevation(model,'shop',face(s,0,-setback),{base:-.65,top:base,skin:true,wall:material('wood','#352821')})
  // Leave actual space behind the three glazed doors to the cash
  // desks and rear partitions. Only the enclosed shops block walking.
  const front=rearHeight<h?party:depth
  const core=(l,r,start,stop,top)=>{
    const x=(l+r)/2,w=r-l
    f.footprint(x,-(start+stop)/2,w,stop-start)
    const back=Math.max(start,setback)
    f.obstacle(x,-(back+stop)/2,w,stop-back)
    const end=stop===depth?stop-.16:stop
    const low=Math.max(start,shopBack)
    f.box(x,(base-.55)/2,-(low+end)/2,w,base+.55,end-low,wash)
    const step=top<h&&start===0?5.118:end
    const high=Math.max(.16,start)
    f.box(x,(top+base)/2,-(high+step)/2,w,top-base,step-high,wash)
    if(top<h&&start===0){
      f.box(x,(top+base)/2,-(step+end)/2,w,top-base,end-step,wash)
      f.box(x,(h+top)/2,-(step+.16)/2,w,h-top,step-.16,wash)
    }
  }
  core(-width/2,width/2,0,front,rearHeight)
  if(front<depth){
    core(-width/2,north,front,depth,rearHeight)
    core(south,width/2,front,depth,rearHeight)
  }
  f.box(0,h+.18,-.116,width,.37,.224,wash)
  band(f,h-.228)
  f.box(0,h+.377,-.078,width,.053,.311,dress)
  return {s,model,f,shop}
}

function breast(f,x,z,top,n){
  const mask=roofStack(f,{x,z,yaw:pi/2,width:.412*n+.133,depth:.574,flues:n,base:9.046,
    shoulder:10.314,sill:top-.85,top,colour:brick})
  f.flue(x,top+.91,z)
  return mask
}

// POX0103694, looking west. One large sash advertised the tailor at
// ground level. Its upper light sits hard under the little cross gable.
// No sash behind the northern range where the two buildings are joined.
function yardEnd(s,model,width,h){
  const back=(name,l,r)=>elevation(model,name,face(s,(l+r)/2,-9.10,pi),
    {base:-.55,top:h,width:r-l,skin:true})
  const rear=back('yard',south,width/2),g=0
  sash(rear,g,1.623,1.51,1.779,3,4)
  sash(rear,g,6.565,1.304,1.839,3,4)
  rear.box(g,2.061,.023,1.441,.568,.021,'#393230')
  lettering(rear,'SHEPHERD',g,2.174,.034,1.241,.154,'#efe4bb',{roman:true})
  lettering(rear,'TAILOR',g,1.92,.034,.641,.123,'#efe4bb',{roman:true})
  for(const y of [1.789,2.337])for(const x of sides)
    rear.cyl(g+x*.699,y,.039,.011,.011,.021,iron,10,0,pi/2)
  // The wires on the plaster (pl IV A) terminate in the render.
  // Ceramic knobs lift the lines clear of the two straps.
  for(const y of [3.551,3.58,3.621,3.663]){
    rear.box(g,y,.052,3.421,.011,.011,iron)
    for(const k of sides){
      const x=g+k*1.711
      rear.beam(x,y,.052,x+k*.034,y+.007,-.013,.012,iron)
      rear.cyl(x-k*.134,y,.041,.013,.013,.066,dress,12,0,pi/2)
    }
  }
  for(const x of [g-1.607,g+1.607]){
    rear.box(x,3.595,.034,.048,.258,.056,iron)
    for(const y of [3.482,3.698])rear.cyl(x,y,.064,.014,.014,.012,iron,10,0,pi/2)
  }
  const peak=face(rear,g,0)
  peak.gable(0,h,-.08,.16,1.63,tailorWidth,wash,pi/2)
  for(const k of sides){
    peak.beam(k*tailorWidth/2,h,.018,0,h+1.631,.018,.141,dress)
    peak.beam(k*(tailorWidth/2+.059),h+.045,.049,0,h+1.722,.049,.063,lead)
  }
  const toys=back('rear',-width/2,north)
  for(const u of [toys.w/2-1.379,toys.w/2-3.726])
    for(const y of [1.649,4.378,6.843])sash(toys,u,y,1.083,1.475,2,4)
  gutter(toys,{path:[[-toys.w/2,h+.05,.079],[toys.w/2,h+.05,.079]]})
  downpipe(toys,{path:[[toys.w/2-.268,h-.319,.119],[toys.w/2-.268,.229,.119],[toys.w/2-.268,.105,.286]]})
}

export function beforeWilkins(){
  const h=9.827,yardEaves=8.141
  const {f,shop,s,model}=shopHouse('cornmarket/6-7',a,c,9.10,h,
    'Oxford History 6–7 and JOJ 10 May 1884, 16 October 1886. The Civet Cat north of Arthur Shepherd.',yardEaves)
  const split=b-(a+c)/2
  const small=face(f,-f.w/2+(b-a)/2,0),large=face(f,f.w/2-(c-b)/2,0)
  const from=split+(c-b)/2
  // Fronts set on the measured slight turn. The shoulder between
  // frames and the straight rear wall takes up the remaining skew.
  const skew=face(f,0,.026,.00288)
  const shop7=face(skew,split-(b-a)/2,0),shop6=face(skew,from,0)
  civetCat(shop7,shop,split-(b-a)/2,b-a,setback,shopBack-setback)
  shepherd(shop6,shop,from,c-b,setback,shopBack-setback)
  for(const x of [-1.588,0,1.595]){
    const t=split-(b-a)/2+x
    sash(f,t,5.178,1.037,1.784,2,4)
    sash(f,t,8.227,1.048,1.751,2,4)
  }
  const wine='#612a30',ivory='#f3dbab'
  small.box(0,6.833,.053,b-a-.195,.574,.129,wine)
  for(const y of [6.551,7.125])small.box(0,y,.097,b-a-.153,.044,.137,iron)
  lettering(small,'THE CIVET CAT',0,6.827,.118,b-a-.461,.378,ivory,{roman:true,depth:.078,leaf:true})
  band(small,h-.314,b-a,0,dress,crown)
  for(let i=0;i<5;i++){
    const t=from+(i-2)*1.969
    sash(f,t,8.237,1.275,1.858,1,2)
    f.box(t,9.291,.053,1.345,.173,.159,dress)
    for(let j=-2;j<=2;j++)f.ball(t+j*.235,9.284,.134,.028,.028,.009,'#b4a487')
  }
  // Two triplets and a single in both prints.
  for(const [x,n] of [[-3.064,3],[.818,3],[3.934,1]]){
    const w=n===1?1.278:3.323
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*1.043
      sash(f,from+u,5.246,n===1?1.209:.994,2.067,1,2)
    }
    large.box(x,6.47,.038,w,.226,.177,dress)
    for(const k of sides){
      const u=x+k*(w/2-.053)
      large.box(u,5.299,.076,.129,2.125,.165,dress)
      large.box(u,6.306,.094,.203,.125,.206,dress)
      large.box(u,6.213,.066,.165,.069,.181,dress)
    }
    band(large,6.525,w+.136,x)
    band(large,4.023,w+.075,x)
    for(let j=-2;j<=2;j++)large.ball(x+j*w/6,6.449,.137,.028,.028,.013,'#cab699')
  }
  for(const [x,first,last] of [[-4.107,'TAILOR','ROBE MAKER'],[-.225,'COLLAR','SHIRT MAKER'],
    [.818,'ARTHUR','SHEPHERD'],[1.861,'HOSIER','HATTER']]){
    for(const [y,name] of [[5.814,first],[5.602,'&'],[5.388,last]]){
      if(name==='&'&&x===.818)continue
      lettering(large,name,x,y,-.024,Math.min(.862,name.length*.089),name==='&'?.083:.121,ivory,{roman:true})
    }
  }
  yardEnd(s,model,f.w,yardEaves)
  const openings=[breast(f,split-.183,-3.23,12.396,4),breast(f,f.w/2-.428,-2.745,12.751,3)]
  // The party wall stops the middle roof short. A short lead table
  // closes the valley above the head of the passage into Room 10.
  const northWidth=north+f.w/2,cut=south-north
  roofPlanes(f,{wings:[{width:f.w,z:-2.624,depth:5.12,rise:1.935,y:h+.082},
    {x:north-northWidth/2,width:northWidth,z:-7.142,depth:4.066,rise:1.628,y:yardEaves+.082},
    {x:south+tailorWidth/2,z:-7.157,yaw:pi/2,width:4.096,depth:tailorWidth,rise:1.628,y:yardEaves+.082}],
    colour:roof,thickness:.146,openings})
  for(const k of sides)f.gable(k*(f.w/2-.083),h,-2.624,.166,1.935,5.12,wash)
  for(const x of [-f.w/2+.083,north-.083])f.gable(x,yardEaves,-7.142,.166,1.628,4.066,wash)
  // Stepped cover to the abutment against No. 5. The lead apron
  // crosses the foot of the gable and dies into the gutter head.
  const cheek=face(f,f.w/2,-7.11,-pi/2)
  flashing(cheek,{path:[[-1.994,yardEaves+.091,0],[1.978,yardEaves+.091,0]],width:.161})
  const highEnd=face(f,south+tailorWidth/2,-5.113,pi)
  flashing(highEnd,{path:[[-tailorWidth/2,8.228,0],[0,9.854,0],[tailorWidth/2,8.228,0]],width:.129})
  const catchment=face(f,south,-7.123,-pi/2)
  gutter(catchment,{path:[[-1.944,yardEaves+.064,.015],[1.981,yardEaves+.064,.015]]})
  downpipe(catchment,{path:[[-1.81,8.143,.108],[-1.81,6.662,.108],[-1.893,6.569,.161]],
    head:false,radius:.041})
  const mid=(north+south)/2
  f.box(mid,9.045,-5.614,cut,1.807,.992,wash)
  f.box(mid,9.976,-5.62,cut+.04,.079,1.016,lead,0,0,-.037)
  f.box(mid,9.914,-6.132,cut+.04,.137,.044,lead)
  for(let i=0;i<11;i++)f.box(north+cut*(i+.5)/11,10.023,-5.62,.018,.023,1.011,lead,0,0,-.037)
  gutter(f,{path:[[-f.w/2,9.766,-5.168],[f.w/2,9.766,-5.168]]})
}

// The shallow iron guard bows out at the fanlight. Each hairpin ends
// in the frame of the next panel. Brackets bear on the shop lintel.
function bow(f){
  const point=(t,y)=>[1.353*Math.sin(t),y,.471*Math.cos(t)+.054]
  const p=placed(f,0,0,0,3.71)
  for(const y of [.061,.788])ironBar(p,samples(42,t=>point(pi*(t-.5),y)),{up:[0,1,0],depth:.034,width:.042})
  for(let j=0;j<=24;j++){
    const a=pi*(j/24-.5),[x,,z]=point(a,0)
    p.cyl(x,.395,z,.011,.011,.79,iron,10)
    if(j%4===0){
      p.cyl(x,.4,z,.018,.018,.838,iron,10)
      p.ball(x,.843,z,.028,.036,.028,iron)
    }
    if(j===24)continue
    ironBar(p,samples(12,t=>point(a+pi*(1-Math.cos(t*pi))/48,.702+.085*Math.sin(t*pi))),
      {width:.01,depth:.012})
  }
  for(let i=-2;i<=2;i++)bracket(placed(p,i*.547,0,-pi/2,-.375),{width:.479-.049*i*i,height:.333})
  p.box(0,-.047,.03,2.694,.097,.153,iron)
  for(let i=-14;i<=14;i++){
    const d=.471*Math.sqrt(1-(i/14.5)**2)+.054
    p.box(i*.093,-.046,d/2,.092,.092,d+.035,lead)
  }
}

// Gill OXGOX19 fig 3: No. 4 extends to the west wall of the hall.
// The yard sash in pl IV A has a high sill. The back door, hipped roof
// and unphotographed east lights are deductions.
function diningReturn(s,model,h){
  const end=14.1,start=9.10,l=end-start
  const p=face(s,d-(d+e)/2-.251,-(end+start)/2,-pi/2)
  const side=elevation(model,'passage-return',p,{base:-.6,top:h,width:l,skin:true})
  side.door({id:'rear',x:-1.643,width:1.017,height:2.121,sill:.157,kind:'panelled',paint:'#47352b'})
  sash(side,.41,1.681,1.549,1.629,3,4)
  sash(side,.818,5.377,1.212,1.736,2,4)
  sash(side,.766,8.122,1.022,1.486,2,4)
  const x=(6.8+1.55-d-e)/2,w=6.8-1.55
  s.box(x+.08,(h-.6)/2,-(end+start)/2,w-.16,h+.6,l,wash)
  // Fill the short blind northern cheek beyond the coachway post.
  s.block(x,-(end+start)/2,w,l)
  s.box((d+e)/-2+1.655,(h-.6)/2,-start+.076,.292,h+.6,.152,wash)
  const wings=[{x,z:-11.69,width:5.09,depth:w+.283,yaw:pi/2,y:h+.088,rise:1.855,hip:[1.282,1.706]}]
  roofPlanes(s,{wings,colour:roof,thickness:.133})
  flashing(face(s,0,-start,pi),{path:[[-(e-d)/2,h+.071,0],[(e-d)/2,h+.071,0]],width:.139})
  // Cap the short exposed arris above the step in the hall wall.
  s.box(x,(h-.026),-14.081,w+.129,.131,.118,dress)
  gutter(side,{path:[[-l/2,h+.01,.139],[l/2,h+.01,.139]]})
  downpipe(side,{path:[[2.113,h-.308,.149],[2.113,.211,.149],[2.113,.084,.279]]})
}

export function restaurant(){
  const h=9.827,{s,f,shop,model}=shopHouse('cornmarket/4',d,e,9.10,h,
    'Oxford History 4, 04_old for balcony and dormer. The City Restaurant is lettered by 1906.')
  const shop4=face(f,0,-.123,.0258)
  cityDining(shop4,shop,e-d,setback,shopBack-setback)
  const axis=-.306,spring=6.261
  f.opening({id:'dining',kind:'fan',x:axis,y:spring-.856,width:1.405,height:3.117,lights:3,rows:3})
  archivolt(f,axis,spring,1.405,.7025)
  for(const k of sides){
    sash(f,axis+k*.979,spring-1.214,.469,2.428,1,4)
    sash(f,axis+.946*k,8.322,.466,1.774,1,4)
  }
  sash(f,axis,8.322,1.329,1.774,3,4)
  bow(face(f,axis,0))
  const green='#364a3e'
  f.box(0,9.991,.028,f.w,.591,.14,green)
  lettering(f,'The',-1.753,9.991,.098,.444,.267,'#eddfb9',{hand:true})
  lettering(f,'CITY RESTAURANT',.232,9.997,.098,f.w-.566,.391,'#eddfb9',{roman:true,leaf:true})
  for(const y of [9.699,10.304])f.box(0,y,.079,f.w+.022,.054,.122,iron)
  const crest=face(f,axis,-.648)
  const attic=face(crest,0,0)
  gableFace(attic,{width:1.32,base:10.23,eaves:11.273,rise:.428,wall:wash})
  const top=elevation(model,'dormer',attic,{width:1.32,base:10.23,top:11.701})
  sash(top,0,10.781,.893,.871,2,4)
  const cheek=stockSection('city-dormer-cheek',[[-.5,.5],[.5,.5],[.5,-.5]])
  for(const k of sides){
    crest.beam(k*.701,11.283,.054,0,11.75,.054,.101,dress)
    crest.box(k*.618,10.791,-.618,.083,1.121,1.241,cheek(wash))
  }
  const openings=[breast(f,1.436,-3.693,12.138,3)]
  roofPlanes(f,{wings:[{width:f.w,depth:5.12,z:-2.624,rise:1.935,y:h+.082},
    {width:f.w,depth:4.244,z:-7.054,rise:1.517,y:h+.082},
    {x:axis,width:2.051,depth:1.436,yaw:pi/2,z:-1.551,rise:.471,y:11.312}],
    colour:roof,thickness:.13,openings})
  for(const k of sides){
    f.gable(k*(f.w/2-.089),h,-2.624,.178,1.935,5.12,wash)
    f.gable(k*(f.w/2-.089),h,-7.054,.178,1.517,4.244,wash)
  }
  f.box(0,(h-.55)/2,-9.02,f.w,h+.55,.16,wash)
  diningReturn(s,model,8.987)
}
