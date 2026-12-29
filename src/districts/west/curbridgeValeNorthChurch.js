import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {material} from '../../architecture/materials.js'
import {run,face,pi,sides,pitch,passage,arch,iron,oak,gradedSill} from '../../architecture/range.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {boundary} from '../east/oldHeadingtonFabric.js'

// St Britius, 1910. The east wall is barely thirty metres from the PO.
// OS 25-inch SP2907/3007, plot 168. NHLE 1368227, Street's restoration
// of 1868. The porch with its narrow Norman arch opens south into the
// churchyard. The west tower stands on the nave axis, off the centre
// of the double gable one sees coming from the east.
const stone='#c3b497',trim='#dbceb4',cover='#83796b'
const wall=material('rubble',stone),dress=material('ashlar',trim)
const record={period:1910,wall,base:-1.43,source:'NLS OS 25-inch Brize Norton 168, NHLE 1368227',
  inferred:'Estimated roof levels, belfry louvres and traceries. Corbels simplified, carving and interior omitted.'}

function tower(f,order){
  const h=15.45,w=4.81
  const b=building(f,{...record,id:'brize-norton/tower',width:w,depth:w,eaves:h,roof:{type:'flat',cover:iron}})
  f.block(0,-w/2,w,w)
  f.box(0,h/2-.73,-w/2,w-.32,h+1.42,w-.32,wall)
  f.box(0,h-.22,-w/2,w-.14,.36,w-.14,'#655d52')
  for(const [i,name] of ['south','east','north','west'].entries()){
    const theta=i*pi/2
    const g=b.elevation(name,face(f,Math.sin(theta)*w/2,w*(Math.cos(theta)-1)/2,theta),{skin:true})
    if(i!==1){
      g.opening({id:'lancet',x:0,y:3.74,width:.64,height:2.18,rise:.43,kind:'pointed',lights:1,bars:0,rows:4})
      g.opening({id:'ringing',x:.24,y:8,width:.47,height:1.51,rise:.29,kind:'pointed',lights:1,bars:0,rows:3})
    }
    for(const y of [5.68,9.99,h-.53,h+.04]){
      if(i===1&&y<8)continue
      g.moulding({y,mitres:y<8&&i===0?[1,0]:y<8&&i===2?[0,1]:[1,1],colour:trim,profile:[[-.02,-.112],[.09,-.112],[.141,-.04],[.141,.047],[.015,.11],[-.02,.11]]})
    }
    const splay={rise:.46,cusps:0}
    order.window(g,{id:'belfry',width:1.88,sill:10.98,height:3.23,rise:1.13,
      design:{tiers:[{head:1.97,lights:[splay,splay]},{roundel:{y:2.62,radius:.252}}]}})
    order.label(g,{width:2.05,spring:13.08,rise:1.26,drop:.13})
    for(const k of sides)for(let j=0;j<9;j++)
      g.box(.452*k,11.19+j*.174,-.036,.658,.161,.093,'#544939',0,0,-.51)
    // Project the table just far enough to shelter the billet row.
    for(let j=-5;j<=5;j++){
      const x=j*.43
      g.box(x,h-.79,.03,.238,.348,.196,dress)
      g.box(x,h-.69,.127,.313,.164,.137,wall)
      for(const dx of [-.11,.11])g.box(x+dx,h-.4,.07,.11,.148,.134,dress)
    }
  }
}

// One open arch through the south porch. Its two shafts and imposts
// stand outside the walkable throat. The chevron orders step back to
// the boarded inner door. Individual tympanum relief is conjectural.
function porch(nave){
  const x=-.31,f=face(nave,x,2.78)
  f.w=3.46
  passage(f,.5,2.94,.957,1.71,.957,wall)
  for(const k of sides){
    f.box(k*1.502,.976,-1.64,.456,3.93,2.28,wall)
    f.block(k*1.502,-1.64,.456,2.28)
    f.cyl(k*1.133,.83,.165,.107,.126,1.65,dress,12)
    for(const [y,w] of [[.082,.333],[1.52,.265],[1.626,.355],[1.701,.426]])
      f.box(k*1.133,y,.165,w,.09,w,dress)
    f.box(k*1.275,.24,-1.53,.45,.42,1.97,stone)
  }
  arch(f,0,1.71,1.09,1.09,.203,.126,dress)
  pitch(face(f,0,-1.39,pi/2),0,2.94,0,2.78,3.46,1.66,cover,wall,[])
  // The ridge runs north to the nave wall.
  f.gable(0,2.94,-.149,.281,1.67,3.46,wall,pi/2)
  const door=face(nave,x,0)
  nave.door({id:'south-door',x,width:1.21,height:1.92,kind:'boarded',sill:gradedSill(nave,x,1.21),paint:oak})
  for(const r of [.68,.79,.90]){
    arch(door,0,1.87,r,r,.097,.084,dress)
    for(const k of sides)door.box(k*r,.915,.043,.077,1.92,.13,dress)
  }
  for(const k of sides)for(let i=0;i<7;i++)
    door.box(k*.415,.28+i*.222,.033,.14,.04,.055,iron)
  path([nave.survey(x,0),nave.survey(x,3.16),[-21009,-1080],[-20995,-1078],[-20986,-1077],[-20980,-1072]],1.61,gravel)
}

