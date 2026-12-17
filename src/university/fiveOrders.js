import {face,sides,pi} from '../districts/central/highSouthStone.js'
import {curve,gold,honey,pale,ash,shade,spire,lead} from './schoolsFabric.js'

// Alden’s Oxford Guide (1903), “The Schools Tower of Five Orders”,
// Wikimedia Commons scan 14586933997, sightline through the quadrangle.
// Old Bodleian Conservation Plan pp.52–54, RCHME (1939) Tower of Five
// Orders, and the view from Schools Quad (Wikimedia Commons, Oxford –
// Bodleian Library 1602 – Old School Quadrangle). Relief, supporters
// and the Stuart arms reduced to their principal shapes.
function order(f,x,j){
  const y=j*5.18,r=.29-.012*j
  f.box(x,y+.47,.382,.86,1.04,.884,honey)
  f.box(x,y+.924,.401,.96,.144,.96,pale)
  f.box(x,y+.112,.409,.98,.21,.98,ash)
  f.cyl(x,y+2.77,.47,r*.83,r,3.52,pale,12)
  for(const [v,m] of [[1.064,1.32],[1.19,1.14],[4.27,1.08],[4.49,1.38]])
    f.cyl(x,y+v,.47,r*m,r*m+.018,.131,honey,12)
  if(j){
    // Decorated pedestals. The Doric stage has a diapered lower shaft.
    f.box(x,y+.54,.839,.681,.641,.065,shade)
    for(const k of sides)for(const a of sides)
      f.beam(x+k*.285,y+.54,.896,x,y+.54+.27*a,.896,.086,pale)
    f.ball(x,y+.54,.942,.122,.118,.091,ash)
    if(j===1)for(let i=0;i<5;i++){
      f.cyl(x,y+1.35+i*.231,.47,r+.008,r+.024,.092,honey,12)
      for(const k of sides)f.ball(x+k*.144,y+1.47+i*.231,.686,.062,.089,.066,ash)
    }
  }
  if(j>=2)for(const k of sides){
    f.cyl(x+k*.244,y+4.428,.741,.126,.126,.15,honey,12,0,pi/2)
    f.ball(x+k*.244,y+4.428,.829,.062,.063,.041,shade)
    if(j>=3)for(let n=-1;n<=1;n++)
      f.beam(x+k*.104,y+3.94,.48+.157*n,x+k*.307,y+4.388,.48+.241*n,.143,pale)
  }
  f.box(x,y+4.627,.423,.83,.181,.927,pale)
  f.box(x,y+4.83,.377,.98,.237,1.088,ash)
}

// James enthroned between two kneeling figures. Crown, ruff, robe,
// books, ogee canopy and the shadow of the niche read across the quad.
function kingsPanel(f){
  f.box(0,18.18,.14,4.09,4.28,.36,shade)
  f.box(0,16.33,.48,4.24,.93,.92,honey)
  f.sign('REGNANTE  D.  IACOBO',0,16.41,.96,3.74,.446,'#907651',pale)
  f.box(0,16.89,.49,4.39,.19,1.18,pale)
  f.box(0,18.09,.35,1.72,2.31,.18,'#594739')
  f.cyl(0,19.16,.352,.866,.866,.181,'#594739',20,0,pi/2)
  curve(f,0,19.16,.642,.927,.939,.151,pale,.1)
  for(const k of sides){
    f.cyl(k*.897,18.17,.598,.089,.113,2.43,pale,8)
    f.box(k*.626,17.67,.688,.24,1.42,.57,ash)
    f.beam(k*.39,18.32,.71,k*.714,17.98,.98,.241,pale)
    f.beam(k*.714,17.98,.98,k*1.09,18.24,1.06,.191,honey)
    f.box(k*.981,18.33,1.026,.56,.142,.436,pale,0,.157*k)
    f.beam(k*.211,17.74,.89,k*.248,17.07,1.09,.359,pale)
    f.cyl(k*1.463,17.448,.681,.239,.473,1.017,honey,9)
    f.ball(k*1.4,18.11,.74,.216,.289,.221,pale)
    f.beam(k*1.61,17.68,.75,k*1.22,18.23,1.024,.174,pale)
    f.ball(k*1.59,18.12,.554,.174,.53,.177,ash)
  }
  f.cyl(0,18.028,.701,.333,.543,.958,pale,12)
  f.cyl(0,18.525,.75,.361,.304,.123,honey,12)
  f.ball(0,18.829,.747,.249,.316,.262,pale)
  f.ball(0,18.756,.992,.053,.088,.065,honey)
  f.cyl(0,19.134,.752,.277,.234,.174,honey,10)
  for(let i=-4;i<=4;i++){
    const a=i*pi/8
    f.cyl(.235*Math.sin(a),19.29,.75+.24*Math.cos(a),.012,.069,.169,honey,5)
    f.cyl(.98*Math.sin(a),19.77+.49*Math.cos(a),.75+.296*Math.cos(a),.069,.123,.339,pale,6)
  }
}

