// Room names and porter from the Randolph advertisement in Alden's
// Oxford Guide. Electric light advertised in Chronicles of the Royal
// Borough of Woodstock (Ballard, 1896, advertisements). The desk under
// the stair, lighting design and small scenes of hotel life are staged.
import {placed,retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture,teaTable,writingDesk} from '../../architecture/sittingRoom.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {coffeePot} from '../../architecture/copperware.js'
import {china,canister} from '../../architecture/shopVessels.js'
import {clearPane,bottleGlass} from '../../architecture/plateGlass.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {rosette} from '../../architecture/ornament/relief.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {edge,silver,pipe,turned,brass,old,ebony,nut,elm,steel} from './lambCabinet.js'

const gilt=reliefColour('#ddb063','polishedBrass'),lacquer=reliefColour('#673822','glaze')
const ivory=material('paint','#f6e8c7'),ink=material('iron','#252934')
const heather='#742d38'
const bulb={gas:'#ffefd2',burner:3}

// Opal globes on swept arms. "gas" is the viewer's common local light
// source. Keep the sockets and shade rings off the luminous surface.
export function pendant(p,x,z,ceiling,y,count){
  const f=retain(placed(p,x,z,0,y),'randolph/electrolier')
  const height=ceiling-y,r=count>4?.506:count>3?.355:.279
  f.cyl(0,(height+.147)/2,0,.013,.013,height-.147,old,10)
  turned(f,0,height,0,brass,[[-.107,.019],[-.09,.036],[-.05,.048],[-.023,.114],[0,.122]])
  turned(f,0,0,0,old,[[-.263,.007],[-.212,.038],[-.187,.026],[-.159,.079],
    [-.114,.111],[-.063,.108],[-.03,.075],[.009,.052],[.062,.038],[.117,.068],[.185,.024]])
  for(let i=0;i<count;i++){
    const g=face(f,0,0,i*2*pi/count)
    pipe(g,[[.061,-.119,0],[.123,-.151,0],[r*.728,-.192,0],
      [r-.037,-.182,0],[r,-.152,0],[r,-.087,0]],.013,brass,[0,0,1])
    pipe(g,[[.043,.036,0],[.117,.003,0],[r*.73,-.192,0]],.007,old,[0,0,1])
    turned(g,r,0,0,brass,[[-.123,.018],[-.103,.032],[-.08,.065],[-.06,.064]])
    g.ball(r,.024,0,.106,.114,.106,bulb)
    if(count===6&&!(i%2))g.beam(r*.74,-.174,0,0,.895,0,.008,brass)
  }
}

export function carpet(f,x,z,w,d,n){
  f.box(x,.004,z,w,.008,d,heather)
  tradePrint(f,'carpet',x,.011,z,w-.032,d-.033,n,{pitch:-pi/2})
  for(const k of sides)for(let i=0;i<w/.047;i++){
    const u=x-w/2+(i+.5)*.047
    f.box(u,.004,z+k*(d/2+.025),.026,.007,.073,ivory)
  }
}

function key(f,x,y){
  const g=placed(f,x,.092,0,y)
  g.cyl(0,.008,.012,.006,.006,.056,brass,9,0,pi/2)
  g.ball(0,.008,.041,.009,.009,.01,old)
  pipe(g,samples(20,t=>[.023*Math.sin(t*2*pi),-.01+.024*Math.cos(t*2*pi),.029]),
    .004,brass,[0,0,1])
  g.cyl(0,-.075,.029,.0045,.006,.094,old,8)
  g.box(.009,-.109,.029,.019,.019,.008,brass)
  g.box(-.024,-.054,.022,.026,.069,.006,brass,0,-.244)
}

