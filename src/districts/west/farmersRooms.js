// No. 20 Paradise Street, 1907. The two thresholds and the small light
// between them follow MOX 920.2. CAMRA's Oxford pub map (2015) describes
// two low-beamed rooms. Their division, the period bar on one level in
// the front range and the contents are a reconstruction. Keep the later
// raised bar and terrace out of the return.
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides,oak,stone} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {sweep,samples,revolve,loft} from '../../architecture/geometry/surfaces.js'
import {gutter} from '../../architecture/roofs/rainwater.js'
import {stackHead} from '../../architecture/roofs/chimney.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {openLeaf} from '../../architecture/doorLeaf.js'
import {panel} from '../../architecture/craft/oak.js'
import {depth,rise,tap,parlour,step,stoneWidth} from '../../survey/farmers.js'
import {brass,old,nut,black,pipe,frame,edge} from '../north/lambCabinet.js'
import {farmersBar} from './farmersBar.js'
import {furnish} from './farmersFurniture.js'

const tar=material('paint','#352b28'),lime=material('render','#ebd7af')
const heart=material('wood','#583927'),beam=material('wood','#412d22')
const wall=.26,end=4.08,rear=depth-wall,centre=depth/2
const divider=.251
const lead=material('lead','#665f59'),rust=material('iron','#433832')
const linseed=material('paint','#49382b'),honey=material('wood','#896042')
const putty=material('paint','#775e45'),joint=material('wood','#2b211c')

// A screw slot is cut across the head. Draw from the bearing plane,
// so both the pin and its slot move with a strap or an opened case.
function screw(p,x,y,z,paint=old,r=.005){
  p.cyl(x,y,z+.0015,r,r*1.12,.003,paint,10,0,pi/2)
  p.box(x,y,z+.0032,1.65*r,.0012,.0008,joint,0,-.38)
}

// The two entrance cases take the same planted bead. Stop it above
// the stone, leaving a square shoulder to receive the heel block.
function casing(f,x,hand){
  const p=face(f,x,0)
  const staff=profile(-.012,-.003,.0004).projection(.012).astragal(.004)
    .projection(.003).ovolo(.012,.009).fillet(.004).scotia(.003,.008)
    .fillet(.003).cymaRecta(.019,.011).fillet(.005)
  course(p,linseed,[[-.484,.364,.107],[-.484,2.208,.107],[.484,2.208,.107],[.484,.364,.107]],
    staff.points.map(([u,v])=>[-u,v]),{up:[0,0,1],range:185})
  course(p,heart,[[-.573,2.256,.008],[-.573,2.256,.133],[.573,2.256,.133],[.573,2.256,.008]],
    [[-.019,0],[.006,0],[.009,.004],[.015,.005],[.023,.014],[.026,.02],[.026,.028],[.022,.031],[-.019,.031]],{range:185})
  for(const k of sides){
    const a=k*.518
    p.box(a,.259,.066,.101,.197,.136,linseed)
    p.box(a,.352,.071,.107,.023,.142,heart)
    p.box(a,.372,.069,.105,.007,.133,honey)
    for(const y of [.193,.322])screw(p,a,y,.134,rust,.007)
    for(const y of [.477,1.226,2.134])p.cyl(k*.547,y,.107,.008,.008,.004,heart,10,0,pi/2)
  }
  const sign=hand==='right'?1:-1
  for(const y of [.384,1.182,1.969]){
    const pin=sign*.439
    p.box(sign*.459,y,-.031,.017,.133,.054,rust)
    for(const j of [-1,0,1])p.cyl(pin,y+j*.041,-.019,.01,.01,.039,j===0?old:rust,12)
    for(const k of sides)p.cyl(pin,y+k*.064,-.019,.013,.012,.007,old,12)
  }
  // Recessed strike, including the lip returned onto the outside face.
  const q=face(p,-sign*.467,-.013,sign*pi/2)
  q.box(0,1.124,.002,.065,.159,.004,old)
  q.box(-sign*.004,1.124,.004,.018,.047,.002,joint)
  for(const y of [1.064,1.184])screw(q,0,y,.004,brass)
}

