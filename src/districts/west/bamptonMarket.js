import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {abuttingPassage} from '../../architecture/mitredRange.js'
import {gableFace} from '../../architecture/gable.js'
import {retain} from '../../core/placement.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {openingContour,wallOpening,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {facade,facingDepth} from '../../core/facade.js'
import {column} from '../../architecture/classical/orders.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {scroll} from '../../architecture/craft/wrought.js'
import {plot,light,entry,rail as ironRail,atticRoof,cottages,yard} from './bamptonFabric.js'
import {face,gradedSill,groundLevel,iron,oak,pi,pitch,run,sides,slate,stack,trim} from '../../architecture/range.js'
import {boundary,brick,buff,green,lime,stone,tile} from '../east/oldHeadingtonFabric.js'
import {gravel,parcel,path} from '../../landscape/cover.js'

const rubble=material('rubble',stone),pale=material('rubble',buff),wash=material('render',lime)
const dress=material('ashlar','#d1c1a2'),cream=material('paint',lime),umber=material('paint','#4e4035')
const market='BCA 2025.8128 plates 2–4, 7–8. BCA 2022.3831 OS 1899, SP3103 later revision.'
const dressed=new Color(dress.tint),bed=new Color('#bfaf93')
const hallFloor=3.58,impost=2.075,hallEaves=7.31

// 2022.3718. The key belongs to the projecting rim, the moulding stops
// on the impost band. Carry both fillets round on the same arch centre.
function keyAndRing(f,x,y,r,lower){
  const q=mouldings(f,380),d=lower?1:.72
  const profile=[[0,-.006],[0,.049],[.038,.073],[.053,.073],[.053,.04],[.156,.04],
    [.18,.096],[.209,.096],[.221,.067],[.221,-.004]].map(([a,b])=>[a*d,b*d])
  section(archPath(x,y,r,r,false,10),profile,(...p)=>q(dressed,...p))
  const wedge=[[-.092,-.016],[.092,-.016],[.144,.34],[-.144,.34]].map(([a,b])=>[x+a*d,y+r+b*d])
  const trace=stoneTrace(q)
  trace.plane(dressed,.141*d,wedge)
  trace.bevel(dressed,wedge,.141*d,wedge,0)
}

function hallArch(f,x,width,usage,id){
  const a=retain(face(f,x,0),'market-hall-iron'),r=1.064,sill=-.75,depth=.58
  const cut=radius=>openingContour({x,width:radius*2,sill,head:impost+radius,rise:radius,steps:10})
  const throat=cut(r-.046)
  // The transverse arches meet at the outside arris. A dressed end cap
  // would lie on the neighbouring rubble face. Only the middle pair
  // projects beyond its neighbours and exposes a return.
  wallOpening(f,{width,top:hallFloor,base:sill,depth,front:pale,back:pale,lining:dressed,endCaps:usage==='passage',
    layers:[{depth:0,cut:cut(r)},{depth:.09,cut:throat},{depth:depth-.08,cut:throat},{depth,cut:cut(r)}]})
  f.part(id,{kind:usage,x,y:(impost+r)/2,width:2*(r-.046),height:impost+r,depth,spring:impost,rise:r})
  for(const [k,edge] of [[-1,-width/2],[1,width/2]]){
    const v=edge-x,span=Math.abs(v)-r,u=(v+k*r)/2
    a.box(u,-.187,.012,span,.974,.139,dress)
    a.box(u,.324,.037,span,.094,.162,dress)
    a.box(u,impost,.025,span,.137,.172,dress)
    a.box(u,impost+.084,.045,span,.04,.18,dress)
    if(usage==='passage'){
      a.obstacle(u,-.25,span+.08,.69)
      a.box(u,impost,-depth,span,.116,.102,dress)
      a.box(u,.143,-depth,span,.378,.09,dress)
    }
  }
  // TOWNHA~2. The transom carries the three uprights in the lunette.
  // Leave these lights in place even above the open gates.
  const engine=usage==='engine',back=engine?'#474f40':'#4e4336'
  const light=archPath(0,impost,r-.03,r-.03,false,10)
  stoneTrace(glassFaces(a,640)).plane(new Color('#748189'),-.173,light)
  a.box(0,impost,-.157,2*r,.082,.143,back)
  a.box(0,impost+.456,-.167,1.857,.044,.096,lime)
  for(const u of [-.51,0,.51]){
    const h=Math.sqrt((r-.026)**2-u*u)
    a.box(u,impost+h/2,-.166,.044,h,.099,lime)
  }
  // 2022.3718 and TOWNHA~2. Two rails below the pointed pickets.
  // Keep the same half-leaf whether folded in or shut. Infer a narrow
  // stile, pintle and box latch at the centre of the paired screens.
  for(const k of sides){
    if(engine){
      const frame=material('wood',back)
      a.box(k*.511,.895,-.206,1.018,2.36,.125,frame)
      for(let j=1;j<=2;j++){
        const u=k*(j-.5)*.51
        face(f,x,0).box(u,1.449,-.128,.347,1.032,.041,{inset:'#272e2a'})
        for(const side of sides)a.box(u+side*.192,1.449,-.114,.038,1.103,.079,frame)
      }
      for(const j of [.14,.887,1.998])a.box(k*.508,j,-.114,.99,.101,.084,frame)
      for(let j=0;j<6;j++)a.box(k*(j+.516)*.166,.51,-.124,.156,.649,.071,frame)
      for(const y of [.36,1.74])a.box(k*.603,y,-.12,.858,.069,.05,iron)
      continue
    }
    const open=usage==='passage'
    const gate=open?face(a,k*.974,-.604,-k*pi/2):face(a,k*.49,-.115)
    if(open)a.obstacle(k*.976,-.604,.065,.963)
    else a.box(k*.511,.895,-.303,1.018,2.36,.125,pale)
    for(const j of sides)gate.box(j*.468,.921,0,.042,1.751,.041,iron)
    for(let i=-3;i<=3;i++){
      gate.box(i*.118,.93,0,.026,1.759,.029,iron)
      gate.cyl(i*.118,1.861,0,.002,.036,.103,iron,4)
    }
    for(const y of [.093,.875,1.646])gate.box(0,y,0,.974,.052,.051,iron)
    for(const y of [.093,1.646]){
      a.box(k*1.036,y,-.119,.156,.077,.092,iron)
      a.cyl(k*.974,y,-.115,.039,.039,.182,iron,8)
    }
    if(k>0){
      gate.box(-.43,.882,.025,.136,.232,.078,iron)
      gate.cyl(-.433,.91,.082,.027,.027,.065,iron,8,0,pi/2)
    }else gate.box(.421,.268,.033,.031,.522,.037,iron)
  }
}

