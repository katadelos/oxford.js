// Blue Boar Street, 1913. The 1910 valuation and EPW052771 in the
// Heritage Impact Assessment for No 11 (February 2024, pp 7–9) predate
// the clearance. The alley turns behind the houses, then past their
// east end. Keep the separate strip in front of Ebor's back gate.
import {facade} from '../../core/facade.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {world,angle} from '../../survey/southRoads.js'
import {layPaving} from '../../survey/flagstones.js'
import {layFlag} from '../../survey/streetProfile.js'
import {prism} from '../../architecture/geometry/solids.js'
import {roofPlanes,roofField} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {gardenIron} from '../../architecture/railings.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,run,groundLevel,gradedSill,pi,sides,stack,brickHead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {joinedGable} from '../../architecture/gable.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {inscription,shield} from '../../architecture/ornament/sculpture.js'
import {rect,ledge} from './townHallBlueMasonry.js'

const ash=material('ashlar','#d7c39e'),bed=material('weatheredAshlar','#b7a282')
const rubble=material('rubble','#cebfa5'),red=material('brick','#9f5641'),stock=material('brick','#91654c')
const lime=material('render','#dfd5be'),tile=material('tile','#985339'),slate=material('slate','#635f5e')
const iron=material('iron','#333635'),cream=material('paint','#ded5be'),oak=material('wood','#513927')
const label=[[0,-.08],[.018,-.08],[.047,-.048],[.071,-.048],[.071,-.039],[.084,-.039],
  [.084,-.048],[.113,-.048],[.113,.015],[.018,.068],[0,.068]]
const shell=(id,from,to,depth,eaves,rise,wall,cover)=>({id:'blue-boar/'+id,period:1913,
  from,to,depth,eaves,wall,roof:{kind:'pitched',rise,cover},
  source:'OS 1900 and District Valuation 1910. 11 Blue Boar Street Heritage Impact Assessment, pp 7–9. EPW052771, 1937.',
  inferred:'Heights, colours, service openings, fittings and arrangement of the rear tenements.'})

// As in POX0104487 the strip at the door widens towards the rail.
// Keep the joints on the house axes as the carriageway pulls away.
function flags(f,l,r,left,right){
  const n=Math.ceil((r-l)/.728),dx=(r-l)/n,data=[]
  const edge=i=>left+(right-left)*i/n
  const line=[f.survey(l,0),f.survey(r,0)]
  for(let i=0;i<n;i++){
    const x=l+dx*i,d=edge(i+.5)
    for(const [u,v] of [[x,0],[x+dx,0],[x+dx,edge(i+1)],[x,edge(i)]])
      data.push(u,groundLevel(f,u,v)+(v?.071:.09),v)
    data.push(i*3%8)
    layFlag(...world(...f.survey(x+dx/2,d/2)),f.yaw-angle,dx-.012,d,0,line,.09,.071)
  }
  layPaving(f,data)
}

function water(f,y,x,z=.188){
  eavesGutter(f,f.w,y,z)
  fallPipe(f,x,y,groundLevel(f,x)+.05,z)
}
function sash(f,id,x,y,width,height,n=3,rows=4){
  f.opening({id,x,y,width,height,kind:'sash',lights:n,rows,trim:cream})
}
function door(f,id,x,w,h,kind='panelled'){
  const sill=gradedSill(f,x,w,.147)
  f.door({id,x,sill,width:w,height:h,kind,trim:oak,paint:oak})
  f.box(x,sill-.154,.046,w+.244,.29,.352,bed)
  ledge(f,x,sill-.075,w+.26,.104,label,bed)
  return sill
}

