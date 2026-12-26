import {Color} from 'three'
import {pi,sides,face,groundLevel,iron} from '../../architecture/range.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {bed,path,parcel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'
import {plot,oak} from './marstonFabric.js'
import {range,roof,wall,window,openLeaf,profile,pale,edge,shadow,ashlar} from './marstonChurchStone.js'

// Elford's May 1905 ground plan POX0579347, north up. Use the clear
// 39 by 16 ft room and 24 by 18 ft classroom for the scale, OS school
// gable for the anchor. Elevation of the western end, returns and yard
// in Elford's Nov 1903 POX0579348, 50, 52. POX0013085 (1900–10)
// confirms the bell, stacks and low south wall from Elsfield Road.
const source='OS SP527088, Picture Oxon POX0579347, POX0579348–53, POX0013085'
const estimate='Eaves from EA surface and Elford. Teacher’s house details, stacks, desk spacing, yard doors and colours inferred.'
const boards='#5f4c39'
function room(f,id,x,z,w,d,h){
  const g=face(f,x+w/2,z+d/2)
  return range(g,'school-'+id,w,d,h,source,estimate)
}
function light(f,id,x,b,w,h,n=2,transom=0){
  window(f,id,x,b,w,h,n,{school:true,transom})
}
function entry(f,id,x,w,height,open=true){
  const ground=groundLevel(f,x,.15)
  f.cut(x,ground+height/2-.053,w,height+.106)
  f.part(id,{kind:open?'passage':'entrance',x,y:ground+height/2,width:w,height})
  const g=placed(f,x,0,0,ground)
  if(open){
    const leaf=id==='parlour'?face(g,0,-f.thick,pi):g
    for(const k of sides)openLeaf(leaf,0,w,height-.044,k)
  }
  else{
    g.box(0,height/2-.097,-.141,w,height+.21,.079,oak)
    for(let i=0;i<6;i++)g.box(w*(i-2.5)/6,height/2,-.093,w/6-.014,height,.036,boards)
    for(const y of [.287,height-.294])g.box(0,y,-.067,w-.04,.052,.037,iron)
    g.ball(-w*.31,1,-.041,.058,.059,.079,iron)
  }
  for(const k of sides)g.box(k*(w/2+.072),height/2-.047,.03,.158,height+.247,.154,ashlar)
  g.box(0,height+.086,.038,w+.48,.184,.225,pale)
  g.box(0,-.077,.011,w+.09,.218,.421,shadow)
}
function verge(f,w,h,r){
  for(const k of sides){
    f.beam(k*(w/2+.098),h+.028,.055,0,h+r+.159,.055,.183,pale)
    f.box(k*(w/2-.073),h-.222,.07,.379,.734,.316,ashlar)
    f.box(k*(w/2-.073),h-.454,.096,.447,.126,.374,pale)
  }
  f.box(0,h+r+.157,.044,.191,.297,.193,edge)
}

function hall(f){
  const m=room(f,'hall',0,0,13.22,6.18,3.91)
  // The 1913 hall shares its dividing wall with the house. The clear
  // span between faces is 11.89 by 4.88 m, allowing for the deep bond.
  const west=wall(m,'west',face(f,0,3.09,-pi/2),6.18,3.91,{rise:3.39,depth:.573})
  verge(west,6.18,3.91,3.39)
  light(west,'hall-light',0,1.012,1.781,2.75,3,1.946)
  const louvre=roundel(0,5.466,.364)
  west.pierce(louvre)
  west.part('vent',{kind:'vent',x:0,y:5.466,width:.728,height:.728})
  profile(west,[...louvre,louvre[0]],[[0,-.022],[0,.041],[.062,.113],[.105,.113],[.141,-.015]],new Color(pale))
  for(let j=-2;j<=2;j++)west.box(0,5.466+j*.131,-.097,.714-Math.abs(j)*.092,.086,.163,boards,0,0,.35)
  const front=wall(m,'south',face(f,6.8965,6.18),12.647,3.91,{door:[5.1085,1.108],depth:.62})
  for(const [i,x] of [3.168,6.416,9.178].entries())light(front,'pair-'+i,x-6.8965,1.274,1.173,2.002)
  entry(front,'from-cloakroom',5.1085,1.108,2.367)
  front.box(-1.706,3.786,.101,10.253,.129,.161,boards)
  for(const x of [-6.212,3.214]){
    front.cyl(x,1.729,.147,.061,.061,4.033,iron,8)
    for(const h of [.421,2.826,3.57])front.cyl(x,h,.153,.081,.084,.105,iron,8)
  }
  // The two door positions in the north wall separate the boys'
  // lobby from the interconnecting door between the schoolrooms.
  const rear=wall(m,'north',face(f,6.8965,0,pi),12.647,3.91,{blocked:false,depth:.682})
  entry(rear,'from-boys',3.7445,1.074,2.251)
  entry(rear,'classroom',-1.5675,1.148,2.251)
  for(const [a,b] of [[.573,2.615],[3.689,7.89],[9.038,13.22]])f.obstacle((a+b)/2,.341,b-a,.682)
  light(rear,'back',-4.996,1.533,1.024,1.668,2)
  // The two ventilation turrets above the ridge silhouette in POX0579348.
  const vents=retain(f,'hall-vents')
  for(const x of [3.547,8.513]){
    vents.cyl(x,7.541,3.09,.128,.145,.311,iron,8)
    vents.cyl(x,7.785,3.09,.013,.178,.222,iron,8)
  }
  for(let i=0;i<5;i++){
    const x=.94+2.817*i
    f.box(x,3.829,3.09,.144,.2,5.609,boards)
    for(const k of sides)f.beam(x,3.836,3.09+k*2.769,x,7.142,3.09,.148,boards)
  }
}