// The small open housing behind the ridge in TOWNHA~2 predates
// the Southby clock (1908, BAD156 plaque in BCA 2024.7813).
// Retain the bell interpretation. Yoke, bearings and profile inferred.
function hallBell(f){
  const wood=material('wood',oak),lead=material('lead','#696a66')
  const bell=retain(f,'hall-bell')
  bell.box(0,9.301,0,.738,.245,.696,wood)
  bell.box(0,9.435,0,.817,.047,.779,lead)
  for(const k of sides){
    bell.box(k*.311,10.079,0,.102,.104,.711,wood)
    bell.box(0,10.081,k*.285,.622,.104,.096,wood)
    for(const j of sides){
      bell.box(k*.311,9.744,j*.285,.087,.599,.087,wood)
      bell.beam(k*.311,9.868,j*.285,k*.311,10.063,j*.101,.044,wood)
    }
    bell.box(k*.307,9.985,0,.098,.113,.158,iron)
  }
  bell.cyl(0,9.989,0,.034,.034,.791,iron,10,pi/2)
  bell.box(0,9.953,0,.476,.117,.136,wood)
  for(const k of sides)bell.box(k*.097,9.921,0,.033,.168,.152,iron)
  revolve(f,new Color('#84623b'),[[9.837,.042],[9.792,.106],[9.691,.126],
    [9.612,.144],[9.576,.193],[9.539,.212],[9.543,.248],[9.571,.242],
    [9.608,.201],[9.649,.173],[9.766,.146],[9.814,.139],[9.84,.117],
    [9.849,.068],[9.907,.055]],{steps:18,creases:[5,6,7,12]})
  bell.cyl(0,9.719,0,.019,.016,.312,iron,8)
  bell.ball(0,9.56,0,.057,.066,.057,iron)
  pitch(bell,0,10.133,0,.76,.799,.296,slate,oak)
  bell.cyl(0,10.624,0,.021,.028,.538,iron,6)
}

function hallGable(model,id,plane,w,usage){
  // The central breakfront casts a narrow shadow in the oblique.
  gableFace(plane,{width:w,base:hallFloor,eaves:hallEaves,rise:1.978,wall:pale})
  const f=model.elevation(id,plane,{width:w,base:-.75,top:9.29})
  const x=1.361,brackets=retain(f,'hall-eaves')
  for(const k of sides){
    // The outer pier is wider than half the shared centre pier.
    const a=face(f,k*w/4,0)
    a.part=(name,p)=>f.part(name,{...p,x:k*x})
    hallArch(a,k*(x-w/4),w/2,usage,k<0?'arch-left':'arch-right')
    f.box(k*(w/2+1.795)/2,6.473,.016,w/2-1.795,.107,.096,dress)
    f.beam(k*(w/2+.344),7.122,.43,0,9.273,.43,.095,oak)
    for(let i=0;i<=5;i++){
      const u=k*(.324+i*.647),y=9.148-Math.abs(u)*.534
      brackets.box(u,y,.176,.108,.146,.52,oak)
      brackets.beam(u,y-.363,-.014,u,y-.049,.287,.077,oak)
    }
  }
  for(const [j,u] of [-1.357,0,1.357].entries()){
    f.opening({id:'sash-'+j,x:u,y:5.58,kind:'fan',width:.876,height:2.662,lights:2,rows:4,trim:cream})
    if(u)brackets.box(u/2,6.473,.018,.481,.11,.096,dress)
  }
  return f
}

function hallSide(model,id,plane,south){
  const centre=hallGable(model,id,face(plane,0,.137),7.48,'passage')
  for(const k of sides){
    const x=k*5.62,w=3.76
    const f=model.elevation(id+(k<0?'-left':'-right'),face(plane,x,0),{width:w,base:hallFloor,skin:true})
    const brackets=retain(f,'hall-eaves')
    hallArch(f,0,w,south&&k>0?'engine':'library','arch')
    f.aperture({width:1.582,base:4.994,top:5.989})
    f.box(0,5.491,-.108,1.582,.995,.113,material('ashlar','#b5a488'))
    if(south){
      brackets.ball(0,5.48,-.046,.162,.191,.039,iron)
      brackets.ball(0,5.48,-.013,.132,.155,.021,'#ae864c')
    }
    f.box(0,6.473,.021,w,.107,.102,dress)
    f.box(0,7.207,.166,w+.386,.132,.18,oak)
    for(let j=0;j<5;j++)brackets.beam((j-2)*.751,6.997,-.03,(j-2)*.751,7.311,.239,.098,oak)
    centre.box(k*3.706,5.387,-.114,.068,3.609,.175,pale)
  }
}

// Wilkinson's 1838 hall. Retain the EA ridge datum (9.3 m). West Ox
// Arts records the 1870 engine store and the 1884/1891 reading room.
// The division one bay in from either end is inferred. BCA 2022.3718
// supplies west grilles, sashes and eaves, but already shows the extension.
// BCA 2024.7813 p18 (captioned 1903, TOWNHA~2) shows closed grilles
// and calls the arches blocked. Choose the earlier open market passage
// in the middle, with the screens turned in. Its survival is uncertain.
function townHall(){
  const f=run(-19526.6,3319.9,-19511.6,3319.5),depth=7.48
  const model=building(f,{id:'bampton/market/town-hall',width:15,depth,eaves:hallEaves,wall:pale,
    period:1905,source:market+' NHLE 1198742. BCA 2022.3718, 2024.7813 pp3,18.',
    inferred:'Open central arcade despite TOWNHA~2 caption. East before the 1906 extension.'})
  f.footprint(0,-depth/2,15,depth)
  f.box(0,(hallEaves+hallFloor)/2,-depth/2,14.68,hallEaves-hallFloor,depth-.32,pale)
  hallSide(model,'front',f,true)
  hallSide(model,'north',face(f,0,-depth,pi),false)
  for(const k of sides){
    hallGable(model,k<0?'west':'east',face(f,k*7.5,-depth/2,k*pi/2),depth,'library')
    // The hall projects 137 mm beyond the outer bays. Take the dividing
    // wall into the back of this pier too, closing the daylight slot.
    f.box(k*5.32,1.407,-depth/2,3.22,4.34,depth-.872,pale)
    f.obstacle(k*5.60,-depth/2,3.83,depth+.083)
    const lining=face(f,k*3.71,-depth/2,-k*pi/2)
    lining.box(0,.153,.038,6.586,.33,.091,dress)
    for(let j=-3;j<=3;j++)lining.box(j*.868,3.427,.186,.137,.309,.428,oak)
  }
  f.box(0,3.547,-depth/2,7.49,.084,6.623,'#cbc2ad')
  for(let j=-3;j<=3;j++)f.box(0,3.415,-depth/2+j*.868,7.471,.187,.143,oak)
  const fittings=retain(f,'town-hall-roof')
  fittings.cyl(-7.935,10.147,-depth/2,.026,.054,4.417,lime,8)
  for(const y of [8.058,9.22]){
    fittings.box(-7.701,y,-depth/2,.514,.073,.094,iron)
    fittings.cyl(-7.935,y,-depth/2,.069,.069,.115,iron,10)
    fittings.beam(-7.522,y-.341,-depth/2,-7.912,y,-depth/2,.056,iron)
  }
  fittings.box(2.673,9.262,-depth/2,.756,1.718,.583,dress)
  fittings.box(2.673,10.143,-depth/2,.872,.127,.694,trim)
  for(const k of sides)fittings.box(2.673+k*.168,10.209,-depth/2,.211,.012,.273,'#37342e')
  hallBell(face(f,6.958,-depth/2))
  const gables=[{z:.137},{z:-depth-.137,yaw:pi},
    ...sides.map(k=>({x:k*7.5,z:-depth/2,yaw:k*pi/2}))]
  repeatRelief(f,gables,g=>{
    for(const u of [-1.357,0,1.357])keyAndRing(g,u,6.473,.438,false)
    for(const k of sides)keyAndRing(g,1.361*k,impost,1.064,true)
  })
  repeatRelief(f,[{},{z:-depth,yaw:pi}],g=>{
    for(const k of sides)keyAndRing(g,5.62*k,impost,1.064,true)
  })
  const openings=[[6.958,.733,.687],[2.673,.749,.577]].map(([x,width,d])=>({
    plan:roofFootprint({x,z:-depth/2,width,depth:d}),apron:.156,upstand:.133}))
  roofPlanes(f,{openings,wings:[{z:-depth/2,width:15.96,depth:8.37,y:7.161,rise:2.21},
    {z:-depth/2,width:8.68,depth:8.37,y:7.161,rise:2.21,yaw:pi/2}],colour:slate,thickness:.082})
}

