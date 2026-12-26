import {Color} from 'three'
import {parcel,path,gravel} from '../../landscape/cover.js'
import {run,face,pi,sides,slate,iron,oak,trim,groundLevel,stack} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {jointedPassage} from '../../architecture/masonry/jointedPassage.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {mouldings} from '../../architecture/nearby.js'
import {red,brown,lime,stock,tile,dress,blue,green,period,os,plot,entry,houseBay,window,pipe,fence,walk} from './castlePlots.js'

const source=os+'E.A. Phipson, POX0077887 (1901). MOX City Stories 920, view of the Jolly Farmers.'
const inferred='Rear joinery, partition lines and heights estimated. Colours follow the watercolour.'
const yellow=material('render','#d6bc8e'),clay=material('tile','#ac6147'),stoneRoof='#817c6b'

function kitchen(f,i,x,w,hand){
  const u=x+hand*w*.158
  entry(f,'yard-'+i,x-hand*(w/2-.757),oak,.811,1.984,{kind:'boarded'})
  window(f,'kitchen-'+i,u,groundLevel(f,u)+1.459,.974,1.153,'casement',2,2)
}

// Three small slate cheeks on a single fall, not gables from the
// wall head. Cut back to the two short valleys behind each ridge.
function garret(f,x,id,y,pitch){
  const z=-.492,half=.886,h=y+1.42,rise=.536
  const g=face(f,x,z),draw=mouldings(g,800)
  const front=f.elevation(id,g,{width:half*2,skin:true,base:y,top:h,wall:yellow})
  window(front,'light',0,y+.731,1.157,.976,'casement',2,2)
  const end=-(h-y)/pitch,tip=end-rise/pitch
  draw(new Color('#d6bb8c'),[-half,h,0],[half,h,0],[0,h+rise,0])
  const faces=[]
  for(const k of sides){
    const u=k*half
    draw(new Color('#817865'),[u,y,0],[u,h,0],[u,h,end])
    faces.push([[u,h,.127],[u,h,end],[0,h+rise,tip],[0,h+rise,.127]])
    g.beam(u,h,.09,0,h+rise,.09,.104,oak)
  }
  roofPlanes(g,{faces,colour:stoneRoof,thickness:.074})
  g.beam(0,h+rise+.021,.161,0,h+rise+.021,tip,.11,clay)
  return {plan:[[x-half,z],[x+half,z],[x+half,end+z],[x,tip+z],[x-half,end+z]],upstand:.07}
}

