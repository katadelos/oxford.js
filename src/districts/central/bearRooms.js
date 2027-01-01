// CAMRA OXF/C-5 describes the entrance snug, old partition and corner
// bar, then a room further along Blue Boar Street. Infer the position
// of the screen from the space left between counter and front door.
// Leave the back room plastered above the rail. The full panelling
// there is interwar and the tie collection belongs to a later house.
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {china} from '../../architecture/shopVessels.js'
import {panel} from '../../architecture/craft/oak.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {picture,halfCurtain} from '../../architecture/sittingRoom.js'
import {umbrellas} from '../../architecture/drapery.js'
import {shade} from '../north/lambRooms.js'
import {fireGoods} from '../north/eagleRoomDetails.js'
import {brass,old,black,elm,nut,steel,edge,pipe,silver} from '../north/lambCabinet.js'
import {depth,entry} from '../../survey/bear.js'

const oak=material('wood','#67442d'),beam=material('wood','#533829')
const deal=material('wood','#825938'),lime=material('render','#f3e4c8')
const green=material('paint','#305649'),honey=material('paint','#b97733')
const paper=material('render','#d8c59b'),copper=material('brass','#a75c34')
const iron=material('iron','#232728'),opal=material('paint','#eadfb4')
const height=2.34

function floors(f,half){
  const boards=['#937251','#a1774e','#956845','#9c714b','#916d50'].map(c=>material('floorboard',c))
  const n=51,d=(depth-.6)/n
  f.box(0,-.272,-depth/2,half*2+.28,.498,depth-.32,beam)
  for(let j=0;j<n;j++){
    const z=-.3-d*(j+.5)
    for(let a=-half,i=0;a<half-.001;i++){
      const b=Math.min(half,a+(i===0?1.27+.735*(j%4):3.66))
      f.box((a+b)/2,-.012,z,b-a-.003,.024,d-.003,boards[(j*3+i)%5])
      a=b
    }
  }
  // A small pavement of quarry tiles catches wet boots. Follow the
  // centre of the doorway, returning the border at the screen post.
  const colours=['#6a382d','#a65438','#984931','#414139','#cead79'].map(c=>material('tile',c))
  const p=face(f,entry,-.3)
  p.box(0,.001,-.844,1.68,.004,1.688,iron)
  for(let i=-5;i<=5;i++)for(let j=0;j<11;j++){
    const u=Math.max(Math.abs(i),Math.abs(j-5))
    const c=u===5?0:u===4?(i+j)%2?4:3:(i+j)%2?1:2
    p.box(i*.152,.004,-(j+.5)*.152,.149,.006,.149,colours[c])
  }
}

// A pair of pegs through each principal. The stopped chamfers end
// before the bearing, leaving a full square seat for the joist.
function ceiling(f,half){
  const principals=[-2.951,2.254]
  f.box(0,height+.034,-depth/2,half*2+.05,.068,depth-.55,lime)
  for(let j=0;j<16;j++){
    const z=-.496-j*.572
    f.box(0,height-.029,z,2*half,.063,.093,oak)
  }
  for(const x of principals){
    const p=face(f,x,-depth/2)
    p.box(0,2.253,0,.194,.174,9.05,beam)
    p.box(0,2.164,0,.144,.041,9,beam)
    for(const k of sides){
      p.box(k*.075,2.168,0,.037,.036,9,beam,0,pi/4)
      p.box(0,2.227,k*4.26,.201,.21,.516,beam)
      p.box(0,2.049,k*4.421,.187,.168,.201,oak)
      p.beam(0,1.983,k*4.497,0,2.144,k*4.131,.136,oak)
      for(const i of sides)p.cyl(.104*i,2.22,k*4.359,.017,.017,.027,deal,9,pi/2)
    }
  }
  for(const z of [-2.79,-4.93,-7.82]){
    f.box(0,2.262,z,half*2,.163,.157,beam)
    for(const x of principals)f.box(x,2.222,z,.236,.204,.211,beam)
  }
}