// Timber lintels on the inn, flatter stone heads next door.
function casement(f,id,x,y,w=1.36,h=1.22,n=3,paint=cream,head=dress){
  f.opening({id,x,y,width:w,height:h,kind:'casement',lights:n,rows:2,trim:paint})
  f.box(x,y+h/2+.071,.014,w+.28,.134,.139,head)
}
function backRooms(f,stations,y=4){
  for(const [j,x] of stations.entries()){
    casement(f,'chamber-'+j,x,y,1.075,1.16,2)
    if(!j)entry(f,'yard-door',x,oak,.91,1.98,0,'boarded')
    else casement(f,'kitchen-'+j,x,1.42,1.22,1.14,2)
  }
}

// Stone kerb below the palings. Keep both the kerb and the rail
// independent of the door sills up the slope from Bridge Street.
function rail(f,left,right,z){
  ironRail(f,left,right,z)
  f.beam(left,groundLevel(f,left,z),z,right,groundLevel(f,right,z),z,.169,bed)
}

// The cheek ends where the gentler pitch of the dormer meets the slates.
function talbotRoof(f,{width,depth,eaves,rise,colour}){
  const pitch=rise*2/depth,z=-.82,base=eaves-z*pitch,top=base+1.07
  const run=1.07/(pitch-.21),a=.758,openings=[]
  for(const x of [-3.54,3.14]){
    const g=face(f,x,z),draw=mouldings(g,900),paint=new Color('#63513d')
    const light=facade(g,2*a,top,base-.04,umber)
    g.box(0,(top+base)/2,-.21,2*a,1.07,.12,oak)
    g.box(0,base+.531,0,1.156,.896,.06,{window:{kind:'casement',width:1.156,height:.896,
      lights:2,rows:2,trim:cream,sill:dress,glass:material('glass','#40484b'),depth:light(0,base+.531,1.156,.896)}})
    for(const u of [-a,a]){
      draw(paint,[u,base,0],[u,top,0],[u,top+.21*run,-run])
      g.beam(u,top,.118,u,top+.21*run,-run,.089,oak)
    }
    const cover=[[-a-.087,top,.144],[a+.087,top,.144],[a+.087,top+.21*run,-run],[-a-.087,top+.21*run,-run]]
    roofPlanes(g,{faces:[cover],colour,thickness:.072,seams:false})
    openings.push({plan:roofFootprint({x,z:z-run/2,width:2*a,depth:run}),upstand:.051})
  }
  const peak=eaves+rise
  for(const x of [-6.744,2.12])openings.push(roofStack(f,{x,z:-depth/2,width:1.16,depth:.759,base:peak-.93,
    shoulder:peak-.31,sill:peak+.164,top:peak+(x<0?1.34:.92),flues:2,pots:false,colour:dressed}))
  roofPlanes(f,{wings:[{z:-depth/2,width:width+.084,depth,y:eaves,rise}],openings,colour,thickness:.087})
}

// BCA 2025.8128/4,7. The canted sash projects from the rendered room
// spanning the carriage entry. The posting door to its right is separate.
function coachEntry(){
  // Offset the party walls of the draper and the inn to the ridge.
  // Each cheek loses width towards the yard. Keep the opening square.
  const from=[-19523.365,3343.453],to=[-19528.611,3346.625]
  const centre=run(...from,...to),w=centre.w,d=6.28,h=5.84,soffit=2.78
  const f=face(centre,0,d/2),x=-.362,r=1.746,base=-.962
  const joint=abuttingPassage(centre,{from,to,previous:[-19510.565,3338.583],next:[-19538.811,3357.575],
    depth:d,base,eaves:h,wall:wash,width:2*r,height:soffit,x})
  const model=building(f,{id:'bampton/market/carriage',period:1905,width:w,depth:d,eaves:h,wall:wash,
    outline:joint.outline,source:market+' NHLE 1283971.',inferred:'Carriage gate left open as in plate 4. Rear proportions.'})
  const front=model.elevation('front',joint.skin(f,1),{base})
  const rear=model.elevation('rear',joint.skin(face(f,0,-d,pi),-1),{base})
  front.aperture({x,width:2*r,top:soffit})
  rear.aperture({x:-x,width:2*r,top:soffit})
  const ridge=[[-w/2,h+2.46,0],[w/2,h+2.46,0]]
  const eave=(k,z)=>[k*w/2+(k<0?-.1822:.2844)*z,h,z]
  const draw=mouldings(centre,640)
  for(const k of sides)draw(new Color(wash.tint),eave(k,d/2),eave(k,-d/2),ridge[k<0?0:1])
  roofPlanes(centre,{faces:sides.map(k=>[...ridge,eave(1,k*d/2),eave(-1,k*d/2)]),colour:slate,thickness:.095})
  front.bay({id:'canted-sash',x:-.29,y:4.73,width:3.07,frontWidth:1.57,projection:.765,lights:1,
    height:1.677,columns:4,rows:4,returnColumns:2,base:2.98,top:5.677,surround:wash,trim:umber,courses:[3.768]})
  // Both party walls converge over the coachway towards the court.
  light(rear,'left',-1.112,4.339,1.128,1.457)
  light(rear,'right',1.374,4.339,1.128,1.457)
  entry(front,'door',2.241,oak,1.356,2.373,0,'boarded')
  for(const k of sides){
    const side=face(f,x+k*r,0)
    side.box(0,1.3,.046,.218,2.958,.27,oak)
    side.box(-k*.091,1.39,-1.109,.123,2.73,2.157,'#554a37')
    for(const y of [.36,2.215])side.box(-k*.16,y,-1.063,.044,.085,1.972,iron)
    side.obstacle(-k*.093,-1.067,.149,2.237)
  }
  front.part('coachway',{kind:'passage',x,y:soffit/2,height:soffit,width:r*2-.35,depth:d})
  for(let i=0;i<7;i++)f.box(x,2.712,-.103-i*1.012,2*r,.14,.196,oak)
  path([f.survey(x,2.16),f.survey(x,-d-3.4),[-19520,3356]],3.18,gravel)
}

