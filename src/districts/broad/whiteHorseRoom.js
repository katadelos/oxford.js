// CAMRA Oxford Pub Map (2015), no. 28, gives a low panelled room,
// a long bar, pictures of University teams and one rear table. No
// 1910 plan of the inside identified. Treat the steps down from the
// street and raised snug in that later account as undated. Set this
// room on one deck. The beams, hearth, sporting and table pieces are
// conjectural, including which side the bar was on.
import {placed} from '../../core/placement.js'
import {picture} from '../../architecture/sittingRoom.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {carving} from '../../architecture/ornament/relief.js'
import {tankard} from '../../architecture/innFittings.js'
import {aleGlass,whisky} from '../../architecture/barStock.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {umbrellas} from '../../architecture/drapery.js'
import {door} from '../../survey/whiteHorse.js'
import {shade} from '../north/lambRooms.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {panel} from '../../architecture/craft/oak.js'
import {brass,old,black,steel,ebony,elm,nut,frame,edge,turned,pipe} from '../north/lambCabinet.js'
import {whiteHorseBar} from './whiteHorseBar.js'

const oak=material('wood','#62402b'),lime=material('render','#f2e5cd')
const tan=material('wood','#9b6843'),leather=material('paint','#792b25')

function lining(p,w){
  const n=Math.ceil(w/.596)
  for(let i=0;i<n;i++)panel(face(p,w*((i+.5)/n-.5),.026),{width:w/n,height:.967,colour:oak})
  p.box(0,.072,.043,w,.144,.086,ebony)
  p.box(0,.937,.039,w,.084,.084,nut)
  p.box(0,.993,.052,w,.036,.112,tan)
  edge(p,0,.921,.082,w)
  p.box(0,2.107,.026,w,.059,.052,nut)
  edge(p,0,2.086,.052,w,oak)
}

function shell(p,h){
  p.box(0,h+.028,-4.5,3.66,.056,8.32,lime)
  p.box(0,-.241,-4.5,3.66,.426,8.32,ebony)
  const timber=['#996c48','#936343','#9d6e49','#a87953'].map(t=>material('wood',t))
  for(let i=0;i<22;i++){
    const w=3.66/22,x=(i-10.5)*w
    for(let d=.34,j=0;d<8.66;j++){
      const b=Math.min(8.66,d+(j?3.75:1.15+i*7%5*.689))
      p.box(x,-.014,-(d+b)/2,w-.003,.028,b-d-.003,timber[(3*i+j)%4])
      for(const k of sides)p.cyl(x+k*.052,0,-d-.032,.004,.005,.002,black,7)
      d=b
    }
  }
  // Both neighbouring houses close in behind the bar. Return the
  // lining on the last cross beam, leaving room for the two settles.
  for(const k of sides){
    p.box(k*1.7,h/2,-7.1,.26,h,3.12,lime)
    p.obstacle(k*1.7,-7.1,.26,3.12)
    lining(face(p,k*1.57,-7.1,-k*pi/2),3.12)
    p.box(k*1.52,1.109,-5.627,.141,2.218,.179,oak)
    p.box(k*1.52,.088,-5.627,.172,.176,.221,ebony)
    p.beam(k*1.52,1.831,-5.627,k*1.113,2.269,-5.627,.104,oak)
    for(const d of [1.724,5.627])p.box(k*1.665,h-.173,-d,.33,.142,.208,oak)
  }
  for(const d of [1.724,5.627]){
    p.box(0,h-.099,-d,3.652,.198,.196,oak)
    for(const k of sides)p.box(0,h-.173,-d+k*.098,3.654,.024,.018,tan)
  }
  lining(face(p,0,-8.66),3.14)
  lining(face(p,-1.83,-2.38,pi/2),2.6)
  lining(face(p,-1.83,-5.315,pi/2),.45)
  lining(face(p,1.83,-1.162,-pi/2),1.644)
}

const paper=material('paint','#efdeb0'),green=material('tile','#286051')

