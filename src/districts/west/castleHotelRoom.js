// No room plan located. Keep the street in view from the counter,
// and let the tables look out through both splays past the short blinds.
// The grate takes the line of the east stack. Cases, hat pegs and the
// narrow shelf beside the door are staged for arrivals from the stations.
import {face,pi,sides} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture} from '../../architecture/sittingRoom.js'
import {umbrellas} from '../../architecture/drapery.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {carpet,luggage} from '../north/randolphRooms.js'
import {shade} from '../north/lambRooms.js'
import {brass,old,elm,ebony,nut,edge,turned,pipe,frame} from '../north/lambCabinet.js'
import {hearth} from '../central/wheatsheafBar.js'
import {rise,width,depth,bay,throat} from '../../survey/castleHotel.js'
import {castleBar} from './castleHotelBar.js'
import {castleSeats} from './castleHotelSeats.js'

const plaster=material('render','#eed6aa'),lime=material('render','#f6ecd6')
const green=material('paint','#2a534a'),oak=material('wood','#703e29')
const ceiling=3.24,half=width/2-.28,rear=depth-.27
function floor(f){
  f.box(0,-.251,-depth/2,width-.34,.46,depth-.32,ebony)
  const wood=['#af8054','#9b6842','#996439','#a77349'].map(c=>material('floorboard',c))
  const pitch=(rear-.255)/61
  for(let j=0;j<61;j++){
    let a=-half
    for(let i=0;a<half-.001;i++){
      const b=Math.min(half,a+(i?3.72:1.795+.617*(j%4)))
      f.box((a+b)/2,-.012,-.255-(j+.5)*pitch,b-a-.003,.024,pitch-.003,wood[(i+3*j)%4])
      a=b
    }
  }
  // Keep the wet strip level with the tops of the boards. The inlaid
  // border returns against the stone, with a square on each mitre.
  const tiles=['#6f392a','#b35c39','#444039','#e4cb9b'].map(c=>material('tile',c))
  f.box(0,.001,-1.901,1.818,.003,3.3,ebony)
  for(let i=-5;i<=5;i++)for(let j=0;j<20;j++){
    const x=i*.165,z=-.251-(j+.5)*.165,n=Math.min(5-Math.abs(i),j,19-j)
    f.box(x,.003,z,.162,.004,.162,tiles[n===0?0:n===1?2:(i+j)%2?1:3])
    if(n===1)f.box(x,.005,z,.069,.002,.069,tiles[3],0,pi/4)
  }
  carpet(f,-2.905,-5.057,1.997,1.723,2)
  for(const k of sides){
    const p=face(f,k*bay,0)
    // The dado closes the deep sill inside the cant.
    p.box(0,.355,-.093,2*throat,.71,.212,ebony)
    p.obstacle(0,-.111,2*throat,.226)
    p.box(0,.687,-.117,2*throat+.036,.056,.341,nut)
    p.cyl(0,.68,-.293,.024,.024,2*throat+.051,elm,12,pi/2)
    for(let j=-2;j<=2;j++)
      panel(face(p,.634*j,-.201,pi),{height:.659,width:.631,colour:oak})
  }
}

function dado(f,a,b){
  const n=Math.ceil((b-a)/.632),w=(b-a)/n,x=(a+b)/2
  for(let i=0;i<n;i++)panel(face(f,a+w*(i+.5),.031),{height:.927,width:w-.003,colour:oak})
  f.box(x,.056,.058,b-a,.112,.092,ebony)
  f.box(x,.936,.061,b-a,.079,.123,nut)
  edge(f,x,.88,.104,b-a,elm)
  f.box(x,.992,.057,b-a,.043,.114,green)
}

function walls(f){
  for(const k of sides){
    const p=face(f,k*half,0,-k*pi/2)
    const wall=face(p,-k*depth/2,0)
    wall.box(0,2.652,.016,depth-.56,.058,.051,oak)
    edge(wall,0,2.656,.038,depth-.56)
    const cornice=depth-.56
    for(const [y,d,h,c] of [[3.019,.042,.069,green],[3.082,.075,.068,lime],
      [3.142,.109,.051,plaster],[3.21,.158,.089,lime]])wall.box(0,y,d/2,cornice,h,d,c)
    if(k<0){
      dado(p,.26,4.405)
      dado(p,5.975,rear)
      hearth(face(p,5.19,0),0,0,ceiling)
      for(const i of sides)p.box(5.19+i*.738,1.594,.076,.094,3.186,.161,nut)
      picture(p,2.272,1.821,0,2,1.259,2.652)
      picture(p,7.688,1.827,0,3,1.044,2.652)
    }else{
      dado(p,-rear,-.26)
      picture(p,-7.241,1.803,0,0,1.267,2.652)
      picture(p,-1.733,1.817,0,4,1.144,2.652)
      travellers(face(p,-4.291,0))
    }
  }
  const lobby=face(f,0,-.28,pi)
  for(const k of sides){
    const reveal=face(lobby,k*bay,0)
    for(const j of sides){
      const x=throat*j
      reveal.box(x,1.532,-.113,.096,3.064,.246,nut)
      reveal.box(x,1.545,.023,.111,3.09,.026,oak)
      reveal.box(x,1.563,.038,.012,2.936,.009,elm)
    }
    reveal.box(0,3.055,-.111,2*throat+.164,.102,.283,nut)
    edge(reveal,0,3.049,.039,2*throat+.183)
    dado(lobby,k<0?-1.178:.685,k<0?-.685:1.178)
  }
  const back=face(f,0,-rear)
  for(const p of [lobby,back]){
    p.box(0,3.187,.051,2*half,.104,.127,lime)
    edge(p,0,3.121,.057,2*half,green)
  }
  // Closed doors at the yardside and towards the lodging wing.
  for(const [x,w] of [[-3.91,1.02],[3.54,1.067]]){
    const p=face(back,x,0)
    p.box(0,1.11,.018,w,2.22,.049,oak)
    for(const k of sides){
      p.box(k*(w/2+.034),1.137,.058,.099,2.274,.079,nut)
      for(const j of sides)panel(placed(p,k*w*.228,.039,0,j>0?1.001:.084),
        {width:w*.446,height:j>0?1.164:.892,colour:oak})
    }
    p.box(0,2.227,.06,w+.189,.119,.097,nut)
    edge(p,0,2.272,.096,w+.264,elm)
    p.box(-.399,.996,.065,.046,.142,.021,old)
    p.ball(-.399,1.019,.123,.041,.04,.055,brass)
  }
}

