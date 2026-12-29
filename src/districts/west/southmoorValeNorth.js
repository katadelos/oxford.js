import {withSite} from '../../core/site.js'
import {mixedTree} from '../../landscape/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {run,face,sides,pitch,gradedSill,brickHead,slate,iron} from '../../architecture/range.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {roundel,cuspedHead} from '../../architecture/gothic/tracery.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {mouldings} from '../../architecture/nearby.js'
import {reliefColour} from '../../architecture/materials.js'
import {clay,gravel,lawn,parcel,path} from '../../landscape/cover.js'
import {range as publicHouse,taproom,rubble,dress,washed,red,stoneSlates,boards} from './standlakeFabric.js'
import {boundary,gate} from './standlakeWalls.js'
import {light,entry,chimney} from './astonLanes.js'
import {doors} from './hardwickRanges.js'

// 1911. OS 25-inch County Series, NLS Oxfordshire and Berkshire mosaics.
// Use the hatching for plans and the EA 1 m composite DSM less DTM for
// surviving roof sections. Unlisted ranges borrow Aston's construction.
// Farm uses, partitions and unsourced openings are provisional throughout.
const shifford='OS SP3701, Old Shifford'
const chimneyFarm='OS SP3500, Chimney'
const meadow='OS SP3301, Meadow Farm'
const trout='OS SP3300, Tadpole 372–374'
const estimate='Height, covering, openings and use estimated from Aston and Standlake'
function range(id,source,line,depth,eaves,rise,{wall=rubble,cover=stoneSlates,hip=false,
    inferred=estimate,workroom}={}){
  const f=Array.isArray(line)?run(...line):line
  return streetRange({id,source,period:1911,inferred,wall,depth,eaves,gableEnds:sides,
    roof:{rise,cover,kind:hip?'hipped':'pitched'},workroom},f)
}

function cottage(id,source,line,d,h,bays,flues,{wall,cover,back=[],rise=d*.42}={}){
  const {front:f,rear:g,ends}=range(id,source,line,d,h,rise,{wall,cover})
  for(const [x,n,up=n] of bays){
    if(n)light(f,'room-'+x,x,1.31,n*.51,1.12,n)
    else{
      entry(f,'door-'+x,x)
      path([f.survey(x,.03),f.survey(x,1.86)],1.2)
    }
    if(up)light(f,'bed-'+x,x,h-.93,up*.47,.99,up)
  }
  for(const x of back){
    light(g,'kitchen-'+x,x,1.35,1.1,1.08)
    light(g,'upper-'+x,x,h-.99,.92,.96)
  }
  for(const x of flues)chimney(f,x,h+rise,-d/2)
  return {front:f,rear:g,ends}
}

// Folded leaves and opposing cuts at the threshing floor. The side walls
// stop at the returns and the obstacle split follows the open jambs.
function barn(id,source,line,d,h,stations,{through,cover=stoneSlates,vents=[]}={}){
  const f=run(...line)
  const {front,rear,ends}=range(id,source,f,d,h,d*.415,{cover,
    workroom:{openRoof:true,level:f.datum,ceiling:h}})
  for(const side of [front,rear]){
    let left=-f.w/2
    side.walk=(x,w)=>{
      const right=x-w/2
      side.obstacle((left+right)/2,-.09,right-left,.18)
      left=x+w/2
    }
    for(const [x,w] of stations){
      if(side===rear&&x!==through)continue
      const u=side===front?x:-x
      if(w>1.6)doors(side,'cart-'+x,u,w,h-.36)
      else entry(side,'stall-'+x,u,w,Math.min(1.97,h-.39),boards)
    }
    side.walk(f.w/2,0)
    for(const x of vents){
      const u=side===front?x:-x
      side.aperture({x:u,width:.15,base:h-1.36,top:h-.56,part:'vent-'+x})
      side.box(u,h-.48,-.025,.37,.15,.24,dress)
    }
  }
  for(const k of sides)ends[k].obstacle(0,-.09,d,.18)
  const n=Math.ceil(f.w/4.55)
  for(let i=1;i<n;i++){
    const x=f.w*(i/n-.5)
    f.box(x,h-.11,-d/2,.18,.21,d,boards)
    for(const k of sides)f.beam(x,h,-d/2+k*(d/2-.22),x,h+d*.394,-d/2,.162,boards)
  }
  parcel([f.survey(-f.w/2,0),f.survey(f.w/2,0),f.survey(f.w/2,-d),f.survey(-f.w/2,-d)],clay)
}