// The window has to serve as the back of the first seat. The high
// ends and the padded backs belong only to the pair in the snug.
function settle(p,w,high){
  p.obstacle(0,.309,w,.55)
  p.box(0,.198,.291,w-.04,.396,.421,oak)
  p.box(0,.048,.293,w+.004,.096,.439,ebony)
  p.box(0,.377,.297,w+.027,.055,.477,nut)
  edge(p,0,.333,.523,w)
  for(const k of sides){
    const x=k*(w/2-.036)
    p.box(x,.21,.519,.073,.316,.041,nut)
    frame(p,k*w/4,.211,.504,w/2-.16,.168,tan,.014)
    p.box(k*w/4,.428,.335,w/2-.01,.056,.484,leather)
    p.cyl(k*w/4,.429,.576,.027,.027,w/2-.012,leather,12,pi/2)
    p.box(x,.514,.113,.068,high?1.028:.653,.148,oak)
    if(!high)continue
    turned(p,x,.384,.496,nut,[[0,.037],[.102,.036],[.13,.027],[.164,.039],
      [.186,.039],[.233,.022],[.256,.033],[.273,.033]])
    p.box(x,.669,.297,.076,.063,.463,tan)
    p.cyl(x,.667,.523,.034,.034,.077,tan,14,pi/2)
    p.ball(x,1.062,.113,.049,.056,.049,tan)
  }
  if(high){
    p.box(0,.722,.129,w-.12,.53,.092,leather,0,0,-.108)
    p.box(0,.996,.119,w,.08,.155,nut)
    edge(p,0,.962,.193,w,elm)
    for(let i=-6;i<=6;i++){
      const x=i*(w-.235)/12
      p.cyl(x,.724,.174,.017,.017,.475,leather,12,0,-.108)
      for(const y of [.495,.946])p.ball(x,y,.191-(y-.724)*.108,.01,.01,.007,old)
    }
  }else{
    for(const y of [.539,.642])p.box(0,y,.129,w,.082,.091,nut)
  }
  const n=2*Math.round(w/.09)
  for(let i=0;i<n;i++)p.ball(w*((i+.5)/n-.5),.415,.598,.005,.005,.005,old)
}

function snugTable(p){
  p.obstacle(0,0,.84,1.608)
  for(const k of sides){
    const z=k*.535
    p.box(0,.06,z,.696,.094,.116,nut)
    for(const j of sides){
      p.box(j*.285,.029,z,.144,.058,.151,ebony)
      p.box(j*.276,.129,z,.117,.055,.114,tan)
      p.beam(j*.29,.117,z,j*.124,.21,z,.072,nut)
      p.beam(j*.33,.685,z,0,.44,z,.061,oak)
    }
    turned(p,0,.106,z,oak,[[0,.115],[.056,.114],[.079,.092],[.098,.105],
      [.12,.078],[.244,.069],[.305,.091],[.358,.108],[.391,.107],[.425,.091],
      [.456,.055],[.481,.094],[.502,.103],[.544,.097]])
    p.box(0,.654,z,.692,.09,.124,nut)
    p.box(k*.376,.702,0,.047,.069,1.484,nut)
  }
  p.box(0,.184,0,.068,.099,1.368,oak)
  for(const k of sides)p.box(0,.184,.638*k,.083,.133,.032,tan,0,0,.11*k)
  p.box(0,.728,0,.84,.038,1.608,oak)
  for(let i=-1;i<=1;i++)p.box(.28*i,.749,0,.279,.022,1.608,i?tan:elm)
  for(const k of sides)edge(face(p,0,k*.802,k<0?pi:0),0,.698,0,.839,nut)
  const f=placed(p,0,0,0,.76)
  tankard(f,-.302,0,-.508,true,2.65)
  aleGlass(f,.289,0,-.433,.61)
  whisky(f,-.313,0,.381,.21)
  aleGlass(f,.28,0,.481,.89)
  cribbage(face(f,0,.117,-.082))
  const news=face(f,-.047,-.568,.1)
  for(let i=0;i<3;i++)news.box(0,.002+.002*i,.001*i,.32,.002,.214,paper,i*.014)
  tradePrint(news,'paper',0,.008,0,.316,.21,1,{pitch:-pi/2})
}

