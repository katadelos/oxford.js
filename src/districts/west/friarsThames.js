import {pairedTerrace} from '../../architecture/terrace.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {arch,brickHead,face,iron,oak,pi,run,slate,stack,stone,trim} from '../../architecture/range.js'
import {light,plum,clay,green,blue,umber,lime,paving} from './churchSouthFabric.js'
import {eavesDrain,stoop,enclosure,kitchen} from './ebbesCourts.js'

// 1907, before clearance. POX0139625 looks west: six-over-six boxes,
// plain rendered end and a railed opening. POX0110115 has lost much
// of the north side. Use the hatched plate for its extent and returns.
// Kelly’s Oxfordshire 1911 pp.241,257 locates builders and a corporation
// yard but does not establish the wording of any sign.
const os='OS 25-inch Oxfordshire XXXIX.3, 1898 revision; Kelly’s 1911 pp.241,257'
const thames=os+'; Muspratt POX0139625 (1938), POX0110115 (1967)'
const isis=os+'; POX0104124, POX0104126 (1970), POX0104144 (1967)'
const bank=os+'; Minn POX0144455 (1944), POX0103226, POX0104146 (1970)'
const soot=material('brick','#734737')
const inferred='Party divisions, earlier colours, doors and rear rooms. Heights scaled from sashes.'

function header(f,x,y,width,stoneHead){
  if(!stoneHead)brickHead(f,x,y+.018,width,'#783f31')
  else f.box(x,y+.131,.016,width+.236,.251,.106,'#cdbd9d')
}

function cottages(name,from,to,n,d,h,wall,{source=thames,yard=0,wings=[],checks=0,lintels=false,paint=green}={}){
  const f=run(...from,...to),w=f.w/n,id='blackfriars/'+name
  const {front,rear,plots}=pairedTerrace(f,{id,width:f.w,depth:d,eaves:h,base:-1.36,period:1907,
    source,inferred,wall,roof:{rise:d*.287,cover:slate},houses:n,doorInset:Math.min(.933,w*.232),windowFraction:.211})
  const pipes=[]
  for(const {id:part,x,door,window,hand,index:i,party} of plots){
    const narrow=w<4,ww=narrow?.982:1.14
    const lintel=stoop(front,part+'-door',door,paint,{fan:narrow?0:.187,width:narrow?.846:.925,height:2.048})
    header(front,door,lintel,.94,lintels)
    light(front,part+'-parlour',window,1.604,ww,1.502)
    header(front,window,2.355,ww,lintels)
    light(front,part+'-room-1',window,h-1.183,ww-.053,1.313)
    header(front,window,h-.526,ww-.053,lintels)
    if(w>5.8)light(front,part+'-stair-1',door,h-1.183,.913,1.23)
    const length=wings[i]
    light(rear,part+'-back-1',-x,h-1.28,.995,1.217)
    stoop(rear,part+'-yard',-door,umber,{fan:0,kind:'boarded',width:.853})
    if(length){
      const width=Math.min(1.974,w*.441)
      kitchen(rear,id+'/'+part+'-scullery',-x+hand*(w-width)/2,width,length,wall,source)
    }else light(rear,part+'-kitchen',-window,1.47,.94,1.1,'casement',2,3)
    // The oblique loft against the west return is the yard boundary
    // for the last two houses, just beyond their thresholds.
    const short=name==='thames-bend'&&i>=n-2
    if(yard)enclosure(rear,-x+w/2,0,-x+w/2,short?1.73:yard)
    if(party!==null)pipes.push(party)
    if(hand<0||i===n-1){
      const end=i===n-1
      stack(face(f,x+w/2-(end?.47:0),-d/2,pi/2),0,h+d*.287-.316,0,end?2:4,soot)
    }
  }
  if(yard){
    const start=-f.w/2+(name==='thames-bend'?2*w:0)
    enclosure(rear,start,0,start,yard)
    enclosure(rear,start,yard,f.w/2,yard)
  }
  eavesDrain(front,h,...pipes)
  eavesDrain(rear,h,...pipes.map(x=>-x))
  if(checks)bondRun([{f:front,left:-f.w/2,right:-f.w/2+checks*w}],{
    pattern:['Rc','cR'],palette:{r:wall,c:'#bfa579'},reveal:.052,
    beds:Array.from({length:Math.floor((h-.45)/.152)},(_,j)=>.332+j*.152)})
  front.course({y:-.29,z:.017,height:1.244,depth:.052,material:lintels?lime:soot})
}