function pigeonholes(p,n){
  const f=retain(p,'randolph/post'),w=1.169
  f.box(0,1.667,.031,w,1.32,.062,ebony)
  for(const k of sides)f.box(k*w/2,1.658,.11,.058,1.359,.228,nut)
  for(let j=0;j<=6;j++){
    const y=1.038+j*.207
    f.box(0,y,.128,w,.026,.191,nut)
    if(j===6)break
    const num=n?7:4,d=w/num
    for(let i=0;i<num;i++){
      const x=d*(i+.5-num/2)
      f.box(x,y,.228,.104,.026,.005,old)
      if(n){
        if((i+j*3)%5!==2)key(f,x,y+.156)
      }else{
        if(i)f.box(x-d/2,y+.103,.124,.014,.193,.196,nut)
        for(let k=0;k<(4*i+3*j)%7;k++){
          const z=.167+.009*(k%3)
          f.box(x,y+.019+.009*k,z,.217,.009,.135,k%2?ivory:'#d8b989',.039*k)
          if(k===2)f.cyl(x,y+.024+.009*k,z+.018,.016,.015,.002,heather,9)
        }
      }
    }
  }
  edge(f,0,2.293,.202,w+.087,elm)
}

function clock(f){
  const y=2.046
  f.cyl(0,y,.083,.342,.337,.152,ebony,32,0,pi/2)
  f.cyl(0,y,.162,.304,.309,.024,brass,36,0,pi/2)
  f.cyl(0,y,.176,.281,.281,.013,ivory,36,0,pi/2)
  for(let i=0;i<60;i++){
    const a=i*pi/30
    f.box(.261*Math.sin(a),y+.261*Math.cos(a),.185,.005,i%5?.013:.027,.006,ink,0,-a)
    if(i%5===0)inscription(f,{text:String(i/5||12),x:.215*Math.sin(a),y:y-.028+.215*Math.cos(a),
      height:.056,z:.187,colour:'#29272a'})
  }
  f.beam(0,y,.192,-.142,y+.061,.192,.017,ink)
  f.beam(0,y,.193,.156,y+.154,.193,.011,ink)
  f.ball(0,y,.197,.023,.023,.013,brass)
  const cover=face(f,0,.343)
  for(let i=-12;i<12;i++){
    const dy=(i+.5)*.023
    clearPane(cover,0,y+dy,2*Math.sqrt(.276**2-dy*dy),.023)
  }
}

// Alden's lists the telephone. The instrument and station are inferred.
// National Telephone Co. Sale Catalogue (1903), p.24, pattern B32.
// The magnet legs straddle the gongs. The bent speaking tube clears
// the left fork, leaving a free loop of cord on the counter.
function telephone(f){
  const black=material('paint','#201e1c')
  for(const k of sides){
    const z=k*.047
    const leg=[[.031,.149],[.031,.091],[.045,.073],[.078,.051],[.084,.037],[.084,.013]]
    for(const j of sides){
      const path=leg.map(([x,y])=>[x*j,y,z])
      sweep(f,reliefColour(black),path,[[-.009,-.011],[.009,-.011],[.009,.011],[-.009,.011]],
        {up:[0,0,1],closed:true,caps:true,range:95})
      pipe(f,path.map(([x,y])=>[x,y,z+k*.012]),.0016,old,[0,0,1])
      turned(f,.084*j,0,z,black,[[0,.019],[.006,.019],[.013,.011]])
      for(const y of [.093,.122])f.ball(j*.031,y,z+k*.012,.005,.005,.003,steel)
    }
    turned(f,k*.035,.029,0,steel,[[0,.032],[.009,.032],[.021,.029],[.029,.019],[.033,.005]])
  }
  f.box(0,.106,0,.092,.082,.071,ink)
  f.box(0,.148,0,.134,.008,.134,steel)
  turned(f,0,.152,0,black,[[0,.043],[.008,.044],[.014,.032],[.064,.032],[.072,.025]])
  for(const h of [.168,.201,.217])turned(f,0,h,0,brass,[[0,.034],[.003,.034]])
  turned(f,0,.222,0,steel,[[0,.023],[.008,.019],[.016,.009],[.033,.009],[.039,.017]])
  for(const k of sides){
    const x=.057*k
    pipe(f,[[0,.254,0],[x,.254,0],[x,.279,0]],.005,steel,[0,0,1])
    pipe(f,[[x,.302,-.019],[x,.277,-.015],[x,.273,0],[x,.277,.015],[x,.302,.019]],.003,brass,[1,0,0])
    f.cyl(k*.081,.292,0,.009,.009,.053,steel,12,pi/2)
    f.cyl(k*.053,.292,0,.016,.016,.006,brass,16,pi/2)
    turned(f,k*.105,.246,0,steel,[[0,.033],[.008,.038],[.013,.037],[.022,.018],[.031,.014],[.049,.009]])
  }
  f.cyl(0,.292,0,.013,.013,.106,black,16,pi/2)
  pipe(f,[[-.105,.251,0],[-.105,.216,0],[-.101,.204,0],[-.088,.196,0],[-.078,.196,0]],.011,steel,[0,0,1])
  f.cyl(-.07,.196,0,.026,.012,.024,black,20,-pi/2)
  f.cyl(.105,.241,0,.036,.03,.015,black,20)
  pipe(f,samples(28,t=>[.079,.139+.038*Math.cos(t*2*pi),.038*Math.sin(t*2*pi)]),.005,steel,[1,0,0])
  for(let i=0;i<5;i++){
    const a=i*.4*pi
    f.beam(.079,.139,0,.079,.139+.038*Math.cos(a),.038*Math.sin(a),.005,steel)
  }
  f.cyl(.063,.139,0,.008,.008,.049,brass,10,pi/2)
  f.cyl(.104,.177,0,.007,.007,.049,black,12,pi/2)
  pipe(f,[[-.108,.292,0],[-.147,.287,0],[-.167,.254,.012],[-.171,.11,.052],[-.172,.025,.086],
    [-.184,.004,.129],...samples(26,t=>[-.146+.058*Math.cos(t*3*pi),.004+.006*t,.149+.035*Math.sin(t*3*pi)]),
    [-.188,.017,.089],[-.13,.04,.065],[-.045,.091,.063]],.003,black,[0,0,1])
  pipe(f,[[.041,.086,-.039],[.082,.006,-.098],[.121,.004,-.128],[.183,.005,-.151],
    [.206,.003,-.189],[.206,-.012,-.212],[.203,-.465,-.219]],.003,black,[1,0,0])
}

