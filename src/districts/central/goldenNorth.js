// Golden Cross, 1907. Taunt POX0103672, POX0103683 and POX0103694.
// Pantin, Oxoniensia XX pp 51–54, figs 15–16, pls III, V–VI. The
// original posts stand *inside* the later extensions. Above them the
// jetty survives and the bay windows spring from its outer face.
import {diningFloor} from '../../survey/foundations.js'
import {floorPlate,rectangle} from '../../survey/floorPlates.js'
import {building} from '../../architecture/building.js'
import {facade} from '../../core/facade.js'
import {wallPiers} from '../../architecture/masonry/lining.js'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {stockLoft,stockSection} from '../../architecture/geometry/stock.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {loft,sweepSections} from '../../architecture/geometry/surfaces.js'
import {northRoof,cutFloor} from './goldenHearth.js'
import {chambers} from './goldenChambers.js'
import {diningRoom,kitchen} from './goldenDining.js'
import {hotelRoom,glass,bead,mahogany,oak,brass} from './goldenHotel.js'
import {diningBays,hotelFloor,bedFloor,hotelStair} from '../../survey/goldenNorth.js'

const plaster=material('render','#e7dcc7'),oil=material('paint','#3c332b')
const iron=material('iron','#423b35'),lead=material('lead','#747572')
const paper=material('render','#efe6ce'),brick=material('brick','#885844')
const w=25.39,centre=18.805
const drip=stockSection('cross-sill',[[-.5,-.5],[.18,-.5],[.2,-.34],[.27,-.34],[.29,-.5],[.46,-.5],
  [.5,-.42],[.5,.04],[-.13,.38],[-.14,.5],[-.5,.5]])(oil)

// A fixed light, with iron opening casements in the middle pair.
// Rather than a single painted grid, put the leads on each sheet and
// hang the open frame about the outside of its mullion.
function casement(f,width,height,n,hinge=0){
  const r=width/2
  for(const k of sides){
    f.box(k*(r-.019),0,0,.038,height,.053,oil)
    f.box(0,k*(height/2-.023),0,width-.076,.046,.054,oil)
    f.box(k*(r-.038),0,.013,.011,height-.092,.021,mahogany)
  }
  glass(f,0,0,0,width-.074,height-.09)
  const h=height-.092
  // Inside stop, putty fillet and the iron saddle bars. The moulding
  // seats the glass and returns on itself round all four corners.
  const a=r-.038,b=h/2
  const rim=[[-a,-b,0],[a,-b,0],[a,b,0],[-a,b,0]]
  runMoulding(f,{path:rim,plane:'elevation',loop:true,colour:oak,
    section:[[-.006,-.029],[.009,-.029],[.009,-.023],[.004,-.022],[.002,-.016],[0,-.004],[-.006,-.004]]})
  runMoulding(f,{path:rim,plane:'elevation',loop:true,colour:oil,
    section:[[-.006,.004],[.009,.004],[0,.022],[-.006,.022]]})
  for(let j=1;j<n;j++)f.box(0,h*(j/n-.5),0,width-.076,.011,.015,iron)
  if(width>.34)f.box(0,0,0,.012,h,.016,iron)
  if(!hinge)return
  for(const y of [-.38,.37]){
    f.cyl(hinge*r,y,.036,.009,.009,.094,iron,12)
    f.box(hinge*(r-.044),y,.03,.078,.025,.01,iron)
    for(const u of [.03,.067])f.ball(hinge*(r-u),y,.036,.005,.005,.004,iron)
  }
  f.box(-hinge*(r-.025),-.102,-.034,.026,.101,.013,iron)
  f.cyl(-hinge*(r-.025),-.081,-.058,.009,.009,.054,brass,12,0,pi/2)
  f.cyl(-hinge*(r-.025),-.128,-.081,.01,.012,.104,brass,12)
}

// Heterarchy 1159-08 (13/01685/LBC) confirms the section at
// the return and roof covering. No later triangular roof lights.
// Plate VI: short canted cheeks, braces dying into the frieze below
// the sill, one unbroken hood. Four front lights, two longer side lights.
const bracket=stockSection('cross-bracket',[[-.5,-.5],[-.34,-.5],[-.32,-.32],[-.22,-.1],
  [-.04,.11],[.16,.24],[.46,.29],[.5,.5],[-.5,.5]])(oak)
