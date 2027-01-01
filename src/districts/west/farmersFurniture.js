// Fitted seats and the two fires are inferred from the lights, the two
// end stacks and the short headroom under the jettied floor. The cribbage
// game and personal effects are staged, with no proposed owner or maker.
import {placed,retain} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {picture} from '../../architecture/sittingRoom.js'
import {scroll,ironBar} from '../../architecture/craft/wrought.js'
import {carving} from '../../architecture/ornament/relief.js'
import {clearPane,bottleGlass} from '../../architecture/plateGlass.js'
import {umbrellas} from '../../architecture/drapery.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {tankard} from '../../architecture/innFittings.js'
import {aleGlass,whisky,bottle} from '../../architecture/barStock.js'
import {brass,old,steel,black,elm,nut,ebony,pipe,turned,frame,edge} from '../north/lambCabinet.js'
import {matchStand,fireGoods} from '../north/eagleRoomDetails.js'

const green=material('paint','#305448'),ivory=material('paint','#ead8b0')
const russet=material('wood','#864c2b'),chocolate=material('wood','#512f20')
const plaster=material('render','#d9b88e'),slate=material('slate','#514e47')
const iron=material('iron','#242526'),cream='#f0ddba'

// The low bench cap sits just under the board of the tap window.
// The turned arm rests on a shoulder at the front of the box seat.
function settle(p,parlour){
  const length=1.83,paint=parlour?green:chocolate
  p.obstacle(0,.253,length,.506)
  p.box(0,.226,.238,length,.388,.441,paint)
  p.box(0,.284,.041,length,.568,.082,paint)
  p.box(0,.551,.044,length,.033,.091,nut)
  p.box(0,.063,.463,length,.121,.035,ebony)
  for(let i=-1;i<=1;i++){
    const x=i*.576
    p.box(x,.267,.461,.509,.232,.031,parlour?'#436554':russet)
    frame(p,x,.267,.48,.492,.214,nut,.016)
    for(const k of sides)p.ball(x+k*.224,.264,.481,.007,.007,.004,old)
  }
  for(let j=0;j<3;j++)p.box(0,.434,.157+.139*j,length,.042,.137,russet)
  edge(p,0,.404,.497,length,nut)
  for(const k of sides){
    const x=k*(length/2-.042)
    turned(p,x,.445,.435,nut,[[0,.041],[.029,.041],[.048,.029],[.113,.022],
      [.169,.038],[.186,.032],[.211,.043]])
    p.box(x,.66,.283,.088,.05,.435,nut)
    p.box(x,.563,.076,.075,.195,.09,chocolate)
    p.ball(x,.665,.493,.044,.027,.037,russet)
    p.cyl(x,.688,.436,.011,.011,.009,brass,12)
  }
}

// Bifurcated iron feet return under the turned pedestal. A shallow
// rolled rim gives the elbow a smooth edge on the small circular top.
function pedestal(p,r){
  p.obstacle(0,0,2*r,2*r)
  for(let j=0;j<3;j++){
    const q=face(p,0,0,2*j*pi/3)
    q.beam(0,.22,.03,0,.048,r-.038,.029,iron)
    q.beam(0,.087,.033,0,.056,r-.041,.018,iron)
    q.cyl(0,.033,r-.036,.02,.035,.066,black,12)
    q.ball(0,.067,r-.036,.024,.018,.025,iron)
    q.beam(0,.534,.023,0,.677,r*.64,.021,black)
  }
  turned(p,0,0,0,black,[[.058,.048],[.077,.062],[.09,.061],[.107,.043],[.149,.039],
    [.178,.056],[.212,.051],[.278,.032],[.534,.029],[.564,.043],[.601,.037],[.675,.089],[.69,.092]])
  for(const y of [.235,.552])p.cyl(0,y,0,.046,.046,.008,old,20)
  turned(p,0,0,0,nut,[[.675,r-.064],[.685,r-.043],[.701,r-.037],[.707,r-.012],
    [.714,r-.003],[.728,r],[.738,r-.004],[.744,r-.012]],40)
  p.cyl(0,.744,0,r-.018,r-.018,.002,russet,40)
}