function register(f){
  // The fold bows both sheets up from the centre of the binding.
  const g=placed(f,-.067,.044,-.086,1.106)
  g.box(0,.022,0,.625,.043,.419,heather)
  for(const k of sides){
    const leaf=face(g,.148*k,0,k>0?0:pi)
    leaf.box(0,.058,0,.282,.042,.384,ivory)
    tradePrint(g,'ledger',.148*k,.081,0,.278,.377,k>0?1:0,{pitch:-pi/2})
    for(let j=0;j<3;j++)leaf.box(.141,.044+.009*j,0,.002,.002,.379,'#bfa578')
  }
  f.box(.523,1.124,-.092,.289,.036,.169,ebony)
  for(const k of sides){
    const x=.523+k*.069
    f.cyl(x,1.188,-.092,.037,.049,.093,ink,8)
    bottleGlass(f,x,1.142,-.092,[[0,.054],[.062,.055],[.091,.035]],12)
    f.cyl(x,1.239,-.092,.042,.04,.017,brass,12)
  }
  f.beam(.324,1.116,.153,.59,1.116,.072,.01,ebony)
  f.beam(.59,1.116,.072,.625,1.116,.06,.007,brass)
  const bell=placed(f,-.693,.136,0,1.106)
  turned(bell,0,0,0,ebony,[[0,.098],[.015,.101],[.026,.094],[.037,.078]])
  turned(bell,0,0,0,brass,[[.032,.018],[.044,.019],[.05,.081],[.069,.079],
    [.092,.067],[.106,.048],[.112,.018],[.13,.009],[.137,.023],[.142,.021]],24)
  f.box(-1.187,1.157,-.029,.448,.102,.331,nut)
  for(let j=0;j<5;j++)f.box(-1.187,1.217+j*.009,-.029,.391,.009,.269,ivory,.015*j)
  tradePrint(f,'stationery',-1.187,1.26,-.029,.382,.26,1,{pitch:-pi/2})
}

export function luggage(p,w,h,d,leather){
  const f=retain(p,'randolph/luggage'),body=material('paint',leather)
  f.box(0,h/2,0,w,h,d,body)
  f.box(0,h*.741,0,w+.008,.018,d+.009,ebony)
  for(const k of sides){
    const x=k*w*.317
    f.box(x,h/2,0,.039,h+.011,d+.016,ebony)
    f.box(x,h*.624,d/2+.012,.052,.083,.016,old)
    f.box(x,h*.62,d/2+.022,.029,.044,.01,body)
    for(const j of sides){
      f.box(k*(w/2-.026),h-.012,j*(d/2-.02),.066,.041,.058,old)
      f.box(k*(w/2-.026),.021,j*(d/2-.02),.065,.04,.061,old)
    }
    f.box(k*.089,h*.653,d/2+.011,.047,.057,.021,brass)
  }
  pipe(f,[[-.089,.65*h,d/2],[0,.65*h,d/2+.065],[.089,.65*h,d/2]],.014,ebony,[0,1,0])
  tradePrint(f,'card',w*.18,h*.337,d/2+.003,.116,.078,1,{roll:.216})
}