// NHLE 1284386, J. Clarke's St Mary's of 1863. Shifford_StMary_SE.JPG
// confirms the cross in the round window, the offset on axis and the
// little bell gable beyond the nave. Cut each of the four lights separately.
const pale=reliefColour('#d6c6a6','ashlar'),stone=reliefColour('#b7a78d','rubble')
const glaze=reliefColour('#3e4f53','glass')
function eastEye(f){
  const y=5.45,r=1.04
  f.aperture({width:2*r,base:y-r,top:y+r,part:'east-eye'})
  f.part('east-eye',{kind:'roundel',x:0,y,width:2*r,height:2*r})
  const draw=mouldings(f,800),trace=stoneTrace(draw),glass=stoneTrace(glassFaces(f,801))
  const edge=roundel(0,y,r-.01),holes=[]
  for(const x of sides)for(const k of sides)holes.push(roundel(x*.363,y+k*.363,.291,4))
  trace.plane(stone,0,[[-r,y-r],[r,y-r],[r,y+r],[-r,y+r]],[edge])
  trace.plane(pale,.027,edge,holes)
  section([...edge,edge[0]],[[-.121,-.03],[-.121,.087],[-.046,.105],[.012,.043],[.012,.02]],
    (...p)=>draw(pale,...p))
  for(const hole of holes){
    const inner=insetContour(hole,.025)
    trace.bevel(pale,hole,.027,inner,-.036)
    trace.bevel(stone,inner,-.036,inner,-.126)
    glass.plane(glaze,-.126,inner)
  }
  f.box(0,y,.051,.107,1.87,.064,dress)
  f.box(0,y,.051,1.87,.107,.064,dress)
}

function bells(f){
  const p=face(f,0,.27),trace=stoneTrace(mouldings(p,1250)),base=8.5
  const slab=[[-1.15,base],[1.15,base],[1.15,10.81],[0,12.16],[-1.15,10.81]]
  const cuts=sides.map(k=>[[k*.497-.355,9.02],...cuspedHead(k*.497,10.01,.355,.632),[k*.497+.355,9.02]])
  trace.plane(pale,0,slab,cuts)
  trace.plane(stone,-.57,slab,cuts)
  trace.bevel(stone,slab,0,slab,-.57)
  for(const cut of cuts)trace.bevel(pale,cut,0,cut,-.57)
  p.box(0,base-.08,-.286,2.41,.23,.782,dress)
  for(const k of sides){
    const x=k*.497
    p.beam(k*1.27,10.74,-.28,0,12.27,-.28,.21,dress)
    p.cyl(x,9.76,-.28,.144,.269,.44,'#60533b',12)
    p.ball(x,9.47,-.28,.06,.112,.06,iron)
    p.beam(x-.362,10.06,-.28,x+.362,10.06,-.28,.112,boards)
  }
  p.box(0,12.51,-.28,.122,.85,.159,dress)
  p.box(0,12.63,-.28,.594,.112,.159,dress)
}

function porch(f,x){
  const p=face(f,x,2.78)
  const trace=stoneTrace(mouldings(p,620)),arch=archPath(0,1.95,.834,.965,true)
  const top=[[-1.51,-.42],[-1.51,2.77],[0,4.49],[1.51,2.77],[1.51,-.42],
    [.834,-.42],...arch.reverse(),[-.834,-.42]]
  trace.plane(stone,0,top)
  trace.plane(stone,-.34,top)
  trace.bevel(pale,top,0,top,-.34)
  for(const k of sides){
    p.box(k*1.31,1.13,-1.56,.402,3.28,2.44,rubble)
    p.obstacle(k*1.31,-1.56,.402,2.44)
    p.obstacle(k*1.17,-.17,.68,.34)
    p.beam(k*1.58,2.79,.034,0,4.58,.034,.16,dress)
  }
  pitch(face(p,0,-1.39,Math.PI/2),0,2.77,0,2.8,3.02,1.72,stoneSlates,rubble,[])
  entry(f,'nave-door',x,1.35,2.15,boards)
  path([p.survey(0,-2.78),p.survey(0,1.51)],1.55)
  return p.survey(0,1.51)
}

