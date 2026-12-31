// Cape of Good Hope, c.1900. No period internal plan located. The
// through-view between the two bar doorways, stair projection, depth
// of the gabled range and stack positions inform this interpretation.
// Compare the Lamb & Flag fitting study for the gas galleries.
// Here the dresser faces the narrow end and the public bar widens to a
// pair of passages round its ends, opening into a separate smoking room.
import {capeCorners,capeBar,capeRise,capePump} from '../../survey/cape.js'
import {panels} from '../../core/facade.js'
import {placed,retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {cap,sweep,revolve} from '../../architecture/geometry/surfaces.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture,halfCurtain,teaTable,writingDesk} from '../../architecture/sittingRoom.js'
import {whisky,aleGlass,bottle,syphon} from '../../architecture/barStock.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {tankard,goblet} from '../../architecture/innFittings.js'
import {motionBearing} from '../../architecture/innFittings.js'
import {shade,settleBack} from '../north/lambRooms.js'
import {silver,frame,edge,turned,pipe,brass,old,steel,ebony,elm,nut,black} from '../north/lambCabinet.js'

const high=3.221,wall=material('render','#ebd4a2'),cream=material('paint','#f0dba5')
const oak=material('wood','#67412b'),cedar=material('wood','#8b5237')
const green=material('paint','#254747'),red=material('paint','#763927')
const lacquer=reliefColour('#9a5e38','glaze'),gold=reliefColour('#bd8f4d','polishedBrass')

// Cut the second leaf to the same schedule as the exterior. Keep the
// sill under the two narrow sidelights but stop the dado at the jamb.
export function lineRoom(f,i){
  const cuts=f.cut.openings.filter(o=>o.bottom<3.3).map(o=>({...o,
    bottom:Math.max(0,o.bottom-capeRise),head:o.head-capeRise}))
  const q=placed(f,0,0,0,capeRise)
  panels(f.w,0,high,cuts,(x,y,w,h)=>q.box(x,y,-.241,w,h,.167,wall))
  panels(f.w,0,.733,cuts,(x,y,w,h)=>{
    const n=Math.ceil(w/.721),p=face(q,x,-.353,pi)
    for(let j=0;j<n;j++)panel(face(p,w*((j+.5)/n-.5),0),{width:w/n,height:h,colour:oak})
    p.box(0,.066,.034,w,.132,.076,ebony)
    p.box(0,h-.023,.031,w,.064,.064,oak)
    edge(p,0,h-.029,.061,w,nut)
  })
  for(const {left,right,bottom,head} of cuts){
    const w=right-left,x=(left+right)/2
    if(bottom>.66&&head>1.5){
      q.box(x,bottom-.026,-.313,w+.126,.052,.274,oak)
      edge(face(q,x,-.451,pi),0,bottom-.058,0,w+.126)
      if(i<2||i>=8)halfCurtain(face(q,0,-.113),x,bottom+.022,w-.087,.514)
    }
    if(i===10&&bottom>.36){
      // Side linings and stops on the room side of the sliding sash.
      const mid=(bottom+head)/2
      for(const k of sides){
        q.box(x+k*(w/2-.036),mid,-.164,.073,head-bottom,.141,cream)
        q.box(x,mid+k*((head-bottom)/2-.041),-.151,w,.082,.146,cream)
        const y=mid+k*(head-bottom)/4,z=k>0?-.093:-.142
        q.box(x,y,z,.027,(head-bottom)/2,.038,cream)
        q.box(x,y,z,w-.114,.026,.038,cream)
      }
      q.box(x,mid,-.126,w-.111,.074,.104,cream)
    }
    if((i===10||i===7)&&bottom<.36){
      const p=face(q,x,-.26,pi)
      for(const k of sides)for(const j of [0,1])panel(placed(p,k*w/4,0,0,j*head/2),
        {width:w/2,height:head/2,colour:oak})
      for(const k of sides)p.ball(k*.086,.991,.096,.042,.042,.042,brass)
    }
  }
  const g=face(q,0,-.32,pi)
  g.box(0,high-.13,.022,f.w,.245,.059,green)
  edge(g,0,high-.261,.06,f.w)
  g.box(0,high-.027,.062,f.w,.064,.142,oak)
  for(const k of sides)g.box(k*(f.w/2-.055),high/2,.018,.11,high,.085,oak)
}

function floor(base){
  const p=placed(base,0,0,0,capeRise),d=mouldings(p,380)
  cap(d,reliefColour('#442918'),capeCorners.map(([x,z])=>[x,-.005,z]))
  // Lay the deals across the narrow axis. A board stops at the real
  // splay of a door rather than showing an end outside the brickwork.
  const [u,v,a]=capeBar,c=Math.cos(a),s=Math.sin(a)
  const outline=capeCorners.map(([x,z])=>[c*(x-u)-s*(z-v),s*(x-u)+c*(z-v)])
  const board=mouldings(placed(p,u,v,a,0),185)
  const tints=['#ac7e50','#b68759','#b18252','#af8052','#b28554','#aa7d4c','#b18453'].map(c=>reliefColour(c,'wood'))
  function clip(points,axis,edge,sign){
    const result=[]
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length],A=(a[axis]-edge)*sign,B=(b[axis]-edge)*sign
      if(A>=0)result.push(a)
      if((A>=0)!==(B>=0))result.push(a.map((q,j)=>q+A/(A-B)*(b[j]-q)))
    }
    return result
  }
  for(let j=0;j<151;j++){
    const z=-j*.143,run=clip(clip(outline,1,z-.002,-1),1,z-.142,1)
    for(let k=0;k<6;k++){
      const x=-10.32+k*4.21+(j%3)*1.203
      const ends=clip(clip(run,0,x,1),0,x+4.207,-1)
      if(ends.length>=3)cap(board,tints[(j+3*k)%7],ends.map(([x,z])=>[x,0,z]))
    }
  }
  cap(d,reliefColour('#ecddb9'),capeCorners.map(([x,z])=>[x,high,z]))
}