function stool(f){
  f.obstacle(0,0,.338,.338)
  turned(f,0,0,0,russet,[[.404,.139],[.417,.166],[.437,.169],[.452,.161],[.455,.149]],24)
  for(const k of sides)for(const j of sides){
    f.beam(k*.135,.013,j*.135,k*.093,.422,j*.093,.036,nut)
    f.ball(k*.135,.021,j*.135,.024,.021,.024,ebony)
    f.cyl(k*.113,.218,j*.113,.023,.023,.049,chocolate,10)
    f.cyl(k*.09,.455,j*.09,.011,.011,.002,elm,10)
  }
  for(const k of sides){
    f.cyl(0,.173,k*.119,.012,.012,.247,nut,10,pi/2)
    f.cyl(k*.111,.242,0,.012,.012,.224,nut,10,0,pi/2)
  }
}

// Four tracks, six groups of five. Both colours have a last and a
// current peg. Leave the other half of the little table for the cut.
function cribbage(p){
  const board=face(p,0,-.103,-.066)
  board.box(0,.008,0,.312,.016,.081,ebony)
  board.box(0,.018,0,.303,.005,.074,elm)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.047
    for(const k of sides){
      board.box(x,.021,k*.018,.044,.001,.025,i%2?cream:'#ba8957')
      for(let j=0;j<2;j++)for(let n=-2;n<=2;n++){
        const u=x+n*.008,z=k*(.012+j*.012)
        board.cyl(u,.022,z,.002,.002,.0014,black,8)
        if(j===0&&i===4&&(n===k||n===-2)){
          board.cyl(u,.031,z,.0029,.0019,.022,k<0?ebony:ivory,10)
          board.ball(u,.043,z,.0036,.004,.0036,k<0?ebony:ivory)
        }
      }
    }
  }
  const card=(x,z,y,yaw,n)=>{
    const q=placed(p,x,z,yaw,y)
    q.box(0,0,0,.059,.001,.089,cream)
    if(n===0){
      q.box(0,.0007,0,.054,.0005,.084,'#93352b')
      for(let i=-3;i<=3;i++)q.box(0,.001,.01*i,.052,.0005,.001,ivory)
    }else for(const k of sides){
      q.box(.019*k,.0007,.033*k,.006,.0005,.006,n===2?'#a42718':black,pi/4)
      q.box(.011*k,.0007,.018*k,.009,.0005,.009,n===2?'#a42718':black,pi/4)
      if(n===4)q.box(-.011*k,.0007,.018*k,.009,.0005,.009,black,pi/4)
    }
  }
  p.box(-.096,.006,.034,.059,.012,.089,ivory,.25)
  card(-.096,.034,.013,.25,0)
  card(-.022,.014,.001,-.57,2)
  card(.017,.023,.003,.18,4)
  card(.091,.017,.001,-.135,0)
  card(.1,.021,.003,-.046,0)
}

function lamps(f){
  // The low jets hang above tables and the two ends of the counter.
  // A cock just below the stem feeds the gallery behind the opal bowl.
  for(const [x,d,h] of [[-3.02,1.02,1.796],[3.02,1.02,1.815],[-3.11,4.16,1.756],
    [-1.54,3.236,1.899],[1.26,3.236,1.899]]){
    const p=face(f,x,-d)
    p.cyl(0,2.149,0,.072,.042,.096,old,18)
    p.cyl(0,(2.11+h+.125)/2,0,.011,.011,2.11-h-.125,brass,10)
    p.cyl(.035,h+.186,0,.012,.012,.08,brass,10,pi/2)
    p.ball(.076,h+.186,0,.012,.032,.014,ebony)
    turned(p,0,h,0,old,[[.069,.108],[.084,.112],[.099,.081],[.118,.044],
      [.145,.036],[.151,.041],[.16,.026],[.171,.018],[.198,.016]],24)
    p.ball(0,h,0,.124,.116,.124,{gas:'#ffe3a6',burner:3})
    for(let j=0;j<4;j++){
      const q=face(p,0,0,j*pi/2)
      pipe(q,[[0,h-.109,.043],[0,h-.07,.107],[0,h,.126],[0,h+.044,.121],[0,h+.081,.094]],
        .0035,brass,[1,0,0])
      q.ball(0,h+.08,.111,.009,.009,.009,brass)
    }
    turned(p,0,h-.159,0,brass,[[0,.008],[.012,.018],[.025,.011],[.043,.049],[.053,.051]])
  }
}