function church(){
  const source=shifford+', plot 6, NHLE 1284386, EA DSM'
  const rules={inferred:'Window positions and sizes, mouldings, vestry and bell section'}
  const nave=run(-13822.2,4542.1,-13808.1,4539.24)
  const n=range('shifford/nave',source,nave,8.15,5.06,3.91,rules)
  const chancel=face(nave,nave.w/2+3.96,-.97)
  chancel.w=7.92
  const c=range('shifford/chancel',source,chancel,6.21,4.72,3.49,rules)
  const order=gothicOrder(nave)
  function lancets(f,axes,sill,h,w,trefoil=false){
    for(const x of axes)order.window(f,{id:'lancet-'+x,x,sill,width:w,height:h,rise:w*.79,
      design:trefoil?{cusps:3,rise:w*.63}:{},jamb:.083,pitch:.176})
  }
  lancets(n.front,[-5.8,.81,4.89],1.55,2.83,.93)
  lancets(n.rear,[-5.45,-1.84,1.8,5.48],1.55,2.83,.93)
  lancets(n.ends[-1],[-1.12,1.12],1.5,4.42,1.03,true)
  const approach=porch(n.front,-2.82)
  bells(n.ends[-1])
  lancets(c.front,[-2.97,1.1,2.97],1.51,2.44,.78,true)
  lancets(c.rear,[-2.7],1.51,2.44,.78,true)
  entry(c.front,'priest',-1.07,1.06,2,boards)
  order.label(c.front,{x:-1.07,width:1.33,spring:2.11,rise:.76,drop:.074})
  const east=c.ends[1]
  lancets(east,[-1.15,1.15],1.36,2.72,.96,true)
  order.buttresses(east,{axes:[0],base:-.42,stages:[
    {width:.82,depth:1.03,top:.77},{width:.74,depth:.817,top:2.56},{width:.683,depth:.598,top:4.09}]})
  eastEye(east)
  for(const f of [n.front,n.rear,n.ends[-1],east,c.front,c.rear]){
    const mitres=f===n.front||f===c.rear?[1,0]:f===n.rear||f===c.front?[0,1]:[1,1]
    for(const y of [1.235,.382])f.moulding({y,mitres,colour:dress,
      profile:[[-.02,-.095],[.079,-.095],[.079,.03],[.022,.094],[-.02,.094]]})
  }
  const v=face(chancel,-1.22,-9.51,Math.PI)
  v.w=4.43
  const vestry=range('shifford/vestry',source,v,3.3,3.14,1.58,rules)
  for(const x of [-1.08,1.08])stoneLight(vestry.front,'vestry-'+x,x,1.58,.85,1.24,1)
  v.cyl(-1.52,5.4,-1.62,.334,.334,1.93,dress,8)
  v.cyl(-1.52,6.32,-1.62,.417,.42,.14,dress,8)
  order.finish()

  // The chest, NHLE 1052433, stands 2½ m south of the chancel.
  const tomb=face(chancel,.47,2.53)
  tomb.box(0,.33,0,1.86,.85,.86,rubble)
  tomb.box(0,.815,0,2.08,.16,1.062,dress)
  tomb.obstacle(0,0,2.08,1.062)
  const a=[-13830,4529.4],b=[-13829.25,4531.65]
  boundary([b,[-13824,4554],[-13791,4549],[-13797.8,4519],[-13831.5,4526],a],.94)
  gate(a,b,-1)
  parcel([[-13831.5,4526],[-13824,4554],[-13791,4549],[-13797.8,4519]],lawn)
  path([[-13830,4514.5],[-13833,4527],[-13829.6,4530.57],[-13826,4534],[-13823,4547],approach],1.39)
}

// OS plot 19. The four-window southern range of NHLE 1182783 backs
// onto an older range with its own parallel ridge. Carry the brick band
// only round the back, and keep the porch door one bay off centre.
function oldShifford(){
  const source=shifford+', 19, NHLE 1182783, EA DSM'
  const f=run(-13569.3,4548.4,-13551.3,4542.67)
  const {front,ends}=range('shifford/manor',source,f,6.17,6.03,2.91,
    {inferred:'Sash spacing, door before replacement, stack pots'})
  for(const x of [-6.96,-2.51,2.13,6.97]){
    const door=x===2.13
    if(door){
      entry(front,'entrance',x,1.18,2.28,'#334a40','panelled')
      brickHead(front,x,2.39,1.18,red)
    }else light(front,'parlour-'+x,x,1.64,1.21,1.75,2,'sash',4)
    light(front,'chamber-'+x,x,4.66,door?.94:1.21,door?1.24:1.61,2,'sash',door?3:4)
  }
  for(const y of [1.62,4.58])light(ends[-1],'return-'+y,.88,y,.97,1.37,2,'sash',4)
  chimney(f,-8.17,8.93,-3.11,3)
  const back=face(f,0,-12.28,Math.PI)
  back.w=f.w
  const g=range('shifford/manor-rear',source,back,6.11,5.79,2.84).front
  g.course({y:2.99,depth:.149,height:.213,material:red})
  for(const x of [-6.52,-1.77,1.42,6.99]){
    light(g,'upper-'+x,x,4.44,1.12,1.28,2,'sash',4)
    if(x===1.42)entry(g,'kitchen',x)
    else light(g,'room-'+x,x,1.48,1.15,1.31)
  }
  chimney(g,-8.03,8.63,-3.06)
  path([[-13565,4523],[-13575,4528],[-13580,4544],[-13574,4549],[-13571,4551],[-13560,4550],f.survey(2.13,.13)],1.42)
  path([[-13565,4523],[-13560,4510],[-13537,4502],[-13521,4513],[-13517,4535]],3.05,clay)
  // Orchard west of the house, then the long low range alongside
  // the path from the church. Ease the eastern end south by two metres
  // to leave the existing line from the ford clear along the back.
  barn('shifford/west-fold',shifford,[-13616,4564,-13618,4533.6],4.31,2.98,
    [[-9,1.18],[-1,1.06],[5.03,2.67],[11.7,1.29]],{vents:[-13,-5.26,2.02,8.87]})
  barn('shifford/stalls',shifford,[-13618,4533.6,-13582,4531.1],3.65,3.02,
    [[-14.54,1.1],[-7.76,1.12],[1.32,3.46],[8.2,1.26],[13,1.26]],{vents:[-10,-4,5,15.5]})
  barn('shifford/north-yard',shifford,[-13551,4506,-13555.6,4494.3],5.7,3.1,[[-3,1.13],[2.3,3.09]])
  barn('shifford/track-shed',shifford,[-13548.8,4499.45,-13534,4492.5],5.55,3.6,
    [[-4.62,1.22],[.15,3.24],[5.97,1.17]],{cover:slate})
  barn('shifford/long-barn',shifford,[-13528.1,4522.8,-13494.2,4511.9],9.62,4.51,
    [[-12.18,1.2],[-.58,3.59],[11.63,1.31]],{through:-.58,vents:[-15,-9,-5,4.4,7.8,14]})
  barn('shifford/east-fold',shifford,[-13498.8,4516.6,-13488.8,4541.5],7.23,3.65,
    [[-9.03,1.21],[-3.3,1.11],[2.2,3.05],[9.02,1.34]],{vents:[-6.56,6.17]})
  barn('shifford/stable',shifford,[-13541,4521,-13530.5,4516.8],5.41,3.79,
    [[-2.45,1.22],[2.49,1.17]],{vents:[0]})
  barn('shifford/fold-wall',shifford,[-13524.4,4540.99,-13530.6,4523.65],4.06,2.85,
    [[-5.44,1.1],[-.47,2.93],[5.62,1.11]])
  parcel([[-13529,4522],[-13498,4512],[-13486,4541],[-13519,4551]],clay)
  boundary([[-13589,4543],[-13582,4560],[-13572,4557]],1.05)
  boundary([[-13566,4555],[-13531,4544],[-13541,4522]],1.15)
  gate([-13572,4557],[-13566,4555],1)
  // Cold Harbour Cottages, plot 5. Two unequal sections with their
  // own garden doors, washhouses above them on the little footpath.
  cottage('shifford/cold-harbour-west',shifford,[-13982,4581,-13968.4,4575.8],5.42,4.59,
    [[-5,2],[-2.54,0],[-.83,2],[1.2,2],[3.29,0],[5.68,2]],[-.08],{back:[-4.7,4.86]})
  cottage('shifford/cold-harbour-east',shifford,[-13968.4,4575.8,-13945,4566.85],6.45,4.92,
    [[-10.28,3],[-7.15,0],[-4.78,2],[-2.3,2],[.13,0],[2.3,2],[5.62,3],[8.04,0],[10.42,2]],
    [-4.02,4.1,11.72],{wall:washed,back:[-8.3,-.51,7.47]})
  barn('shifford/wash-house',shifford,[-13974.5,4569,-13951.2,4559.8],2.96,2.37,
    [[-9.66,.9],[-5.1,.93],[.03,.9],[5.24,.92],[9.74,.88]],{cover:slate})
  path([[-13952,4550],[-13942.5,4556],[-13940,4569],[-13979,4584]],1.3)
  church()
}