// 8128/2 and 8 show the projecting lantern on a cantilever, independent
// of the low porch roof and the tall square board out on the pavement.
function innPorch(f,x){
  const p=retain(face(f,x,0),'talbot-porch')
  for(const k of sides){
    p.box(k*.808,1.24,1.329,.113,2.55,.113,green)
    p.beam(k*.808,2.398,1.329,k*.808,2.398,0,.119,green)
    p.beam(k*.808,2.38,1.369,0,2.879,1.369,.099,lime)
    p.beam(k*.808,1.906,1.329,k*.808,2.398,.713,.077,green)
    p.obstacle(k*.808,1.329,.134,.134)
  }
  roofPlanes(p,{wings:[{width:1.582,depth:1.888,rise:.603,y:2.403,z:.759,yaw:pi/2}],colour:slate,thickness:.071})
  const bracket=face(p,0,.032,pi/2)
  bracket.beam(0,3.643,0,-1.767,3.643,0,.047,iron)
  scroll(bracket,{x:-.412,y:3.813,radius:.172,turns:.836,hand:1,to:[-1.606,3.643,0]})
  const lamp=retain(face(f,x,1.767),'talbot-lamp')
  lamp.cyl(0,3.562,0,.031,.046,.227,iron,8)
  lamp.cyl(0,3.381,0,.204,.267,.133,iron,4,0,0,pi/4)
  lamp.cyl(0,3.114,0,.251,.168,.416,'#d5b987',4,0,0,pi/4)
  lamp.cyl(0,2.881,0,.183,.134,.073,iron,4,0,0,pi/4)
  for(const k of sides)for(const j of sides)lamp.beam(.126*k,2.908,.126*j,.182*k,3.331,.182*j,.026,iron)
}

function talbot(){
  const source=market+' NHLE 1283971. BCA 2023.5165 for the surviving canted return.'
  const {front:f,rear}=plot('market/talbot',[-19531,3344.4,-19541.2,3355.35],8.27,5.38,3.19,pale,tile,
    {source,roof:talbotRoof,inferred:'Porch depth, colour, rear rooms. Omit late rounded porch.'})
  for(const [i,x] of [-4.918,.113,5.132].entries())casement(f,'upper-'+i,x,4.095,1.73,1.29,3,umber,oak)
  entry(f,'porch-door',-2.18,green,1.21,2.21)
  entry(f,'side-door',3.554,green,.896,2.073,0,'boarded')
  innPorch(f,-2.18)
  casement(f,'left',-5.21,1.453,1.922,1.192,3,umber,oak)
  casement(f,'right',5.369,1.382,1.332,1.123,2,umber,oak)
  f.bay({id:'taproom',x:.423,width:3.216,frontWidth:3.216,projection:1.022,joinery:'casement',lights:5,
    rows:2,height:1.264,y:1.605,base:-.53,top:2.381,trim:umber,surround:pale,
    roof:{out:.116,ridge:[[-.708,3.022,0],[.708,3.022,0]],colour:tile,thickness:.078}})
  f.obstacle(.423,.511,3.216,1.022)
  f.cyl(2.507,2.56,.123,.056,.056,5.245,iron,9)
  f.cyl(.113,4.856,.108,.108,.108,.065,iron,10,0,pi/2)
  backRooms(rear,[-.616,4.941])
  coachEntry()
  rail(f,-7.45,-3.035,2.106)
  rail(f,-1.284,7.481,2.106)
  // The board presents its thin edge to the square (plate 4).
  const pole=face(f,4.162,4.043,-pi/2),y=groundLevel(pole,0,0)
  pole.box(0,y+1.83,0,.23,4.72,.23,lime)
  pole.obstacle(0,0,.24,.24)
  pole.box(0,y+3.87,0,1.76,.17,.24,lime)
  for(const k of sides){
    pole.beam(0,y+2.94,0,k*.77,y+3.85,0,.096,lime)
    pole.sign('TALBOT',0,y+4.39,k*.114,1.49,.69,lime,iron,k<0?pi:0)
  }
  pole.box(0,y+4.39,0,1.58,.82,.21,lime)
  pole.box(0,y+4.84,0,1.72,.12,.37,oak)
  const annex=plot('market/annex',[-19541.2,3355.35,-19546.35,3361.1],7.86,5.28,2.047,material('brick','#945845'),slate,
    {source,leftBoundary:[-19535.149,3360.985],rightBoundary:[-19537.781,3366.176]})
  for(const k of sides)light(annex.front,k<0?'room-1':'room-2',k*1.671,4.064,1.029,1.537,'sash',1,2)
  entry(annex.front,'door',-1.671,oak)
  light(annex.front,'window',1.671,1.412,1.08,1.564)
  rail(annex.front,-3.822,-2.392,2.106)
  rail(annex.front,-.918,3.617,2.106)
  backRooms(annex.rear,[-1.916,1.673])
  stack(annex.front,2.874,7.893,-3.94,4,buff)
  balconyHouse()
}

