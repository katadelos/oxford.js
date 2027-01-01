// Pantin fig.29, p.197: a single room, stair and stack together at
// the back. The surviving stone fire was upstairs. For the refitted
// public bar use a tiled register grate as at the Victoria (NHLE
// 1244858, 1905). Stair hand, exposed framing, lamps and stock inferred.
import {placed} from '../../core/placement.js'
import {pi,sides,face} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'
import {picture} from '../../architecture/sittingRoom.js'
import {hearth} from '../central/wheatsheafBar.js'
import {old,brass,black,elm,nut,pipe,frame,edge,finish} from '../north/lambCabinet.js'
import {depth as houseDepth} from '../../survey/coachHorses.js'
import {shade} from '../north/lambRooms.js'

const deal=material('wood','#895837'),oak=material('wood','#4e3220')
const plaster=material('render','#e9d3ad'),green=material('paint','#344a3b')
const depth=houseDepth-.44

function floor(f,w){
  // The central run of boards is replaced by a narrow path of fired
  // quarries. Return to bare boards under the fittings and at the hatch.
  f.box(0,-.173,-3.59,w,.292,depth,material('render','#5a4234'))
  const n=27,pitch=w/n
  for(let i=0;i<n;i++){
    const x=(i-13)*pitch,centre=Math.abs(i-13)<4
    const start=centre?4.374:.22
    const boards=[start,centre?5.97:2.64+.49*(i%4),6.96]
    for(let j=0;j<2;j++){
      const a=boards[j],b=boards[j+1]
      f.box(x,-.014,-(a+b)/2,pitch-.002,.028,b-a-.003,
        material('floorboard',['#885b3e','#976746','#8c6044','#946648'][(i+3*j)%4]))
      for(const k of sides)for(const d of [a+.032,b-.032])
        f.cyl(x+k*.059,0,-d,.003,.003,.001,black,8)
    }
  }
  const quarry=['#9c5138','#af5d3e','#a35234','#aa6243'].map(c=>material('tile',c))
  const cream=material('tile','#d7af74'),slate=material('tile','#41362f')
  const side=pitch*7/8,l=4.154/27
  for(let i=0;i<8;i++)for(let j=0;j<27;j++){
    const x=(i-3.5)*side,z=-.22-(j+.5)*l,rim=i===0||i===7||j===0||j===26
    f.box(x,-.014,z,side-.003,.028,l-.003,rim?slate:quarry[(i+3*j)%4])
    if(rim){
      f.box(x,.0004,z,.064,.001,.064,cream,pi/4)
      f.box(x,.001,z,.038,.001,.038,slate,pi/4)
    }
  }
}

function framing(f,w,h){
  f.box(0,h+.019,-3.59,w,.04,depth,plaster)
  const cut=[[-.089,0],[.089,0],[.108,.019],[.108,.192],[-.108,.192],[-.108,.019]]
  for(const z of [-2.161,-4.431,-6.701]){
    course(f,finish(oak),[[-w/2,h-.192,z],[w/2,h-.192,z]],cut,{range:185})
    for(const k of sides){
      const u=k*(w/2-.042)
      f.box(u,h-.252,z,.084,.145,.188,oak)
      f.beam(u,h-.306,z,u-.236*k,h-.18,z,.073,oak)
      for(const a of sides)f.cyl(u-.067*k,h-.244,z+a*.049,.009,.009,.014,elm,10,0,pi/2)
    }
  }
  for(let i=-4;i<=4;i++)for(const [a,b] of [[.22,2.054],[2.268,4.324],[4.538,6.594]]){
    f.box(i*.508,h-.049,-(a+b)/2,.084,.098,b-a,deal)
    f.box(i*.508,h-.1,-(a+b)/2,.071,.008,b-a,oak)
  }
}

