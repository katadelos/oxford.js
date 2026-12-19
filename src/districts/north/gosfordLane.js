import {broadleaf} from '../../landscape/trees.js'
import {parcel,lawn,gravel,path} from '../../landscape/cover.js'
import {run,slate,oak} from '../central/highSouthStone.js'
import {barn,house,boundary,brick,stoneSlate,tile} from './wolvercotHouses.js'
import {hedge} from './summertownGardens.js'

// NLS 25-inch Oxfordshire, Kidlington insets SP 499 129 to SP 504 132.
// Plot 18 reads Gosfordhill Farm. Double dotted track from Banbury
// Road forks west of the well. The eastern arm passes the End mark
// and turns beside the little yard into Water Eaton Lane.
export const gosfordLaneRoads=[
  [[[-1306,-6397],[-1255,-6412],[-1184,-6436],[-1131,-6453],[-1116,-6472],
    [-1113,-6486],[-1099,-6489]],3.15,false],
  [[[-1052,-6491],[-1033,-6494],[-1012,-6489],[-922,-6509],[-796,-6529],
    [-695,-6542],[-653,-6547],[-627,-6548],[-630,-6577],[-627,-6585],[-611,-6590]],2.57,false]
]
export const gosfordLaneViews=[
  ['Gosfordhill Farm',-1116,-6490,91,4],
  ['Water Eaton Lane',-598,-6494,240,5],
  ['Gosford Kennels',-674,-6797,268,3]
]

// NLS 18/130141–2/86810. Detached shed, bent north range,
// south yard with central division and well. Uses, elevations,
// roof finishes and the planting south of the yard inferred.
function farm(s){
  parcel([[-1123,-6509],[-1101,-6496],[-1059,-6513],[-1049,-6481],
    [-1102,-6450],[-1115,-6477]],gravel)
  barn(-1119,-6495,-1123,-6509,5.21,2.78)
  barn(-1107,-6491,-1073,-6503,5.39,3.22,stoneSlate)
  barn(-1073,-6503,-1057,-6509,5.96,3.61,slate)
  barn(-1058,-6508,-1054,-6494,4.34,2.55)
  house(-1098,-6470,-1102,-6484,6.47,1,5.02)
  barn(-1083,-6481,-1097,-6477,4.32,2.49,slate)
  barn(-1049,-6487,-1079,-6480,6.66,3.27,tile)
  barn(-1077,-6456,-1082,-6472,5.5,3.14,stoneSlate)
  boundary([[-1076,-6456],[-1058,-6461],[-1062,-6478]])
  boundary([[-1074,-6502],[-1070,-6484]],1.32)
  const well=run(-1094,-6484,-1091,-6484)
  well.cyl(0,.3,0,.82,.85,1.1,'#b4a48b',14)
  well.cyl(0,.869,0,.61,.61,.04,'#393b32',14)
  well.obstacle(0,0,1.57,1.57)
  for(const t of [[-1107,-6447,8],[-1081,-6441,6],[-1076,-6425,7.6],
    [-1067,-6406,6.4],[-1061,-6391,8.1],[-1052,-6375,7.8],[-1114,-6519,8.3]])
    broadleaf(s,...t,true)
}

// OS plot 15a, Kennels. Four narrow subdivisions west of the roof,
// fenced runs rather than additional cottages. Gate details conjectural.
function kennels(s){
  parcel([[-709,-6810],[-687,-6814],[-682,-6791],[-707,-6786]],gravel)
  barn(-701,-6793,-689,-6795,5.51,2.65,slate)
  for(let j=0;j<=4;j++){
    const f=run(-701+j*2,-6793-j*.33,-700+j*2,-6787-j*.33)
    for(const x of [-3,0,3])f.box(x,.64,0,.11,2.05,.11,oak)
    for(const y of [.28,.92,1.52])f.box(0,y,0,f.w,.081,.08,'#74624b')
    f.obstacle(0,0,f.w,.14)
  }
  boundary([[-701,-6793],[-708,-6792],[-711,-6809],[-703,-6811]])
  boundary([[-700,-6787],[-692,-6788.3]],.74)
  path([[-678,-6805],[-687,-6803],[-694,-6799]],2.19)
  hedge(s,-710,-6809,-777,-6795,0,1.09)
  hedge(s,-777,-6795,-767,-6753,0,1.24)
  for(const t of [[-713,-6803,7.9],[-739,-6798,8.6],[-766,-6757,9.2]])broadleaf(s,...t)
}

// Water Eaton Lane, 25-inch plot 21 and opposite parcel 120.
// The small plots are unnamed. Keep the breaks between detached
// houses and the return behind the long northern building.
export function gosfordLane(s){
  farm(s)
  kennels(s)
  house(-632.5,-6610,-637.3,-6628,5.53,3,4.72,brick,slate)
  barn(-632,-6599,-633.3,-6604,2.46,2.22)
  house(-615,-6581,-621.6,-6579,5.53,1,4.56)
  barn(-619,-6571,-620,-6576,3.27,2.38)
  house(-622.5,-6530,-625,-6543,4.69,2,4.49,brick,slate)
  barn(-628,-6539,-627.4,-6534,2.85,2.29)
  for(const [a,b,x,z] of [[-610,-6487,-600,-6487],[-612,-6433,-600,-6433],[-612,-6381,-599,-6381]]){
    parcel([[a-9,b-19],[x-5,b-19],[x-5,b+20],[a-9,b+20]],lawn)
    house(a,b+5.9,a,b-5.9,5.1,2,4.7,brick,slate)
    barn(a-5.2,b-2.4,a-5.2,b+2.2,2.37,2.21)
    path([[x,z],[a+2,b],[a,b-1.58]],1.24)
    path([[a+2,b],[a,b+1.58]],1.24)
    hedge(s,a-8,b-19,x-6,b-19,0,1.04)
    broadleaf(s,a-5,b+13,4.6+Math.sin(b),true)
  }
  for(const t of [[-643,-6606,7.2],[-636,-6570,7.9],[-637,-6522,8.2],[-617,-6462,5.6],[-617,-6350,7.7]])
    broadleaf(s,...t)
}
