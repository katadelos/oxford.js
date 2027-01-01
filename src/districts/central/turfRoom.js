// The arrangement of the window benches, games and gas fittings is
// conjectural. Keep the drops under the low ceiling above the tables
// and pewter counter, clear of the aisle.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {aleGlass,bottle} from '../../architecture/barStock.js'
import {tankard} from '../../architecture/innFittings.js'
import {picture} from '../../architecture/sittingRoom.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {brass,old,steel,black,elm,nut,ebony,finish,turned,pipe,frame,edge} from '../north/lambCabinet.js'
import {matchStand,changeDish,fireGoods} from '../north/eagleRoomDetails.js'

const oak=material('wood','#70442c'),deal=material('wood','#ab7b52')
const red=material('paint','#83402e'),green=material('paint','#305047'),ivory=material('paint','#efdfb9')
const height=.753

// A single long seat, free at the ends so that both places can be
// reached past the table. The rear bench has a higher back and crest.
function settle(p,high){
  const h=high?1.037:.714,w=1.184
  p.obstacle(0,-.032,w,.49)
  for(const x of [-.549,0,.549]){
    p.box(x,.216,0,.058,.432,.445,oak)
    p.box(x,h/2,-.249,.07,h,.07,oak)
    for(const y of [.1,.33])p.cyl(x,y,.224,.008,.008,.007,elm,10,0,pi/2)
  }
  p.box(0,.221,.175,w,.371,.042,ebony)
  p.box(0,.05,.182,w,.095,.072,nut)
  p.box(0,.379,.179,w,.083,.059,oak)
  for(const k of sides){
    p.box(0,.431,k*.113,w,.05,.222,deal)
    frame(p,.276*k,.214,.198,.411,.156,nut,.019)
    p.box(.276*k,.214,.203,.366,.128,.014,oak)
  }
  edge(p,0,.389,.223,w)
  const panel=h-.45
  p.box(0,h-.016,-.251,w+.034,.049,.113,oak)
  for(let i=-1;i<=1;i++){
    const a=i*.368
    p.box(a,.447+panel/2,-.261,.361,panel,.044,oak)
    frame(p,a,.431+panel/2,-.238,.27,panel-.11,elm,.018)
  }
}

function table(p,w){
  p.obstacle(0,0,w,.596)
  for(let i=-1;i<=1;i++)p.box(0,height-.021,i*.199,w,.042,.197,i?deal:elm)
  for(const k of sides){
    p.box(0,.693,k*.279,w-.06,.045,.025,nut)
    p.box(k*(w/2-.02),.693,0,.035,.045,.584,nut)
    const a=k*.311
    p.box(a,.676,0,.076,.072,.545,oak)
    for(const j of sides){
      p.cyl(a,height,j*.174,.006,.006,.002,oak,8)
      pipe(p,[[a,.15,j*.024],[a,.096,j*.104],[a,.042,j*.237],[a,.029,j*.214]],
        .023,black,[1,0,0])
      pipe(p,[[a,.522,0],[a,.602,j*.116],[a,.612,j*.219],[a,.642,j*.219]],
        .02,black,[1,0,0])
      p.cyl(a,.019,j*.219,.039,.036,.038,black,14)
    }
    turned(p,a,.082,0,black,[[0,.026],[.057,.053],[.069,.055],[.087,.038],[.105,.028],
      [.342,.022],[.369,.039],[.385,.039],[.425,.028],[.493,.049],[.559,.056]])
  }
  p.cyl(0,.21,0,.014,.014,.662,black,10,pi/2)
  for(const x of [-.35,.35])p.cyl(x,.21,0,.022,.022,.034,black,6,pi/2)
}