// In the two side facets there is just one light below each quarry
// panel. The iron frames sit behind the stop of the stone mullion.
function stoneCase(f,id,x,b,t,w,n,bar){
  f.opening({id,x,y:(t+b)/2,width:w,height:t-b,kind:'square',lights:n,bars:bar?1:0,rows:bar?2:1},()=>{
    const tracer=stoneTrace(mouldings(f,470)),holes=[]
    const pitch=(w-.092)/n
    for(let i=0;i<n;i++){
      const u=x+pitch*(i-(n-1)/2)
      for(const [bottom,top,diamonds] of bar?[[b+.054,bar-.028,false],[bar+.028,t-.056,true]]:[[b+.05,t-.05,false]]){
        const cut=d=>rect(u,pitch-.054-2*d,bottom+d,top-d)
        let edge=cut(0),z=.012
        holes.push(edge)
        for(const [d,v,c] of [[.033,-.035,ash],[.035,-.042,bed],[.035,-.093,bed],
          [.052,-.093,iron],[.058,-.101,iron],[.058,-.119,iron]]){
          const next=cut(d)
          tracer.bevel(c,edge,z,next,v)
          edge=next
          z=v
        }
        const cuts=n=>Array.from({length:n-1},(_,i)=>(i+1)/n)
        glazedLight(f,edge,z,{glass:'#536264',...(diamonds?{device:'quarries',pitch:.132}:
          {grid:{columns:cuts(Math.ceil((pitch-.17)/.152)),rows:cuts(Math.round((top-bottom)/.205)),gauge:.009}})},490)
      }
    }
    tracer.plane(ash,.012,rect(x,w,b,t),holes)
  })
  ledge(f,x,b-.036,w+.044,0,[[-.044,-.046],[.039,-.046],[.039,-.038],[.053,-.038],
    [.053,-.046],[.074,-.046],[.078,-.026],[.078,.032],[-.038,.084]],ash)
}

function oriel(model,f,x){
  const plan=[[-1.46,0],[-.786,.55],[.786,.55],[1.46,0]].map(([u,v])=>[x+u,v])
  const bay=projection(f,plan),base=3.72,top=6.942
  f.aperture({x,width:2.59,base:4.207,top:6.764,part:'oriel'})
  f.part('oriel',{kind:'oriel',x,y:5.04,z:.275,width:2.92,height:3.88,depth:.55})
  const {leaves}=bay.storey(model,{id:'oriel',base,top,wall:ash})
  bay.support({colour:ash,strips:[[[3.074,.775,.1],[3.15,.795,.147],[3.168,.805,.174],
    [3.37,.874,.547],[3.386,.874,.53],[3.405,.881,.554],[3.619,.972,.947],[3.72,1,1]]]})
  for(const y of [base,top])bay.band(y,ash,label)
  bay.weather({y:top+.061,rise:.072,out:.093,thickness:.047,colour:bed})
  bay.deck(top,bed)
  for(const [j,g] of leaves.entries()){
    stoneCase(g,'lights',0,4.29,6.728,g.w-.082,j===1?2:1,6.014)
    const w=g.w-.34
    for(const k of sides){
      g.box(0,4.009+k*.119,.018,w,.021,.042,bed)
      g.box(k*(w-.021)/2,4.009,.018,.021,.216,.042,bed)
    }
  }
  // Bed the escutcheon against the sloping breast, with its point
  // tucked back under the string.
  shield(leaves[1],{size:.382,colour:ash,
    transform:([x,y,z])=>[x,3.383+.72*y-.693*z,-.249+.693*y+.72*z]})
  inscription(leaves[1],{x:0,y:3.926,z:.016,text:'1899',height:.151,advance:.955,colour:bed})
}