function door(p,id,x,hand){
  const width=.934
  p.door({id,x,width,height:2.04,sill:rise,paint:oak,trim:tar.tint,walkThrough:hand})
  const leaf=openLeaf(x,-.046,0,1,width,hand==='right')
  p.obstacle(leaf.x,leaf.z,.062,width-.012)
  for(const k of sides){
    p.box(x+k*.513,1.14,.03,.093,2.18,.152,tar)
    p.box(x+k*.497,rise+1.02,-.164,.06,2.04,.216,heart)
    p.box(x+k*.526,rise+1.04,-.276,.114,2.08,.045,beam)
    p.cyl(x+k*.491,rise+1.02,-.304,.009,.009,2.04,nut,10)
  }
  p.box(x,2.23,.042,1.22,.094,.224,tar)
  p.box(x,2.242,-.182,1.166,.084,.234,heart)
  p.box(x,rise-.135,(step-wall)/2,stoneWidth,.27,step+wall,stone)
  p.box(x,rise+.002,-.045,width,.005,.083,old)
  casing(p,x,hand)
  for(let i=-3;i<=3;i++){
    p.cyl(x+.132*i,rise+.005,-.045,.006,.006,.002,brass,10)
    p.box(x+.132*i,rise+.006,-.045,.011,.001,.0015,black,.42)
  }
}

// The bars stop in individual moving frames. Fit a folding stay back
// onto its two pins on the inside board of each opening casement.
function light(p,id,x,y,width,height,lights,rows=4){
  p.opening({id,x,y,width,height,lights,rows,kind:'casement',trim:tar},()=>{
    const f=face(p,x,0),q=retain(f,'farmers-lights'),sill=y-height/2
    const pitch=(width-.066)/lights,h=height-.071
    for(const k of sides){
      q.box(k*(width/2-.024),y,-.115,.048,height,.146,tar)
      q.box(0,y+k*(height/2-.022),-.115,width,.044,.146,tar)
      q.box(k*(width/2+.021),y,-.265,.058,height+.104,.057,heart)
    }
    course(f,material('weatheredAshlar',stone),[[-width/2-.071,sill,0],[width/2+.071,sill,0]],
      [[-.149,-.066],[.054,-.066],[.059,-.059],[.066,-.059],[.069,-.066],[.085,-.066],
        [.091,-.06],[.091,-.018],[.087,-.014],[-.028,.004],[-.149,.004]],{range:380})
    q.box(0,sill-.021,-.235,width+.142,.05,.199,nut)
    edge(f,0,sill-.045,-.333,width+.145)
    q.box(0,y+height/2+.027,-.247,width+.147,.058,.105,heart)
    for(let i=0;i<lights;i++){
      const u=(i+.5-lights/2)*pitch
      if(i>0)q.box(u-pitch/2,y,-.115,.042,height,.137,tar)
      const a=face(f,u,0),w=pitch-.042
      for(const k of sides){
        q.box(u+k*(w/2-.014),y,-.13,.03,h,.063,tar)
        q.box(u,y+k*(h/2-.018),-.13,w,.037,.063,tar)
        clearPane(face(a,0,k>0?.001:-.261,k>0?0:pi),0,y,w-.048,h-.061)
      }
      for(let j=1;j<rows;j++)q.box(u,y+(h-.054)*(j/rows-.5),-.131,w,.018,.031,tar)
      const lower=sill+.0625,high=y+height/2-.0625
      smallPanes(a,w-.058,lower,high,rows,-.13)
      if(i!==0&&i!==lights-1)continue
      const hand=i===0?1:-1
      for(const v of [-.31,.31])butt(a,-hand*w/2,y+v,-.099,hand)
      const latch=hand*(w/2-.023)
      a.box(latch,y,-.166,.031,.092,.014,old)
      pipe(a,[[latch,y,-.165],[latch,y,-.205],[latch-.026*hand,y-.012,-.21],
        [latch-.031*hand,y-.096,-.211]],.009,brass,[1,0,0])
      for(const k of sides)a.cyl(k*w*.254,sill+.036,-.214,.007,.009,.065,old,10)
      a.box(0,sill+.052,-.214,w*.87,.009,.019,brass)
      a.box(-latch,sill+.052,-.185,.026,.019,.066,old)
    }
  })
}

function floor(f){
  // Six-inch quarries on the tap side. The boards stop at a flush
  // oak strip under the screen. Carry the strip out to the counter.
  const quarry=['#99543c','#9d5741','#904732','#a65e44'].map(c=>material('tile',c))
  const woods=['#8e5d3c','#976746','#945f3c','#a97247'].map(c=>material('wood',c))
  const n=28,m=30,x0=divider-.051,w=(end+x0)/n,d=(rear-wall)/m
  f.box(0,-.117,-centre,end*2,.186,rear-wall,'#594237')
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const border=i===1||i===n-2||j===1||j===m-2
    const col=border?(i+j)%2?'#493730':'#cb9e68':quarry[(i*5+j*3+i*j)%4]
    f.box((i+.5)*w-end,-.012,-wall-(j+.5)*d,w-.003,.024,d-.003,col)
  }
  f.box(divider,-.012,-centre,.102,.024,rear-wall,beam)
  const span=(end-divider-.051)/23
  for(let i=0;i<23;i++){
    const x=divider+.051+(i+.5)*span,joint=1.59+i%4*.641
    for(const [a,b,j] of [[wall,joint,i],[joint,rear,i+1]]){
      f.box(x,-.012,-(a+b)/2,span-.002,.024,b-a-.002,woods[j%4])
      for(const k of sides)f.cyl(x+k*span*.31,0,-joint+(a===wall?.036:-.036),.003,.002,.002,black,7)
    }
  }
}

