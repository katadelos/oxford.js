// April 1911. The nearest plan is Northampton Brewery's "As Existing",
// SJCA BUNDLE12/210A (Dec 1935, June 1936), reproduced as A1–2 in A.
// Rowland Payne, 22/02817/LBC. Follow the walls, stair and short straight
// counter there. By A4 (1945) the rear screen had gone and the bar had
// grown. No. 13 was added in 1960. The front canopy bar dates from 1999.
// The section, furniture, service fittings, colours and minor joinery are
// interpretations. The heritage statement (pp.16–17) records neither an
// earlier plan nor any early interior photograph.
import {material,reliefColour} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {retain} from '../../core/placement.js'
import {bottle} from '../../architecture/barStock.js'
import {polishedBar,backBar,finish,turned,brass,black as iron,steel as pewter} from './lambCabinet.js'
import {wallFinishes,dressTables,mantel,shade,settleBack,stairJoinery} from './lambRooms.js'
import {tankard as mug,motionBearing} from '../../architecture/innFittings.js'
import {stairs} from '../../architecture/circulation/stairs.js'

const plaster=material('render','#e6d6b4'),oak=material('wood','#845734')
const rail=material('wood','#533525'),pine=material('wood','#ac7d50')
const mahogany=material('wood','#773d2c')
const mark=(f,id,width,height)=>f.part(id,{kind:'fitting',x:0,y:height/2,width,height})
function turn(f,c,x,z,y,trace){
  turned(f,x,y,z,c.role?c:reliefColour(c,'glaze'),trace,20)
}

// Compare the four-motion engine at the George in Southwark (Victorian
// Breweriana, In the Pub). No pump clips. The pulls work over the back
// shelf, with their spouts facing the server and a trough below the jets.
function engine(f){
  const casework=retain(f,'beer-engine')
  casework.box(0,1.12,.208,1.09,.395,.28,mahogany)
  casework.box(0,1.13,.352,.975,.26,.013,'#938873')
  casework.box(0,1.33,.21,1.14,.052,.33,rail)
  casework.box(0,1.365,.215,1.115,.019,.31,brass)
  casework.box(0,.944,.46,1.13,.038,.22,pewter)
  for(const k of sides)casework.box(k*.53,1.13,.364,.047,.345,.056,oak)
  for(const x of [-.36,-.12,.12,.36]){
    if(x===.12){
      casework.cyl(x,1.374,.24,.054,.068,.009,brass)
      motionBearing(casework,x,1.396,.24)
    }else{
      casework.cyl(x,1.382,.24,.05,.068,.032,brass)
      turn(casework,x>0?'#e7d7af':'#251e1a',x,.24,1.396,
        [[0,.025],[.045,.032],[.083,.024],[.25,.045],[.297,.041],[.333,.028]])
      casework.cyl(x,1.71,.24,.036,.038,.021,brass)
      casework.ball(x,1.749,.24,.043,.038,.043,brass)
    }
    casework.cyl(x,1.206,.368,.049,.049,.038,brass,12,0,pi/2)
    casework.cyl(x,1.206,.432,.018,.018,.114,pewter,10,0,pi/2)
    casework.cyl(x,1.17,.477,.016,.019,.088,pewter)
  }
  for(let i=-9;i<=9;i++)casework.box(i*.057,.968,.46,.015,.013,.18,iron)
}

function dresser(f){
  mark(f,'beer-engine',3.12,2.37)
  const p=retain(f,'spirit-shelves')
  p.box(0,.445,.225,3.10,.89,.45,oak)
  p.box(0,.905,.257,3.14,.056,.514,rail)
  p.obstacle(0,.254,3.14,.51)
  for(let i=-2;i<=2;i++){
    p.box(i*.607,.395,.473,.567,.561,.046,rail)
    p.box(i*.607,.397,.492,.487,.481,.035,mahogany)
    p.box(i*.607,.772,.461,.553,.15,.069,pine)
    p.ball(i*.607,.772,.507,.033,.033,.031,brass)
  }
  p.box(0,1.607,.026,3.1,1.4,.052,rail)
  for(const x of [-1.51,-.68,.68,1.51])p.box(x,1.62,.139,.064,1.41,.28,oak)
  p.box(0,2.33,.161,3.18,.112,.324,oak)
  p.box(0,2.25,.174,3.15,.044,.349,brass)
  for(const k of sides){
    const centre=k*1.095
    for(const y of [1.34,1.77,2.18])p.box(centre,y,.159,.78,.041,.319,pine)
    for(const x of [centre-.163,centre+.163]){
      turn(p,'#cfb185',x,.192,1.36,[[0,.12],[.02,.14],[.278,.14],[.32,.065],[.36,.056]])
      p.cyl(x,1.739,.192,.048,.054,.04,oak)
      p.cyl(x,1.437,.358,.018,.018,.095,brass,8,0,pi/2)
      p.cyl(x,1.419,.394,.013,.013,.054,brass)
      p.cyl(x,1.554,.192,.143,.143,.017,mahogany,12)
    }
    for(let i=0;i<5;i++)bottle(p,centre+(i-2)*.132,1.7905,.187,i+(k<0?3:0),k<0?'beer':'wine',.925)
  }
  engine(f)
  backBar(p)
}