// The newel is just visible past the architrave. Each winder gains
// a full riser and meets the square wall. The private flights upstairs
// are outside the walkable deck.
function stair(f,h){
  const p=face(f,1.81,-5.45)
  p.obstacle(0,-.755,1.1,1.51)
  p.box(-.51,h/2,-.755,.08,h,1.51,plaster)
  p.box(0,(h+1.962)/2,-.053,1.098,h-1.962,.106,plaster)
  for(const k of sides){
    p.box(k*.469,.984,-.061,.156,1.968,.122,oak)
    p.box(k*.445,.976,.011,.103,1.952,.04,nut)
    p.cyl(k*.395,.969,.035,.009,.009,1.938,elm,10)
    for(const v of [.186,1.706]){
      p.box(k*.45,v,.04,.106,.036,.009,black)
      for(const a of sides)p.ball(k*.45+.035*a,v,.047,.005,.005,.003,brass)
    }
  }
  p.box(0,2.001,.015,1.053,.094,.08,nut)
  edge(p,0,2.038,.053,1.062,oak)
  p.box(0,.093,-.261,.941,.186,.334,oak)
  p.box(0,.182,-.248,.941,.036,.341,deal)
  p.box(0,.283,-.518,.941,.166,.193,oak)
  p.box(0,.368,-.505,.941,.034,.221,deal)
  p.cyl(0,h/2,-1.061,.072,.072,h,nut,14)
  const end=a=>{
    const s=Math.sin(a),c=Math.cos(a)
    const r=.456/Math.max(Math.abs(c),Math.abs(s))
    return [r*s,r*c]
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6-pi/4,b=a+pi/6,y=.385+(i+1)*.19
    const plan=[[.056*Math.sin(a),.056*Math.cos(a)],end(a),end(b),
      [.056*Math.sin(b),.056*Math.cos(b)]]
    loft(p,finish(i%2?elm:deal),[y-.045,y].map(v=>plan.map(([x,z])=>[x,v,z-1.061])),
      {range:95,smooth:false,caps:true})
    const [x,z]=end(a)
    p.box(x/2,y-.117,z/2-1.061,.023,.158,Math.hypot(x,z),oak,a)
  }
  frame(p,0,2.341,.003,.724,.286,oak,.025)
  // Hang the cloth on the rear hook, beyond the turn into the bar.
  const g=face(p,-.55,-.741,-pi/2)
  g.box(-.092,1.672,.016,1.08,.13,.04,nut)
  for(const x of [-.461,-.215,.031,.277]){
    g.box(x,1.672,.042,.047,.091,.013,old)
    for(const k of sides)g.ball(x,1.672+k*.033,.052,.006,.006,.004,brass)
    pipe(g,[[x,1.666,.051],[x,1.632,.098],[x,1.636,.124],[x,1.667,.138]],.008,old,[1,0,0])
    g.ball(x,1.672,.138,.014,.014,.014,brass)
  }
  const fold=t=>samples(32,u=>[-.461+(u-.5)*(.042+.194*t),1.677-.613*t,
    .111-.047*t+.018*Math.sin(u*7*pi+t)])
  loft(g,finish('#dbc8a1'),[0,.08,.31,.78,.91,1].map(fold),{closed:false,range:90})
  for(const v of [.84,.873])loft(g,finish('#99372c'),[v,v+.014].map(t=>
    fold(t).map(([x,y,z])=>[x,y,z+.002])),{closed:false,range:90})
}

function wainscot(f,l,r,h){
  const n=Math.round((r-l)/.312),s=(r-l)/n,x=(l+r)/2
  f.box(x,h/2,.014,r-l,h,.031,oak)
  for(let i=0;i<n;i++){
    const u=l+s*(i+.5)
    f.box(u,h/2,.03,s-.006,h-.032,.019,nut)
    frame(f,u,h/2,.043,s-.06,h-.231,deal,.009)
  }
  f.box(x,.066,.039,r-l,.132,.047,oak)
  f.box(x,h-.045,.047,r-l,.071,.051,nut)
  edge(f,x,h-.037,.065,r-l,deal)
}