// NHLE 1053592 identifies the balcony house, then a house and shop.
// Only the centre bay has a porch. The thin outer sill band catches
// daylight above the two faceted windows. The iron pattern is inferred.
// BCA 2024.7813 p8 looking NE: smooth face, dark coursed rubble end,
// plain chimney caps, balcony bearer continuing as a thin string.
function balconyHouse(){
  const host=run(-19546.35,3361.1,-19553.4,3373),width=host.w,depth=9.96,eaves=8.67
  const model=building(host,{id:'bampton/market/balcony-house',width,depth,eaves,wall:rubble,period:1905,
    source:market+' NHLE 1053592, BCA 2024.7813 p8.',inferred:'Rear lights, grille pattern, shop joinery and contents.'})
  host.box(0,eaves/2-.55,-depth/2,width,eaves+1.1,depth-2*facingDepth,rubble)
  host.block(0,-depth/2,width,depth)
  const f=model.elevation('front',host,{base:-1.1,skin:true,wall:dress})
  const rear=model.elevation('rear',face(host,0,-depth,pi),{base:-1.1,skin:true})
  const openings=[]
  for(const x of [-4.623,0,4.623]){
    light(f,'second-'+x,x,7.358,1.282,1.748,'sash',3,2)
    light(rear,'attic-'+x,-x,7.418,1.202,1.435)
    if(x){
      light(f,'first-'+x,x,4.495,1.306,1.815,'sash',3,2)
      f.bay({id:x<0?'stone-bay':'timber-bay',x,width:3.346,frontWidth:2.076,projection:.983,
        lights:1,columns:3,rows:4,height:1.896,y:1.608,base:-.42,top:x<0?3.087:2.894,
        surround:x<0?dress:green,trim:cream,courses:x<0?[2.797]:[]})
      f.obstacle(x,.453,3.153,.957)
    }else{
      f.door({id:'balcony-doors',height:2.147,sill:3.234,width:1.583,paint:green,trim:lime,kind:'glazed',paired:true})
      // The narrow case is sheltered under the projection, clear of
      // both doors. No legible tenant on the board in the photograph.
      f.part('shop-display',{kind:'shopfront',x:0,y:1.604,width:2.676,height:1.987,projection:.308})
      f.aperture({x:0,width:2.676,base:.61,top:2.598})
      f.box(0,1.604,-.139,2.676,1.986,.042,{inset:'#3f3731'})
      const frame=retain(f,'balcony-case')
      frame.box(0,.123,.106,2.776,1.02,.374,green)
      frame.box(0,2.648,.091,2.825,.184,.493,green)
      for(const k of sides)frame.box(k*1.341,1.591,.082,.093,1.949,.432,green)
      for(const y of [.639,1.336])frame.box(0,y,.072,2.777,.072,.468,oak)
      const counter=face(f,0,-.326)
      for(const [j,v] of [-.831,-.287,.361,.908].entries())goods(counter,v,.675,j,0,{trade:'parcels'})
      clearPane(face(f,0,.397),0,1.601,2.627,1.936)
      for(const u of [-.661,0,.661])frame.box(u,1.591,.297,.046,1.944,.062,green)
      frame.box(0,2.196,.294,2.637,.064,.069,green)
    }
    const top=x===0?11.744:10.636
    const tone=x<0?material('brick','#d6c6a8'):dress
    f.box(x,top-1.269,-4.87,1.287,2.558,.857,tone)
    f.box(x,top,-4.87,1.479,.162,1.023,tone)
    f.flue(x,top+.094,-4.87)
    openings.push({plan:roofFootprint({x,z:-4.87,width:1.287,depth:.857})})
  }
  for(const k of sides){
    host.box(0,eaves-.159,-depth/2+k*(depth/2-.034),width+.183,.203,.257,dress)
    host.box(0,eaves-.052,-depth/2+k*(depth/2-.013),width+.327,.091,.351,oak)
    host.box(k*(width/2-.028),eaves-.159,-depth/2,.239,.203,depth-.325,dress)
    host.box(k*(width/2-.009),eaves-.052,-depth/2,.345,.091,depth-.377,oak)
  }
  roofPlanes(host,{openings,colour:slate,thickness:.095,
    wings:[{width:width+.414,depth:depth+.414,z:-depth/2,y:eaves,rise:2.23,hip:4.982}]})
  backRooms(rear,[-3.906,.317,4.187],4.517)
  f.course({y:6.192,height:.138,depth:.171,z:.032,material:dress})
  f.course({y:3.024,height:.104,depth:.144,z:.032,material:dress})
  f.course({y:.217,height:.418,depth:.133,z:.033,material:dress})
  const hand=retain(f,'balcony-iron'),w=5.772
  for(const k of sides){
    entry(f,k<0?'house':'shop',2.021*k,green,k<0?1.005:.86,2.109,.31,k<0?'panelled':'glazed')
    const x=k*2.573,z=1.128,h=gradedSill(f,x,.49,.053,z)
    f.box(x,h-.221,z,.475,.442,.475,dress)
    column(f,{x,z,y:h,height:2.678-h,order:'doric',radius:.157,colour:buff,trim:trim})
    f.obstacle(x,z,.481,.481)
    f.box(x,2.758,z,.51,.161,.518,dress)
    f.box(x,2.823,.59,.434,.198,1.18,dress)
  }
  for(const [y,h,d,paint] of [[2.922,.233,1.397,lime],[3.057,.079,1.472,trim],[3.128,.077,1.502,slate]])
    f.box(0,y,d/2,w,h,d,paint)
  function railings(g,length,count){
    for(const y of [3.251,3.941,4.058])g.box(0,y,0,length,.042,.058,iron)
    for(let i=0;i<=count;i++)g.box(length*(i/count-.5),3.606,0,i%4?.025:.053,.908,.04,iron)
  }
  railings(retain(face(f,0,1.423),'balcony-front'),5.594,32)
  for(const k of sides)railings(retain(face(f,k*2.797,.7115,k*pi/2),'balcony-end'),1.423,8)
  repeatRelief(f,Array.from({length:8},(_,i)=>({x:(i-3.5)*.69925,z:1.456})),g=>{
    for(const k of sides)scroll(g,{x:k*.154,y:3.736,radius:.117,turns:1.07,hand:k,
      start:k>0?.41:pi-.41,to:[0,3.26,0],colour:iron})
  })
  hand.box(0,4.081,1.419,5.771,.042,.118,iron)
  rail(f,-6.891,-2.972,1.762)
  rail(f,2.972,6.89,1.762)
}

// BCA 2023.6121, pre-1915. The grocery shows two broad *flat* cases
// with separate, deep hooded doors. The bowed replacements, lost hoods
// and vanished dormers are recorded in NHLE 1367673. Kelly 1911 p26.
function eeles(){
  const {front:f,rear}=plot('market/eeles',[-19500.62,3333.015,-19511.7,3335.6],7.57,5.94,3.36,
    pale,tile,{source:market+' BCA 2023.6121, NHLE 1367673. Kelly 1911 p26.',
      inferred:'Paint, signs retained into 1905, stock. Rear doors.',roof:atticRoof([-2.522,2.341],[-4.896,4.867])})
  for(const [j,x] of [-2.532,2.356].entries()){
    light(f,'room-'+j,x,4.527,1.352,1.948)
    f.box(x,5.584,.049,1.613,.137,.207,lime)
    const u=x-2.033,h=entry(f,'entry-'+j,u,oak,1.266,2.286,.608,j?'glazed':'panelled')
    const draw=mouldings(f,380)
    section(archPath(u,h-.603,.743,.743,false),[[0,-.017],[0,.397],[.034,.432],[.127,.432],[.161,.371],[.161,0]],
      (...p)=>draw(dressed,...p))
    for(const k of sides)f.box(u+k*.778,h-.653,.158,.186,.135,.369,dress)
    // Four panes across, five high. The shelves stop short of the glass.
    const v=x+.189
    f.part('display-'+j,{kind:'shopfront',x:v,y:1.678,width:2.366,height:2.291,projection:.417})
    f.aperture({x:v,width:2.366,base:.658,top:2.829})
    f.box(v,.123,.14,2.452,1.129,.581,pale)
    f.box(v,.689,.201,2.579,.123,.613,oak)
    f.box(v,1.744,-.139,2.351,2.15,.056,{inset:'#3d352b'})
    f.box(v,2.871,.145,2.568,.126,.563,oak)
    f.box(v,2.972,.213,2.663,.115,.609,'#56432f')
    const caseFace=face(f,v,-.126)
    for(let t=0;t<2;t++){
      caseFace.box(0,.763+t*.708,.349,2.288,.053,.372,oak)
      for(let n=-2;n<=2;n++)goods(caseFace,n*.426,.789+t*.708,n+2,t,{trade:j?'tea':'jars'})
    }
    clearPane(face(f,0,.557),v,1.781,2.334,2.076)
    for(const k of sides)f.box(v+k*1.171,1.772,.177,.109,2.094,.551,oak)
    const frame=retain(f,'shop-squares')
    for(let n=-1;n<=1;n++)frame.box(v+n*.578,1.767,.444,.043,2.095,.044,oak)
    for(let n=1;n<5;n++)frame.box(v,.753+n*.414,.443,2.322,.041,.042,oak)
    f.obstacle(v,.207,2.431,.49)
  }
  f.course({y:3.359,z:.038,height:.109,depth:.178,material:dress})
  f.box(.047,3.766,.076,2.587,.601,.177,green)
  f.sign('J. EELES',.047,3.764,.176,2.427,.494,green,lime)
  backRooms(rear,[-3.234,.087,3.349],4.431)
}

