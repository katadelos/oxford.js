import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {material} from '../../architecture/materials.js'
import {face,pitch,run,sides,pi,gradedSill,iron,oak} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {registerWindow} from '../../architecture/windows/registers.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {hippedRange} from '../../architecture/hipped.js'
import {boundary} from './ducklington.js'
import {hedge,timber} from './minsterMeadows.js'

const ash=material('rubble','#b9aa90'),dress=material('ashlar','#d0bea1')
const chalk=material('paint','#dad4be'),slab='#78756b',thatch='#988363',tile='#926550'

// SP3111. Doors, window sizes and uses within the holdings are
// estimates except where the listing gives a count or position.
function range(name,line,depth,eaves,rise,options={}){
  const {cover=slab,frame=run(...line),source='OS 25 inch SP3111, Little Minster',
    inferred='Doors, window sizes and agricultural uses',ends=sides,roof}=options
  let profile
  const built=streetRange({id:'minster-lovell/little/'+name,depth,eaves,period:1905,source,inferred,
    wall:ash,roof:{rise,cover},gableEnds:ends},frame,roof?(_,spec)=>{profile=spec}:undefined)
  if(roof)roof(frame,profile,built.model)
  return built
}

function casement(f,id,x,y,lights=2,h=1.058){
  const width=lights*.446+.128
  f.opening({id,x,y,kind:'casement',width,height:h,lights,rows:3,trim:chalk,sill:dress})
  f.box(x,y+h/2+.098,.017,width+.363,.178,.159,oak)
}

function entry(f,id,x,width=.963,head=2.098,paint=oak){
  const sill=gradedSill(f,x,width,.087)
  f.door({id,x,kind:'boarded',paint,trim:'#69533b',width,sill,height:head-sill,paired:width>1.4})
  f.box(x,sill-.172,.169,width+.226,.327,.458,dress)
  f.box(x,head+.098,.031,width+.352,.182,.169,oak)
}

function yard(id,line,d,h,r,doors,cover=slab,loft=false){
  const {front,ends}=range(id,line,d,h,r,{cover,ends:loft?[1]:[]})
  for(const [i,[x,w]] of doors.entries())entry(front,'leaf-'+i,x,w,Math.min(h-.422,w>1.51?3.4:2.025))
  if(loft){
    const g=ends[1]
    entry(g,'load',0,1.267,Math.min(2.15,h-.47))
    g.opening({id:'hay',kind:'fixed',x:0,y:h+.235,width:1.247,height:1.388,
      lights:2,rows:1,trim:material('wood',oak)})
    g.box(0,h+1.092,.385,.172,.154,1.071,oak)
    g.cyl(0,h+.989,.814,.114,.114,.059,iron,8,pi/2)
  }
  return front
}

// The paired and linked triple flues at the manor bear on broad
// shoulders. No cylindrical pots on the earlier shafts.
function chimney(f,x,z,ridge,n=2,linked=false){
  const w=n*.463+.143
  f.box(x,ridge-.619,z,w,2.25,.78,ash)
  f.box(x,ridge+.47,z,w+.101,.156,.867,dress)
  if(linked){
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*.463
      f.box(u,ridge+1.181,z,.412,1.343,.542,dress)
      f.box(u,ridge+1.878,z,.463,.144,.638,dress)
      f.box(u,ridge+1.956,z,.204,.018,.287,iron)
    }
    f.box(x,ridge+1.169,z,w-.214,1.28,.197,dress)
    f.box(x,ridge+1.729,z,w-.069,.146,.622,dress)
  }else{
    f.box(x,ridge+.966,z,w-.039,.892,.747,ash)
    f.box(x,ridge+1.414,z,w+.169,.182,.874,dress)
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*.463
      f.cyl(u,ridge+1.756,z,.119,.159,.534,'#926550',10)
      f.cyl(u,ridge+2.037,z,.151,.158,.116,'#845845',10)
    }
  }
  f.flue(x,ridge+(linked?1.96:2.094),z)
  return {plan:roofFootprint({x,z,width:w,depth:.78}),apron:.142,upstand:.137}
}