// Ashlar dressings on the pale, coursed front. The date reported by
// Wilkinson (OXBLB95, p 2) is later than the purchase. POX0145250 and
// the 1937 aerial confirm the oriel and unequal cross-gables before
// incorporation in the modern offices. The east return is blind.
function chief(){
  const line=run(427,388.48,434.71,387.41)
  const p=shell('ebor',line.survey(-line.w/2,-.68),line.survey(line.w/2,-.68),5.54,9.063,2.13,rubble,tile)
  p.source+=' D Wilkinson OXBLB95 fig 1, p 2. Minn POX0145250. Street View June 2022 (433.56,388.05) and (443.01,385.51).'
  p.inferred+=' Position of the date, shield detail, attic joinery and back wing.'
  p.gableEnds=sides
  p.gableWall=red
  const gables=[[-2.372,2.73,1.177],[1.859,3.74,1.499]]
  const wings=gables.map(([x,width,rise],j)=>joinedGable(p,{id:'attic-'+j,x,width,rise,wall:rubble,coping:oak}))
  p.roof.crossings=wings.map(g=>g.wing)
  const {front:f,model,left,right,rear}=streetRange(p)
  const half=f.w/2
  for(const g of wings)g.build(f)
  for(const k of sides){
    const side=k>0?right:left
    for(let j=0;j<24;j++){
      const w=j%2?.255:.365,y=.468+j*.362
      side.box(k*(w-side.w)/2,y,.012,w,.359,.027,ash)
      f.box(k*(half-(.62-w)/2),y,.015,.62-w,.359,.032,ash)
    }
    for(const y of [3.713,6.945])side.moulding({y,profile:label,mitres:k>0?[1,0]:[0,1],colour:bed})
    side.course({y:.139,height:.68,depth:.122,z:0,material:stock})
  }
  f.course({y:.13,height:.69,depth:.141,z:0,material:bed})
  for(const y of [3.713,6.945])f.moulding({y,profile:label,mitres:[1,1],colour:ash,
    stopAt:[{x:1.859,width:2.92}]})
  stoneCase(f,'left-window',-2.372,1.038,3.047,1.436,2,2.411)
  stoneCase(f,'right-window',1.859,1.038,3.047,2.065,3,2.411)
  const x=-.348,sill=door(f,'chief',x,1.146,2.215)
  stoneCase(f,'door-lights',x,sill+2.303,3.047,1.382,2)
  for(const k of sides)f.box(x+k*.672,(3.047+sill)/2,.011,.193,3.047-sill,.105,ash)
  for(const [u,w] of [[-2.372,1.436],[x,1.543],[1.859,2.065]])f.box(u,3.142,.013,w+.087,.192,.112,ash)
  stoneCase(f,'office',-2.372,4.31,6.557,1.45,2,5.924)
  oriel(model,f,1.859)
  stoneCase(f,'attic-east',1.859,7.546,8.923,1.419,2)
  f.opening({id:'attic-west',x:-2.372,y:8.217,width:1.433,height:1.376,kind:'casement',lights:2,rows:3,trim:oak})
  // Eaves break at both pairs of rakes. Turn the gutter ends in
  // beside the barge boards, leaving the corbel toes in view.
  for(const [a,w,r] of gables)for(const k of sides){
    const u=a+k*w/2
    f.box(u-k*.085,8.89,.085,.129,.296,.207,oak)
    f.beam(u-k*.085,8.771,.126,u-k*.144,9.034,.274,.103,oak)
    for(const [y,d,span] of [[9.053,.19,.116],[9.122,.255,.042],[9.157,.265,.026]]){
      f.beam(u,y,d,a,y+r,d,span,oak)
    }
  }
  for(const [a,b] of [[-half,-3.737],[-1.007,-.011],[3.729,half]])eavesGutter(f,b-a,8.97,.204,(a+b)/2)
  const junction=-1.285
  f.cyl(junction,8.836,.204,.139,.071,.197,iron,24)
  f.cyl(junction,8.94,.204,.15,.15,.025,iron,24)
  f.beam(junction,8.835,.204,-.935,8.905,.204,.082,iron)
  for(const u of [-3.803,junction,3.808])fallPipe(f,u,8.97,groundLevel(f,u),.204,.169)
  water(rear,8.963,half-.349)
  for(const y of [1.91,5.21,8.07]){
    sash(left,'yard-'+y,-.54,y,1.026,y>7?1.27:1.742,2)
    sash(rear,'back-'+y,2.861,y,.976,y>7?1.252:1.603,2)
  }
  stack(f,-3.312,11.151,-2.77,3,red)
  stack(f,3.24,11.151,-2.77,2,red)
  // The police guard ends at the old plot line. A short cheek takes up
  // the setback behind the narrow flagged margin of Blue Boar Street.
  f.box(-half+.102,.454,.34,.204,2.285,.68,bed)
  f.box(-half+.102,1.628,.34,.246,.099,.68,ash)
  f.obstacle(-half+.102,.34,.204,.68)
  flags(f,-half+.214,half,.8,.354)
  const end=f.survey(half,-10.98)
  const wing=streetRange(shell('ebor-service',f.survey(half,-5.54),end,5.619,7.33,1.532,red,slate))
  const g=wing.front
  door(g,'service',-1.812,1.035,2.053,'boarded')
  for(const [i,u] of [-1.812,.09,1.97].entries()){
    for(const y of i?[1.78,4.878]:[4.878]){
      sash(g,'service-'+i+'-'+y,u,y,1.058,1.624,2)
      brickHead(g,u,y+.812,1.058)
    }
    sash(wing.rear,'yard-'+i,-u,4.77,1.141,1.657)
  }
  water(g,7.204,-2.535)
  water(wing.rear,7.204,2.535)
  return end
}