// Windsor stick back. The hoop springs from the rear legs, leaving a
// hand's breadth between spindles at the broadest part of the bow.
function chair(p){
  p.obstacle(0,0,.447,.428)
  p.box(0,.432,0,.445,.048,.422,deal)
  for(const k of sides){
    p.box(0,.377,k*.155,.368,.069,.037,oak)
    p.box(k*.168,.372,0,.038,.073,.34,oak)
    p.cyl(k*.17,.182,0,.014,.014,.338,oak,12,0,pi/2)
    for(const j of sides)turned(p,k*.17,0,j*.162,oak,[[0,.022],[.028,.023],[.109,.014],
      [.17,.021],[.244,.018],[.31,.027],[.332,.022],[.406,.022]],12)
  }
  p.cyl(0,.176,0,.013,.013,.35,nut,12,pi/2)
  const bow=[]
  for(let i=0;i<=18;i++){
    const a=i*pi/18
    bow.push([-.196*Math.cos(a),.741+.207*Math.sin(a),-.223])
  }
  pipe(p,[[-.168,.424,-.167],...bow,[.168,.424,-.167]],.022,oak,[0,0,1])
  for(let j=-2;j<=2;j++){
    const a=j*.052
    p.beam(a,.443,-.137,a*1.22,.741+.207*Math.sqrt(1-(a*1.22/.196)**2),-.223,.018,nut)
  }
}

function stool(p){
  p.obstacle(0,0,.374,.374)
  turned(p,0,.665,0,oak,[[0,.127],[.017,.168],[.028,.154],[.041,.186],[.067,.189],[.078,.17]],28)
  p.cyl(0,.736,0,.158,.162,.014,red,28)
  for(let i=0;i<4;i++){
    const leg=face(p,0,0,pi/2*i+pi/4)
    leg.beam(0,.019,.197,0,.675,.117,.036,nut)
    for(const [y,r] of [[.03,.196],[.259,.168],[.571,.131]]){
      leg.ball(0,y,r,.03,.039,.03,oak)
      leg.cyl(0,y-.029,r,.026,.026,.009,elm,12)
    }
    leg.cyl(0,.013,.197,.029,.032,.026,black,12)
  }
  const band=Array.from({length:33},(_,j)=>[.17*Math.cos(j*pi/16),.246,.17*Math.sin(j*pi/16)])
  pipe(p,band,.012,old)
}

export function furnish(f,east){
  for(const k of sides){
    settle(face(f,k*1.75,-.78,pi),false)
    settle(face(f,k*1.75,-10.84),true)
    table(face(f,k*1.75,-1.43),1.056)
    table(face(f,k*1.75,-10.17),1.12)
    chair(face(f,k*1.75,-9.5,pi))
  }
  tables(f)
  fire(face(east,.244,0))
  pegs(face(f,0,-11.275))
  for(const k of sides){
    lamp(f,k*1.75,1.43,1.78)
    lamp(f,k*1.75,10.17,1.795)
  }
  for(const d of [3.85,6.783])lamp(f,-1.305,d,1.879)
  for(const d of [3.804,6.82])stool(face(f,-.708,-d))
}

// A small register grate between the side entry and the two-light
// window. The edge tiles turn into the reveal, with a brass fender
// standing clear so the ash pan can be pulled out.
function fire(p){
  const slip=material('tile','#396456'),stone=material('ashlar','#b28e69')
  const wash=material('render','#ceac81')
  p.obstacle(0,.361,1.212,.722)
  p.box(0,1.022,.163,1.184,2.044,.326,wash)
  const q=face(p,0,.173)
  q.box(0,.016,.36,1.212,.032,.54,material('slate','#434240'))
  q.box(0,.437,.165,.846,.811,.029,black)
  for(const k of sides){
    q.box(k*.505,.463,.211,.171,.857,.153,oak)
    for(const y of [.105,.834])q.box(k*.505,y,.219,.19,.135,.183,nut)
    q.box(k*.505,.468,.292,.107,.584,.026,deal)
    for(let j=-1;j<=1;j++)q.box(k*.505+j*.033,.469,.309,.015,.553,.013,nut)
    q.box(k*.312,.435,.217,.207,.789,.121,black)
    for(let j=0;j<6;j++){
      const y=.106+.122*j
      q.box(k*.31,y,.277,.152,.119,.014,slip)
      q.box(k*.31,y,.286,.066,.066,.005,ivory,0,pi/4)
      q.box(k*.31,y,.289,.043,.043,.006,red,0,pi/4)
    }
    q.box(k*.191,.242,.337,.025,.332,.032,black)
    q.ball(k*.191,.413,.337,.024,.024,.024,brass)
  }
  q.box(0,.826,.231,.862,.165,.19,black)
  // Shallow segmental hood with a rolled lip and folded ribs.
  for(let j=-9;j<=9;j++){
    const x=j*.026,y=.611-.122*(j/9)**2
    q.box(x,(y+.816)/2,.247,.027,.816-y,.139,black)
    q.ball(x,y,.316,.018,.018,.017,steel)
  }
  for(let i=-3;i<=3;i++)q.beam(i*.058,.741,.321,i*.041,.636,.321,.011,steel)
  q.box(0,.918,.255,1.192,.047,.206,nut)
  edge(q,0,.931,.326,1.208)
  q.box(0,.996,.273,1.231,.058,.304,oak)
  q.box(0,1.513,.157,1.178,.924,.03,stone)
  picture(q,0,1.574,.166,2,.647,1.93)
  q.box(0,1.937,.182,1.2,.057,.066,ebony)
  q.box(0,.082,.247,.358,.083,.196,black)
  q.cyl(0,.088,.369,.016,.013,.053,brass,12,0,pi/2)
  q.box(0,.145,.248,.394,.034,.2,black)
  for(let i=0;i<4;i++)q.box(0,.187+i*.049,.345,.374,.018,.024,steel)
  for(let i=-3;i<=3;i++){
    const x=.048*i
    q.ball(x,.231,.292,.045,.067,.041,i?'#b64823':{gas:'#ff8131',burner:3})
    for(let j=0;j<3;j++)q.box(x,.183+.054*j,.244+.067*((i+j+4)%2),
      .056,.05,.058,i%3?black:'#53332b',.44*i,.42*j,.23*i)
    if(i%2)q.ball(x,.302+.021*Math.sin(4*i),.258,.02,.053,.018,'#d36b28')
  }
  fireGoods(q,true)
}