function roofTimbers(f,height){
  f.box(0,height+.009,-centre,end*2,.024,rear-wall,lime)
  // The jetty tails continue through the front plate. Trim against a
  // narrow rear summer immediately in front of the dresser cornice.
  for(let x=-4.1;x<4.21;x+=.64){
    f.box(x,height-.049,-2.314,.153,.111,4.122,heart)
    for(const k of sides)f.box(x+.065*k,height-.103,-2.314,.018,.018,4.122,beam,0,pi/4)
  }
  for(const z of [-.369,-2.48,-4.397]){
    f.box(0,height-.085,z,2*end,.173,.178,beam)
    for(const k of sides){
      f.box(0,height-.161,z+k*.079,2*end,.022,.022,heart,0,0,pi/4)
      const x=k*(end-.072)
      f.box(x,(height-.173)/2,z,.144,height-.173,.166,beam)
      f.beam(x,height-.542,z,x-.478*k,height-.155,z,.105,heart)
      for(const [a,h] of [[.057,.473],[.41,.195]])
        for(const j of sides)f.cyl(x-k*a,height-h,z+j*.056,.013,.013,.012,nut,10,0,pi/2)
    }
  }
}

// One bay of old framing divides the entrances. The upper lights are
// open to the view from either side. A brass rail keeps the glass clear
// when a customer leans against the high ledge.
function screen(f){
  const length=1.502,p=face(f,divider,-wall-length/2,pi/2)
  p.obstacle(0,0,length,.186)
  p.box(0,.485,0,length,.97,.071,beam)
  for(const k of sides){
    const side=face(p,0,k*.037,k<0?pi:0)
    for(let i=-1;i<=1;i++){
      const x=i*.462
      panel(placed(side,x,.008,0,.088),{width:.456,height:.798,colour:heart})
      clearPane(face(side,x,.093),0,1.497,.433,.902)
      frame(side,x,1.509,.005,.406,.881,nut,.019)
      side.box(x,1.786,.001,.429,.021,.028,nut)
      for(const j of sides){
        side.beam(x+j*.147,1.788,.012,x,1.892,.012,.014,old)
        side.beam(x+j*.147,1.788,.012,x,1.682,.012,.014,old)
      }
    }
    side.box(0,.093,.018,length,.136,.062,beam)
    edge(side,0,.908,.052,length)
    side.cyl(0,1.162,.077,.012,.012,length-.093,brass,12,pi/2)
    for(const x of [-.692,.692])side.cyl(x,1.162,.04,.017,.017,.097,old,12,0,pi/2)
  }
  p.box(0,.983,0,length,.062,.219,nut)
  for(const i of [-1.5,-.5,.5,1.5])p.box(i*.462,1.517,0,.055,1.017,.087,beam)
  p.box(0,2.045,0,length,.147,.139,heart)
  p.box(length/2-.043,1.067,0,.105,2.134,.143,beam)
  for(const y of [.12,.921,1.02,1.963])p.box(length/2-.043,y,0,.122,.051,.162,nut)
}

export function farmersRooms(front,back,base,soffit,dado){
  door(front,'tap',tap,'right')
  door(front,'parlour',parlour,'left')
  light(front,'tap-light',-3.21,1.35,1.94,1.21,4)
  light(front,'snug',-.33,1.45,.87,1.14,2)
  light(front,'parlour-light',2.65,1.4,1.39,1.27,3)
  light(back,'service',3.24,1.45,.98,1.14,2,3)
  for(const f of [front,back]){
    // Stop the lining behind the oak jambs and bury its ends inside
    // the red cheeks. Keep the masonry cuts and both pivots in place.
    const {leaf,openings}=f.cut
    const lining=openings.map(o=>o.through?{...o,left:o.left-.03,right:o.right+.03}:o)
    lineWall({...f,cut:{leaf,openings:lining}},
      {width:f.w-.08,base,top:soffit,depth:wall-leaf,material:lime})
    wallPiers(f,wall)
  }
  const leaf=front.cut.leaf,thick=front.w/2-end
  // Keep the red face on the blank return behind the poster.
  for(const k of sides){
    front.box(k*(end+(thick+.026)/2),(base+soffit)/2,-centre,thick-.026,soffit-base,depth-2*leaf,dado)
    front.box(k*(end+.013),(rise+soffit)/2,-centre,.026,soffit-rise,rear-wall,lime)
    front.obstacle(k*(end+thick/2),-centre,thick,rear-wall)
  }
  const f=placed(front,0,0,0,rise)
  floor(f)
  roofTimbers(f,soffit-rise)
  screen(f)
  farmersBar(f)
  furnish(f)
}