// Two laps down a board, thirty holes to each row. Set one pair of
// pegs just past the turn, with the opposing pair still coming up.
function cribbage(p){
  const board=face(p,.004,-.199,-.18)
  board.box(0,.011,0,.291,.022,.078,ebony)
  board.box(0,.023,0,.283,.005,.071,paper)
  const station=i=>(i%5+Math.floor(i/5)*5.77-16.425)*.00765
  for(const k of sides){
    for(let i=0;i<30;i++){
      for(const v of [.013,.024]){
        const x=station(i),z=k*v
        board.cyl(x,.026,z,.0019,.0019,.002,ebony,7)
        if(k<0&&v===.013&&(i===20||i===27)||k>0&&v===.024&&(i===21||i===25))
          turned(board,x,.025,z,k>0?leather:black,[[0,.0017],[.011,.002],[.014,.0038],
            [.017,.0025],[.024,.0034],[.027,.0034]],8)
      }
    }
    for(let i=1;i<6;i++)board.box(station(i*5)-.0067,.026,.018*k,.001,.001,.028,nut)
  }
  board.box(0,.026,0,.276,.001,.004,leather)
  function card(x,z,a,y,n){
    const f=face(p,x,z,a)
    f.box(0,y+.001,0,.063,.002,.09,paper)
    for(const k of sides){
      f.box(.023*k,y+.0025,.034*k,.006,.001,.006,n%2?leather:black,pi/4)
      if(n>1)for(const j of sides)f.box(.013*j,y+.0025,.02*k,.009,.001,.009,n%2?leather:black,pi/4)
    }
    if(n%2)f.box(0,y+.0025,0,.009,.001,.009,leather,pi/4)
  }
  card(.066,.029,.39,0,5)
  card(-.031,-.015,-.28,0,4)
  card(-.077,.022,.11,.003,1)
  const pack=face(p,-.18,.182,.344)
  for(let i=0;i<6;i++)pack.box(0,.0015+i*.003,0,.063,.003,.09,i%2?paper:tan,.008*i)
  pack.box(0,.019,0,.057,.002,.084,green)
  for(let i=-2;i<=2;i++)pack.box(0,.02,i*.013,.008,.001,.008,paper,pi/4)
}