function travellers(p){
  p.box(0,1.782,.031,2.144,.174,.064,oak)
  for(const y of [1.696,1.851])edge(p,0,y,.06,2.16)
  for(let i=-2;i<=2;i++){
    const q=face(p,i*.438,0)
    q.box(0,1.789,.071,.067,.118,.02,old)
    for(const k of sides)q.ball(k*.019,1.827,.083,.006,.006,.005,brass)
    pipe(q,[[0,1.727,.078],[0,1.71,.142],[0,1.738,.166],[0,1.765,.159]],.009,brass,[1,0,0])
    pipe(q,[[0,1.761,.081],[0,1.807,.127],[0,1.93,.146],[0,1.959,.204]],.012,old,[1,0,0])
    q.ball(0,1.959,.204,.023,.024,.022,nut)
  }
  umbrellas(p,.82,0,1)
  p.obstacle(.82,.35,.498,.362)
  for(const i of sides)for(const j of sides)
    p.box(-.305+i*.573,.193,.391+j*.203,.073,.386,.056,nut)
  for(let j=0;j<6;j++)p.box(-.305,.399,.146+.099*j,1.354,.046,.084,oak)
  p.obstacle(-.305,.39,1.354,.58)
  luggage(placed(p,-.578,.349,.068,.427),.736,.384,.421,'#703821')
  luggage(placed(p,.132,.391,-.101,.427),.489,.507,.339,'#906543')
}

function screen(f){
  // Glazed bays either side of the lobby get their own span. Leave
  // the centre and both end passages open below the drop beam.
  const p=face(f,0,-3.598)
  p.box(0,3.131,0,half*2,.213,.247,oak)
  p.box(0,3.009,0,half*2,.062,.281,ebony)
  for(const k of sides){
    const q=face(p,1.401*k,0)
    q.obstacle(0,0,.262,.262)
    q.box(0,.353,0,.239,.706,.239,nut)
    q.box(0,.088,0,.288,.176,.288,ebony)
    q.box(0,.72,0,.273,.084,.273,oak)
    turned(q,0,.762,0,nut,[[0,.109],[.064,.123],[.082,.128],[.119,.104],[.171,.098],
      [.206,.108],[.238,.089],[1.775,.073],[1.799,.095],[1.834,.094],[1.897,.106],[1.955,.142]])
    for(const y of [.989,2.566])q.cyl(0,y,0,.102,.102,.018,brass,18)
    q.box(0,2.856,0,.224,.293,.224,oak)
    for(const j of sides){
      q.beam(j*.074,2.597,0,j*.452,2.989,0,.072,nut)
      q.box(0,.413,j*.119,.155,.383,.014,ebony)
      frame(face(q,0,.122*j,j===1?0:pi),0,.413,0,.158,.388,elm,.013)
    }
  }
}

export function castleRoom(f,{model,front,rear:back,left,right}){
  const h=rise+ceiling
  for(const p of [left,right,front,back]){
    const thick=p===back?.27:.28
    lineWall(p,{base:-.32,top:h,depth:thick-p.cut.leaf,material:p===front?lime:plaster})
    wallPiers(p,thick,p===left||p===right?depth-.32:width)
  }
  const room=placed(f,0,0,0,rise)
  room.box(0,ceiling+.046,-depth/2,width-.295,.092,depth-.304,lime)
  floor(room)
  walls(room)
  screen(room)
  castleSeats(room)
  castleBar(room)
  model.part('servery',{x:-.33,y:rise+.5085,z:-6.695,width:5.7,height:1.017,depth:.674})
  for(const [x,z,y] of [[-bay,-1.467,2.312],[bay,-1.467,2.312],[0,-1.716,2.718],
    [-2.19,-5.686,2.433],[1.281,-5.686,2.433],[4.04,-7.255,2.319]]){
    const p=face(room,x,z)
    p.cyl(0,(ceiling+y)/2,0,.014,.014,ceiling-y,brass,12)
    p.ball(0,y,0,.154,.163,.154,{gas:'#ffebc4',burner:3})
    shade(p,y,ceiling)
  }
}