// The thin returns of putty die into the painted flats. Where two
// rows meet, a single rolled lead cap covers both rebates. The upper
// casements retain the stock glass and its room lighting.
function smallPanes(p,w,b,t,rows,z,leaded=false){
  const h=(t-b)/rows
  for(let j=0;j<rows;j++){
    const y=b+j*h,l=-w/2,r=w/2,lo=y+(j?.009:0),hi=y+h-(j===rows-1?0:.009)
    if(!leaded)sweep(p,putty,[[l,lo,z],[r,lo,z],[r,hi,z],[l,hi,z]],
      [[-.008,.001],[-.001,.014],[.002,.015],[.004,.009],[.004,-.001],[-.008,-.001]],
      {loop:true,closed:true,up:[0,0,1],range:90})
    if(j){
      const v=leaded?.012:.016
      p.cyl(0,y,z+v,.0035,.0035,w+.007,lead,10,pi/2)
      for(const k of sides)p.ball(k*(w/2-.003),y,z+v,.006,.006,.004,lead)
    }
  }
  if(!leaded)return
  // Vertical came, two flanges around a narrow heart. Leave the
  // narrowest attic panes whole. The clips tie into the cross bars.
  if(w>.248){
    p.box(0,(t+b)/2,z+.003,.004,t-b,.008,lead)
    p.box(0,(t+b)/2,z+.007,.008,t-b,.002,lead)
    for(let j=1;j<rows;j++){
      const y=b+h*j
      p.box(0,y,z+.013,.006,.032,.008,lead)
      p.ball(0,y,z+.017,.006,.005,.003,old)
    }
  }
}

function butt(f,x,y,z,k){
  const p=placed(f,x,z,0,y)
  p.box(k*.013,0,.001,.021,.079,.004,rust)
  for(const j of [-1,0,1]){
    p.cyl(0,.028*j,.01,.008,.008,.026,black,10)
    if(j)screw(p,k*.015,.024*j,.003,old,.004)
  }
  for(const j of sides)p.cyl(0,.043*j,.01,.009,.01,.004,old,12)
}

export function farmersCasement(f,id,x,y,width,height,lights,rows){
  const p=face(f,x,0),bottom=y-height/2,top=y+height/2
  f.opening({id,x,y,width,height,kind:'casement',trim:tar,lights,rows,sill:id==='chamber'?false:material('weatheredAshlar','#c7ad87')})
  const pitch=(width-.092)/lights
  for(let i=0;i<lights;i++){
    const u=(i+.5-lights/2)*pitch,q=face(p,u,0)
    smallPanes(q,pitch-.088,bottom+.089,top-.082,rows,-.085,true)
    const hand=i%2?-1:1
    // The stock casement supplies the pivot. Strap its two knuckles
    // to the stile and peen over the pin above and below.
    const pin=-hand*(pitch/2-.014)
    for(const s of sides){
      const h=y+s*(height*.42-.1)
      q.box(pin+hand*.014,h,-.058,.023,.079,.005,rust)
      for(const j of sides){
        screw(q,pin+hand*.016,h+j*.026,-.055,old,.004)
        q.cyl(pin,h+j*.045,-.059,.008,.008,.004,rust,10)
      }
    }
    if(i>0){
      const a=u-pitch/2
      p.cyl(a,y,-.047,.009,.009,height-.077,linseed,10)
      p.box(a,y,-.039,.003,height-.086,.004,heart)
    }
    for(const k of sides)for(const h of [bottom+.061,top-.059])
      p.cyl(u+k*(pitch/2-.021),h,-.058,.005,.005,.003,honey,10,0,pi/2)
  }
  for(const k of sides){
    p.box(k*(width/2+.01),y,-.008,.032,height+.064,.046,heart)
    p.cyl(k*(width/2+.012),y,.017,.006,.006,height+.053,linseed,9)
  }
  p.box(0,top+.014,-.008,width+.054,.03,.044,heart)
  if(id==='chamber'){
    // NHLE 1111745. The sawn-back seat is wider than the replacement
    // frame. Keep its end grain exposed and carry the rebate into the reveal.
    const span=width+.235
    course(p,heart,[[-span/2,bottom,0],[span/2,bottom,0]],
      [[-.154,-.159],[.068,-.159],[.083,-.148],[.083,-.128],[.089,-.128],
        [.092,-.121],[.092,-.091],[.13,-.091],[.13,-.051],[.136,-.051],[.136,-.019],
        [.129,-.013],[.036,.003],[-.154,.003]],{range:380})
    p.box(0,bottom-.071,.131,span-.004,.037,.003,honey)
    for(const k of sides){
      // Two peg ends are visible in the cut face, below the tenons.
      const a=k*(width/2-.043)
      p.cyl(a,bottom-.069,.132,.011,.011,.004,joint,12,0,pi/2)
      p.cyl(a,bottom-.069,.134,.008,.008,.004,linseed,12,0,pi/2)
    }
    course(p,linseed,[[-.761,bottom-.133,.079],[.761,bottom-.133,.079]],
      profile(-.006,0,.00045).projection(.011).astragal(.006).ovolo(.015,.016).fillet(.008).points,{range:185})
  }
  if(id==='loft'){
    const h=top+.055
    // The head remains above the smaller opening. Bed the lead on
    // the upper fillet and turn the ends before the bargeboards.
    course(p,heart,[[-.58,h,.004],[-.58,h,.071],[.58,h,.071],[.58,h,.004]],
      profile(-.089,0,.0004).projection(.117).astragal(.006).scotia(.004,.012)
        .projection(.013).ovolo(.019,.024).fillet(.009).cymaRecta(.02,.025)
        .fillet(.007).astragal(.004).fillet(.008).points,{range:380})
    course(p,lead,[[-.655,h,0],[.655,h,0]],[[0,.106],[.151,.095],[.158,.078],[.165,.078],
      [.162,.099],[.007,.111],[.007,.135],[-.003,.135]],{range:185})
  }
}