// A very different section on the river. The entrance fans sit down
// below a string. Behind, the centre lights of the projecting windows
// have two leaves and the narrow returns look along the water.
function lodgings(name,from,to,n,hip,oriels){
  const h=hip?8.92:8.37,d=8.05
  const spec={id:'blackfriars/'+name,from,to,depth:d,eaves:h,period:1907,
    wall:plum,roof:{rise:1.94,cover:slate},source:bank,
    inferred:'Fan glazing, rear bays carried back from 1944 and 1970, plot widths and heights'}
  const {front:f,rear:r}=hip?hippedRange(spec):streetRange(spec)
  const width=f.w/n,pipes=[]
  for(let i=0;i<n;i++){
    const p='house-'+(i+1),x=width*(i-(n-1)/2),k=i%2?-1:1
    const door=x+k*(width/2-.956),u=x-k*width*.196
    const top=stoop(f,p+'-door',door,hip?green:blue,{width:1.012,height:2.203,fan:.506,round:true})
    arch(f,door,top-.506,.605,.605,.054,.206,.139,trim)
    for(const sign of [-1,1])f.box(door+sign*.605,(top-.5)/2,.046,.2,top-.5,.13,trim)
    for(const [j,y] of [1.66,4.725,h-1.22].entries()){
      const ht=j===2?1.264:1.686
      light(f,p+(j?'-room-'+j:'-parlour'),u,y,1.255,ht)
      header(f,u,y+ht/2,1.255,true)
    }
    if(i===0)light(f,p+'-stair-1',door,4.725,.965,1.44)
    light(r,p+'-back-2',-x,h-1.25,1.199,1.271)
    if(oriels)r.bay({id:p+'-oriel',x:-x,width:2.68,projection:.828,frontWidth:2.011,
      lights:2,columns:2,rows:4,returnLights:1,returnColumns:2,aperture:.813,returnAperture:.608,
      y:4.614,height:1.89,brackets:true,surround:'#baaa8d'})
    else light(r,p+'-back-1',-x,4.618,1.257,1.707)
    stoop(r,p+'-yard',-door,oak,{kind:'boarded',fan:0})
    light(r,p+'-kitchen',-u,1.578,1.105,1.312)
    if(i%2===0){
      const side=x+width/2-(i===n-1?.59:0)
      pipes.push(side)
      stack(face(f,side,-d/2,pi/2),0,h+1.63,0,i===n-1?2:4,soot)
    }
    enclosure(r,-x+width/2,0,-x+width/2,7.34)
  }
  f.course({y:3.24,z:.044,height:.172,depth:.165,material:soot})
  enclosure(r,-f.w/2,0,-f.w/2,7.34)
  enclosure(r,-f.w/2,7.34,f.w/2,7.34,1.19)
  eavesDrain(f,h,...pipes)
  eavesDrain(r,h,...pipes.map(x=>-x))
}

// The south-west stretch is an enclosure, not another row of doors.
// POX0104132 identifies the former superintendent's house. The low
// returns beside it are read only from the plan. Keep the wharf open.
function waterworks(){
  const spec={period:1907,source:os+', POX0104132 (1971); POX0144455 (1944)',
    inferred:'Position of No.9 within the complex, siding and gate details, lost service ranges'}
  const {front,rear,right}=hippedRange({...spec,id:'blackfriars/isis-west',
    from:[371.2,914.46],to:[363.75,914.91],depth:8.99,eaves:6.31,wall:lime,
    roof:{rise:1.45,cover:slate}})
  for(const x of [-1.89,1.89]){
    light(front,'chamber-'+x,x,4.96,1.24,1.48)
    light(rear,'rear-'+x,x,4.96,1.24,1.48)
    light(front,'parlour-'+x,x,1.67,1.24,1.68)
    light(right,'yard-'+x,x,4.96,1.19,1.44)
  }
  stoop(front,'door',0,green,{fan:.34})
  stoop(rear,'service',0,umber,{fan:0,kind:'boarded'})
  stack(front,-1.34,7.46,-4.55,4,plum)
  eavesDrain(front,6.31,3.53)
  const w=streetRange({...spec,id:'blackfriars/isis-store',from:[378.8,913.94],to:[371.2,914.46],
    depth:8.83,eaves:4.68,wall:plum,roof:{rise:1.89,cover:slate}})
  w.front.door({id:'cart',width:2.68,height:3.12,paint:oak,paired:true,kind:'boarded'})
  for(const x of [-2.54,2.54])light(w.front,'work-'+x,x,2.42,1.04,1.4,'fixed',3,4)
  eavesDrain(w.front,4.68,-3.59)
  const yard=run(363.75,914.91,340.92,916.11)
  enclosure(yard,-yard.w/2,0,1.43,0,1.93)
  enclosure(yard,5.37,0,yard.w/2,0,1.93)
  for(const x of [1.43,5.37]){
    yard.box(x,.834,0,.412,2.687,.412,plum)
    yard.box(x,2.178,0,.538,.148,.538,stone)
    yard.obstacle(x,0,.44,.44)
  }
  enclosure(yard,yard.w/2,0,yard.w/2,-11.5,2.05)
  paving(...yard.survey(3.4,.32),...yard.survey(3.4,-11.29),3.57,'#867962')
  const shop=streetRange({...spec,id:'blackfriars/wharf-shed',from:[363.87,926.28],to:[348.5,927.18],
    depth:4.94,eaves:3.45,wall:clay,roof:{rise:1.43,cover:slate}})
  shop.front.door({id:'loading',paired:true,kind:'boarded',width:2.29,height:2.7,paint:umber})
  for(const x of [-5.34,-2.86,2.86,5.34])light(shop.front,'work-'+x,x,1.87,1.43,1.37,'fixed',3,4)
}