// A small sporting print made for this room. Against the pale water
// only the near blades interrupt the reflected stripe of the hull.
function eight(f){
  const p=placed(f,0,0,0,1.568)
  for(const k of sides)p.beam(0,.54,.032,k*.627,.249,.041,.007,old)
  p.box(0,0,.045,1.95,.706,.064,ebony)
  frame(p,0,0,.079,1.872,.635,nut,.047)
  frame(p,0,0,.094,1.865,.633,brass,.01)
  p.box(0,0,.081,1.851,.623,.013,paper)
  const g=carving(p,{z:.089,colour:'#bca880',range:95})
  const ink=g.tint('#413831'),white=g.tint('#e9dcc0'),water=g.tint('#93866b')
  g.block(0,0,0,1.66,.462,.002)
  water.block(0,-.079,.002,1.66,.299,.001)
  for(let i=0;i<23;i++){
    const x=(i-11)*.071
    g.tint('#807258').oval(x,.093,.003,.048,.045+.031*Math.cos(i*2.3),.002)
    white.block(.731*Math.sin(i*2.15),-.119-.013*(i%8),.005,.047+.008*(i%6),.002,.001)
  }
  ink.slab([[-.774,-.05],[-.645,-.083],[.598,-.083],[.771,-.051],[.02,-.063]],.007,.002)
  for(let i=0;i<9;i++){
    const x=.522-.137*i,t=i===8?1:-1
    const o=ink.child(x,-.051,.01)
    o.oval(-.018*t,.086,0,.014,.018,.002)
    o.block(-.018*t,.098,0,.041,.006,.003)
    o.tint(i===8?'#534839':'#ede6ce').child(0,.037,0,1,.237*t).block(0,0,0,.034,.064,.002)
    if(i===8)continue
    const z=i%2?.005:-.004
    o.tube([[.013,.062,.003],[-.021,.033,.003],[-.068,.041,.003]],.005)
    o.tube([[-.068,.041,z],[.106,-.093,z]],.003)
    if(i%2)o.child(.096,-.086,z,1,-.645).block(0,0,0,.077,.015,.002)
  }
  clearPane(face(p,0,.244),0,0,1.844,.621)
}
// Keep the fire on the party wall below the west stack. The cast cheeks
// and hood stand proud of a brick fireback. A little horseshoe is worked
// into the centre of the hood, with the nails on the outer web.
function fireplace(p,h){
  const tile=material('tile','#995538'),iron=material('iron','#454337')
  p.obstacle(0,.291,1.402,.582)
  p.box(0,h/2,.078,1.412,h,.156,lime)
  p.box(0,.016,.355,1.373,.032,.491,black)
  p.box(0,.447,.165,.895,.834,.04,black)
  for(const k of sides){
    p.box(k*.328,.452,.24,.191,.831,.142,black)
    p.box(k*.518,.489,.235,.175,.912,.155,oak)
    p.box(k*.518,.435,.32,.133,.529,.039,nut)
    frame(p,k*.518,.435,.343,.092,.473,tan,.011)
    for(const y of [.131,.797]){
      p.box(k*.518,y,.235,.193,.148,.227,oak)
      p.box(k*.518,y,.35,.086,.086,.019,nut,0,pi/4)
      p.ball(k*.518,y,.367,.021,.021,.01,old)
    }
    for(let i=0;i<6;i++){
      const y=.121+i*.134
      p.box(k*.332,y,.317,.147,.131,.012,green)
      p.box(k*.332,y,.324,.081,.081,.004,tile,0,pi/4)
      for(const a of sides)for(const b of sides)
        p.ball(k*.332+.017*a,y+.017*b,.328,.014,.014,.004,paper)
      p.ball(k*.332,y,.331,.009,.009,.006,brass)
    }
    p.box(k*.23,.282,.224,.034,.504,.167,iron)
    p.box(k*.198,.219,.378,.026,.327,.03,black)
    p.ball(k*.198,.391,.378,.021,.024,.021,brass)
  }
  const g=carving(p,{z:.183,colour:black,range:95})
  const mouth=Array.from({length:25},(_,i)=>[-.235*Math.cos(i*pi/24),.473+.184*Math.sin(i*pi/24)])
  g.slab([...mouth,[.26,.473],[.26,.841],[-.26,.841],[-.26,.473]],0,.146,.006)
  g.tint(steel).tube([[-.235,.059,.148],...mouth.map(([x,y])=>[x,y,.148]),
    [.235,.059,.148]],.009,{steps:10})
  const shoe=g.tint(old).child(0,.754,.148)
  const rim=Array.from({length:23},(_,i)=>{
    const a=(i/22-.5)*1.47*pi
    return [.062*Math.sin(a),-.061*Math.cos(a),.005]
  })
  shoe.tube(rim,.012,{section:[[-1,-.5],[1,-.5],[1,.5],[-1,.5]],caps:true})
  for(let i=2;i<=20;i+=3)shoe.tint(black).oval(rim[i][0],rim[i][1],.011,.0035,.0035,.002)
  p.box(0,.878,.238,1.196,.088,.172,oak)
  p.box(0,.958,.255,1.334,.079,.252,nut)
  edge(p,0,.904,.375,1.343)
  p.box(0,1.014,.25,1.405,.058,.356,oak)
  p.box(0,.082,.265,.401,.077,.199,iron)
  p.box(0,.076,.372,.083,.019,.013,old)
  p.box(0,.141,.277,.411,.018,.218,black)
  for(let i=0;i<4;i++)p.cyl(0,.168+.052*i,.377,.011,.011,.413,black,12,pi/2)
  // One pool of light for the whole bed. Leave the crust dark enough
  // to read the bars and the coloured slips in the evening.
  p.ball(0,.245,.319,.14,.069,.034,{gas:'#f0782c',burner:3})
  for(let i=-2;i<=2;i++){
    p.ball(i*.069,.22,.325,.052,.074,.046,i%2?'#ad411e':'#bd5323')
    p.ball(i*.058,.292,.283,.031,.048+.024*Math.cos(i*2),.033,'#e58839')
  }
  for(let i=0;i<16;i++){
    const u=i%6,j=Math.floor(i/6)
    p.box((u-2.5+.47*j)*.059,.18+.068*j,.299+.034*Math.cos(i*2),
      .061,.059,.082,u%2?black:iron,i*.76,.31*Math.cos(i),.43)
  }
  for(const k of sides){
    p.box(k*.482,.057,.453,.033,.052,.227,iron)
    turned(p,k*.482,.031,.551,brass,[[0,.032],[.028,.027],[.043,.017],[.071,.014],
      [.093,.026],[.107,.023],[.114,.008]])
    pipe(p,[[k*.482,.114,.351],[k*.482,.114,.551],[k*.433,.114,.563],
      [0,.114,.563]],.008,brass)
  }
  p.box(0,.058,.55,.966,.053,.023,iron)
  for(let i=-7;i<=7;i++)p.cyl(i*.06,.093,.562,.005,.005,.047,old,8)
  // Tongs hung from the jamb by the spring bow. Turn the blades in
  // towards one another just above the edge of the hearth.
  p.cyl(-.605,.705,.39,.011,.011,.132,old,12,0,pi/2)
  p.ball(-.605,.705,.456,.017,.017,.017,brass)
  for(const k of sides){
    const x=-.605+k*.022
    pipe(p,[[-.605,.716,.427],[x,.706,.427],[x,.673,.427],[-.605,.589,.43+k*.006],
      [x,.126,.46],[x,.091,.45],[-.605+k*.006,.072,.45]],.006,steel,[0,0,1])
    p.ball(x,.097,.455,.009,.017,.016,steel)
  }
  p.cyl(-.605,.589,.433,.011,.011,.031,brass,10,0,pi/2)
  // The back of the mantel glass is seated into the shallow breast.
  p.box(0,1.56,.178,1.092,.907,.062,nut)
  frame(p,0,1.56,.219,.952,.77,oak,.066)
  frame(p,0,1.56,.238,.94,.76,old,.017)
  p.box(0,1.56,.227,.938,.76,.017,material('iron','#8f9485'))
  clearPane(face(p,0,.38),0,1.56,.921,.744)
  for(const k of sides){
    const x=k*.523
    turned(p,x,1.043,.305,paper,[[0,.064],[.021,.068],[.028,.051],[.098,.077],
      [.119,.068],[.143,.045],[.175,.041],[.196,.048],[.201,.043]],22)
    for(const y of [.031,.15,.191])p.cyl(x,1.043+y,.305,y<.04?.056:.046,y<.04?.056:.046,.007,green,22)
  }
}