function jettyTail(p,x,reach){
  // Carry each joist through the plate and stop the chamfer before
  // its tenon. A short bevel breaks the edge beside the exposed end.
  const q=face(p,x,0)
  const beamEnd=(z,c)=>[[-.0765,2.36,z],[-.0765,2.242+c,z],[-.0765+c,2.242,z],
    [.0765-c,2.242,z],[.0765,2.242+c,z],[.0765,2.36,z]]
  loft(q,heart,[beamEnd(-.018,.002),beamEnd(.037,.002),beamEnd(.061,.021),
    beamEnd(reach-.102,.021),beamEnd(reach-.079,.002),beamEnd(reach,.002)],
    {smooth:false,caps:true,range:380})
  q.box(0,2.302,reach+.001,.143,.109,.003,linseed)
  q.cyl(0,2.303,reach+.004,.014,.014,.006,joint,12,0,pi/2)
  q.cyl(0,2.304,reach+.006,.011,.011,.006,honey,10,0,pi/2)
}

// Use the same two outside shoulders for the jetty and its joists.
// The sign passes the eastern return on packers, with daylight behind
// the short length that overshoots the corner into the central bay.
export function jettyFront(f,wings){
  for(let x=-4.1;x<4.21;x+=.64){
    const wing=wings.find(({x:u,span})=>Math.abs(x-u)<span/2)
    jettyTail(f,x,(wing?.z??.41)+.018)
  }
  const lower=profile(-.022,0,.0004).projection(.031).ovolo(.014,.013).fillet(.006)
    .astragal(.004).projection(.005).fillet(.012).cymaRecta(.014,.022).fillet(.007)
  for(const {x,span,z} of wings){
    const p=face(f,x,z),r=span/2
    const path=[[-r,2.388,.41-z-.003],[-r,2.388,.005],[r,2.388,.005],[r,2.388,.41-z-.003]]
    course(p,heart,path,lower.points,{range:380})
    p.box(0,2.496,.008,span,.099,.021,beam)
    p.box(0,2.542,.019,span,.007,.006,linseed)
    for(const k of sides){
      const a=k*(r-.162)
      p.box(a,2.492,.021,.091,.054,.007,heart)
      for(const j of sides)p.cyl(a+j*.026,2.49,.026,.009,.009,.011,honey,10,0,pi/2)
    }
  }
  course(f,heart,[[-1.201,2.364,.41],[1.491,2.364,.41]],lower.points,{range:380})
  const q=face(f,-2.62,.639)
  for(const x of [-1.39,-.167,1.173]){
    q.box(x,2.434,-.026,.132,.214,.061,heart)
    q.box(x,2.423,.005,.149,.189,.019,rust)
  }
  q.box(0,2.41,.049,3.432,.37,.096,heart)
  q.sign('JOLLY  FARMERS',0,2.41,.099,3.352,.295,'#302321','#ffe9b6',0,{style:'oak',font:'roman'})
  const bead=profile(-.014,0,.0004).projection(.023).astragal(.005).fillet(.004)
    .ovolo(.013,.011).fillet(.009)
  const l=1.677
  course(q,linseed,[[-l,2.262,.096],[l,2.262,.096],[l,2.558,.096],[-l,2.558,.096]],
    bead.points,{loop:true,up:[0,0,1],range:380})
  for(const k of sides)for(const u of sides)screw(q,k*1.697,2.41+u*.16,.098,old,.007)
  course(q,lead,[[-1.734,2.595,0],[1.734,2.595,0]],[[0,0],[.111,-.007],[.12,-.021],
    [.126,-.021],[.122,-.003],[.004,.006],[.004,.028],[-.003,.028]],{range:380})
}