// Local x is north. The lower end of the stair limits the height of
// the first set of pigeonholes. The counter leaves an aisle behind it.
export function reception(f){
  const top=retain(f,'randolph/porters-desk')
  for(let i=-1;i<=1;i++){
    const x=i*1.387,g=face(top,x,0)
    g.box(0,1.15,.004,1.39,2.30,.044,oakBack)
    const pen=mouldings(g),arch=archPath(0,2.298,.627,i<0?.203:.314,true,14)
    for(let j=1;j<arch.length;j++){
      const [a,b]=arch[j-1],[u,v]=arch[j]
      pen(lacquer,[a,2.296,.024],[a,b,.024],[u,v,.024],[u,2.296,.024])
    }
    section([[-.627,.132],...arch,[.627,.132]],[[0,.023],[.027,.111],[.05,.12],[.071,.033]],
      (...points)=>pen(lacquer,...points))
    if(i)pigeonholes(g,i>0)
    else clock(g)
    g.box(0,.971,.122,1.389,.063,.296,nut)
  }
  const desk=face(top,0,1.526)
  desk.obstacle(0,0,3.259,.736)
  desk.box(0,.534,0,3.131,1.068,.563,ebony)
  desk.box(0,1.064,0,3.259,.084,.736,nut)
  for(let j=-2;j<=2;j++){
    panel(face(desk,.62*j,.309),{width:.62,height:1.018,style:'raised'})
    rosette(desk,{x:.62*j,y:.773,z:.354,petals:6,size:.135,colour:gilt})
  }
  for(const k of sides){
    panel(face(desk,k*1.564,0,k*pi/2),{width:.62,height:1.022})
    edge(desk,0,1.035,k*.36,3.246,elm)
    desk.box(0,1.107,k*.316,3.214,.004,.008,brass)
  }
  desk.box(0,.084,.328,3.154,.164,.082,ebony)
  register(desk)
  telephone(placed(desk,1.184,-.164,0,1.106))
  carpet(f,0,3.243,3.606,2.428,0)
  luggage(face(f,1.876,2.61,-.067),.621,.284,.421,'#855033')
  luggage(placed(f,1.88,2.611,.12,.292),.502,.174,.348,'#6d3526')
  f.obstacle(1.876,2.61,.637,.444,-.067)
}
const oakBack=material('wood','#513524')

// The drawn cloth gathers at a brass hook below the rod. Follow a fold
// all the way to the turned hem, pulling its middle towards the wall.
export function curtains(f,x,rod=2.744,half=1.45,cloth=heather){
  f.cyl(x,rod,-.582,.018,.018,2*half+.13,brass,12,pi/2)
  for(const k of sides){
    const u=x+half*k
    f.ball(u,rod,-.582,.061,.061,.061,old)
    f.cyl(u,rod,-.47,.019,.019,.231,old,10,0,pi/2)
    const row=t=>samples(34,s=>{
      const fold=Math.cos(10*pi*s),pull=Math.sin(pi*t**1.46)**6
      return [x+k*(half-.02-(.512-.328*pull)*s),rod-.028-(rod-.1)*t+.023*fold*t*t,
        -.556-.105*t+.067*fold*(1-.67*pull)]
    })
    loft(f,reliefColour(cloth),samples(24,row),{closed:false,range:95})
    for(const t of [.624,.638,.971])loft(f,gilt,[row(t),row(t+.009)],{closed:false,range:95})
    for(let j=0;j<6;j++)f.cyl(x+k*(half-.021-.102*j),rod,-.582,.033,.033,.018,brass,10,pi/2)
    const tie=placed(f,x+k*(half-.213),-.718,0,rod*.387)
    pipe(tie,[[k*.179,.006,.123],[0,.012,.102],[0,-.231,0]],.008,old,[1,0,0])
    turned(tie,0,-.227,0,brass,[[-.118,.046],[-.061,.026],[-.033,.016],[-.006,.031],[.013,.016]])
  }
}

