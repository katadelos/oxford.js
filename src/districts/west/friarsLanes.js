import {Color} from 'three'
import {pairedTerrace} from '../../architecture/terrace.js'
import {building} from '../../architecture/building.js'
import {hippedRange} from '../../architecture/hipped.js'
import {gableFace} from '../../architecture/gable.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {face,groundLevel,gradedSill,iron,oak,pi,pitch,slate,stack,stone} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'

const pale='#dbcaa9',dress='#cbb696',fire=material('brick','#854e3f')
const survey='OS Oxford 25-inch, Oxfordshire XXXIX.3 revised 1898'
const wharf='POX0110470, Friars Wharf before clearance, 10 Apr 1961'
const albert='POX0100502, Albert Street, St Ebbe’s, undated'
const north='POX0109197, Speedwell Street between Albert and Cambridge, 1 May 1966'
const south='POX0109196 and POX0109224, Speedwell Street, 1967'
const clark='POX0107704, Minn, Clark’s Row, 1 Aug 1904'
const yard='POX0071161 and POX0071189, attributed to Cambridge Street, 1895 and c.1890–1900'

function station(s,x,z,X,Z){
  const u=(x+X)/2,v=(z+Z)/2,t=Math.atan2(z-Z,X-x)
  const f=placed(s.level(u,v),u,v,t,0)
  f.w=Math.hypot(X-x,Z-z)
  return f
}

function part(f,start,width){
  const q=face(f,start+(width-f.w)/2,0)
  q.w=width
  return q
}

// Pale headers stand out every other course in the late Wharf photograph.
// Leave the plain first house, heads and dressings clear of the diaper.
function headers(f,left,right,bottom,top,cuts){
  const quad=mouldings(f,48),clay=new Color('#c49b75')
  for(let i=0,y=bottom;y+.067<top;i++,y+=.152){
    const open=cuts.filter(([x,w,b,h])=>b<y+.067&&b+h>y)
    for(let x=left+.05+(i%2)*.171;x+.104<right;x+=.342){
      if(open.some(([u,w])=>Math.abs(x+.052-u)<w/2+.058))continue
      quad(clay,[x,y,.004],[x+.104,y,.004],[x+.104,y+.067,.004],[x,y+.067,.004])
    }
  }
}

function head(f,x,y,w,tint){
  const quad=mouldings(f,90),c=new Color(tint),b=w/2+.045,a=b+.095
  quad(c,[x-b,y,.022],[x+b,y,.022],[x+a,y+.22,.022],[x-a,y+.22,.022])
  quad(c,[x-b,y,0],[x+b,y,0],[x+b,y,.022],[x-b,y,.022])
  for(const k of [-1,1])quad(c,[x+k*b,y,0],[x+k*b,y,.022],[x+k*a,y+.22,.022],[x+k*a,y+.22,0])
}

function rain(f,h,stations){
  f.box(0,h-.073,.059,f.w,.146,.118,'#51483e')
  f.box(0,h-.105,.149,f.w,.102,.122,iron)
  for(const x of stations){
    const base=gradedSill(f,x,.11,.035)
    f.cyl(x,(base+h-.42)/2,.061,.047,.047,h-.42-base,iron,7)
    f.beam(x,h-.43,.061,x,h-.135,.146,.093,iron)
    f.beam(x,base+.14,.061,x,base,.181,.097,iron)
    for(const y of [1.02,h-.51])f.box(x,y,.062,.152,.065,.134,iron)
  }
}

function threshold(f,id,x,width,paint,fanHeight=.25){
  const sill=gradedSill(f,x,width+.19,.154)
  f.door({id,x,width,sill,height:1.99,z:-.097,paint,fanHeight,fanlight:'square'})
  f.box(x,sill-.14,.108,width+.196,.275,.384,stone)
  return sill+1.99+fanHeight
}

function light(f,id,x,y,width,height,lights=2,rows=4){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows})
}

