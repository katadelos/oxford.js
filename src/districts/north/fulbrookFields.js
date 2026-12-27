import {parcel,path,oval} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {shrub,tree} from '../../landscape/trees.js'
import {quick,fieldWall,clumps,cressBeds,springHeads} from './fulbrookFieldsBanks.js'
import {current} from '../../landscape/v2/season.js'
import {spinneys} from './fulbrookFieldsWoods.js'
import {dryWall} from './duckWalls.js'
import {cultivated,gardenGround} from './fulbrookFieldsCrops.js'
import {fulbrookPastures} from './fulbrookPastures.js'

// Fulbrook, 1913. OS 25-inch SP2412–2813, Burford and Swinbrook
// insets. Field numbers refer to the plates. Kelly's Oxfordshire p.96
// (Leicester p16445coll4/307662) gives stone brash over rock, wheat,
// barley, oats and turnips. No crop return for an individual field.
// Keep the common planting date. Heights in this file are metres.
const growth=current.growth
const worn={colour:'#9e8b63',height:0,priority:12}
const trodden={colour:'#959052',height:.056,priority:8}
const margin={colour:'#7d8744',height:.32*growth,priority:4}

function divisions(g,boundaries,paths=[]){
  farmlandV2(g,{parcels:[],paths,boundaries})
}