function dado(f,a,b,h=.747){
  const w=b-a,n=Math.ceil(w/.516),x=(a+b)/2
  for(let j=0;j<n;j++){
    const u=a+(j+.5)*w/n
    panel(face(f,u,.009),{width:w/n,height:h-.021,colour:oak})
  }
  f.box(x,.064,.039,w,.128,.084,beam)
  f.box(x,h-.037,.035,w,.068,.074,nut)
  f.box(x,h-.01,.043,w,.027,.091,deal)
  edge(f,x,h-.073,.071,w,elm)
}
function skirt(f,a,b){
  const x=(a+b)/2,w=b-a
  f.box(x,.074,.018,w,.148,.048,oak)
  edge(f,x,.132,.041,w,deal)
  for(const [y,z,h] of [[.817,.034,.094],[1.981,.024,.051]]){
    f.box(x,y,z/2,w,h,z,oak)
    edge(f,x,y+.003,z,w,deal)
  }
}

function walls(f,half){
  const front=face(f,0,-.3,pi)
  dado(front,-half,-2.06,.848)
  dado(front,-.302,half,.642)
  const right=face(f,half,0,-pi/2)
  dado(right,-4.85,-.31,.939)
  const side=face(f,-half,0,pi/2)
  dado(side,.31,1.701,.886)
  picture(side,1.016,1.479,.012,0,.741,1.982)
  dado(side,4.285,5.929,.484)
  const rear=face(f,0,-depth+.3)
  skirt(rear,-half,half)
  skirt(right,-9.31,-7.08)
  for(const [a,b] of [[7.061,7.61],[8.92,9.31]])skirt(side,a,b)
  for(const [x,y,i,w] of [[-2.77,1.476,2,1.05],[-1.239,1.484,3,.921],[1.979,1.558,0,.855]])
    picture(rear,x,y,.012,i,w,1.983)
  picture(right,-8.093,1.412,.013,4,1.195,1.98)
  // Keep the curtain low enough to see out above the tea tray.
  const end=face(f,-half-.3,-8.271,-pi/2)
  halfCurtain(end,0,.771,1.047,.409)
  // The private stair door faces the snug. Leave the west end of
  // the cross wall open by the side window, beyond the counter.
  f.box(1.08,height/2,-4.95,5.23,height,.2,paper)
  f.obstacle(1.08,-4.95,5.23,.2)
  f.box(3.159,height/2,-6.065,1.086,height,2.05,paper)
  f.obstacle(3.159,-6.065,1.086,2.05)
  const p=face(f,0,-5.05,pi)
  skirt(p,-.995,1.515)
  picture(p,.21,1.449,.027,1,1.153,1.985)
  skirt(face(f,2.616,0,-pi/2),-7.09,-5.05)
  const stair=face(f,0,-7.09,pi)
  skirt(stair,-half,-2.616)
  chinaShelf(face(stair,-3.151,0))
  for(const k of sides){
    const x=k<0?-1.55:2.542
    f.box(x,1.162,-4.959,.135,2.324,.245,beam)
    f.box(x,.127,-4.96,.171,.254,.274,nut)
  }
  f.box(-2.59,2.203,-4.95,2.25,.272,.181,beam)
  for(const x of [-3.58,-1.548]){
    const s=x<-2?1:-1
    f.beam(x,1.872,-4.95,x+.369*s,2.124,-4.95,.107,oak)
    f.box(x,2.04,-4.95,.135,.57,.146,oak)
  }
  const door=face(f,3.111,-4.844)
  door.box(0,1.024,0,.889,2.048,.078,beam)
  for(let i=-3;i<=3;i++)door.box(i*.121,1.017,.046,.118,2.023,.023,i%2?oak:deal)
  for(const k of sides){
    door.box(k*.461,1.038,.038,.082,2.076,.114,nut)
    door.box(-.117,1.074+k*.693,.077,.671,.052,.027,iron)
    for(let j=0;j<3;j++)door.ball(-.371+j*.252,1.074+k*.693,.094,.012,.012,.008,steel)
  }
  door.box(0,2.074,.026,1.004,.101,.118,nut)
  door.box(.313,1.039,.078,.121,.183,.039,black)
  door.ball(.319,1.074,.137,.044,.044,.049,brass)
}

// A shallow rack uses the short return beside the fire. Set the
// plates behind two wires, leaving a hand's breadth over the bowls.
function chinaShelf(p){
  p.box(0,1.469,.032,.816,.831,.054,oak)
  for(const y of [1.061,1.364,1.876]){
    p.box(0,y,.149,.878,.038,.306,deal)
    edge(p,0,y-.021,.301,.878,elm)
  }
  for(const k of sides){
    p.box(k*.397,1.465,.147,.032,.815,.262,nut)
    p.beam(k*.341,.859,.047,k*.341,1.056,.22,.05,oak)
    china(p,k*.182,1.383,.164,k>0?3:8,.79)
    china(p,k*.182,1.08,.174,1,.658)
    p.cyl(k*.37,1.518,.269,.012,.012,.288,brass,10)
    p.ball(k*.37,1.664,.269,.017,.021,.017,brass)
  }
  for(const y of [1.467,1.599])p.cyl(0,y,.269,.007,.007,.781,brass,10,pi/2)
}