// Kelly 1911, p.256. A shop on each side of Albert Street (34 and
// 35). The 1949 Speedwell case, POX0600347, supplies local proportions
// only. No later sign, stock or tenant is projected back to 1907.
function smallShop(f,id,a,w,k,paint){
  const inside=w-.34,lightWidth=inside-1.453,u=a+k*(inside/2-.632)
  const frame=material('paint',paint),x=a-k*.643
  f.door({id:id+'-door',x:u,width:.91,height:1.988,sill:gradedSill(f,u,.98,.091),
    z:-.095,kind:'glazed',fanlight:'square',fanHeight:.336,paint,trim:paint})
  f.opening({id:id+'-shop',x,y:1.467,width:lightWidth,height:1.838,kind:'fixed',lights:4,rows:3,trim:frame})
  for(const v of [a-inside/2,a+inside/2,u-k*.547]){
    f.box(v,1.211,.061,.169,2.634,.182,paint)
    f.box(v,2.384,.11,.238,.123,.245,paint)
  }
  f.box(x,.451,.096,lightWidth+.222,.148,.29,paint)
  f.box(a,2.623,.086,inside+.187,.313,.219,paint)
  f.box(a,2.834,.139,inside+.267,.121,.339,paint)
  f.box(a,2.917,.146,inside+.312,.048,.423,slate)
}

// The corner beer house and the Wharf House were separate premises.
// POX0102819 shows the link between them. Keep its eaves below the string.
// POX0102810/11, 5 May 1963, fix the three bays, blank end, two chimneys
// and radial glazing. Omit the later brewery boards. Kelly 1911 pp.236,256.
function wharfHouse(f){
  const wall=material('render','#cdb99a'),h=5.96,d=8.12
  const {front,rear,left}=hippedRange({id:'blackfriars/wharf-house',period:1907,
    source:survey+'; POX0102810, POX0102811, POX0102819; Kelly 1911 pp.236,256',
    inferred:'Extent of link, rear and hip slope, finish and earlier joinery',
    eaves:h,depth:d,wall,roof:{kind:'hipped',rise:1.03,cover:slate},cornice:dress},f)
  const step=gradedSill(front,0,1.6,.135),width=1.26
  front.door({id:'entrance',sill:step,width,height:2.12,fanlight:'round',fanHeight:.72,
    z:-.088,paint:'#4e4237'})
  front.box(0,step-.105,.15,1.82,.21,.48,stone)
  for(const k of [-1,1]){
    const x=k*f.w*.282
    front.opening({id:'bar-'+k,kind:'fan',x,y:1.864,width:1.33,height:2.12,lights:3,rows:4})
    front.box(x,.725,.084,1.62,.145,.227,dress)
    for(let i=0;i<10;i++)front.box(k*.901,.107+i*.296,.036,.435,.266,.154,stone)
    for(let i=0;i<6;i++){
      const a=k*(i+.5)*pi/12
      front.box(.86*Math.sin(a),step+2.14+.86*Math.cos(a),.089,.203,.376,.245,stone,0,-a)
    }
    stack(f,k*f.w*.169,h+.94,-d*.56,2,fire)
    light(rear,'back-'+k,-x,4.58,1.05,1.37)
  }
  for(const k of [-1,0,1])light(front,'room-'+k,k*f.w*.282,4.53,1.19,1.31,3)
  for(const side of [front,left])for(const y of [3.23,3.39,5.65])
    side.moulding({y,colour:dress,mitres:side===front?[1,0]:[0,1],
      profile:[[0,-.06],[.082,-.06],[.139,-.015],[.139,.035],[0,.062]]})
  rain(front,h,[-f.w/2+.153])
  rain(rear,h,[f.w/2-.153])
  rear.door({id:'back',width:.96,height:2.04,paint:oak})
}

// Keep the adjoining building's square party face. The rear of
// Speedwell bend loses a metre on the turn around Bridewell Square.
const joins={
  'speedwell-bend':{leftBoundary:[331.66,698.39]},
  'wharf-south':{leftBoundary:[211.1,777.28]},
  'luther-return':{leftBoundary:[308.04,806.56]},
  'speedwell-albert':{leftBoundary:[228.35,711.9]}
}

function turned(f,spec,join){
  const {width,houses,eaves}=spec
  const {front,rear,model}=mitredRange({...spec,...join,from:f.survey(-width/2,0),to:f.survey(width/2,0)})
  const w=width/houses
  const plots=Array.from({length:houses},(_,index)=>{
    const id='house-'+(index+1),x=(index+.5-houses/2)*w,hand=index%2?-1:1
    const door=x+hand*(w/2-spec.doorInset),window=x-hand*w*spec.windowFraction
    model.part(id,{kind:'house',x,y:eaves/2,width:w,height:eaves,door,window})
    return {id,x,index,hand,width:w,door,window}
  })
  return {front,rear,plots}
}