// A plain rake below the bedding mortar. Carry the bead unbroken round
// the apex but butt each verge tile against the one above it.
export function verge(f,half,h,rise,z,colour=heart){
  const rail=[[-half,h,z],[0,h+rise,z],[half,h,z]]
  const section=[[-.018,-.076],[.133,-.076],[.133,-.008],[.129,0],[.117,0],
    [.114,-.004],[.11,-.004],[.106,0],[.021,0],[.013,-.008],[-.018,-.008]]
  sweep(f,colour,rail,section,{up:[0,0,1],closed:true,caps:true,range:640})
  sweep(f,material('render','#bc9a73'),rail,[[-.01,-.028],[-.01,.024],[.003,.026],
    [.015,.006],[.016,-.021]],{up:[0,0,1],closed:true,caps:true,range:380})
  const length=Math.hypot(half,rise),n=Math.round(length/.109)
  for(const k of sides){
    const point=(u,v)=>[k*(half*(1-u)-v*rise/length),h+rise*u-v*half/length]
    for(let i=0;i<n;i++){
      const [x,y]=point((i+.5)/n,0)
      f.box(x,y,z+.017,length/n-.003,.022,.036,material('tile',i%3?'#8f5136':'#804431'),0,-k*Math.atan2(rise,half))
    }
    for(let i=0;i<5;i++){
      const [x,y]=point((i+.5)/5,.081)
      f.cyl(x,y,z+.001,.007,.008,.004,rust,8,0,pi/2)
    }
  }
}

// Half-round gutters sit in hooked irons. The rear of the hook is
// fixed to the fascia, the turned tip comes out over the rolled edge.
export function eaves(f,l,r,y,z,fall){
  const len=r-l,n=Math.ceil(len/.72)
  const at=t=>[l+t*len,y+fall*t,z]
  const plate=face(f,0,z)
  plate.box((l+r)/2,y-.053,-.041,len,.136,.082,beam)
  gutter(f,{path:[at(0),at(1)],colour:black})
  for(let j=0;j<=n;j++){
    const [x,h]=at((j+.17)/(n+.34))
    const path=samples(12,t=>[x,h-.095*Math.sin(t*pi),.094-.095*Math.cos(t*pi)])
    path.unshift([x,h+.025,-.004])
    path.push([x,h+.012,.188],[x,h+.015,.18])
    sweep(plate,rust,path,[[-.004,-.011],[.004,-.011],[.004,.011],[-.004,.011]],
      {up:[1,0,0],closed:true,caps:true,range:185})
    if(j%3===1){
      const strap=samples(16,t=>[x,h-.091*Math.sin(pi*t),.094-.091*Math.cos(pi*t)])
      sweep(plate,black,strap,[[-.005,-.028],[.005,-.028],[.005,.028],[-.005,.028]],
        {up:[1,0,0],closed:true,caps:true,range:185})
    }
  }
  for(const t of [0,1]){
    const [x,h]=at(t)
    const end=face(plate,x,.094,t?pi/2:-pi/2)
    const arc=samples(16,u=>[.091*Math.cos(pi*u),h-.091*Math.sin(pi*u)])
    loft(end,black,[arc.map(([x,y])=>[x,y,-.005]),arc.map(([x,y])=>[x,y,.005])],
      {caps:true,smooth:false,range:185})
  }
}

// Short outlet sections below the half-round and above the hopper.
// Start on the outer bend so the section stays normal around the elbow.
export function spout(f,path){
  const [a,b]=path,vertical=a[0]===b[0]&&a[2]===b[2]
  pipe(f,path,.033,black,vertical?[0,0,1]:[0,1,0])
}