function buffet(f){
  f.obstacle(0,.294,2.314,.635)
  f.box(0,.47,.274,2.221,.94,.528,ebony)
  for(let i=-1;i<=1;i++){
    const x=i*.725
    panel(face(f,x,.551),{width:.718,height:.901})
    f.ball(x+.239,.721,.641,.021,.021,.024,brass)
  }
  f.box(0,.957,.326,2.31,.074,.646,nut)
  edge(f,0,.927,.648,2.331,elm)
  silver(f,0,1.596,.137,1.359,.898)
  for(const k of sides){
    const x=k*.935
    f.box(x,1.539,.113,.411,1.103,.109,ebony)
    for(const j of [0,1,2]){
      const y=1.056+j*.397
      f.box(x,y,.224,.413,.041,.311,nut)
      canister(f,x,y+.021,.265,j,.077,.188)
    }
    turned(f,x-k*.206,.993,.32,nut,[[0,.035],[.121,.044],[.176,.023],[.69,.027],
      [.802,.045],[.891,.04],[.977,.029],[1.061,.057]])
    china(f,k*.62,.994,.422,k<0?1:2,.721)
  }
  f.box(0,2.108,.192,2.3,.087,.386,nut)
  edge(f,0,2.093,.374,2.335,elm)
  coffeePot(f,-.188,.994,.361,.318,-.618)
  coffeePot(f,.152,.994,.283,.258,.324)
  china(f,.328,.994,.475,0,.431)
}

export function coffeeRoom(f,x,z,h){
  carpet(f,x,z,5.841,4.669,1)
  for(const u of [-7.411,-4.437])curtains(f,u)
  for(const [a,b,angle,n] of [[-7.411,-1.779,0,2],[-4.437,-1.779,.164,1],[-4.384,-4.106,-.235,0]]){
    teaTable(f,a,b,angle,n)
    f.obstacle(a,b,1.811,.948,angle)
  }
  buffet(face(f,-9.761,-4.431,pi/2))
  picture(face(f,-2.584,-3.673,-pi/2),0,1.718,.004,1,1.041,2.576)
  pendant(f,x,z,h,2.318,4)
}

// A buttoned back shares its low roll with the arms. Finish the piping
// before the welt turns down at the seam between the two cushions.
function sofa(f){
  const velvet=reliefColour('#2d5755'),trim=material('paint','#61807a')
  f.obstacle(0,.37,1.952,.795)
  const corner=t=>Math.sign(t)*Math.pow(Math.abs(t),.39)
  const pad=(x,z,y,w,d,h)=>{
    const rings=[[0,.86],[.039,1],[h-.032,1],[h,.878]].map(([a,r])=>samples(40,t=>
      [x+w*r*corner(Math.sin(2*pi*t)),y+a,z+d*r*corner(Math.cos(2*pi*t))],true))
    loft(f,velvet,rings,{range:95,caps:true})
    pipe(f,[...rings[2],rings[2][0]],.006,trim)
  }
  for(const k of sides){
    for(const d of [.12,.667])turned(f,k*.824,0,d,nut,[[0,.024],[.028,.036],[.061,.033],[.099,.051],[.203,.057]])
    pad(k*.404,.412,.348,.40,.31,.137)
    pad(k*.881,.397,.319,.109,.365,.341)
    pad(k*.881,.397,.646,.117,.363,.109)
  }
  pad(0,.383,.168,.954,.379,.19)
  pad(0,.103,.334,.928,.108,.666)
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
    const x=i*.164+(j%2?.071:0),y=.581+j*.142
    f.ball(x,y,.212,.018,.019,.009,trim)
  }
}

export function drawingRoom(f,x,z,h){
  carpet(f,x,z,5.615,3.049,0)
  sofa(face(f,x,-11.328))
  writingDesk(f,-8.449,-10.714,.031)
  f.obstacle(-8.449,-10.348,1.58,1.589,.031)
  teaTable(f,-4.264,-10.192,.108,1)
  f.obstacle(-4.264,-10.192,1.824,.938,.108)
  pendant(f,x,z,h,2.533,4)
}