function southShops(){
  // Plate 4: four first-floor openings, two attic windows. Entry to
  // the right of centre between unequal showcases. Fascia unreadable.
  const {front:f,rear}=plot('market/draper',[-19511.7,3335.6,-19524.5,3340.47],7.68,5.922,3.06,
    pale,tile,{source:market,roof:atticRoof([-2.676,2.873],[-5.921,5.977],1.61)})
  for(const [j,x] of [-4.12,-1.661,1.243,4.139].entries())light(f,'sash-'+j,x,4.748,1.252,1.519,'sash',2,2)
  f.shop({id:'drapery',x:.612,width:11.642,trade:'wool',return:'splay',arched:true,lights:4,tint:'#533729'})
  backRooms(rear,[-4.761,-1.218,1.717,4.428],4.146)
  eeles()
  // Plate 2023.6121 carries the shop at left. The earlier hipped
  // shelter spans the door and right light, stopping at the left jamb.
  const coffee=plot('market/porch-shop',[-19494.02,3331.474,-19500.62,3333.015],7.57,5.589,3.436,
    rubble,tile,{source:market+' BCA 2023.6121, NHLE 1283679.',roof:atticRoof([.366],[-2.643],1.866)})
  for(const k of sides)casement(coffee.front,'upper-'+k,1.824*k,4.301,1.638,1.32)
  entry(coffee.front,'door',-.174,green,.997,2.183,0,'glazed')
  casement(coffee.front,'house',-2.121,1.409,1.377,1.485)
  casement(coffee.front,'shop',1.789,1.596,2.193,1.803,4,umber)
  roofPlanes(coffee.front,{wings:[{x:.981,z:.704,y:2.769,width:4.323,depth:1.66,rise:.64,hip:.814}],
    colour:slate,thickness:.067})
  for(const x of [-.908,2.821]){
    coffee.front.box(x,1.359,1.292,.124,2.863,.123,oak)
    coffee.front.obstacle(x,1.292,.126,.126)
    coffee.front.beam(x,2.185,1.292,x,2.757,.742,.08,oak)
  }
  backRooms(coffee.rear,[-1.557,1.378])
}

// OS 1899: the narrow T-shaped court behind the hotel is interrupted
// by a long return. Turn stable doors into it rather than into gardens.
function courts(){
  parcel([[-19538,3363],[-19527,3343],[-19516,3348],[-19504,3370],[-19525,3383]],gravel)
  const wing=plot('market/inn-wing',[-19524.71,3365.22,-19532.17,3356.25],5.61,4.834,2.399,rubble,tile,
    {source:market+' NHLE 1283971, rear cross beams.'})
  backRooms(wing.front,[-4.148,-.631,3.919],3.696)
  casement(wing.rear,'loft',-3.123,3.416,1.141,1.01,2)
  stack(wing.front,-3.98,7.03,-2.8,2,brick)
  yard('market/coach-stables',[-19515.69,3347.97,-19504.773,3370.56],2.943,3.264,1.366,[-7.883,-2.183,2.477,8.131])
  yard('market/coach-shed',[-19505.18,3370.59,-19520.072,3378.985],4.496,4.76,2.034,[-3.483,2.443,6.521])
  yard('market/coach-stalls',[-19521.33,3378.44,-19531.117,3365.942],3.641,3.344,1.616,[-5.831,-.613,5.123],pale,{stall:true})
  yard('market/porch-wing',[-19493.017,3338.588,-19486.8,3350.3],3.13,4.636,1.608,[-3.647,1.456,4.822],pale,{stall:true})
  yard('market/store-cellar',[-19491.758,3347.083,-19499.887,3350.507],4.318,3.24,1.643,[1.413,-2.777])
  yard('market/hay',[-19500.29,3361.21,-19497,3367],4.68,4.696,2.01,[0])
  yard('market/yard-end',[-19492.98,3365.001,-19484.65,3360.388],4.534,3.474,1.772,[-2.284,2.57])
  boundary([[-19538,3376],[-19529,3387],[-19500,3371],[-19484,3362],[-19490.29,3351.77]],1.367)
  path([[-19489.293,3331.6],[-19482.41,3342.144],[-19470,3363.63]],3.66,gravel)
}

// Keep the large mouth of the lane between the two groups and the
// pronounced crank up to Wheelgate. P18 shows the tall house above the
// others, before its ground openings and roof were made over in the C20.
function highCorner(){
  const villa=plot('market/court-house',[-19474,3329.9,-19485.1,3332.65],8.3,5.69,3.1,pale,slate,
    {source:market,hip:3.997})
  entry(villa.front,'door',.382,green,1.124,2.179,.484)
  for(const [n,x] of [-3.62,.382,3.762].entries()){
    light(villa.front,'upper-'+n,x,4.357,1.172,1.543)
    if(n!==1)light(villa.front,'low-'+n,x,1.412,1.376,1.743)
  }
  backRooms(villa.rear,[-3.721,.577,3.796])
  stack(villa.front,-2.454,8.654,-4.15,3,buff)
  const shop=plot('market/bend',[-19467.7,3319.1,-19474,3329.9],7.31,5.714,2.95,rubble,tile,
    {source:market+' BCA 2024.7813 p18.',roof:atticRoof([.691],[-5.352,5.387])})
  for(const [i,x] of [-3.673,.483,3.905].entries())casement(shop.front,'upper-'+i,x,4.577,1.689,1.21)
  casement(shop.front,'window',-3.66,1.435,1.621,1.356)
  shop.front.shop({id:'stall',width:7.242,x:2.139,entry:-1,trade:'tea',lights:3,tint:oak})
  backRooms(shop.rear,[-3.47,.457,3.941])
  const wheel=plot('market/wheelgate',[-19458.5,3310.3,-19465.9,3318.1],7.63,7.805,2.493,pale,tile,
    {source:'NHLE 1198793. BCA 2024.7813 p18. OS SP3103.',ends:[-1],inferred:'Openings before C20 replacement and older roof angle.'})
  for(const k of sides){
    light(wheel.front,'first-'+k,k*2.815,4.112,1.204,1.636)
    casement(wheel.front,'head-'+k,k*2.815,6.617,1.224,1.217,2,cream,oak)
    casement(wheel.rear,'head-'+k,k*2.503,6.521,1.004,1.074,2)
    stack(wheel.front,k*5.066,9.883,-3.816,2,brick)
  }
  wheel.front.shop({id:'counter',x:1.414,width:6.576,entry:-1,trade:'parcels',tint:'#43473f',lights:3})
  light(wheel.front,'parlour',-3.209,1.422,1.482,1.697)
  backRooms(wheel.rear,[-2.687,2.557])
  const scar=wheel.ends[-1]
  for(const k of sides)scar.beam(0,7.696,.038,k*3.82,5.04,.038,.089,'#aa9676')
  scar.box(0,4.277,.201,1.443,10.47,.522,pale)
  yard('market/wheelgate-wing',[-19455.72,3318.036,-19452,3334],4.2,4.763,2.145,[-4.321,3.383],pale,{stall:true})
  cottages('market/east-pair',[-19431.5,3304,-19448.8,3310.1],8.14,5.69,2.94,[7.403,-10.926],rubble,tile,
    {ends:[1],sash:true,source:market+' BCA 2024.7813 p18.'})
  yard('market/east-wing',[-19429.6,3312,-19427.2,3319],5.16,3.368,2.241,[.841,-2.451])
  yard('market/east-barn',[-19433,3331,-19426.1,3345],7.13,4.933,3.037,[-3.692,2.433,5.778])
  yard('market/east-shed',[-19456.9,3344.1,-19433.25,3332.4],4.062,3.221,1.641,[-9.376,-2.447,7.476])
  boundary([[-19444.82,3316.81],[-19436.807,3332.12]],1.61)
  boundary([[-19466.12,3330.34],[-19453.964,3355.89],[-19432,3343.94]],1.413)
  path([[-19453,3307],[-19447.3,3320.6],[-19443,3333]],2.213,gravel)
}