// Roof-plane dormer. The cheek runs back to the slate pitch. Its
// eaves set both the valley foot and the short horizontal soffit.
function dormers(xs,h,depth,rise,stacks){
  return (f,{width},model)=>{
    const wings=[{width:width+.138,depth:depth+.212,y:h,z:-depth/2,rise}]
    for(const x of xs){
      const w=1.448,b=h+.174,v=h+1.292,z=-.158,r=.829
      const g=face(f,x,z)
      gableFace(g,{width:w,base:b,eaves:v,rise:r,wall:ash})
      const end=model.elevation('dormer-'+x,g,{width:w,base:b,top:v+r})
      casement(end,'light',0,h+.712,2,.853)
      const back=depth/2+z,foot=(depth/2+.106)*(v-h)/rise+z-.106
      wings.push({x,width:back+.119,depth:w+.146,z:z-back/2+.059,y:v,rise:r,yaw:pi/2})
      for(const k of sides){
        g.box(k*(w/2-.072),(v+b)/2,-foot/2,.144,v-b,foot,ash)
        g.beam(k*(w/2+.027),v,.071,0,v+r+.039,.071,.099,slab)
      }
    }
    const openings=stacks.map(([x,n])=>chimney(f,x,-depth/2,h+rise,n))
    roofPlanes(f,{wings,openings,thickness:.117,colour:slab})
  }
}

// NHLE 1053468. The substantial surviving upper row is 2,4,4 lights.
// The 25-inch plan (155) ends much sooner on the left than the modern
// six-window elevation. Carry the earlier rear wing round the stair
// angle, keeping the courtyard in front of it open towards the barn.
function manor(){
  const source='OS SP3111 plot 155, NHLE 1053468, WODC Minster Lovell p.3'
  const frame=run(-19712.02,-4990.37,-19723.46,-4999.01),w=frame.w,d=8.39,h=5.68,rise=3.79
  const roof=(s,{width})=>{
    const openings=[[-6.204,2],[-1.497,3],[6.188,2]].map(([x,n])=>chimney(s,x,-d/2,h+rise,n,true))
    const wings=[{width:width+.133,depth:d+.219,z:-d/2,y:h,rise},
      {x:-3.861,z:-9.739,y:5.41,width:9.636,depth:6.197,rise:3.32,yaw:pi/2}]
    roofPlanes(s,{wings,openings,colour:slab,thickness:.12})
  }
  const {front,rear,ends}=range('old-manor',null,d,h,rise,{frame,roof,source,
    inferred:'Pre-restoration doorway, lower openings, stack intervals and stair heights'})
  for(const [i,[x,n]] of [[-5.147,3],[-1.937,2],[1.328,4],[5.147,4]].entries()){
    registerWindow(front,{id:'upper-'+i,x,base:3.785,width:.472*n+.158,groups:[n],
      rows:[{head:5.072,device:'quarries',pitch:.159}],glass:'#495452',bar:.094,
      colours:{pale:'#d6c4a4',bed:'#b6a184',deep:'#998865'}})
    if(i!==1)stoneLight(front,'lower-'+i,x,1.559,n*.524+.135,1.439,n,0,{trim:dress})
  }
  front.course({height:.366,y:.198,depth:.214,material:dress})
  const level=gradedSill(front,-1.937,1.567,.146)
  historicDoor(front,{id:'entry',x:-1.937,sill:level,width:1.198,height:2.226,
    head:'square',hardware:'strap',boards:8,trim:dress.tint})
  front.box(-1.937,level-.172,.232,1.712,.326,.615,dress)
  front.box(-1.937,level+2.475,.195,1.913,.154,.684,dress)
  for(const k of sides)front.box(-1.937+k*.717,level+2.292,.143,.198,.31,.426,dress)
  for(const y of [1.622,4.198]){
    stoneLight(rear,'room-'+y,-4.395,y,1.446,1.161,3,0)
    stoneLight(ends[-1],'room-'+y,-1.877,y,1.219,1.164,2,0)
  }
  const wing=face(frame,-.89,-11.403,pi/2)
  wing.w=6.026
  const service=range('manor-wing',null,5.945,5.41,3.32,{frame:wing,source,ends:[1],roof:()=>{}})
  for(const y of [1.45,4.069]){
    stoneLight(service.rear,'room-'+y,0,y,1.438,1.188,3,0)
    stoneLight(service.ends[1],'yard-'+y,0,y,1.032,1.192,2,0)
  }
  entry(service.front,'service',1.527)
  const stair=face(frame,.658,-11.167,pi)
  stair.w=3.104
  const tower=hippedRange({id:'minster-lovell/little/manor-stair',period:1905,source,wall:ash,depth:2.778,
    inferred:'Re-entrant angle, landing levels and cap',eaves:6.115,roof:{cover:slab,rise:1.339}},stair)
  for(const y of [1.387,3.547,5.014])stoneLight(tower.front,'landing-'+y,0,y,.512,.859,1,0)
  // A C18 one-storey end, its two-light dormer above door and window.
  const right=face(frame,w/2+3.327,-1.058)
  right.w=6.654
  const extension=range('manor-end',null,6.932,3.112,2.921,{frame:right,source,
    roof:dormers([0],3.112,6.932,2.921,[]),ends:[1]})
  entry(extension.front,'door',-1.599,1.039,2.112)
  casement(extension.front,'room',1.167,1.468,3,1.246)
  casement(extension.ends[1],'end',-.491,1.466)
  casement(extension.rear,'service',.939,1.579)
  path([[-19694,-4987],[-19701,-4976],[-19707,-4981],front.survey(-1.937,3.136),front.survey(-1.937,.33)],2.171)
  parcel([front.survey(-6.37,.36),front.survey(8.59,.36),front.survey(8.67,10.21),front.survey(-6.41,10.21)],lawn)
}