// Keep the working aisle on the north side. Removable fielded panels
// below the lip, a raised plinth and a brass foot-rail on short saddles.
function counter(f){
  mark(f,'counter',3.2,1.07)
  const p=retain(f,'counter'),w=3.2
  p.box(0,.493,-.331,w,.986,.492,mahogany)
  p.box(0,.074,-.317,w,.146,.593,rail)
  for(const h of [.164,.899])p.box(0,h,-.074,w,.089,.053,oak)
  for(let i=0;i<5;i++){
    const x=(i-2)*w/5
    p.box(x,.532,-.067,.483,.543,.055,material('wood','#774331'))
    p.box(x,.532,-.034,.426,.487,.037,material('wood','#633526'))
    p.box(x,.831,-.048,.143,.037,.077,brass)
    p.box(x,.833,-.018,.093,.018,.021,rail)
    p.cyl(x,.18,.063,.021,.021,.258,brass,8,0,pi/2)
  }
  p.cyl(0,.18,.177,.028,.028,w-.18,brass,12,pi/2)
  p.box(0,.975,-.313,w,.074,.588,rail)
  p.box(0,1.041,-.31,w,.059,.622,material('wood','#8e5436'))
  runMoulding(p,{path:[[-1.6,1,-.025],[1.6,1,-.025]],
    section:profile(0,0).ovolo(.037,.031).astragal(.016).weather(.016,.007).points,colour:reliefColour('#bc895d','glaze')})
  p.obstacle(0,-.31,w,.62)
  polishedBar(p)
  mug(p,.97,1.0705,-.219)
  mug(p,-1.16,1.0705,-.308)
}

function partition(p,l,r,z,d,h){
  p.box((l+r)/2,h/2,z,r-l,h,d,plaster)
  p.obstacle((l+r)/2,z,r-l,d)
}

// A1 and A2 show a lobby with two short turns, not a straight view
// through the rooms. Both screens stop at the real door reveals.
function screen(f,l,r,z,h,x,w){
  const left=x-w/2,right=x+w/2,head=2.09
  const p=retain(f,z< -8?'back-screen':'parlour-screen')
  partition(p,l,left,z,.135,h)
  partition(p,right,r,z,.135,h)
  p.box(x,(h+head)/2,z,w,h-head,.135,plaster)
  for(const k of sides){
    p.box(x+k*(w/2-.031),head/2,z,.062,head,.181,rail)
    for(const j of sides){
      p.box(x+k*(w/2+.009),head/2,z+j*.09,.103,head,.045,oak)
      p.box(x+k*(w/2+.059),head/2,z+j*.114,.017,head,.018,pine)
      p.box(x+k*(w/2+.013),.1,z+j*.105,.119,.2,.052,rail)
    }
  }
  p.box(x,head,z,w+.161,.117,.233,oak)
  p.box(x,head+.079,z,w+.223,.044,.274,pine)
  p.box(x,.008,z,w-.122,.016,.212,oak)
}

