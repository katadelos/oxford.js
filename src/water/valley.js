import {spatialIndex} from '../core/spatial.js'
import {pound,lower,sheepwash,lockCut} from '../survey/canalSurvey.js'
// Water beyond the modelled banks, digitised on the projected 25-inch plate.
// Each inset starts at its NW corner in survey metres. One tracing unit is 2 m.
export const worcesterLake=[
  [-161,15],[-177,13],[-198,11],[-217,7],[-231,1],[-244,-8],[-251,-18],[-254,-28],[-251,-36],
  [-242,-46],[-225,-59],[-201,-77],[-196,-82],[-197,-88],[-201,-92],[-211,-91],[-220,-93],
  [-237,-79],[-258,-64],[-281,-49],[-298,-35],[-307,-25],[-308,-19],[-302,-10],
  [-287,3],[-269,18],[-245,29],[-238,29],[-228,27],[-218,25],[-199,24],[-181,24],[-164,25]
]
// Levels relative to the viewer's 64 m datum. Interpolate the falls between
// the existing ferry, lock, Castle Mill and southern river levels.
const clamp=t=>Math.max(0,Math.min(1,t))
const thames=z=>-7.112-2.028*clamp((z-275)/580)
const cherwell=z=>-8.06-1.08*clamp((z+900)/825)
export const lakeLevel=-7.04
export const reaches=[]
function add(points,width,level){
  reaches.push({points,width,level})
}
function inset(a,b,level){
  return (width,...xy)=>{
    const points=[]
    for(let i=0;i<xy.length;i+=2)points.push([a+2*xy[i],b+2*xy[i+1]])
    add(points,width,level)
  }
}

// Port Meadow, Binsey and the approach to Osney Bridge
const meadow=inset(-2200,-2100,thames)
meadow(49,108,-10,128,14,140,61,157,99,160,144,180,185,201,239,217,296,240,342,266,382,302,400,373,406,401,413,433,437,449,475,474,511,494,542,517,609)
meadow(13,199,233,220,259,229,255,221,198)
const osney=inset(-1500,-900,thames)
osney(30,167,9,181,47,198,102,210,122,260,165,276,186,297,242,319,274,393,360,402,379,406,414,426,435,426,453,415,474,404,505)
// Osney plate at 3 px/m. The west bank follows the outer edge of
// East Street, with the channel widening opposite Barrett Street.
add([[-692,110],[-701,134],[-699,160],[-695,201],[-690,248],[-688,270]],17,thames)
add([[-688,270],[-685,290],[-682,330],[-678,367],[-674,407],[-672,436]],14,thames)
add([[-672,436],[-672,460],[-669,487],[-667,520]],19,thames)
add([[-667,520],[-662,557],[-654,590],[-636,621],[-611,648],[-576,696]],23,thames)
osney(13,178,45,269,125,288,151,293,206,308,241,353,302,405,358,422,373,432,414)
osney(14,405,414,369,424,326,428,261,449,216,452,198,478,173,485,131,525,110,528,104,587)
osney(11,110,528,74,506,60,489,39,480,-5,435)

// The Oxford Canal and the Castle Mill Stream above Hythe Bridge
const north=inset(-1100,-2100,()=>-6.632)
north(10,177,-5,237,116,265,183,283,268,289,351,278,416,267,459,265,486,255,514,253,574)
add(pound,10,()=>-6.632)
export const basin=[[-144.4,160],[-135,178],[-103,206],[-88,215],[-60,226],[-29,233],[6,245]]
export const berth=[[-135,178],[-118,178],[-102,175]]
add(basin,10,()=>-6.632)
add(berth,8,()=>-6.632)
add(lower,17,()=>-7.112)
add(sheepwash,14,()=>-7.112)
export const lockLevel=z=>-6.632-.48*clamp((z+136)/27)
add(lockCut,4.6,lockLevel)