function classrooms(f){
  const m=room(f,'classroom',5.312,-6.381,7.908,6.381,3.984)
  const north=wall(m,'north',face(f,9.266,-6.381,pi),7.908,3.984,{rise:3.127,depth:.573})
  // The two lights reach above the eaves and have the large top-hung
  // sash visible on the right in Elford's rear view.
  light(north,'tall',1.36,1.281,1.669,3.811,2,1.961)
  for(const k of sides){
    const end=wall(m,k>0?'east':'west',face(f,k>0?13.22:5.312,-2.904,k*pi/2),5.808,3.984,{depth:.296})
    light(end,'pair',k>0?1.28:.018,1.341,1.252,2.179)
  }
  // The cloakroom backs up against the lower, western return.
  const cloak=room(f,'boys',1.263,-2.229,4.049,2.229,2.75)
  const back=wall(cloak,'north',face(f,3.288,-2.229,pi),4.049,2.75,{depth:.323})
  light(back,'small',-.286,1.331,.625,.87,1)
  // POX0579347 leaves the short return open to the yard.
  const lobby=wall(cloak,'west',face(f,1.263,-.951,-pi/2),1.905,2.75,
    {door:[.05,1.142],depth:.331,rise:1.807,peak:.9525})
  entry(lobby,'yard',.05,1.142,2.097)
  for(const x of [6.152,9.689,12.77]){
    f.box(x,3.816,-3.025,.161,.153,5.861,boards)
    for(const z of [-5.414,-.621])f.box(x,3.393,z,.117,.823,.117,oak)
  }
}

function girls(f){
  const m=room(f,'girls',10.35,6.18,3.751,4.103,3.271)
  const front=wall(m,'south',face(f,12.225,10.283),3.751,3.271,{rise:2.66})
  verge(front,3.751,3.271,2.66)
  light(front,'pair',0,.827,1.097,1.953)
  light(front,'vent',0,4.073,.34,.682,1)
  const door=wall(m,'west',face(f,10.35,7.992,-pi/2),3.624,3.271,{door:[-.549,1.222]})
  entry(door,'girls',-.549,1.222,2.328)
  wall(m,'east',face(f,14.101,8.091,pi/2),3.423,3.271)
  const bell=retain(face(f,12.225,8.159),'bellcote')
  bell.box(0,5.992,0,1.029,1.712,.982,ashlar)
  bell.box(0,6.866,0,1.121,.159,1.109,boards)
  for(const k of sides)for(const j of sides)bell.box(k*.424,7.292,j*.423,.108,.923,.108,oak)
  bell.cyl(0,7.302,0,.137,.249,.365,'#786347',14)
  bell.cyl(0,7.111,0,.256,.273,.053,'#a58252',14)
  bell.ball(0,7.028,0,.057,.077,.064,iron)
  bell.box(0,7.714,0,1.194,.134,1.191,oak)
  bell.cyl(0,8.503,0,.071,.946,1.488,'#6e655c',4,0,0,pi/4)
  bell.cyl(0,9.348,0,.021,.046,.271,iron,7)
  bell.ball(0,9.503,0,.059,.065,.059,iron)
}