function fire(p){
  // A small tiled register with a pressed hood, spill jar, ash pan,
  // iron fender and a little light caught between the bars of the grate.
  p.obstacle(0,.407,1.302,.814)
  p.box(0,1.096,.158,1.264,2.192,.316,plaster)
  p.box(0,.019,.554,1.283,.038,.499,slate)
  p.box(0,.45,.324,.908,.824,.025,iron)
  const g=face(p,0,.173)
  g.box(0,.459,.192,.419,.805,.063,'#201a17')
  for(const k of sides){
    g.box(k*.535,.499,.209,.161,.911,.167,chocolate)
    g.box(k*.528,.135,.229,.188,.204,.193,nut)
    g.box(k*.527,.842,.242,.2,.125,.174,nut)
    for(let i=-1;i<=1;i++)g.cyl(k*.535+i*.038,.497,.293,.011,.011,.511,russet,10)
    for(let i=0;i<6;i++){
      const y=.106+i*.122
      g.box(k*.309,y,.219,.196,.121,.131,green)
      g.box(k*.309,y,.285,.067,.067,.004,ivory,0,pi/4)
      for(const j of sides)g.box(k*.309+.079*j,y,.286,.008,.121,.009,old)
    }
    g.box(k*.179,.233,.341,.023,.283,.028,iron)
    g.ball(k*.179,.382,.341,.021,.026,.021,brass)
    g.box(k*.197,.344,.256,.019,.613,.169,black)
  }
  g.box(0,.729,.245,.418,.132,.114,black,0,0,.345)
  for(const y of [.645,.658])g.box(0,y,.282,.433,.009,.017,steel)
  g.box(0,.853,.24,.898,.117,.167,black)
  g.box(0,.927,.213,1.21,.063,.251,chocolate)
  edge(g,0,.909,.339,1.212)
  g.box(0,.992,.262,1.3,.066,.346,nut)
  for(let i=0;i<4;i++)g.box(0,.172+i*.058,.346,.364,.02,.023,black)
  g.box(0,.092,.279,.364,.094,.137,iron)
  g.box(0,.138,.269,.364,.015,.174,steel)
  g.cyl(0,.082,.368,.013,.013,.112,old,12,pi/2)
  for(const k of sides)g.box(k*.048,.082,.355,.011,.027,.034,brass)
  g.ball(0,.245,.291,.16,.067,.035,{gas:'#e14917',burner:3})
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.054
    g.ball(x,.228+.026*Math.cos(i*4),.308,.031,.052,.021,i%2?'#d94913':'#ab2312')
    for(let j=0;j<3;j++)g.box(x,.186+j*.077+.011*Math.sin(i),.307-.029*(j%2),
      .049,.043,.048,(i+j)%3?black:'#534236',i*.88,j*.66,i*.51)
  }
  fireGoods(g,true)
  g.box(0,1.941,.166,1.26,.047,.072,nut)
  picture(g,0,1.568,.145,1,.756,1.941)
}

// East stack. A small black stove with a round flue returning into
// the breast, a rosette draft and three pierced ribs on the foot plate.
function stove(p){
  p.obstacle(0,.38,1.103,.76)
  p.box(0,1.098,.113,1.061,2.196,.226,plaster)
  p.box(0,.023,.468,1.103,.046,.492,slate)
  p.box(0,.666,.245,.897,1.246,.038,material('brick','#7b4836'))
  p.box(0,1.323,.296,1.123,.069,.309,chocolate)
  edge(p,0,1.287,.448,1.125)
  pipe(p,[[0,.745,.503],[0,1.019,.503],[0,1.063,.482],[0,1.093,.44],[0,1.093,.258]],
    .064,iron,[1,0,0])
  p.cyl(0,1.093,.269,.089,.089,.03,black,18,0,pi/2)
  for(const k of sides)for(const j of sides)
    p.beam(k*.193,.049,.5+j*.156,k*.151,.197,.5+j*.121,.047,iron)
  p.box(0,.47,.501,.411,.581,.363,black)
  for(const y of [.172,.421,.738,.78])p.box(0,y,.501,.478,.033,.405,iron)
  for(const y of [.288,.571]){
    p.box(0,y,.694,.356,.213,.027,iron)
    frame(p,0,y,.711,.309,.176,steel,.007)
    p.cyl(.118,y,.733,.017,.017,.043,old,14,0,pi/2)
    p.ball(.118,y,.756,.021,.021,.014,brass)
    for(const k of sides)p.cyl(-.178,y+k*.056,.704,.011,.011,.046,steel,10)
  }
  p.cyl(0,.289,.712,.068,.068,.011,steel,18,0,pi/2)
  for(let i=0;i<6;i++)p.box(0,.29,.721,.009,.089,.009,iron,0,i*pi/6)
  for(let j=-3;j<=3;j++)p.box(.022*j,.577,.711,.013,.094,.011,black)
  bottle(p,-.346,1.358,.336,1,'beer')
  tankard(p,.311,1.358,.356,false)
}

