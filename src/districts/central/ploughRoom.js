// Low window seats and two high stools in the front room. Fit the
// smaller tables between seated neighbours so the central aisle and
// the way in from St Michael’s Street stay clear. See town/plough.rs.
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {rosette} from '../../architecture/ornament/relief.js'
import {panel} from '../../architecture/craft/oak.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {tankard} from '../../architecture/innFittings.js'
import {aleGlass,whisky,bottle} from '../../architecture/barStock.js'
import {umbrellas} from '../../architecture/drapery.js'
import {brass,old,black,steel,nut,ebony,elm,edge,frame,turned,pipe,finish} from '../north/lambCabinet.js'
import {matchStand,fireGoods} from '../north/eagleRoomDetails.js'

const oxblood=material('paint','#6e2527'),oak=material('wood','#5f3827')
const enamel=material('tile','#244760'),ivory=material('paint','#edd7ab')

function bench(p,w){
  p.obstacle(0,-.023,w,.531)
  p.box(0,.205,-.038,w,.41,.387,oak)
  p.box(0,.057,.157,w,.114,.056,ebony)
  p.box(0,.39,0,w,.062,.492,nut)
  edge(p,0,.383,.232,w,elm)
  for(let i=-1;i<=1;i++){
    const x=w*i/3
    panel(placed(p,x,.165,0,.079),{width:w/3,height:.293,colour:ebony})
    p.box(x,.437,0,w/3-.004,.038,.461,oxblood)
    for(let j=-5;j<=5;j++)p.ball(x+j*w/36,.433,.231,.005,.005,.004,brass)
  }
  p.box(0,.556,-.227,w,.261,.048,oak)
  p.box(0,.567,-.191,w-.115,.168,.026,oxblood)
  p.box(0,.667,-.232,w+.018,.054,.114,nut)
  edge(p,0,.644,-.194,w,elm)
  for(const k of sides){
    const x=k*(w/2-.028)
    p.box(x,.526,-.208,.061,.288,.087,oak)
    p.box(x,.634,-.017,.069,.047,.417,nut)
    p.ball(x,.634,.193,.035,.024,.028,nut)
    turned(p,x,.454,.139,elm,[[0,.026],[.038,.026],[.067,.015],[.12,.013],[.139,.026],[.162,.023]])
  }
}

function stool(p){
  p.obstacle(0,0,.378,.378)
  turned(p,0,0,0,black,[[0,.161],[.019,.161],[.046,.128],[.079,.068],[.113,.061],
    [.129,.078],[.148,.046],[.215,.065],[.249,.054],[.27,.038],[.552,.034],[.626,.122],[.64,.151]])
  for(let i=0;i<4;i++){
    const q=face(p,0,0,i*pi/2)
    q.beam(0,.184,.022,0,.262,.189,.016,old)
    q.cyl(0,.018,.132,.012,.012,.025,brass,6)
  }
  pipe(p,samples(32,t=>[.19*Math.cos(t*2*pi),.262,.19*Math.sin(t*2*pi)]),.012,brass)
  turned(p,0,.631,0,nut,[[0,.147],[.021,.179],[.032,.179],[.044,.169],[.054,.187]],24)
  turned(p,0,.685,0,oxblood,[[0,.182],[.029,.188],[.045,.184],[.058,.151]],28)
  for(let i=0;i<24;i++)p.ball(.187*Math.cos(i*pi/12),.702,.187*Math.sin(i*pi/12),.006,.006,.006,brass)
}

function chair(p){
  p.obstacle(0,0,.438,.438)
  p.box(0,.437,0,.438,.038,.409,nut)
  for(const k of sides){
    const x=k*.177
    p.box(x,.432,-.178,.033,.864,.036,oak)
    p.box(x,.381,0,.035,.08,.367,oak)
    p.box(0,.381,x,.342,.071,.032,oak)
    p.cyl(x,.173,0,.013,.013,.352,nut,10,0,pi/2)
    turned(p,x,0,.169,nut,[[0,.021],[.026,.023],[.067,.015],[.144,.024],[.206,.023],
      [.23,.032],[.254,.018],[.337,.022],[.347,.028],[.395,.023]])
  }
  p.cyl(0,.175,0,.014,.014,.361,nut,12,pi/2)
  const arch=samples(20,t=>[-.177*Math.cos(pi*t),.858+.112*Math.sin(pi*t),-.178])
  pipe(p,arch,.021,oak,[0,0,1])
  for(let j=-2;j<=2;j++){
    const x=j*.058
    turned(p,x,.45,-.178,elm,[[0,.013],[.078,.011],[.132,.019],[.172,.011],[.199,.014],
      [.213,.01],[.408+.112*Math.sqrt(1-(x/.177)**2),.009]])
  }
}