// The upper plans A4 and A8 put the stair tight against the coachway.
// Wind twice in the rectangular well. The waist gate marks the private
// stair, with the first treads visible from the lobby.
function houseStair(f){
  const p=retain(f,'house-stair')
  const boundaries=[]
  for(let i=0;i<4;i++){
    const x=-.75+.1925*i
    boundaries.push([[x,-6.18],[x,-6.94]])
  }
  for(const [u,v] of [[0,0],[.41,0],[1,0],[1,.59],[1,1]]){
    boundaries.push([[.02+.8*u,-6.18-.77*v],[.02+.04*u,-6.94-.01*v]])
  }
  for(const [u,v] of [[1,0],[1,.41],[1,1],[.41,1],[0,1]]){
    boundaries.push([[.02+.8*u,-7.22-.77*v],[.02+.04*u,-7.22-.01*v]])
  }
  for(let i=1;i<=4;i++){
    const x=.02-.1925*i
    boundaries.push([[x,-7.99],[x,-7.23]])
  }
  stairs(p,{sections:boundaries,rise:3.48,colour:oak,guards:[],nosing:.023,thickness:.085})
  p.obstacle(.035,-7.085,1.57,1.81)
  p.box(.035,1.615,-6.126,1.57,3.23,.108,plaster)
  p.box(.035,1.615,-8.044,1.57,3.23,.108,plaster)
  p.box(-.359,1.615,-7.085,.808,3.23,.29,rail)
  p.box(.035,4.65,-6.126,1.57,2.34,.108,plaster)
  p.box(.035,4.65,-8.044,1.57,2.34,.108,plaster)
  p.box(-.702,1.615,-7.614,.097,3.23,.774,oak)
  p.box(-.759,1.276,-7.614,.027,2.383,.674,rail)
  p.box(-.702,2.724,-6.562,.097,1.012,.769,plaster)
  for(const z of [-6.203,-6.903]){
    p.box(-.727,1.12,z,.097,2.24,.096,rail)
    p.box(-.727,1.008,z,.133,.065,.13,pine)
  }
  p.box(-.727,2.204,-6.551,.154,.108,.879,oak)
  for(const y of [.205,.924])p.box(-.728,y,-6.552,.04,.08,.696,oak)
  for(let i=0;i<5;i++)p.box(-.727,.564,-6.798+i*.123,.034,.64,.033,pine)
  p.box(-.769,.936,-6.295,.042,.067,.106,brass)
  p.beam(-.741,.987,-6.258,.018,1.558,-6.258,.045,rail)
  p.beam(.018,1.558,-6.258,.75,2.012,-6.258,.045,rail)
  for(const [x,y] of [[-.715,1.006],[.71,1.989]])
    p.cyl(x,y,-6.218,.014,.014,.09,brass,8,0,pi/2)
}

function grate(f,width,z){
  const p=face(f,0,z),w=width/2
  p.box(0,.158,0,width,.06,.227,iron)
  for(const k of sides){
    p.box(k*(w-.023),.202,.112,.034,.37,.037,iron)
    p.ball(k*(w-.023),.402,.112,.031,.032,.031,brass)
    p.box(k*(w-.043),.091,-.061,.046,.16,.061,iron)
  }
  for(const h of [.225,.294,.363])p.box(0,h,.106,width-.044,.023,.026,iron)
  for(let i=0;i<6;i++)p.ball((i-2.5)*width/7,.215,-.014,.057,.063,.069,'#423e38')
  for(const k of sides)p.ball(k*width*.144,.272,-.027,.085,.068,.064,'#312723')
}

