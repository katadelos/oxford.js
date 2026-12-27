// Kingerlee's Binsey Lane estate, 1914. OHC City Engineer, deposited
// estate plan 30 (1903), and R Cowan's photograph of the 1905–06 rows
// in Helen Road, in Woolley & Smith, Kingerlee 150 pp 27–28. The main
// light is twice the width of a side light. Only it has a centre bar.
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {face,gradedSill,groundLevel,pi,run,sides,slate,iron} from '../../architecture/range.js'
import {flatArch,brickPanel} from '../../architecture/masonry/brickwork.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {facingDepth} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {Color} from 'three'

const chalk='#e1d5b9',cream='#e6dabc',lead='#807d74',black='#423f3c'
const clay=material('brick','#914c38'),course=new Color('#95644e')

// Grid in the deposited plan's directions. Station v runs down Helen
// Road, u across the plots to Henry Road. The origin is the road bend.
const a=Math.atan2(65,145),c=Math.cos(a),s=Math.sin(a)
export function estatePoint(u,v){
  return [-1046+u*c+v*s,255-u*s+v*c]
}

function sash(f,id,x,y,width,height,lights=1){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows:2,trim:cream,sill:false})
}
function chamber(f,id,x){
  sash(f,id+'-centre',x,4.54,.98,1.74,2)
  for(const k of sides){
    sash(f,id+(k<0?'-left':'-right'),x+k*.816,4.54,.424,1.74)
    f.box(x+k*.547,4.54,.008,.114,1.74,.08,chalk)
    f.box(x+k*1.069,4.54,.008,.082,1.74,.08,chalk)
  }
  f.box(x,3.615,.045,2.286,.11,.24,chalk)
  f.box(x,5.457,.018,2.27,.094,.125,chalk)
}

function parlour(f,id,x){
  const width=2.594,projection=.89,frontWidth=1.306
  f.aperture({x,width:width-.13,base:.58,top:2.57,part:id})
  f.bay({id,x,width,frontWidth,projection,lights:1,columns:2,returnColumns:1,
    base:-.46,y:1.642,height:1.698,top:2.731,plinth:'#aa826b',surround:chalk,trim:cream,
    roof:{y:2.81,out:.095,ridge:[[-.362,3.37,0],[.362,3.37,0]],colour:slate,
      lining:iron,hip:{width:.039,material:lead}}})
  // Two rectangles approximate the splays for shoulders only.
  f.obstacle(x,.2,width-.206,.4)
  f.obstacle(x,.635,frontWidth+.262,.51)
}

// The bonding turns at each splayed corner. Instance one apron across
// the whole row, keeping the far face quiet when joints are too small.
function aprons(f,windows,tint){
  repeatRelief(f,windows,local=>{
    const rake=Math.atan2(.89,.644)
    const lay=(g,width)=>brickPanel(g,{width,rows:9,pattern:['RR','rRr'],palette:{r:tint},
      positions:[{x:0,y:-.002}],surface:true})
    lay(face(local,0,.89),1.306)
    for(const k of sides)lay(face(local,k*.975,.445,k*rake),Math.hypot(.89,.644))
  })
}

// One deep recess per entrance. The outer cheeks and soffit belong to
// the brick shell. The leaf, fan and threshold sit on the inner plane.
function porch(front,id,x,sill,paint){
  const width=1.242,top=2.51,recess=.68
  front.aperture({x,width,base:sill-.096,top,part:id})
  const entry=front.elevation(id,face(front,x,-recess),{width,base:sill-.096,top,skin:true})
  entry.door({id:'door',width:.922,height:top-sill-.388,sill,kind:'glazed',paint,trim:paint,fanlight:'square',fanHeight:.294})
  front.box(x,sill-.111,-.29,width,.118,.762,'#885043')
  for(const k of sides){
    front.box(x+k*.54,top-.044,-.139,.191,.11,.407,chalk)
    front.box(x+k*.582,top-.139,-.137,.104,.104,.38,chalk)
  }
}