// Small cast tripod tables with a square rim over the three webs.
function table(p,w,d){
  p.obstacle(0,0,w,d)
  p.box(0,.721,0,w-.03,.036,d-.03,ebony)
  p.box(0,.741,0,w,.018,d,nut)
  for(const k of sides){
    p.box(0,.73,k*(d/2-.009),w,.012,.016,elm)
    p.box(k*(w/2-.009),.73,0,.016,.012,d-.032,elm)
  }
  turned(p,0,.041,0,black,[[0,.074],[.091,.058],[.111,.069],[.135,.046],[.197,.043],
    [.214,.058],[.228,.057],[.241,.04],[.507,.034],[.536,.052],[.554,.041],[.648,.149],[.664,.166]])
  for(let i=0;i<3;i++){
    const leg=face(p,0,0,i*2*pi/3)
    pipe(leg,[[0,.192,.04],[0,.161,.106],[0,.067,.169],[0,.034,.229]],.024,black,[1,0,0])
    pipe(leg,[[0,.148,.025],[0,.083,.091],[0,.089,.115],[0,.106,.108]],.011,black,[1,0,0])
    leg.cyl(0,.021,.221,.026,.034,.042,black,10)
    leg.beam(0,.561,.035,0,.691,.231,.025,black)
  }
}

// Cribbage board. Two streets of thirty holes counted off in fives,
// the trailing peg left in the last score. A short cut pack beside it.
function crib(p){
  p.box(0,.009,0,.287,.018,.089,oak)
  p.box(0,.019,0,.28,.004,.082,ivory)
  for(const k of sides){
    for(let i=0;i<30;i++){
      const x=(i-14.5)*.008+(Math.floor(i/5)-2.5)*.005
      for(const j of sides){
        const z=.021*k+.008*j
        p.cyl(x,.021,z,.0017,.0017,.002,ebony,8)
        if(j===1&&(i===18+k*3||i===13+k))
          turned(p,x,.021,z,k>0?oxblood:ebony,[[0,.0016],[.006,.0016],[.009,.003],[.019,.002]],8)
      }
    }
    for(const j of sides)p.box(.135*k,.021,.021*j,.002,.002,.036,nut)
    const q=face(p,k*.043,-.103,.11*k)
    for(let i=0;i<6;i++)q.box(0,.001+i*.002,0,.057,.00185,.091,i%2?ivory:'#cbb48b')
    q.box(0,.012,0,.051,.001,.084,oxblood)
    for(const j of sides)for(let i=-2;i<=2;i++)q.box(.011*j,.013,.014*i,.008,.001,.008,ivory,pi/4)
  }
}

function mantel(p){
  p.obstacle(0,.41,1.69,.82)
  p.box(0,1.37,.13,1.69,2.74,.261,oak)
  p.box(0,.015,.533,1.636,.03,.587,material('slate','#534d46'))
  for(let j=-1;j<=1;j++){
    panel(placed(p,j*.524,.294,0,1.416),{width:.524,height:1.023,style:'raised',colour:ebony})
    rosette(p,{x:j*.524,y:1.89,z:.335,size:j?.173:.218,petals:6,colour:elm})
    panel(placed(p,j*.524,.323,0,1.062),{width:.524,height:.263,colour:nut})
  }
  for(const [y,w,d] of [[1.048,1.659,.482],[1.377,1.749,.529],[2.471,1.71,.416],[2.541,1.752,.449]]){
    p.box(0,y,d/2,w,.059,d,nut)
    edge(p,0,y-.033,d-.015,w,elm)
  }
  for(const k of sides){
    const x=.692*k
    p.box(x,.528,.336,.256,1.011,.145,ebony)
    for(const y of [.13,.942])p.box(x,y,.417,.244,.153,.161,nut)
    turned(p,x,.205,.425,nut,[[0,.103],[.044,.103],[.078,.063],[.212,.058],[.261,.073],
      [.293,.067],[.329,.097],[.381,.09],[.419,.044],[.593,.051],[.627,.088],[.668,.092]])
    p.box(.794*k,1.859,.31,.091,1.222,.126,oak)
    p.box(k*.481,.527,.322,.176,.994,.136,oak)
  }
  const g=face(p,0,.123)
  g.box(0,.491,.172,.81,.937,.049,black)
  const arch=samples(20,t=>[-.215*Math.cos(t*pi),.538+.212*Math.sin(t*pi)])
  loft(g,finish(black),[.19,.289].map(z=>[...arch,[.215,.829],[-.215,.829]].map(([x,y])=>[x,y,z])),
    {smooth:false,caps:true,range:95})
  pipe(g,[[-.215,.031,.289],...arch.map(([x,y])=>[x,y,.289]),[.215,.031,.289]],.014,steel,[0,0,1])
  for(const k of sides){
    const x=k*.309
    g.box(x,.422,.217,.19,.788,.12,black)
    frame(g,x,.411,.274,.158,.751,old,.012)
    for(let j=0;j<6;j++){
      const y=.106+j*.122
      g.box(x,y,.276,.148,.119,.016,enamel)
      g.box(x,y,.285,.067,.067,.003,ivory,0,pi/4)
    }
    g.box(k*.189,.223,.337,.023,.299,.025,black)
    g.ball(k*.189,.384,.337,.024,.027,.024,brass)
  }
  g.box(0,.866,.235,.856,.101,.164,black)
  g.box(0,.969,.218,1.254,.11,.212,oak)
  g.box(0,.064,.26,.357,.061,.193,black)
  g.box(0,.131,.26,.387,.025,.185,steel)
  for(let j=0;j<4;j++)g.box(0,.172+.054*j,.343,.372,.014,.017,black)
  for(let j=0;j<7;j++){
    const x=.051*(j-3)
    g.ball(x,.219,.298,.037,.072,.032,j===3?{gas:'#ff7c2d'}:'#c65120')
    g.box(x,.284+.02*Math.sin(j),.273,.082,.089,.086,j%2?black:'#533728',.22*j,.4*j)
    if(j%2)g.ball(x,.337,.258,.022,.052,.017,j===1?{gas:'#ffb43d'}:'#db7e28')
  }
  fireGoods(g,true)
  // A pair of turned lustre jugs. Keep the handles off the raised
  // panels and return the narrow slip round the inner edge of the lip.
  for(const k of sides){
    const q=placed(p,k*.544,.435,0,1.407)
    turned(q,0,0,0,enamel,[[0,.056],[.011,.062],[.027,.046],[.063,.065],[.109,.074],
      [.136,.068],[.166,.043],[.19,.034],[.209,.041],[.228,.049],[.228,.042],[.194,.028],[.152,.033]])
    for(const [h,r] of [[.039,.054],[.133,.071],[.182,.038],[.22,.047]])q.cyl(0,h,0,r,r,.005,ivory,24)
    pipe(q,[[k*.038,.187,0],[k*.081,.209,0],[k*.105,.186,0],[k*.095,.131,0],[k*.062,.1,0]],.009,enamel,[0,0,1])
  }
}