// NHLE 1200449. Seven bays including the opposing threshing doors,
// the rear doorway in a hipped midstrey. The three-bay continuation
// is the cart shed before the garage doors and C20 mullioned windows.
function manorBarn(){
  const source='OS SP3111 plot 157, NHLE 1200449'
  const frame=run(-19682.55,-5020.73,-19668.85,-5005.14),d=6.322,h=4.545
  const roof=(f,{width})=>roofPlanes(f,{wings:[{width:width+.17,y:h,z:-d/2,depth:d+.214,rise:3.514},
    {width:6.393,depth:4.937,z:-6.994,y:3.917,rise:2.565,yaw:pi/2,hip:[0,1.691]}],
    colour:slab,thickness:.139})
  const {front,rear,ends}=range('manor-barn',null,d,h,3.514,{frame,source,roof})
  entry(front,'thresh',0,3.367,3.963)
  for(const k of sides){
    for(const [x,y] of [[4.383,2.04],[7.752,2.04],[6.114,3.594]]){
      for(const p of [front,rear])p.opening({id:'vent-'+k*x,x:k*x,y,kind:'fixed',
        width:.167,height:.792,lights:1,rows:1,trim:ash,sill:dress})
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
    const x=(i-(3-j)/2)*.466,y=5.124+j*.526
    ends[-1].opening({id:'nest-'+j+'-'+i,x,y,width:.219,height:.24,kind:'fixed',lights:1,rows:1,trim:ash})
    ends[-1].box(x,y-.159,.093,.331,.061,.267,dress)
  }
  const porch=face(frame,0,-10.039,pi)
  porch.w=4.713
  const mid=range('midstrey',null,3.717,3.917,2.565,{frame:porch,source,ends:[],roof:()=>{}})
  entry(mid.front,'thresh',0,3.374,3.489)
  cartLodge(frame,source)
  yard('manor-store',[-19661.91,-5022.77,-19657.93,-5018.17],4.884,2.562,1.642,[[0,1.655]])
  yard('manor-shelter',[-19699,-4994,-19692.5,-4988.2],5.37,2.613,1.761,[[-1.271,1.183],[1.446,1.167]])
  // OS 157 has a hard line along the approach to the old barn,
  // broken between the yard and the track to Cot Farm.
  boundary([[-19655.96,-4990.97],[-19649.89,-4984.93],[-19643.49,-4978.77],
    [-19636.39,-4971.94],[-19633.13,-4968.63]],1.17)
  boundary([[-19699,-4994],[-19702.44,-4989.37],[-19705.16,-4984.89]],.853)
  path([[-19685,-4996],[-19678,-5000],front.survey(0,1.92),front.survey(0,.34)],3.145)
  path([[-19678,-5000],[-19668,-4995],[-19668,-4984]],2.621)
}

// The three bays run on from the barn but have an open front, on
// posts and pads. Keep an earth floor under the ties and knee braces.
function cartLodge(parent,source){
  const width=17.015,depth=6.018,h=3.487
  const f=face(parent,(parent.w+width)/2,-.101)
  f.w=width
  const model=building(f,{id:'minster-lovell/little/manor-carts',period:1905,source,
    inferred:'Cart openings, tie heights, boarding',width,depth,eaves:h,wall:ash})
  f.footprint(0,-depth/2,width,depth)
  const front=model.elevation('front',f)
  f.box(0,1.113,-depth+.196,width,4.747,.392,ash)
  f.obstacle(0,-depth+.196,width,.392)
  for(const k of sides){
    f.box(k*(width/2-.187),1.113,-depth/2,.374,4.747,depth,ash)
    f.obstacle(k*(width/2-.187),-depth/2,.374,depth)
  }
  const bay=(width-.55)/3
  for(let j=0;j<=3;j++){
    const x=(j-1.5)*bay
    f.box(x,.041,-.198,.394,.738,.39,dress)
    f.box(x,1.856,-.198,.239,2.94,.267,oak)
    f.obstacle(x,-.198,.394,.39)
    f.box(x,h-.127,-depth/2,.223,.237,depth,oak)
    for(const k of sides)if((j+k)>=0&&(j+k)<=3)f.beam(x,2.226,-.191,x+k*.878,h-.35,-.191,.153,oak)
    if(j<3)front.part('cart-'+j,{kind:'passage',x:x+bay/2,y:1.53,width:bay-.394,height:3.06})
  }
  f.box(0,h-.22,-.185,width,.286,.252,oak)
  pitch(f,0,h,-depth/2,width,depth,2.831,slab,ash,[1])
  parcel([f.point(-width/2,-depth),f.point(width/2,-depth),f.point(width/2,4),f.point(-width/2,4)],gravel)
}

function cotFarm(){
  // Plot 158. Court faces the long threshing barn. A compact square
  // of pens in the angle at the north end and an open way south.
  const line=[-19568.6,-5142.5,-19573.6,-5125.3]
  const {front,rear,ends}=range('cot-farm',line,7.65,5.11,3.03)
  for(const x of [-7.879,2.431,7.803])chimney(front,x,-3.825,8.14,x>2.5?1:2)
  entry(front,'door',-.839,1.047,2.169,'#4e5744')
  for(const [j,[x,n]] of [[-6.574,3],[-3.468,2],[2.048,3],[6.23,2]].entries()){
    casement(front,'yard-'+j,x,1.51,n,1.209)
    casement(front,'bedroom-'+j,x,4.024,n,1.079)
    if(j!==1)casement(rear,'chamber-'+j,-x,4.026,2,1.059)
  }
  entry(rear,'garden',1.291)
  casement(rear,'kitchen',5.217,1.58,3,1.014)
  casement(rear,'larder',-4.07,1.637,2,.782)
  casement(ends[1],'south',.816,1.558)
  const barn=yard('cot-barn',[-19592.41,-5107.55,-19586.97,-5128.95],6.347,4.39,3.338,
    [[-7.754,1.067],[.616,3.768],[7.652,1.575]],slab,true)
  for(const x of [-5.254,-3.276,4.72])barn.opening({id:'air-'+x,kind:'fixed',x,y:2.345,
    width:.181,height:.826,lights:1,rows:1,trim:ash})
  yard('cot-mews',[-19585.3,-5147.5,-19570.98,-5141.56],3.225,2.913,1.611,
    [[-4.89,2.617],[.832,1.097],[4.932,1.197]])
  yard('cot-pens',[-19581.21,-5127.22,-19579.93,-5132.621],4.68,2.238,1.368,[[-1.55,1.17],[1.19,1.255]],tile)
  yard('cot-granary',[-19610.15,-5135.26,-19603.69,-5132.94],4.076,2.733,1.893,[[.47,1.576]])
  parcel([[-19589,-5136],[-19584,-5145],[-19568,-5139],[-19574,-5124],[-19588,-5123]],gravel)
  path([[-19599,-5139],[-19589,-5136],[-19582,-5135],front.survey(-.839,.285)],2.985)
  path([[-19580,-5135],[-19578,-5129],[-19582.41,-5121.54],barn.survey(.616,.299)],2.245)
  boundary([[-19570.79,-5146.1],[-19564,-5144.76],[-19556.4,-5141.8],[-19550,-5138.7]],1.05)
}

function laneFarm(){
  // Enclosure 154. Small rear wing set in from the east corner,
  // shallow projecting porch. The W is on the lane side of the yard.
  const {front,rear,ends}=range('lane-house',[-19579.56,-4939.22,-19569.6,-4939.22],6.71,4.679,2.94)
  chimney(front,4.111,-3.355,7.609,2)
  chimney(front,-4.19,-3.355,7.609,1)
  casement(front,'hearth',3.102,1.448,3,1.115)
  casement(front,'room',-3.165,1.451,2,1.108)
  for(const x of [-3.165,0,3.102])casement(front,'up-'+x,x,3.726,x===0?1:2,.986)
  entry(rear,'back',-.713)
  casement(rear,'pantry',2.961,1.63)
  casement(rear,'stair',-3.42,2.657,1)
  casement(ends[-1],'lane',1.11,1.551)
  const frame=face(front,-.471,2.142)
  frame.w=2.785
  const porch=range('lane-porch',null,2.142,2.529,1.253,{frame,ends:[],
    roof:f=>pitch(face(f,0,-1.071,pi/2),0,2.529,0,2.142,2.785,1.253,slab,ash,[-1])})
  entry(porch.front,'entry',0)
  const end=face(front,6.426,-.18)
  end.w=2.892
  const wing=range('lane-kitchen',null,3.728,2.658,1.439,{frame:end,ends:[1]})
  casement(wing.front,'garden',0,1.451)
  entry(wing.ends[1],'entry',0)
  yard('lane-cart',[-19565.72,-4943.49,-19560.85,-4943.58],4.053,2.789,1.924,[[.263,2.392]])
  yard('lane-stable',[-19586.4,-4831.61,-19571.26,-4831.11],5.153,3.481,2.688,
    [[-5.254,1.089],[-1.65,1.089],[4.29,2.925]],slab,true)
  yard('lane-barn',[-19568.69,-4837.16,-19562.91,-4845.18],4.858,2.783,2.126,[[1.426,2.841]])
  yard('lane-hut',[-19580.61,-4853.4,-19575.31,-4850.91],3.174,2.346,1.282,[[.44,1.122]],tile)
  path([[-19596,-4913],[-19581,-4924],porch.front.survey(0,.41)],2.25)
}

function barnHouse(){
  // NHLE 1200443. Irregular four-window front, door left of centre
  // under a timber head and two gabled dormers. Leave off C20 hood.
  // The seam with the remaining cottages is approximate on OS 104.
  const line=[-19608.28,-4772.86,-19600.7,-4784.56]
  const {front,rear,ends}=range('barn-house',line,5.65,4.647,2.86,{
    source:'OS SP3111 plot 104, NHLE 1200443',inferred:'Dormer division, return, rear wing and seam',
    roof:dormers([-4.069,3.512],4.647,5.65,2.86,[[-1.272,2]])})
  entry(front,'door',-1.048,.934,2.059,'#464b41')
  for(const [j,[x,n]] of [[-5.254,2],[-3.103,3],[1.381,3],[4.908,3]].entries()){
    casement(front,'lower-'+j,x,1.324,n,1.013)
    casement(front,'upper-'+j,x,3.694,n,.979)
  }
  casement(ends[1],'end',-.817,1.445,2)
  for(const x of [-4.385,.212]){
    casement(rear,'rear-'+x,x,1.466)
    casement(rear,'up-'+x,x,3.698)
  }
  const wing=face(front,-3.96,-9.635,pi)
  wing.w=3.584
  const service=range('barn-kitchen',null,3.985,2.689,1.627,{frame:wing,ends:[],
    roof:f=>pitch(face(f,0,-1.9925,pi/2),0,2.689,0,3.985,3.584,1.627,slab,ash,[-1])})
  entry(service.front,'service',.58)
  casement(service.front,'dairy',-.769,1.462,1)
  // Long narrow cottages on the same boundary, lower at the seam.
  const pair=range('barn-cottages',[-19617.35,-4758.86,...line.slice(0,2)],4.818,4.032,2.706,{ends:[-1]})
  for(const [i,x] of [-4.559,4.103].entries()){
    const k=i?1:-1
    entry(pair.front,'leaf-'+i,x-k*1.701,.916,1.951)
    casement(pair.front,'kitchen-'+i,x+k*.739,1.27,3,.99)
    casement(pair.front,'up-'+i,x+k*.739,3.182,2,.844)
    casement(pair.rear,'yard-'+i,-x,1.402,2,.999)
    casement(pair.rear,'room-'+i,-x,3.186,2,.852)
    chimney(pair.front,k*7.637,-2.409,6.739,1)
  }
  pair.front.box(.013,2.712,-2.41,.076,7.879,4.891,dress)
  boundary([[-19645,-4751.07],[-19648,-4753],[-19644.49,-4758.35],[-19638,-4768.27]],1.158)
  yard('barn-oxen',[-19632.4,-4748.26,-19642.45,-4754.88],4.052,3.147,2.016,[[-2.524,2.691],[2.91,1.327]])
  yard('barn-cart',[-19626.84,-4743.3,-19632.912,-4747.282],4.846,3.258,2.446,[[0,3.041]])
  yard('barn-pens',[-19606.91,-4766.61,-19604.31,-4770.44],4.216,2.24,1.517,[[0,1.077]],tile)
  path([[-19594,-4778],[-19599,-4777],front.survey(-1.048,.357)],1.487)
}

function southCourt(){
  // 105. Two buildings across the raking path into 104. The long
  // range has a lower transverse store at the end next to the lane.
  const {front,rear,ends}=range('south-house',[-19587.16,-4753.8,-19594.068,-4752.17],5.811,4.361,2.731)
  entry(front,'door',-1.601)
  casement(front,'room',1.521,1.408,3)
  casement(front,'upper',1.611,3.514,2,.946)
  casement(front,'stair',-1.53,3.442,1,.809)
  casement(ends[-1],'gable',0,1.452)
  chimney(front,2.573,-2.905,7.092,1)
  entry(rear,'yard',1.73)
  casement(rear,'yard-light',-1.353,1.563)
  const frame=face(front,8.231,0)
  frame.w=9.363
  const store=range('south-stalls',null,5.815,2.755,2.331,{frame,ends:[1]})
  entry(store.front,'cart',-1.898,2.729,2.32)
  entry(store.front,'stall',2.571)
  const thatched=range('south-thatch',[-19605.68,-4742.13,-19608.83,-4754.61],5.536,4.213,3.094,{
    cover:thatch,roof:(f,{width,depth,eaves:y,rise})=>{
      for(const k of sides){
        const slope=Math.atan2(2*rise,depth)
        f.box(0,y+rise/2,-depth/2+k*depth/4,width+.729,.392,Math.hypot(rise,depth/2)+.795,thatch,0,0,k*slope)
        f.cyl(0,y-.187,-depth/2+k*(depth/2+.209),.217,.217,width+.711,'#8d7958',8,pi/2)
      }
      f.cyl(0,y+rise+.086,-depth/2,.322,.322,width+.677,'#776345',10,pi/2)
    }})
  entry(thatched.front,'door',.511,.981,1.984)
  for(const k of sides){
    casement(thatched.front,'light-'+k,k*3.504,1.418,3,1.03)
    casement(thatched.front,'upper-'+k,k*3.504,3.182,2,.912)
    casement(thatched.rear,'garden-'+k,k*3.762,1.463)
  }
  chimney(thatched.front,-5.247,-2.768,7.307,2)
  yard('south-barn',[-19605.18,-4741.93,-19615.112,-4739.61],5.519,2.741,1.917,[[1.025,2.584]])
  yard('south-hut',[-19590,-4731,-19586.6,-4732],4.23,2.087,1.697,[[0,.985]],tile)
}

// 109 on the school branch. Twin doors against a common division
// and a single hearth on each gable. Individual windows inferred.
function schoolRow(){
  const {front,rear,ends}=range('school-pair',[-19465,-4700.6,-19452.2,-4694.2],4.6,3.963,2.45)
  for(const k of sides){
    entry(front,'door-'+k,k*1.821,.89,1.979)
    casement(front,'room-'+k,k*4.809,1.392,3,1.136)
    casement(front,'upper-'+k,k*4.809,3.183,2,.809)
    casement(front,'stair-'+k,k*1.789,3.116,1,.75)
    entry(rear,'door-'+k,k*2.176,.891,1.986)
    casement(rear,'room-'+k,k*4.563,1.387)
    casement(ends[k],'end',.492,3.04,1,.821)
    chimney(front,k*6.365,-2.3,6.413,1)
    path([front.survey(k*1.821,.241),front.survey(k*1.821,4.673),[-19462,-4680]],1.344)
  }
  yard('school-store',[-19458.5,-4689.8,-19451.3,-4686.3],4.31,2.598,1.426,[[-1.47,1.17],[1.688,.989]])
  yard('lime-yard',[-19444.7,-4649.9,-19448.9,-4638],4.68,2.78,2.25,[[2.153,2.173],[-2.919,.966]])
}

export function littleMinster(g){
  manor()
  manorBarn()
  hedge(g,[[-19741,-5001],[-19773,-4943],[-19735,-4920],[-19701,-4966]])
  hedge(g,[[-19666,-4987],[-19630,-4953],[-19626,-4949]])
  cotFarm()
  // 158. Carry the bend round the north corner of the granary
  // before descending towards the long orchard in 156.
  path([[-19598,-5144],[-19605,-5142.8],[-19610,-5140.8],[-19623,-5133],
    [-19657,-5111],[-19692,-5096],[-19722,-5077],[-19771,-4992]],2.73)
  hedge(g,[[-19564,-5146],[-19551,-5141],[-19564,-5095],[-19593,-5105]])
  hedge(g,[[-19608,-5121],[-19618,-5045],[-19628,-4973]],1.14,'laid')
  timber(g,[
    [-19618,-5098,12.2,'pine'],[-19614,-5109,12.7,'pine'],[-19624,-5115,10.3,'pine'],
    [-19625,-4980,13.17,'pine'],[-19635,-4976,11.94,'pine'],[-19641,-4977,10.23,'pine']
  ])
  laneFarm()
  path([[-19593,-4824],[-19580,-4828],[-19566,-4835]],2.5)
  hedge(g,[[-19573,-4898],[-19582,-4862],[-19559,-4846],[-19569,-4800],[-19590,-4807]])
  hedge(g,[[-19593,-4895],[-19599,-4830],[-19605,-4798]])
  barnHouse()
  southCourt()
  schoolRow()
  boundary([[-19619.36,-4759.5],[-19623.39,-4754.5],[-19626.64,-4750.45]],1.08)
  boundary([[-19618.11,-4756.813],[-19621.81,-4752.21],[-19626.03,-4745.52]],.973)
  path([[-19599,-4773],[-19608,-4764],[-19619.62,-4752.73],[-19623.95,-4745.27]],2.98)
  path([[-19579,-4743],[-19594,-4741],[-19605,-4744]],2.39)
  hedge(g,[[-19642,-4803],[-19657,-4777],[-19651,-4753],[-19623,-4738]])
  hedge(g,[[-19635,-4735],[-19609,-4720],[-19569,-4726]])
  hedge(g,[[-19589,-4800],[-19588,-4773],[-19582,-4765],[-19572,-4752],[-19564,-4742],[-19555,-4717]])
  hedge(g,[[-19563,-4716],[-19548,-4679],[-19506,-4561],[-19497,-4525]])
  hedge(g,[[-19526,-4661],[-19482,-4669],[-19452,-4665]])
  timber(g,[
    [-19653,-4800,9,'elm'],[-19668,-5017,8.4,'ash'],[-19681,-4953,13.2,'oak'],
    [-19722,-4976,8.9,'ash'],[-19723,-4939,14.2,'elm'],[-19631,-4920,11.9,'ash'],
    [-19628,-4832,12.1,'maple'],[-19601,-4769,8.67,'elm'],[-19587,-4739,6.8,'maple'],
    [-19529,-4711,8.11,'ash'],[-19492,-4694,9.2,'elm'],[-19474,-4662,9.63,'maple'],
    [-19590,-4805,11.7,'ash'],[-19579,-4890,7.31,'ash'],[-19544,-4645,11.1,'elm'],
    [-19563,-4698,12,'ash'],[-19499,-4533,9.37,'ash']
  ])
}