// In a low room the gas cock and short drop fit between the joists.
// Four wires carry an opal globe with a rolled gallery and bottom nut.
function lamp(f,x,d,y){
  const p=face(f,x,-d)
  turned(p,0,2.109,0,old,[[0,.02],[.034,.034],[.046,.049],[.056,.087],[.064,.087],[.081,.054],[.136,.052]])
  p.cyl(0,(2.15+y)/2,0,.013,.013,2.15-y,old,12)
  p.cyl(.043,y+.235,0,.011,.011,.093,brass,10,pi/2)
  p.ball(.086,y+.235,0,.009,.034,.019,ebony)
  turned(p,0,y+.108,0,brass,[[0,.108],[.011,.115],[.019,.108],[.035,.084],[.052,.045],[.069,.032],[.088,.04],[.107,.016]])
  p.ball(0,y,0,.139,.145,.139,{gas:'#ffe0a1',burner:3})
  for(let j=0;j<4;j++){
    const q=face(p,0,0,pi*j/2)
    pipe(q,[[0,y-.142,.038],[0,y-.083,.123],[0,y,.146],[0,y+.072,.126],[0,y+.124,.104]],
      .004,old,[1,0,0])
    q.ball(0,y+.121,.112,.008,.008,.008,brass)
  }
  turned(p,0,y-.185,0,brass,[[0,.011],[.019,.019],[.034,.046],[.046,.048]])
}

// Five by twelve pairs of alternating peg holes down a cribbage board.
// Leave the two trailing pegs in place behind their partners.
function cribbage(p){
  p.box(0,.012,0,.294,.024,.092,nut)
  p.box(0,.025,0,.289,.005,.086,deal)
  for(const k of sides){
    for(let i=0;i<30;i++){
      const x=-.118+i*.007+Math.floor(i/5)*.007
      for(const r of [.013,.032])p.cyl(x,.028,k*r,.0019,.0019,.001,ebony,8)
      if(i===(k>0?23:17)||i===(k>0?18:15)){
        p.cyl(x,.04,k*.032,.0024,.0018,.026,k>0?black:ivory,8)
        p.ball(x,.053,k*.032,.003,.004,.003,k>0?black:ivory)
      }
    }
    p.box(0,.028,k*.022,.272,.001,.0015,red)
  }
  for(let i=0;i<4;i++){
    const g=placed(p,.093-i*.015,.117+i*.004,i*.166,.002+i*.0016)
    g.box(0,0,0,.056,.0016,.089,ivory)
    g.box(0,.001,0,.049,.0006,.081,green)
    for(let j=-2;j<=2;j++)g.box(0,.0015,j*.014,.008,.0005,.008,ivory,pi/4)
  }
  for(let i=0;i<3;i++){
    const g=placed(p,-.081+.026*i,-.118+.006*i,-.125*i,.001+i*.0018)
    g.box(0,0,0,.056,.0016,.089,ivory)
    for(const k of sides)g.box(-.014*k,.0011,.027*k,.009,.0006,.009,red,pi/4)
    if(i)g.box(0,.0011,0,.01,.0006,.01,red,pi/4)
  }
}