// Payne pp.22,32. Cast iron with vert de mer marbling and a slate hearth
// against the *south* wall. The modern high panelling is omitted. Return
// the arch to the fireback so the grate sits inside the throat.
function parlourFire(f){
  mark(f,'iron-grate',1.63,1.46)
  const p=retain(f,'iron-grate'),green='#324339',edge='#485248'
  p.box(0,1.615,.14,1.7,3.23,.28,plaster)
  p.box(0,.023,.465,1.61,.046,.464,'#494842')
  p.obstacle(0,.348,1.7,.696)
  p.box(0,.47,.293,.73,.85,.03,'#191917')
  const draw=mouldings(p),ironwork=finish(iron),marble=reliefColour(green,'glaze')
  const circle=(i,r,z)=>[r*Math.cos(i*pi/20),.572+r*Math.sin(i*pi/20),z]
  for(let i=0;i<20;i++){
    const a=circle(i,.307,.487),b=circle(i+1,.307,.487)
    draw(ironwork,a,b,circle(i+1,.307,.275),circle(i,.307,.275))
    draw(ironwork,a,b,circle(i+1,.444,.487),circle(i,.444,.487))
    const u=circle(i,.444,.478),v=circle(i+1,.444,.478)
    draw(marble,u,v,[v[0],1.07,.478],[u[0],1.07,.478])
    if(i%2)p.cyl(...circle(i,.386,.49),.012,.019,.016,edge,8,0,pi/2)
  }
  for(const k of sides){
    p.box(k*.553,.558,.379,.218,1.025,.198,green)
    p.box(k*.376,.309,.384,.138,.526,.206,iron)
    p.box(k*.553,.126,.39,.24,.162,.238,edge)
    p.ball(k*.562,.981,.482,.034,.034,.013,iron)
  }
  p.box(0,1.132,.379,1.324,.127,.198,green)
  p.box(0,1.196,.392,1.369,.041,.225,edge)
  p.box(0,1.243,.413,1.426,.057,.276,iron)
  // Pale broken seams in the painted finish, interrupted by the pads.
  const vein=reliefColour('#9a9d7d','glaze')
  for(const k of sides)for(const y of [.376,.75]){
    const x=k*.55,z=.479
    draw(vein,[x-.098,y-.053,z],[x+.018,y,z],[x+.033,y+.021,z])
    draw(vein,[x+.018,y,z],[x+.013,y+.016,z],[x+.105,y+.121,z])
    draw(vein,[x+.023,y+.012,z],[x+.105,y+.051,z],[x+.028,y+.006,z])
  }
  grate(p,.566,.421)
  mantel(p,false)
}

// Large east-end stone fireplace against the old kitchen (A1–2,
// statement pp.16,22). NHLE 1338861 records an early C18 surround in
// the wing. Its exact relationship to the present opening is uncertain.
function rearFire(f){
  mark(f,'east-hearth',2.38,2.76)
  const p=retain(f,'east-hearth'),stone='#b79d79',trim='#c7b08e'
  p.box(0,.025,.465,2.39,.05,.93,'#927e62')
  p.obstacle(0,.465,2.39,.93)
  p.box(0,.587,.034,1.5,1.08,.068,'#392e23')
  for(const k of sides){
    p.box(k*.905,.592,.289,.394,1.104,.578,stone)
    p.box(k*.882,.147,.316,.456,.20,.632,trim)
    p.box(k*.882,1.058,.321,.456,.145,.642,trim)
    p.box(k*.718,.648,.576,.078,.756,.078,trim,pi/4)
    p.box(k*.679,.61,.263,.091,1.14,.518,'#66513f',k*.172)
  }
  p.box(0,1.292,.309,2.213,.33,.618,stone)
  p.box(0,2.107,.26,2.18,1.306,.52,plaster)
  p.box(0,1.531,.347,2.352,.106,.694,trim)
  runMoulding(p,{path:[[-1.107,1.349,.28],[-1.107,1.349,.62],[1.107,1.349,.62],[1.107,1.349,.28]],
    section:profile(-.014,0).ovolo(.042,.058).fillet(.021).cavetto(.033,.053).points,colour:trim})
  grate(p,.776,.321)
  mantel(p,true)
  for(const k of sides){
    turn(p,brass,k*.903,.493,1.58,
      [[0,.089],[.036,.083],[.048,.046],[.066,.052],[.105,.035],[.133,.052],[.16,.055],[.194,.039],[.213,.06],[.222,.059]])
    p.cyl(k*.903,1.807,.493,.046,.061,.038,brass,12)
    p.cyl(k*.903,1.913,.493,.029,.029,.188,'#e8d399',12)
    p.cyl(k*.903,2.014,.493,.005,.005,.019,iron,6)
  }
  // The tongs and shovel rest on the hearth, clear of the passage.
  p.box(-.976,.074,.734,.244,.044,.13,iron)
  for(const x of [-1.05,-.918]){
    p.beam(x,.083,.712,x+.07,.798,.638,.019,iron)
    p.ball(x+.07,.818,.634,.024,.039,.024,brass)
  }
  p.box(-.926,.17,.694,.098,.19,.028,iron,0,-.104,-.092)
}

// Fixed seating, scrubbed table tops on painted trestles and movable
// chairs. Fit the settle between reveals, including its stopped ends.
function settle(f,length){
  f.obstacle(0,.271,length,.542)
  settleBack(f,length)
  f.box(0,.42,.278,length,.067,.526,pine)
  f.box(0,.235,.396,length,.34,.078,oak)
  f.box(0,.76,.074,length,.65,.056,oak,0,0,-.079)
  f.box(0,1.109,.05,length,.08,.103,rail)
  f.box(0,.066,.412,length,.12,.102,rail)
  const n=Math.ceil(length/.65)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(length-.078)
    f.box(x,.782,.114,.055,.625,.052,pine,0,0,-.079)
    if(i&&i<n)continue
    f.box(x,.337,.273,.071,.67,.464,oak)
    f.box(x,.684,.293,.097,.062,.49,rail)
  }
}