function pegRail(p){
  p.box(0,1.577,.031,1.479,.196,.062,chocolate)
  edge(p,0,1.642,.063,1.466,nut)
  for(let j=-2;j<=2;j++){
    const x=.294*j
    p.box(x,1.567,.068,.064,.103,.023,old)
    pipe(p,[[x,1.562,.079],[x,1.534,.146],[x,1.546,.179],[x,1.585,.183]],.008,brass,[1,0,0])
    p.ball(x,1.584,.184,.015,.015,.015,nut)
    for(const k of sides)p.ball(x,1.566+.041*k,.079,.005,.005,.003,brass)
  }
  umbrellas(face(p,0,-.13),.355,0,1)
  p.obstacle(.355,.22,.498,.362)
  // A wool muffler doubled over a hook. Lay the stripe round the
  // folds of the longer end, down to its twisted fringe.
  const wool=reliefColour('#773b2b'),mustard=reliefColour('#d5a951')
  const rows=[[.912,.116,-.402,.151],[1.266,.128,-.349,.139],[1.473,.143,-.323,.126],
    [1.572,.161,-.298,.089],[1.585,.184,-.294,.085],[1.562,.207,-.291,.09],
    [1.381,.223,-.271,.122],[1.019,.228,-.241,.145],[.797,.219,-.231,.165],
    [.776,.222,-.23,.165],[.76,.224,-.229,.165],[.749,.226,-.228,.165],[.71,.234,-.225,.166]]
    .map(([y,z,x,w],i)=>samples(22,t=>[x+w*(t-.5),y+.015*t,z+.014*Math.sin(6*pi*t+.16*i)]))
  const cut={closed:false,range:65}
  loft(p,wool,rows.slice(0,9),cut)
  for(let i=8;i<12;i++)loft(p,i%2?wool:mustard,rows.slice(i,i+2),cut)
  for(const [x,y,z] of rows.at(-1))p.beam(x,y,z,x+.008,y-.058,z+.003,.004,wool)
}

// A wheel barometer hangs from the rail beside the parlour grate.
// The gilt setting hand extends to the bezel, ahead of the black pointer.
function barometer(p){
  const wood=material('wood','#613122')
  p.box(0,1.534,.038,.142,.634,.073,wood)
  p.box(0,1.66,.075,.097,.289,.021,ivory)
  p.cyl(0,1.808,.04,.076,.076,.074,wood,22,0,pi/2)
  p.cyl(0,1.843,.077,.019,.019,.017,brass,16,0,pi/2)
  p.box(0,1.674,.09,.006,.222,.007,steel)
  for(const k of sides)for(let j=0;j<=13;j++)
    p.box(k*.025,1.584+.014*j,.089,j%5?.016:.029,.002,.003,black)
  p.ball(0,1.563,.091,.011,.017,.009,black)
  const h=1.368
  for(const [z,r,c] of [[.048,.176,wood],[.086,.154,nut],[.102,.138,old],[.113,.128,ivory]])
    p.cyl(0,h,z,r,r,z<.05?.094:.023,c,40,0,pi/2)
  for(let j=-24;j<=24;j++){
    const a=j*pi/32
    p.box(.108*Math.sin(a),h+.108*Math.cos(a),.126,.002,j%4?.011:.023,.002,black,0,-a)
  }
  for(const [a,r,z,c] of [[-.67,.109,.13,black],[.37,.122,.138,brass]])
    p.beam(-.028*Math.sin(a),h-.028*Math.cos(a),z,r*Math.sin(a),h+r*Math.cos(a),z,.005,c)
  p.cyl(0,h,.144,.013,.013,.029,old,16,0,pi/2)
  clearPane(face(p,0,.273),0,h,.191,.193)
}