function tables(f){
  const a=placed(f,-1.75,-10.17,-.147,height)
  cribbage(a)
  aleGlass(a,.354,0,.045,.51)
  tankard(a,-.368,0,-.112,true,2.61)
  changeDish(a,-.252,0,.157)
  const b=placed(f,1.75,-10.17,.08,height)
  bottle(b,.271,0,-.153,0,'beer')
  aleGlass(b,.328,0,.086,.238)
  matchStand(b,-.146,0,-.127)
  const g=placed(b,-.057,.106,-.286,.01)
  g.box(0,0,0,.184,.019,.247,ebony)
  g.box(0,.012,0,.176,.008,.239,ivory)
  tradePrint(g,'book',0,.017,0,.173,.237,1,{pitch:-pi/2})
  const t=placed(f,-1.75,-1.43,-.08,height)
  tankard(t,.284,0,.056,true,.46)
  matchStand(t,-.087,0,-.072)
  aleGlass(t,-.326,0,.148,.6)
  const q=placed(f,1.75,-1.43,.119,height)
  changeDish(q,.134,0,-.044)
  tankard(q,-.244,0,.16,false,.307)
}

// The hooks stand in the unlit strip between the window and the print.
// Weave the straw brim in the plane of the wall, letting it tilt away
// at the foot so the top of the crown can rest against the hook.
function pegs(p){
  p.box(0,1.626,.023,1.386,.163,.051,oak)
  for(const y of [1.531,1.685])edge(p,0,y,.045,1.412)
  for(let j=-1;j<=1;j++){
    const g=face(p,j*.481,.051)
    g.box(0,1.626,.003,.058,.104,.01,old)
    for(const k of sides)g.cyl(0,1.626+k*.038,.011,.005,.005,.006,brass,8,0,pi/2)
    pipe(g,[[0,1.604,.008],[0,1.586,.085],[0,1.602,.102],[0,1.63,.104]],.009,old,[1,0,0])
    pipe(g,[[0,1.638,.009],[0,1.692,.094],[0,1.734,.109]],.011,old,[1,0,0])
    g.ball(0,1.735,.11,.018,.022,.019,brass)
  }
  const rim=(z,r)=>samples(38,t=>{
    const a=2*t*pi,b=r*Math.sin(a)
    return [.481+r*.91*Math.cos(a),1.631+b+.123*z,.102+z-.123*b]
  },true)
  const straw=material('wood','#d5ad68')
  loft(p,finish(straw),[rim(0,.174),rim(.008,.176),rim(.013,.113),rim(.104,.109),
    rim(.111,.105),rim(.113,.034)],{range:65,caps:true})
  for(let i=0;i<6;i++){
    const r=.116+i*.01
    loft(p,finish(deal),[rim(.016,r),rim(.015,r+.002)],{range:65})
  }
  loft(p,finish(green),[rim(.014,.114),rim(.057,.112)],{range:65})
  loft(p,finish(ivory),[rim(.028,.114),rim(.04,.114)],{range:65})
  // A folded wool muffler hangs behind the other peg.
  const row=(y,z,x)=>samples(15,t=>[x+.138*(t-.5),y+.015*t,z+.008*Math.sin(t*6*pi)])
  const folds=[row(.765,.097,-.497),row(1.404,.114,-.508),row(1.706,.147,-.481),
    row(1.739,.184,-.481),row(1.695,.204,-.48),row(1.253,.175,-.437),
    row(1.054,.189,-.41),row(1.021,.19,-.402),row(.999,.191,-.397),row(.982,.192,-.394)]
  for(let i=1;i<folds.length;i++)
    loft(p,finish(i===7||i===9?ivory:red),folds.slice(i-1,i+1),{closed:false,range:65})
  for(const [x,y,z] of folds.at(-1))p.beam(x,y,z,x+.009,y-.041,z+.002,.004,ivory)
}