function pegs(g){
  umbrellas(face(g,0,-.074),.814,0,2)
  g.obstacle(.814,.276,.498,.362)
  // A felt bowler hangs by the inside of the crown. Bend the brim
  // up at the ears and bind the outer edge with a narrow ribbon.
  const ring=(w,h,z)=>samples(36,t=>{
    const a=t*2*pi,s=Math.sin(a),c=Math.cos(a)
    return [-.43+w*s,1.766+h*c,z+.026*s*s]
  },true)
  const felt=finish('#343031'),silk=finish('#1c1817')
  loft(g,felt,[ring(.092,.107,.142),ring(.143,.17,.12),ring(.149,.174,.126),
    ring(.147,.173,.131),ring(.095,.111,.157),ring(.094,.11,.195),ring(.09,.102,.217),
    ring(.072,.087,.243),ring(.04,.047,.26),ring(.015,.016,.267)],{range:95,caps:true})
  loft(g,silk,[ring(.15,.174,.124),ring(.15,.175,.131)],{range:95})
  loft(g,silk,[ring(.097,.112,.157),ring(.096,.111,.183)],{range:95})
  for(const k of sides)g.box(-.347,1.766+.019*k,.2,.016,.038,.012,ebony,0,-.13*k)
  g.box(-.348,1.766,.208,.019,.012,.009,ebony)
  g.box(0,1.741,.052,2.178,.173,.103,oak)
  edge(g,0,1.804,.091,2.196)
  for(let j=-2;j<=2;j++){
    const x=j*.43
    g.box(x,1.723,.109,.058,.096,.019,old)
    pipe(g,[[x,1.742,.108],[x,1.805,.21],[x,1.853,.227]],.013,brass,[1,0,0])
    g.ball(x,1.855,.228,.023,.027,.023,ebony)
    pipe(g,[[x,1.692,.112],[x,1.667,.176],[x,1.697,.195]],.009,brass,[1,0,0])
  }
}

export function furnish(p){
  for(const d of [3.204,6.397])stool(face(p,-.268,-d))
  bench(face(p,.71,-.59,pi),1.948)
  const front=face(p,.71,-1.24)
  table(front,.52,.68)
  tankard(front,-.136,.75,.117,true,.41)
  matchStand(front,.059,.75,-.183)
  for(const d of [4.48,7.92]){
    bench(face(p,1.87,-d,-pi/2),1.94)
    const q=face(p,1.21,-d)
    table(q,.72,.54)
    aleGlass(q,.214,.75,.158,.53)
    if(d===7.92){
      whisky(q,.202,.75,-.14,.22)
      crib(placed(q,-.073,.048,.137,.75))
    }else{
      bottle(q,-.186,.75,-.153,2,'beer')
      matchStand(q,-.134,.75,.153)
    }
  }
  const rear=face(p,-.72,-10.95)
  table(rear,.746,.792)
  for(const k of sides)chair(face(rear,k*.72,0,-k*pi/2))
  matchStand(rear,0,.75,.252)
  tankard(rear,-.22,.75,-.171,true,.62)
  aleGlass(rear,.208,.75,.068,.267)
  mantel(face(p,-2.46,-8.26,pi/2))
  pegs(face(p,-2.46,-10.76,pi/2))
}