function pendant(f,x,z,y=2.356){
  const p=retain(face(f,x,z),'cape-gas')
  p.cyl(0,(high+y)/2,0,.014,.014,high-y,brass,10)
  p.ball(0,y,0,.16,.173,.16,{gas:'#ffe8b3',burner:3})
  shade(p,y,high)
}
// Newel, English Victorian Beer Pub Engine 2, four pulls, 58 in overall.
// https://www.newel.com/product/english-victorian-beer-pub-engine-2
// Infer a low mahogany case on the back counter. The working third
// lever has the same turned profile as the three standing beside it.
function handpulls(p){
  const f=retain(p,'cape-engine')
  const {pitch,pivot,axis,jet,lip,foot,handle,cap}=capePump
  p.part('four-motion',{kind:'fitting',x:0,y:1.1991,z:.295,width:.7112,height:.5482,depth:.55})
  f.box(0,1.026,.206,.694,.202,.292,oak)
  f.box(0,1.024,.353,.647,.16,.012,nut)
  frame(f,0,1.024,.359,.645,.163,cedar,.009)
  f.box(0,1.128,.202,.7112,.018,.3556,cedar)
  f.box(0,1.141,.207,.705,.008,.343,brass)
  f.box(0,.943,.46,.707,.036,.22,steel)
  for(let i=-8;i<=8;i++)f.box(.04*i,.967,.46,.012,.012,.18,ebony)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*pitch
    f.cyl(x,pivot-.029,axis,.051,.056,.011,old,20)
    motionBearing(f,x,pivot,axis)
    if(j!==2){
      f.cyl(x,pivot+.013,axis,.016,.016,.029,steel,12)
      turned(f,x,pivot,axis,brass,foot,24)
      turned(f,x,pivot,axis,[ebony,green,cream,cream][j],handle,24)
      turned(f,x,pivot,axis,brass,cap,24)
    }
    f.cyl(x,1.064,.367,.037,.04,.021,old,16,0,pi/2)
    pipe(f,[[x,1.064,.37],[x,1.064,.391],[x,1.073,.407],[x,1.138,.428],
      [x,1.157,.444],[x,1.157,.461],[x,1.145,jet],[x,lip+.005,jet]],.012,brass,[1,0,0])
    f.cyl(x,lip+.011,jet,.016,.017,.021,old,16)
    f.cyl(x,lip,jet,.011,.011,.002,black,12)
  }
}
function dresser(p){
  p.box(0,.452,.22,5.438,.904,.44,oak)
  p.box(0,.904,.262,5.523,.042,.524,nut)
  p.obstacle(0,.22,5.438,.44)
  p.box(0,1.75,.013,5.518,1.659,.055,green)
  for(let i=-4;i<=4;i++){
    const x=i*.601
    panel(face(p,x,.475),{width:.598,height:.642,colour:nut})
    p.box(x,.751,.463,.567,.169,.046,cedar)
    frame(p,x,.754,.483,.479,.094)
    p.cyl(x,.757,.521,.025,.031,.071,old,12,0,pi/2)
  }
  edge(p,0,.862,.522,5.496)
  // The central mirror is deliberately wider than the case. Leave
  // the moving third pull a clear sweep above its cup and drip tray.
  silver(p,0,1.842,.067,1.352,.842)
  handpulls(p)
  for(const k of sides){
    for(const a of [.754,1.72,2.659]){
      const x=k*a
      p.box(x,1.679,.176,.137,1.487,.309,oak)
      turned(p,x,.93,.327,nut,[[0,.086],[.109,.081],[.121,.09],[.196,.085],[.241,.102],[.285,.103],
        [.323,.061],[.363,.066],[.396,.057],[1.235,.044],[1.277,.069],[1.316,.06],[1.408,.106],[1.487,.109]])
      for(const h of [1.078,1.293,2.199,2.309])p.cyl(x,h,.327,.079,.083,.016,brass,16)
    }
    for(let b=0;b<2;b++){
      const x=k*(1.232+b*.952)
      for(let j=0;j<3;j++){
        const h=.925+j*.469
        if(j){
          p.box(x,h-.026,.168,.89,.052,.341,nut)
          edge(p,x,h-.052,.336,.863)
          for(const t of sides)p.cyl(x+t*.377,h+.062,.329,.008,.014,.124,brass,8)
          p.cyl(x,h+.119,.329,.006,.006,.779,brass,10,pi/2)
        }
        for(let i=-2;i<=2;i++){
          const u=x+i*.137
          if(!b&&j===1)tankard(p,u,h,.187,false,pi/2)
          else if(j===0&&k>0&&i===-1)syphon(p,u,h,.236,-.66)
          else bottle(p,u,h,.18,i+2+3*b+j,k>0?'wine':'beer',.933+.061*j)
          if(!j&&(i!==-1||k<0))aleGlass(p,u,h,.412,0)
        }
      }
    }
  }
  p.box(0,2.428,.198,5.501,.148,.407,oak)
  p.box(0,2.528,.225,5.616,.066,.451,nut)
  for(let j=-23;j<=23;j++)p.box(j*.115,2.437,.404,.053,.062,.038,elm)
  edge(p,0,2.476,.445,5.607)
  for(const k of sides)for(let i=0;i<4;i++){
    const x=k*(1.636+.298*i)
    turned(p,x,2.559,.189,cream,[[0,.09],[.012,.106],[.211,.113],[.241,.101],[.27,.048],[.279,.051],[.29,.043]])
    p.cyl(x,2.853,.189,.039,.047,.019,nut)
    for(const h of [2.611,2.719])p.cyl(x,h,.189,.112,.114,.009,green,18)
  }
}