// The taper from nearly ten metres deep at the forecourt to seven at
// the alley is in the OS outline. Carry it into the cuts and the pitch.
// The ridge runs from one party wall midpoint to the next.
const between=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
const span=([x,z],[u,v])=>Math.hypot(u-x,v-z)
function tenement(id,outline,h,rise,wall,cover,flues){
  const [a,b,c,d]=outline,s=run(...a,...b)
  const w=s.w,depth=(span(b,c)+span(d,a))/2,base=-1
  const spec=shell(id,a,b,depth,h,rise,wall,cover)
  spec.source+=' Taunt POX0104487 (1901), Minn POX0145249 (1934).'
  spec.inferred+=' Identification of the photographed frontages and reconstruction of the obscured ground floors.'
  const model=building(s,{...spec,outline,width:w,base})
  const local=([x,z])=>[(b[0]-a[0])*(x-a[0])/w+(b[1]-a[1])*(z-a[1])/w-w/2,
    (b[0]-a[0])*(z-a[1])/w-(b[1]-a[1])*(x-a[0])/w]
  const plan=outline.map(local),inner=insetContour(plan,.16)
  s.footprintPolygon(plan)
  const masonry=masonryFaces(s,wall)
  function fill(corners,b,t){
    for(const {row} of prism(corners,b,t))masonry(...row.map(p=>p.toArray()))
  }
  fill(inner,base,h)
  const planes=plan.map(([u,v],i)=>{
    const next=(i+1)%4,[x,z]=plan[next],width=span(plan[i],plan[next])
    const f=face(s,(u+x)/2,(v+z)/2,Math.atan2(v-z,x-u))
    f.obstacle(0,-.093,width,.15)
    const l=inner[i],r=inner[next]
    const project=(a,b)=>(a-u)*(x-u)/width+(b-v)*(z-v)/width-width/2
    const low=project(...l),high=project(...r)
    f.cut=facade(f,width,h,base,(X,y,Z,W,H,D)=>{
      if(X-W/2>-.5*width+.001&&X+W/2<.5*width-.001){
        f.box(X,y,Z,W,H,D,wall)
        return
      }
      const L=X-W/2,R=X+W/2
      fill([f.point(L,0),f.point(R,0),f.point(Math.min(R,high),-.16),f.point(Math.max(L,low),-.16)],y-H/2,y+H/2)
    })
    return model.elevation(['front','east','yard','west'][i],f,{width})
  })
  const [A,B,C,D]=plan.map(([x,z])=>[x,h+.117,z])
  const ridge=[3,1].map(i=>{
    const [x,z]=between(plan[i],plan[(i+1)%4],.5)
    const edge=planes[i]
    edge.gable(0,h,-.084,.168,rise,edge.w,wall,pi/2)
    return [x,h+rise+.117,z]
  })
  const [P,Q]=ridge
  const u=between([P[0],P[2]],[Q[0],Q[2]],flues>2?.762:.246)
  const chimney=roofStack(s,{x:u[0],z:u[1],width:flues*.375+.14,depth:.614,flues,base:h-.22,
    shoulder:h+rise-.521,sill:h+rise+.386,top:h+rise+1.064,colour:red})
  s.flue(u[0],h+rise+1.981,u[1])
  roofPlanes(s,{faces:[...roofField([A,B,Q,P]),...roofField([D,C,Q,P])],colour:cover,
    openings:[{...chimney,upstand:.152,apron:.147}],thickness:.115})
  for(const j of [0,2]){
    const f=planes[j]
    f.box(0,h-.065,.048,f.w,.184,.112,oak)
    ledge(f,0,h-.076,f.w,.049,label,cream)
    water(f,h-.107,(j?1:-1)*(f.w/2-.244),.189)
  }
  return planes
}