// Osney Lock, mill race and the split around the railway bridge
const lock=inset(-1200,200,thames)
lock(23,312,248,391,297,410,327,447,339,511,329,527,334,534,348,534,367,544,379,585,398,600,397,629,363,653,345,674,333)
lock(28,675,332,687,320,695,317.5)
lock(12,266.5,160,260,184,259,198,266,208,287,239,315,268,389,311,411,332)
const millRace=inset(-1200,200,z=>-7.112-2.028*clamp((z-495)/360))
// Castle Mill Stream at Abbey Place. Follow the two bends past the
// end of Thames Street and the old bathing place on the Oxford sheet.
millRace(15,564.75,147.5,562,160,557,171,551,181,546,191,545,201,547,210,552,214,567,215,575,217,578,222,578,228,574,235,569,238,560,240,556,244,555,250,556,255,556,263,550,283,550,296,556,311,557,327,559,343,561,357,566,372,568,390)
lock(21,-6,430,52,426,77,438,111,434,195,396,216,400,243,405,281,402,352,383,408,361,447,339)
// Backwater outside West Street and the cut behind South Street.
add([[-688,283],[-723,288],[-775,289],[-790,291],[-803,307],[-824,333],
  [-835,354],[-847,386],[-864,411],[-874,444],[-886,465],[-892,493],
  [-892,518],[-887,527],[-870,529],[-847,525],[-835,526],[-827,544],
  [-818,560],[-799,573],[-762,593],[-742,613],[-716,627],[-688,616],[-668,616]],8,thames)
add([[-870,286],[-881,304],[-888,347],[-879,377],[-867,408]],4,thames)
// Isis below the college boathouses, Longbridges and Iffley
const south=inset(800,1000,()=>-9.14)
south(59,105,171,104,199,111,223,122,254,149,291,183,321,209,378,248,399,275,450,303,490,319,536,328,590,336,657,353,735,350,804,361,834,399,894,392,933,381,958)
south(23,183,321,186,402,210,458,216,490,205,520,217,554,214,572,193,591,193,613,182,642,155,677,167,733,174,794,150,855,153,884,140,915,157,959)
south(9,189,402,172,418,164,438,173,470,204,504,190,525,162,572,184,601,164,636,181,644)
south(8,164.5,130,184,116,208,121,243,129,260,157,266,190,258,213,307,280,304,293,260,335,242,330,226,349,230,380,257,401)

// Cherwell at the Parks, Parson's Pleasure and the Magdalen channels
// Boundary brook from the footbridge at Parson's Pleasure.
const brook=inset(1166,-647,cherwell)
brook(2.3,0,0,12,-10,24,-23,35,-36,41,-55,52,-72,75,-85,71,-92,77,-106,75,-140,84,-148,82,-157,92,-170,87,-177,94,-184,90,-198,95,-207,108,-209,101,-218,114,-227,122,-222,119,-237,132,-240,126,-247,140,-253,150,-267,168,-281,194,-301,228,-313,274,-342,304,-365)
const parks=inset(0,-2100,cherwell)
parks(19,418,10,405.5,41,379,104,365,122,324,130,308,143,301,200,305,225,326,288,336,352,355,359,375,360,390,371,398,401,399,425)
// Between the printed banks. Branches shown in BNG metres from the
// northern edge of the study reach, with a second arm above the rollers.
function reach(width,...xy){
  const points=[]
  for(let i=0;i<xy.length;i+=2)points.push([xy[i],xy[i+1]])
  add(points,width,cherwell)
}
reach(20,798,-1250,800,-1211,801,-1176,804,-1134,806,-1097,807,-1070,799,-1052,
  797,-1026,801,-989,805,-963,817,-944,832,-919,846,-895,870,-860,893,-830,
  920,-790,940,-760,961,-727,980,-694,990,-673)
reach(14,990,-673,997,-655,1006,-638,1016,-620,1026,-600,1030,-584,1037,-565,
  1048,-542,1055,-517,1064,-482,1067,-475)
// Holywell millstream. Link the Parks to the head of the channel at
// Holywell Ford, with the bend below Napper’s footbridge.
reach(12,1067,-475,1079,-428,1095,-370,1110,-323,1126,-281,1140,-247,1153,-208,1163,-171,1174,-138,1182,-108)
reach(11,992,-679,1009,-667,1024,-649)
reach(17,1024,-649,1046,-634,1061,-626,1076,-625,1091,-628,1108,-644,1122,-659)
reach(12,992,-1022,1007,-1000,1017,-982,1023,-957,1036,-935,1045,-912,
  1044,-882,1047,-849,1057,-823,1066,-809,1069,-789,1078,-762,1080,-747,
  1091,-734,1106,-720,1113,-698,1118,-675,1122,-659)