// At Chimney three dwellings survive in Thacker's 1909 account, a
// farmhouse and two cottages. The map's conspicuous double comb west
// of the lane is a succession of open folds, not another row of houses.
function chimneyVillage(){
  const pair=cottage('chimney/cottages',chimneyFarm+', NHLE 1182615',
    [-15159.55,5568.16,-15144.54,5563.14],6.3,4.95,[[-5.26,3],[-.22,0,2],[4.88,3]],
    [-.72],{rise:2.84})
  // Four old three-light mullioned windows on the sheltered side,
  // one shorter two-light in the gable. Their date of resetting is unknown.
  for(const x of [-4.45,4.45])for(const y of [1.39,4.04])
    stoneLight(pair.rear,'mullions-'+x+'-'+y,x,y,1.71,1.19,3)
  stoneLight(pair.ends[1],'return',0,3.98,1.18,1.15,2)
  boundary([[-15160,5552],[-15142,5548.8],[-15134.5,5583]],1.04)
  path([[-15174,5560],[-15169,5569],[-15164,5572],pair.front.survey(-.22,.13)],1.31)
  const farm=cottage('chimney/farmhouse',chimneyFarm+', 75, EA DSM',
    [-15182.67,5643.24,-15186.2,5626.5],9.42,5.52,[[-6.32,3],[-2.08,2],[.83,0,2],[5.37,3]],
    [-7.3,6.9],{rise:2.78,back:[-3.98,1.85,6.02]})
  light(farm.ends[-1],'attic',0,6.05,.8,.91,2)
  path([[-15144,5621],[-15153,5627],[-15172,5632],farm.front.survey(.83,.1)],1.77)
  barn('chimney/back-kitchen',chimneyFarm,[-15203,5630.7,-15192,5628.1],5.04,3.33,[[-.99,1.12]])
  barn('chimney/granary',chimneyFarm,[-15222.45,5651,-15205.1,5648.55],7.2,4.45,
    [[-4.76,1.14],[1.39,3.06],[6.04,1.16]],{vents:[-6.92,-2.33,4.22]})
  barn('chimney/south-shed',chimneyFarm,[-15201.7,5676.71,-15213.55,5679.82],4.76,2.83,[[-3,1.13],[2.55,2.71]])
  // North spine and the three projecting wings of plot 76.
  barn('chimney/north',chimneyFarm,[-15273,5605.75,-15226.3,5596.34],5.24,3.17,
    [[-12.5,1.16],[-5.78,1.23],[7,3.28],[12.72,1.2]],{vents:[-8.66,15.32]})
  barn('chimney/west',chimneyFarm,[-15262.25,5625.06,-15266.4,5604.55],6.66,4.15,
    [[-5.81,1.14],[.49,3.32],[7.32,1.21]],{through:.49,vents:[-8.63,-3.04,4.34]})
  barn('chimney/middle',chimneyFarm,[-15243.84,5617.94,-15247.34,5600.57],5.28,2.99,
    [[-4.27,2.44],[3.54,2.57]])
  barn('chimney/east',chimneyFarm,[-15230.5,5597.21,-15226.13,5618.47],4.18,3.24,
    [[-7.8,1.09],[-.39,2.97],[6.52,1.06]],{vents:[-4.25,3.12]})
  barn('chimney/west-cross',chimneyFarm,[-15285.5,5636.28,-15260.63,5631.31],6.33,3.7,
    [[-8.15,1.21],[.25,3.16],[7.25,1.27]],{vents:[-4.21,3.91]})
  barn('chimney/south-cross',chimneyFarm,[-15255.2,5679.62,-15280.6,5684.71],6.91,3.99,
    [[-7.51,1.31],[0,3.37],[9,1.28]],{through:0,vents:[-11.24,-3.55,4.29]})
  barn('chimney/lean-to',chimneyFarm,[-15276.25,5683.51,-15281.54,5656.74],3.6,2.53,
    [[-9.85,1.05],[-3.96,1.16],[2.66,2.28],[8.85,1.15]],{cover:slate})
  parcel([[-15268.92,5607],[-15230.8,5597.23],[-15218.72,5648],[-15281.5,5659],[-15284,5634],[-15263,5630]],clay)
  parcel([[-15281,5659],[-15245,5654],[-15246,5677],[-15277,5685]],clay)
  path([[-15129,5664],[-15183,5672],[-15247,5682],[-15252,5684],[-15253,5692],[-15258,5694],[-15268,5714]],1.28)
  // Plot 73 turns to the southeast. Keep the crooked lane between the
  // detached barn and the L-shaped stable, then the circular yard feature.
  barn('chimney/diagonal',chimneyFarm,[-15106.76,5676,-15092.14,5660.74],6.75,4.08,
    [[-6.54,1.18],[.2,3.36],[7.21,1.12]],{through:.2,vents:[-3.31,4.02]})
  barn('chimney/stables',chimneyFarm,[-15120.38,5690,-15140.11,5691.2],6.72,3.39,
    [[-5.72,1.15],[-.34,1.18],[4.46,1.11]],{vents:[-8.39,-2.85,7.6]})
  barn('chimney/stable-return',chimneyFarm,[-15127.82,5697.06,-15126.7,5706.32],7.69,3.23,[[.12,1.26]])
  barn('chimney/byre',chimneyFarm,[-15107.14,5706.18,-15107.07,5722.04],12.31,4.41,
    [[-5,1.26],[1.32,3.6],[6.24,1.1]],{vents:[-2.53,4.98]})
  barn('chimney/east-shed',chimneyFarm,[-15058.1,5694.9,-15040.33,5690.8],3.78,2.61,
    [[-4.23,1.13],[.61,1.12],[5.42,1.06]],{cover:slate})
  boundary([[-15111,5706],[-15151,5710],[-15149,5756],[-15117,5752]],1.2)
  boundary([[-15142,5690],[-15174,5693],[-15174.9,5674]],1.04)
  boundary([[-15175.5,5669],[-15178.5,5635]],1.04)
  boundary([[-15179,5630],[-15180,5610],[-15206,5615]],1.04)
  const drum=run(-15106.67,5739,-15101.5,5739)
  drum.cyl(0,1.59,0,2.61,2.61,4.09,rubble,22)
  drum.cyl(0,3.69,0,2.74,2.74,.181,dress,22)
  drum.cyl(0,4.66,0,.21,2.91,1.9,stoneSlates,22)
  drum.block(0,0,5.21,5.21)
}