function phipson(){
  // Separate the three-dormer row from the plain higher white return
  // beside it. Four first floor sashes, paired inner jambs, a blind
  // western gable and a little red roof inside the garden wall.
  const f=run(-28.61,437.29,-12.47,448.27),h=5.293,depth=8.62,rise=3.487
  const openings=[]
  const {front,rear}=streetRange({id:'castle-street/ditch/phipson',period,source,inferred,depth,
    gableEnds:sides,eaves:h,wall:yellow,roof:{rise,cover:stoneRoof}},f,()=>{})
  const pitch=2*rise/depth
  for(const [i,x] of [-6.573,-1.013,1.751].entries())
    openings.push(garret(front,x,'dormer-'+i,h+.492*pitch,pitch))
  roofPlanes(f,{wings:[{depth:depth+.254,width:f.w+.102,z:-depth/2,y:h-.127*pitch,rise:rise+.127*pitch}],
    colour:stoneRoof,openings,thickness:.1})
  // Two windows share the head of the far lintel, with a small
  // barred shop light beside the narrower of the outer doors.
  const divisions=[0,4.86,9.39,14.217,f.w]
  for(const [i,hand] of [1,-1,1,-1].entries()){
    const w=divisions[i+1]-divisions[i],x=divisions[i]+w/2-f.w/2,u=x-hand*.178*w
    entry(front,'street-'+i,x+hand*(w/2-.754),i===1?oak:green,.85,2.062)
    window(front,'room-'+i,x-.256*hand,3.983,1.048,1.451,'sash',3,4)
    window(front,'lower-'+i,u,1.501,i===2?1.612:1.193,1.484,i===2?'fixed':'sash',i===2?5:3,4)
    if(i===2)for(let j=-3;j<=3;j++)front.box(u+.187*j,1.501,.045,.025,1.469,.033,iron)
    kitchen(rear,i,-x,w,-hand)
    window(rear,'loft-'+i,-x,3.977,1.049,1.238,'casement',2,2)
  }
  front.box(0,h-.048,.079,f.w,.156,.226,iron)
  for(const k of sides){
    stack(f,k*(f.w/2-.64),h+rise-.099,-depth/2,2,red)
    pipe(front,k*(f.w/2-.134),h)
  }
  // The short building between the last eaves and the deep gable.
  const end=plot('ditch/return',[[-12.47,448.27],[-5.94,452.04],[-4.56,444.73],f.survey(f.w/2,-depth)],
    7.808,lime,{source,inferred,hip:true,pitch:.83})
  entry(end.front,'entry',1.61,blue,.978,2.213)
  for(const [i,y] of [1.633,4.095,6.659].entries())
    window(end.front,'sash-'+i,-1.007,y,1.149,1.442,'sash',3,4)
  window(end.right,'attic',.611,6.503,.918,1.345)
  window(end.rear,'landing',0,4.661,1.085,1.458)
  stack(end.s,1.933,9.363,-3.683,3,brown)
  const wallEnd=f.survey(-f.w/2,.012)
  fence([[-30.46,435.07],wallEnd],2.334,stock)
  const coal=plot('ditch/coal',[[-29.759,429.067],[-26.626,431.002],[-24.947,428.296],[-28.211,426.646]],
    2.276,brown,{cover:tile,pitch:.493,source,inferred})
  entry(coal.rear,'store',0,oak,.911,1.833,{kind:'boarded'})
  walk([-4.718,453.412],[-3.658,445.092],1.048)
}

function deep(){
  const line=run(-3.31,453.456,3.117,453.627),d=12.987,h=5.641
  const f=face(line,line.w/2,-d/2,pi/2)
  f.w=d
  const {ends,rear}=streetRange({id:'castle-street/ditch/gable',period,source,inferred,depth:line.w,
    wall:lime,eaves:h,gableEnds:sides,roof:{rise:3.292,cover:tile}},f)
  const g=ends[-1]
  for(const k of sides){
    g.beam(k*line.w/2,h+.036,.086,0,h+3.417,.086,.163,oak)
    window(g,'room-'+k,k*1.46,4.148,1.238,1.593)
    for(const y of [1.485,4.134])window(rear,'light-'+k+'-'+y,k*3.143,y,1.1,1.392)
  }
  window(g,'loft',0,6.742,1.207,1.222,'casement',3,2)
  entry(g,'door',-1.836,green,1.044,2.22,{fanlight:'square',fanHeight:.328})
  window(g,'case',.829,1.623,2.557,1.789,'fixed',4,2)
  g.box(.829,2.614,.144,2.889,.207,.487,oak)
  entry(rear,'alley',0,oak)
  window(ends[1],'rear',0,4.258,1.214,1.379)
  stack(line,.837,8.354,-7.334,3,brown)
}