function table(f,length){
  const w=.677
  f.obstacle(0,0,w,length)
  for(const k of sides){
    const z=k*(length/2-.153)
    f.box(0,.058,z,.594,.084,.091,rail)
    f.box(0,.683,z,.577,.094,.107,rail)
    for(const j of sides){
      f.box(j*.226,.038,z,.113,.074,.103,rail)
      f.box(j*.157,.368,z,.074,.61,.088,oak)
    }
    f.box(k*.192,.669,0,.047,.089,length-.187,oak)
  }
  f.box(0,.217,0,.055,.082,length-.179,rail)
  // Through stretcher tenoned into the ends.
  for(const k of sides)f.box(0,.218,k*(length/2-.153),.341,.094,.072,oak)
  for(let i=-1;i<=1;i++)f.box(i*w/3,.751,0,w/3-.002,.049,length,i?pine:material('wood','#a47852'))
}

// A small circular top lets the sitter turn between the window and
// fireplace. The legs of the tripod sit back from the slate hearth.
function windowTable(f){
  f.obstacle(0,0,.825,.825)
  f.cyl(0,.75,0,.405,.415,.051,pine,24)
  f.cyl(0,.711,0,.367,.367,.038,oak,24)
  f.cyl(0,.673,0,.158,.122,.051,iron,12)
  turn(f,iron,0,0,.094,[[0,.076],[.04,.095],[.09,.079],[.139,.044],[.383,.034],
    [.409,.061],[.431,.06],[.457,.044],[.488,.064],[.557,.097]])
  for(let i=0;i<3;i++){
    const leg=face(f,0,0,i*2*pi/3)
    leg.beam(0,.173,.038,0,.067,.302,.061,iron)
    leg.cyl(0,.036,.3,.044,.051,.072,iron,8)
  }
}

function chair(f){
  f.obstacle(0,0,.43,.44)
  f.box(0,.452,0,.426,.047,.426,pine)
  for(const k of sides){
    f.box(k*.17,.463,-.181,.04,.926,.041,rail)
    f.box(k*.17,.219,.173,.041,.438,.041,rail)
    f.box(k*.17,.216,0,.027,.029,.366,oak)
  }
  f.box(0,.19,0,.341,.029,.033,oak)
  f.box(0,.888,-.181,.405,.086,.049,oak)
  for(let i=-1;i<=1;i++)f.box(i*.079,.65,-.181,.034,.421,.021,oak)
}

function gas(f,x,z,h){
  const p=retain(face(f,x,z),'gasoliers'),y=Math.min(h-.36,2.425)
  p.cyl(0,h-.042,0,.076,.138,.085,brass,12)
  p.cyl(0,(y+h)/2,0,.013,.013,h-y,brass)
  p.cyl(0,y+.164,0,.038,.11,.087,rail,12)
  p.cyl(0,y+.13,0,.125,.128,.032,brass,12)
  p.ball(0,y,0,.161,.175,.161,{gas:'#ffdfa4',burner:3})
  p.cyl(0,y-.168,0,.075,.041,.042,brass)
  shade(p,y,h)
}