// The road approaches from the north. NHLE 1368378 gives the four
// bays and three stacks. Leave out the C20 porch and inserted window.
// The earlier low wing and the taller return have different roof covers.
// The public room and its furniture are inferred from Standlake.
function tadpole(){
  const f=publicHouse('tadpole/trout',[-17515.18,6140.28,-17514.93,6157.96],5.46,4.72,2.28,
    rubble,stoneSlates,{room:{x:-1.48,width:1.07,top:2.39,height:2.08,apron:3.18},
      source:trout+', NHLE 1368378, EA DSM, Butcombe exterior photograph',
      inferred:'Entrance, window spacing, bar and rear openings before alterations'})
  const sill=gradedSill(f,-1.48,1.07,.055)
  function surround(x,y,w,h){
    brickHead(f,x,y+h,w,red)
    for(const k of sides)f.box(x+k*(w/2+.103),y+h/2,.008,.204,h,.124,red)
  }
  surround(-1.48,sill,1.07,2.08)
  for(const x of [-6.66,-3.66,1.75,6.25]){
    for(const [y,h] of [[1.39,1.28],[3.58,1.15]]){
      const left=x===-6.66
      light(f.front,'west-'+x+'-'+y,x,y,1.076,h,left?2:3,left?'casement':'sash',left?3:4)
      surround(x,y-h/2,1.076,h)
    }
  }
  for(const x of [-8.24,.09,8.24])chimney(f,x,7,-2.73,2)
  for(const x of [-7.15,-3.64,1.42]){
    light(f.rear,'rear-'+x,x,1.35,1.08,1.09)
    light(f.rear,'back-room-'+x,x,3.61,1.03,1.03)
  }
  taproom(f,-1.48)
  const a=range('tadpole/low-room',trout,[-17515.23,6135.45,-17515.18,6140.28],5.49,2.77,1.88)
  light(a.front,'casement',0,1.28,1.62,1.13,3)
  light(a.ends[-1],'bridge',.52,1.31,1.29,1.11)
  const wing=range('tadpole/kitchen',trout,[-17509.68,6142.65,-17501.1,6142.53],5.19,4.84,1.95,{cover:slate})
  for(const g of [wing.front,wing.rear]){
    light(g,'lower',-2.1,1.4,1.11,1.2)
    light(g,'upper',-2.1,3.71,1.04,1.07)
    light(g,'landing',2.1,3.71,1.04,1.07)
    entry(g,'rear-entry',2.1)
  }
  chimney(wing.front,3.68,6.79,-2.6)
  parcel([[-17537,6136],[-17515,6136],[-17514.6,6159.5],[-17537,6161]],gravel)
  boundary([[-17534,6162],[-17498,6160],[-17499,6153]],1.08)
  boundary([[-17515,6136],[-17499,6135],[-17502,6110]],1.13)
  barn('tadpole/riverside',trout,[-17565.64,6125.17,-17570.27,6102.08],4.25,2.96,
    [[-7.15,1.2],[-1.45,2.73],[5.44,1.1],[9.02,1.11]],{vents:[-4.21,2.38]})
  barn('tadpole/yard',trout,[-17558.62,6134.62,-17559.82,6125.14],5.99,3.28,[[-2.1,1.02],[1.61,2.71]])
  barn('tadpole/road-shed',trout,[-17546.34,6117.68,-17546.34,6128.3],4.24,2.7,[[-2.45,1.12],[2.5,2.38]])
  path([[-17536,6142],[-17548,6133],[-17556,6130],[-17561,6110]],2.85,clay)
}

