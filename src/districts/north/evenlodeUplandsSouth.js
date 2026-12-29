import {run,face,pitch,oak,iron,pi} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {house,barn,rubble,stoneSlate,boundary} from './wolvercotHouses.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {millStand} from './millBanks.js'
import {leighWalks} from '../../survey/evenlodeUplandsSouth.js'

function leaves(f,x,w,h){
  f.box(x,h+.11,.03,w+.58,.26,.28,oak)
  f.box(x,h/2-.32,.015,w,h+.64,.11,'#43392e')
  const n=Math.ceil(w/.2)
  for(let i=0;i<n;i++)f.box(x+w*((i+.5)/n-.5),h/2-.23,.09,w/n-.009,h+.46,.055,i%3?'#76604c':'#725942')
  for(const k of [-1,1]){
    f.box(x+k*w/2,h/2-.23,.09,.14,h+.46,.18,oak)
    for(const y of [.41,h-.36]){
      f.box(x+k*w*.34,y,.13,w*.32,.062,.02,iron)
      f.cyl(x+k*w*.485,y,.17,.03,.03,.19,iron,8)
    }
  }
}

// NHLE 1052968 and Field Farm Planning, Design and Heritage Statement
// (2025, vxhynl6sms8nuqpe, figs 12–15). Stable west, cowhouse turning
// south at the east end. Restore the hipped cart porch on the north
// where the OS shows its projection. Roof covering before re-sheeting,
// loft height and lengths of the stone treads are estimates.
function threshingBarn(){
  const f=run(-12707,-7448,-12682,-7461)
  const w=f.w,d=8.2,h=4.35,axis=2.1
  masonry(f,0,h/2-.8,-d/2,w,h+1.6,d,rubble,0,'rubble')
  f.block(0,-d/2,w,d)
  pitch(f,0,h,-d/2,w,d,3.42,stoneSlate,rubble,[-1,1],[],[
    {x:axis,z:-8.05,width:6.5,depth:4.86,rise:1.97,y:4.29,yaw:pi/2,hip:[0,2.33]}
  ])
  leaves(f,axis,2.92,2.65)
  leaves(f,-9.42,1.22,2.14)
  f.box(-11.84,1.66,.02,1.03,.62,.12,iron)
  for(const k of [-1,1])f.box(-11.84+k*.19,1.66,.1,.038,.62,.04,oak)
  const porch=face(f,axis,-11.1,pi)
  masonry(porch,0,1.55,-1.45,4.44,5.55,2.9,rubble,0,'rubble')
  porch.block(0,-1.45,4.44,2.9)
  leaves(porch,0,3.57,3.89)
  // The low outshut stops short of the gable steps. Its opening faces
  // the cart track beside the projecting threshing doors (fig. 13).
  const lean=face(f,-8.4,-10.56,pi)
  masonry(lean,0,.68,-1.18,9.3,3.64,2.36,rubble,0,'rubble')
  lean.block(0,-1.18,9.3,2.36)
  lean.box(0,3.39,-1.18,9.64,.16,3.25,stoneSlate,0,0,.615)
  for(const k of [-1,1])lean.gable(k*4.55,2.5,-2.36,.2,1.66,4.72,rubble)
  lean.box(2.27,1.63,.04,1.2,1.01,.12,iron)
  lean.box(2.27,2.2,.08,1.58,.17,.19,oak)
  lean.box(2.27,1.1,.13,1.43,.13,.32,rubble)
  leaves(lean,-2.69,1.37,2.14)
  const loft=face(f,-w/2,-4.5,-pi/2)
  loft.box(0,3.42,.05,1.26,2,.16,oak)
  loft.box(0,4.5,.05,1.69,.2,.24,oak)
  for(let i=0;i<8;i++)loft.box((i-3.5)*.15,3.42,.14,.14,1.97,.034,'#705640')
  for(const y of [2.73,4.13])loft.box(-.2,y,.17,.88,.06,.025,iron)
  for(let i=0;i<13;i++){
    const x=3.6-i*.3,y=(i+1)*.187
    loft.box(x,y/2-.34,.73,.3,y+.68,1.46,rubble)
    loft.box(x,y-.05,.73,.33,.1,1.55,'#b8ab92')
  }
  loft.box(-.44,.88,.73,.58,3.1,1.46,rubble)
  loft.box(-.44,2.381,.73,.58,.1,1.55,'#b8ab92')
  loft.obstacle(1.51,.73,4.52,1.49)
}