reach(23,1122,-659,1135,-650,1146,-637,1157,-622,1161,-608,1158,-591,
  1157,-572,1161,-557,1174,-537,1194,-507,1212,-486,1234,-475)
reach(10,1147,-607,1139,-600,1134,-590,1133,-579,1134,-559,1140,-547,
  1152,-533,1165,-506,1186,-479,1190,-475)
const magdalen=inset(750,-850,cherwell)
// Mill stream and the western arm enclose Mesopotamia Walk.
reach(19,1234,-475,1260,-484,1286,-486,1305,-486,1324,-479,1354,-464,
  1387,-446,1426,-428,1476,-402,1526,-373,1554,-352,1575,-329,1590,-305,
  1614,-261,1638,-219,1651,-201,1659,-189)
reach(11,1190,-475,1201,-452,1200,-431,1216,-416,1233,-411,1257,-422,1274,-423,
  1297,-412,1304,-411,1331,-442,1355,-430,1395,-410,1415,-398,1424,-381,1432,-370,
  1458,-371,1478,-378,1504,-366,1521,-359,1514,-336,1529,-313,1557,-271,1576,-259,
  1604,-217,1618,-173,1644,-157)
reach(7,1659,-189,1669,-187,1671,-178,1670,-165)
reach(14,1670,-165,1669,-154,1667,-120,1668,-72,1665,-47,1674,-12,1672,1,
  1657,23,1644,78,1645,100,1628,158,1613,207,1581,258,1542,300,1510,327,1446,365)
reach(7,1644,-157,1658,-116,1660,-84,1654,-68,1665,-47)
magdalen(14,447,464,396,455,387,491,364,517,327,550,283,585,224,606,191,619,205,650)
magdalen(10,396,455,258,437,221,451,219,557,205,599,191,619)

// Index only nearby banks when grading the terrain grid. Distances are
// signed so that tributaries cut through the bank of the receiving river.
const cells=spatialIndex(64)
for(const {points,width,level} of reaches){
  // Quays and towpaths here already use level platforms in terrain.js.
  if(points===basin||points===berth||points===pound||points===lower||points===sheepwash)continue
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,r=width/2
    const segment={x,z,dx,dz,r,level}
    const pad=r+6
    cells.add(segment,Math.min(x,u)-pad,Math.min(z,v)-pad,Math.max(x,u)+pad,Math.max(z,v)+pad)
  }
}
function lakeDistance(x,z){
  let inside=false,d=Infinity
  let [a,b]=worcesterLake.at(-1)
  for(const [u,v] of worcesterLake){
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
    const dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz))
    a=u;b=v
  }
  return inside?-d:d
}
function nearestBank(x,z,grading=false){
  let distance=6,y,lock=false
  if(x>-315&&x< -154&&z> -100&&z<36){
    distance=lakeDistance(x,z)
    y=lakeLevel
  }
  const nearby=cells.at(x,z)
  if(nearby)for(const {x:a,z:b,dx,dz,r,level} of nearby){
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    // Narrow brooks need clearance between samples on the 4 m grid.
    const d=Math.hypot(x-a-t*dx,z-b-t*dz)-(grading?Math.max(3,r):r)
    if(d<distance){
      distance=d
      y=level(b+t*dz)
      lock=level===lockLevel
    }
  }
  return distance<6?{distance,y,lock}:null
}
export function inValleyWater(x,z){
  const bank=nearestBank(x,z)
  return bank!==null&&bank.distance<0
}
export function valleyBed(x,z,h){
  const bank=nearestBank(x,z,true)
  if(!bank)return h
  const {distance,y}=bank
  if(bank.lock)return Math.min(h,lockLevel(z)-.12+.13*Math.max(0,distance-1))
  const bed=y+Math.max(-1.1,Math.min(.46,distance*.25-.09))
  const t=clamp((distance-1)/5)
  return bed+(h-bed)*t*t*(3-2*t)
}