// The three lights lean out together. Set the pivots in the transom
// above the curtained lower pane (Taunt HWT 11376, March 1901).
function hopper(f,x){
  f.opening({id:'hopper',x,width:1.735,height:1.29,y:1.683,kind:'fixed',lights:3,rows:2,trim:cream},()=>{
    const g=face(f,x,0)
    for(const k of sides)g.box(k*.833,1.683,-.07,.069,1.29,.128,cream)
    for(const y of [1.073,1.616,2.294])g.box(0,y,-.074,1.641,.067,.132,cream)
    for(let i=0;i<26;i++){
      const u=(i-12.5)*.061
      g.box(u,1.36,-.119,.063,.446,.029,i%2?cream:'#b6ad98')
    }
    clearPane(face(g,0,.075),0,1.344,1.604,.488)
    g.box(0,1.953,-.147,1.616,.65,.017,'#3e3e36')
    for(const u of [-.779,-.262,.262,.779]){
      g.beam(u,1.65,.012,u,2.215,.224,.041,cream)
      if(Math.abs(u)>.5)g.beam(u,2.062,.159,u,1.965,-.074,.018,iron)
    }
    for(const u of [-.52,0,.52])clearPane(face(g,0,.247),u,1.937,.5,.593,.359)
    for(const [y,z] of [[1.664,.012],[2.224,.223]])g.box(0,y,z,1.599,.047,.062,cream)
    for(const k of sides){
      g.cyl(k*.574,1.637,.023,.014,.014,.13,iron,12,pi/2)
      g.box(k*.574,1.603,.016,.071,.062,.009,iron)
    }
    ledge(g,0,1.007,1.83,.045,label,bed)
  })
  // A bent guard follows the drop to the cellar window.
  const g=face(f,x,.007)
  g.box(0,.279,0,1.472,.531,.032,'#39382f')
  for(let i=-7;i<=7;i++){
    const u=i*.095
    g.beam(u,.57,0,u,.19,.195,.02,iron)
    g.beam(u,.19,.195,u,.064,.19,.02,iron)
  }
  for(const [y,z] of [[.57,.014],[.181,.196],[.055,.189]])g.box(0,y,z,1.489,.024,.029,iron)
}

function forecourt(rail,centre){
  // Joints fan out towards the gate. Keep the jamb and threshold on
  // the recess plane but the outermost course parallel to the street.
  const rear=k=>centre.survey(k*centre.w/2,0)
  const [x,z]=rail.survey(-rail.w/2,0)
  const local=([a,b])=>[(a-x)*Math.cos(rail.yaw)-(b-z)*Math.sin(rail.yaw)-rail.w/2,
    (a-x)*Math.sin(rail.yaw)+(b-z)*Math.cos(rail.yaw)]
  const l=local(rear(-1)),r=local(rear(1))
  const station=i=>i<1?1.164*i:1.164+(rail.w-1.164)*(i-1)/3
  const at=(i,j)=>between(between(l,r,station(i)/rail.w),[station(i)-rail.w/2,-.307],j/4)
  const data=[]
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const a=at(i,j),b=at(i+1,j),u=at(i+1,j+1),v=at(i,j+1)
    for(const [x,z] of [a,b,u,v])data.push(x,groundLevel(rail,x,z)+.083,z)
    data.push((i+3*j)%8)
    const line=[rail.survey(...a),rail.survey(...b)]
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    layFlag(...world(...rail.survey(...at(i+.5,j+.5))),rail.yaw+yaw-angle,
      span(a,b)-.012,v[1]-a[1],0,line,.083)
  }
  layPaving(rail,data)
  flags(face(rail,0,-.307),-rail.w/2+.205,-rail.w/2+1.164,.307,.307)
}