// VBI 162,167–9 record the Castle Street court type, not the date
// or exact site of this inferred covered entry. The OS distinguishes
// the narrow passage and the separate service roofs behind it.
function entryCourt(){
  const f=run(3.13,454.12,9.51,454.29),h=5.526,d=6.97
  const model=building(f,{id:'castle-street/ditch/entry',width:f.w,depth:d,eaves:h,period,wall:stock,
    source:os+'Oxfordshire Buildings Index pp.41–42, VBI 162 and 167–169.',
    inferred:'Arch, joinery and court paving inferred.',roof:{rise:2.286,cover:slate}})
  const [front,back]=jointedPassage(model,f,{width:1.812,wall:stock,depth:d,eaves:h,spring:2.086,rise:.425,
    ring:{count:9,band:.196,depth:.26,scale:'medium',key:false,rows:6}})
  for(const k of sides){
    const w=(f.w-1.812)/2,x=(.906+w/2)*k
    const cheek=model.elevation('pier-'+k,face(f,x,.158),{width:w,base:-.691,top:2.535,skin:true})
    entry(cheek,'door',0,k>0?green:blue,.887,1.986)
    for(const g of [front,back])window(g,'bedroom-'+k,x,4.097,1.088,1.442)
    f.gable(k*(f.w/2-.096),h,-d/2,.192,2.286,d,stock)
  }
  roofPlanes(f,{wings:[{width:f.w+.11,depth:d+.26,y:h-.08,z:-d/2,rise:2.366}],colour:slate,thickness:.12})
  walk(f.survey(0,.822),f.survey(0,-13.11),1.391)
  const wash=plot('ditch/wash',[[7.618,441.67],[7.499,447.15],[9.76,447.21],[9.88,441.599]],3.245,brown,
    {cover:tile,pitch:.761})
  entry(wash.front,'copper',0)
  window(wash.front,'vent',-1.669,1.722,.791,.81,'fixed',2,2)
}

export function ditch(){
  phipson()
  deep()
  entryCourt()
  swan()
  gardens()
  backLane()
  bend()
}

// Returns line up with the custody wall in POX0582104, not with the
// masked prison interior on the 25-inch. AHC/10019 fig A5.1 shows
// the 1907 C-wing beyond the wall, not an elevation of these houses.
function cottages(id,outline,h,wall,doors,{cover=slate,casement=false,hip=false}={}){
  const q=plot('ditch/'+id,outline,h,wall,{cover,hip,pitch:cover===tile?.811:.666,
    source:os+'POX0582104 (1876), prison boundary only. AHC/10019 fig A5.1.'})
  const {front,rear,s}=q
  const w=front.w/doors.length,b=rear.w/doors.length
  for(const [i,k] of doors.entries()){
    const t=i+.5-doors.length/2
    houseBay(front,'house-'+i,t*w,w,h,k,casement?green:blue,{casement,pair:w>5.3})
    kitchen(rear,i,-t*b,b,-k)
    window(rear,'room-'+i,-t*b,h-1.198,1.012,1.168,'casement',2,2)
  }
  pipe(front,.149-front.w/2,h)
  front.course({y:.266,z:.009,height:.493,depth:.071,material:brown})
  const [u,v]=q.plan[2],[U,V]=q.plan[3],d=-(v+V)/2
  const station=doors.length===1?-.217*s.w:0
  stack(s,station+(u+U)/4,h+d*(cover===tile?.4:.324)-.146,-d/2,doors.length===1?2:4,brown)
  return q
}

