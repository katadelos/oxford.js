import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {run,face,shell,pitch,wall,stack,opening,sash,door,pediment,arch,ash,trim,stone,shadow,slate,pane,iron,oak,brick,gilt,cream,sides,pi,surface} from './highSouthStone.js'

// Holywell Street. Each plot follows the break in the OS frontage and a
// separate ground datum. Ridge groups are from the EA surface. Upper floors,
// shop usage and dormers refer to Oxford History, Holywell, north side.
// Fronts lost to later college extensions, rear wings and colours are inferred.
const plaster='#ded7c4',chalk='#e7dfca',rose='#d4afa1',sage='#bec3ae',buff='#cdb390'
const tile='#795046',timber='#463529',paint='#25433d'
function projecting(f,x,y,w,h,c){
  f.box(x,y,.284,w*.888,h+.348,.633,c)
  const b=face(f,x,.588)
  opening(b,0,y,w*.857,h,3)
  for(const k of sides)f.box(x,y+k*(h/2+.214),.273,w+.122,.158,.976,trim)
}
function attic(f,x,h,w,d,c,oriel=false){
  const t=face(f,x,oriel?.457:0)
  const rise=Math.min(1.984,w*.527)
  t.box(0,h+.429,-.096,w,.99,.344,c)
  t.gable(0,h+.917,-.11,.344,rise,w,c,pi/2)
  const bar=face(t,0,-d*.25,pi/2)
  for(const k of sides){
    bar.box(0,h+.9+rise/2,k*w/4,d*.51,.112,Math.hypot(w/2,rise)+.18,slate,0,0,k*Math.atan2(2*rise,w))
    t.beam(k*w*.527,h+.86,.103,0,h+rise+.989,.103,.133,oriel?timber:trim)
    t.box(k*(w/2-.062),h+.363,-d*.109,.146,1.079,d*.242,c)
  }
  opening(t,0,h+.761,Math.min(1.651,w*.618),1.266,3,1)
}
function shop(f,x,w,name,c=paint){
  const b=face(f,x,0)
  b.box(0,1.198,.157,w,3.742,.437,c)
  door(face(b,0,.289),0,1.066,2.384,c)
  for(const k of sides){
    const a=k*(w+1.18)/4,v=(w-1.695)/2
    b.box(a,1.565,.412,v,1.848,.159,pane)
    b.box(a,.625,.448,v+.187,.12,.263,c)
    for(const i of [-1,0,1])b.box(a+i*v/4,1.578,.53,.057,1.871,.073,trim)
    for(const y of [1.134,1.916])b.box(a,y,.526,v,.067,.089,trim)
    for(let i=0;i<5;i++){
      const u=a+v*(i-2)/5
      b.box(u,.856,.548,v*.146,.347,.105,i%2?buff:oak)
    }
  }
  b.box(0,3.028,.337,w+.117,.136,.719,c)
  if(name)b.sign(name,0,2.742,.497,w-.116,.436,c,gilt)
}
function house(a,b,A,B,d,h,r,c,n,levels,entry,kind='',gables=0){
  const f=run(a,b,A,B),w=f.w
  const rear=shell(f,d,h,r,c,kind==='rubble'?tile:slate)
  if(kind==='parapet'||kind==='rustic'||kind==='bow'){
    f.box(0,h+.185,.073,w,.439,.371,c)
    f.box(0,h+.417,.126,w+.032,.127,.467,trim)
  }
  if(kind==='rustic'){
    f.box(0,1.261,.094,w,3.957,.236,stone)
    for(let j=0;j<9;j++)f.box(0,j*.407,.213,w,.029,.057,shadow)
  }
  if(kind==='timber'){
    for(const y of [2.909,h-.361])f.box(0,y,.166,w,.227,.441,timber)
    for(const k of sides)f.box(k*(w/2-.106),h/2,.141,.212,h,.277,timber)
  }
  const step=w/n,dy=h/levels
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step,y=(j+.565)*dy,ht=Math.min(2.072,dy*(j===levels-1?.531:.656))
    const v=Math.min(step*.635,1.381)
    if(!j&&i===entry){
      door(face(f,x,kind==='rustic'?.175:0),0,1.135,2.471)
      if(kind==='rustic')pediment(face(f,0,.247),x,2.713,1.832,.402)
    }else if(kind==='bow'||kind==='timber'&&j===1||kind==='rubble'&&i===0){
      projecting(f,x,y,Math.min(2.548,step*.754),ht,c)
      if(kind==='timber')for(const k of sides)f.beam(x+k*.636,y-ht/2-.977,.148,x+k*.636,y-ht/2-.202,.713,.148,timber)
    }else if(kind==='rubble'||kind==='timber')opening(f,x,y,Math.min(2.117,step*.686),ht,3,1)
    else sash(face(f,0,kind==='rustic'&&!j?.205:0),x,y,v,ht)
    if(j===1)sash(rear,x,y,v*.885,ht*.862,2)
  }
  if(kind==='parapet'||kind==='rustic')f.box(0,dy,.127,w,.141,.442,trim)
  for(let i=0;i<gables;i++){
    const u=w*((i+.5)/gables-.5)
    if(kind==='dormer')attic(face(f,0,-.621),u,h-.182,1.912,d,c)
    else attic(f,u,h-.264,Math.min(4.27,w/gables*.904),d,kind==='rubble'?plaster:c,kind==='timber')
  }
  for(const k of sides)if(k===1||w>9.338)stack(f,k*(w/2-.446),h+r-.347,-d/2,3,brick)
  return f
}
function coach(a,b,A,B,d,h,c){
  const f=run(a,b,A,B)
  f.box(0,(3.013+h)/2,-d/2,f.w,h-3.013,d,c)
  f.box(0,3.079,-d/2,f.w,.257,d+.217,timber)
  for(const k of sides){
    f.box(k*(f.w/2-.116),1.13,-d/2,.237,4.044,d,c)
    f.block(k*(f.w/2-.116),-d/2,.237,d)
  }
  sash(f,0,4.65,1.353,1.63)
  if(h>8.2)sash(f,0,7.511,1.125,1.283)
  pitch(f,0,h,-d/2,f.w,d,2.381)
  return f
}
function kingsArms(){
  const pub=house(561.71,-18.998,571.161,-21.234,10.929,9.221,2.801,plaster,3,3,1,'parapet')
  house(571.161,-21.234,580.146,-23.392,10.31,8.833,2.748,'#c5b879',3,3,1)
  const f=face(pub,-pub.w/2,-5.421,-pi/2)
  for(const k of sides)for(const y of [1.745,4.682,7.74])sash(f,k*3.183,y,1.503,1.777)
  for(const y of [4.682,7.74])sash(f,0,y,1.329,1.841)
  door(f,0,1.839,2.715)
  f.sign('KING’S ARMS HOTEL',0,3.114,.469,7.836,.579,paint,gilt)
  pub.sign('KING’S  ARMS',0,3.055,.484,8.387,.461,paint,gilt)
  pub.box(-3.971,4.991,1.101,.084,.102,2.172,iron)
  pub.box(-3.971,4.094,1.443,.152,1.449,1.129,paint)
  for(const k of sides){
    pub.cyl(-3.971+k*.084,4.192,1.443,.41,.41,.077,gilt,10,0,0,pi/2)
    pub.cyl(-3.971+k*.133,4.192,1.443,.31,.31,.077,'#854535',8,0,0,pi/2)
  }
  house(556.231,-48.366,561.499,-33.476,7.421,7.712,2.716,buff,4,3,2)
  house(563.198,-43.126,581.727,-46.929,4.705,5.997,2.352,stone,5,2,2)
  house(579.116,-46.673,581.934,-33.175,6.401,6.831,2.184,stone,4,2,2)
  house(587.279,-46.813,590.109,-25.546,5.487,6.113,2.74,brick,5,2,2)
  const shop39=house(580.146,-23.392,589.602,-24.312,10.892,6.273,3.286,plaster,4,2,1,'dormer',2)
  shop(shop39,0,shop39.w,'R. GILLMAN   ·   BOOT MAKER',timber)
  coach(589.602,-24.312,594.425,-24.945,9.613,6.009,stone)
  house(594.425,-24.945,598.434,-25.268,9.64,8.617,2.262,'#c0d0cb',1,3,0,'parapet')
  house(598.434,-25.268,608.02,-26.127,14.247,10.219,2.561,buff,4,3,1,'parapet')
  const knowles=house(608.02,-26.127,617.088,-26.591,12.639,8.547,2.69,plaster,3,3,1)
  shop(knowles,0,knowles.w,'KNOWLES  &  SON',paint)
  coach(617.088,-26.591,619.98,-26.724,5.865,6.234,plaster)
  house(619.98,-26.724,630.982,-27.365,10.912,5.766,3.356,chalk,3,2,1,'timber',3)
}
// The listed Music Room is 65 by 32 feet, 30 feet high. Its forecourt,
// two round-headed lower lights, three upper sashes, blind oculus and
// enclosed northern apse are distinct from the neighbouring houses.
function music(g){
  const f=run(633.966,-40.046,643.921,-40.451)
  shell(f,17.998,9.144,2.793,plaster)
  f.cyl(0,3.781,-16.461,4.027,4.027,9.694,stone,24)
  f.cyl(0,9.719,-16.461,.423,4.205,2.471,slate,24)
  f.block(0,-17.912,6.242,4.714)
  f.box(0,2.006,1.121,10.113,6.298,2.439,chalk)
  f.block(0,1.21,10.171,2.412)
  for(const y of [5.094,9.004])f.box(0,y,y>8?.091:.991,10.346,.25,y>8?.623:3.074,trim)
  pediment(f,0,9.219,10.266,2.668)
  for(const [c,r,z] of [[trim,.562,.251],[stone,.434,.263],[plaster,.351,.277]])f.cyl(0,10.251,z,r,r,.097,c,28,0,pi/2)
  for(const x of [-3.027,0,3.027])sash(f,x,6.241,1.294,1.61)
  const entrance=face(f,0,2.341)
  door(entrance,0,1.928,3.171,paint)
  pediment(entrance,0,3.511,2.996,.797)
  function light(w,x,y,r){
    w.box(x,y-1.372,.056,r*2+.31,3.036,.124,trim)
    w.box(x,y-1.384,.149,r*2,2.852,.098,pane)
    w.cyl(x,y,.142,r,r,.099,pane,24,0,pi/2)
    arch(w,x,y,r+.038,r+.044,.215,.134)
    for(const k of sides)w.box(x+k*r*.352,y-1.093,.212,.057,3.366,.093,cream)
    for(let i=0;i<5;i++)w.box(x,y-i*.579,.213,r*2,.058,.077,cream)
  }
  for(const k of sides){
    light(entrance,k*3.318,3.464,.674)
    const side=face(f,k*f.w/2,-9.103,k*pi/2)
    for(let i=-2;i<=2;i++)light(side,3.415*i,6.824,1.037)
  }
  for(const [x,X] of [[631.032,639.985],[642.651,652.918]]){
    const edge=wall(x,-27.784,X,-27.938,.352)
    edge.box(0,1.543,.015,edge.w,.094,.079,iron)
    const n=Math.floor(edge.w/.181)
    for(let i=0;i<=n;i++){
      const u=edge.w*(i/n-.5)
      edge.box(u,1.076,0,.032,1.58,.042,iron)
      edge.cyl(u,1.936,0,.008,.063,.214,iron,5)
    }
  }
  for(const x of [639.985,642.651]){
    f.box(x-638.974,.704,12.572,.496,2.613,.508,stone)
    f.ball(x-638.974,2.211,12.572,.243,.268,.243,trim)
  }
  surface(g,642,-32.653,21.876,10.306,-.023,.058,'#bcaa8e')
  surface(g,636.517,-32.149,6.024,8.531,-.023,.082,'#818648')
  tree(g,...world(633.548,-32.592),7.628)
}