function lighting(p,top){
  // Short drops at the two ends. The glass, cage and key hang over
  // the table and window seat, away from the walk to the counter.
  for(const [x,d,y] of [[.342,.794,1.936],[0,7.198,1.956]]){
    const q=face(p,x,-d)
    q.cyl(0,(top+y)/2,0,.014,.014,top-y,old,12)
    q.ball(0,y,0,.161,.175,.161,{gas:'#ffe6b7',burner:3})
    shade(q,y,top)
  }
  for(const k of sides){
    const q=face(p,k*1.57,-7.529,-k*pi/2)
    picture(q,0,1.554,.005,k>0?1:3,.998,2.107)
  }
}

function hooks(p){
  p.box(0,1.666,.034,1.003,.113,.075,oak)
  umbrellas(face(p,0,-.069),.297,0,1)
  p.obstacle(.297,.281,.498,.362)
  for(const x of [-.376,0,.376]){
    p.cyl(x,1.666,.071,.038,.032,.028,old,12,0,pi/2)
    for(const k of sides)p.ball(x+k*.023,1.666,.09,.004,.004,.006,brass)
    pipe(p,[[x,1.666,.077],[x,1.686,.133],[x,1.759,.182],
      [x,1.786,.182]],.009,brass,[1,0,0])
    pipe(p,[[x,1.666,.077],[x,1.62,.113],[x,1.62,.141],
      [x,1.641,.151]],.008,old,[1,0,0])
    p.ball(x,1.786,.182,.016,.016,.016,nut)
    p.ball(x,1.641,.151,.012,.012,.012,brass)
  }
  // A stiff felt hat hung by its brim.
  const felt=material('paint','#35302b')
  p.cyl(0,1.605,.144,.157,.166,.011,felt,36,0,pi/2)
  p.cyl(0,1.605,.204,.103,.096,.114,felt,28,0,pi/2)
  p.ball(0,1.605,.254,.097,.097,.059,felt)
  p.cyl(0,1.605,.172,.106,.103,.036,black,28,0,pi/2)
  p.box(.093,1.655,.167,.022,.054,.038,black,0,-.51)
}

// A brush mat and a close-set brass edge at the change from flag to
// floorboard. Run the grain across the entrance, clear of the swing.
function mat(p){
  const fibre=material('wood','#896340')
  p.box(0,.003,0,.84,.006,.666,ebony)
  for(const k of sides){
    p.box(0,.006,k*.329,.844,.012,.016,old)
    p.box(k*.418,.006,0,.015,.012,.649,old)
    for(let i=-2;i<=2;i++)p.cyl(i*.186,.012,k*.329,.004,.004,.002,brass,8)
  }
  for(let j=-17;j<=17;j++){
    const z=j*.0183
    p.box(0,.008,z,.813,.006,.016,Math.abs(j)===14?ebony:fibre)
    for(const k of sides)p.box(k*.356,.011,z,.018,.002,.016,ebony)
  }
}

export function whiteHorseRoom(p,h){
  shell(p,h)
  mat(face(p,door,-.795))
  whiteHorseBar(face(p,1.06,-3.72,-pi/2))
  fireplace(face(p,-1.83,-4.385,pi/2),h)
  settle(face(p,.446,-.387,pi),1.839,false)
  hooks(face(p,-1.83,-1.96,pi/2))
  picture(face(p,-1.83,-3.074,pi/2),0,1.553,0,2,.958,2.107)
  for(const k of sides)settle(face(p,k*1.545,-7.54,-k*pi/2),1.869,true)
  snugTable(face(p,0,-7.54))
  eight(face(p,0,-8.66))
  lighting(p,h)
}