const jetty=stockSection('cross-jetty',[[-.5,-.5],[.42,-.5],[.48,-.46],[.5,-.36],
  [.32,-.36],[.26,-.24],[.26,-.18],[.4,-.12],[.43,.15],[.49,.2],[.5,.5],[-.5,.5]])(oak)
// One plan for the mitres and all the offsets. The main outline is
// taken through the centres of the canted corner posts. Carry it back
// to the face of the wall, continuing the cill board into the reveal.
const oriel=[[-1.071,0,0],[-.85,0,.426],[.85,0,.426],[1.071,0,0]]
const arris=(projection,y)=>{
  const {rows}=sweepSections(oriel,[[projection,y]])
  return rows.map(([pt],i)=>{
    if(i===0||i===3)pt[2]=-.008
    return pt
  })
}
function ledge(f,base,top,width,paint,fall=0){
  const row=(y,q)=>[[-1.10,y,-.291],...arris(width,y).map(([x,h,z])=>[x,h-z*q,z]),[1.10,y,-.291]]
  loft(f,reliefColour(paint),[row(base,0),row(top,fall)],{smooth:false,caps:true})
}

export function northOriel(yard,x){
  const f=face(yard,x,-5.14),y=4.845
  for(const k of sides){
    f.box(k*1.063,y,-.145,.074,1.53,.292,oak)
    f.box(k*1.123,y,-.297,.065,1.643,.034,mahogany)
    f.box(k*1.102,y,-.319,.014,1.644,.011,oak)
    f.box(k*.895,3.811,.188,.091,.326,.376,bracket)
    f.box(k*.895,3.803,.012,.136,.347,.079,oak)
    for(const h of [3.704,3.864])f.ball(k*.895,h,.053,.012,.012,.009,iron)
    const [A,B]=k<0?[oriel[0],oriel[1]]:[oriel[2],oriel[3]]
    const dx=B[0]-A[0],dz=B[2]-A[2]
    const cheek=placed(f,(A[0]+B[0])/2,(B[2]+A[2])/2,Math.atan2(-dz,dx),y)
    casement(cheek,Math.hypot(dx,dz)-.057,1.53,7)
    f.box(k*.85,y,.426,.091,1.53,.107,oak)
    f.box(k*.85,y,.49,.052,1.53,.022,mahogany)
    f.box(k*.423,y,.426,.079,1.53,.116,oak)
    f.box(k*.423,y,.491,.039,1.53,.021,mahogany)
    casement(placed(f,k*.634,.426,0,y),.352,1.53,7)
    for(const u of [.423,.85]){
      const g=face(f,k*u,.364)
      g.cyl(0,y,0,.015,.015,1.53,mahogany,12)
      for(const a of sides)g.box(a*.024,y,.001,.011,1.53,.013,oak)
      for(const h of [4.112,5.575])g.cyl(0,h,.146,.007,.007,.012,oak,10,0,pi/2)
    }
  }
  f.box(0,3.646,.032,2.232,.092,.101,jetty)
  ledge(f,3.953,4.08,.07,oak)
  f.box(0,4.055,-.197,2.281,.053,.392,mahogany)
  f.cyl(0,4.043,-.392,.011,.011,2.282,oak,12,pi/2)
  ledge(f,5.61,5.713,.084,oak,.087)
  ledge(f,5.668,5.727,.095,lead,.087)
  f.box(0,5.75,-.004,2.318,.098,.029,lead)
  for(const [h,d] of [[4.069,.064],[5.682,.079]]){
    runMoulding(f,{path:arris(d,h),colour:oak,section:[[-.016,-.081],[.002,-.081],[.002,-.062],
      [.012,-.058],[.017,-.044],[.021,-.04],[.022,-.027],[.037,-.024],[.039,.004],[-.016,.004]]})
  }
  runMoulding(f,{path:arris(.086,4.079),colour:oil,
    section:[[-.027,-.008],[-.016,-.018],[-.005,-.018],[-.005,-.025],[.003,-.025],
      [.004,-.018],[.015,-.018],[.018,-.012],[-.027,.001]]})
  runMoulding(f,{path:arris(.112,5.681),colour:lead,
    section:[[-.027,.003],[-.021,-.022],[-.014,-.028],[-.007,-.024],[-.006,.001],[-.03,.009]]})
  // Scribe the joints in the soffit to the same cheeks as the sill.
  for(const u of [-.308,0,.308])f.box(u,3.952,.239,.003,.004,.472,mahogany)
  f.box(0,5.296,.426,.837,.087,.119,oak)
  casement(placed(f,0,.426,0,5.474),.771,.278,1)
  for(const k of sides){
    // The hinge pin is outboard of both rebate and meeting stile.
    // Turn the bottom stay with the leaf. The fixed pin remains behind
    // the weather moulding in both the open and closed bays.
    const u=k*.382,angle=(x<13||x>25&&x<29)&&k===1?.76:0
    const axis=placed(f,u,.503,angle,4.666)
    casement(face(axis,-k*.19,-.036),.38,1.17,5,k)
    for(const v of [-.38,.37]){
      const h=4.666+v
      f.box(k*.408,h,.502,.059,.03,.014,iron)
      f.cyl(u,h-.057,.503,.012,.012,.022,iron,12)
      f.cyl(u,h+.057,.503,.012,.012,.022,iron,12)
    }
    f.box(k*.371,4.666,.428,.024,1.173,.027,oak)
    const [a,b]=axis.point(-k*.264,-.061)
    f.box(.205*k,4.088,.345,.058,.012,.079,brass)
    f.cyl(.205*k,4.109,.345,.008,.009,.038,iron,12)
    f.beam(.205*k,4.117,.345,a,4.117,b,.013,iron)
    f.cyl(a,4.117,b,.009,.009,.031,brass,12)
  }
}