function lining(p,width,paint,h=.909){
  const n=Math.ceil(width/.114),pitch=width/n
  for(let i=0;i<n;i++){
    const x=pitch*(i+.5-n/2)
    p.box(x,h/2,.013,pitch-.002,h,.026,paint)
    p.cyl(x-pitch/2,h/2,.026,.005,.005,h,nut,8)
  }
  p.box(0,.066,.022,width,.132,.045,ebony)
  p.box(0,h-.029,.028,width,.071,.056,chocolate)
  edge(p,0,h-.028,.057,width)
}

function walls(f){
  for(const k of sides){
    const parlour=k>0,paint=parlour?green:russet
    const a=parlour?.632:.531
    for(const [lo,hi] of [[.452,2.48-a],[2.48+a,4.304],[4.49,4.92]]){
      const q=face(f,k*4.08,-(lo+hi)/2,-k*pi/2)
      lining(q,hi-lo,paint)
    }
  }
  lining(face(f,-3.03,-4.92),2.1,russet,.62)
  lining(face(f,2.89,-4.92),2.38,green)
  lining(face(f,1.769,-.26,pi),.665,green,.547)
  const print=face(f,-4.08,-3.676,pi/2)
  print.box(0,1.895,.022,1.235,.037,.047,nut)
  picture(print,0,1.405,0,3,.88,1.895)
  const parlour=face(f,4.08,-1.15,-pi/2)
  parlour.box(0,1.85,.023,1.395,.048,.045,nut)
  barometer(parlour)
  const west=face(f,4.08,-3.71,-pi/2)
  west.box(0,1.851,.024,1.18,.042,.048,nut)
  picture(west,0,1.39,0,0,.735,1.851)
}

export function furnish(f){
  walls(f)
  for(const k of sides){
    const x=k*3.02
    settle(face(f,x,-.26,pi),k>0)
    const table=face(f,x,-.993)
    pedestal(table,.24)
    tankard(table,-.101,.745,.036,true,pi)
    aleGlass(table,.103,.745,.047,k===1?.67:.17)
    if(k>0)matchStand(table,.025,.745,-.112)
    else whisky(table,.045,.745,-.119)
  }
  const corner=face(f,-3.11,-4.16)
  pedestal(corner,.314)
  cribbage(placed(corner,0,0,.041,.745))
  aleGlass(corner,-.16,.745,.174,.63)
  tankard(corner,.153,.745,.174,true,.31)
  for(const k of sides)stool(face(corner,.59*k,0,k*.197))
  fire(face(f,4.08,-2.48,-pi/2))
  stove(face(f,-4.08,-2.48,pi/2))
  pegRail(face(f,3.184,-4.92))
  lamps(f)
}