// Plan gives a kitchen, a parlour and the staircase recess. The
// northern gable stack returns against the school in POX0579351.
function house(f){
  const m=room(f,'house',13.22,-1.484,4.705,7.915,4.731)
  const south=wall(m,'south',face(f,15.573,6.431),4.705,4.731,{rise:2.663})
  light(south,'parlour',-.119,.88,1.558,1.789,2,1.192)
  light(south,'chamber',0,4.441,1.01,1.619)
  const north=wall(m,'north',face(f,15.573,-1.484,pi),4.705,4.731,{rise:2.663})
  light(north,'kitchen',-1.021,1.177,.786,1.423,1)
  wall(m,'party',face(f,13.22,2.473,-pi/2),6.961,4.731)
  // Broad chimney breast on the common wall.
  f.box(12.841,1.916,3.09,.758,4.14,4.21,ashlar)
  f.obstacle(12.841,3.09,.758,4.21)
  const side=wall(m,'east',face(f,17.925,2.473,pi/2),6.961,4.731,{blocked:false})
  entry(side,'parlour',-2.12,1.016,2.159)
  entry(side,'scullery',2.22,1,2.114)
  for(const [a,b] of [[-3.4805,-2.628],[-1.612,1.72],[2.72,3.4805]])side.obstacle((a+b)/2,-.24,b-a,.48)
  light(side,'upper',-2.075,2.958,1.187,1.307)
  const returnFace=wall(m,'return',face(f,19.314,.999,pi/2),4.96,2.714)
  for(const k of sides){
    wall(m,k>0?'kitchen-front':'kitchen-back',face(f,18.693,.999+k*2.48,k>0?0:pi),1.535,2.714,
      {rise:1.389,peak:-.7675*k})
    light(returnFace,k>0?'stair':'scullery',k*1.251,1.187,.847,1.169,1)
  }
  const kitchen=wall(m,'kitchen',face(f,15.573,1.513),3.738,2.72,{door:[1,1.036],depth:.287})
  entry(kitchen,'passage',1,1.036,2.151)
  f.box(15.511,2.791,2.472,4.365,.171,7.246,boards)
  f.box(15.518,.511,2.477,.963,.869,.541,oak)
  f.obstacle(15.518,2.477,.963,.541)
  f.box(14.381,1.061,5.622,1.011,1.792,.591,oak)
  f.obstacle(14.381,5.622,1.011,.591)
  for(const [x,z,h] of [[15.547,-1.537,7.83],[13.483,2.387,8.269],[4.404,.271,7.071]]){
    const stack=face(f,x,z)
    if(z<0){
      stack.box(0,2.239,0,1.243,5.244,.774,ashlar)
      stack.obstacle(0,0,1.243,.774)
      stack.gable(0,4.847,0,.777,.631,1.243,ashlar,pi/2)
    }
    const bottom=z<0?4.859:0
    stack.box(0,(bottom+h)/2,0,.655,h-bottom,.713,ashlar)
    if(z>=0)stack.obstacle(0,0,.655,.713)
    stack.box(0,h-.129,0,.798,.128,.85,shadow)
    stack.box(0,h+.024,0,.88,.149,.909,pale)
    stack.cyl(0,h+.318,0,.144,.189,.539,'#8c5943',9)
  }
}

// Clip the two gabled classrooms together, return both smaller roofs
// into those fields and leave the swept valleys clear of the bell.
function cover(f){
  const wing=(x,z,y,width,depth,rise,yaw=0)=>({x,z,y,width,depth,rise,yaw})
  const passage=[[1.168,2.689,-2.349],[5.612,2.689,-2.349],[5.612,4.577,.113],[1.168,4.577,.113]]
  const lean=[[19.451,2.626,-1.598],[19.451,2.626,3.566],[17.69,4.313,3.566],[17.69,4.313,-1.598]]
  const holes=[[15.547,-1.537,.655,.713],[13.483,2.387,.655,.713],[4.404,.271,.655,.713],[12.225,8.159,1.029,.982]]
  roofPlanes(f,{colour:'#7d695c',thickness:.103,lining:'#69543f',wings:[
    wing(6.761,3.09,3.897,13.677,6.46,3.51),
    wing(9.266,-1.743,3.927,9.523,8.191,3.263,pi/2),
    wing(12.225,7.329,3.207,6.019,4.051,2.803,pi/2),
    wing(15.573,2.473,4.661,8.167,4.938,2.817,pi/2)
  ],faces:[passage,lean],openings:holes.map(([x,z,width,depth])=>({
    plan:roofFootprint({x,z,width,depth}),upstand:.121,apron:.175
  }))})
  for(let i=0;i<18;i++){
    const x=.721+i*.706
    for(const k of sides)f.beam(x,4.128,3.09+k*2.825,x,7.256,3.09,.069,boards)
  }
  const pipe=retain(f,'school-gutter')
  for(const [x,z] of [[5.326,-6.411],[13.293,-6.381],[10.259,9.88],[14.188,9.88]]){
    const h=z<0?3.94:3.231
    pipe.cyl(x,h/2-.083,z,.051,.051,h+.241,iron,8)
    pipe.cyl(x,h-.103,z,.122,.068,.199,iron,8)
  }
}