function swan(){
  const a=[-53.25,402.51],b=[-49.61,406.18],c=[-42.71,413.55],d=[-35.57,421.19]
  const B=[-45.32,402.312],C=[-38.59,409.58]
  const first=cottages('upper',[a,b,B,[-48.946,398.06]],5.204,brown,[-1],{cover:tile})
  window(first.left,'cheek',.676,3.821,1.035,1.269,'casement',2,2)
  window(first.left,'lower',.676,1.592,1.117,1.412)
  cottages('upper-pair',[b,c,C,B],5.556,red,[1,-1])
  const end=cottages('lower-pair',[c,d,[-31.426,417.61],C],5.157,brown,[1,-1],{casement:true,cover:tile})
  window(end.right,'end',.621,3.785,.981,1.201)
  fence([[-63.91,406.02],[-54.41,416.41],[-43.53,423.46],[-41.32,428.58]],1.77,material('rubble','#b5a184'))
  const pair=cottages('swan',[[-41.32,428.58],[-30.46,435.07],[-27.555,430.53],[-38.61,423.726]],
    5.391,stock,[1,-1],{casement:true})
  window(pair.left,'flank',.862,4.052,1.064,1.388)
  window(pair.left,'ground',.227,1.616,1.701,1.134,'fixed',3,2)
  // Lamp symbol at the west entrance. Bracket and glazed four-sided
  // case inferred, carried on the brick cheek below the eaves.
  const g=face(pair.left,2.136,0)
  g.box(0,3.133,.056,.143,.911,.118,iron)
  g.beam(0,2.83,.084,0,3.565,.984,.06,iron)
  g.box(0,3.58,.603,.069,.073,1.176,iron)
  g.cyl(0,3.264,1.084,.209,.146,.47,{gas:'#f9dc95'},4)
  g.cyl(0,3.56,1.084,.027,.25,.16,iron,4)
  g.cyl(0,3.03,1.084,.165,.165,.047,iron,4)
  for(const k of sides){
    g.beam(.151*k,3.033,1.084,.217*k,3.513,1.084,.025,iron)
    g.beam(0,3.033,1.084+.151*k,0,3.513,1.084+.217*k,.025,iron)
  }
  walk([-54.419,403.986],[-37.587,421.601])
  // The path turns outside the gable, then runs between the kitchens
  // and the custody wall. Take both landings from the actual return.
  const gable=end.right
  const from=gable.survey(-gable.w/2-.982,1.064),to=gable.survey(gable.w/2+1.063,1.064)
  walk([-37.587,421.601],from)
  walk(from,to)
  path([[-37.587,421.601],from,to,[-28.594,414.744]],1.566)
}

function gardens(){
  const a=[9.524,454.29],b=[16.389,453.93],c=[27.02,452.41]
  const B=[15.95,449.066]
  cottages('pair',[a,b,B,[9.72,449.093]],5.385,brown,[1,-1],{casement:true})
  cottages('garden',[b,c,[26.47,447.67],B],5.272,stock,[-1,1],{cover:tile})
  for(const [id,outline,h,wall] of [
    ['brew',[[15.31,445.97],[15.47,440.95],[11.892,440.951],[11.702,445.94]],3.14,brown],
    ['privy',[[19.72,444.34],[19.67,440.41],[16.92,440.57],[16.942,444.31]],2.791,stock],
    ['cote',[[9.964,441.579],[9.894,439.548],[7.754,439.44],[7.654,441.589]],2.225,brown]
  ]){
    const room=plot('ditch/'+id,outline,h,wall,{pitch:.498,cover:tile})
    entry(room.front,'store',h>2.3?-.693:0,oak,.77,1.849,{kind:'boarded'})
    if(h>2.3)window(room.front,'vent',.786,1.687,.904,.764,'fixed',2,2)
  }
  walk([10.748,447.712],[10.912,439.329],1.056)
  fence([[22.9,439.28],[23.1,448.069]],1.52)
  fence([[25.51,437.59],[26.44,445.14]],1.59,stock)
  const l=[27.1,449.69],m=[34.88,447.16],r=[42.77,444.88],t=[46.79,443.76]
  const L=[24.741,442.578],M=[32.502,439.818],R=[40.714,437.579],T=[44.826,436.78]
  parcel([l,m,r,t,[48.523,449.691],[42.462,450.72],[33.013,451.003],[27.235,452.61]],gravel)
  for(const [a,b] of [[l,m],[m,r],[r,t]]){
    const f=run(...a,...b)
    walk(...sides.map(k=>f.survey(k*f.w/2,.88)),1.493)
  }
  const corner=cottages('steps',[l,m,M,L],5.786,brown,[-1,1])
  window(corner.left,'stair',-.938,3.911,.854,1.313)
  cottages('steps-east',[m,r,R,M],5.42,red,[1,-1],{cover:tile,casement:true})
  const last=cottages('end',[r,t,T,R],5.473,stock,[1])
  entry(last.right,'lane',-.969,oak,.858,1.948,{kind:'boarded'})
  window(last.right,'stair',1.19,3.76,1.19,1.375)
  for(const [p,q] of [[[30.13,434.69],[31.62,439.55]],[[35.74,431.78],[38.71,437.49]],[[39.85,429.46],[43.11,436.38]]])
    fence([p,q],1.727)
  walk([48.738,444.53],[45.743,436.83])
}

