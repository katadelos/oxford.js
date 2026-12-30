import {building} from '../architecture/building.js'
import {strapInset} from '../architecture/doorLeaf.js'
import {material} from '../architecture/materials.js'
import {brickHead,face,gradedSill,groundLevel,pi,sides} from '../architecture/range.js'
import {bayRange} from '../architecture/masonry/bayRange.js'
import {airBrick} from '../architecture/masonry/terraceMasonry.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {loft,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {repeatRelief} from '../architecture/nearby.js'
import {roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {ridgeCap,verge,pitchSection} from '../architecture/roofs/cover.js'
import {facingDepth} from '../core/facade.js'
import {retain} from '../core/placement.js'

const wall=material('brick','#9d785b'),rubbing=material('brick','#926548')
const stone=material('ashlar','#c5b59c'),baseBrick=material('brick','#816049')
const trim=material('paint','#ddd6c6'),slate=material('slate','#565758')
const lead=material('lead','#716f68'),iron=material('iron','#403e38')
export const dayPlan={north:9.621,south:18.1,front:-.461,rear:-10.575}
const width=dayPlan.south-dayPlan.north,half=width/2
const depth=dayPlan.front-dayPlan.rear,base=-1.35,eaves=12.5,rise=2.69,inner=.228
const bayX=-half+1.435,projection=1.16
const plan=[[-1.28,0],[-.59,projection],[.59,projection],[1.28,0]]

// Taunt POX0150671 (1900) and POX0150669–70 (1904) show two gables.
// I take the transverse block hiding the end pair on POX0150673
// (1911) for Mills. The modern 1 m EA section resolves the two ridges.
// Their spacing within the OS length and the sill levels are estimates.
// A Concise History p.9 fig.6 (1923) gives a cant, one loose sash, then
// a pair. The Hall strings pass between these sills at the party wall.
const tiers=[['lower',2.59,2.22],['middle',6.21,2.23],['upper',9.99,1.77]]

// The outer lining is set 73 mm back from the rubbed arris. Behind it
// the measured sash supplies both channels, the parting slip and putty.
// Keep one fillet against the lining right round the head, stopping on
// the stone seat. The 7 mm throat is outside the plinth below the nose.
const seat=profile(-.23,-.112).projection(.302).drip(.014,.007)
  .projection(.018).line(.005,.005).fillet(.076).weather(.007,.006)
  .weather(.166,.029).projection(-.166).points
const lining=[[0,-inner],[.009,-inner],[.009,-.083],[.006,-.08],
  [.006,-.076],[.003,-.073],[0,-.073]]
function sash(f,id,x,sill,height,width,{rows=2,head=true,bed=true}={}){
  const top=sill+height,y=sill+height/2
  f.opening({id,kind:'sash',x,y,width,height,lights:1,rows,trim,sill:false},item=>{
    f.box(x,y,-.057,width,height,.06,{window:{...item,record:f.describe&&item}})
  })
  const a=x-width/2,b=x+width/2
  f.cut(x,sill-.056,width,.112)
  course(f,trim,[[a,sill,0],[a,top,0],[b,top,0],[b,sill,0]],lining,{up:[0,0,1]})
  if(bed)course(f,stone,[[a-.089,sill,0],[b+.089,sill,0]],seat)
  if(head)brickHead(f,x,top,width,rubbing,f.w-.044)
}

function gardenDoor(f){
  const w=.842,sill=gradedSill(f,0,1.12,.129,.31),head=2.072
  const height=head-sill,h=sill-.023,soffit=head+height*.093/2.4,z=-.078
  f.cut(0,(h+soffit)/2,w+.128,soffit-h)
  f.door({id:'garden',kind:'boarded',width:w,height,sill,z,
    trim:material('paint','#93806a'),paint:'#4a392c'})
  // The fixed pintle bears just below the folded strap. Leave the
  // 2 mm neck below the head of the pin clear of the turning knuckle.
  for(const t of [strapInset,1-strapInset]){
    const y=sill+.005+t*(height-.009),x=-w/2+.006
    f.box(x-.017,y-.036,z+.052,.042,.016,.027,iron)
    revolve(f,iron,[[-.047,.008],[-.044,.013],[-.029,.013],[-.028,.011],
      [.028,.011],[.028,.006],[.03,.006],[.03,.012],[.037,.012],[.04,.009]]
      .map(([a,b])=>[y+a,b]),{x,z:z+.044,creases:[1,2,3,4,5,6,7,8],caps:true,tolerance:.0004})
  }
  // The fixed threshold ends at z=.070. A single worked step dies into
  // its toe. The bed and the projecting nose have separate falls.
  f.part('doorstep',{kind:'steps',x:0,y:h-.072,z:.193,width:1.114,height:.144,depth:.246})
  f.box(0,h-.206,.169,1.068,.207,.22,baseBrick)
  course(f,stone,[[-.557,h,0],[.557,h,0]],[[.07,-.106],[.285,-.106],
    [.287,-.099],[.295,-.099],[.297,-.106],[.31,-.106],[.316,-.1],
    [.316,-.024],[.312,-.016],[.302,-.012],[.07,0]])
  for(const k of sides){
    const x=k*(w/2+.074)
    f.box(k*.538,h-.053,.018,.038,.106,.104,stone)
    // Wide stone cheeks close against the fixed case. A splay on
    // the near arris lets the strap hinge turn clear of the jamb.
    const path=[[x,h,0],[x,soffit,0]]
    const cut=[[-.024,-.112],[.07,-.112],[.07,.03],[.065,.035],[-.008,.035],[-.024,.019]]
    course(f,stone,path,cut.map(([a,b])=>[k*a,b]),{up:[0,0,1]})
  }
  course(f,stone,[[-.574,soffit,0],[.574,soffit,0]],
    [[-.157,0],[.028,0],[.044,.016],[.044,.147],[.038,.153],[-.157,.153]])
}

// A short pierced crest turns both corners of the cant. Fig. 6 resolves
// its rail and narrow daylight. Turning and exact count inferred.
// Set a broad die on each change of direction, then divide the clear run.
function crest(g,bay,top){
  const cap=profile(-.211,0).projection(.258).drip(.012,.006).projection(.015)
    .line(.006,.006).fillet(.067).line(-.005,.005).weather(.134,.027).weather(.152,-.027)
  const plinth=profile(-.206,0).projection(.25).fillet(.046).ovolo(.019,.023)
    .fillet(.024).weather(.029,.023).projection(-.24)
  const path=y=>bay.atDepth(.072).map(([x,z])=>[x,y,z])
  const bottom=top+.116,head=bottom+.276
  course(g,stone,path(head),cap.points)
  // Between the first two turned stones, leave the bed open for the
  // folded outlet. The end of the chute sits inside the Hall hopper.
  const [a,b,c,d]=path(top)
  const at=t=>a.map((v,j)=>v+(b[j]-v)*t)
  course(g,stone,[a,at(.25)],plinth.points)
  course(g,stone,[at(.35),b,c,d],plinth.points)
  const [u,,v]=at(.30)
  const channel=[[-.054,.059],[-.054,0],[.054,0],[.054,.059],
    [.05,.059],[.05,.004],[-.05,.004],[-.05,.059]]
  sweep(g,lead,[[u+.095,top+.013,v-.057],[u-.18,top+.003,v+.107],[-1.57,top-.021,.296]],
    channel,{closed:true,caps:true})
  const positions=[]
  const rail=path(bottom)
  for(let i=1;i<rail.length;i++){
    const [x,y,z]=rail[i-1],[u,,v]=rail[i]
    for(let j=1;j<=4;j++)positions.push({x:x+(u-x)*j/5,y,z:z+(v-z)*j/5})
    if(i<rail.length-1){
      const yaw=-Math.atan2(v-z,u-x)/2-Math.atan2(rail[i+1][2]-v,rail[i+1][0]-u)/2
      g.box(u,y+.138,v,.185,.276,.196,stone,yaw)
    }
  }
  repeatRelief(g,positions,p=>revolve(p,stone,[[0,.068],[.032,.068],[.039,.06],
    [.045,.06],[.049,.051],[.074,.063],[.091,.064],[.113,.057],[.167,.034],
    [.19,.031],[.207,.034],[.215,.04],[.22,.04],[.22,.048],[.229,.048],
    [.242,.061],[.248,.07],[.276,.07]],{creases:[1,2,3,4,11,12,13,14,16],tolerance:.0013}))
  // Turn the lead up behind the rail and into a chase under the gable.
  const tray=bay.atDepth(.133)
  loft(g,lead,[top-.037,top+.009].map(y=>tray.map(([x,z])=>[x,y+.012*(1.28+x)+.016*z,z])),
    {smooth:false,caps:true})
  course(g,lead,[[-1.155,top,0],[1.155,top,0]],
    [[-.01,.173],[.017,.173],[.017,.03],[.129,.024],[.129,.013],[.009,.021],[.009,.16],[-.01,.16]])
}

function riverBay(model,river){
  const g=face(river,bayX,0),top=12.224
  river.aperture({x:bayX,width:plan.at(-1)[0]-plan[0][0],top})
  const windows=[.762,.847,.762]
  const bay=bayRange(model,g,plan,top,(s,i)=>{
    if(i===1)gardenDoor(s)
    if(i===2)sash(s,'side-light',0,.462,1.54,.642)
    for(const [id,y,h] of tiers)sash(s,id,0,y,h,windows[i],{head:false})
  },{id:'cant',previous:[-1.435,0],next:[1.7,0]})
  const back=bay.atDepth(inner)
  loft(g,wall,[base,top].map(y=>back.map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  const rail=y=>plan.map(([x,z])=>[x,y,z])
  // Read the fascia in section from below. A narrow shadow separates
  // the fillet from the ovolo. Carry the throat over the splay mitres.
  const band=profile(-.023,0).projection(.05).fillet(.037).ovolo(.024,.032)
    .fillet(.011).projection(-.004).fillet(.006).projection(.016)
    .drip(.012,.006).projection(.018).fillet(.064).weather(.093,.036).points
  for(const [,y,h] of tiers){
    const spring=y+h
    for(const [i,s] of bay.leaves.entries()){
      const w=windows[i]
      course(s,stone,[[-w/2-.125,spring,0],[w/2+.125,spring,0]],
        [[-.161,0],[.014,0],[.025,.011],[.025,.142],[.017,.15],[-.161,.15]])
    }
    course(g,stone,rail(spring+.151),band)
  }
  crest(g,bay,top)
  g.obstacle(0,projection/2,1.18,projection)
  for(const k of sides)g.obstacle(k*.759,.29,.338,.58)
  return bay.leaves
}

function fronts(model,s){
  const river=model.elevation('river',s,{skin:true})
  const drive=model.elevation('drive',face(s,0,-depth,pi),{skin:true})
  const end=model.elevation('south',face(s,half,-depth/2,pi/2),{width:depth-2*facingDepth,skin:true})
  const leaves=riverBay(model,river)
  const single=-.997
  sash(river,'basement',single,.455,1.568,.922,{rows:4})
  for(const [id,y,h] of tiers){
    sash(river,id,single,y,h,.922)
    for(const k of sides){
      sash(river,id+'-pair-'+k,half/2+k*.628,y,h,1.024,{head:false,bed:false})
      sash(drive,id+(k<0?'-south':'-north'),k*half/2,y,h,1.12)
    }
    const a=half/2-1.236,b=half/2+1.236
    course(river,stone,[[a,y,0],[b,y,0]],seat)
    brickHead(river,half/2,y+h,b-a-.065,rubbing)
    for(const [i,x] of [-3.17,0,3.17].entries())sash(end,id+'-'+i,x,y,h,1.07)
  }
  // The feet of the dining-room wall are lost behind planting in the
  // early views. Ventilate below the timber floor as at Alexandra Road.
  for(const x of [-3.17,0,3.17])airBrick(end,x,.606)
  for(const k of sides)airBrick(drive,k*half/2,.606)
  for(const k of sides)airBrick(river,half/2+k*.628,.606)
  const run=perimeter([{face:river,to:bayX+plan[0][0]},leaves[0],
    {face:leaves[1],stopAt:[{x:0,width:1.13}]},leaves[2],
    {face:river,from:bayX+plan.at(-1)[0]},end,{face:drive,to:half-1.15}],{closed:false})
  run.moulding({y:.312,colour:baseBrick,profile:[[-.009,-.93],[.046,-.93],[.046,-.092],
    [.042,-.088],[.042,-.082],[.047,-.078],[.047,-.031],[.015,-.003],[-.009,.003]]})
  return {river,drive,end}
}

// The stack on the joint shows its narrow end over the cant in fig. 6.
// Corbel two brick beds over the shaft, flaunch out from three short
// clay mouths. The count behind the first is a choice.
function stack(model,s){
  const x=-half+.449,z=-2.13,crown=14.823,w=.609,d=1.298
  const plan=roofFootprint({x,z,width:w,depth:d})
  model.part('stack',{kind:'chimney',x,z,y:(crown+12.17)/2,width:w,height:crown-12.17,depth:d})
  s.box(x,(crown+12.17)/2,z,w,crown-12.17,d,wall)
  const path=plan.map(([u,v])=>[u,crown,v])
  course(s,rubbing,path,[[-.012,-.369],[.036,-.369],[.04,-.365],[.04,-.302],
    [.035,-.298],[.035,-.29],[.021,-.29],[.021,-.227],[.076,-.227],
    [.082,-.221],[.082,-.157],[.074,-.154],[.074,-.146],[.106,-.146],
    [.111,-.141],[.111,-.08],[.105,-.072],[.105,-.016],[.091,0],[-.012,0]],{loop:true,caps:false})
  const ring=(y,extra)=>roofFootprint({x,z,width:w+extra,depth:d+extra}).map(([a,b])=>[a,y,b])
  loft(s,material('render','#968777'),[ring(crown,.18),ring(crown+.014,.18),
    ring(crown+.099,-.067)],{smooth:false,caps:true})
  const clay=material('tile','#864f39'),shade=material('tile','#342c28')
  for(const dz of [-.414,0,.414]){
    revolve(s,clay,[[.087,.151],[.109,.151],[.153,.139],[.16,.142],[.16,.15],
      [.191,.15],[.196,.146],[.196,.114],[.189,.111],[.097,.111]].map(([h,r])=>[crown+h,r]),
      {x,z:z+dz,tolerance:.0011,creases:[1,2,3,4,5,6,7,8]})
    s.cyl(x,crown+.101,z+dz,.113,.113,.009,shade,20)
  }
  return {plan,apron:.134,upstand:.162}
}

function pipe(f,x,lip,reach){
  const z=.241,level=groundLevel(f,x,z)
  fallPipe(f,x,lip,level,reach,.115)
  // A removable iron grating under the curved shoe. Cast the bearing
  // into the rim and leave real slots above the dark trap.
  const g=retain(f,'gully')
  g.box(x,level-.032,z,.249,.074,.243,iron)
  for(const k of sides){
    g.box(x+k*.121,level+.012,z,.017,.026,.246,iron)
    g.box(x,level+.012,z+k*.117,.226,.026,.014,iron)
  }
  for(let i=-3;i<=3;i++)g.box(x+i*.031,level+.016,z,.012,.017,.223,iron)
}

// The inner pitches drain between the two gables. The lowest part
// of the lead runs beyond the verge. Keep its outlet clear of the
// rolled lip of the head and of both the upper window sills.
function valleyHead(f,low){
  const lip=low-.336,z=.185
  pipe(f,0,lip,z)
  const g=retain(f,'valley-head')
  const ring=(y,r)=>[[-r,y,z-r],[r,y,z-r],[r,y,z+r],[-r,y,z+r]]
  const levels=[[-.09,.051],[-.034,.059],[.05,.14],[.07,.157],
    [.161,.157],[.169,.166],[.178,.166],[.178,.158],[.171,.15],
    [.071,.15],[.055,.135],[-.035,.053]]
  loft(g,iron,levels.map(([h,r])=>ring(lip+h,r)),{smooth:false})
  course(g,iron,ring(lip+.061,.156),[[0,0],[.011,.005],[.011,.016],[0,.023]],{loop:true,caps:false})
  for(const k of sides){
    g.box(k*.169,lip+.127,.023,.071,.045,.054,iron)
    g.cyl(k*.188,lip+.127,.055,.009,.011,.012,iron,6,0,pi/2)
  }
  sweep(f,lead,[[0,low+.011,-.249],[0,low+.008,.066],[0,low-.085,.21],[0,low-.109,.21]],
    [[-.083,.13],[-.019,0],[.019,0],[.083,.13],[.077,.13],[.015,.008],
      [-.015,.008],[-.077,.13]],{closed:true,caps:true})
}

// Cowley House's hipped slate finishes 410 mm north of the new wall.
// Fold the lead into the bed under both pitches and drop it 33 mm
// towards the rainwater head at the garden end of that parapet.
function partyValley(s){
  const path=[[-half,12.312,-.27],[-half,12.345,-depth]]
  const pan=[[-.016,.155],[.012,.155],[.012,.009],[.389,.009],[.391,.1],
    [.466,.1],[.466,.094],[.397,.094],[.395,0],[.006,0],[.006,.15],[-.016,.15]]
  // From river to drive, a positive sweep offset is south.
  sweep(s,lead,path,pan.map(([d,h])=>[-d,h]),{closed:true,caps:true})
}

function roof(model,s,{river,drive,end}){
  const span=half/2,d=depth/2,fall=rise/span
  const {reach,thickness}=pitchSection(half,rise),peak=eaves+rise+thickness/2
  const wings=[]
  for(const k of sides){
    const x=k*span,run=span+reach
    s.gable(x,eaves,-d,depth,rise,half,wall,pi/2)
    wings.push({x,z:-d,y:peak-run*fall,width:depth+.12,depth:2*run,rise:fall*run,yaw:pi/2})
    const pitch=face(s,x,-d,pi/2)
    ridgeCap(pitch,0,peak,0,depth+.17,fall,slate)
    for(const side of sides)for(const slope of sides)verge(pitch,side*d,eaves,0,span,rise,slope,side,slate)
  }
  roofPlanes(s,{wings,colour:slate,thickness,openings:[stack(model,s)],seams:j=>j.kind!=='ridge'})
  partyValley(s)
  for(const gable of [river,drive])valleyHead(gable,peak-span*fall)
  const lip=eaves-.108
  course(end,trim,[[-d,lip,0],[d,lip,0]],
    [[-.04,-.076],[.062,-.076],[.068,-.07],[.068,-.047],[.063,-.04],
      [.063,-.036],[.068,-.031],[.068,.078],[-.04,.14]])
  eavesGutter(end,depth+.128,lip)
  for(const k of sides)pipe(end,k*(d-.38),lip,.162)
}

export function dayWing(f){
  const s=face(f,dayPlan.north+half,dayPlan.front)
  const outline=[[-half,0],...plan.map(([x,z])=>[x+bayX,z]),[half,0],[half,-depth],[-half,-depth]]
  const model=building(s,{id:'st-hildas/day',width,depth,base,eaves,wall,
    period:'1900',source:'NHLE 1369685, OXHILD16 §6.7.1 figs 11–12 (1897–98 addition). Taunt POX0150671 (1900), POX0150669–70 (1904), POX0150673 (1911). A Concise History figs 6–7.',
    inferred:'Division against Cowley House and valley axis within the OS outline. Cant depths, crest profiles, basement joinery, drive and exposed south lights, flues and rainwater fittings inferred.',
    outline:outline.map(p=>s.survey(...p)),roof:{rise,axis:'east-west',cover:slate}})
  s.footprintPolygon(outline)
  s.block(0,-depth/2,width,depth,false)
  s.box(-inner/2,(eaves+base)/2,-depth/2,width-inner,eaves-base,depth-2*inner,wall)
  const elevations=fronts(model,s)
  roof(model,s,elevations)
}