function north(g){
  // Nos. 33–24 between the Music Room and the mouth of Mansfield Road.
  house(652.918,-28.207,664.927,-28.473,12.854,10.11,2.718,'#b29b73',3,3,1,'rustic')
  house(664.927,-28.473,675.313,-28.196,15.551,9.143,2.344,ash,4,3,2,'parapet')
  coach(675.313,-28.196,678.416,-28.114,8.537,9.016,ash)
  house(678.416,-28.114,682.369,-27.963,7.186,8.147,2.644,plaster,1,3,0)
  house(682.369,-27.963,687.127,-27.63,19.263,6.026,3.182,rose,1,2,0,'rubble',1)
  const archway=coach(687.127,-27.63,692.399,-27.316,14.653,6.109,sage)
  attic(archway,0,5.925,3.775,11.876,rose)
  house(692.399,-27.316,695.844,-27.094,7.588,7.686,2.152,plaster,1,3,0)
  house(695.844,-27.094,702.964,-26.775,13.116,9.171,2.611,chalk,2,3,0,'bow')
  house(702.964,-26.775,710.812,-26.35,14.919,8.636,2.466,rose,2,3,0,'parapet')
  house(710.812,-26.35,716.573,-25.92,12.384,9.237,2.743,sage,2,3,0,'parapet')
  house(716.573,-25.92,724.711,-25.337,13.26,8.355,2.511,plaster,3,3,1)
  const merritt=house(724.711,-25.337,733.529,-24.269,15.341,8.213,2.864,buff,2,3,0,'bow')
  shop(merritt,0,merritt.w,'M. E. MERRITT   ·   BOOKSELLER',paint)
  house(733.529,-24.269,738.808,-23.591,10.124,8.494,2.772,chalk,2,3,0,'dormer',1)
  house(738.843,-34.022,738.43,-45.771,4.698,5.533,2.115,brick,4,2,1)
  // Eastern row. The four-storey carriage house and its lower neighbour
  // change the roof line sharply. The long gardens fall towards St Cross.
  house(751.466,-20.851,759.672,-19.967,9.932,8.667,2.111,plaster,3,3,0)
  house(759.672,-19.967,766.437,-18.919,11.411,10.383,2.081,'#b9b7a7',2,4,0,'parapet')
  house(766.437,-18.919,772.724,-18.074,11.493,10.927,2.117,'#bfc8c5',3,4,-1,'parapet')
  coach(772.724,-18.074,775.871,-17.616,8.217,10.919,'#bfc8c5')
  house(775.871,-17.616,782.797,-16.406,11.147,9.028,2.735,rose,3,3,2,'parapet')
  house(782.797,-16.406,789.624,-15.342,10.372,6.395,3.178,plaster,2,2,1,'gable',2)
  coach(789.624,-15.342,793.606,-14.684,8.978,6.121,stone)
  house(793.606,-14.684,801.622,-13.873,14.516,6.775,2.766,sage,3,2,1,'dormer',2)
  house(801.622,-13.873,805.94,-13.309,6.829,7.911,1.957,rose,1,3,0)
  const cottage=house(805.94,-13.309,813.522,-12.535,9.329,6.251,3.218,ash,3,2,1,'rubble',2)
  for(const k of sides)pediment(cottage,k*1.884,6.145,3.095,1.979)
  house(813.522,-12.535,818.018,-11.818,14.745,7.891,2.326,chalk,2,3,1)
  house(818.018,-11.818,823.016,-11.068,13.682,8.722,2.27,sage,2,3,0)
  house(823.016,-11.068,827.231,-10.619,10.391,8.198,2.362,buff,1,3,0,'bow')
  house(827.231,-10.619,833.925,-9.719,13.452,8.317,2.134,plaster,2,3,1,'parapet')
  wall(833.925,-9.719,839.484,-9.139,3.103)
  house(839.484,-9.139,849.987,-7.689,10.688,8.276,2.863,buff,3,3,0,'dormer',2)
  house(849.987,-7.689,861.799,-6.198,12.992,8.829,2.375,chalk,4,3,1,'rustic')
  house(861.799,-6.198,866.038,-5.819,10.066,8.196,2.619,plaster,1,3,0,'bow')
  house(866.038,-5.819,870.996,-5.235,8.734,6.649,3.101,'#bdd3c6',2,2,0,'gable',1)
  house(870.996,-5.235,875.977,-4.587,10.839,8.156,2.021,plaster,1,3,0,'bow')
  house(875.977,-4.587,889.627,-2.558,11.726,6.237,3.518,stone,4,2,2,'rubble',4)
  house(889.627,-2.558,891.597,-2.389,7.661,6.13,2.772,chalk,1,2,0)
  house(891.597,-2.389,907.259,.789,8.573,8.381,2.431,chalk,4,3,1,'timber')
  const corner=house(907.259,.789,919.494,4.373,13.927,9.213,2.551,'#af966b',5,3,2,'parapet')
  arch(corner,0,2.365,1.269,.993,.253,.36)
  for(const k of sides)corner.box(k*1.174,.821,.218,.361,3.131,.544,trim)
  for(const edge of [
    [680.441,-33.871,674.896,-69.773],
    [686.292,-47.871,681.896,-73.431],[696.233,-40.892,691.117,-69.935],
    [704.232,-43.712,696.124,-73.163],[737.872,-54.442,709.112,-53.319],
    [753.926,-30.417,753.271,-69.337],[766.286,-29.171,771.141,-70.426],
    [789.258,-25.837,795.587,-64.522],[804.416,-20.831,805.923,-56.112],
    [818.973,-25.616,822.011,-62.079],[843.418,-20.348,848.983,-52.271],
    [864.224,-15.349,870.011,-47.561],[876.147,-13.877,881.444,-46.014],
    [891.077,-11.217,898.314,-46.156],[907.895,-12.029,910.413,-43.931],
    [848.767,-52.344,910.449,-43.943],[916.521,-8.674,925.906,-38.736]
  ])wall(...edge,2.331)
  for(const [x,z,h] of [[644,-71,9],[664,-60,8],[718,-44,7],[737,-51,8],[786,-51,9],[809,-35,6],[826,-49,9],[846,-31,9],[870,-40,7],[897,-38,11],[909,-34,8],[916,-46,11]])tree(g,...world(x,z),h)
}
function southernPlots(){
  // Holywell before the Jackson extensions to Hertford. Breaks under
  // the coachways and the crooked public passage remain open.
  for(const p of [
    [593.211,-16.157,584.46,-14.982,9.463,9.398,3.443,buff,3,3,1],
    [609.656,-17.389,593.211,-16.157,8.151,9.134,3.164,ash,5,3,2,'dormer',3],
    [619.173,-18.233,609.656,-17.389,10.51,9.416,3.166,plaster,3,3,0],
    [621.347,6.887,620.093,-7.783,8.871,8.467,2.511,ash,4,3,2],
    [629.887,-18.844,621.017,-18.479,10.614,7.671,2.501,buff,3,3,1],
    [636.688,-18.986,632.577,-18.731,11.544,8.173,2.845,rose,1,3,0],
    [642.093,-19.177,636.688,-18.986,6.162,8.511,2.414,chalk,2,3,1],
    [649.747,-19.132,642.093,-19.177,9.851,8.534,2.458,plaster,3,3,2],
    [663.723,-19.128,654.077,-19.224,7.171,8.585,2.414,ash,3,3,2],
    [669.142,-18.993,663.723,-19.128,10.274,9.721,2.361,chalk,2,3,0,'parapet'],
    [675.947,-18.744,669.142,-18.993,8.974,8.334,2.796,plaster,2,3,0],
    [684.241,-18.439,675.947,-18.744,10.725,9.522,2.617,buff,3,3,0,'rustic'],
    [689.721,-18.162,684.241,-18.439,12.111,8.936,3.034,rose,2,3,1],
    [697.512,-17.754,689.721,-18.162,10.722,9.016,2.311,plaster,2,3,0],
    [706.638,-17.294,697.512,-17.754,11.371,9.128,2.813,chalk,3,3,1,'rustic'],
    [724.734,-15.331,716.689,-16.188,8.11,7.191,2.63,ash,3,2,0,'dormer',2],
    [731.77,-14.036,724.734,-15.331,9.978,8.778,2.782,buff,2,3,1],
    [695.247,16.849,722.981,20.956,13.894,6.866,3.246,stone,7,2,3],
    [600.312,34.614,613.176,35.21,9.337,8.851,2.476,ash,4,3,2],
    [613.176,35.21,628.828,36.198,11.496,7.258,2.116,plaster,5,2,0],
    [606.521,24.726,607.748,7.809,7.376,8.247,2.422,stone,5,3,1]
  ])house(...p)
  coach(632.577,-18.731,629.887,-18.844,6.521,6.369,buff)
  coach(710.128,-16.977,706.638,-17.294,6.558,8.924,plaster)
  wall(710.128,-16.977,716.689,-16.188,2.484)
  // The Turf jetty and the low roof tucked into the angle behind the
  // houses. The name and approach are documented, joinery is conjectural.
  const tavern=house(642.411,19.087,649.142,19.316,11.66,5.172,2.457,plaster,3,2,1,'timber')
  tavern.box(0,2.856,.739,5.33,.442,.108,paint)
  tavern.sign('TURF TAVERN',0,2.856,.801,5.243,.406,paint,gilt)
  house(648.892,8.117,649.421,-7.148,4.122,5.687,2.342,stone,4,2,0)
  house(655.284,16.349,671.537,18.216,5.126,5.462,2.364,stone,5,2,1)
  house(618.634,12.416,640.878,13.116,3.539,4.51,1.985,brick,6,2,2)
  house(621.423,29.433,646.841,30.247,6.553,6.414,2.441,stone,7,2,0)
  for(const p of [[651.789,-18.788,650.249,5.813],[654.288,-12.877,653.375,4.924],
    [653.375,4.924,652.331,18.711],[652.331,18.711,675.308,22.746],
    [647.131,30.053,648.107,23.955],[648.734,20.036,648.863,19.233],[649.686,35.012,638.783,33.915],
    [653.456,4.498,687.138,7.483],[689.211,18.347,689.398,-6.139]])wall(...p,2.331)
}
export function holywell(s){
  kingsArms()
  music(s)
  north(s)
  southernPlots()
}