// Behind the visible 1960s alterations the wharf and Speedwell plates
// preserve the narrow single upper light, stack spacing and storey breaks.
export function friarsLanes(s,name,x,z,X,Z,n,d,h,c,depth=0,style='',trade){
  const row=station(s,x,z,X,Z)
  if(name==='speedwell-ne')return eastEnd(row,d)
  if(name==='cambridge-north')return cambridgeTerrace(row,d)
  let f=row
  if(name==='cambridge-hostel'){
    // Number 3 belongs at the Clark's Row end (see cambridgeTerrace).
    const span=row.w-6.042
    const p=part(row,span,6.042)
    const {front,rear}=streetRange({id:'blackfriars/cambridge-workrooms',period:1907,
      source:survey+'; POX0203218, Sep 1971; POX0555371, Apr 1967',
      inferred:'Earlier use, glazing bars and roof behind the three tall lights',
      depth:d,eaves:8.438,wall:material('brick','#a16246'),roof:{rise:1.642,cover:slate}},p)
    for(const k of [-1,0,1])for(const y of [1.687,4.397,7.109]){
      front.opening({id:'light-'+k+'-'+y,x:k*1.864,y,width:k?1.233:1.561,height:1.971,
        kind:'casement',lights:k?3:4,rows:5})
      head(front,k*1.864,y+.99,k?1.233:1.561,'#81422c')
      light(rear,'back-'+k+'-'+y,k*1.86,y,1.01,1.33)
    }
    for(const y of [3.014,5.748])front.course({y,z:.023,height:.158,depth:.13,material:fire})
    rain(front,8.438,[-2.82])
    f=part(row,0,span)
    name='cambridge-west-end'
    n--
  }
  if(name==='cambridge-west'||name==='luther-west'){
    const lane=name==='cambridge-west'?station(s,269.58,662.63,272.81,694.18):
      station(s,276.31,734.03,282.32,794.33)
    courtStrip(face(lane,0,0,pi/2),0,-lane.w/2,lane.w/2,2.92)
  }
  if(name==='speedwell-cambridge'){
    const width=5.29
    plumbers(part(row,0,width),d)
    f=part(row,width,row.w-width)
    n--
  }
  if(name==='wharf-north'){
    const link=4.24,width=10.68
    const {front}=hippedRange({id:'blackfriars/wharf-link',period:1907,source:'POX0102819, Apr 1967',
      inferred:'Extent of service rooms in 1907',depth:4.7,eaves:2.97,wall:material('render',pale),
      roof:{kind:'hipped',rise:.68,cover:slate}},part(row,0,link))
    for(const k of [-1,1])light(front,'service-'+k,k*.683,1.67,.873,1.047)
    wharfHouse(part(row,link,width))
    f=part(row,link+width,row.w-link-width)
  }
  // The two Union backs diverge by only 6 cm along their common
  // length. Both elevations are blind on this party line. Drain the
  // valley on the lower roof and keep access on the two outer fronts.
  const union=name==='union-east'||name==='union-west'
  if(name==='union-west')d+=.326
  if(union)courtStrip(face(f,0,0,pi/2),-1.299,-f.w/2,f.w/2,2.594)
  if(name==='wharf-south')depth=8.12
  if(name==='cromwell-west')depth=4.91
  if(name==='cromwell-east')depth=5.18
  if(name==='albert-foot')depth=3.11
  const bend=name==='speedwell-bend'
  if(bend)h=8.41
  const w=f.w/n,rise=d*.284
  const tall=h>7.6,quay=name==='wharf-north',checks=quay||name==='albert-middle'
  const wall=material(c===pale?'render':c==='#b9a784'?'rubble':'brick',c)
  // The IDs of the two southern lanes predate registration. The 1911
  // directory p.232 locates Clark’s Row north of Speedwell, by Union
  // Place. Minn’s openings are used as analogues in the lanes only.
  const eastLane=name.startsWith('clark')||name.startsWith('timber')
  const evidence=name.startsWith('wharf')?wharf:eastLane||union?'analogue: '+clark:
    bend?'POX0109234 (1908), POX0109237 (1967); Kelly 1911 p.256':
    name.startsWith('speedwell')?(name==='speedwell-sw'?south:north)+'; Kelly 1911 p.256':
    name.startsWith('albert')?albert:'yard analogue: '+yard
  const spec={
    id:'blackfriars/'+name,period:1907,source:survey+'; '+evidence,
    inferred:'Heights, unrecorded divisions and heads, joinery, finishes and rear additions',
    width:f.w,depth:d,base:-1.1,eaves:h,wall,roof:{kind:'pitched',rise,cover:slate},
    houses:n,doorInset:.83,windowFraction:.152,firstHand:quay?-1:1}
  const {front,rear,plots}=joins[name]?turned(f,spec,joins[name]):pairedTerrace(f,spec)
  const scale=rear.w/f.w
  const drains=[],cuts=[]
  for(const plot of plots){
    const {id,index:i,x:a,hand:k,door:u,window:b}=plot
    const paint=c===pale?'#513d33':tall?'#334742':style==='band'?'#37494e':'#493434'
    const lintel=checks||style==='band'?dress:c===pale?'#bfa98a':'#874d3c'
    const small=name==='speedwell-sw'&&i===0||name==='speedwell-centre'&&i===n-1||bend&&i>=n-2
    const shop=trade?.[i]!==undefined
    if(shop){
      front.shop({id:id+'-shop',x:a,width:w-.08,tint:paint,name:trade[i],entry:1})
    }else if(small){
      smallShop(front,id,a,w,k,paint)
    }else{
      const y=threshold(front,id+'-door',u,.91,paint)
      head(front,u,y+.05,.91,lintel)
      cuts.push([u,1.17,-1,y+1.3])
      const width=quay?1.04:eastLane?1.282:1.15
      if(eastLane)front.opening({id:id+'-parlour',kind:'casement',x:b,y:1.483,width,
        height:1.264,lights:3,rows:3,trim:material('paint','#ac987b')})
      else light(front,id+'-parlour',b,1.58,width,1.47,quay?3:2)
      head(front,b,eastLane?2.115:2.315,width,lintel)
      cuts.push([b,width+.22,.72,1.87])
    }
    for(let j=1;j<=(tall?2:1);j++){
      const attic=tall&&j===2,y=shop&&j===1?4.697:h-(attic?1.06:tall?3.81:1.29)
      const height=attic?1.19:1.43
      light(front,id+'-room-'+j,b,y,1.04,height,quay?3:2)
      if(bend||small||shop)light(front,id+'-stair-'+j,a+k*w*.25,y,.895,height)
      head(front,b,y+height/2,1.04,attic?c:lintel)
      cuts.push([b,1.25,y-height/2-.11,height+.37])
      if(!union)light(rear,id+'-back-'+j,-a*scale,y,1.01,1.27)
    }
    const party=a-k*w/2
    if(k===-1||i===0){
      const end=i===n-1||i===0&&k===1
      stack(face(front,party+(end?k*.43:0),-d/2,pi/2),0,h+rise-.48,0,end?2:4,fire)
      drains.push(party+(end?k*.146:0))
    }
    if(union)continue
    // The first Albert back abuts the wharf loft. Keep the next
    // kitchen on the house side of that oblique end wall.
    const length=name==='albert-south'&&i===0?0:name==='speedwell-albert'&&i<2?5.8:depth
    const sill=gradedSill(rear,-u*scale,1,.113)
    rear.door({id:id+'-yard',x:-u*scale,sill,width:.87,height:1.92,kind:'boarded',paint:oak})
    rear.box(-u*scale,sill-.146,.12,1.055,.239,.336,stone)
    if(length)backPlot(rear,{...plot,x:a*scale,door:u*scale,window:b*scale,width:w*scale},name,n,length,wall)
    else light(rear,id+'-kitchen',-b*scale,1.47,.99,1.19)
  }
  if(checks){
    headers(front,-f.w/2+(quay?w:0),f.w/2,.38,h-.18,cuts)
    for(const y of tall?[2.84,5.59]:[2.84]){
      front.course({y,z:.018,height:.154,depth:.084,material:fire})
      for(const dy of [-.109,.109])front.course({y:y+dy,z:.01,height:.057,depth:.055,material:dress})
    }
  }
  front.course({y:.04,z:.012,height:.59,depth:.067,material:material('brick','#6b4a3e')})
  rain(front,h,drains)
  if(!union)rain(rear,h,drains.map(v=>-v*scale))
  else if(name==='union-west')rear.box(0,h-.027,.042,f.w,.109,.279,slate)
}