// Fixed narrow margins flank a broad sliding sash at the parlour.
// Keep the two halves on independent runners in the deeper sash boxes.
function lights(f,id,x,width,sill,head,n=3){
  const h=head-sill,y=(head+sill)/2
  f.opening({id,x,y,width,height:h,kind:'sash',lights:n,rows:4,trim:oil},()=>{
    const p=face(f,x,0),a=width-.144,b=h-.12
    for(const k of sides){
      p.box(k*(width/2-.036),y,-.113,.072,h,.232,oil)
      p.box(k*(width/2-.068),y,-.027,.021,h,.052,oil)
      p.box(k*(width/2-.024),y,-.229,.097,h+.06,.032,oak)
      p.box(k*(a/2+.003),y,-.12,.016,b,.022,oak)
      p.box(0,y+k*(h/2-.03),-.107,a,.06,.2,oil)
      const m=y+k*(b/4-.009),length=b/2+.018,z=k>0?-.081:-.161
      const frame=face(p,0,z)
      for(const j of sides){
        frame.box(j*(a/2-.021),m,0,.042,length,.055,oil)
        frame.box(0,m+j*(length/2-.023),0,a-.084,.046,.056,oil)
        frame.box(0,m+j*(length/2-.049),.013,a-.085,.008,.028,mahogany)
      }
      glass(frame,0,m,.002,a-.084,length-.088)
      for(let i=1;i<n;i++)bead(frame,a*(i/n-.5),m,length-.086)
      frame.box(0,m,0,a-.085,.022,.039,oak)
    }
    p.box(0,y+.01,-.205,.082,.034,.029,brass)
    p.cyl(0,y+.037,-.202,.016,.016,.029,brass,12)
    p.box(0,sill-.043,-.064,width+.071,.092,.337,drip)
    p.box(0,sill-.018,-.23,width+.074,.057,.164,oak)
    p.box(0,head+.028,-.032,width+.05,.066,.134,oil)
  })
}

function entry(f,hall){
  const width=hall?1.42:1.09,x=hall?-1.5:.245
  f.door({id:hall?'hotel':'service',x,width,height:2.241,sill:hotelFloor,
    paired:true,walkThrough:'both',kind:'clear',paint:oil.tint,trim:oak.tint,fanlight:'square',fanHeight:.432})
  for(const k of sides){
    const u=x+k*(width/2-.006)
    const leaf=face(f,u,-.046-width/4,-k*pi/2)
    glass(leaf,0,1.88,0,width*.32,.824)
    f.obstacle(u,-.04-width/4,.058,width/2-.012)
  }
  f.box(x,.103,-.061,width,.094,.416,'#b8a387')
  f.box(x,.15,.051,width,.005,.048,brass)
}