// A narrow screen divides the two sections of counter. The little
// upper light stops on the rail over the through opening. Cut coloured
// borders and diamonds leave the centre of each sheet transparent.
function screen(f){
  const p=face(f,.12,0,pi/2)
  for(const x of [.337,.871,2.773,3.206]){
    const over=x>2,b=over?1.017:0
    p.box(x,(height+b)/2,0,.078,height-b,.097,oak)
    for(const y of [1.109,2.041,2.271])p.box(x,y,0,.099,.061,.123,deal)
  }
  p.box(1.779,2.055,0,2.94,.104,.116,oak)
  p.box(1.779,2.273,0,2.94,.093,.116,beam)
  for(const [x,w] of [[.605,.54],[2.9895,.433]]){
    p.box(x,1.036,0,w,.071,.107,nut)
    for(const k of sides){
      const q=face(p,x,k*.13,k<0?pi:0)
      clearPane(q,0,1.542,w-.052,.976)
      if(x<1)panel(face(p,x,k*.022,k<0?pi:0),{width:w,height:1.014,colour:oak})
    }
    for(const k of sides){
      p.box(x+k*(w/2-.068),1.539,0,.051,.935,.015,green)
      p.box(x,1.539+k*.422,0,w-.124,.046,.015,honey)
      p.beam(x,1.247,0,x+k*.122,1.539,0,.014,brass)
      p.beam(x,1.831,0,x+k*.122,1.539,0,.014,brass)
    }
    p.box(x,1.539,0,.084,.084,.017,green,0,pi/4)
  }
  for(let i=0;i<11;i++){
    const x=.478+i*.26
    p.box(x,2.166,0,.019,.149,.049,nut)
    p.box(x+.127,2.166,0,.083,.083,.018,i%2?green:honey,0,pi/4)
  }
  for(const k of sides)clearPane(face(p,1.774,k*.13,k<0?pi:0),0,2.166,2.809,.142)
  p.obstacle(.606,0,.609,.134)
  p.obstacle(2.9895,0,.512,.132)
}

function light(f,x,z,y){
  const p=face(f,x,z)
  p.cyl(0,(y+height)/2,0,.012,.012,height-y,brass,10)
  p.ball(0,y,0,.146,.162,.146,{gas:'#ffe5ac',burner:3})
  shade(p,y,height)
}

function hangingRail(f,half){
  const p=face(f,half,-1.42,-pi/2)
  p.box(0,1.73,.047,1.926,.153,.092,oak)
  for(const y of [1.656,1.779])edge(p,0,y,.092,1.943,deal)
  for(let i=-2;i<=2;i++){
    const x=i*.383
    p.box(x,1.73,.096,.047,.101,.021,old)
    pipe(p,[[x,1.724,.103],[x,1.699,.159],[x,1.717,.196],[x,1.796,.213]],.012,brass,[1,0,0])
    p.ball(x,1.803,.21,.019,.023,.019,brass)
    for(const k of sides)p.ball(x,1.73+k*.037,.109,.007,.007,.006,black)
  }
  // The head of a peg catches inside the sweatband. Turn the brim
  // back from the wall at the sides of the crown.
  const ring=(a,b,z,curl=0)=>samples(36,t=>{
    const u=Math.cos(2*pi*t),v=Math.sin(2*pi*t)
    return [-.383+a*u,1.713+b*v,z+curl*u*u+v*.023]
  },true)
  const felt=reliefColour('#34312c','glaze')
  loft(p,felt,[ring(.087,.11,.142),ring(.143,.166,.155,.03),ring(.145,.168,.164,.03),
    ring(.099,.114,.165),ring(.096,.111,.224),ring(.081,.094,.269),
    ring(.047,.053,.29),ring(.006,.007,.296)],{range:95,caps:true})
  loft(p,reliefColour('#54362b','glaze'),[ring(.101,.116,.171),ring(.1,.115,.202)],{range:95})
  p.box(-.461,1.657,.191,.034,.025,.017,nut,-.84)
  umbrellas(face(f,2.919,-.153,pi),0,0,2)
  f.obstacle(2.919,-.503,.49,.363)
}

