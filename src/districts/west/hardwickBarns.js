import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,run,sides,pi,groundLevel,gradedSill} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'

// OS 25-inch SP3706, the fold behind plot 51 and the court west of
// Hardwick Mill. OS divisions and open ends determine the ranges.
// Kelly 1911 p.98 gives farming in Hardwick but no mapping of occupiers
// to these plots. Barn, stable, shelter and store uses are local choices.
const source='NLS OS SP3706, Hardwick Mill and plot 51. Kelly 1911, Oxfordshire p.98.'
const inferred='Farm uses, partitions, apertures, fittings, roofs and 1913 materials.'
const wall=material('rubble','#b3a184'),foot=material('weatheredAshlar','#c5b18d')
const timber='#776048',oak='#544332',wood='#67503a',iron='#3d3a34',cover='#766b5b'
const earth={colour:'#998362',height:0,priority:19},trampled={colour:'#ad9878',height:0,priority:21}

// Front and rear share a schedule of low openings. A wholly open
// front still has a continuous plate jointed into the corner posts.
function frontage(f,holes){
  let start=-f.w/2
  for(const [x,w,h] of [...holes,[f.w/2,0]]){
    const edge=x-w/2
    if(edge>start)f.obstacle((start+edge)/2,-.103,edge-start,.212)
    start=x+w/2
    if(!w)continue
    if(h==='door'){
      const sill=gradedSill(f,x,w,.04)
      f.door({id:'plank',x,width:w,height:1.92,sill,kind:'boarded',paint:timber,trim:oak,walkThrough:'left'})
      f.box(x,sill+2.016,-.03,w+.443,.191,.232,oak)
    }else{
      f.aperture({x,width:w,top:h,part:'doors'})
      f.part('doors',{kind:'entrance',x,width:w,y:h/2,height:h,depth:-.16})
      f.box(x,h+.122,-.082,w+.518,.244,.304,oak)
    }
  }
}