export function friarsThames(){
  // Three broader west plots before the long set of narrow ones.
  // Restore the gap east of the taller end before the builder's yard.
  cottages('thames-west',[320.13,861],[340.67,860.5],3,7.56,5.92,clay,{paint:umber})
  cottages('thames-pairs',[340.67,860.5],[372.89,859.84],9,7.08,5.72,plum,
    {lintels:true,yard:14,wings:[0,2.84,2.84,0,2.66,2.75,2.71,2.79,2.76]})
  cottages('thames-north',[372.89,859.84],[389.1,859.55],4,8.19,5.84,clay,
    {lintels:true,yard:11.75,wings:[3.67,2.36,2.36,1.97]})
  cottages('thames-east',[391.83,859.49],[410.55,859.04],5,6.79,6.2,plum,{paint:blue})
  const rail=run(389.1,859.55,391.83,859.49)
  for(const k of [-1,1]){
    const x=k*1.22
    rail.box(x,.66,0,.223,2.23,.223,stone)
    rail.box(x,1.77,0,.31,.128,.31,stone)
    rail.obstacle(x,0,.23,.23)
  }
  for(const y of [.26,1.37])rail.box(0,y,0,2.41,.057,.061,iron)
  for(let j=-8;j<9;j++)rail.cyl(j*.131,.837,0,.019,.021,1.413,iron,5)
  rail.obstacle(0,0,2.32,.061)

  cottages('thames-corner',[410.72,869.72],[385.81,870.03],5,8.27,6.23,soot,{checks:2,paint:blue})
  cottages('thames-south',[385.81,870.03],[353.05,870.59],7,8.81,5.92,clay,
    {yard:9.02,wings:[2.34,2.81,2.81,0,0,2.56,2.56],paint:umber})
  cottages('thames-bend',[353.05,870.59],[319.49,871.18],7,8.84,6.07,plum,
    {yard:8.13,wings:[1.9,2.69,2.69,2.19,2.19,0,0],lintels:true})
  // On Isis, stop the chequered pair at the plain party pier. The
  // boarding on the exposed end in 1970 belongs to demolition.
  cottages('isis-north',[344.24,906.14],[362.4,905.14],4,6.81,5.67,plum,
    {source:isis,checks:2,lintels:true,yard:10.49,wings:[0,3.6,3.6,0]})
  cottages('isis-middle',[362.4,905.14],[384.21,903.95],5,6.96,5.97,clay,
    {source:isis,paint:umber,yard:10.08,wings:[0,2.95,2.95,0,2.59]})
  cottages('isis-east',[384.21,903.95],[398.78,903.16],3,7.54,6.34,lime,
    {source:isis,paint:blue,yard:9.42,wings:[0,2.82,2.82]})
  lodgings('isis-south',[416.32,911.44],[406.17,912.12],2,true,true)
  lodgings('isis-river',[405.24,912.18],[390.93,913.13],3,false,false)
  lodgings('isis-steps',[390.93,913.13],[381.51,913.76],2,false,false)
  waterworks()
}