function counter(p){
  p.part('counter',{kind:'fitting',x:0,y:.535,width:5.6,height:1.0705})
  p.obstacle(0,-.324,5.53,.524)
  p.box(0,.5,-.333,5.512,1,.502,oak)
  p.box(0,.078,-.332,5.562,.156,.576,ebony)
  for(let j=-4;j<=4;j++){
    const x=j*.609
    panel(placed(p,x,-.059,0,.142),{width:.603,height:.799,colour:nut})
    p.cyl(x,.176,.026,.019,.019,.246,old,10,0,pi/2)
    p.cyl(x,.176,-.062,.043,.043,.029,brass,16,0,pi/2)
    p.cyl(x,.176,.151,.038,.038,.045,brass,16,pi/2)
    if(j===0||Math.abs(j)===3)continue
    p.box(x,.837,-.048,.113,.038,.032,brass)
    p.box(x,.837,-.021,.076,.014,.022,ebony)
  }
  p.cyl(0,.176,.153,.024,.024,5.339,brass,16,pi/2)
  p.box(0,.945,-.322,5.562,.112,.557,nut)
  p.box(0,1.038,-.311,5.6,.065,.621,cedar)
  const lip=[[-2.796,1.01,-.621],[-2.796,1.01,0],[2.796,1.01,0],[2.796,1.01,-.621]]
  sweep(p,lacquer,lip,[[-.024,-.033],[0,-.033],[.01,-.016],[.024,-.007],[.027,.002],[.02,.009],
    [.008,.012],[.008,.034],[.012,.049],[.003,.059],[-.024,.059]],{closed:true,caps:true,range:95})
  sweep(p,gold,lip,[[.011,.016],[.014,.016],[.016,.019],[.015,.023],[.011,.023]],{closed:true,caps:true,range:95})
  for(const k of sides){
    const x=2.496*k
    turned(p,x,1.071,-.141,nut,[[0,.139],[.074,.132],[.113,.145],[.14,.112],[.302,.109],[.367,.125],
      [.406,.08],[1.045,.068],[1.121,.08],[1.154,.114],[1.229,.118],[1.291,.167]])
    for(const h of [1.232,1.419,2.207])p.cyl(x,h,-.141,.122,.119,.022,brass,20)
    p.box(x,2.792,-.141,.21,.856,.231,oak)
    p.box(x,2.541,-1.131,.142,.173,2.211,oak)
    p.box(x,2.559,-1.147,.185,.063,2.199,nut)
    for(let i=0;i<7;i++){
      const r=.264-.025*i
      const path=Array.from({length:16},(_,j)=>{
        const t=pi*j/30
        return [x-k*(.558-r*Math.cos(t)),2.417-r*Math.sin(t),-.147]
      })
      pipe(p,path,.009,old,[0,0,1])
    }
  }
  p.box(0,2.438,-.148,5.489,.229,.321,oak)
  p.box(0,2.582,-.162,5.571,.079,.393,ebony)
  edge(p,0,2.542,.035,5.575)
  for(let j=-16;j<=16;j++)turned(p,j*.149,2.613,-.158,nut,[[0,.041],[.059,.046],[.124,.025],
    [.166,.041],[.188,.042],[.271,.023],[.297,.043],[.341,.044]])
  p.box(0,2.963,-.158,5.223,.069,.153,oak)
  edge(p,0,2.956,-.074,5.235)
  tankard(p,-1.73,1.0705,-.226,true,-.59)
  tankard(p,-1.493,1.0705,-.18,false,2.297)
  goblet(p,1.376,1.0705,-.202)
  bottle(p,1.654,1.0705,-.351,5,'wine')
  // Coins and a folded tally remain on the far end, clear of the handoff.
  for(const [x,z] of [[1.816,-.14],[1.879,-.113],[1.905,-.15]])p.cyl(x,1.072,z,.016,.016,.003,old,18)
  p.box(2.042,1.074,-.372,.163,.005,.213,'#eedab9',.131)
  p.cyl(2.107,1.082,-.303,.006,.006,.151,nut,6,0,pi/2)
}