function row(){
  const street=t=>between([441.36,385.09],[452.43,379.13],t)
  const rear=t=>between([438.86,375.4],[449.88,371.8],t)
  const A=street(0),B=street(.377),C=street(.619),D=street(1)
  const W=rear(0),X=rear(.386),Y=rear(.623),Z=rear(1)
  const [house,,yard,west]=tenement('west-house',[A,B,X,W],8.253,1.949,lime,tile,2)
  house.course({y:1.097,z:.003,height:2.864,depth:.028,material:material('brick','#cec1a5')})
  door(house,'entrance',-.741,1.052,2.229)
  hopper(house,.918)
  house.moulding({y:2.602,profile:label,colour:cream})
  for(const [i,u] of [-.946,1.031].entries()){
    sash(house,'room-'+i,u,4.143,1.024,1.712)
    sash(house,'attic-'+i,u,6.821,1.043,1.257,2,3)
  }
  for(const [j,u] of [-2.63,.513,3.491].entries()){
    if(j===0)door(west,'yard-door',u,1.046,2.065,'boarded')
    else sash(west,'lower-'+j,u,1.694,1.094,1.532)
    sash(west,'upper-'+j,u,4.153,1.104,1.641)
    if(j!==1)sash(west,'loft-'+j,u,6.803,.902,1.209,2,3)
  }
  door(yard,'scullery',.947,.949,2.026,'boarded')
  sash(yard,'service',-.724,1.591,1.39,1.271)
  sash(yard,'back',.104,4.117,1.454,1.628)
  sash(yard,'upper',.104,6.718,.937,1.114,2,3)

  const [centre,,store]=tenement('court-house',[between(B,X,.304),between(C,Y,.304),Y,X],
    7.386,1.822,stock,tile,2)
  door(centre,'door',-.586,.952,2.07)
  sash(centre,'parlour',.586,1.622,.866,1.436,2,3)
  for(const [j,y] of [4.076,6.256].entries()){
    sash(centre,'upper-'+j,0,y,1.229,j?1.184:1.547)
    sash(store,'store-'+j,0,y,1.098,j?1.087:1.37,2,3)
  }
  door(store,'store-door',-.648,1.024,2.128,'boarded')
  store.opening({id:'counter',x:.638,y:1.629,width:.898,height:1.216,lights:2,rows:3,kind:'fixed',trim:oak})
  brickHead(store,.638,2.237,.898,stock)
  const walk=run(...A,...D)
  flags(walk,-walk.w/2,walk.w/2,.614,1.048)
  const rail=run(...B,...C)
  forecourt(rail,centre)
  rail.box(.582,-.138,-.153,rail.w-1.164,1.49,.308,bed)
  rail.box(.582,.638,-.153,rail.w-1.164,.134,.375,ash)
  rail.block(.582,-.153,rail.w-1.164,.308)
  gardenIron(rail,{x:.582,z:-.152,width:rail.w-1.164,hand:-1,leaf:1.099,bed:.697,top:1.653})
  for(const x of [-rail.w/2+.094,rail.w/2-.103]){
    rail.box(x,.636,-.153,.211,2.124,.297,bed)
    rail.box(x,1.709,-.153,.291,.118,.344,ash)
  }
  // Broken line of sills and the high brick flank over the railed
  // area. The aerial shows the side of this roof behind a raised front.
  const [high,east,back]=tenement('east-house',[C,D,Z,Y],9.047,1.62,red,slate,3)
  high.course({y:4.266,z:.008,height:9.552,depth:.033,material:lime})
  door(high,'entrance',-1.276,1.053,2.242)
  for(const [i,u] of [-1.09,1.086].entries()){
    sash(high,'first-'+i,u,4.681,1.281,1.988)
    sash(high,'second-'+i,u,7.567,1.143,1.529)
  }
  high.opening({id:'street-window',x:.763,y:1.631,width:1.978,height:1.894,lights:4,rows:4,kind:'fixed',trim:cream})
  for(const y of [2.956,6.115,8.879])high.moulding({y,profile:label,z:.02,colour:bed})
  high.box(0,9.342,-.136,high.w,.596,.318,lime)
  high.box(0,9.681,-.136,high.w+.085,.135,.445,bed)
  door(back,'service',-1.084,1.13,2.184,'boarded')
  sash(back,'ground',.845,1.751,1.426,1.562)
  for(const [j,y] of [4.45,7.264].entries())for(const k of sides)
    sash(back,'chamber-'+j+'-'+k,k*.971,y,1.048,1.558,2)
  for(const [i,u] of [-2.722,.036,2.688].entries()){
    if(i!==0){
      east.opening({id:'pantry-'+i,x:u,y:1.922,width:1.348,height:1.193,lights:4,rows:3,kind:'fixed',trim:cream})
      for(let j=-2;j<=2;j++)east.box(u+j*.239,1.923,.039,.022,1.301,.022,iron)
      for(const y of [1.293,2.531])east.box(u,y,.019,1.493,.038,.073,iron)
      brickHead(east,u,2.532,1.348)
    }
    for(const [j,y] of [4.556,7.409].entries()){
      sash(east,'stair-'+i+'-'+j,u,y,1.027,1.586,2,4)
      brickHead(east,u,y+.793,1.027)
    }
  }
  return W
}