function range(f,id,d,h,r,doors,options={}){
  const {rear=[],ends=sides,roof=cover,open=false}=options
  const w=f.w,base=-1.23
  const model=building(f,{id,period:1913,width:w,depth:d,eaves:h,wall,base,source,inferred,roof:{rise:r,cover:roof}})
  f.footprint(0,-d/2,w,d)
  parcel([[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(p=>f.survey(...p)),earth)
  const back=rear&&model.elevation('rear',face(f,0,-d,pi),{skin:true})
  const front=model.elevation('front',f,{skin:!open})
  if(back)frontage(back,rear)
  if(!open)frontage(front,doors)
  for(const k of sides){
    if(ends.includes(k)){
      const g=face(f,k*w/2,-d/2,k*pi/2)
      gableFace(g,{width:d-.32,base,eaves:h,rise:r,wall})
      model.elevation(k>0?'right':'left',g,{width:d-.32,wall,top:h+r})
      f.obstacle(k*(w/2-.084),-d/2,.168,d-.32)
    }
    f.box(0,h-.099,k>0?-.139:.139-d,w,.194,.238,oak)
  }
  roofPlanes(f,{wings:[{z:-d/2,y:h,width:w+.088,depth:d+.28,rise:r}],colour:roof,thickness:.13})
  return {front,back}
}

function truss(f,x,d,h,r){
  const u=face(f,x,-d/2)
  u.box(0,h-.128,0,.183,.226,d-.233,oak)
  u.box(0,h+r*.43,0,.144,r*.96,.152,oak)
  for(const k of sides){
    u.beam(0,h+r-.091,0,0,h-.078,k*(d/2-.191),.164,timber)
    u.beam(0,h-.052,k*.149,0,h+.491*r-.124,k*d*.242,.119,oak)
  }
}

function partition(f,x,d){
  const side=face(f,x,-d/2)
  for(const k of sides)side.box(0,.802,k*(d/2-.289),.149,2.73,.149,oak)
  side.box(0,.373,0,.086,2.109,d-.51,timber)
  side.box(0,1.489,0,.131,.136,d-.507,oak)
  side.obstacle(0,0,.144,d-.414)
}

// Folded leaves are separate from the jambs. One pair stands wide
// against the court facade and the second folds into the threshing bay.
function leaves(f,x,w,h,inward){
  for(const k of sides){
    const jamb=x+k*w/2
    const p=retain(face(f,jamb,inward?-.254:.124,inward?-k*1.771:k*2.862),'hardwick-barn-doors')
    const bearing=retain(f,'hardwick-barn-pintles')
    const y=gradedSill(f,x,w,.062),head=h-.035
    for(let j=0;j<10;j++)p.box(-k*(j+.5)*w/20,(head+y)/2,0,w/20-.009,head-y,.074,timber)
    for(const at of [y+.297,head-.298]){
      p.box(-k*w/4,at,-.081,w/2,.133,.11,oak)
      p.box(-k*w*.174,at,.046,w*.371,.062,.032,iron)
      p.cyl(0,at,0,.047,.047,.209,iron,8)
      // The crook returns into the masonry behind the pivot.
      bearing.box(jamb+k*.061,at-.068,inward?-.166:.024,.146,.068,.194,iron)
      bearing.box(jamb+k*.096,at-.06,inward?-.159:0,.133,.227,.073,iron)
    }
    p.beam(0,y+.297,-.085,-k*w/2,head-.298,-.085,.129,oak)
    p.obstacle(-k*w/4,0,w/2,.186)
  }
}

function vent(f,x,y){
  const id='vent-'+x
  f.aperture({part:id,x,width:.182,base:y-.402,top:y+.402})
  f.part(id,{kind:'vent',x,y,width:.182,height:.804})
  f.box(x,y+.467,-.069,.412,.129,.199,foot)
  f.box(x,y-.446,-.068,.383,.088,.204,foot)
}

// DSM of the surviving western range still gives a long ridge near
// 7 m at 98 degrees. Its later openings do not establish the position
// of the threshing bay. Keep the through route between the returns.
function westBarn(){
  const f=run(-13139.34,415.58,-13158.36,412.48),w=f.w,d=6.45,h=4.76,r=2.31
  const {front,back}=range(f,'hardwick/mill-barn',d,h,r,[[.18,3.34,3.655]],{rear:[[-.18,3.08,3.43]]})
  leaves(front,.18,3.34,3.655,false)
  leaves(back,-.18,3.08,3.43,true)
  for(const x of [-7.321,-3.872,4.132,7.691])vent(front,x,3.283)
  for(const x of [-7.611,-4.139,3.602])vent(back,x,3.032)
  for(const x of [-7.31,-3.719,3.614,7.36])truss(f,x,d,h,r)
  for(const k of sides){
    for(const t of [.171,.342])f.box(0,h+r*(1-2*t)-.188,k*d*t-d/2,w,.184,.16,timber)
    f.box(0,h-.077,k<0?.076:-d-.076,w,.098,.104,iron)
  }
  f.box(0,h+r-.13,-d/2,w,.16,.159,oak)
  // A square pen at the south-east return. The shared wall belongs
  // to the tall barn. Only the exposed end of the low roof is gabled.
  const east=run(...f.survey(-w/2,-14.78),...f.survey(-w/2,-d))
  const stable=range(east,'hardwick/mill-east-stable',5.259,2.761,1.992,
    [[1.81,1.141,'door']],{ends:[-1]})
  stable.front.opening({id:'stable-light',kind:'fixed',x:-1.81,y:1.713,width:.86,height:.766,lights:3,rows:2})
  partition(east,-.391,3.12)
  const store=run(...f.survey(w/2,-1.251),...f.survey(w/2+5.021,-1.251))
  range(store,'hardwick/mill-end-store',d-1.251,2.367,1.781,[[-.937,1.06,'door']],{ends:[1]})
  path([f.survey(.18,3.33),f.survey(.18,-9.47)],3.114,trampled)
}

// The broken back edge follows three steps on the plate. Leave the
// space between the low cartshed and the higher barn clear at both ends.
function northCourt(){
  const f=run(-13140,409.875,-13120.125,414.5),d=5.74,w=f.w
  const west=run(...f.survey(-w/2,0),...f.survey(-w/2+5.184,0))
  const room=range(west,'hardwick/mill-west-store',7.031,2.874,2.085,[[.846,1.069,'door']])
  room.front.opening({id:'light',kind:'fixed',x:-.957,y:1.558,width:.792,height:.931,lights:2,rows:2})
  const open=run(...f.survey(-w/2+5.184,0),...f.survey(w/2-4.317,0)),h=2.682
  const shedWall=range(open,'hardwick/mill-cart-shed',d,h,1.791,[],{open:true,ends:[]})
  for(const k of sides){
    const x=k*open.w/6
    open.box(x,.031,-.143,.41,.773,.431,foot)
    open.box(x,h/2,-.143,.186,h,.192,oak)
    for(const j of sides)open.beam(x,h-.929,-.143,x+j*.852,h-.157,-.143,.129,oak)
    open.obstacle(x,-.143,.41,.412)
    truss(open,x,d,h,1.791)
    open.box(0,h+.762,-d/2+k*d*.25,open.w,.135,.168,timber)
  }
  for(const x of [-3.161,-.133,3.189])vent(shedWall.back,x,1.68)
  wheelBench(open,d)
  const east=run(...f.survey(w/2-4.317,0),...f.survey(w/2,0))
  const loft=range(east,'hardwick/mill-tack',d,3.169,1.927,[[-.661,1.103,'door']])
  loft.front.opening({id:'high-light',kind:'fixed',x:.745,y:2.119,width:.763,height:.694,lights:2,rows:2})
  const lean=run(...f.survey(w/2-.975,-d-3.336),...f.survey(w/2-6.728,-d-3.336))
  range(lean,'hardwick/mill-outshot',3.336,2.226,1.071,[[2.19,1.046,'door']],{rear:false})
  const byre=run(...f.survey(w/2-1.614,-d-3.336),...f.survey(w/2-1.614,-16.354))
  const b=range(byre,'hardwick/mill-byre',3.836,2.433,1.621,[[-1.4,1.33,'door']],{ends:[1]})
  // The low outshot closes only the foot of the gable.
  byre.gable(-byre.w/2+.069,2.433,-1.918,.139,1.621,3.836,wall)
  byre.box(-byre.w/2+.069,2.3,-1.918,.139,.266,3.836,wall)
  vent(b.back,1.863,1.532)
  const shed=run(-13160.74,400.23,-13153.92,401.49)
  range(shed,'hardwick/mill-fold-shelter',8.039,2.826,2.506,[],{open:true})
  truss(shed,0,8.039,2.826,2.506)
  shed.box(0,1.211,-.164,.185,3.079,.193,oak)
  shed.obstacle(0,-.164,.208,.222)
}

// Spare wheel propped against the wall. The rim is a ring of
// overlapping felloe ends around the spokes. Leave the nave bored.
function wheelBench(f,d){
  const x=2.8,z=.848-d,y=groundLevel(f,x,z)
  const p=retain(face(f,x,z),'hardwick-cart-wheel')
  for(let i=0;i<12;i++){
    const a=i*pi/6,c=Math.cos(a),s=Math.sin(a)
    p.beam(.163*c,y+.704+.163*s,-.032,.632*c,y+.704+.632*s,-.032,.047,timber)
    p.box(c*.646,y+.704+s*.646,-.032,.103,.351,.097,oak,0,a)
    p.box(c*.699,y+.704+s*.699,-.032,.021,.381,.108,iron,0,a)
    p.box(c*.128,y+.704+s*.128,-.032,.158,.072,.298,timber,0,a)
  }
  p.obstacle(0,0,1.48,.44)
  const bench=face(f,-2.846,z)
  bench.box(0,.772,0,3.027,.146,.681,timber)
  for(const k of sides){
    for(const j of sides)bench.box(k*1.271,.191,j*.203,.109,1.228,.118,oak)
    bench.box(0,.14,k*.197,2.723,.1,.097,wood)
  }
  bench.obstacle(0,0,3.027,.697)
}

// Two returns shown stippled against the mill and house wing, the
// southern one still visible beyond the hedge in POX0419508.
function outshots(f){
  const porch=run(...f.survey(-3.81,9.28),...f.survey(0,9.28))
  const {front}=range(porch,'hardwick/mill-porch',6.08,2.741,1.492,[[.19,1.98,2.303]],{ends:[-1]})
  front.box(.19,2.622,-.037,2.634,.117,.267,wood)
  const workshop=run(...f.survey(-10.03,19.48),...f.survey(0,19.48))
  const room=range(workshop,'hardwick/mill-workshop',4.126,2.507,1.931,
    [[-1.656,1.079,'door']],{ends:[-1]})
  room.front.opening({id:'bench-light',kind:'fixed',x:-3.53,y:1.499,width:1.096,height:.959,lights:3,rows:3})
  for(const x of [-3.07,.624,3.33])vent(room.back,x,1.693)
  // A short wall closes the far end of the little service court.
  const end=run(...f.survey(-1.084,19.48),...f.survey(-1.084,22.22))
  end.box(0,.548,0,end.w,2.28,.341,wall)
  end.box(0,1.701,0,end.w,.102,.432,foot)
  end.obstacle(0,0,end.w,.343)
}

function hurdles(a,b,A,B){
  const f=run(a,b,A,B),n=Math.ceil(f.w/2.152)
  const x=i=>f.w*(i/n-.5),y=i=>groundLevel(f,x(i),0)
  for(let i=0;i<=n;i++){
    f.box(x(i),y(i)+.472,0,.129,1.482,.128,oak)
    if(!i)continue
    for(const h of [.287,.641,.993])f.beam(x(i-1),y(i-1)+h,.088,x(i),y(i)+h,.088,.081,timber)
  }
  f.obstacle(0,0,f.w,.253)
}

function fold(){
  hurdles(-13139,417.29,-13127.62,418.95)
  hurdles(-13127.62,418.95,-13127.99,429.41)
  hurdles(-13128,429.41,-13135.12,429.73)
  hurdles(-13160.79,400.39,-13163.72,412.931)
  hurdles(-13152.25,393.36,-13139.16,402.861)
  const t=run(-13133.94,418.36,-13130.72,418.93)
  t.box(0,-.046,.565,t.w,.493,.894,wall)
  for(const k of sides){
    t.box(0,.365,.565+k*.373,t.w,.42,.149,foot)
    t.box(k*(t.w/2-.079),.365,.565,.158,.42,.599,foot)
  }
  t.box(0,.423,.565,t.w-.302,.036,.602,'#596151')
  t.obstacle(0,.565,t.w,.893)
  path([t.survey(-1.68,1.545),t.survey(1.267,1.583)],1.858,{colour:'#857152',height:0,priority:22})
}

export function barnyard(s,axis){
  westBarn()
  northCourt()
  outshots(axis)
  fold()
  path([[-13112,442],[-13116.82,431.11],[-13119.74,421.04],[-13125.57,416.248],
    [-13138.413,412.417],[-13146.531,411.268],[-13153.263,406.972]],3.084,gravel)
  const walk=[[-13113.66,426.37],[-13114.67,432.66],[-13111.88,433.116]]
  laidHedge(s,walk,1.191,{management:'formal',species:'box',width:.826})
  parcel([[-13163.97,412.1],[-13159.72,399.18],[-13138.636,407.833],
    [-13117.11,413.16],[-13115.172,426.255],[-13124.798,421.656],[-13140.031,415.16]],earth)
  path([axis.survey(-12.17,16.1),axis.survey(-8.32,11.91),axis.survey(-2.67,11.98),axis.survey(-.26,11.95)],1.932,trampled)
}