// Desk runs are on Elford's plan. Inclined lids and long seats in
// POX0579353. Keep a clear aisle between the jambs and cloakrooms.
function desks(f){
  const g=retain(f,'school-desks')
  function row(x,z,w,n){
    for(let j=0;j<n;j++){
      const b=z+j*.752,level=groundLevel(f,x,b)
      g.box(x,level+.68,b,w,.047,.38,oak,0,0,.164)
      g.box(x,level+.704,b-.172,w,.033,.069,boards)
      g.box(x,level+.357,b+.358,w,.049,.226,boards)
      for(const k of sides){
        g.box(x+k*(w/2-.102),level+.237,b+.152,.054,.853,.146,boards)
        g.beam(x+k*(w/2-.102),level+.084,b+.128,x+k*(w/2-.102),level+.331,b+.392,.063,oak)
      }
    }
    g.obstacle(x,z+(n-1)*.376+.138,w,n*.752-.149)
  }
  row(2.77,3.527,3.731,3)
  row(7.633,3.527,4.351,3)
  row(7.061,-5.146,1.922,4)
  row(11.691,-4.924,2.366,4)
  g.box(6.024,1.351,.736,2.256,1.136,.098,'#383d37')
  g.box(6.024,.779,.771,2.296,.049,.157,oak)
}

export function school(s){
  const f=placed(s.level(1758,-2346),1751.21,-2348.65,.027,0)
  hall(f)
  classrooms(f)
  girls(f)
  house(f)
  cover(f)
  desks(f)
  // Local boards follow the graded floor tile. No change to the
  // lane levels at the two doors or to the surrounding DTM.
  for(const [x,z,w,d] of [[6.61,3.09,13.22,6.18],[9.266,-3.194,7.908,6.381],
    [12.22,8.227,3.746,4.103],[15.572,2.473,4.705,7.915],[3.288,-1.114,4.049,2.229],[18.58,.999,1.671,4.96]]){
    const [a,b]=f.survey(x,z)
    s.box(a,-.074,b,w-.232,.199,d-.214,'#8c7156',f.yaw)
  }
  parcel([[1751.4,-2336.6],[1751,-2343],[1750.13,-2369],[1759,-2369],
    [1760,-2363],[1770,-2362],[1774,-2336.6]],{colour:'#a99c7c',height:0})
  path([[1752.51,-2332],[1752.49,-2336.9],[1752.61,-2339.85],[1757.11,-2340.27],f.survey(10.43,7.443)],1.26)
  path([[1746,-2349.93],[1750.91,-2349.61],f.survey(1.264,-.902)],1.32)
  path([[1771.25,-2332],[1771.23,-2336.21],[1771.04,-2343.85],f.survey(18.131,4.593)],1.846)
  path([[1752.073,-2349.83],[1752.29,-2357.69],[1758.381,-2359.331],[1761.61,-2361.98]],1.208)
  bed(f,7.132,6.637,5.188,.441,{colour:'#89684a',height:0})
  for(const [a,b,h] of [[1751.34,-2365.4,7],[1753,-2366.5,8],[1768.06,-2339.08,9.81]])tree(s,a,b,h)
  privies(s)
}

function privies(s){
  // Two small OS yard groups. Door positions and vents estimated.
  for(const [id,x,z,w,d] of [['boys',1761.61,-2362.98,3.02,2.53],['girls',1767.89,-2359.35,3.68,3.84]]){
    const f=plot(s,x,z,.041)
    const m=range(f,'school-yard-'+id,w,d,2.102,source,estimate)
    const front=wall(m,'south',face(f,0,d/2),w,2.102,{depth:.212})
    for(const k of sides){
      entry(front,k>0?'east':'west',k*w*.243,.807,1.76,false)
      wall(m,k>0?'east':'west',face(f,k*w/2,0,k*pi/2),d,2.102,{rise:.937,depth:.237})
    }
    wall(m,'north',face(f,0,-d/2,pi),w,2.102,{depth:.208})
    roof(f,w,d,2.102,.937,material('tile','#885d4e'))
  }
}