// The black roll finishes over the brickwork on the front and turns
// along the division between the two entrances. Leave the gate open.
function forecourt(f,p,garden,wall,apron){
  const {x,door,hand,width}=p
  const level=(u,z)=>groundLevel(f,u,z)
  const sill=gradedSill(f,door,1.18,.157)
  const h=level(x,garden)
  const w=width-1.51,m=x-hand*.755
  f.box(m,h+.161,garden,w,1.05,.208,wall)
  f.box(m,h+.707,garden,w+.013,.088,.241,black)
  f.box(m,h+.767,garden,w,.078,.154,black)
  f.obstacle(m,garden,w,.208)
  const side=x-width/2
  const division=u=>{
    const height=level(u,garden/2)
    f.box(u,height+.124,garden/2,.127,.96,garden,wall)
    f.box(u,height+.637,garden/2,.154,.068,garden,black)
    f.obstacle(u,garden/2,.127,garden)
  }
  division(side)
  if(p.last&&!p.joined)division(x+width/2)
  const pier=door-hand*.622
  f.box(pier,h+.257,garden,.232,1.146,.255,wall)
  f.box(pier,h+.874,garden,.278,.101,.296,black)
  f.obstacle(pier,garden,.232,.255)
  // Gate irons inferred from the adjoining Botley Road frontages
  // (OHC POX0146376, 1910–20). One plain leaf against the division.
  const hinge=door+hand*.606
  f.box(hinge,h+.426,garden,.056,.962,.056,iron)
  for(const y of [.185,.744])f.box(hinge,h+y,garden-.492,.046,.043,.984,iron)
  for(let i=1;i<=7;i++)f.box(hinge,h+.473,garden-i*.138,.024,.718,.024,iron)
  f.obstacle(hinge,garden-.49,.046,.98)
  // Brick-edged path in three short flags to take up the pavement fall.
  const length=garden/3
  for(let i=0;i<3;i++){
    const z=(i+.5)*length,y=level(door,z)
    f.box(door,y-.027,z,.968,.151,length-.012,'#ae8569')
    for(const k of sides)f.box(door+k*.52,y-.042,z,.072,.179,length,clay)
  }
  if(apron)f.box(door,level(door,garden+apron/2)-.066,garden+apron/2,.986,.214,apron,'#9f8066')
  return sill
}

function chimney(f,x,ridge,depth,end){
  const width=end?.42:.668,z=-depth/2
  f.box(x,ridge+.19,z,width,1.989,1.329,clay)
  for(const y of [.814,1.089])f.box(x,ridge+y,z,width+.134,.122,1.464,clay)
  f.box(x,ridge+1.201,z,width+.062,.105,1.394,'#857564')
  for(const dx of end?[0]:[-.149,.149]){
    for(let i=0;i<4;i++){
      const v=z+(i-1.5)*.305
      f.cyl(x+dx,ridge+1.491,v,.103,.121,.489,'#af5f3a',8)
      f.cyl(x+dx,ridge+1.715,v,.12,.12,.051,'#914830',8)
    }
  }
  f.flue(x+(end?0:.149),ridge+1.741,z+.1525)
}

function drain(f,x,y,z=.147){
  const bottom=groundLevel(f,x,.29)+.073
  f.cyl(x,(bottom+y)/2,.101,.047,.047,y-bottom,iron,8)
  f.beam(x,y,.101,x,y+.157,z,.095,iron)
  f.beam(x,bottom,.101,x,bottom-.045,.238,.094,iron)
  for(const v of [.46,2.24,4.09])if(v<y){
    f.cyl(x,v,.101,.059,.059,.058,iron,8)
    f.box(x,v,.048,.184,.035,.093,iron)
  }
}

// Henry Road east, Google Street View, July 2023 (-1012.42,188.81
// and -1020.56,170.22). The low roof runs across both doors, leaving
// a timber arch in front of the fanlight and brickwork behind it.
function verandah(front,wall){
  const w=front.w
  front.box(0,2.977,.513,w+.08,.112,1.247,slate,0,0,Math.atan(.548))
  front.box(0,2.679,1.079,w+.092,.108,.123,iron)
  front.box(0,3.337,.038,w,.184,.104,lead)
  for(const k of sides)front.beam(k*w/2,3.255,0,k*w/2,2.665,1.1,.107,wall.tint)
}