// Looking straight up Cheapside, BCA 2023.4408 and 4359 have the
// printer's fascia and the little post office board on separate levels.
// The arc of the road hides the next shop in the view from the inn.
function westFront(){
  const corner=plot('market/west-corner',[-19548.382,3333.391,-19546.24,3322.762],9.13,5.904,2.161,pale,slate,
    {source:market,hip:4.542})
  for(const [i,x] of [-4.351,-1.794,1.845,4.051].entries()){
    light(corner.front,'sash-'+i,x,4.549,1.127,1.639)
    if(!i)entry(corner.front,'side',x,oak,1.109,2.163,.362)
    else if(i===1)light(corner.front,'return',x,1.449,1.472,1.772)
  }
  corner.front.shop({id:'corner-window',x:2.467,width:5.327,entry:1,trade:'parcels',lights:3,tint:green})
  backRooms(corner.rear,[-4.426,.183,4.179])
  stack(corner.front,2.127,7.971,-4.48,2,brick)
  // BCA 2023.6117. The close-coupled casements and tiny pointed hood
  // stand out against the plain rendered front.
  const inn=plot('market/west-render',[-19546.24,3322.762,-19546,3314.06],8,5.216,2.62,wash,tile,
    {source:'BCA 2023.6117. OS SP3103.',leftBoundary:[-19555.19,3320.958],rightBoundary:[-19555.766,3315.283]})
  for(const k of sides){
    light(inn.front,'upper-'+k,2.371*k,3.96,1.221,1.43)
    casement(inn.front,'ground-'+k,2.371*k,1.431,1.871,1.317,3)
  }
  entry(inn.front,'door',0,green,1.038,2.146)
  roofPlanes(inn.front,{wings:[{z:.322,width:.856,depth:1.655,rise:.414,y:2.391,yaw:pi/2}],colour:slate,thickness:.087})
  for(const k of sides)inn.front.beam(k*.591,2.223,0,k*.591,2.467,.626,.084,oak)
  stack(inn.front,-3.651,7.627,-3.98,3,brick)
  backRooms(inn.rear,[-1.761,2.302])
  // One roof. The 1795 tablet and six casements survive (NHLE 1053535).
  // 2024.7813 p12, 2023.4753/4 show the four dormers and later trades.
  // Keep only the canted window attributable to the nineteenth century.
  const {front:f,rear}=plot('market/printing-works',[-19546,3314.06,-19549,3290.1],9.841,5.636,2.893,
    rubble,tile,{source:'BCA 2023.4408, 2023.6117 and 2024.7813 p12. NHLE 1053535. Kelly 1911 p26.',
      inferred:'Counters obscured by horses. Joint occupation and rear lights.',
      roof:atticRoof([-10.231,-5.164,2.17,7.386],[-11.317,5.33],1.372)})
  for(const [i,x] of [-10.146,-5.172,-1.837,2.265,6.118,9.633].entries()){
    casement(f,'upper-'+i,x,4.383,1.428,1.263,i<2?3:2)
  }
  f.bay({id:'canted-display',x:-6.91,width:3.218,frontWidth:2.233,projection:.751,y:1.514,height:1.714,
    lights:2,columns:2,returnColumns:1,rows:4,base:-.212,top:2.553,surround:green,trim:cream})
  f.obstacle(-6.91,.334,3.126,.744)
  entry(f,'shop-door',-9.749,green,.981,2.053,.326,'glazed')
  casement(f,'stores',-3.552,1.377,1.682,1.194)
  const counter=face(f,.151,0)
  f.shop({id:'post',x:.596,width:5.884,entry:1,trade:'post',tint:'#43352b',lights:4})
  counter.sign("MARTIN'S PRINTING WORKS",.445,3.249,.759,5.221,.414,'#43352b',lime)
  f.box(.463,4.437,.061,1.677,.844,.189,green)
  f.sign('BAMPTON',.463,4.609,.169,1.554,.305,green,lime)
  f.sign('POST OFFICE',.463,4.231,.169,1.554,.312,green,lime)
  rail(f,-2.47,1.997,1.059)
  entry(f,'printing-door',4.145,oak,.853,2.086)
  casement(f,'cottage',6.514,1.436,1.578,1.311)
  entry(f,'cottage-door',10.286,oak,1.003,2.018,.259,'glazed')
  f.box(-.21,5.294,.018,.479,.373,.113,dress)
  backRooms(rear,[-9.643,-6.236,-1.61,2.413,6.272,10.177],4.046)
  for(const x of [-4.634,8.476])entry(rear,'works-'+x,x,oak,.936,1.947,0,'boarded')
  const box=face(f,-3.17,1.012),y=groundLevel(box,0,0)
  box.cyl(0,y+.52,0,.291,.281,1.34,'#983631',12)
  box.cyl(0,y+1.22,0,.23,.35,.13,'#752a24',12)
  box.box(0,y+1.02,.29,.25,.058,.06,iron)
  box.obstacle(0,0,.56,.56)
  const turn=plot('market/west-end',[-19549,3290.1,-19551,3280],6.5,5.45,2.7,rubble,tile,
    {ends:[1],source:'BCA 2023.4753 and 2023.6117.'})
  for(const k of sides)casement(turn.front,'chamber-'+k,k*2.583,4.197,1.326,1.18,2)
  casement(turn.front,'room',-2.331,1.316,1.484,1.273)
  entry(turn.front,'door',1.828,oak,.893,2.021)
  casement(turn.ends[1],'loft',.576,4.221,1.08,1.219,2)
  backRooms(turn.rear,[-2.711,2.252])
  stack(turn.front,3.811,7.956,-3.213,2,brick)
  yard('market/printing-wing',[-19559,3295,-19580,3296],4.63,3.21,1.826,[-6.981,1.241,7.936])
  yard('market/bell-lane-stores',[-19583,3336.8,-19576.62,3336.25],4.174,3.172,1.691,[0])
  yard('market/bell-lane-stall',[-19573.34,3335.91,-19568.644,3335.471],3.796,2.852,1.692,[.62],rubble,{stall:true})
  yard('market/west-store',[-19561.974,3334.874,-19557.328,3334.461],5.574,4.086,2.189,[0])
  boundary([[-19579.64,3297.986],[-19591.799,3299.378],[-19586.37,3336.12],[-19583.13,3335.979]],1.472)
  boundary([[-19586.798,3316.147],[-19556.75,3314.974]],1.621)
  path([[-19565.81,3338.116],[-19566.27,3324.861],[-19558.78,3321.176]],2.842)
}

