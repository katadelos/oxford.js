import {timber} from './eatonWoods.js'
import {parcel,lawn,gravel,path} from '../../landscape/cover.js'
import {run,slate,oak} from '../../architecture/range.js'
import {barn,house,boundary,brick,stoneSlate,tile} from './wolvercotHouses.js'
import {fieldHedges} from '../../landscape/v2/fieldHedges.js'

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
  timber(s,[
    ['ash',-1107,-6447,8],['maple',-1081,-6441,6],['maple',-1076,-6425,7.6],
    ['maple',-1067,-6406,6.4],['ash',-1061,-6391,8.1],['ash',-1052,-6375,7.8],
    ['ash',-1114,-6519,8.3]
  ])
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
  fieldHedges(s,[{points:[[-710,-6809],[-777,-6795],[-767,-6753]],
    management:'laid',height:1.19,width:.85}])
  timber(s,[
    ['maple',-713,-6803,7.9],['ash',-739,-6798,8.6],['ash',-766,-6757,9.2]
  ])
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
  const gardens=[]
  for(const [a,b,x,z] of [[-610,-6487,-600,-6487],[-612,-6433,-600,-6433],[-612,-6381,-599,-6381]]){
    parcel([[a-9,b-19],[x-5,b-19],[x-5,b+20],[a-9,b+20]],lawn)
    house(a,b+5.9,a,b-5.9,5.1,2,4.7,brick,slate)
    barn(a-5.2,b-2.4,a-5.2,b+2.2,2.37,2.21)
    path([[x,z],[a+2,b],[a,b-1.58]],1.24)
    path([[a+2,b],[a,b+1.58]],1.24)
    fieldHedges(s,[{points:[[a-8,b-19],[x-6,b-19]],management:'trimmed',height:1.04,width:.72}])
    gardens.push(['orchard',a-5,b+13,4.6+Math.sin(b)])
  }
  timber(s,[...gardens,
    ['ash',-643,-6606,7.2],['ash',-636,-6570,7.9],['maple',-637,-6522,8.2],
    ['orchard',-617,-6462,5.6],['maple',-617,-6350,7.7]
  ])
}
