import {retain} from '../../core/placement.js'
import {barnRange,leaves,truss,vent} from '../../architecture/barn.js'
import {face,run,sides,pi,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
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

function range(f,id,d,h,r,doors,options={}){
  const w=f.w
  parcel([[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(p=>f.survey(...p)),earth)
  return barnRange(f,id,d,h,r,doors,{period:1913,source,inferred,roof:cover,...options})
}

function partition(f,x,d){
  const side=face(f,x,-d/2)
  for(const k of sides)side.box(0,.802,k*(d/2-.289),.149,2.73,.149,oak)
  side.box(0,.373,0,.086,2.109,d-.51,timber)
  side.box(0,1.489,0,.131,.136,d-.507,oak)
  side.obstacle(0,0,.144,d-.414)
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