function table(f,x,z,small=false){
  const p=face(f,x,z),r=small?.341:.423
  p.obstacle(0,0,2*r,2*r)
  p.cyl(0,.735,0,r-.006,r,.056,cedar,36)
  p.cyl(0,.696,0,r-.048,r-.066,.032,nut,28)
  revolve(p,lacquer,[[.688,r-.088],[.705,r-.013],[.709,r+.003],[.716,r+.007],[.722,r+.006],
    [.726,r-.002],[.751,r-.001],[.757,r+.001],[.761,r-.002],[.763,r-.017]],{range:95,steps:40})
  turned(p,0,.059,0,black,[[0,.086],[.047,.089],[.062,.066],[.168,.041],[.214,.069],
    [.231,.073],[.252,.05],[.491,.033],[.51,.063],[.568,.081],[.649,.144]])
  for(let i=0;i<3;i++){
    const q=face(p,0,0,i*pi*2/3)
    q.beam(0,.196,.024,0,.055,.26,.043,black)
    q.cyl(0,.034,.259,.048,.047,.067,black,12)
    pipe(q,[[0,.094,.041],[0,.072,.081],[0,.068,.129],[0,.088,.183]],.013,black,[1,0,0])
  }
}
function chair(f,x,z,a){
  const p=face(f,x,z,a)
  p.obstacle(0,0,.442,.43)
  for(const k of sides){
    p.box(k*.176,.479,-.188,.038,.958,.042,oak)
    turned(p,k*.178,0,.161,nut,[[0,.018],[.038,.018],[.08,.022],[.256,.015],[.299,.028],[.328,.026],[.422,.022]])
    p.box(k*.17,.172,0,.026,.027,.376,nut)
    p.box(0,.386,k*.162,.354,.078,.036,oak)
  }
  p.box(0,.177,0,.366,.029,.027,nut)
  p.box(0,.444,0,.439,.042,.429,cedar)
  for(let i=-2;i<=2;i++)turned(p,.069*i,.46,-.186,nut,[[0,.012],[.114,.014],[.13,.009],
    [.156,.013],[.214,.009],[.279,.018],[.301,.014],[.338,.01],[.414,.014]],10)
  p.box(0,.917,-.193,.426,.117,.045,oak)
  edge(p,0,.956,-.167,.422)
  p.box(0,.584,-.181,.363,.039,.043,oak)
}
function settle(f,x,z,a,w){
  const p=face(f,x,z,a)
  p.obstacle(0,.286,w,.564)
  p.box(0,.232,.288,w,.414,.485,oak)
  p.box(0,.551,.058,w,1.055,.098,nut)
  p.box(0,1.063,.075,w+.059,.053,.16,oak)
  p.box(0,.434,.296,w,.064,.519,cedar)
  p.box(0,.064,.515,w,.128,.052,ebony)
  const n=Math.ceil(w/.72)
  for(let i=0;i<n;i++)panel(placed(p,w*((i+.5)/n-.5),.541,0,.108),{width:w/n,height:.276,colour:nut})
  for(const k of sides)p.box(k*(w/2-.036),.668,.316,.079,.046,.496,nut)
  settleBack(p,w)
}