function frontage(yard,model){
  // A full-depth wall made in each plane. Return edges run clockwise
  // round the changes of depth. Do not wall across any bay.
  function wall(id,x,z,width,yaw=0,base=-.32,top=bedFloor-.226,d=.22,paint=plaster){
    const p=face(yard,x,z,yaw)
    p.cut=facade(p,width,top,base,paint,d)
    return model.elevation(id,p,{width,base,top,wall:paint})
  }
  const upper=wall('chambers',centre,-5.14,w,0,bedFloor-.226,6.29,.29)
  for(const [i,x] of [11.92,14.94,19.04,23.95,27.4].entries()){
    upper.opening({id:'oriel-'+i,x:x-centre,y:4.845,width:2.2,height:1.53,kind:'casement',lights:6,rows:7,trim:oak},
      ()=>northOriel(yard,x))
  }
  lights(upper,'end',9.997-centre,1.098,4.192,5.568,3)
  const rear=wall('garden',centre,-11.25,w,pi,-.32,6.29,.29)
  for(const [i,x] of [7.276,12.265,14.922,20.246,21.92].entries()){
    lights(rear,'landing-'+i,centre-x,1.157,4.428,5.797,2)
    if(x!==21.92)lights(rear,'dining-'+i,centre-x,1.132,1.093,2.759,2)
  }
  wallPiers(rear,.29)
  function front(id,left,right,z){
    const p=wall(id,(left+right)/2,z,right-left)
    yard.box((left+right)/2,.012,z+.013,right-left,.228,.041,oil)
    return p
  }
  function fixed(id,left,right,z){
    const p=front(id,left,right,z)
    wallPiers(p,.22)
  }
  fixed('party',6.11,9.1,-5.14)
  wallPiers(wall('corner',9.1,-5.37,.46,pi/2),.22)
  fixed('pier',9.1,9.5,-5.60)
  fixed('parlour',12.3,15.60,-5.60)
  fixed('hall',18.4,19.4,-5.60)
  wallPiers(wall('return-hall',19.4,-4.95,1.3,-pi/2),.22)
  for(const [i,[l,r,z]] of diningBays.entries()){
    const d=5.6+z,m=z-d/2
    wallPiers(wall('return-'+l,l,m,d,-pi/2),.22)
    const p=front('bay-'+i,l,r,z)
    for(const side of sides)lights(p,'wing-'+side,side*1.007,.508,.81,2.802,1)
    lights(p,'middle',0,1.493,.81,2.802,4)
    // POX0103672: dark slats behind the left-hand light of the
    // second bay. Drop the two ladder tapes to the bottom rail.
    if(i===1){
      const blind=face(p,-1.007,-.258)
      blind.box(0,2.759,0,.361,.053,.061,oak)
      blind.box(0,1.886,0,.344,.029,.045,mahogany)
      for(let j=0;j<32;j++)blind.box(0,1.91+.026*j,0,.344,.004,.042,oil,0,0,.642)
      for(const u of [-.144,.144])for(const side of sides)
        blind.box(u,2.318,side*.022,.011,.872,.003,'#a99871')
    }
    wallPiers(p,.22)
    const back=wall('return-'+r,r,m,d,pi/2)
    lights(back,'side',.088,d-.274,.823,2.804,1)
    wallPiers(back,.22)
    yard.footprint((l+r)/2,m,r-l,d)
    const roof=face(yard,(l+r)/2,z),run=z+5.14+.154
    roof.box(0,3.092,.154-run/2,r-l+.086,.123,run,oak)
    roof.box(0,3.166,.154-run/2,r-l+.098,.026,run,lead,0,0,.04)
    roof.box(0,3.019,.03,r-l+.118,.119,.158,jetty)
    for(const k of sides){
      roof.box(k*1.394,3.096,.154-run/2,.136,.132,run,jetty,pi/2)
      roof.cyl(k*1.462,3.158,.154-run/2,.014,.014,run,lead,12,0,pi/2)
    }
    if(!i)for(const x of [9.87,11.76])yard.box(x,3.187,-4.91,.268,.034,.259,lead)
  }
  yard.box(14.25,3.118,-5.371,10.3,.163,.458,oak)
  yard.box(14.25,3.187,-5.139,10.3,.124,.14,jetty)
  const hall=front('lobby',19.4,25.7,-4.3)
  entry(hall,true)
  for(const x of [-.015,1.126,2.272])lights(hall,'office-'+x,x,1.09,.839,2.791)
  wallPiers(hall,.22)
  const service=front('kitchen',25.7,27.75,-4.3)
  entry(service,false)
  wallPiers(service,.22)
  wallPiers(wall('kitchen-return',27.75,-3.825,.95,-pi/2),.22)
  const kitchen=front('kitchen-bay',27.75,30.41,-3.35)
  for(const k of sides)lights(kitchen,'cook-'+k,.589*k,1.17,.854,2.839,4)
  wallPiers(kitchen,.22)
  const cheek=wall('kitchen-splay',30.955,-3.825,Math.hypot(1.09,.95),Math.atan2(.95,1.09))
  lights(cheek,'return',-.021,1.115,.854,2.839,3)
  wallPiers(cheek,.22)
  yard.box(25.452,3.138,-4.733,12.195,.182,1.045,lead,0,0,.044)
  yard.box(23.57,3.046,-4.282,8.34,.114,.146,jetty)
  const pent=stockLoft('golden-kitchen-pent',sides.map(y=>[[-.5,y/2,-.5],[.5,y/2,-.5],[.209,y/2,.5],[-.5,y/2,.5]]))
  yard.box(29.624,3.109,-3.827,3.916,.176,1.128,pent(lead),0,0,.04)
  yard.box(29.072,3.023,-3.342,2.765,.102,.116,jetty)
  cheek.box(0,3.023,.044,1.527,.102,.116,jetty)
  // Lead covers lap the little pent roofs and turn up against the
  // jetty. Cover the weak point where the sheet changes direction.
  for(const [left,right,z] of [[9.459,12.341,-4.666],[15.559,18.441,-4.426],
    [19.357,27.732,-4.211],[27.732,30.42,-3.263]]){
    const x=(left+right)/2
    yard.box(x,3.223,-5.129,right-left,.182,.026,lead)
    yard.box(x,3.293,-5.11,right-left,.041,.032,lead)
    yard.cyl(x,left<19.4?3.157:3.022,z,.014,.014,right-left,lead,12,pi/2)
  }
  for(const x of [9.225,12.6,15.3,18.73,19.58,25.72,27.9,30.31]){
    const z=x<19.4?-5.48:x<27?-4.221:-3.281
    if(x>=19.4)yard.box(x,1.592,z-.108,.128,2.91,.083,oil)
    if(x<19.4)yard.beam(x,2.805,-5.531,x,3.068,-5.226,.099,oak)
  }
}

