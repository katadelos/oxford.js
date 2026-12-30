import {ivy} from '../landscape/shoots.js'
import {layFlag} from '../survey/streetProfile.js'
import {angle,world} from '../survey/southRoads.js'
import {facade} from '../core/facade.js'
import {retain} from '../core/placement.js'
import {face,pi,sides,groundLevel,gradedSill} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {gableFace} from '../architecture/gable.js'
import {throughRange} from '../architecture/passage.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {cap,loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {cuspedHead,roundel} from '../architecture/gothic/tracery.js'
import {battlement} from '../architecture/gothic/orders.js'
import {projection,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {roofField,roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {pipeSocket,pipeShoe} from '../architecture/roofs/eavesIron.js'
import {wall,old,chapel,spec,stone,ash,pale,buff} from './pembrokeFabric.js'
import {brewerWall} from './pembrokeGrounds.js'

const dress=reliefColour(ash,'ashlar'),edge=reliefColour(pale,'ashlar'),bed=reliefColour(buff,'ashlar')
const oak=reliefColour('#563624','wood'),paint=material('paint','#c9bda0')
const iron=material('iron','#3f3b32'),brass=material('brass','#ac8546')
const lead=reliefColour('#696767','lead'),slate=material('slate','#867c6b')
const rebate=reliefColour('#86775e','ashlar')
const rubble=material('rubble','#ae997b')
const panel=(x,b,t,w)=>[[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]
const sill=profile(-.115,-.105).projection(.198).drip(.023,.009).projection(.021)
  .line(.005,.005).fillet(.064).weather(.167,.036).points
export const string=profile(-.012,-.081).projection(.072).cavetto(.041,.042).projection(.006)
  .drip(.017,.006).projection(.018).fillet(.058).weather(.154,.043).points
const label=[[0,-.006],[0,.045],[.014,.051],[.034,.064],[.049,.097],[.049,.101],
  [.045,.101],[.045,.106],[.057,.119],[.093,.119],[.106,.062],[.106,-.006]]

function order(f,points,shape=label,colour=dress){
  const draw=mouldings(f,640)
  section(points,shape,(...q)=>draw(colour,...q),q=>cap(draw,colour,q))
}
function hood(f,x,w,head,drop=.32){
  const r=w/2+.096
  order(f,[[x-r-.096,head-drop],[x-r,head-drop],[x-r,head],[x+r,head],
    [x+r,head-drop],[x+r+.096,head-drop]])
}

// PMB/N/1/1 (2) and (3). A check rail in each lower light, small
// rectangular leads at the attic. The label drops between windows but never
// breaks. The room lights on Pembroke Square have a separate cusped
// stone head over each sash (also visible in the June 2022 panorama).
export function chamber(f,id,x,base,height,lights,{kind='sash',width=lights*.727+.07,
    rows=2,columns=1,project=true}={}){
  const top=base+height,arched=kind==='lancet'||kind==='foil'
  const gauge=lights>1?.113:.081,clear=(width-.136-(lights-1)*gauge)/lights
  const rise=arched?Math.min(.43,clear*.599):0
  f.opening({id,kind:arched?'tracery':'square',x,y:base+height/2,width,height,lights,rows,bars:0,rise},o=>{
    const g=face(f,x,0),draw=stoneTrace(mouldings(g,950))
    const outer=panel(0,base,top,width),holes=[]
    for(let i=0;i<lights;i++){
      const u=(i-(lights-1)/2)*(clear+gauge),b=base+.039,t=top-.065
      const r=clear/2,path=arched?[[u-r,b],...(kind==='foil'?
        cuspedHead(u,t-rise,r,rise,5):archPath(u,t-rise,r,rise,true,10)),[u+r,b]]:
        panel(u,b,t,clear)
      holes.push(path)
      let lip=path,z=.027
      for(const [offset,seat,c] of [[.021,.005,edge],[.021,-.016,dress],[.028,-.02,bed],
          [.032,-.024,edge],[.032,-.031,edge],[.045,-.053,dress],[.045,-.085,rebate]]){
        const cut=insetContour(path,offset)
        draw.bevel(c,lip,z,cut,seat)
        lip=cut
        z=seat
      }
      if(kind==='sash'||kind==='foil'){
        // Each box sits behind its own rebate, with the upper leaf
        // and its rectangular glass continuing behind the cusps.
        g.box(u,(b+t)/2,-.065,clear-.054,t-b-.05,.06,
          {window:{kind:'sash',trim:paint,glass:o.glass,sill:false,depth:-.12,lights:columns,rows}})
      }else{
        const ticks=n=>Array.from({length:n-1},(_,j)=>(j+1)/n)
        glazedLight(g,lip,z,{glass:'#455057',grid:{columns:ticks(columns),
          rows:ticks(rows),gauge:kind==='lead'?.009:.023}},950)
      }
    }
    draw.plane(dress,.027,outer,holes)
    draw.bevel(bed,outer,.027,outer,-.143)
    if(project)course(g,edge,[[-width/2-.064,base,0],[width/2+.064,base,0]],sill)
  })
  return {x,width,top}
}

function steppedLabels(f,openings,y){
  const line=[[-f.w/2,y]]
  for(const {x,width,top} of openings){
    const r=width/2+.092
    line.push([x-r,y],[x-r,top+.058],[x+r,top+.058],[x+r,y])
  }
  line.push([f.w/2,y])
  order(f,line)
}

// Join the tight springing arc to the much flatter crown at its
// common tangent. The pointed stair heads use a separate radius.
function fourCentred(r,spring,h){
  const a=.341,c=h*.61,x=c-r-c*Math.sin(a),y=c*Math.cos(a)
  const b=2*Math.atan2(h-y,-x)-a,R=-x/(Math.sin(a)-Math.sin(b))
  const half=[]
  for(let j=0;j<=6;j++){
    const t=pi/2+(a-pi/2)*j/6
    half.push([c-r-c*Math.sin(t),spring+c*Math.cos(t)])
  }
  for(let j=1;j<=5;j++){
    const t=a+(b-a)*j/5
    half.push([x+R*(Math.sin(a)-Math.sin(t)),spring+y+R*(Math.cos(t)-Math.cos(a))])
  }
  return [...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
}

// The stair mouths have shallow heads under square labels.
// Depth of the oak lining, flatted nails and ironwork are inferred.
const jamb=[[0,-.207],[0,-.091],[.017,-.071],[.028,-.071],[.054,-.046],[.054,-.021],
  [.084,.01],[.102,.01],[.102,.006],[.108,.006],[.108,.023],[.137,.048],[.166,.048],[.177,.004]]
function stair(f,id,x,{pointed=false,lodging=false}={}){
  const g=face(f,x,0),w=lodging?1.34:1.08,r=w/2
  const base=gradedSill(g,0,w,lodging?.48:.106),spring=base+2.066
  const rise=pointed?.53:.235,top=spring+rise+.211
  const arch=pointed?archPath(0,spring,r,rise,true):fourCentred(r,spring,rise)
  const head=[[-r,base],...arch,[r,base]]
  f.aperture({x,width:w+.32,top,base})
  f.part(id,{kind:'entrance',x,y:(top+base)/2,width:w+.32,height:top-base,z:-.2,depth:-.2})
  const trace=stoneTrace(mouldings(g,950))
  trace.plane(dress,0,[...panel(0,base,top,w+.32),...head.slice().reverse()])
  order(g,head,jamb,edge)
  const leaf=retain(g,'stair-'+id)
  trace.plane(oak,-.207,head)
  for(let j=1;j<8;j++){
    const u=(j/8-.5)*w,right=arch.findIndex(([a])=>a>=u)
    const [a,b]=arch[right-1],[c,d]=arch[right],t=b+(u-a)*(d-b)/(c-a)
    order(g,[[u,base],[u,t]],[[0,-.207],[.004,-.198],[.008,-.198],[.012,-.207]],oak)
  }
  for(const y of [.37,1.73]){
    leaf.box(-.15,base+y,-.193,w-.302,.056,.019,iron)
    leaf.cyl(-r+.017,base+y,-.174,.018,.018,.123,iron,12)
    for(let i=0;i<4;i++)leaf.ball(-r+.082+i*.186,base+y,-.183,.012,.012,.008,iron)
  }
  const u=r-.18,m=base+1.095
  leaf.cyl(u,m,-.193,.067,.067,.029,iron,20,0,pi/2)
  leaf.cyl(u,m,-.148,.017,.019,.081,brass,12,0,pi/2)
  leaf.ball(u,m,-.106,.041,.041,.028,brass)
  for(let i=0,n=lodging?3:1;i<n;i++){
    const t=base-i*.16,depth=.222+i*.27
    course(g,dress,[[-r-.117,t,0],[r+.117,t,0]],
      [[-.228,-.181],[depth-.018,-.181],[depth-.018,-.036],[depth,-.029],[depth,-.009],[depth-.007,0],[-.228,0]])
  }
  if(lodging)g.obstacle(0,.319,w+.21,.652)
  return {x,width:w+.32,top}
}

function pipe(f,x,y){
  const g=retain(f,'hopper'),z=.189,foot=groundLevel(f,x,z)+.178,a=y-.373
  const ring=(h,w,d)=>[[x-w,h,z-d],[x-w,h,z+d],[x+w,h,z+d],[x+w,h,z-d]]
  loft(g,lead,[[0,.053,.05],[.068,.073,.063],[.209,.177,.132],[.291,.177,.132],
    [.302,.194,.148],[.324,.194,.148],[.324,.188,.142],[.277,.177,.132]]
    .map(([h,w,d])=>ring(a+h,w,d)),{smooth:false})
  g.box(x,y-.074,.072,.18,.05,.238,iron)
  g.cyl(x,(foot+a)/2,z,.042,.042,a-foot,iron,16)
  const n=Math.ceil((a-foot)/1.93)
  for(let j=0;j<=n;j++)pipeSocket(g,x,foot+(a-foot)*j/n,z,.043,iron)
  pipeShoe(g,x,foot,z,.043,iron)
}

// From the last gable back to the gate in PMB/N/1/1 (2). The broad
// dormers have lights on the canted returns, and their own miniature
// battlements. The main parapet continues in front of the smaller heads.
function oldDormer(f,id,x,h,pitch,broad,roof,side){
  const w=broad?2.77:1.765,a=w/2,depth=broad?.34:.413
  const t=h+(broad?2.059:1.573),rise=broad?.112:.913
  const g=face(f,x,-depth)
  if(broad){
    const bay=projection(g,cantedPlan({width:w,frontWidth:2.04,projection:.419}))
    const {leaves}=bay.storey(f,{id,base:h,top:t,wall})
    for(const [i,b] of leaves.entries()){
      chamber(b,'light',0,h+.558,1.282,i===1?3:1,{width:b.w-.116,
        kind:'lead',rows:6,columns:i===1?3:2,project:false})
      battlement(b,{from:[-b.w/2,t],to:[b.w/2,t],count:i===1?5:1,low:.148,high:.352,
        depth:.188,fraction:.64,stone,trim:ash})
    }
    bay.band(t-.075,dress,string)
    bay.deck(t,lead)
    bay.support({colour:ash,strips:[[[h-.154,.92,.18],[h-.068,.96,.78],[h,1]]]})
  }else{
    gableFace(g,{width:w,base:h,eaves:t,rise,wall,thickness:.286})
    const b=f.elevation(id,g,{width:w,base:h,top:t+rise,wall})
    chamber(b,'light',0,h+.425,.998,2,{width:1.36,kind:'lead',rows:5,columns:3})
    const cusp=cuspedHead(0,t+.088,.541,.55)
    order(g,cusp,[[0,0],[.011,.018],[.025,.018],[.033,0]],dress)
    order(g,[[-a,t],[0,t+rise],[a,t]],[[0,-.201],[0,.072],[.073,.072],[.096,.043],[.096,-.201]])
  }
  // The flashing runs up both cheeks to the slate valley. Stop the
  // cheek at its actual intersection so it never cuts through the roof.
  const foot=h+.09+pitch*depth,run=(t-foot)/pitch,end=run+rise/pitch
  const faces=[]
  for(const k of sides){
    const u=k*a
    loft(g,bed,[u,u-k*.118].map(v=>[[v,foot,0],[v,t,0],[v,t,-run]]),
      {caps:true,smooth:false})
    faces.push([[u,t,0],[u,t,-run],[0,t+rise,-end],[0,t+rise,0]])
  }
  roofPlanes(g,{faces,colour:broad?lead:slate,thickness:.048})
  const plan=[[-a,depth],[a,depth],[a,depth+run],[0,depth+end],[-a,depth+run]]
  roof.openings.push({plan:plan.map(([u,v])=>[side*(x+u),side*(roof.d/2-v)]),upstand:.048,apron:.082})
}

// Macleane (1897) p.435 dates the replacement of the twisted stacks
// to 1879. Keep the outline and mouth concentric. The last return inside the
// octagon makes the crown read as a flue even from a neighbouring roof.
function stack(p,[x,n,rise=2.74,z=0],roof){
  const w=n*.506+.113,d=.767,y=roof.h+roof.r,t=y+rise
  const perimeter=h=>roofFootprint({x,z,width:w+2*h,depth:d+2*h})
  loft(p,dress,[[-.81,0],[.214,0],[.282,.056],[.384,.056],[.434,.017]]
    .map(([b,q])=>perimeter(q).map(([u,v])=>[u,y+b,v])),{caps:true,smooth:false,range:1600})
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.506
    revolve(p,dress,[[y+.432,.252],[y+.65,.252],[y+.701,.211],[y+.759,.211],
      [y+.767,.22],[y+.804,.22],[y+.831,.209],[t-.288,.209],[t-.252,.232],[t-.167,.232],
      [t-.151,.247],[t-.034,.247],[t,.213],[t,.151],[t-.312,.151]],
      {x:u,z,steps:8,start:pi/8,faceted:true,range:1600})
    p.cyl(u,t-.329,z,.153,.153,.036,'#322922',8,0,0,pi/8)
  }
  roof.openings.push({plan:perimeter(0),apron:.119,upstand:.135})
}

function oldSide(f,h,roof,side,{bays,doors=[],leaded=[],dormers=[],pipes=[],creeper=false}){
  const lower=[],upper=[],sprays=[]
  const brewer=roof?.name==='old-south'&&side===1
  const service=brewer||roof?.name==='old-east'&&side===-1
  // Edgar Appendix 4 pp.41–43. The 1870s plain double-hung sashes
  // replaced most of the two-light leaded casements facing Old Quad.
  // Keep the two survivals WF45 and WF62 south (stations inferred).
  for(const [i,[x,lights,width=lights*.664+.086]] of bays.entries()){
    const door=doors.includes(i)
    lower.push(door?stair(f,'stair-'+i,x):brewer?
      chamber(f,'lower-'+i,x,2.18,1.168,lights,i===1||i===8?{width,rows:4}:{kind:'lead',width,rows:5,columns:3}):
      chamber(f,'lower-'+i,x,1.17,1.67,lights,{width}))
    const leadedLight=service?i!==3:leaded.includes(i)
    upper.push(chamber(f,'upper-'+i,x,4.57,2.045,lights,
      leadedLight?{kind:'lead',width,rows:9,columns:4}:{width}))
    if(creeper&&i){
      const a=upper[i-1],l=a.x+a.width/2,r=x-width/2
      if(r-l>.71)sprays.push([(l+r)/2,4.09,.055,(r-l)/2-.244,4.036])
    }
  }
  if(service){
    for(const {x,width,top} of [...lower,...upper])hood(f,x,width,top+.063,.264)
  }else{
    steppedLabels(f,lower,2.658)
    steppedLabels(f,upper,6.347)
  }
  if(brewer){
    brewerWall(f,lower)
  }else{
    f.moulding({y:.49,profile:string,colour:dress})
    f.moulding({y:h-.19,profile:string,colour:dress})
  }
  for(const u of pipes)pipe(f,u,h-(brewer?.026:.19))
  if(creeper){
    sprays.push([0,3.651,.091,f.w/2-.318,.515],[0,7.237,.091,f.w/2-.363,.539])
    ivy(f,sprays)
  }
  const parapet=face(f,0,.014)
  let a=-f.w/2
  for(const [i,[x,broad]] of dormers.entries()){
    oldDormer(f,'dormer-'+i,x,h,2*roof.r/roof.d,broad,roof,side)
    if(broad){
      crenels(parapet,a,x-1.091,h)
      a=x+1.091
    }
  }
  if(!brewer)crenels(parapet,a,f.w/2,h)
}
function crenels(f,a,b,y){
  if(b-a<.25)return
  battlement(f,{from:[a,y],to:[b,y],count:Math.max(1,Math.round((b-a)/1.215)),
    low:.255,high:.786,depth:.29,fraction:.53,stone,trim:ash})
}

// The second upper window from the east stands out from the run in
// PMB/N/1/1 (4). Edgar §2.5 describes two oriels on this frontage.
// The side lights and little parapet can be seen, the bed is in shade.
function squareOriel(f,x){
  const g=face(f,x,0),w=2.062,base=4.062,top=7.158
  const bay=projection(g,cantedPlan({width:w,frontWidth:1.314,projection:.869}))
  const {leaves}=bay.storey(f,{id:'upper-oriel',base,top,wall})
  f.aperture({x,width:w-.461,base:4.334,top:6.944})
  f.abut(leaves[1],{width:w,base:3.694,top:7.807})
  bay.support({colour:ash,strips:[[[3.58,.473,.184],[3.657,.529,.326],[3.744,.677,.478]],
    [[3.808,.796,.617],[3.837,.796,.617]],[[3.927,.939,.855],[3.993,1,1],[base,1,1]]]})
  bay.band(3.987,ash,string)
  bay.band(4.271,pale,sill)
  bay.band(7.087,pale,string)
  bay.deck(top,lead)
  for(const [i,b] of leaves.entries()){
    const n=i===1?2:1
    chamber(b,'light',0,4.324,2.522,n,{width:b.w-.149,kind:'foil',rows:5,project:false})
    battlement(b,{from:[-b.w/2,top],to:[b.w/2,top],count:n+1,low:.226,high:.524,
      fraction:.598,depth:.16,stone,trim:ash})
  }
}

// Height on the Square is a full storey above the Old Quad wall plate.
// The street (rear) stations are measured east to west. The western
// stretch disappears behind the Master's Lodgings. PMB/N/1/1 (4).
function squareStreet(f,h,east){
  const up=f.elevation('attic',face(f,0,0),{base:h,top:10.4,skin:true})
  const row=f.w<2?[[0,1]]:east?[[-9.34,2],[-6.64,2],[-4.39,1],[-1.992,2],
    [1.107,2],[3.561,1],[5.476,2],[7.564,1],[9.685,2]]:[[-3.54,2],[-1.29,1]]
  for(const [i,[x,n]] of row.entries()){
    for(const [b,id,base,height] of [[f,'lower-',1.138,2.198],[f,'upper-',4.52,2.21],[up,'second-',8.173,1.646]]){
      if(east&&i===1&&id==='upper-'){
        squareOriel(f,x)
        continue
      }
      const w=n*.741+.145
      chamber(b,id+i,x,base,height,n,{kind:'foil',width:w,rows:3})
      hood(b,x,w,base+height+.108,.53)
    }
  }
  for(const y of [.592,3.94,7.34])f.moulding({y,profile:string,colour:dress})
  up.moulding({y:10.21,profile:string,colour:dress})
  crenels(up,-f.w/2,f.w/2,10.4)
  for(let i=1;i<row.length;i+=3)pipe(f,(row[i-1][0]+row[i][0])/2,10.21)
}

// A final narrow room meets each return of the projecting tower.
export function towerBays(f,south){
  if(south)oldSide(f,8.03,null,1,{bays:[[0,2,1.013]]})
  else squareStreet(f,8.03,false)
}

// Keep the attic of the street range closed where it stands above
// the neighbouring roofs. The high outer leaf is an independent cut.
function endWall(p,x,d,h,r,street=false){
  const top=h+r+.09
  const end=[[d/2,h],[0,top-.077],[-d/2,street?10.337:h]]
  if(street)end.push([-d/2,h])
  loft(p,dress,[x,x-Math.sign(x)*.216].map(u=>end.map(([z,y])=>[u,y,z])),
    {caps:true,smooth:false,range:1600})
}

function oldRooms(p,name,front,rear,roof){
  const {h,d}=roof
  if(name.startsWith('square')){
    const east=name==='square-east'
    squareStreet(rear,h,east)
    endWall(p,(east?1:-1)*p.w/2,d,h,roof.r,true)
    // Two paired windows, stair, two more pairs, then the longer
    // interval before the corner. The last stair is squeezed right
    // against the return in (3). Keep the wider early bays at west.
    oldSide(front,h,roof,1,east?{
      bays:[[-9.54,2],[-7.46,2],[-5.39,2],[-3.35,2],[-1.36,2],[1.01,2],[2.93,2],[4.63,1]],
      doors:[2,7],dormers:[[-9.59],[-7.38,true],[-5.24],[-3.06,true],[-.89],[1.51,true],[3.96]],
      pipes:[-4.35,1.956],creeper:true
    }:{
      bays:[[-2.13,2],[1.85,2]],doors:[0],leaded:[0],dormers:[[-2.02],[1.66]],pipes:[-3.94],creeper:true
    })
    return east?[[-6.194,3,2.155],[.16,3,2.072],[7.67,3,3.313]]:[[-.16,3,2.24]]
  }
  if(name==='old-east'){
    // The east stair has a pair above and triples either side, on
    // both Taunt plates and under Tom Tower in PMB/N/1/1 (3).
    oldSide(front,h,roof,1,{bays:[[-7.446,2],[-3.19,3],[.19,2],[3.657,3],[7.324,2]],
      doors:[2],dormers:[[-7.12],[-3.34,true],[.19],[3.67,true],[7.23]],pipes:[-8.81,5.63],creeper:true})
    oldSide(rear,h,roof,-1,{bays:[[-7.27,2],[-4.42,2],[-2.208,1],[.19,2],[4.471,2],[7.474,2]],
      doors:[3],dormers:[[-6.48],[-1.33],[3.557],[7.073]],pipes:[-5.89,5.93]})
    return [[-5.604,3,1.965],[1.688,3,2.367],[6.012,3,2.184]]
  }
  // RCHME (1939, quoted in Edgar pp.33–34): five small dormers to
  // court, seven towards Brewer Street and a coped gable to the east
  // range. POX0411151 shows the paired lights set high on the rubble.
  // Dormer stations, header moulding and east gable opening inferred.
  roof.gable=6.207
  const a=roof.gable/2,g=face(front,p.w/2-a,0),t=h+.145
  gableFace(g,{width:2*a,base:h,eaves:t,rise:roof.r,wall,thickness:.277})
  const b=front.elevation('south-gable',g,{width:2*a,base:h,top:t+roof.r,wall})
  chamber(b,'pair',0,h+.403,1.292,2,{kind:'lead',width:1.489,rows:6,columns:3})
  hood(b,0,1.489,h+1.768,.29)
  order(g,[[-a-.181,t],[-a,t],[0,t+roof.r],[a,t],[a+.111,t]],
    [[-.078,-.344],[-.078,.042],[-.049,.042],[-.036,.067],[-.011,.083],[.002,.083],
      [.002,.078],[.009,.078],[.009,.09],[.087,.09],[.114,.049],[.114,-.344]])
  oldSide(rear,h,roof,-1,{bays:[[-11.64,3],[-8.18,2],[-5.28,2],[-2.44,2],[.751,3],[4.39,2],
    [7.371,2],[10.52,2],[13.72,3],[16.84,2]],doors:[2,7],leaded:[1,6],
    dormers:[[-11.94],[-8.46,true],[-5.27],[-2.03,true],[1.13],[4.68,true],[8.07],[11.45,true],[15.49]],
    pipes:[-6.72,6.073,15.45],creeper:true})
  oldSide(front,h,roof,1,{bays:[[-17.29,2],[-13.97,2],[-10.66,2],[-8.18,2],[-5.449,2],
    [-2.25,2],[1.36,2],[4.49,2],[8.28,2],[11.396,2],[14.591,2],[17.54,2]],
    dormers:[[-16.67],[-12.69],[-8.96],[-4.516],[.639],[6.051],[10.994]],
    pipes:[-15.61,-3.828,6.424,12.628]})
  return [[-14.132,3],[-6.33,3,2.429],[.334,4,2.29],[7.274,3],[13.23,4,2.563]]
}

// Intersect each of the three lines independently. A square hip at
// either end loses the skew and leaves a strip of daylight on the alley.
function oldRoofs(parts){
  const {p:host}=parts[0],faces=[],openings=[],limits={}
  let verge
  const [a,b]=host.survey(0,0),c=Math.cos(host.yaw),s=Math.sin(host.yaw)
  for(const roof of parts){
    const {name,p,h,r,d}=roof,half=p.w/2
    const plan=(x,z)=>{
      const [u,v]=p.survey(x,z)
      return [(u-a)*c-(v-b)*s,(u-a)*s+(v-b)*c]
    }
    for(const cut of roof.openings)openings.push({...cut,plan:cut.plan.map(q=>plan(...q))})
    const end=x=>[-1,0,1].map(k=>{
      const [x0,z0]=plan(x,k*d/2)
      const y=!k?h+r+.09:k<0&&name.startsWith('square')?10.4:h+.09
      return [x0,y+p.datum-host.datum,z0]
    })
    limits[name]=[end(-half-(name==='square-east'?1.255:0)),end(half+(name==='square-west'?1.255:0))]
    if(roof.gable){
      const [x,,z]=end(half-roof.gable/2)[2]
      verge=[end(half-roof.gable)[2],[x,h+r+.09+p.datum-host.datum,z],end(half)[2]]
    }
  }
  const east=limits['old-east']
  for(const [i,name] of ['square-east','old-south'].entries()){
    const cross=limits[name]
    // At the NE angle only the inner eaves turn. Carry the high street
    // roof to its own verge, then hip back to the lower service wing.
    const [street,edge]=cross[1]
    for(let j=i?0:1;j<(i?2:3);j++){
      const k=i?2-j:j
      const [x,y,z]=cross[0][j],[u,,v]=cross[1][j],[X,,Z]=east[0][k],[U,,V]=east[1][k]
      const t=((X-x)*(V-Z)-(Z-z)*(U-X))/((u-x)*(V-Z)-(v-z)*(U-X))
      cross[1][j]=east[i][k]=[x+t*(u-x),y,z+t*(v-z)]
    }
    const ridge=cross[1][1]
    if(i){
      // On Brewer Street carry the ridge through to the coped end.
      // Its west foot becomes a valley with the continuing south range.
      cross[1][2]=verge[0]
      east[1][0]=verge[2]
      faces.push([ridge,verge[0],verge[1]],[ridge,verge[1],verge[2]])
    }else faces.push([ridge,street,edge],[ridge,edge,east[0][0]])
  }
  for(const [l,r] of Object.values(limits)){
    for(let j=0;j<2;j++)faces.push(...roofField([l[j],r[j],r[j+1],l[j+1]]))
  }
  roofPlanes(host,{faces,openings,colour:slate,thickness:.098,valleyWidth:.215})
}

// Old Quad passage, PMB/N/1/1 (2). A square label and carved
// spandrels, the smaller axis of windows continuing over the crown.
// Lining joints, shaft profiles and paving bond are inferred. Keep
// x from the survey even where the plate suggests a longer north arm.
function passage(p,x,d){
  const g=face(p,x,0),radius=1.65,spring=2.647,top=3.92
  const arch=archPath(0,spring,radius,top-spring-.097,true)
  const draw=mouldings(g,950)
  for(const side of sides){
    const f=face(g,0,side*d/2,side>0?0:pi),trace=stoneTrace(mouldings(f,950))
    trace.plane(dress,0,[...arch,[radius,top],[-radius,top]])
    const path=[[-radius,-.47],...arch,[radius,-.47]]
    order(f,path,[[-.015,-.058],[-.015,.013],[0,.019],[0,.036],[.024,.065],[.044,.065],[.044,.047],[.061,.047],
      [.069,.076],[.085,.09],[.112,.096],[.128,.082],[.139,.067],[.173,.08],[.192,.128],
      [.23,.128],[.238,.113],[.243,.113],[.248,.083],[.278,.019],[.279,-.031]])
    hood(f,0,3.744,top+.293,.816)
    for(const k of sides){
      const u=k*(radius-.23)
      const centre=3.532
      const ring=roundel(u,centre,.153,4,pi/4),throat=insetContour(ring,.018)
      trace.bevel(edge,ring,.052,throat,.018)
      trace.plane(bed,.017,throat)
      const v=k*(radius+.186)
      course(f,dress,[[v-.201,.405,0],[v+.201,.405,0]],
        [[-.058,-.79],[.208,-.79],[.208,-.024],[.181,.023],[.091,.123],[-.058,.123]])
    }
  }
  // Stop the field of the lining 12 mm clear of the structural wall.
  const span=radius-.012
  const path=[[-span,-.47],...archPath(0,spring,span,top-spring-.097,true),[span,-.47]]
  const join=.003,panelStone=reliefColour('#ceb893','ashlar')
  for(let j=0;j<8;j++){
    const z=(j/8-.5)*d,Z=z+d/8
    for(let i=1;i<path.length;i++){
      const [u,h]=path[i-1],[v,t]=path[i]
      const paint=j%2?dress:panelStone
      draw(paint,[u,h,z+join],[u,h,Z-join],[v,t,Z-join],[v,t,z+join])
      draw(rebate,[u,h,Z-join],[u,h,Z+join],[v,t,Z+join],[v,t,Z-join])
    }
  }
  for(const z of [-d/2+.231,0,d/2-.231]){
    const rail=path.map(([u,v])=>[u,v,z])
    sweep(g,dress,rail,[[.003,-.106],[-.014,-.106],[-.042,-.079],[-.042,-.048],
      [-.061,-.038],[-.073,-.019],[-.073,.019],[-.061,.038],[-.042,.048],
      [-.042,.079],[-.014,.106],[.003,.106]],{up:[0,0,-1],closed:true})
  }
  // Hand-jointed flags follow the approach on all four corners.
  const point=(u,v)=>[u,groundLevel(g,u,v)+.036,v]
  for(let i=0;i<5;i++)for(let j=0;j<8;j++){
    const u=(i-2.5)*.66+.003,v=d*(j/8-.5)+.003
    const U=u+.654,V=v+d/8-.006
    const paving=[point(u,v),point(u,V),point(U,V),point(U,v)]
    loft(g,panelStone,[paving.map(([x,y,z])=>[x,y-.067,z]),paving],
      {caps:true,smooth:false,range:380})
    const z=(v+V)/2,line=[g.survey(-radius,z),g.survey(radius,z)]
    layFlag(...world(...g.survey((u+U)/2,z)),g.yaw-angle,.66,d/8,0,line,.036)
  }
}

export function crossing(p,x,parts){
  const d=5.54,h=8,a=face(p,0,d/2),roof={name:'crossing',p,h,d,r:2.98,openings:[]}
  a.w=p.w
  const {ends}=throughRange(a,{...spec('crossing',d,h,roof.r,old+' POX0095702, POX0095713 (1899).'),
    frontDepth:.266,rearDepth:.266},{id:'crossing',x,width:3.3,height:3.92,lintel:ash})
  passage(p,x,d)
  for(const [j,{upper,flanks}] of ends.entries()){
    const sign=j?-1:1
    const lights=[[-8.97,1],[-7.38,2],[-1.168,2],[1.624,2],[4.342,2],[7.803,2]]
    for(const [i,[u,n]] of lights.entries()){
      const k=Math.sign(u-x),f=flanks[k],v=sign*(u-k*(p.w-f.w)/2)
      chamber(f,'lower-'+i,v,1.173,1.676,n)
      chamber(upper,'upper-'+i,sign*u,4.82,1.925,n,j?{}:{kind:'lead',rows:8,columns:4})
      if(j){
        hood(f,v,n*.727+.07,2.932,.247)
        hood(upper,sign*u,n*.727+.07,6.823,.269)
      }
      if(i===1||i===3||i===5){
        chamber(f,'cellar-'+i,v,.082,.478,n,{kind:'lead',rows:3,columns:3})
      }
    }
    chamber(upper,'over-passage',sign*x,4.82,1.925,2,j?{}:{kind:'lead',rows:8,columns:4})
    upper.moulding({y:h-.19,profile:string,colour:dress})
    const dormers=j?[[-7.07,true],[-3.693],[-.71,true],[2.51],[5.623,true],[8.48]]:[[-7.727],[-.8],[4.093],[7.983]]
    let start=-p.w/2
    for(const [i,[u,broad]] of dormers.entries()){
      oldDormer(upper,'dormer-'+i,u,h,2*roof.r/d,broad,roof,sign)
      if(broad){crenels(upper,start,u-1.091,h);start=u+1.091}
    }
    crenels(upper,start,p.w/2,h)
    pipe(upper,sign*2.963,h-.19)
    // POX0095713. Two distinct tongues climb past the parapet on
    // the chapel face. Bridge over the passage at the springing of
    // the upper sills, keeping the full mouth clear.
    const sprays=[[0,7.375,.072,9.668,.489],[sign*3.22,3.724,.072,5.748,.558],
      [sign*-7.971,3.812,.069,1.656,.612],[sign*x,4.47,.067,1.89,.129]]
    for(const u of [-5.931,-2.554,.211,2.974,6.128,9.243]){
      const over=Math.abs(u-x)<2.426
      sprays.push([sign*u,over?6.102:4.182,.074,over?.211:.359,over?1.542:3.804])
    }
    if(!j)for(const u of [.466,6.012]){
      sprays.push([u,8.058,.152,.433,.682])
      for(let k=0;k<5;k++)sprays.push([u,8.728+k*.476,.247-(.525+k*.476)*d/(2*roof.r),
        .614-.041*k,.293])
    }
    ivy(upper,sprays)
  }
  for(const group of [[-6.951,3,3.441],[.517,3,3.347],[6.307,3,3.637]])stack(p,group,roof)
  for(const k of sides)endWall(p,k*p.w/2,d,h,roof.r)
  parts.push(roof)
  oldRoofs(parts)
}

// Hayward's long north wall. In Taunt POX0095680, 0095713 (1899)
// a single lancet alternates with the coupled lights. The stair axis
// rises into a slit between two gables. On Beef Lane (POX0095560,
// July 1907) the lower windows are smaller and the strings continuous.
function highGable(f,id,x,w,n,roof,side,lodging=false){
  const {d,h,r}=roof
  const t=h+(lodging?.667:n===3?1.039:.316),rise=lodging?2.143:n===3?2.158:2.728
  const a=w/2,g=face(f,x,.061)
  gableFace(g,{width:w,base:h,eaves:t,rise,wall,thickness:.283})
  const b=f.elevation(id,g,{width:w,base:h,top:t+rise,wall})
  const width=lodging?.639*n+.117:n*.678+.125
  chamber(b,'paired',0,h+.124,lodging?1.307:1.504,n,
    {kind:lodging?'foil':'lancet',rows:4,width})
  order(g,[[-a-.121,t],[-a,t],[0,t+rise],[a,t],[a+.121,t]],
    [[-.026,-.208],[-.026,.06],[.031,.079],[.031,.085],[.104,.085],[.134,.062],[.134,-.208]])
  if(lodging){
    hood(g,0,width,h+1.514,.219)
    g.box(0,t+rise+.149,-.078,.202,.267,.237,dress)
    g.ball(0,t+rise+.342,-.078,.132,.139,.132,ash)
  }
  const fall=2*r/d,reach=.062+(t+rise-h)/fall
  if(t>h)for(const k of sides){
    const u=k*a
    loft(g,dress,[u,u-k*.134].map(v=>[[v,h,0],[v,t,0],[v,t,-((t-h)/fall+.06)]]),{smooth:false,caps:true})
  }
  roof.wings.push({x:side*x,z:side*(d/2+.069-reach/2),y:t+.081,width:reach,depth:w,rise,yaw:pi/2})
}

// POX0095713 and the phase plans (Edgar pp.47–49). Two shallow
// projections in the SCR range carry the tall three-light groups.
// Their cants are wall, not extra full-size lights. Depth estimated.
function scrBay(f,id,x,h){
  const g=face(f,x,0),width=3.207,depth=.522,base=-1.42
  const bay=projection(g,cantedPlan({width,frontWidth:2.406,projection:depth}))
  const {front}=bay.storey(f,{id,base,top:h,wall})
  f.abut(front,{width,base,top:h})
  for(const [i,b] of [1.002,4.793,8.182].entries()){
    const top=i===2?h-.389:b+2.227
    f.aperture({x,width:2.021,base:b,top})
    if(i===2){
      registerWindow(front,{id:'triple',base:b,width:2.126,groups:[3],bar:.093,
        rows:[{head:top,rise:.428,pointed:true,device:'roundel',pitch:.196,spandrel:'pierced'}],
        profiles:{surround:false,sill:{width:2.214}},glass:'#455057'})
    }else chamber(front,'lower-'+i,0,b,top-b,3,{width:2.128,kind:'lancet',rows:4})
  }
  for(const y of [.525,3.778,7.395,h-.189])bay.band(y,ash,string)
  bay.weather({y:h+.012,rise:.048,out:.086,thickness:.095,colour:ash})
  bay.deck(h+.06,lead)
  ivy(front,[[0,3.797,.077,1.082,.379],[0,7.451,.077,1.089,.346]])
  g.footprintPolygon(bay.plan)
  g.obstacle(0,depth/2,2.406,depth)
  for(const k of sides)g.obstacle(k*1.393,depth/2,.661,.117,k*.916)
}

function hayward(f,rear,roof,west){
  const {h,d}=roof
  // Pairs at the gables. The east end has larger traceried groups
  // nipping through the eaves, separated by a narrower plain bay.
  const row=west?[-14.375,-11.14,-7.965,-4.94,-1.92,1.155,4.217,7.262,10.317,13.645]:
    [-11.49,-8.563,-5.69,-2.798,.102,2.915,5.577,8.473,11.559]
  const sprays=[]
  for(const [i,x] of row.entries()){
    const eastern=!west&&i>=6
    const paired=i%2===0,door=west?(i===1||i===7):(i===3||i===7)
    const n=eastern&&paired?3:paired?2:1
    const width=n*.723+.129
    if(eastern&&paired)scrBay(f,'scr-'+i,x,h)
    else for(const [j,base] of [1.002,4.793,8.322].entries()){
      if(!j&&door){
        const {top,width}=stair(f,'stair-'+i,x,{pointed:true})
        hood(f,x,width,top+.065,.572)
      }else{
        chamber(f,['lower-','upper-','second-'][j]+i,x,base,j===2?2.091:2.227,n,
          {kind:'lancet',width,rows:4,columns:1})
        if(eastern)hood(f,x,width,base+(j===2?2.18:2.33),.432)
      }
    }
    if(paired)highGable(f,'gable-'+i,x,Math.min(4.093,2*(f.w/2-Math.abs(x))-.294),eastern?3:2,roof,1)
    else chamber(f,'stair-slit-'+i,x,h-.922,.664,1,{kind:'lead',width:.462,rows:3})
    if(i){
      const u=(row[i-1]+x)/2
      if(i%4===0)pipe(f,u,h-.129)
      sprays.push([u,5.815,.047,.498,5.244])
    }
  }
  for(const y of [.525,3.778,7.395,h-.189])f.moulding({y,profile:string,colour:dress})
  for(const y of [3.719,7.347,10.942])sprays.push([0,y,.093,f.w/2-.538,.382])
  ivy(f,sprays)
  const count=west?11:9
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*f.w/count
    for(const [j,base] of [1.227,4.947,8.693].entries()){
      const n=j===0||i%3===0?1:2
      chamber(rear,['lower-','upper-','second-'][j]+i,x,base,j===0?1.604:1.98,n,
        {kind:'lancet',rows:4,columns:1})
    }
    if(i%2===0&&i&&i<count-1)highGable(rear,'gable-'+i,x,3.876,2,roof,-1)
    if(i%4===1)pipe(rear,x+1.407,h-.136)
  }
  for(const y of [.793,3.752,7.298,h-.136])rear.moulding({y,profile:string,colour:bed})
  if(west){
    const g=face(f,-f.w/2,-d/2,-pi/2)
    g.gable(0,h,-.104,.211,roof.r,d,wall,pi/2)
  }
  return west?[[-12.432,4,3.489],[-2.016,5,3.191],[9.987,4,3.297]]:
    [[-12.136,4,3.329],[-1.549,4,3.318],[2.166,3,2.975],[9.408,5,3.504]]
}

// Gillman & Co. PMB/N/1/2 c.1900. Six lights below the second and
// third bays together. A single light beneath the raised oriel. Three
// and two at the centre gables with a single light at either end.
function lodgings(front,f,roof){
  const {h,d}=roof,row=[-7.413,-4.381,-1.411,1.436,4.193,6.892]
  for(const [i,x] of row.entries()){
    const n=[1,2,2,2,1,2][i]
    for(const [j,b] of [1.069,4.629,8.213].entries()){
      if(!j&&i===2)continue
      if(!j&&i===3){
        const door=stair(f,'stair-'+i,x,{pointed:true,lodging:true})
        hood(f,x,door.width,door.top+.076,.516)
        continue
      }
      if(j===1&&i===4)continue
      const count=!j&&i===1?6:j===2&&i===2?1:n
      const width=count*.745+.098,u=count===6?(row[1]+row[2])/2:x
      const t=j===2?2.176:2.315
      chamber(f,['lower-','upper-','second-'][j]+i,u,b,t,count,{kind:'foil',width,rows:6})
      hood(f,u,width,b+t+.086,.542)
    }
  }
  const bay=projection(face(f,row[4],0),cantedPlan({width:2.157,frontWidth:1.25,projection:.733}))
  const {leaves}=bay.storey(f,{id:'oriel',base:4.412,top:7.172,wall})
  for(const [i,g] of leaves.entries())chamber(g,'light',0,4.626,2.214,i===1?2:1,
    {width:g.w-.136,kind:'foil',rows:6,project:false})
  bay.support({colour:ash,strips:[[[3.936,.594,.104],[4.002,.659,.223],[4.102,.813,.583],
    [4.239,.939,.93],[4.266,.939,.93]],[[4.317,1.048,1.106],[4.386,1.048,1.106],[4.412,1,1]]]})
  bay.band(4.534,ash,sill)
  bay.band(7.115,pale,string)
  bay.roof({y:7.238,out:.099,bed:7.174,ridge:[[0,7.513,0]],colour:lead,thickness:.043})
  f.abut(leaves[1],{width:2.157,base:3.953,top:7.501})
  for(const y of [.511,4.029,7.661,h-.156])f.moulding({y,profile:string,colour:dress})
  for(const x of [-5.92,.078,5.56])pipe(f,x,h-.161)
  for(const [i,[x,w,n]] of [[-7.076,3.219,1],[-2.939,4.168,3],[1.278,3.726,2],
    [6.677,3.428,1]].entries())highGable(f,'gable-'+i,x,w,n,roof,-1,true)
  // The north arm abuts the back below the parapet. Keep the southern
  // return against the old library blank under its intersecting roof.
  for(const [i,x] of [.462,3.038].entries()){
    for(const [j,b] of [1.139,4.637,8.213].entries())
      chamber(front,['lower-','upper-','second-'][j]+i,x,b,2.147,2,{kind:'foil',rows:4})
    highGable(front,'gable-'+i,x,2.301,1,roof,1,true)
  }
  for(const y of [.511,4.029,7.661,h-.156])front.moulding({y,profile:string,colour:dress})
  for(const k of sides){
    const g=face(front,k*front.w/2,-d/2,k*pi/2)
    g.gable(0,h,-.113,.228,roof.r,d,wall,pi/2)
  }
  return [[-6.793,4,2.278],[-3.586,2,2.918],[6.493,4,2.653]]
}

// Edgar pp.41,47–49. WG24 and WG25 turn the Square corner as
// casements, with two more pairs in the return of the first floor.
// The Master's northern wall has one narrow stair axis towards Beef
// Lane. The opposite end of Old South is a blank party wall.
function outerReturn(model,p,k,d,h,skin){
  const g=face(p,k*p.w/2,0,k*pi/2),width=d-2*skin
  g.cut=facade(g,width,h,-1.42,wall,skin)
  const f=model.elevation('return',g,{width})
  f.facing={depth:skin,left:skin,right:skin}
  if(k>0){
    for(const [i,x] of [-1.804,1.395].entries()){
      chamber(f,'pair-'+i,x,1.224,2.059,2,{width:1.573,kind:'lead',rows:4})
      hood(f,x,1.573,3.388)
      chamber(f,'upper-'+i,x,4.52,2.21,2,{width:1.573,kind:'foil',rows:3})
      hood(f,x,1.573,6.826)
    }
  }else{
    for(const [i,b] of [1.229,4.629,8.213].entries()){
      const x=i===0?-1.047:.657
      chamber(f,'stair-'+i,x,b,2.162,1,{kind:'foil',width:.881,rows:4})
      hood(f,x,.881,b+2.248)
    }
  }
  for(const y of k>0?[.592,3.94,7.34]:[.511,4.029,7.661,h-.156])
    course(g,dress,[[-d/2,y,0],[d/2,y,0]],string)
}

export function rooms(p,name,d,h,r,parts){
  const a=face(p,0,d/2)
  const source=parts?old+' POX0089629 (1907), POX0411151, RCHME (1939).':
    name==='north-east'?chapel+" PMB/N/1/2 (c.1900), Master's Lodgings.":
    chapel+' Taunt POX0095680, POX0095713 (1899) and POX0095560 (1907).'
  const base=-1.42,skin=.276,site={...spec(name,d,h,r,source),base,width:p.w}
  if(name==='square-west')site.joins=[{to:'pembroke/gate',axis:true,straight:true}]
  if(name==='west')site.joins=[{to:'pembroke/broadgates',axis:true}]
  const model=building(a,site)
  const end=name==='north-east'?-1:name==='square-east'?1:0
  p.box(-end*skin/2,(h+base)/2,0,p.w-Math.abs(end)*skin,h-base,d-2*skin,wall)
  if(end)outerReturn(model,p,end,d,h,skin)
  p.block(0,0,p.w,d)
  // Keep the city wall below the string in rubble without putting a
  // second facing behind the small splayed lights. Both leaves cut the
  // same 276mm recess, including the four-centred doorway to the east.
  function leaf(id,f,line){
    const panel=(x,y,z,w,h,d)=>{
      const b=y-h/2,t=y+h/2
      if(b<line)f.box(x,(b+Math.min(t,line))/2,z,w,Math.min(t,line)-b,d,rubble)
      if(t>line)f.box(x,(t+Math.max(b,line))/2,z,w,t-Math.max(b,line),d,wall)
    }
    f.cut=facade(f,p.w,h,base,line?panel:wall,skin)
    const plane=model.elevation(id,f)
    plane.facing={depth:skin,left:0,right:0}
    return plane
  }
  const front=leaf('front',a,name==='old-south'&&3.77)
  const rear=leaf('rear',face(p,0,-d/2,pi),name==='old-east'&&h-.19)
  const roof={p,d,h,r,name,wings:[],openings:[]}
  const stacks=parts?oldRooms(p,name,front,rear,roof):
    name==='north-east'?lodgings(front,rear,roof):hayward(front,rear,roof,name==='west')
  for(const group of stacks)stack(p,group,roof)
  if(parts)parts.push(roof)
  else{
    roof.wings.unshift({width:p.w,depth:d,y:h+.081,rise:r})
    roofPlanes(p,{wings:roof.wings,openings:roof.openings,colour:slate,thickness:.099,valleyWidth:.258})
  }
  return {front,roof}
}