function tap(p){
  settle(p,0,-.358,pi,2.85)
  for(const k of sides){
    table(p,.713*k,-1.33,true)
    table(p,k*4.06,-4.33)
    for(const t of sides)chair(p,k*4.06,-4.33+.69*t,t<0?0:pi)
    pendant(p,k*4.06,-4.33)
    pendant(p,k*1.435,-5.781,2.279)
  }
  tankard(p,-.659,.763,-1.241,true,-.22)
  whisky(p,.656,.763,-1.355)
  aleGlass(p,4.151,.763,-4.217,.529)
  aleGlass(p,-4.107,.763,-4.439,.16)
  pendant(p,0,-1.755)
}
function wallPanel(p,x,z,a,w){
  const q=face(p,x,z,a)
  q.box(0,high/2,0,w,high,.172,wall)
  q.obstacle(0,0,w,.172)
  for(const k of sides){
    const s=face(q,0,.109*k,k<0?pi:0),n=Math.ceil(w/.701)
    for(let i=0;i<n;i++)panel(face(s,w*((i+.5)/n-.5),0),{width:w/n,height:.986,colour:oak})
    for(const y of [.083,.981,2.644,high-.08])s.box(0,y,.023,w,.079,.068,nut)
    edge(s,0,.974,.058,w)
  }
}
function lintel(p,x,z,w){
  const f=face(p,x,z)
  for(const k of sides){
    f.box(k*(w/2-.044),1.11,0,.106,2.22,.252,nut)
    f.box(k*(w/2-.044),.107,0,.128,.214,.266,ebony)
    for(const side of sides)f.box(k*(w/2-.043),1.115,.131*side,.059,2.23,.018,elm)
  }
  f.box(0,2.239,0,w+.125,.14,.241,nut)
  f.box(0,2.339,0,w+.228,.061,.298,oak)
  f.box(0,(high+2.336)/2,0,w,high-2.336,.158,wall)
}
function partition(p){
  // Timber passage heads frame a different window from each door.
  wallPanel(p,0,-7.66,0,6.488)
  for(const k of sides)lintel(p,3.984*k,-7.66,1.48)
  wallPanel(p,-5.109,-7.66,0,.77)
  wallPanel(p,5.54,-7.66,0,1.632)
  wallPanel(p,5.043,-8.918,pi/2,2.535)
  wallPanel(p,6.143,-10.186,0,2.305)
  wallPanel(p,.914,-13.377,0,7.899)
  lintel(p,-3.827,-13.377,1.583)
  wallPanel(p,-5.144,-13.377,0,1.069)
  lintel(p,5.702,-13.377,1.676)
  wallPanel(p,7.475,-13.377,0,1.87)
}
function pubRooms(p){
  partition(p)
  settle(p,-5.391,-10.51,pi/2,3.936)
  for(const z of [-9.48,-11.574]){
    table(p,-4.388,z)
    chair(p,-3.681,z,-pi/2)
    pendant(p,-4.24,z)
  }
  settle(p,1.51,-7.838,pi,2.684)
  picture(face(p,0,-7.781,pi),-1.442,1.779,0,1,1.431)
  for(const x of [.855,2.217]){
    table(p,x,-8.857)
    chair(p,x,-9.563,0)
  }
  tankard(p,.774,.763,-8.889)
  pendant(p,1.457,-9.081)
  pendant(p,-.722,-11.195)
  pendant(p,5.789,-11.637)
  teaTable(p,6.735,-11.958,.048,2)
  p.obstacle(6.735,-11.958,1.712,.951)
  hearth(face(p,2.817,-13.232),green)
  picture(p,-1.711,1.736,-13.231,2,1.425)
  p.box(-.235,.003,-10.569,4.893,.006,2.372,red)
  tradePrint(p,'carpet',-.235,.009,-10.569,4.851,2.34,1,{pitch:-pi/2})
  hearth(face(p,-2.013,-13.513,pi),red)
  clubRoom(p)
  for(const [x,z,h] of [[-4.464,-17.063,2.42],[.31,-16.213,2.314],[5.391,-15.392,2.365]])pendant(p,x,z,h)
}
export function capeRooms(base,model){
  floor(base)
  const p=placed(base,...capeBar,capeRise)
  const f=(id,z,width)=>model.elevation(id,face(p,0,z),{width,base:0,top:high,wall:oak})
  dresser(f('dresser',-7.56,5.624))
  counter(f('tap-counter',-5.24,5.6))
  tap(p)
  pubRooms(p)
}