function henryBay(f,p,sill,wall,grouped){
  const {key,x,door,window,hand,width}=p
  const paint='#393330',y=2.565
  f.door({id:key+'-entry',x:door,width:.922,height:y-sill-.355,sill,
    kind:'glazed',fanlight:'square',fanHeight:.321,trim:paint,paint})
  f.box(door,sill-.132,.23,1.137,.113,.583,'#8d5944')
  const w=2.218,d=.932,top=2.728
  const bay=face(f,window,d)
  bay.box(0,1.028,-(d+facingDepth)/2,w,3.4,d-facingDepth,wall)
  bay.obstacle(0,-d/2,w,d)
  const outer=f.elevation(key+'-bay',bay,{width:w,wall,base:-.672,top,skin:true})
  for(const k of sides)sash(outer,k<0?'left':'right',k*.486,1.58,.874,1.561,2)
  outer.box(0,2.466,.015,2.19,.211,.13,chalk)
  outer.box(0,.742,.037,2.06,.115,.236,chalk)
  outer.box(0,1.58,.014,.104,1.561,.111,chalk)
  // The post and beam bridge from the party line to the projecting bay.
  const pier=x+hand*(width/2-.082),jamb=window+hand*w/2
  const middle=(pier+jamb)/2,span=Math.abs(pier-jamb)
  f.box(pier,1.251,.915,.098,2.74,.114,iron)
  f.box(pier,2.352,.915,.169,.076,.182,iron)
  f.box(middle,2.605,.922,span,.14,.113,iron)
  for(const k of sides){
    const edge=middle+k*span/2
    f.beam(edge,2.307,.922,edge-k*.276,2.496,.922,.087,iron)
    f.beam(edge-k*.276,2.496,.922,middle,2.568,.922,.087,iron)
  }
  const lights=grouped?[door,x-hand*.526,x-hand*1.46]:[x-.906,x+.906]
  for(const [i,axis] of lights.entries()){
    sash(f,key+'-upper-'+i,axis,4.387,.79,1.562)
    if(!grouped||!i)f.box(axis,3.537,.054,1.021,.137,.196,chalk)
  }
  if(grouped)f.box(x-hand*.993,3.537,.054,2.012,.137,.196,chalk)
  return lights.map(x=>({x,y:5.168}))
}

// The back projections meet in pairs at a high party wall. The slope
// drains to each house's own yard. The OS fixes the alternating teeth,
// not the positions of the sink window or the door below the stairs.
function kitchen(rear,p,wall){
  const {x,hand,width,key,length}=p,w=width*.548,h=4.734,fall=.847
  const axis=-x-hand*(width-w)/2
  const g=face(rear,axis,length)
  g.box(-hand*facingDepth/2,(h-.9)/2,-(length+facingDepth)/2,
    w-facingDepth,h+.9,length-facingDepth,wall)
  g.block(0,-length/2,w,length)
  const high=-hand*w/2,quad=mouldings(g,800)
  quad(course,[high,h,0],[-high,h,0],[high,h+fall,0])
  quad(course,[high,h,0],[high,h+fall,0],[high,h+fall,-length],[high,h,-length])
  g.box(0,h+fall/2,-length/2,Math.hypot(w,fall)+.121,.105,length+.144,slate,0,-hand*Math.atan2(fall,w))
  g.box(high*.98,h+fall,-length/2,.112,.117,length+.154,slate)
  const end=rear.elevation(key+'-kitchen',g,{width:w,base:-.9,top:h,wall,skin:true})
  for(const [name,y] of [['sink',1.54],['upper',3.71]]){
    sash(end,name,0,y,.937,1.26,2)
    end.box(0,y-.686,.026,1.093,.114,.186,'#c7af8a')
  }
  const side=rear.elevation(key+'-yard',face(g,-high,-length/2,hand*pi/2),
    {width:length,base:-.9,top:h,wall,skin:true})
  const door=hand*(length/2-.772)
  side.door({id:'door',x:door,width:.806,height:1.943,sill:gradedSill(side,door,.904,.127),
    kind:'boarded',paint:'#534537',trim:'#5c503e'})
  if(length>2.76)side.opening({id:'wash',x:-door,y:1.524,width:.802,height:.968,kind:'casement',lights:2,rows:2})
  side.box(0,h-.058,.061,length+.138,.107,.149,iron)
  drain(side,-hand*(length/2-.132),h-.228,.073)
  const pathX=axis+hand*(w/2+.555)
  rear.box(pathX,groundLevel(rear,pathX,length/2)-.086,length/2,1.02,.238,length+.79,'#96816b')
}