function envelope(p){
  p.box(6.235,2.985,-8.195,.25,6.61,5.554,plaster)
  p.obstacle(6.235,-8.195,.25,5.554)
  p.box(31.375,1.402,-7.63,.25,3.444,6.66,brick)
  p.obstacle(31.375,-7.63,.25,6.66)
  p.box(31.375,4.693,-7.66,.25,3.138,4.46,plaster)
  p.box(31.375,5.87,-10.421,.25,.784,1.075,plaster)
  for(const k of sides){
    p.box(31.377,4.422,-10.42+k*.548,.286,2.144,.036,oak)
    p.box(31.245,4.422,-10.42+k*.569,.044,2.144,.078,oak)
  }
  p.box(31.375,5.456,-10.42,.29,.046,1.132,oak)
  // A framed loft trap over the landing. The cocklofts above the
  // hotel rooms remain shut. The attic access position is inferred.
  northRoof(p)
  const trap=face(p,23.582,-10.335)
  for(const k of sides){
    trap.box(k*.532,6.199,0,.058,.182,1.26,oak)
    trap.box(0,6.199,k*.593,1.012,.182,.074,oak)
    trap.box(k*.545,6.097,0,.091,.034,1.263,oil)
    trap.box(0,6.097,k*.591,1.011,.034,.081,oil)
    trap.box(k*.319,6.123,-.452,.043,.017,.334,iron)
    trap.cyl(k*.319,6.116,-.552,.012,.012,.112,iron,12,pi/2)
  }
  for(let j=-3;j<=3;j++)trap.box(j*.143,6.17,0,.141,.065,1.098,oil)
  trap.cyl(0,6.108,.39,.012,.012,.069,iron,12)
  trap.ball(0,6.066,.39,.028,.022,.028,iron)
  // Separate boards form the soffit of the 18-inch jetty. The short
  // haunches leave the pegged ends of the original joists exposed
  // between the later pent roofs (Plate VI).
  for(const [l,r] of [[9.105,9.466],[12.345,15.555],[18.442,19.365]]){
    for(let i=0;i<3;i++)
      p.box((l+r)/2,3.031,-5.524+.152*i,r-l,.023,.15,oak)
    const n=Math.max(1,Math.round((r-l)/.489))
    for(let j=0;j<n;j++){
      const x=l+(j+.5)*(r-l)/n
      p.box(x,2.995,-5.373,.089,.082,.446,oak)
      p.box(x,3.009,-5.143,.105,.102,.066,mahogany)
      p.cyl(x,3.009,-5.107,.009,.009,.014,oak,10,0,pi/2)
    }
  }
  // Bolt the lower sockets to No. 6's return, clear of the
  // projecting sill. Above the jetty they fix directly into its face.
  for(const y of [.24,1.63825,3.0365]){
    p.box(9.215,y,-5.12,.23,.032,.032,iron)
    p.box(9.117,y,-5.12,.033,.143,.083,iron)
    for(const k of sides)p.ball(9.135,y+.047*k,-5.12,.008,.009,.009,iron)
  }
  for(const k of sides){
    const length=k<0?w:22.4,mid=k<0?centre:20.3
    const f=face(p,mid,-8.195+k*3.055,k<0?pi:0)
    f.box(0,6.201,.035,length,.182,.072,oak)
    // Close the eave over the internal wall plate, returning each
    // of the six-inch boards over its own pair of projecting joists.
    f.box(0,6.292,-.135,length,.03,.28,oak)
    f.box(0,6.101,.024,length,.022,.051,mahogany)
    eavesGutter(f,length,6.174)
    fallPipe(f,k<0?10.968:-10.951,6.174,.057)
  }
}