// Fruit symbols are conventional. Retain the breaks in the previous
// set-out, using a low trained standard and shorter turf under its crown.
// Leave a collar of longer growth at the heel where the blade misses it.
function orchard(stems,points,trees){
  parcel(points,{colour:'#87914f',height:.145*growth,priority:3})
  for(const [a,b,height] of trees){
    const seed=(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0
    stems.push({a,b,height,species:'orchard',seed})
    oval(a,b,.46*height,.34*height,seed%7,{colour:'#788443',height:.089*growth,priority:4})
    oval(a,b,.62,.49,seed%7,margin)
  }
}

function orchardCloses(g,stems){
  // 95. Follow the re-entrant corner at 110. The farm way divides
  // inside the orchard. Both its entry and exit must remain open.
  const lower=[[-25091,-6446],[-25076,-6455],[-25006,-6467],[-25002,-6453],
    [-25003,-6381],[-25011,-6381],[-25009,-6356],[-25015,-6352],
    [-25061,-6350],[-25066,-6389],[-25076,-6393]]
  orchard(stems,lower,[
    [-25082,-6446,4.2],[-25067,-6451,5.6],[-25050,-6453,5.1],[-25032,-6455,4.6],[-25017,-6458,5.9],
    [-25078,-6432,4.8],[-25061,-6435,5.2],[-25045,-6439,4.4],[-25028,-6441,5.6],[-25013,-6443,5.1],
    [-25071,-6415,5.1],[-25055,-6418,5.9],[-25038,-6421,5.8],[-25023,-6423,5.3],[-25009,-6425,4.8],
    [-25066,-6399,3.9],[-25052,-6402,5.1],[-25037,-6405,5.5],[-25019,-6407,5.2],
    [-25049,-6385,4.5],[-25036,-6388,5.3],[-25015,-6389,4.7],
    [-25052,-6370,5.3],[-25039,-6371,6],[-25019,-6373,4.2],
    [-25047,-6356,4.1],[-25036,-6357,5.2],[-25024,-6358,4.8]
  ])
  divisions(g,[
    {id:'95',kind:'hedge',management:'laid',brush:-1,points:[lower[3],lower[4],lower[5],lower[6],lower[7],
      [-25058.5,-6350]],gaps:[[110,3.55]]},
    {id:'95-w',kind:'hedge',management:'trimmed',points:[[-25068,-6383.5],[-25066,-6373],
      [-25065,-6350]],gaps:[]}
  ])
  dryWall([lower[0],[-25084,-6422],[-25077,-6395]],.93)
  path([[-25058,-6383],[-25043,-6386],[-25024,-6379],[-25013,-6367]],1.12,trodden)

  // 99. The churchyard wall forms the west edge. Turn the lower fence
  // back to the row of cottages, with room for a wicket behind them.
  const upper=[[-25127,-6566],[-25121,-6570],[-25089,-6575],[-25061,-6577],
    [-25058,-6565],[-25067,-6491],[-25105,-6487],[-25106,-6502],[-25120,-6500]]
  orchard(stems,upper,[
    [-25118,-6563,4.7],[-25102,-6566,6.4],[-25083,-6569,5.3],[-25067,-6572,5.8],
    [-25118,-6547,5.9],[-25082,-6551,4.9],[-25069,-6553,5.4],
    [-25115,-6530,5.7],[-25099,-6533,4.1],[-25083,-6535,5.5],[-25067,-6537,5.8],
    [-25115,-6514,4.8],[-25097,-6516,5.1],[-25079,-6519,5.7],[-25067,-6519,4.7],
    [-25097,-6500,5.8],[-25079,-6501,5.3]
  ])
  divisions(g,[
    {id:'99',kind:'hedge',management:'trimmed',points:upper.slice(0,4),gaps:[[45.48,3.4]]},
    {id:'99-yard',kind:'fence',points:[upper[7],upper[8]],gaps:[[12.12,1.81]]}
  ])
  path([[-25118,-6499],[-25118,-6505],[-25106,-6517],[-25106,-6550],[-25083,-6576],[-25081,-6580]],1.17,trodden)
}

const grazed={colour:'#8c9553',height:.138*growth,priority:1}
const short={colour:'#90934e',height:.087*growth,priority:1}
const rough={colour:'#93944a',height:.238*growth,priority:1}
const meadow={colour:'#79894b',height:.27*growth,priority:1}
const damp={colour:'#6e8144',height:.37*growth,priority:2}
const thorn={hawthorn:.68,blackthorn:.23,hazel:.09}
function standards(stems,rows){
  for(const [species,a,b,height] of rows){
    const seed=(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0
    stems.push({a,b,height,species,seed})
  }
}

// 157–162. The double line leaving the beds runs beneath the scarp.
// Compare the high dry horseshoe above the road labelled Quarry. The
// conifer signs are on the downhill side, separated from the cut.
function valley(g,stems){
  const edge=[[-26632,-6297],[-26528,-6271],[-26484,-6242],[-26459,-6223],
    [-26409,-6189],[-26382,-6167],[-26303,-6137]]
  parcel([[-26700,-6493],[-26662,-6479],[-26613,-6419],[-26634,-6374],[-26700,-6367]],grazed)
  parcel([[-26634,-6374],[-26604,-6411],[-26586,-6397],[-26516,-6358],[-26491,-6339],[-26501,-6321]],short)
  parcel([[-26700,-6367],[-26634,-6374],[-26631,-6336],[-26700,-6327]],meadow)
  parcel([[-26700,-6324],[-26633,-6337],[-26501,-6292],[-26476,-6277],
    [-26483,-6244],...edge.slice(3),[-26700,-6138]],meadow)
  parcel([[-26500,-6321],[-26492,-6338],[-26442,-6298],[-26413,-6269],
    [-26367,-6213],[-26343,-6193],[-26311,-6175],[-26278,-6165],[-26274,-6137],
    ...edge.slice(2).reverse(),[-26472,-6274],[-26473,-6291]],rough)
  path(edge,11.5,damp)
  path([[-26504,-6320],[-26632,-6374],[-26684,-6369]],1.8,margin)
  quick([[-26700,-6367],[-26634,-6374],[-26603,-6412]],.97)
  quick([[-26634,-6374],[-26630,-6339]],1.25,1.42)
  divisions(g,[
    {id:'158',kind:'hedge',points:[[-26634,-6374],[-26502,-6321],[-26499,-6326]],
      management:'overgrown',species:{hawthorn:.58,blackthorn:.28,hazel:.14},gaps:[[57,3.64]]},
    {id:'162',kind:'ditch',points:edge,gaps:[[233,3.24]]},
    {id:'157',kind:'ditch',points:[[-26618,-6326],[-26640,-6292],[-26625,-6228],
      [-26599,-6174],[-26576,-6141]],gaps:[[83,3.26]]}
  ])
  cressBeds()
  clumps([-26519,-6262],[-26463,-6229],'rush')
  clumps([-26425,-6197],[-26365,-6161],'rush')
  for(const [x,z,h] of [[-26489,-6335,13],[-26494,-6326,9],[-26485,-6325,15.8],
    [-26476,-6325,11.7],[-26466,-6320,8.9]])tree(g,x,z,h,0,true)
  standards(stems,[['alder',-26637,-6339,10],['alder',-26647,-6335,8.6],
    ['pollard',-26636,-6290,6.7],['pollard',-26596,-6286,7.4],['pollard',-26581,-6282,5.9],
    ['willow',-26477,-6241,10.4],['ash',-26413,-6195,14.4],['alder',-26381,-6163,11]])
  for(const [x,z,h] of [[-26473,-6351,2],[-26469,-6353,1.1],[-26460,-6347,1.6],[-26455,-6343,2.8],
    [-26478,-6323,2.8],[-26477,-6280,1.1],[-26472,-6273,2.1]])shrub(g,x,z,h)
}

// Ascending from the west, 152, 151, 150 and 149. The latter ends at
// a kink just above the entrance into the gardens. Set back the turn
// strip further on cultivated land than in the neighbouring hay ground.
function upperEnds(g,stems){
  const a=[-26634,-6650],b=[-26658,-6493],c=[-26520,-6650],d=[-26567,-6402]
  const e=[-26388,-6650],f=[-26422,-6475],k=[-26450,-6330]
  const l=[-26261,-6428],m=[-26334,-6204],n=[-26264,-6420]
  cultivated([a,c,d,[-26584,-6411],[-26600,-6425],[-26637,-6472],b],1,'oats')
  cultivated([c,e,f,k,[-26508,-6369],d],5,'hay',2.6)
  cultivated([e,[-26329,-6650],[-26050,-6559],[-26086,-6451],[-26102,-6395],
    n,l,f],1,'corn',5.4)
  cultivated([f,l,m,[-26357,-6223],[-26404,-6281],[-26432,-6311],k],1,'roots',3.75)
  fieldWall([a,b],.86)
  fieldWall([c,d],.97)
  fieldWall([e,f,k],.96)
  fieldWall([[-26329,-6650],[-26051,-6559]],.92)
  fieldWall([f,[-26396,-6467.5]])
  fieldWall([[-26392,-6466.5],l,n],1.06)
  quick([n,[-26326,-6219]],.89,.87)
  dryWall([[-26327,-6215],m],1.01)
  divisions(g,[{id:'148',kind:'hedge',management:'laid',points:[n,[-26104,-6395]],
    species:thorn,gaps:[[81,3.87]]}])
  path([[-26185,-6399],[-26183,-6410],[-26160,-6423]],2.61,trodden)
  oval(-26185,-6405,3.78,3.29,.4,worn)
  clumps([-26565,-6409],[-26461,-6348])
  clumps([-26420,-6488],[-26279,-6446],'corn')
  clumps([-26112,-6391],[-26170,-6399])
  standards(stems,[['ash',-26150,-6401,16.2],['maple',-26264,-6422,8.5],
    ['ash',-26327,-6219,11.3],['hazel',-26266,-6418,4.6]])
}

// 142 occupies only the western part of the close below Manor Farm.
// The OS shows a distinct three-tree line at the top of 144.
function manor(g,stems){
  const close=[[-26065,-6428],[-26032,-6421],[-26048,-6337],[-26096,-6339],[-26080,-6395]]
  orchard(stems,close,[
    [-26062,-6419,4.7],[-26045,-6415,4.1],[-26067,-6404,4.4],[-26050,-6400,5.3],
    [-26072,-6386,5.9],[-26055,-6382,4.6],[-26059,-6366,5.5],[-26048,-6362,4.3],
    [-26083,-6352,4.7],[-26066,-6350,5.8],[-26052,-6346,5.4],[-26087,-6342,4.2],[-26071,-6340,4.8]
  ])
  standards(stems,[['orchard',-25974,-6550,5.3],['orchard',-25961,-6550,4.8],['orchard',-25948,-6550,4.6]])
  parcel([[-26036,-6553],[-25982,-6551],[-25999,-6415],close[0],[-26073,-6449]],grazed)
  quick([[-26036,-6553],[-25985,-6551],[-26002,-6430]],1.01,.92)
  divisions(g,[
    {id:'142',kind:'hedge',points:[close[0],close[1],close[2]],management:'trimmed',gaps:[[25,3.15],[78,3.21]]},
    {id:'142a',kind:'fence',points:[[-26080,-6395],[-26038,-6384]],gaps:[[28,2.36]]}
  ])
  path([[-26041,-6376],[-26056,-6389],[-26048,-6418]],1.67,trodden)
  parcel([[-26096,-6324],[-26029,-6325],[-26013,-6310],[-26029,-6260],
    [-26040,-6157],[-26083,-6157],[-26089,-6246]],short)
  quick([[-26038,-6157],[-26030,-6230],[-26020,-6260],[-26006,-6290]],1.33,1.15)
  clumps([-26097,-6300],[-26085,-6220])
  parcel([[-26019,-6266],[-25995,-6281],[-25942,-6271],[-25824,-6259],[-25835,-6161],
    [-25853,-6145],[-25918,-6152],[-26036,-6157]],grazed)
  parcel([[-25980,-6370],[-25945,-6374],[-25888,-6369],[-25833,-6360],
    [-25823,-6259],[-25942,-6271],[-25982,-6281]],rough)
  quick([[-25984,-6281],[-25938,-6274]],1.18,1.02)
  quick([[-25902,-6267],[-25865,-6260],[-25823,-6259]],.95,.87)
  standards(stems,[['ash',-25942,-6273,12.7],['hazel',-25983,-6284,3.9]])
}

// POX0189383, Simms 1910–40. Low dividing wall and a steep sweep
// of grass above the road, trees concentrated at the ends. POX0189328
// shows scrub on the banks. Neither view fixes every division in 1913.
// Keep the long oblique between 124 and 125 low in the uphill view.
function westhall(g,stems){
  const a=[-25825,-6650],b=[-25804,-6561],c=[-25766,-6398]
  const d=[-25570,-6650],e=[-25567,-6613],f=[-25551,-6428]
  parcel([[-25935,-6549],b,c,[-25834,-6372],[-25873,-6380],[-25931,-6390]],rough)
  cultivated([a,d,e,f,[-25616,-6435],c,b],0,'oats',5.7)
  cultivated([e,[-25357,-6650],[-25244,-6650],[-25240,-6574],
    [-25227,-6517],[-25227,-6427],[-25344,-6400],f],6,'hay',3.1)
  fieldWall([a,b,c],.89)
  quick([[-25935,-6549],[-25815,-6562],b],1.25,1.1)
  fieldWall([d,e,f],.98)
  quick([e,[-25357,-6650]],1.03,1.1)
  fieldWall([[-25240,-6650],[-25234,-6604],[-25235,-6574],[-25224,-6517]],.89)
  clumps([-25773,-6404],[-25636,-6437],'corn')
  clumps([-25560,-6432],[-25564,-6476])
  const gate=[-25585,-6259],ridge=[-25639,-6416]
  parcel([[-25833,-6360],[-25762,-6386],[-25722,-6396],[-25711,-6320],
    [-25714,-6289],[-25823,-6259]],short)
  parcel([[-25823,-6259],[-25714,-6289],[-25687,-6200],[-25768,-6186],
    [-25803,-6174],[-25837,-6156]],rough)
  parcel([[-25722,-6396],ridge,gate,[-25645,-6214],[-25687,-6200],
    [-25714,-6289],[-25711,-6320]],grazed)
  parcel([ridge,[-25616,-6422],[-25469,-6405],[-25388,-6394],[-25393,-6384],
    [-25426,-6360],gate],short)
  quick([[-25833,-6360],[-25826,-6316],[-25823,-6259]],.92,.88)
  divisions(g,[{id:'132',kind:'hedge',management:'laid',species:thorn,brush:-1,
    points:[[-25823,-6259],[-25811,-6261],[-25788,-6270],[-25714,-6289]],
    gaps:[[57,3.71]]}])
  fieldWall([[-25722,-6396],[-25711,-6320],[-25714,-6289],[-25687,-6204]],.92)
  fieldWall([ridge,[-25592,-6279]],.82)
  dryWall([[-25592,-6279],gate],.82)
  path([[-25581,-6259],[-25577,-6274],[-25554,-6298]],3.71,trodden)
  oval(-25581,-6261,2.89,3.8,.23,worn)
  clumps([-25588,-6265],[-25628,-6379])
  clumps([-25712,-6196],[-25778,-6184])
  for(const [x,z,h] of [[-25705,-6198,1.38],[-25708,-6199,1.85],[-25710,-6202,1.1],
    [-25684,-6206,1.82],[-25689,-6206,1.01],[-25689,-6210,1.41],[-25591,-6273,1.75]])shrub(g,x,z,h)
  standards(stems,[['ash',-25773,-6274,11.2],['hazel',-25772,-6276,5.4],
    ['ash',-25714,-6291,13.2],['ash',-25769,-6404,14.9],['maple',-25566,-6430,9.7]])
}

function hillGardens(g,stems){
  // 126 at the back of the inn, and the narrow long 122 across the
  // lane. The latter shares built edges on both sides at its upper end.
  const inn=[[-25462,-6322],[-25421,-6347],[-25429,-6324],[-25432,-6295],[-25462,-6289]]
  orchard(stems,inn,[[-25449,-6328,5.4],[-25432,-6339,4.6],[-25436,-6317,6.2],
    [-25438,-6304,4.3],[-25456,-6301,5.7]])
  quick(inn.slice(1,4),1.07,.91)
  const back=[[-25316,-6370],[-25298,-6370],[-25298,-6308],[-25325,-6310],
    [-25322,-6336],[-25322,-6355],[-25316,-6355]]
  orchard(stems,back,[[-25308,-6366,4.5],[-25317,-6353,5.8],[-25303,-6352,4.7],
    [-25316,-6331,4.9],[-25303,-6328,5.6],[-25318,-6315,5.2],[-25302,-6313,4.8]])
  divisions(g,[
    {id:'126',kind:'fence',points:inn.slice(3),gaps:[[24,2.63]]},
    {id:'122',kind:'hedge',points:[back[2],back[3],back[4]],management:'trimmed',gaps:[[13,2.15]]},
    {id:'122e',kind:'fence',points:[back[1],[-25298,-6342]],gaps:[[6,1.7]]}
  ])
  quick([[-25298,-6333],[-25298,-6308]],.87,.73)
  path([[-25305,-6370],[-25310,-6356],[-25309,-6332],[-25311,-6307]],1.07,trodden)
  clumps([-25430,-6284],[-25454,-6280],'rush')
  oval(-25439,-6279,3.7,1.9,-.46,damp)
  oval(-25428,-6280,3.4,1.7,-.27,damp)
}

// 103. The path passes obliquely through the corner of the churchyard.
// Both cuts belong to 104. The broken top edge of 101 lets it out again
// towards the upper houses. Keep the approach open from either end.
function churchPath(g){
  const path103=[[-25217,-6514],[-25185.8,-6547.1],[-25169,-6565.75],
    [-25135,-6595],[-25110,-6617],[-25094,-6630],[-25064,-6650]]
  parcel([[-25227,-6573],[-25183,-6567],[-25190.5,-6513],[-25217,-6514]],grazed)
  parcel([[-25234,-6650],[-25157,-6650],[-25069,-6622],[-25089,-6576],
    [-25169,-6565.75],[-25227,-6573]],rough)
  quick([[-25227,-6573],[-25210,-6571]],1.02,.94)
  dryWall([[-25210,-6571],[-25183,-6567]],.92)
  fieldWall([[-25157,-6650],[-25103,-6632.92]],.97)
  fieldWall([[-25086,-6627.55],[-25070,-6622]],.97)
  divisions(g,[{id:'101',kind:'fence',points:[[-25103,-6632.92],[-25086,-6627.55]],gaps:[[9.53,2.49]]}])
  clumps([-25225,-6571],[-25189,-6565])
  clumps([-25112,-6629],[-25168,-6587])
  divisions(g,[],[{points:path103,width:1.12}])
  oval(-25187,-6546,1.14,1.22,0,worn)
}

function slope(g,stems){
  // 127/127a down to the old lane, then two narrow pieces 176/177
  // aligned to the cross path. Preserve that path above each opening.
  parcel([[-25530,-6261],[-25494,-6261],[-25432,-6269],[-25435,-6177],
    [-25492,-6199],[-25519,-6206],[-25524,-6239]],grazed)
  cultivated([[-25432,-6269],[-25340,-6270],[-25352,-6137],[-25400,-6137],
    [-25435,-6177]],1,'hay',2.7)
  cultivated([[-25340,-6270],[-25299,-6266],[-25318,-6137],[-25352,-6137]],1,'oats',3.1)
  cultivated([[-25299,-6266],[-25260,-6264],[-25284,-6137],[-25318,-6137]],1,'roots',3.46)
  parcel([[-25260,-6264],[-25187,-6242],[-25152,-6235],[-25169,-6192],
    [-25145,-6170],[-25175,-6137],[-25284,-6137]],rough)
  quick([[-25432,-6269],[-25431,-6224],[-25435,-6177]],.92,.96)
  fieldWall([[-25340,-6270],[-25352,-6137]],.91)
  quick([[-25299,-6266],[-25318,-6137]],.87,.83)
  quick([[-25260,-6264],[-25284,-6137]],1.17,.94)
  quick([[-25519,-6206],[-25492,-6199],[-25435,-6177],[-25416,-6157],[-25403,-6137]],1.2,1.38)
  clumps([-25337,-6266],[-25304,-6262],'corn')
  clumps([-25276,-6267],[-25213,-6251])
  parcel([[-25270,-6342],[-25204,-6355],[-25192,-6330],[-25191,-6250],
    [-25267,-6272]],grazed)
  parcel([[-25297,-6305],[-25274,-6305],[-25272,-6274],[-25298,-6277]],rough)
  parcel([[-25059,-6347],[-25015,-6349],[-25001,-6317],[-25001,-6261],[-25064,-6271]],short)
  parcel([[-25064,-6267],[-25001,-6261],[-25013,-6158],[-25104,-6170],[-25082,-6215]],grazed)
  quick([[-25016,-6352],[-25004,-6323],[-25000,-6306],[-25000,-6261],[-25014,-6158]],1.26,1.3)
  divisions(g,[{id:'111',kind:'hedge',management:'laid',points:[[-25063,-6270],[-25001,-6261]],
    gaps:[[11.5,3.4]]}])
  quick([[-25103,-6171],[-25014,-6158],[-24998,-6153]],1.3,1.37)
  standards(stems,[['ash',-25432,-6279,12.6],['alder',-25443,-6282,8.7],['maple',-25057,-6271,10.1]])
}

// 83 and 89. Gentle rise beyond the school to the spring on the
// field division. The western allotment fence stops at the yard.
function eastGardens(g,stems){
  parcel([[-24998,-6647],[-24955,-6675],[-24839,-6701],[-24737,-6722],
    [-24726,-6619],[-24963,-6531],[-25009,-6517],[-25032,-6573]],rough)
  fieldWall([[-24956,-6676],[-24843,-6700],[-24833,-6701],[-24737,-6722]],.88)
  path([[-24841,-6701],[-24833,-6699],[-24817,-6696]],2.5,damp)
  oval(-24838,-6700,2.3,1.87,-.3,{colour:'#556344',height:.024,priority:6})
  clumps([-24842,-6698],[-24826,-6696],'rush')
  quick([[-24962,-6530],[-24830,-6586]],1.24,1.18)
  fieldWall([[-24824,-6588],[-24726,-6619]],.92)
  divisions(g,[
    {id:'89',kind:'fence',points:[[-24963,-6531],[-24963,-6483]],gaps:[[36,2.17]]},
    {id:'93',kind:'hedge',management:'trimmed',points:[[-24999,-6380],[-24909,-6378],
      [-24866,-6376]],gaps:[[89,3.1]]}
  ])
  quick([[-24860,-6473],[-24860,-6376],[-24747,-6373]],1.21,.98)
  standards(stems,[['ash',-24828,-6700,14.2],['hazel',-24826,-6697,4.3],
    ['maple',-24954,-6536,11.3],['ash',-24865,-6375,13.2]])
}

// SP2612. 192 and 195 run to opposite sides of the fold. MNA148210,
// NT survey SNA62836, supports a mixed holding here. Retain stock
// grass in the small enclosures above it. The directions and specific
// crop choices on the high ground are estimates within the parish list.
function beechGrove(g,stems){
  const west=[-24737,-6722],a=[-24490,-6727],b=[-24506,-6571],c=[-24515,-6469]
  const d=[-24304,-6726],e=[-24328,-6571],f=[-24360,-6363]
  const bank=[-24082,-6724],nook=[-24160,-6362]
  cultivated([west,[-24708,-6730],a,b,c,[-24522,-6415],[-24633,-6449],[-24707,-6468]],2,'corn',5.6)
  cultivated([a,d,e,b],0,'roots',4.8)
  parcel([b,[-24465,-6571],[-24481,-6461],c],short)
  parcel([c,[-24476,-6458],[-24483,-6431],[-24517,-6440]],grazed)
  cultivated([[-24465,-6571],e,f,[-24479,-6401],[-24476,-6458],[-24481,-6461]],1,'hay',2.9)
  cultivated([d,bank,[-24106,-6618],nook,[-24206,-6371],[-24220,-6322],f,e],6,'oats',5.9)
  parcel([nook,[-24172,-6305],[-24220,-6322],[-24206,-6371]],short)
  fieldWall([west,[-24708,-6730],a,d,bank],.94)
  fieldWall([west,[-24726,-6619],[-24707,-6466]],1.05)
  fieldWall([a,b,c,[-24522,-6412]],.88)
  quick([d,e,[-24353,-6409]],1.02,1.22)
  fieldWall([[-24353,-6409],[-24360,-6362]],.99)
  fieldWall([b,[-24465,-6571],e],1.02)
  fieldWall([bank,[-24106,-6618],[-24152,-6408],nook,[-24172,-6304]],1.16)
  divisions(g,[
    {id:'195b',kind:'hedge',management:'laid',points:[c,[-24476,-6458],[-24483,-6431]],gaps:[[17,3.51]]},
    {id:'195d',kind:'fence',points:[[-24465,-6571],[-24481,-6459]],gaps:[[102,3.26]]},
    {id:'197',kind:'hedge',management:'trimmed',species:thorn,points:[[-24220,-6320],
      [-24206,-6371],nook],gaps:[[36,4.22]]}
  ])
  path([[-24400,-6375],[-24395,-6386],[-24389,-6403]],3.76,trodden)
  oval(-24398,-6379,2.83,4.01,.33,worn)
  path([[-24179,-6306],[-24176,-6316],[-24178,-6334]],3.87,trodden)
  oval(-24178,-6310,2.17,3.98,.27,worn)
  clumps([-24700,-6472],[-24542,-6431],'corn')
  clumps([-24518,-6430],[-24513,-6468])
  clumps([-24511,-6418],[-24511,-6427])
  clumps([-24353,-6368],[-24272,-6344],'corn')
  clumps([-24187,-6310],[-24216,-6320])
  standards(stems,[['ash',-24505,-6471,10.8],['maple',-24474,-6473,8.7],
    ['beech',-24163,-6276,18.6],['beech',-24133,-6278,15.7],
    ['beech',-24109,-6263,16.4],['hazel',-24152,-6280,4.9]])
}

// Carry 112 and 200 south across the seam. Leave a short turning
// strip between the crop and the walls traced in burfordPastures.
function downland(){
  parcel([[-24857,-6474],[-24774,-6465],[-24750,-6375],[-24857,-6378]],grazed)
  cultivated([[-24768,-6463],[-24536,-6403],[-24532,-6235],[-24723,-6292]],0,'hay',3.84)
  parcel([[-24999,-6378],[-24867,-6376],[-24749,-6370],[-24727,-6287],[-24685,-5985],
    [-24920,-5972],[-24986,-6137],[-25002,-6262],[-25004,-6307],[-25016,-6350],[-24999,-6350]],rough)
  cultivated([[-24720,-6284],[-24532,-6228],[-24508,-6156],[-24457,-5989],[-24679,-5985]],0,'oats',5)
  cultivated([[-24530,-6400],[-24332,-6340],[-24416,-6119],[-24503,-6160],[-24527,-6232]],1,'corn',5.8)
  parcel([[-24326,-6338],[-24177,-6290],[-24256,-6037],[-24410,-6116]],grazed)
  cultivated([[-24499,-6152],[-24414,-6110],[-24258,-6031],[-24210,-6006],
    [-24449,-5990]],0,'hay',3)
  parcel([[-24048,-6259],[-23834,-6263],[-23799,-6192],[-23784,-6115],
    [-23780,-6078],[-24073,-6017]],rough)
  parcel([[-23798,-6274],[-23572,-6308],[-23513,-6148],[-23466,-6001],
    [-23667,-6001],[-23686,-6168]],grazed)
  cultivated([[-23549,-6309],[-23410,-6308],[-23234,-6254],[-23170,-6167],
    [-23122,-6075],[-23050,-6043],[-22936,-6004],[-23030,-6001],
    [-23504,-6156]],7,'hay',5.1)
  parcel([[-23501,-6150],[-23043,-6001],[-23461,-6001]],rough)
}

// Woodfield Brake above 22, quarry below 132, and the narrow stem of
// 133 turning onto the rough of 134. Long brash fields at the crest.
// Leave the hachured slopes uncultivated down to the spring in 129.
function handley(g,stems){
  const cut=[-23802,-6561],corner=[-23654,-6677],point=[-23554,-6329]
  parcel([[-24006,-6750],[-23850,-6750],cut,[-24037,-6512],[-24020,-6655],
    [-24100,-6655],[-24087,-6720]],grazed)
  cultivated([[-24151,-6406],[-24127,-6410],[-24084,-6483],[-24037,-6494],
    [-24036,-6511],cut,[-23810,-6442],[-23813,-6300],[-23931,-6294],
    [-24035,-6298],[-24166,-6305]],8,'hay',3.5)
  cultivated([cut,[-23768,-6580],corner,point,[-23600,-6327],[-23663,-6315],
    [-23795,-6301],[-23811,-6440]],2,'corn',4.85)
  cultivated([corner,[-23542,-6749],[-23450,-6749],[-23364,-6663],[-23304,-6533],
    [-23285,-6515],[-23331,-6486],[-23379,-6454],[-23476,-6367],[-23505,-6331],point],10,'oats',4.27)
  quick([[-24036,-6511],[-23870,-6544],[-23813,-6550],cut],1.21,1.33)
  fieldWall([[-23848,-6663],cut,[-23768,-6580],corner,[-23542,-6749]],.96)
  fieldWall([cut,[-23810,-6440],[-23822,-6440],[-23822,-6345],[-23813,-6297]],.99)
  fieldWall([corner,[-23588,-6450],point],1.02)
  fieldWall([[-23450,-6749],[-23364,-6663],[-23304,-6533],[-23285,-6515]],1.05)
  quick([[-23385,-6682],[-23350,-6734]],1.22,1.33)
  clumps([-23805,-6341],[-23811,-6432])
  clumps([-23750,-6314],[-23612,-6331],'corn')
  path([[-23800,-6300],[-23799,-6321],[-23795,-6332]],3.51,trodden)
  oval(-23799,-6301,2.89,4.59,.13,worn)
  // Small white cut on the northern margin. Retain a strip of weedy
  // bank and two thorn stools rather than excavating uncertain depths.
  oval(-23768,-6306,8.11,3.72,-.15,{colour:'#b9aa83',height:.03,priority:5})
  for(const [a,b,h] of [[-23765,-6311,1.67],[-23773,-6307,1.08],[-23769,-6304,2.5]])shrub(g,a,b,h)
  parcel([[-23382,-6680],[-23351,-6732],[-23222,-6610],[-23154,-6570],[-23037,-6548],
    [-22901,-6628],[-22901,-6371],[-22995,-6387],[-23128,-6452],
    [-23278,-6501],[-23304,-6533]],rough)
  parcel([[-23486,-6332],[-23367,-6442],[-23280,-6502],[-23128,-6452],
    [-23163,-6397],[-23220,-6277],[-23397,-6329]],grazed)
  parcel([[-23282,-6502],[-23128,-6452],[-23163,-6397],[-23341,-6461]],rough)
  parcel([[-23128,-6452],[-22971,-6380],[-22986,-6308],[-23054,-6314],[-23165,-6373],
    [-23163,-6397]],meadow)
  parcel([[-23165,-6373],[-23054,-6314],[-22994,-6308],[-23029,-6055],
    [-23094,-6079],[-23126,-6119],[-23162,-6205],[-23214,-6273]],grazed)
  parcel([[-22991,-6307],[-22917,-6296],[-22931,-6216],[-22934,-6117],
    [-22918,-6026],[-23025,-6053]],short)
  quick([[-23281,-6501],[-23274,-6501],[-23238,-6486],[-23128,-6452],
    [-23163,-6397],[-23165,-6373],[-23218,-6275]],1.17,.93)
  quick([[-23165,-6373],[-23111,-6338],[-23089,-6325],[-23054,-6314],[-22994,-6308],
    [-23027,-6051]],1.24,1.22)
  divisions(g,[
    {id:'134a',kind:'fence',points:[[-22986,-6308],[-22973,-6371],[-22969,-6376],
      [-22901,-6358]],gaps:[[23.37,4.32],[95,2.2]]}
  ])
  path([[-22972,-6376],[-23019,-6371],[-23049,-6377]],6.8,damp)
  clumps([-22994,-6374],[-23045,-6382],'rush')
  clumps([-23117,-6346],[-23061,-6320])
  clumps([-23268,-6501],[-23167,-6464])
  clumps([-23280,-6522],[-23204,-6522])
  clumps([-23062,-6526],[-22940,-6553])
  standards(stems,[['ash',-23775,-6308,10.2],['maple',-23810,-6308,8.5],
    ['ash',-23364,-6461,12.6],['hazel',-23361,-6461,4.7],
    ['alder',-23014,-6358,9.7],['alder',-22986,-6351,8.3],['pollard',-22971,-6332,6.8]])
}

export function fulbrookFields(g){
  const stems=[]
  valley(g,stems)
  upperEnds(g,stems)
  gardenGround()
  manor(g,stems)
  westhall(g,stems)
  hillGardens(g,stems)
  orchardCloses(g,stems)
  churchPath(g)
  slope(g,stems)
  eastGardens(g,stems)
  beechGrove(g,stems)
  downland()
  fulbrookPastures(g)
  handley(g,stems)
  spinneys(g)
  springHeads()
  plantStand(g,stems)
}