export function fiveOrders(s,east,west,facade){
  const front=face(s,35,-25.25,-pi/2)
  for(let j=0;j<5;j++){
    const y=5.18*j
    for(const k of sides)for(const u of [2.69,3.59])order(front,k*u,j)
    if(j&&j!==3)west.pane(0,y+2.68,3.71,3.27,6,j===2?2:1)
    // Friezes and the long band of strapwork above the arch.
    front.box(0,y+4.904,.264,8.25,.471,.64,ash)
    front.box(0,y+5.142,.368,8.29,.108,.931,pale)
    for(let i=-8;i<=8;i++){
      const x=i*.462
      front.box(x,y+4.88,.61,.212,.212,.073,shade,0,pi/4)
      front.ball(x,y+4.88,.664,.077,.077,.064,pale)
    }
  }
  front.box(0,5.67,.373,4.65,.9,.631,shade)
  for(let i=-3;i<=3;i++){
    const x=i*.647
    for(const k of sides){
      front.beam(x,5.32,.784,x+k*.314,5.66,.784,.103,honey)
      front.beam(x,6.02,.784,x+k*.314,5.66,.784,.103,honey)
    }
    front.ball(x,5.66,.82,.123,.116,.081,pale)
  }
  // Stuart shield at the centre of the band beneath the first window.
  front.ball(0,5.68,.84,.392,.429,.178,shade)
  for(const k of sides)for(const a of sides)
    front.box(.14*k,5.69+.149*a,.986,.241,.257,.067,a===k?pale:gold)
  front.cyl(0,6.081,.92,.247,.183,.157,honey,6)
  kingsPanel(front)
  // Polygonal two-storey oriel on Catte Street, with glazed returns.
  east.box(0,10.363,.372,3.82,10.23,.86,honey)
  for(const y of [7.85,13.05]){
    east.pane(0,y,3.07,3.95,5,y<10?1:2,.82)
    for(const k of sides){
      const ret=facade(44.93,-25.25+k*1.919,k>0?0:pi)
      ret.pane(0,y,.534,3.93,1,y<10?1:2)
    }
    east.box(0,y+2.39,.47,4.19,.26,1.41,pale)
  }
  for(let i=0;i<4;i++)east.box(0,4.59+.198*i,.117+i*.114,2.11+.61*i,.238,.45+i*.264,honey)
  for(const y of [18.24,23.36]){
    east.pane(0,y,2.56,3.16,4,y<20?2:1)
    for(const k of sides)facade(39.75,-25.25+k*4.65,k>0?0:pi).pane(0,y,2.7,3.11,4,1)
  }
  for(const x of [35,44.5])for(const z of [-29.83,-20.67]){
    s.cyl(x,21.27,z,.711,.711,11.97,honey,8)
    for(const y of [16.31,20.66,25.67,26.12,27.24])s.cyl(x,y,z,.826,.764,.168,pale,8)
    for(const y of [18.25,23.34]){
      s.box(x,y,z+(z< -25?-1:1)*.695,.19,1.19,.056,shade)
      const turret=face(s,x,z,x<38?-pi/2:pi/2)
      turret.box(0,y,.69,.189,1.07,.073,shade)
      turret.box(0,y-.532,.74,.295,.093,.192,pale)
      curve(turret,0,y+.52,.719,.134,.178,.057,pale)
    }
    spire(s,x,z,27.26,4.88)
  }
  for(const k of sides)spire(s,39.75,-25.25+k*4.65,26.47,3.47)
  spire(s,44.5,-25.25,26.62,3.33)
  // Open pierced cresting and the central shield above the
  // crenellations on the lower ranges.
  s.box(39.75,26.07,-25.25,9.56,.173,9.31,lead)
  for(let i=0;i<4;i++){
    const g=face(face(s,39.75,-25.25,i*pi/2),0,4.69)
    for(let j=-5;j<=5;j++){
      const x=.695*j
      for(const k of sides)g.beam(x,26.13,0,x+k*.344,26.57,0,.125,honey)
      for(const k of sides)g.beam(x,27.01,0,x+k*.344,26.57,0,.125,honey)
      g.ball(x,27.1,0,.094,.196,.098,pale)
    }
    g.box(0,27.022,0,8.44,.116,.238,ash)
  }
  // The shield on the quad side terminates in a low carved gable.
  front.box(0,26.78,.194,2.53,1.73,.526,honey)
  front.box(0,27.61,.36,2.69,.16,.55,pale)
  front.cyl(0,28.205,.35,.056,.166,.47,honey,8)
  front.ball(0,28.5,.35,.094,.161,.094,pale)
  for(const k of sides){
    for(const x of [1.18,1.94,2.69]){
      front.cyl(k*x,27.224,.221,.043,.116,.717,honey,6)
      front.ball(k*x,27.63,.22,.089,.159,.089,pale)
    }
    curve(front,k*1.563,27.16,.235,.356,.316,.127,honey,.15)
    front.box(k*1.163,26.792,.44,.137,1.73,.263,pale)
  }
  front.ball(0,26.896,.47,.649,.648,.176,shade)
  for(const k of sides){
    front.beam(0,27.98,.302,k*1.38,27.56,.302,.196,pale)
    for(const a of sides)front.box(k*.21,26.88+a*.206,.648,.34,.361,.091,k===a?honey:gold)
  }
}