// The southern curtain kinks back from the bend, leaving a tapered
// strip of service buildings. Keep a lane on the kitchen side. The
// inset hatch is clearer than the divisions, AHC/10019 fig.7 fixes the
// prison side only. Low paired workrooms and the coal store are inferred.
function backLane(){
  const a=[46.953,431.322],b=[51.911,425.519],c=[56.639,420.602],d=[58.547,415.831]
  const A=[43.496,426.528],B=[48.674,421.316],C=[53.238,416.562],D=[55.957,413.328]
  for(const [i,outline] of [[a,b,B,A],[b,c,C,B],[c,d,D,C]].entries()){
    const h=[4.791,5.267,2.912][i]
    const q=plot('ditch/yard-'+i,outline,h,i===1?red:brown,
      {pitch:i===2?.514:.765,cover:tile,hip:i===2,source:os+'AHC/10019 fig.7.'})
    entry(q.front,'load',-1.123,oak,1.269,2.198,{kind:'boarded',paired:true})
    window(q.front,'bench',1.017,1.558,1.491,1.242,'fixed',3,3)
    if(i<2){
      for(const k of sides)window(q.front,'loft-'+k,1.543*k,h-1.137,1.189,1.176,'casement',2,2)
      pipe(q.front,q.s.w/2-.146,h)
    }
    if(!i)window(q.left,'end',.064,2.465,1.499,1.671,'casement',3,3)
  }
  path([[45.743,436.83],[48.841,431.226],[55.036,425.179],[58.163,420.799]],1.712)
}

function bend(){
  const c=[61.38,431.86],C=[56.863,426.861]
  const row=cottages('bend',[[49.91,442.73],c,C,[46.68,436.99]],5.873,stock,[1,-1,-1,1],{casement:true})
  // The dotted kerb and the first shops diverge. Leave the triangular
  // apron open on both approaches, with a flagged walk at the doors.
  parcel([[48.651,443.206],[60.694,431.032],[71.527,414.885],[73.509,417.64],
    [68.402,425.792],[61.275,437.069],[56.129,446.378],[50.231,447.716]],gravel)
  walk(...sides.map(k=>row.front.survey(k*(row.front.w/2-.241),.943)),1.625)
  window(row.left,'side',0,4.381,1.192,1.363)
  window(row.left,'lower',.431,1.587,1.396,1.255)
  // A taller pair of shops between the bend and the tower. The last
  // plot runs back to the diagonal, leaving a way in beside the office.
  const shops=plot('ditch/shops',[c,[71.433,414.974],[63.323,407.728],C],8.251,brown,{pitch:.568,hip:true})
  const f=shops.front,w=f.w/3
  walk(...sides.map(k=>f.survey(k*(f.w/2-.097),1.265)),1.043)
  for(const [i,tint,hand] of [[-1,green,1],[0,oak,-1],[1,blue,0]]){
    f.shop({id:'case-'+i,x:w*i,width:w-.084,entry:hand,tint,lights:3,trade:i===1?'paper':undefined})
    for(const y of [4.988,7.087])for(const k of sides)
      window(f,'room-'+i+'-'+k+'-'+y,w*i+k*1.312,y,1.077,1.483,'sash',2,4)
    const x=-i*shops.rear.w/3
    entry(shops.rear,'service-'+i,x)
    window(shops.rear,'yard-'+i,x,5.674,1.141,1.638)
  }
  stack(f,1.416,10.652,-4.765,4,red)
  pipe(f,-f.w/2+.106,8.165)
}