export function stBritius(){
  const s=site(0,0,-21011.1,-1089.37,-.063)
  const order=gothicOrder(s,{stone,trim,edge:'#ab977a',style:'decorated'})
  function wing(name,x,z,width,depth,eaves,rise){
    const f=face(s,x,z)
    f.w=width
    return streetRange({...record,id:'brize-norton/'+name,depth,eaves,roof:{rise,cover},gableEnds:sides},f)
  }
  const nave=wing('nave',0,0,14.32,6.12,4.69,3.22)
  const chancel=wing('chancel',12.03,-.49,9.74,5.63,4.29,2.95)
  const aisle=wing('wenman',4.87,-6.12,24.06,4.92,4.12,2.61)
  tower(face(s,-9.565,-.655),order)
  const lancet=(f,x,id,width=.76,y=2.52,h=2.42)=>{
    f.opening({id,x,y,width,height:h,lights:1,bars:0,kind:'pointed',rise:.48,rows:5})
    order.label(f,{x,width:width+.18,rise:.56,spring:y+h/2-.48,drop:.127})
  }
  const triple=(f,id,x,width,sill,height)=>{
    const rise=width*.57
    const trefoil={rise:width*.15,cusps:3}
    order.window(f,{x,id,sill,width,height,rise,design:{lights:[trefoil,{rise:width*.24,cusps:3},trefoil]}})
    order.label(f,{x,width:width+.22,spring:sill+height-rise,rise:rise+.14,drop:.14})
  }
  for(const x of [-4.66,4.3])lancet(nave.front,x,'south-'+x)
  porch(nave.front)
  triple(chancel.ends[1],'east',0,2.73,1.26,4.34)
  triple(aisle.ends[1],'chapel-east',0,2.51,1.31,3.76)
  triple(aisle.ends[-1],'aisle-west',0,2.31,1.21,3.35)
  triple(chancel.front,'south-east',2.68,1.89,1.12,2.68)
  chancel.front.door({id:'priest',x:0,width:1.05,height:1.8,kind:'boarded',sill:.08,paint:oak})
  arch(chancel.front,0,1.85,.59,.59,.111,.167,dress)
  chancel.front.opening({id:'transom',x:-2.67,y:2.34,width:1.27,height:2.31,kind:'square',lights:2,bars:1})
  const north=aisle.rear
  lancet(north,-10.1,'norman',.62,2.86,1.53)
  triple(north,'chapel',-5.56,2.11,1.1,2.53)
  lancet(north,.27,'aisle',.711,2.42,2.56)
  north.door({id:'north',x:5.44,width:1.16,height:1.993,sill:gradedSill(north,5.44,1.16),paint:oak,kind:'boarded'})
  order.label(north,{x:5.44,width:1.46,spring:2,rise:.84,drop:.223})
  triple(north,'west',9.59,2.24,1.1,2.75)
  // Small sanctus bell at the change of roof level.
  for(const k of sides)s.box(6.94,8.14,-3.06+k*.41,.46,1.58,.187,dress)
  s.cyl(6.94,8.46,-3.06,.117,.266,.44,'#78694e',10)
  s.gable(6.94,8.91,-3.06,.49,.48,1.19,dress)
  order.finish()
  parcel([[-21034,-1100],[-20983,-1117],[-20985,-1080],[-21018,-1075]],lawn)
  boundary([[-21000,-1110],[-20983,-1117],[-20982,-1087],[-20984,-1080]],1.05)
  boundary([[-20989,-1075],[-21004,-1077],[-21018,-1075],[-21023,-1086],[-21032,-1092],[-21034,-1098]],.91)
  for(const [x,y,h] of [[-21017,-1084,.91],[-21015,-1082,.65],[-21005,-1086,1.13],
    [-21002,-1085,.86],[-20992,-1087,.93],[-20989,-1093,.74],[-20990,-1101,1.12],[-21003,-1106,.86]]){
    const g=run(x,y,x+.05,y+.65)
    g.box(0,h/2-.13,0,.65,h+.26,.12,wall)
    g.cyl(0,h,0,.323,.323,.122,wall,18,0,pi/2)
    g.obstacle(0,0,.65,.13)
  }
}