function fence(f,x,z,X,Z,gate){
  const span=Math.hypot(X-x,Z-z)
  if(span<.06)return
  const g=face(f,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  const h=groundLevel(g,0,0),width=span-(gate?1.17:0)
  if(width<=0)return
  const offset=(span-width)/2
  g.box(offset,h+.321,0,width,1.716,.092,'#785c46')
  g.box(offset,h+1.203,0,width+.012,.068,.137,'#5e503f')
  g.obstacle(offset,0,width,.092)
  for(const k of sides)g.box(offset+k*(width/2-.054),h+.475,0,.107,1.597,.124,'#654f3e')
  if(gate){
    const hinge=-span/2+1.108,inward=X>x?-.524:.524
    g.box(hinge,h+.594,inward,.054,1.043,1.036,'#70543d')
    for(const y of [.241,.86])g.box(hinge+.032,h+y,inward,.046,.097,.98,'#624833')
    g.obstacle(hinge,inward,.062,1.036)
  }
}

export function estateFence(u,v,U,V){
  const g=run(...estatePoint(u,v),...estatePoint(U,V))
  fence(g,-g.w/2,0,g.w/2,0)
}

function court(rear,p,wall,d0,d1,close,gate){
  const {key,x,hand,width,length,index}=p
  const axis=-x+hand*(width/2-1.064)
  for(const [name,y] of [['dining',1.58],['bedroom',4.23]]){
    sash(rear,key+'-'+name,axis,y,1.016,1.432,2)
    rear.box(axis,y-.766,.037,1.166,.106,.178,'#c5ac8a')
  }
  if(length)kitchen(rear,p,wall)
  else rear.door({id:key+'-yard',x:-p.door,width:.826,height:1.984,
    sill:gradedSill(rear,-p.door,.9,.136),kind:'boarded',paint:'#594939'})
  // Start the fence where the pair of washhouses actually ends.
  const l=-x+width/2,r=l-width
  if(index||!p.openStart)fence(rear,l,hand<0?length:0,l,d0)
  if(p.last&&!p.openEnd)fence(rear,r,hand>0?length:0,r,d1)
  if(close)fence(rear,hand<0?r:l,hand<0?d1:d0,hand<0?l:r,hand<0?d0:d1,gate)
}

const source='OS 25-inch Osney inset plots 39–40. Woolley & Smith, Kingerlee 150 pp 27–28. Google Street View July 2023, May 2026.'
const inferred='Joinery colours, yard fittings and washhouse elevations. Ridge constrained by EA DSM minus DTM, 7.5–8.5 m.'
export function binseyRow({id,u,v,end,count,garden,back,depth=7.65,tint='#9f513b',first=1,veranda=false,
  openStart=false,openEnd=false,close=true,gates=false,wing=4.35,grouped=false,joined=false,apron=0}){
  const f=run(...estatePoint(u,v),...estatePoint(u,end)),width=f.w/count
  const eaves=5.72,rise=2.24,wall=material('brick',tint)
  const {front,rear}=streetRange({id,source,inferred,period:1914,storeys:2,depth,eaves,wall,
    frontDepth:veranda?facingDepth:.84,roof:{type:'pitched',rise,cover:slate}},f)
  const yards=Array.from({length:count+1},(_,i)=>{
    const station=v+(end-v)*i/count
    const limit=typeof back==='number'?back:back(station)
    return (limit-u)*Math.sign(end-v)-depth
  })
  const windows=[],heads=[]
  const ironwork=retain(f,'garden gates'),stacks=retain(f,'stack heads')
  for(const g of [front,rear])g.box(0,eaves-.053,.152,front.w,.116,.138,iron)
  if(veranda)verandah(front,wall)
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*width,hand=i%2?-first:first
    const door=x+hand*(width/2-.792),window=x-hand*(width/2-(veranda?1.37:1.555))
    const key='house-'+(i+1),last=i===count-1
    const room=Math.min(wing,yards[i]-.435,yards[i+1]-.435)
    const p={key,index:i,x,width,hand,door,window,last,joined,openStart,openEnd,length:room>2.36?room:0}
    front.part(key,{kind:'house',x,y:eaves/2,width,height:eaves,window,door})
    const sill=forecourt(ironwork,p,garden,wall,apron)
    if(veranda)heads.push(...henryBay(front,p,sill,wall,grouped||!i))
    else{
      porch(front,key+'-porch',door,sill,'#293f39')
      parlour(front,key+'-bay',window)
      chamber(front,key+'-upper',window)
      windows.push({x:window})
    }
    if(hand===1||!i){
      const axis=x-width/2+(i?0:.27)
      chimney(stacks,axis,eaves+rise,depth,!i)
      if(!veranda)drain(f,axis,eaves-.24)
      else{
        f.cyl(axis,4.42,.112,.046,.046,2.45,iron,8)
        drain(face(f,axis,.916),0,2.493,.152)
      }
    }
    if(last&&!joined)chimney(stacks,x+width/2-.27,eaves+rise,depth,true)
    court(rear,p,wall,yards[i],yards[i+1],close,gates)
  }
  if(veranda)flatArch(front,{width:.79,positions:heads,field:tint,brick:'#894333',rows:3,camber:.088,bearing:.015,splay:.044})
  else{
    front.course({y:2.627,height:.234,z:.006,depth:.065,material:chalk})
    aprons(front,windows,tint)
  }
}