// Register the upper and lower offsets against their own wall faces.
// A cast ear on each side of the socket bears on the render. The shoe
// is open and has a rolled rim right round its projecting nose.
export function rainPipe(f,x,head,z,back,{jog,vent=false,sideFeed=false}={}){
  const p=face(f,x,0),r=.044,low=jog?.104:z
  const path=[[0,head,z]]
  if(jog)path.push([0,2.324,z],[0,2.283,z-.022],[0,2.096,.131],[0,2.053,low])
  if(vent)path.push([0,-.23,z])
  else path.push([0,.212,low],[0,.159,low+.012],[0,.104,low+.076],[0,.082,low+.141])
  const ring=(radius,h=0)=>samples(16,t=>[radius*Math.cos(t*pi*2),h+radius*Math.sin(t*pi*2)],true)
  sweep(p,black,path,ring(r),{up:[0,0,1],closed:true,smooth:true,range:380})
  if(!vent){
    sweep(p,rust,path.slice(-2),ring(r+.004),{up:[0,1,0],closed:true,smooth:true,range:185})
    p.cyl(0,.082,low+.141,.051,.051,.018,rust,16,0,pi/2-.326)
    p.cyl(0,.078,low+.151,.041,.041,.004,'#19191a',16,0,pi/2-.326)
  }
  function collar(y,d,wall){
    const q=face(p,0,d)
    revolve(q,black,[[-.065,.044],[-.045,.053],[-.038,.054],[-.036,.052],[.014,.052],
      [.018,.057],[.027,.057],[.031,.052],[.031,.044]].map(([h,r])=>[y+h,r]),
      {steps:16,creases:[1,2,3,4,5,6,7],range:185})
    q.box(0,y-.01,-.026,.195,.032,.023,rust)
    for(const k of sides){
      q.box(k*.079,y-.01,-(d-wall+.033)/2,.034,.043,d-wall-.027,black)
      q.cyl(k*.079,y-.01,-.013,.014,.014,.007,lead,12,0,pi/2)
      q.cyl(k*.079,y-.01,-.006,.009,.009,.009,rust,6,0,pi/2)
    }
  }
  const foot=jog?2.427:.313,n=Math.ceil((head-foot)/1.55)
  for(let i=0;i<=n;i++){
    const y=foot+(head-.229-foot)*i/n
    collar(y,z,vent&&y>7.53?.04:back)
  }
  if(jog)for(const y of [.309,1.947])collar(y,low,0)
  if(!jog&&!vent&&!sideFeed)
    p.cyl(0,head+.166,z,.033,.033,.069,black,14)
  if(vent){
    // A wider socket protects the foot at paving level.
    revolve(p,black,[[-.08,.062],[.134,.062],[.14,.068],[.16,.068],[.164,.058],
      [.187,.052],[.19,.044]],{z,steps:16,range:185})
    revolve(p,lead,[[head-.116,.044],[head-.109,.053],[head-.088,.053],
      [head-.081,.046],[head,.046],[head,.036],[head-.019,.036]],{z,steps:16,range:380})
    p.cyl(0,head-.011,z,.036,.036,.004,'#241e1c',14)
  }else{
    const rect=(h,w,d)=>[[-w,head+h,z+d],[w,head+h,z+d],[w,head+h,z-d],[-w,head+h,z-d]]
    loft(p,black,[rect(-.04,.043,.041),rect(.005,.058,.05),rect(.076,.119,.087),
      rect(.126,.119,.087),rect(.131,.129,.096),rect(.147,.129,.096),rect(.147,.118,.085),
      rect(.116,.111,.079)],{smooth:false,range:380})
    p.box(0,head+.114,z,.223,.009,.153,'#211e1a')
    for(const k of sides)screw(p,k*.081,head+.099,z+.087,lead,.006)
  }
}

// Keep both flue centres. The breast below the tiles draws in behind
// the roughcast. A slight corbel beds the full width on the verge. The
// roof solver owns the cut and the lead apron.
export function flueHead(f,x,y,z,brick){
  const p=face(f,x,z),left=x<0
  const rect=(h,inset)=>{
    const l=left?inset-.473:-.473,r=left?.473:.473-inset
    return [[l,h,.368],[r,h,.368],[r,h,-.368],[l,h,-.368]]
  }
  loft(p,brick,[rect(y-1.392,.054),rect(7.462,.054),rect(7.51,0),rect(y+1.13,0)],
    {caps:true,smooth:false,range:380})
  stackHead(f,x,y,z,2,brick)
  f.flue?.(x+.193,y+2.0705,z)
  const courses=Math.ceil((y+1.017-7.51)/.077)
  for(const k of sides){
    // A full or half bat at the arris alternates by course. The point
    // of each clay face turns the corner. Cut surfaces carry no second
    // projected set of mortar joints.
    for(const [q,w] of [[face(p,k*.473,0,k*pi/2),.736],[face(p,0,k*.368,k<0?pi:0),.946]]){
      const n=Math.round(w/.232)
      q.box(0,y+1.017-courses*.0385,.002,w,courses*.077,.005,material('render','#926a54'))
      for(let i=0;i<courses;i++){
        const h=y+.982-i*.077,shift=(i+n)%2
        for(let j=0;j<n+shift;j++){
          const x=(j-(n+shift-1)/2)*w/n
          const l=j===0?-w/2-.01:x-w/n/2+.004
          const r=j===n+shift-1?w/2+.01:x+w/n/2-.004
          const c=material('tile',(i+j)%3?'#905039':'#87452f')
          course(q,c,[[l,h,0],[r,h,0]],[[.001,-.035],[.008,-.035],[.01,-.033],
            [.01,.032],[.008,.035],[.001,.035]],{range:185})
        }
      }
    }
    const u=k*.193
    revolve(p,material('tile','#84412a'),[[1.388,.175],[1.437,.166],[1.448,.151],
      [1.461,.151],[1.465,.139],[1.489,.138]].map(([h,r])=>[y+h,r]),
      {x:u,range:380,steps:16,creases:[1,2,3,4]})
    p.cyl(u,y+2.096,0,.081,.081,.017,'#241d1a',16)
  }
}