// The double-gabled end in POX0109197 is the Albert Street face of
// the Plumbers Arms. The two upper sashes face Speedwell. The corner
// is cut back only below the first floor. Its lettering is later.
function plumbers(f,d){
  const w=f.w,h=5.84,cut=1.185,base=-1.1,deck=3.145
  const wall=material('render','#d5c5ac'),brick=material('brick','#875140')
  const model=building(f,{id:'blackfriars/plumbers',period:1907,width:w,depth:d,base,eaves:h,
    wall,roof:{kind:'pitched',rise:1.08,cover:slate},source:survey+'; '+north+'; Kelly 1911 p.256',
    inferred:'Corner depth, internal valley and earlier frame divisions'})
  const a=w/2,b=d/2
  f.footprintPolygon([[-a+cut,0],[a,0],[a,-d],[-a,-d],[-a,-cut]])
  f.obstacle(cut/2,-b,w-cut,d)
  f.obstacle(-a+cut/2,-b-cut/2,cut,d-cut)
  const diagonal=face(f,-a+cut/2,-cut/2,-pi/4)
  diagonal.obstacle(0,-.255,cut*1.414,.51)
  const bar=model.elevation('bar',face(f,cut/2,0),{width:w-cut,top:deck,skin:true})
  const side=model.elevation('bar-return',face(f,-a,-b-cut/2,-pi/2),{width:d-cut,top:deck,skin:true})
  const door=model.elevation('splay',diagonal,{width:cut*Math.SQRT2,top:deck,skin:true})
  const front=model.elevation('front',f,{base:deck,skin:true})
  const end=model.elevation('gables',face(f,-a,-b,-pi/2),{base:deck,width:d,wall:brick,skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{skin:true})
  const height=deck-base,y=(deck+base)/2
  f.box(.08,(h+deck)/2,-b,w-.16,h-deck,d-.32,brick)
  f.box((cut+.16)/2,y,-b,w-cut-.16,height,d-.32,wall)
  f.box(-a+cut/2+.16,y,-b-cut/2,cut,height,d-cut-.32,wall)
  diagonal.box(0,y,-.55,cut*Math.SQRT2,height,.78,wall)
  f.box(0,deck,-b,w,.135,d,dress)
  const paint=material('paint','#423d35')
  const pane=(f,id,x,width)=>f.opening({id,x,y:1.79,width,height:1.998,kind:'segmental',
    lights:3,bars:1,rise:.23,trim:paint})
  pane(bar,'tap',0,1.91)
  for(const k of [-1,1]){
    pane(side,'bar-'+k,k*side.w*.307,1.33)
    light(front,'room-'+k,k*w*.207,4.54,1,1.42,3)
    light(end,'window-'+k,k*d/4,4.54,.93,1.42)
    light(rear,'chamber-'+k,k*w*.218,4.42,1.03,1.32)
    pitch(f,0,h,-b+k*d/4,w,d/2,1.08,slate,brick)
  }
  threshold(side,'public',0,.968,paint,.44)
  threshold(door,'entry',0,1.166,paint,.48)
  for(const side of [front,end])side.box(0,deck+.142,.037,side.w,.146,.139,stone)
  rain(front,h,[a-.13])
  rain(rear,h,[a-.13])
  end.cyl(0,h/2,.08,.056,.056,h,iron,8)
}

// The plan shows narrow wings abutting the party walls and smaller
// structures across the foot of the plots. POX0071161 gives the brick
// opening and POX0071189 the paving and low paling. The precise use
// and height of the little buildings cannot be recovered from the hatch.
function scullery(f,id,x,width,d,wall,base){
  const g=face(f,x,d),eaves=base+2.38
  const b=building(g,{id,period:1907,width,depth:d,eaves,base:base-.56,wall,
    source:survey+'; '+yard,inferred:'Width, yard light and slope',roof:{kind:'pitched',rise:.58,cover:slate}})
  g.block(0,-d/2,width,d)
  g.box(0,base+.91,-d/2-.08,width,2.94,d-.16,wall)
  const end=b.elevation('front',g,{skin:true})
  end.opening({id:'kitchen',kind:'casement',x:0,y:base+1.45,width:.974,height:1.03,lights:2,rows:3})
  head(end,0,base+1.965,.974,'#66503c')
  pitch(face(g,0,-d/2,pi/2),0,eaves,0,d-.12,width,.58,slate,wall)
  for(const k of [-1,1])g.box(k*(width/2+.071),eaves-.092,-d/2,.113,.095,d,iron)
}

function fence(f,x,d,paling){
  const g=groundLevel(f,x,d/2),height=paling?1.075:1.518
  if(paling){
    const n=Math.ceil(d/.154)
    for(let i=0;i<n;i++)f.box(x,g+.455,(i+.5)*d/n,.048,1.23,.104,oak)
    for(const y of [.18,.876])f.box(x+.046,g+y,d/2,.059,.09,d,'#685240')
  }else{
    f.box(x,g+.525,d/2,.14,1.956,d,fire)
    f.box(x,g+height,d/2,.198,.09,d,stone)
  }
  f.obstacle(x,d/2,.141,d)
}

function backPlot(rear,plot,name,n,length,wall){
  const {id,index:i,x:a,width:w,hand:k,door}=plot
  const f=face(rear,-a,0),path=a-door
  const near=groundLevel(f,path,.16),far=groundLevel(f,path,length)
  const base=(near+far)/2
  const cambridge=name==='cambridge-east'||name==='cambridge-west'
  const lanes=cambridge||name==='luther-west'||name==='luther-middle'
  const lean=length>5&&!cambridge
  const depth=length>7.5?3.08:2.39
  const width=Math.min(w*.51,2.21)
  if(lean)scullery(f,'blackfriars/'+name+'/'+id+'-scullery',k*((w-width)/2-.118),width,depth,wall,near)
  else light(rear,id+'-kitchen',-plot.window,near+1.47,.99,1.19)
  // Rear x advances towards the preceding house. The return at the
  // last plot closes the entire rank without doubling the partitions.
  fence(f,w/2-.075,length,cambridge&&i>0)
  if(i===n-1)fence(f,-w/2+.075,length,false)
  f.box(path,base-.069,length/2,1.114,.204,length,'#96755c',0,0,Math.atan2(near-far,length))
  const gate=lanes?1.123:0
  f.box(k*gate/2,far+.467,length,w-gate,1.819,.15,fire)
  f.box(k*gate/2,far+1.424,length,w-gate,.117,.208,stone)
  f.obstacle(k*gate/2,length,w-gate,.15)
  if(lanes){
    const x=-k*(w-gate)/2
    f.box(x,far+.689,length,gate-.15,1.499,.087,oak)
    for(const y of [.236,1.18])f.box(x,far+y,length-.07,gate-.15,.105,.074,'#67513b')
    f.beam(x-k*.381,far+.29,length-.066,x+k*.381,far+1.12,length-.066,.071,'#67513b')
    f.obstacle(x,length,gate-.15,.087)
  }
  if(cambridge||length>=8.4){
    const x=k*(w/2-.914),z=length-.975
    f.box(x,far+.861,z,1.53,2.353,1.79,fire)
    f.box(x,far+2.071,z,1.651,.119,1.994,slate,0,0,-.136)
    f.box(x,far+.86,z-.947,.765,1.779,.089,oak)
    f.obstacle(x,z,1.53,1.79)
  }
}

// Kelly 1911 p.256, east from Bridewell Square. The three little gables,
// paired narrow windows and broad workshop door can be followed back
// through POX0109225 and POX0107873 (1967). The earlier shop fittings
// are uncertain. Leave the St Aldate's corner to its own frontage.
function eastEnd(f,d){
  const h=6.68,base=-1.16,wall=material('brick','#955a45'),rise=2.26
  const b=building(f,{id:'blackfriars/speedwell-ne',period:1907,width:f.w,depth:d,
    source:survey+'; Kelly 1911 p.256; POX0107873, POX0109225',
    inferred:'Shop widths, 1907 joinery, division with the coach works and rear lights',
    wall,base,eaves:h,roof:{kind:'pitched',rise,cover:slate}})
  f.block(0,-d/2,f.w,d)
  f.box(0,(base+h)/2,-d/2,f.w,h-base,d-.32,wall)
  const front=b.elevation('front',f,{skin:true})
  const rear=b.elevation('rear',face(f,0,-d,pi),{skin:true})
  const run=4.29,pitchWidth=4.705,cart=f.w-run-3*pitchWidth
  const paint='#42362f',dividers=[]
  let at=-f.w/2
  for(const [i,width] of [run,pitchWidth,pitchWidth,pitchWidth,cart].entries()){
    const u=at+width/2,label='house-'+(i+1)
    if(i===4){
      front.door({id:'coach',x:u+.42,width:3.47,height:3.065,sill:.058,paired:true,
        fanlight:'square',fanHeight:.42,kind:'boarded',paint})
      for(const v of [-1,1])for(const y of [.65,2.62])
        front.box(u+.42+v*1.24,y,.065,.95,.08,.088,iron)
      threshold(front,'works',at+.842,.882,paint)
      front.box(u+.42,3.734,.059,3.98,.306,.267,paint)
      for(const v of [-1,1])light(front,label+'-flank-'+v,u+.32+v*1.853,5.07,.694,1.695)
      front.opening({id:'workroom',x:u+.32,y:5.09,kind:'segmental',lights:3,bars:1,
        width:1.981,height:1.83,rise:.185,trim:material('paint','#6a5343')})
    }else{
      front.shop({id:label+'-shop',x:u,width:width-.102,tint:paint,style:'oak',
        entry:i===2?-1:1,return:'splay',lights:2})
      for(const k of [-1,1]){
        const x=u+k*.93
        light(front,label+'-room-'+k,x,5.137,.961,1.703)
        head(front,x,5.988,.961,'#7c4035')
      }
    }
    b.part(label,{kind:i===4?'workshop':'house',x:u,y:h/2,width,height:h})
    light(rear,label+'-back',-u,4.824,1.18,1.47)
    rear.door({id:label+'-yard',x:-u+.72,width:.937,height:1.989,paint:oak})
    const r=i===0?.94:i===4?2.62:rise
    const g=face(f,u,0)
    pitch(face(g,0,-d/2,pi/2),0,h,0,d,width,r,slate,wall,[])
    g.gable(0,h,-d+.095,.19,r,width,wall,pi/2)
    gableFace(g,{width,base:h,eaves:h,rise:r,wall})
    const upper=b.elevation(label+'-gable',g,{width,base:h,top:h+r})
    for(const k of [-1,1])g.beam(k*width/2,h+.028,.115,0,h+r+.038,.115,.145,'#674d40')
    if(i)upper.opening({id:'loft',kind:'casement',lights:i===4?2:1,rows:3,
      x:0,y:h+.77,width:i===4?1.19:.813,height:1.145})
    if(i===1||i===3)stack(g,-width/2+.16,h+rise-.38,-d*.71,3,fire)
    if(i)dividers.push(at)
    at+=width
  }
  for(const x of dividers){
    front.cyl(x,h/2,.099,.052,.052,h,iron,7)
    front.box(x,h-.215,.088,.202,.273,.207,iron)
  }
  rain(rear,h,dividers.map(x=>-x))
}

// Cambridge Terrace, looking east. Kelly 1911 p.230 numbers the Labour
// Home at 3. POX0203218 and POX0203226 (Sep 1971), POX0101716 (Apr 1967)
// give the stepped house, return quoins and the arch against the gabled
// range. Retain the gate opening, omit the later closure and upper grille.
function cambridgeTerrace(f,d){
  const base={period:1907,source:survey+'; Kelly 1911 p.230; POX0203218, POX0203226, POX0101716',
    inferred:'Division widths, depth of yard, early use of attached rooms and service entry'}
  const brick=material('brick','#9d5d42')
  const lot=(id,wall,eaves,rise)=>({...base,id:'blackfriars/'+id,depth:d,eaves,wall,
    roof:{kind:'pitched',rise,cover:slate}})
  const {front:rooms,rear:back}=mitredRange({...lot('cambridge-north',brick,6.41,1.94),
    from:f.survey(-f.w/2,0),to:f.survey(8.61-f.w/2,0),leftBoundary:[279.35,638.16]})
  const step=gradedSill(rooms,-3.24,1.29,.421)
  rooms.door({id:'entry',x:-3.24,width:.966,height:2.109,sill:step,paint:'#69372f',
    fanlight:'round',fanHeight:.533,z:-.095})
  for(let i=0;i<3;i++)rooms.box(-3.24,step-.083-i*.146,.108+i*.244,1.26,.161,.298,stone)
  for(let i=0;i<4;i++){
    const x=-3.24+2.149*i
    for(const y of i?[1.808,4.85]:[4.85]){
      light(rooms,'sash-'+i+'-'+y,x,y,.986,1.512)
      for(const k of [-1,1])rooms.beam(x+k*.594,y+.775,.056,x,y+1.017,.056,.132,dress)
    }
    light(back,'rear-'+i,-x,4.69,.994,1.361)
  }
  back.door({id:'rear-door',width:.925,height:1.98,paint:oak})
  rooms.course({y:3.192,z:.028,height:.134,depth:.092,material:dress})
  stack(rooms,1.89,7.91,-d*.517,4,fire)
  rain(rooms,6.41,[-2.16,2.142])
  const corner=part(f,8.61,5.49)
  const {front,right}=hippedRange(lot('cambridge-return-west',fire,5.97,1.42),corner)
  light(front,'parlour',-.721,1.678,1.248,1.548)
  light(front,'room',-.721,4.618,1.162,1.398)
  threshold(front,'door',1.488,.904,'#425343')
  for(const y of [1.747,4.67])light(right,'side-'+y,-2.19,y,1.08,1.391)
  for(let i=0;i<17;i++){
    const long=i%2===0
    corner.box(corner.w/2-(long?.344:.171)/2,.179+i*.333,.002,.344+(long?.075:-.097),.308,.125,dress)
    corner.box(corner.w/2,.179+i*.333,long?-.114:-.213,.136,.308,long?.228:.426,dress)
  }
  stack(corner,-.83,7.014,-4.1,3,fire)
  rain(front,5.97,[-2.517])
  const gate=part(f,14.1,3.04),red=new Color('#995a42')
  const cut=openingContour({width:2.511,sill:-.54,head:3.042,rise:.359})
  wallOpening(gate,{width:gate.w,depth:.41,base:-.54,top:3.56,
    layers:[{depth:0,cut},{depth:.41,cut}],front:red,back:red,lining:red})
  const voussoir=openingContour({width:2.742,sill:-.54,head:3.293,rise:.41})
  const draw=mouldings(gate,90),dark=new Color('#7a4433')
  for(let i=1;i<cut.length-2;i++){
    const [x,y]=cut[i],[u,v]=cut[i+1]
    draw(dark,[x,y,.009],[u-.008,v,.009],[voussoir[i+1][0]-.008,voussoir[i+1][1],.009],
      [...voussoir[i],.009])
  }
  gate.box(0,3.592,-.21,3.077,.118,.502,fire)
  for(const k of [-1,1]){
    gate.block(k*1.389,-.204,.262,.411)
    // Fold both leaves back to the reveals, with the straps on the yard face.
    gate.box(k*1.217,1.29,-1.104,.076,2.474,1.266,oak)
    gate.obstacle(k*1.217,-1.104,.076,1.266)
    for(const y of [.43,2.08])gate.box(k*1.164,y,-.934,.051,.082,.916,iron)
  }
  courtStrip(gate,0,0,-d-1.14,2.633)
  const home=part(f,17.14,5.466),h=5.617
  const model=building(home,{...lot('cambridge-hostel',brick,h,1.681),base:-.86,width:home.w})
  home.box(0,(h-.86)/2,-d/2,home.w,h+.86,d-.32,brick)
  home.block(0,-d/2,home.w,d)
  pitch(face(home,0,-d/2,pi/2),0,h,0,d,home.w,1.681,slate,brick)
  const door=model.elevation('front',home,{skin:true})
  const yard=model.elevation('rear',face(home,0,-d,pi),{skin:true})
  for(const k of [-1,1]){
    door.door({id:'door-'+k,x:k*2.033,z:-.09,width:.82,height:2.035,paint:'#784131',kind:'boarded'})
    head(door,k*2.033,2.207,.82,dress)
  }
  door.opening({id:'workroom',kind:'casement',x:0,y:1.756,width:2.31,height:1.363,lights:4,rows:2})
  head(door,0,2.439,2.31,'#783d2c')
  light(door,'front',.027,4.234,1.081,1.425)
  light(door,'stair',1.618,4.234,.652,1.382,1)
  light(yard,'light',-.656,4.29,1.142,1.313)
  yard.door({id:'entry',x:1.67,width:.929,height:2.012,paint:oak})
  const width=(f.w-22.606)/2
  for(const i of [0,1]){
    const p=part(f,22.606+width*i,width)
    const {front,rear}=streetRange(lot('cambridge-'+(2-i),i?brick:material('render',pale),
      i?5.68:6.034,i?1.815:2.006),p)
    threshold(front,'door',-.999,.9,'#49352f')
    light(front,'parlour',1.013,1.563,1.008,1.524)
    for(const k of [-1,1])light(front,'upper-'+k,k*1.01,4.313,.998,1.382)
    light(rear,'back',-.94,4.33,1.012,1.355)
    rear.door({id:'yard',x:1,width:.862,height:1.939,paint:oak})
    stack(p,1.798,i?7.163:7.586,-d/2,2,fire)
    rain(front,i?5.68:6.034,[width/2-.204])
  }
}

// Short lengths retain the crossfall of the court and leave the public
// paving alone. Anchor both ends of each length on the same survey line.
function courtStrip(f,x,start,end,width){
  const n=Math.ceil(Math.abs(end-start)/3.25)
  for(let i=0;i<n;i++){
    const z=start+(end-start)*i/n,t=start+(end-start)*(i+1)/n
    const a=groundLevel(f,x,z),b=groundLevel(f,x,t)
    f.box(x,(a+b)/2-.058,(z+t)/2,width,.166,Math.hypot(t-z,a-b),'#958877',0,0,Math.atan((a-b)/(t-z)))
  }
}