// One deep end plot on the OS. Two bays and no entrance between
// them on the surviving frontage. The side door position is inferred.
export function helenHead(id){
  const f=run(...estatePoint(6.2,-135.36),...estatePoint(6.2,-126.88))
  const wall=material('brick','#9f513b')
  const {front,ends,rear}=streetRange({id,source,period:1914,storeys:2,depth:8.36,eaves:5.83,wall,
    inferred:'Park-side entrance, end lights and paint.',roof:{type:'pitched',rise:2.47,cover:slate},gableEnds:[-1]},f)
  for(const [i,x] of [-1.936,1.936].entries()){
    parlour(front,'bay-'+i,x)
    chamber(front,'chamber-'+i,x)
    for(const y of [1.54,4.22])sash(rear,'light-'+i+'-'+y,x,y,1.146,1.512,2)
  }
  aprons(front,[{x:-1.936},{x:1.936}],wall.tint)
  front.course({y:2.627,height:.234,z:.006,depth:.065,material:chalk})
  front.box(0,5.774,.152,f.w,.116,.138,iron)
  chimney(retain(f,'stack heads'),0,8.3,8.36,false)
  drain(f,0,5.59)
  const g=ends[-1],sill=gradedSill(g,1.06,1.14,.161)
  g.door({id:'entry',x:1.06,width:.966,height:2.053,sill,kind:'glazed',paint:'#293f39',fanlight:'square',fanHeight:.329})
  sash(g,'stair',1.06,4.23,.956,1.43)
  g.box(1.06,sill-.146,.608,1.121,.131,1.31,'#a57a60')
  const y=groundLevel(f,0,1.047)
  f.box(0,y+.077,1.047,f.w,.983,.208,wall)
  f.box(0,y+.612,1.047,f.w,.102,.25,black)
  f.obstacle(0,1.047,f.w,.208)
}