function decking(yard){
  const plank=['#9e784e','#a67f55','#a27b54','#ad835b'].map(c=>material('wood',c))
  function floor(a,b,z0,z1,y){
    const n=Math.round((z1-z0)/.1524),d=(z1-z0)/n
    cutFloor(yard,a,b,z0,z1,y-.226,y-.026,y===bedFloor?paper:oak)
    for(let i=0;i<n;i++){
      const z=z0+d*(i+.5)
      for(let x=a,j=i;x<b-.001;j++){
        const l=Math.min(b-x,x===a?1.9+i%4*.691:3.72)
        cutFloor(yard,x,x+l-.003,z-d/2,z+d/2-.003,y-.026,y,plank[(j+i*2)%4])
        x+=l
      }
    }
  }
  const {x,width,start,count,going}=hotelStair,end=start-(count-1)*going
  diningFloor.bays((a,b,z0,z1)=>floor(a,b,z0,z1,hotelFloor))
  const chambers=floorPlate([
    rectangle(6.36,-10.96,31.25,-5.43),
    rectangle(31.25,-10.96,31.5,-9.89)
  ],[rectangle(x-width/2,end,x+width/2,start)])
  chambers.bays((a,b,z0,z1)=>floor(a,b,z0,z1,bedFloor))
}

export function goldenNorth(yard=site(0,0,327,278.5,-.3)){
  const model=building(face(yard,centre,-5.6),{id:'golden-cross/north',period:1907,width:w,depth:5.65,
    eaves:6.29,roof:{rise:3.41},wall:plaster,
    source:'Taunt POX0103672, POX0103683 and POX0103694 (1907). Pantin 1955 figs 15–16, pls III, V–VI.',
    inferred:'Transfer of the later dining room and chambers, rear lights, stair pitch, doors, service fittings, colours.'})
  yard.footprint(centre,-8.425,w,5.65)
  yard.footprint(7.605,-5.37,2.99,.46)
  yard.footprint(25.45,-4.95,12.1,1.3)
  yard.footprintPolygon([[27.75,-4.3],[27.75,-3.35],[30.41,-3.35],[31.5,-4.3]])
  frontage(yard,model)
  envelope(yard)
  decking(yard)
  const f=placed(yard,0,0,0,hotelFloor)
  hotelRoom(f)
  diningRoom(f)
  kitchen(f)
  chambers(placed(yard,0,0,0,bedFloor))
}