// The kink in A1–2 leaves a narrow service enclosure and the windowed
// way round it. Only the ground plan shows these treads. Keep the stair
// head boxed in, without assuming a destination above or below the bar.
function backRoom(s){
  const p=retain(s,'rear-smoke')
  p.box(-1.506,1.38,-12.87,.109,2.76,3.714,oak)
  p.obstacle(-1.506,-12.87,.109,3.714)
  partition(p,-2.35,-1.554,-13.159,1.284,2.76)
  for(let i=0;i<=5;i++)p.box(-1.451,1.38,-11.05-i*.728,.04,2.76,.054,rail)
  p.box(-1.433,.986,-12.87,.071,.074,3.714,rail)
  p.box(-1.433,.096,-12.87,.071,.186,3.714,rail)
  for(const z of [-11.04,-14.73,-17.34]){
    p.box(-1.99,2.621,z,3.9,.278,.18,rail)
    for(const x of [-3.83,-.152])p.box(x,2.397,z,.214,.182,.164,oak)
  }
  p.box(-.071,.074,-14.15,.062,.148,8,rail)
  p.box(-3.909,.074,-14.15,.062,.148,8,rail)
  p.box(-.069,.87,-14.15,.056,.068,8,oak)
  // Line just the recess opposite the table. The shelf runs back
  // to the stair cheek and stops short of the way past the hearth.
  p.box(-1.956,1.38,-13.849,.797,2.76,.096,oak)
  p.box(-1.956,1.296,-13.994,.797,.059,.293,pine)
  p.box(-1.956,2.011,-13.994,.797,.059,.293,pine)
  for(const x of [-2.191,-1.739]){
    p.beam(x,1.067,-13.863,x,1.285,-14.089,.053,oak)
    p.box(x,1.681,-13.864,.057,.707,.075,rail)
    mug(p,x,1.328,-14.019)
  }
  settle(face(p,-3.94,-11.37,pi/2),2.094)
  table(face(p,-3.049,-11.31),1.22)
  chair(face(p,-2.391,-11.3,-pi/2))
  settle(face(p,-3.94,-16.167,pi/2),2.85)
  table(face(p,-3.053,-16.263),1.344)
  chair(face(p,-2.403,-16.3,-pi/2))
  mug(p,-3.18,.777,-15.79)
}

function frontRoom(s){
  const p=retain(s,'front-smoke')
  // Low painted dado. The cap dies back below the broad low sashes.
  for(const [x,z,a,len,h] of [[-4.3,-2.505,pi/2,4.21,1.042],[-1.74,-.4,pi,5.12,.752],
    [.82,-1.01,-pi/2,1.22,.958],[.82,-3.971,-pi/2,1.27,.958],[-2.885,-4.61,0,2.83,.98]]){
    const f=face(p,x,z,a)
    f.box(0,h/2,.014,len,h,.028,'#6a684d')
    f.box(0,h-.02,.026,len,.062,.052,oak)
    f.box(0,.065,.029,len,.13,.058,rail)
  }
  settle(face(p,-4.246,-2.526,pi/2),3.966)
  for(const z of [-1.467,-3.541]){
    table(face(p,-3.337,z),1.208)
    chair(face(p,-2.65,z,-pi/2))
  }
  windowTable(face(p,-.334,-1.019))
  chair(face(p,-1.103,-1.049,pi/2))
  chair(face(p,.36,-1.067,-pi/2))
  // Rail for coats and hats above the fixed seat.
  p.box(-4.263,1.873,-2.526,.074,.117,3.825,oak)
  for(const z of [-4.078,-3.302,-2.526,-1.75,-.974]){
    p.beam(-4.234,1.86,z,-4.137,1.911,z,.021,brass)
    p.ball(-4.134,1.913,z,.017,.02,.017,brass)
  }
  mug(p,-3.328,.777,-3.819)
  mug(p,-.508,.777,-1.102)
}

export function lambInterior(s,b){
  const wall=(id,x,z,yaw,width,top)=>b.elevation(id,face(s,x,z,yaw),{width,top,base:0,wall:plaster})
  dresser(wall('back-fitting',-4.30,-8.445,pi/2,3.2,3.23))
  counter(wall('servery',-1.98,-8.445,pi/2,3.2,3.23))
  parlourFire(wall('south-fire',.82,-2.47,-pi/2,1.7,3.23))
  rearFire(wall('kitchen-stack',-1.56,-18.15,0,2.42,2.76))
  screen(s,-4.30,.82,-4.68,3.23,-.74,1.36)
  screen(s,-4.30,.82,-10.0825,3.23,-.79,1.244)
  // The return on this breast leaves the dog-leg into the servery.
  partition(s,-4.30,-1.943,-5.155,.816,3.23)
  partition(s,-4.30,-3.58,-6.204,1.28,3.23)
  houseStair(s)
  stairJoinery(s)
  wallFinishes(s)
  dressTables(s)
  frontRoom(s)
  backRoom(s)
  gas(s,-2.131,-2.58,3.23)
  gas(s,-1.503,-5.64,3.23)
  gas(s,-2.273,-8.73,3.23)
  gas(s,-2.722,-11.97,2.76)
  gas(s,-1.729,-15.879,2.76)
}