// Cast arch with a reeded rim, tiled cheeks, scalloped fender and
// poker. Keep the side tiles clear of the insert so that their small
// brass centres and the edge of the rounded hood both catch firelight.
function fire(p,rear){
  p.obstacle(0,.311,1.388,.622)
  p.box(0,height/2,.073,1.39,height,.154,rear?paper:lime)
  p.box(0,.019,.368,1.354,.038,.519,material('slate','#50483c'))
  p.box(0,.46,.163,.803,.858,.041,iron)
  p.box(0,.379,.181,.421,.663,.041,'#251f1a')
  for(const r of [.205,.222]){
    const arc=Array.from({length:23},(_,j)=>{
      const a=j*pi/22
      return [r*Math.cos(a),.496+r*Math.sin(a),.313]
    })
    pipe(p,arc,.009,steel,[0,0,1])
    for(const k of sides)p.cyl(k*r,.269,.313,.009,.009,.455,steel,9)
  }
  for(let i=0;i<22;i++){
    const a=(i+.5)*pi/22
    p.box(.216*Math.cos(a),.496+.216*Math.sin(a),.246,.042,.033,.136,iron,0,a)
  }
  for(const k of sides){
    p.box(k*.531,.474,.219,.213,.878,.159,oak)
    p.box(k*.531,.116,.231,.242,.169,.199,nut)
    p.box(k*.531,.833,.244,.241,.116,.208,deal)
    p.box(k*.31,.413,.228,.188,.766,.137,iron)
    for(let i=-1;i<=1;i++)p.box(k*.531+i*.046,.49,.307,.018,.53,.018,deal)
    for(let j=0;j<6;j++){
      const y=.106+.122*j,x=k*.309
      p.box(x,y,.28,.148,.118,.022,rear?green:material('tile','#9d3922'))
      for(const t of sides)p.box(x+t*.039,y,.292,.036,.036,.005,opal,0,pi/4)
    }
    p.box(k*.183,.239,.388,.018,.284,.022,iron)
    p.ball(k*.183,.391,.388,.021,.027,.021,old)
  }
  p.box(0,.82,.241,.836,.167,.147,black)
  p.box(0,.921,.226,1.291,.086,.209,oak)
  p.box(0,.992,.269,1.363,.066,.292,deal)
  edge(p,0,.927,.338,1.29,elm)
  p.box(0,.069,.302,.386,.05,.206,iron)
  p.cyl(0,.07,.412,.017,.017,.046,brass,12,0,pi/2)
  for(let i=0;i<4;i++)p.box(0,.133+i*.064,.388,.367,.019,.021,black)
  p.ball(0,.229,.337,.132,.045,.034,{gas:'#f17826',burner:3})
  for(let i=-4;i<=4;i++){
    p.ball(i*.039,.231+.026*Math.sin(i),.352,.019,.017,.016,i%2?'#d86322':'#952d14')
    for(let j=0;j<3;j++){
      const y=.153+.054*j+.013*Math.sin(i*5+j)
      p.box(i*.04,y,.28+.044*((i+j+4)%2),.051,.047,.065,j===1?'#6a3720':black,i,0,j*.35)
    }
  }
  fireGoods(p,true)
  if(rear)picture(p,0,1.673,.153,3,.783,2.166)
  else silver(p,0,1.672,.162,.827,.624)
  p.box(0,2.174,.167,1.402,.054,.055,oak)
  for(const k of sides){
    p.box(k*.546,1.61,.161,.029,1.086,.032,nut)
    p.ball(k*.546,2.082,.189,.021,.021,.011,copper)
  }
}

export function bearRooms(f,width){
  const half=width/2-.3
  floors(f,half)
  ceiling(f,half)
  walls(f,half)
  screen(f)
  hangingRail(f,half)
  fire(face(f,-half,-3.535,pi/2),false)
  fire(face(f,1.79,-5.05,pi),true)
  for(const [x,z,y] of [[-2.36,-1.27,1.886],[1.708,-2.151,2.003],[-.813,-3.354,1.977],
    [.086,-7.123,1.836],[-2.432,-5.729,2.017]])light(f,x,z,y)
}