// A tiled cheek each side of the register. The fireback is set deep
// enough for two rows of fuel behind the fret and a separate ash door.
function hearth(p,colour){
  p.obstacle(0,.289,1.713,.578)
  p.box(0,high/2,.095,1.697,high,.237,wall)
  p.box(0,.021,.511,1.766,.042,.823,black)
  p.box(0,.559,.224,1.495,1.034,.042,black)
  for(const k of sides){
    p.box(k*.653,.603,.372,.159,1.166,.301,oak)
    p.box(k*.654,.139,.416,.207,.187,.236,nut)
    p.box(k*.653,.96,.392,.234,.135,.289,nut)
    frame(p,k*.651,.559,.522,.079,.614,elm,.017)
    p.box(k*.345,.46,.371,.082,.846,.242,black)
    for(let j=0;j<5;j++){
      const x=k*.475,y=.143+j*.176
      p.box(x,y,.491,.171,.171,.026,colour)
      p.box(x,y,.502,.093,.093,.01,cream,0,pi/4)
      p.box(x,y,.509,.064,.064,.008,colour,0,pi/4)
      p.ball(x,y,.516,.019,.019,.008,old)
    }
    p.cyl(k*.239,.246,.569,.021,.021,.389,black,10)
    p.ball(k*.239,.449,.569,.029,.028,.029,brass)
    p.cyl(k*.32,.033,.861,.023,.023,.068,brass,10)
  }
  p.box(0,.932,.373,.736,.138,.25,black)
  p.box(0,1.119,.362,1.435,.249,.291,nut)
  frame(p,0,1.132,.507,1.113,.119,elm)
  for(const [y,w,h,d] of [[1.254,1.521,.064,.323],[1.297,1.59,.046,.387],[1.339,1.655,.042,.435]]){
    p.box(0,y,.223+d/2,w,h,d,oak)
    edge(p,0,y-h/2,.223+d,w)
  }
  p.box(0,.116,.429,.487,.131,.282,black)
  p.box(0,.11,.563,.41,.099,.032,steel)
  p.ball(0,.11,.596,.023,.023,.027,old)
  for(const y of [.211,.282,.353,.417])p.box(0,y,.562,.47,.024,.031,black)
  for(let j=-4;j<=4;j++)p.box(j*.051,.311,.56,.011,.202,.036,black)
  for(let j=0;j<=2;j++)for(let k=0;k<5-j;k++){
    const x=(k-2+j/2)*.099
    p.ball(x,.23+j*.07,.382+(k%2)*.075,.056,.049,.071,k%2?black:'#413934')
  }
  pipe(p,[[-.847,.028,.327],[-.847,.049,.882],[.847,.049,.882],[.847,.028,.327]],.016)
  silver(p,0,1.927,.251,.987,.982)
  bottle(p,-.638,1.36,.367,1,'beer')
  goblet(p,-.445,1.36,.411)
  for(let j=0;j<3;j++){
    const q=face(p,.471,.471,j*.109)
    q.box(0,1.382+j*.044,0,.271,.044,.211,j===1?red:green)
    q.box(0,1.382+j*.044,.003,.264,.034,.216,cream)
  }
}