// MOX 920.2 locates the projecting lamp on the shorter jetty. The gas
// feed, vented bonnet, clasp and scroll of the arm are reconstructions.
export function farmersLantern(f){
  const x=3.99,z=1.16,h=.49,arm=face(f,x,h,-pi/2)
  const p=retain(face(f,x,z),'farmers-lamp')
  const wall=face(f,x,h)
  wall.box(0,3.38,.015,.105,.552,.034,iron)
  for(const y of [3.134,3.423,3.625]){
    wall.cyl(0,y,.035,.024,.024,.007,black,12,0,pi/2)
    wall.cyl(0,y,.044,.013,.013,.012,old,6,0,pi/2)
  }
  const strip={colour:iron,width:.025,depth:.032}
  ironBar(arm,[[.019,3.195,0],[.054,3.195,0],[.089,3.209,0],[.396,3.554,0],
    [.425,3.57,0],[.462,3.574,0],[.669,3.574,0]],strip)
  ironBar(arm,[[.023,3.574,0],[.745,3.574,0]],strip)
  scroll(arm,{x:.139,y:3.462,radius:.098,start:pi/2,hand:-1,to:[.312,3.56,0],
    width:.015,depth:.026,colour:iron})
  pipe(arm,[[.006,3.298,.038],[.044,3.298,.038],[.061,3.315,.038],[.061,3.566,.038],
    [.087,3.6,.038],[.649,3.6,.038],[.67,3.582,.038],[.67,3.514,.038]],.009,old,[0,0,1])
  for(const u of [.149,.436,.643])arm.box(u,3.587,.013,.019,.06,.076,old)
  arm.ball(.759,3.574,0,.028,.028,.028,iron)
  turned(p,0,3.446,0,iron,[[0,.058],[.032,.058],[.035,.045],[.06,.045],[.066,.061],
    [.074,.061],[.09,.033],[.098,.021],[.125,.021]])
  for(let i=0;i<12;i++){
    const q=face(p,0,0,i*pi/6)
    q.box(0,3.491,.045,.008,.028,.011,old)
  }
  const ring=(y,r)=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]
  loft(p,iron,[ring(3.281,.15),ring(3.296,.15),ring(3.303,.17),ring(3.312,.17),
    ring(3.319,.158),ring(3.334,.148),ring(3.421,.065),ring(3.44,.061),ring(3.448,.062)],
    {smooth:false,caps:true,range:380})
  loft(p,black,[ring(2.841,.046),ring(2.878,.108),ring(2.881,.119),ring(2.899,.119),
    ring(2.902,.11)],{smooth:false,caps:true,range:380})
  const sizes=[[2.896,.102],[3.285,.144]]
  bottleGlass(face(f,x,z,pi/4),0,0,0,sizes.map(([y,r])=>[y,r*Math.SQRT2]),4)
  for(let i=0;i<4;i++){
    const q=face(p,0,0,i*pi/2)
    q.beam(.102,2.896,.102,.144,3.285,.144,.016,iron)
    q.beam(.109,2.898,.109,.151,3.285,.151,.005,old)
    q.beam(.151,3.331,.151,.063,3.434,.063,.007,black)
    for(const [y,r] of sizes)q.box(0,y,r,r*2+.014,.014,.015,iron)
  }
  for(const t of [.17,.81]){
    const a=.102+t*.042,y=2.896+t*.389
    p.box(-a+.012,y,a+.007,.033,.025,.006,old)
    p.beam(-a-.002,y-.019,a+.01,-a+.002,y+.019,a+.014,.009,brass)
  }
  p.box(.117,3.083,.135,.043,.014,.006,old)
  p.ball(.1,3.083,.143,.007,.007,.009,brass)
  turned(p,0,2.783,0,old,[[0,.006],[.009,.019],[.022,.022],[.041,.012],[.048,.026],
    [.056,.026],[.068,.041],[.074,.04],[.097,.023],[.126,.021],[.158,.021],[.168,.037],
    [.179,.037],[.188,.025],[.218,.025],[.224,.035],[.234,.035]])
  p.ball(0,3.002,0,.011,.011,.011,brass)
  face(f,x,z).ball(0,3.094,0,.055,.094,.055,{gas:'#ffe2a0',burner:0})
}