// A single sloping weatherboard covers the yard door. Drive the
// ironwork into the fixed jambs, leaving the door leaf free to move.
export function serviceHead(f,x,w,h,sill){
  const p=face(f,x,0),r=w/2+.142
  course(p,heart,[[-r,sill+h+.083,0],[r,sill+h+.083,0]],
    [[-.072,0],[.208,0],[.213,.008],[.223,.008],[.229,0],[.253,0],[.253,.032],[-.072,.093]],{range:380})
  course(p,lead,[[-r-.012,sill+h+.083,0],[r+.012,sill+h+.083,0]],
    [[-.01,.087],[.257,.032],[.263,.009],[.272,.008],[.265,.036],[.004,.091],[.004,.151],[-.01,.151]],{range:185})
  for(const k of sides){
    const q=face(p,k*(r-.091),0)
    q.box(0,sill+h-.042,.076,.063,.249,.062,heart)
    q.beam(0,sill+h-.115,.084,0,sill+h+.069,.21,.042,heart)
    screw(q,0,sill+h-.136,.107,rust,.009)
    for(const y of [sill+.209,sill+h-.282])screw(q,0,y,.061,rust,.007)
  }
}

// The short weatherboard returns just shy of the tap door case.
// Let the lead lap its nose, with a second drip cut in the soffit.
export function tapHood(f,x,y,w){
  const p=face(f,x,0),r=w/2
  const span=[[-r,y,0],[r,y,0]]
  course(p,oak,span,[[-.05,-.04],[.221,-.04],[.229,-.03],[.234,-.03],[.24,-.04],
    [.26,-.04],[.269,-.031],[.269,.003],[-.05,.041]],{range:380})
  course(p,lead,span,[[0,.035],[.27,.003],[.272,-.021],[.279,-.028],[.285,-.022],
    [.277,.008],[.006,.041],[.006,.089],[-.006,.09]],{range:185})
  for(const k of sides){
    const u=k*(r-.131)
    p.box(u,y-.128,.045,.079,.201,.094,heart)
    p.beam(u,y-.196,.072,u,y-.052,.228,.048,heart)
    for(const v of [-.207,-.07])screw(p,u,y+v,.093,old,.008)
  }
}

// Plain creasing tiles in two staggered courses throw the drips clear
// of the brick. Leave a fine mortar fillet under each saddleback.
export function yardCoping(f,t){
  const half=.225,len=f.w+.1,n=Math.round(len/.233),pitch=len/n
  const saddle=material('tile','#834935'),clay=material('tile','#924f37')
  const p=face(f,0,-t/2)
  course(p,material('render','#b49273'),[[-len/2,2.54,0],[len/2,2.54,0]],
    [[-.188,-.015],[.188,-.015],[.188,.061],[0,.102],[-.188,.061]],{range:380})
  for(let i=0;i<=n;i++){
    const a=i*pitch-len/2,b=a+pitch
    const left=Math.max(a-pitch/2,-len/2),right=Math.min(a+pitch/2,len/2)
    p.box((left+right)/2,2.567,0,right-left-.006,.016,.409,clay)
    if(i===n)break
    p.box((a+b)/2,2.544,0,pitch-.007,.017,.381,saddle)
    course(p,saddle,[[a+.004,2.58,0],[b-.004,2.58,0]],[[-half,.006],[-half+.006,0],
      [-.212,0],[-.207,.009],[-.201,.009],[-.198,0],[.198,0],[.201,.009],[.207,.009],
      [.212,0],[half-.006,0],[half,.006],[half,.027],[.215,.036],[.016,.084],
      [-.016,.084],[-.215,.036],[-half,.027]],{range:380})
  }
}