function fieldFarm(g){
  threshingBarn()
  barn(-12682,-7446,-12688,-7457,5.46,3.16,stoneSlate)
  barn(-12712,-7440,-12706,-7424,4.3,2.84,stoneSlate)
  barn(-12677,-7430,-12682,-7440,5.37,3.46,stoneSlate)
  barn(-12677,-7430,-12693,-7422,4.91,3.18,stoneSlate)
  house(-12693,-7399,-12675,-7409,7.92,1,5.21)
  boundary([[-12690,-7398],[-12684,-7384],[-12660,-7396],[-12668,-7412]])
  parcel([[-12705,-7446],[-12689,-7454],[-12677,-7430],[-12699,-7419],[-12708,-7435]],gravel)
  millStand(g,[
    ['orchard',-12714,-7393,5.2],['orchard',-12722,-7384,5.8],['orchard',-12747,-7363,4.8],
    ['orchard',-12732,-7367,5.3],['orchard',-12737,-7342,6],['orchard',-12751,-7336,5.7],
    ['orchard',-12758,-7334,4.9],['orchard',-12732,-7353,5.3],['orchard',-12719,-7350,5.6],
    ['orchard',-12707,-7359,5.1],['orchard',-12667,-7440,5.4],['orchard',-12661,-7438,5.2],
    ['ash',-12618,-7334,13]
  ])
}

// New Yatt plots 143, 144, 146, 148 and tiny 156 opposite the long
// close. Plan and divisions from OS 25-inch. Domestic use, elevations,
// crops and treatment of boundaries inferred.
export function buildEvenlodeSouth(g){
  fieldFarm(g)
  house(-13211,-6698,-13195,-6694,5.4,2,4.17)
  house(-13221,-6616,-13215,-6630,5.2,2,3.75)
  house(-13066,-6625,-13050,-6619,5.36,2,4.26)
  house(-12936,-6576,-12919,-6569,5.1,3,4.23)
  house(-12918,-6567,-12912,-6588,5.7,3,4.57)
  house(-12811,-6701,-12798,-6698,4.73,2,4.05)
  barn(-12795,-6697,-12789,-6696,4)
  farmlandV2(g,{paths:leighWalks,parcels:[
    {id:'174',use:'pasture',points:[[-12827,-7435],[-12752,-7518],[-12722,-7478],[-12709,-7430],
      [-12727,-7417],[-12712,-7394],[-12734,-7380]]},
    {id:'172',use:'orchard',points:[[-12760,-7340],[-12750,-7380],[-12708,-7398],[-12694,-7370],[-12765,-7330]]},
    {id:'171',use:'hay',cutDay:189,points:[[-12919,-7283],[-12862,-7268],[-12830,-7272],[-12781,-7266],
      [-12752,-7248],[-12740,-7147],[-12771,-7138],[-12824,-7147],[-12879,-7144],[-12928,-7135]]},
    {id:'134',use:'pasture',points:[[-13252,-6503],[-13170,-6674],[-13065,-6614],[-13095,-6588],[-13142,-6516]]},
    {id:'147',use:'hay',cutDay:181,points:[[-13079,-6654],[-12977,-6776],[-12918,-6733],[-12991,-6590],[-13036,-6604]]},
    {id:'149',use:'pasture',points:[[-12989,-6590],[-12916,-6732],[-12857,-6711],[-12872,-6558],[-12901,-6568],[-12898,-6586],[-12974,-6617]]},
    {id:'150',use:'arable',points:[[-12868,-6558],[-12853,-6709],[-12767,-6691],[-12801,-6587]]},
    {id:'151',use:'hay',cutDay:175,points:[[-12797,-6588],[-12764,-6690],[-12713,-6688],[-12717,-6617]]}
  ],boundaries:[
    {id:'174',kind:'fence',points:[[-12754,-7514],[-12827,-7435],[-12742,-7383]],gaps:[[94,3.8]]},
    {id:'171',kind:'hedge',management:'laid',points:[[-12919,-7283],[-12862,-7268],[-12830,-7272],
      [-12804,-7270],[-12781,-7266],[-12752,-7248]],gaps:[[117,4.1]]},
    {id:'109a',kind:'hedge',points:[[-12750,-7242],[-12704,-7214],[-12668,-7215],[-12632,-7218]],gaps:[[69,3.8]]},
    {id:'148',kind:'wall',height:.93,points:[[-12973,-6590],[-12968,-6612],[-12902,-6584],[-12909,-6565]]},
    {id:'149',kind:'hedge',points:[[-12987,-6592],[-12917,-6728]],gaps:[[14,3.5]]},
    {id:'150',kind:'hedge',points:[[-12866,-6560],[-12855,-6706]],gaps:[[126,4]]},
    {id:'151',kind:'hedge',points:[[-12799,-6591],[-12766,-6687]]},
    {id:'153',kind:'fence',points:[[-12715,-6619],[-12711,-6683],[-12689,-6678],[-12671,-6633]]},
    {id:'134',kind:'fence',points:[[-13172,-6674],[-13115,-6652],[-13094,-6628],[-13071,-6610]]}
  ]})
}