function boundary(end,corner){
  const gate=run(...end,...corner)
  const model=building(gate,{id:'blue-boar/ebor-wall',period:1913,width:gate.w,depth:.298,eaves:2.37,
    wall:stock,source:'District Valuation 1910, portion beside 94.',inferred:'Wall, coping and boarded gate.'})
  const f=model.elevation('front',gate,{base:-.863,skin:true})
  const rear=model.elevation('court',face(gate,0,-.298,pi),{base:-.863,skin:true})
  gate.block(0,-.149,gate.w,.298)
  f.door({id:'gate',x:0,sill:.089,width:1.852,height:2.074,kind:'boarded',paint:oak,trim:oak,paired:true})
  rear.aperture({width:1.846,base:.089,top:2.163})
  for(let i=-6;i<=6;i++)rear.box(i*.142,.999,-.16,.139,2.189,.061,oak)
  for(const k of sides){
    rear.beam(k*.078,.438,-.078,k*.827,1.811,-.078,.071,oak)
    gate.box(k*1.152,.73,-.15,.336,3.314,.394,red)
    gate.box(k*1.152,2.413,-.15,.416,.112,.467,bed)
  }
  for(const y of [.377,1.851])rear.box(0,y,-.092,1.814,.094,.096,oak)
  for(const g of [f,rear])ledge(g,0,2.39,g.w,0,label,bed)
  gate.box(gate.w/2-.083,.66,-.083,.337,3.373,.495,stock)
  gate.box(gate.w/2-.083,2.421,-.083,.416,.157,.536,bed)
  gate.box(0,.072,-.136,1.872,.039,.416,bed)
  const closure=run(...end,433.9,373.45)
  closure.block(0,.144,closure.w,.292)
  closure.box(0,.743,.144,closure.w,3.178,.292,red)
  closure.box(0,2.346,.144,closure.w,.124,.388,bed)
}
export function sheafEnd(){
  const end=chief(),corner=row()
  boundary(end,corner)
}