function bamptonMarsh(){
  // OS SP3002 plots 246–247. The footpath arrives on the north side
  // of the row. The front doors are inferred on the orchard side.
  cottage('weald/orchard','OS SP3002, plot 247',[-20190.48,4473.1,-20169.36,4487.65],5.64,4.54,
    [[-10.68,2],[-7.84,0],[-5.84,2],[-2.56,3],[.1,0],[2.32,2],[5.74,2],[8.02,0],[10.35,3]],
    [-4.08,4.06],{back:[-10.38,-4.47,1.42,9.24]})
  path([[-20188,4466],[-20194,4468],[-20192,4476],[-20173,4489]],1.24)
  barn('weald/giles-barn','OS SP3001, 217',[-20062,5432,-20048.83,5424.64],5.21,3.46,
    [[-4.6,1.04],[.6,3.12]],{through:.6,vents:[-2.73,4.41]})
  barn('weald/giles-west','OS SP3001, 217',[-20079.9,5426.37,-20073.69,5418.44],6.48,3.45,
    [[-1.34,2.8],[3.19,1.13]])
  path([[-20062,5443],[-20067,5433],[-20076,5425]],2.4,clay)
  // The lane is on the crest. The farmhouse and the square yard to
  // its east are on the lower ground, level with the bottom of the bank.
  const house=cottage('meadow/farmhouse',meadow,[-17784.4,5356.04,-17772.44,5351.1],6.11,5.15,
    [[-4.1,3],[-.61,0,2],[3.74,3]],[-5.46,5.31],{back:[-2.83,3.6]})
  light(house.ends[-1],'road',.6,1.37,1.02,1.08)
  path([[-17782,5362],[-17778,5355]],1.4)
  barn('meadow/return',meadow,[-17783.69,5349.15,-17785.75,5344],5.21,3.22,[[0,1.18]])
  barn('meadow/west',meadow,[-17755.21,5348.58,-17762,5331.3],8.31,4.07,
    [[-6.22,1.27],[.68,3.37],[6.49,1.13]],{through:.68,vents:[-3,3.88]})
  barn('meadow/fold',meadow,[-17761.91,5331.38,-17721.02,5315.27],5.02,2.85,
    [[-17.74,1.05],[-11,1.16],[-3.67,1.02],[3.19,2.76],[10.33,1.14],[16.66,1.23]],{vents:[-14,-7,0,7,14]})
  barn('meadow/barn',meadow,[-17728.7,5301.63,-17755.5,5311.92],10.17,4.68,
    [[-10,1.12],[-1.09,3.43],[10.33,1.23]],{through:-1.09,vents:[-6.24,4.16,7.43]})
  barn('meadow/cart-house',meadow,[-17718.31,5303.8,-17702.32,5297.31],4.43,3.07,
    [[-5.24,2.96],[-1.19,2.84],[3.24,2.85]])
  barn('meadow/stable',meadow,[-17713.61,5310.07,-17700.74,5304.43],11.64,3.65,
    [[-4.66,1.22],[.12,1.08],[4.36,1.12]],{vents:[-2.38,2.25]})
  barn('meadow/north',meadow,[-17712,5278.88,-17679.5,5266.21],4.76,3.02,
    [[-11.4,1.17],[-6.02,1.24],[2,2.78],[10.54,1.12]],{vents:[-14.05,-1.55,6.5]})
  barn('meadow/north-cross',meadow,[-17708.7,5277.59,-17704,5288.49],4.8,2.81,
    [[-3.46,1.1],[1.69,2.36]])
  barn('meadow/east',meadow,[-17676,5332.76,-17669,5349.36],4.92,2.91,
    [[-5.96,1.33],[-.5,2.58],[5.3,.99]])
  parcel([[-17771,5335],[-17722,5315],[-17718,5332],[-17765,5353]],clay)
  path([[-17718,5333],[-17714,5329],[-17719,5309],[-17726,5295],[-17707,5289]],2.62,clay)
}
// Rushey Weir, Oxford Archaeology BURUWE12 §2.2.16–18. Use the
// raised square house in fig. 5 (1899), after the T-plan building had
// subsided. The four equal slopes carry the stack near the apex.
// The far bank hut is the long narrow rectangle on the island plan.
function keepers(){
  const house=range('rushey/keeper','OS SP3200 369, BURUWE12, EA DSM',
    [-18712,6444.7,-18720.5,6442.5],8.78,5.17,3.13,
    {hip:true,cover:slate,wall:red,inferred:'Brick colour, sash layout and stair width'})
  const f=house.front
  for(const g of [f,house.rear,...Object.values(house.ends)]){
    for(const x of [-2.49,2.49]){
      light(g,'lower-'+x,x,1.95,1.04,1.25,2,'sash',4)
      light(g,'upper-'+x,x,4.12,1.04,1.14,2,'sash',4)
    }
    g.moulding({y:1.036,mitres:[1,1],colour:dress,
      profile:[[-.012,-.09],[.07,-.09],[.07,.023],[.019,.071],[-.012,.071]]})
  }
  entry(f,'steps',0,1.06,2.02,'#324335','panelled',{sill:.589})
  for(let j=0;j<4;j++)f.box(0,.065+j*.141,1.04-j*.29,1.55,.14+j*.282,.32,dress)
  chimney(f,0,8.23,-4.39,3)
  path([f.survey(0,1.13),[-18717,6440]],1.51)
  barn('rushey/lock-shed','OS SP3200, BM 221.0',[-18715.8,6413.35,-18705.22,6414.86],4.16,2.71,
    [[-1.61,1.13],[2.56,1.2]],{cover:slate})
  // The SP3701 map still shows the old course. Thacker's Stripling
  // Thames (1909), ch. VII, counts this house with Chimney. Position
  // and pitch estimated from the isolated roof in the EA composite.
  const shiff=range('shifford/keeper','Thacker, The Stripling Thames, Chimney, EA DSM SP370010',
    [-13970.74,5438.65,-13964.22,5432.48],7.66,4.69,2.56,
    {wall:red,cover:slate,inferred:'Pre-war footprint, stack placement and window divisions'})
  for(const g of [shiff.front,shiff.rear]){
    for(const x of [-2.54,2.54]){
      light(g,'room-'+x,x,1.53,1.15,1.32,3,'sash',4)
      light(g,'upper-'+x,x,3.97,1.13,1.15,3,'sash',4)
    }
    entry(g,'door',0,1,2.06,'#3b483d')
  }
  for(const k of sides){
    chimney(shiff.front,k*3.52,7.25,-3.83,2)
    light(shiff.ends[k],'landing',-1.43,3.32,.94,1.47)
  }
  // Short ancillary building on the chamber side of the house.
  barn('shifford/office','EA DSM SP370010, Historic England 028/2017 p.321',
    [-13960.4,5430.17,-13957.22,5427.15],2.98,2.44,[[0,.94]],{cover:slate})
  path([[-13965,5436],shiff.front.survey(0,.18)],1.44)
}