function draughts(f,x,z){
  const p=face(f,x,z)
  table(p,0,0)
  for(const k of sides)chair(p,k*.69,0,-k*pi/2)
  p.box(0,.773,0,.504,.02,.504,ebony)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const u=(i-3.5)*.058,v=(j-3.5)*.058
    if((i+j)%2===0)p.box(u,.784,v,.058,.002,.058,cream)
    else if(j<3||j>4){
      if(i===3&&j===2)continue
      p.cyl(u,.791,v,.021,.022,.016,j<3?red:elm,14)
      p.cyl(u,.801,v,.015,.017,.004,j<3?red:elm,14)
    }
  }
  p.cyl(-.087,.791,-.029,.021,.022,.016,red,14)
  whisky(p,.201,.763,.29)
  tankard(p,-.223,.763,-.247,true,.9)
}
function clubRoom(p){
  // Rear range. Keep the way clear between the yard door and the two
  // passages. Tables take the light from each of the big cross gables.
  settle(p,-5.581,-17.032,pi/2,4.988)
  for(const z of [-15.916,-18.193]){
    table(p,-4.568,z)
    chair(p,-3.878,z,-pi/2)
    tankard(p,-4.534,.763,z+.091,z> -17)
  }
  draughts(p,-1.498,-16.542)
  pendant(p,-1.49,-16.516,2.12)
  picture(face(p,0,-13.514,pi),-.273,1.751,0,3,1.446)
  writingDesk(p,.256,-14.109,pi)
  p.obstacle(.256,-14.411,1.569,1.422)
  settle(p,3.086,-13.521,pi,2.737)
  table(p,3.086,-14.583)
  chair(p,3.086,-15.302,0)
  picture(face(p,0,-13.517,pi),-3.115,1.782,0,2,1.339)
  syphon(p,3.153,.763,-14.623,.1)
  aleGlass(p,2.967,.763,-14.687)
  teaTable(p,7.252,-15.66,.22,1)
  p.obstacle(7.252,-15.66,1.722,.906,.22)
  // Coat hooks on the short wall beside the turn from the parlour.
  const rail=face(p,7.454,-13.538,pi)
  rail.box(0,1.729,0,1.581,.146,.061,oak)
  edge(rail,0,1.773,.031,1.586)
  for(let j=-2;j<=2;j++){
    const x=j*.29
    rail.cyl(x,1.729,.046,.049,.047,.034,old,16,0,pi/2)
    pipe(rail,[[x,1.728,.055],[x,1.712,.131],[x,1.745,.179],[x,1.791,.187]],.011,brass,[1,0,0])
    rail.ball(x,1.795,.186,.021,.021,.022,brass)
  }
  p.box(-1.5,.004,-16.638,2.72,.008,2.642,red)
  tradePrint(p,'carpet',-1.5,.012,-16.638,2.689,2.61,0,{pitch:-pi/2})
}