// MOX 920.2 gives the figure and rake of his board. Make a small
// cut-colour print of those shapes. The ink colours and dress are
// conjectural. Neither a trade nor the lettering can be read.
export function farmersBill(f){
  const p=retain(f,'farmers-poster')
  const dark=material('wood','#49362b'),umber=material('paint','#5a3026')
  p.box(0,1.35,.03,1.64,1.99,.064,dark)
  p.box(0,1.35,.074,1.529,1.874,.031,umber)
  frame(p,0,1.35,.088,1.523,1.871,dark,.023)
  for(const k of sides){
    p.box(k*.788,1.35,.074,.054,1.986,.04,chocolate)
    p.box(0,1.35+k*.963,.074,1.522,.054,.04,chocolate)
    for(const j of sides)for(const y of [.447,2.253]){
      const x=k*.788
      p.cyl(x,y+j*.019,.098,.008,.008,.009,iron,10,0,pi/2)
      p.box(x,y+j*.019,.103,.011,.0013,.001,steel,0,.59)
    }
    p.box(k*.742,1.35,.091,.023,1.858,.003,ivory)
    p.box(0,1.35+k*.918,.091,1.48,.023,.003,ivory)
    p.box(k*.707,1.35,.091,.005,1.797,.003,ivory)
    p.box(0,1.35+k*.896,.091,1.419,.005,.003,ivory)
  }
  p.box(0,2.353,.045,1.693,.023,.142,dark)
  edge(p,0,2.332,.108,1.697,dark)
  p.box(0,.562,.092,1.409,.198,.004,ivory)
  const cut=carving(f,{z:.092,colour:ivory,range:380})
  const brown=cut.tint(umber),ochre=cut.tint(material('paint','#d89852'))
  const ink=cut.tint(material('paint','#292923'))
  ochre.oval(.196,.71,.001,.431,.024,.002,24)
  for(const k of sides){
    const leg=cut.child(.308,1.153,.001,1,k*.286)
    leg.slab([[-.08,.049],[.084,.058],[.048,-.267],[.057,-.399],[-.04,-.402],[-.051,-.269]],0,.002)
    leg.tint(umber).slab([[.039,.029],[.05,-.257],[.015,-.202]],.002,.001)
    leg.tint(material('paint','#292923')).slab([[-.05,-.333],[.051,-.333],[.06,-.44],[-.128,-.44],
      [-.133,-.424],[-.116,-.404],[-.05,-.389]],.003,.002)
  }
  ochre.slab([[.152,1.124],[.178,1.333],[.13,1.523],[.208,1.626],[.346,1.665],[.461,1.569],
    [.434,1.427],[.492,1.117],[.344,1.106],[.302,1.183],[.247,1.099]],.003,.002)
  cut.slab([[.215,1.608],[.281,1.41],[.358,1.624],[.291,1.669]],.005,.001)
  brown.slab([[.359,1.619],[.282,1.359],[.434,1.529],[.394,1.536],[.415,1.571]],.006,.001)
  brown.slab([[.195,1.572],[.209,1.624],[.28,1.359],[.161,1.496],[.218,1.513]],.006,.001)
  for(const y of [1.314,1.254,1.194])brown.oval(.294,y,.007,.008,.008,.001)
  cut.slab([[.219,1.712],[.191,1.711],[.213,1.755],[.216,1.805],[.326,1.853],[.394,1.806],
    [.371,1.691],[.333,1.654],[.335,1.626],[.262,1.61],[.252,1.651],[.22,1.66]],.006,.002)
  ink.slab([[.142,1.779],[.166,1.798],[.196,1.816],[.238,1.864],[.32,1.882],[.391,1.852],
    [.421,1.814],[.383,1.776],[.351,1.683],[.325,1.734],[.314,1.795]],.008,.002)
  ink.oval(.237,1.748,.01,.007,.009,.001)
  ink.slab([[.23,1.702],[.249,1.709],[.307,1.681],[.256,1.689],[.223,1.68],[.194,1.684]],.009,.001)
  // Behind the sloped board the far sleeve runs back up to the cuff.
  ochre.slab([[.177,1.569],[.067,1.615],[-.284,1.78],[-.31,1.705],[-.025,1.529],
    [.129,1.448]],.005,.002)
  cut.slab([[-.311,1.718],[-.283,1.787],[-.257,1.774],[-.284,1.706]],.007,.002)
  brown.slab([[.434,1.15],[.321,1.153],[.387,1.17],[.443,1.24]],.006,.001)
  cut.slab([[.39,1.51],[.413,1.606],[.47,1.584],[.511,1.394],[.507,1.352],
    [.448,1.32],[.285,1.332],[.289,1.397],[.425,1.416]],.008,.002)
  ochre.slab([[.286,1.397],[.28,1.333],[.241,1.317],[.23,1.378]],.01,.002)
  brown.slab([[.446,1.394],[.479,1.458],[.471,1.41],[.502,1.389],[.474,1.396],
    [.426,1.38],[.349,1.374]],.01,.001)
  const board=cut.child(-.186,1.53,.011,1,-.414)
  board.block(0,0,0,.9,.269,.002)
  board.tint(umber).block(0,0,.002,.872,.242,.001)
  board.block(0,0,.003,.859,.23,.001)
  for(let i=0;i<4;i++){
    const u=i*.016
    board.tint(material('paint','#d89852')).oval(-.226+u,.121,.005,.013,.034,.002)
    board.tint(material('paint','#d89852')).oval(.432,-.066+u,.005,.033,.012,.002)
  }
}