// The first Radcot house stands between two channels, on the narrow
// side of plot 559. Visit Thames, Radcot Lock, dates its replacement
// to 1986. Adopt Rushey's section here provisionally, scaled to the OS.
function radcot(){
  const keeper=range('radcot/keeper','OS SP2900, 559, Visit Thames: Radcot Lock',
    [-21353.54,6282.85,-21346.93,6284.49],7.84,5.09,2.63,
    {hip:true,wall:red,cover:slate,inferred:'Pre-bungalow form by analogy with Rushey'})
  const f=keeper.front
  for(const g of [f,keeper.rear]){
    for(const x of [-2.08,2.08]){
      light(g,'room-'+x,x,1.58,1.05,1.31,2,'sash',4)
      light(g,'upper-'+x,x,4.08,1.05,1.14,2,'sash',4)
    }
    entry(g,'door',0,1.01,2.02,'#3b473f')
  }
  for(const k of sides){
    light(keeper.ends[k],'return',.52,1.51,1.03,1.28,2,'sash',4)
    light(keeper.ends[k],'stair',-1.62,3.56,.85,1.36,2,'sash',4)
  }
  chimney(f,0,7.72,-3.92,3)
  path([[-21369,6284],[-21350.5,6286],[-21339,6287]],1.27,gravel)
  path([[-21350.5,6286],f.survey(0,.07)],1.26)
}