// A pressure dial with a brass setting hand and thermometer above.
function barometer(p){
  const porcelain=material('paint','#f4e0b8')
  p.box(0,.216,.039,.175,.756,.078,nut)
  p.box(0,.399,.082,.099,.297,.018,porcelain)
  frame(p,0,.399,.092,.097,.294,brass,.008)
  p.cyl(0,.397,.096,.006,.006,.262,brass,10)
  for(let i=0;i<25;i++)p.box(.021,.278+i*.01,.093,i%5?.011:.023,.002,.003,black)
  p.ball(0,.279,.097,.013,.016,.006,black)
  for(const k of sides)p.beam(0,.656,.048,k*.117,.585,.048,.038,oak)
  p.cyl(0,0,.061,.226,.226,.12,nut,40,0,pi/2)
  p.cyl(0,0,.124,.206,.214,.025,oak,40,0,pi/2)
  p.cyl(0,0,.138,.192,.193,.012,brass,40,0,pi/2)
  p.cyl(0,0,.146,.179,.179,.006,porcelain,48,0,pi/2)
  for(let i=-25;i<=25;i++){
    const a=pi*i/32,r=i%5?.165:.152
    p.box(Math.sin(a)*r,Math.cos(a)*r,.15,i%5?.003:.009,i%5?.011:.034,.003,black,0,-a)
  }
  for(const [a,z,c] of [[.357,.157,black],[.797,.166,brass]]){
    const u=Math.sin(a),v=Math.cos(a)
    p.beam(-u*.054,-v*.054,z,u*.155,v*.155,z,.006,c)
    p.ball(-u*.048,-v*.048,z,.012,.012,.004,c)
  }
  p.cyl(0,0,.176,.012,.012,.024,old,10,0,pi/2)
}

function accounts(p){
  p.box(0,.923,.164,.852,.048,.326,nut)
  p.obstacle(0,.164,.852,.326)
  edge(p,0,.901,.319,.854,oak)
  for(const k of sides)p.beam(.319*k,.886,.256,k*.319,.687,.051,.047,deal)
  // One ruled ledger, split on its sewing. Boards overhang the
  // page edges, and the pencil rests in a groove along the front.
  for(const k of sides){
    p.box(k*.111,.953,.167,.219,.012,.281,green)
    p.box(k*.109,.977,.167,.211,.034,.272,'#d3bf90',0,k*.037)
    for(let j=-6;j<=6;j++)p.box(k*.109,.995,.167+j*.018,.186,.001,.001,'#739190',0,k*.037)
    p.box(k*.166,.998,.167,.002,.001,.244,'#994d39')
  }
  p.cyl(0,.953,.317,.004,.004,.148,'#97652b',6,pi/2)
  p.cyl(.08,.953,.317,.005,.001,.014,elm,6,-pi/2)
}

function lamp(f,x,z,y,h){
  const p=face(f,x,z)
  p.cyl(0,(y+h)/2,0,.013,.013,h-y,old,14)
  p.ball(0,y,0,.162,.176,.162,{gas:'#ffdfaa',burner:3})
  shade(p,y,h)
}

export function coachRoom(f,w,h){
  floor(f,w)
  framing(f,w,h)
  stair(f,h)
  const east=face(f,w/2,-3.59,-pi/2),south=face(f,0,-.22,pi)
  wainscot(east,-1.86,.301,.602)
  wainscot(east,1.588,3.37,.602)
  for(const k of sides)wainscot(south,k<0?-w/2:.634,k<0?-.634:w/2,.602)
  const north=face(f,0,-6.96)
  wainscot(north,-w/2,-1.332,1.132)
  wainscot(north,.064,1.264,1.132)
  hearth(north,-.634,0,h)
  north.ball(-.634,.236,.303,.101,.037,.023,{gas:'#ec622e',burner:3})
  picture(north,-1.844,1.682,0,3,.739,2.191)
  north.box(-1.844,2.199,.021,.973,.051,.048,nut)
  barometer(placed(north,.644,0,0,1.61))
  accounts(face(north,.644,0))
  for(const k of sides)lamp(f,k*1.271,-1.165,2.159,h)
  lamp(f,-.704,-4.956,2.187,h)
}