// OS 1899 (BCA 2022.3831) still hatches the eastern tip. BCA
// 2024.7813 pp3,7,18 names Wenman's and Mrs Evans's cottage and
// shows the small lights in the gable, before demolition for the memorial.
function island(){
  const source='OS 1899 BCA 2022.3831. BCA 2024.7813 pp3,7,18. Kelly 1911 p26.'
  const neck=plot('market/island-end',[-19536.5,3286.4,-19532.9,3287.3],13.93,5.51,2.7,pale,tile,
    {ends:[-1],source})
  entry(neck.front,'front-door',0,green,1.033,2.163,.26)
  light(neck.front,'upper',0,4.167,1.023,1.251)
  for(const x of [-4.381,.172,4.794]){
    casement(neck.ends[-1],'down-'+x,x,1.371,1.371,1.172)
    light(neck.ends[-1],'up-'+x,x,4.218,1.14,1.433)
  }
  stack(neck.front,.197,8.017,-6.614,3,buff)
  const pair=plot('market/robinson',[-19532.9,3287.3,-19519.8,3290],7.9,5.362,2.941,rubble,tile,{source})
  for(const x of [-4.883,-1.117,3.22])light(pair.front,'sash-'+x,x,4.227,1.348,1.308,'sash',4,3)
  pair.front.opening({id:'butcher',x:-1.636,y:1.618,width:3.214,height:1.772,kind:'fixed',lights:4,rows:3,trim:umber})
  entry(pair.front,'shop-door',-3.966,oak,1.058,2.148,.233,'glazed')
  pair.front.box(-2.279,2.989,.195,5.734,.498,.528,green)
  pair.front.sign('ROBINSON',-2.279,2.989,.467,5.276,.404,green,lime)
  pair.front.box(-2.279,3.321,.205,5.866,.149,.706,slate)
  light(pair.front,'ground',3.223,1.43,1.412,1.442,'sash',3,4)
  entry(pair.front,'house-door',5.592,oak,.948,2.145)
  backRooms(pair.rear,[-4.816,-.642,3.631])
  stack(pair.front,-4.672,8.093,-3.922,3,brick)
  stack(pair.front,1.381,8.172,-3.922,2,brick)
  const shop=plot('market/island-shop',[-19513.6,3291.8,-19505.4,3293.4],9.04,5.91,2.87,pale,tile,{source})
  shop.front.shop({id:'grocer',width:7.84,entry:-1,tint:green,trade:'tea',lights:4})
  for(const k of sides)light(shop.front,'upper-'+k,k*2.116,4.768,1.233,1.477)
  backRooms(shop.rear,[-1.977,1.794])
  stack(shop.front,-3.126,8.391,-4.524,2,brick)
  const middle=plot('market/island-middle',[-19505.4,3293.4,-19490.9,3296.1],9.27,5.54,2.7,rubble,tile,
    {roof:atticRoof([-3.386,3.25],[-6.377,5.867]),source})
  for(const x of [-5.075,-1.732,3.342])casement(middle.front,'casement-'+x,x,4.364,1.481,1.23)
  middle.front.bay({id:'square-window',x:-5.161,width:2.763,frontWidth:2.763,projection:.728,lights:2,
    y:1.457,height:1.453,base:-.284,top:2.432,surround:cream,trim:umber})
  middle.front.obstacle(-5.161,.322,2.763,.714)
  entry(middle.front,'entry',-2.664,oak)
  casement(middle.front,'parlour',1.269,1.341,1.382,1.224)
  entry(middle.front,'far-door',4.992,green)
  backRooms(middle.rear,[-3.432,2.467])
  const baker=plot('market/wenman',[-19490.9,3296.1,-19481.662,3296.616],7.58,5.401,2.817,rubble,tile,
    {source,previous:[-19505.4,3293.4],next:[-19473.792,3296.227]})
  for(const k of sides)light(baker.front,'upper-'+k,2.341*k,4.253,1.171,1.353)
  baker.front.shop({id:'baker',width:6.034,x:-1.366,entry:-1,trade:'bread',lights:3,tint:oak})
  // Lip at the front of the lower shelf for the price tickets.
  baker.front.box(-.628,.673,.562,4.089,.049,.053,oak)
  casement(baker.front,'room',3.052,1.331,1.289,1.116,2)
  stack(baker.front,3.566,8.031,-3.769,2,brick)
  const lost=plot('market/evans',[-19481.662,3296.616,-19473.792,3296.227],7.031,4.761,2.712,rubble,tile,
    {source,previous:[-19490.9,3296.1]})
  entry(lost.front,'house-door',-2.243,oak,.882,1.986,0,'boarded')
  casement(lost.front,'down',.513,1.318,1.217,1.087)
  casement(lost.front,'up',-.267,3.769,1.204,1.013,2)
  casement(lost.ends[1],'east-upper',-.453,4.098,1.109,.984,2)
  casement(lost.ends[1],'east-low',-.26,1.394,.889,.978,2)
  stack(lost.front,-2.543,7.176,-3.53,2,stone)
  // The inside bend is clipped to clear the lane towards Lavender.
  cottages('market/island-north',[-19490,3277.528,-19504,3275.162],7.847,5.78,3.17,[7.782,-6.51],rubble,tile,
    {source,blind:[1]})
  cottages('market/cheapside-back',[-19504,3275.162,-19526.95,3270.661],4.292,4.88,2.612,[8.75,-6.317,8.58],pale,tile,
    {source,blind:[0,2]})
  yard('market/bakers-back',[-19477.55,3284.081,-19487.537,3282.762],4.572,3.762,2.116,[-1.826,2.647],pale,{stall:true})
  yard('market/island-store',[-19518.3,3280.37,-19509.2,3282.19],3.14,3.123,1.516,[1.834,-2.651])
  path([[-19518.178,3281.85],[-19516.827,3293.174]],2.634)
  path([[-19491.136,3285.301],[-19475.113,3287.617]],1.624)
}

export function bamptonMarket(){
  parcel([[-19548,3279],[-19471,3286],[-19434,3293],[-19429,3304],[-19458,3311],[-19472,3331],
    [-19526,3342],[-19554,3375],[-19568,3378],[-19546,3336],[-19551,3334],[-19548,3311]],gravel)
  townHall()
  talbot()
  southShops()
  courts()
  highCorner()
  westFront()
  island()
}