function common(){
  // OS 20. The short break in the ditch is marked F.B. The footpath
  // crosses there before turning down to the octagonal enclosure in 15.
  const source='OS SP3902, Bankfield Lodge'
  cottage('standlake/bankfield-lodge',source,[-11365.03,4498.28,-11351.28,4502.81],10.37,5.26,
    [[-4.86,2],[-1.46,0,2],[3.61,3]],[-5.72,5.6],{rise:3.57,back:[-4.1,3.39]})
  barn('standlake/bankfield-return',source,[-11349.69,4498.24,-11338.88,4501.82],5.58,3.25,
    [[-3.1,1.13],[2.96,1.12]],{cover:slate})
  barn('standlake/bankfield-stable',source,[-11311.78,4482.42,-11307.14,4471.58],4.31,2.97,
    [[-2.67,1.17],[1.98,2.39]])
  barn('standlake/bankfield-road',source,[-11376,4448.14,-11371.52,4442.55],3.23,2.68,[[0,1.25]])
  path([[-11383,4449],[-11369,4473],[-11374,4498],[-11372,4502],[-11362,4506],[-11358,4500]],2.97,clay)
  path([[-11362,4506],[-11366,4517],[-11380,4555]],1.21)
  boundary([[-11363,4481],[-11321,4497],[-11312,4474]],1.13)
  // Meadow Arch Bridge, plot 130. A detached roadside building
  // and a small shed at its rear stand above the long narrow strip.
  const house=cottage('meadow/arch','OS SP3301, plot 130',
    [-17936.61,4920.91,-17932.16,4929.95],7.84,4.76,[[-2.84,2],[.06,0,1],[2.91,2]],[-3.92],
    {rise:2.85,back:[-2.59,2.61]})
  barn('meadow/arch-shed','OS SP3301, plot 130',[-17920.37,4920.38,-17915.85,4918.42],4.07,2.56,[[0,1.25]])
  path([[-17963.8,4926],[-17947,4930],house.front.survey(.06,.08)],1.75)
}

function planting(){
  // Fruit symbols in 246 at Weald and 96 behind Meadow Farm.
  // Heights, species and the precise spacings are inferred. Old Shifford
  // plots 18 and 21 are already planted by lowerMeadows.
  const trees=[[-13826,4527,8.23],[-13821,4525,6.58],[-13812,4522.8,9.04],
    [-13594,4549,6.23],[-13599,4546,5.72],[-13591,4542,5.24],[-13583,4550,6.4],
    [-15165,5616,7.3],[-15171,5639,5.9],[-15179,5662,8.7],[-15115,5674,5.62],
    [-15114,5723,6.13],[-15128,5719,5.18],[-15135,5716,5.38],[-15142,5727,5.2],
    [-15121,5743,6.43],[-15161,5591,6.67],[-15164,5579,5.76],[-15152,5580,6.23],
    [-17501,6115,7.36],[-17507,6114,6.71],[-17564,6103,7.6],[-17507,6172,7.19],
    [-18706,6451,6.31],[-18703,6463,6.01],[-18736,6444,5.3],[-18703,6446,5.14],
    [-13999,5503,11.6],[-14008,5506,10.58],[-13964,5492,6.37],[-13961,5503,8.66]
  ].map(([a,b,h])=>mixedTree(a,b,h))
  for(const [x,z,m,n,dx,dz] of [[-20192,4486,3,5,9,6],[-17830,5229,6,6,13,-4.9]]){
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const t=mixedTree(x+i*dx-j*dz,z+i*dz+j*dx,5.24)
      trees.push({...t,species:'orchard',width:5.06})
    }
  }
  withSite(null,(_,s)=>{
    for(const t of trees)s.obstacle(t.a,t.b,.049*t.height,.049*t.height)
    fieldTrees(s,trees,[],{worldSpace:false})
  })
}

export function build(){
  bamptonMarsh()
  tadpole()
  keepers()
  radcot()
  chimneyVillage()
  oldShifford()
  common()
  planting()
}
