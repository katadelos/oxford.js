import {bayPaths,bayDeck,gradeBay,tumblingBay,meadowPlots} from './tumblingBay.js'
import {osneyWest,westTerraces} from './osneyWest.js'
import {osneySouth} from './osneySouth.js'
import {osneyEast} from './osneyEast.js'
import {osneyBridgeStreet} from './osneyBridgeStreet.js'
import {entrance} from '../../architecture/door.js'
import {profiledStreet} from '../../survey/streetProfile.js'
import {framedSash} from '../../core/sash.js'
import {osneyCemetery} from './osneyCemetery.js'
import {osneyFrontages} from './osneyFrontages.js'
import {frideswide} from './frideswide.js'
import {botleyWest,botleyRoads,botleyDeck,gradeBotley} from './botley.js'
import {osneyMill,millDeck} from './osneyMill.js'
import * as T from 'three'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'
import {tree} from '../../landscape/trees.js'

// BNG offsets from SP 51000 06500. OS frontage runs, splits and service
// alleys. Oxford City Council, Osney Town Conservation Area Appraisal and
// West Oxford Character Study part 1. Heights based on EA surface profiles.
// The survey postdates the scene. Plot divisions and finishes are inferred.
// Osney inset. The dotted kerbs converge on the iron span. The
// stone walks on the bridge continue at full width onto each bank.
export const botley=profiledStreet([
  [-1245,277,9.7,2.34,2.2],[-1180,285,9.5,2.69,2.24],[-1110.4,293.3,9.49,2.56,1.96],
  [-1095,294,9.51,2.58,2.15],[-1046,293.8,9.48,2.68,1.98],[-987,291.8,9.4,2.7,2.45],
  [-945,290,9.26,2.65,1.61],[-925,289,9.16,2.27,1.48],[-889,285.4,8.67,1.75,1.49],[-875,283.9,8.3,1.56,1.47],
  [-848,282.96,7.42,1.57,1.38],[-835,282.52,7.15,1.54,1.29],[-825,282.2,7.31,1.55,1.4],
  [-797,280.18,7.8,1.58,1.46],[-773,278.5,7.9,1.65,1.46],[-734,273.95,8.6,1.74,1.74],
  [-716.91,272.29,7.73,1.46,1.46],[-671.05,268.66,7.73,1.46,1.46],
  [-653,268.2,8.6,1.74,1.74],[-640,267.7,8.98,1.63,1.62],[-610,265.6,8.86,1.55,1.61],[-591,264.54,9.4,1.8,1.67],
  [-580,256.5,9.2,1.57,1.76],[-574.4,254.62,8.6,1.5,1.89],
  [-568,253.57,8.81,1.45,1.89],[-552,251.21,9.35,1.42,1.89],[-535,248.9,9.7,1.45,1.89]
],true)
// NLS OS Osney inset, SP 502 060. Fit the terrace runs and the
// convex bank separately. The river walk widens below North Street.
// The footway split is inferred where the plate shows only plot lines.
export const eastStreet=profiledStreet([
  [-699.4,294.3,5.4,1.76,1.74],[-697,321,5.3,2.11,2.36],
  [-694.2,350,5.4,2.38,2.39],[-690.9,385,5.4,2.4,2.71],[-688.6,405,5.3,2.51,2.79],
  [-685.7,432,4.8,1.84,1.89],[-684.6,448,4.3,1.38,1.49],[-684.49,460,4.2,1.35,1.33],[-685.26,469,4.34,1.62,1.43],
  [-686.2,476,4.7,1.8,1.94],[-687.86,494,4.8,2.1,1.38],[-692.7,522.5,5.25,2.16,2.24]
],true)
export const bridgeStreet=profiledStreet([
  [-773,278.5,3.62,1.04,1.04],[-773,289,3.62,1.04,1.04],[-773,297.2,3.62,1.04,1.04],
  [-772.48,300.23,4.41,1.22,1.21],[-770.88,305,4.4,1.35,1.26],[-769.54,317.9,4.43,1.29,1.37],
  [-768.7,322,4.79,1.51,1.34],[-766.61,340,4.71,1.46,1.28],[-765.6,350,4.67,1.39,1.35],
  [-761.88,388,4.56,1.41,1.36],[-760.37,401,4.66,1.39,1.43],
  [-759.14,412,4.67,1.46,1.36],[-756.36,438,4.9,1.65,1.32],
  [-753.42,464,4.94,1.66,1.32],[-750.65,490,5,1.72,1.25],[-749.36,504,4.8,1.61,1.18],
  [-749.24,514,4.66,1.22,1.66],[-748.53,521.4,4.76,1.31,1.75],[-747.53,527.8,5.08,1.43,1.72],[-747.11,536.8,4.77,1.12,1.52],
  [-746.36,549.1,4.86,1.27,1.58],[-745.7,557.1,5.3,1.67,1.6],[-744.7,564,5.4,1.59,1.7],[-735.12,596.7,5.22,1.43,1.34]
],true)
// The centre shifts east opposite the riverside plots, then follows
// the stagger at the rear lane below Swan Street. Kerb split inferred.
export const westStreet=profiledStreet([
  [-772.48,300.23,4.33,1.31,1.13],[-777,300.14,4.26,1.35,1.15],[-787,298.6,5.5,1.65,1.23],[-794.2,303.5,5.4,1.7,1.26],
  [-814.2,325.5,4.95,1.36,1.39],[-824,339.6,4.86,1.31,1.44],[-830.1,354,4.93,1.36,1.46],
  [-834.3,366,4.8,1.34,1.61],[-833.63,377,4.9,1.38,1.56],[-832.8,386,5,1.55,1.61],
  [-831.56,404,4.9,1.53,1.33],[-829.62,421,4.8,1.64,1.28],[-828.1,438,4.9,1.39,1.68],
  [-826.33,461,5.1,1.94,1.51],[-824.67,475,4.87,1.73,1.26],[-824,486,5.1,2.15,1.34],[-821.45,512,5.1,3.12,1.57],
  [-822.4,537,5.4,1.86,1.52]
],true)
const mill=[[-601,265.7],[-595.1,302.4],[-590.1,338],[-584,365.9],[-578,404],[-565,486.5],[-561.1,514.5]]
const abbey=[[-640,267.7],[-644,230],[-655.9,153.4],[-656.5,134],[-650.1,104.2],
  [-635.8,70],[-618.3,43.8],[-616.5,25],[-621.3,-18],[-624.3,-59]]
// Follow the centre of the timber span before turning into Swan Street.
// OS 25-inch FB. Width and bearing inferred between the two banks.
const schoolDeck=-7.15,schoolAngle=.052
const landing=k=>[-886+k*9.5*Math.cos(schoolAngle),465-k*9.5*Math.sin(schoolAngle)]
const schoolEast=landing(1),schoolWest=landing(-1)
export const osneyRoads=[
  botley,[[[-592,265.2],[-580,261.8],[-559,258.45],[-535,255.35]],2.45,false],
  // The 1914 school footbridge connects to the rear yard. Swan Street
  // stops at the east bank, leaving the assembly hall and playground clear.
  [[[-875,463.38],schoolEast,schoolWest,[-901,460],[-901,445],[-905.2,443.7]],1.95,false],
  [[[-864,284],[-864.2,297],[-859,302],[-858,307]],2.12,false],
  [[[-948.5,431],[-940,435],[-921,440]],2.16,false],
  // The cemetery paths run past the lodge to Underwood's chapel.
  [[[-532,480],[-530.94,486.45],[-528,501],[-522.4,525],[-513,567],[-503,613]],2.36,false],
  [[[-523,525],[-494,525],[-467,604],[-513,615]],1.68,false],
  [[[-522.4,525],[-539,528],[-529,598],[-508,595]],1.73,false],
  [[[-494,525],[-483,554],[-464,546]],1.3,false],
  [[[-503,613],[-502,634]],1.3,false],
  [[[-522.4,525],[-524,515.4],[-507,515.4],[-506,525]],1.34,false],
  // Mill lane and branch into the wharf.
  [[[-561.1,514.5],[-572,522],[-581,548],[-591,568],[-602,587],[-611,598]],4.55,false],
  [[[-591,568],[-605,574],[-622,570]],2.8,false],
  // Riverside path, sluice and lock approaches on the Osney sheet.
  [[[-692.7,522.5],[-686.5,526],[-694.7,551],[-709.8,577],[-716.4,597.8]],1.84,false],
  [[[-735.12,596.7],[-716,598],[-705,597.5],[-684,598.4],[-676.2,610.7],[-664.5,619],[-657.2,623],[-645.6,639],[-635.9,653.6],[-631,666],[-642,684],[-639,693],[-607,724]],1.87,false],
  [[[-664.5,619],[-665,621],[-669,632]],1.58,false],
  [[[-622,594],[-637,599.3],[-641,595.2],[-648,585]],1.73,false],
  [[[-646,624],[-630,646],[-619,649],[-611,643]],1.81,false],
  eastStreet,bridgeStreet,westStreet,
  // The short cul-de-sac is later than the southern OS strip. Earth
  // centreline, inferred kerbs. Leave the pair's entrance open at the end.
  profiledStreet([[-745.7,557.1,4.5,1.23,1.29],[-767,560.1,4.4,1.21,1.28],[-780,563.5,4.3,1.31,1.32]],true),
  [[[-713,277.3],[-709.6,291.8],[-709,294.8]],1.64,false],
  // The Manor House stands closer to the kerb than the railed bays
  // to its east. Keep the north walk connected to the footbridge.
  profiledStreet([[-772.48,300.23,4.1,1.14,1.17],[-766.5,299.19,4.61,1.42,1.38],
    [-755,297.96,4.74,1.45,1.52],[-735,296,5.2,1.58,1.55],
    [-709,294.8,5.2,1.47,1.42],[-699.4,294.3,5.2,1.52,1.44]],true),
  // South Street, south kerb tight to the gabled terrace walls.
  profiledStreet([[-822.4,537,5.55,1.86,1.42],[-798.6,533.46,5.17,2.09,1.23],
    [-754.1,528.83,5.07,2.31,1.29],[-747.53,527.8,5.22,1.81,1.49],
    [-718,524.63,5.66,1.78,1.65],[-692.7,522.5,5.25,2.04,1.6]],true),
  profiledStreet([[-826.33,461,4.3,1.05,1.42],[-853,461.76,4.18,1.09,1.36],
    [-875,463.38,4.13,1.05,1.24]],true),
  [mill,6.76,true],
  [[[-584,365.9],[-628.5,376.1],[-669.9,381.3]],5.44,true],
  [[[-628.5,376.1],[-621.4,420.2],[-616,462.1]],5.1,true],
  [[[-647,498.7],[-616,494.2],[-565,486.5],[-524,477.9],[-490,470]],5.72,true],
  [[[-455,464],[-425,459]],4.5,true],
  [[[-441.1,249.9],[-441,264],[-440.1,302],[-437.8,353],[-433.7,380],[-430,412],[-425,459],[-418,484]],6.65,true],
  // Rear access to the timber yards and the two breaks in Arthur Street.
  [[[-595.1,302.4],[-607,303.2],[-622.4,305.3],[-631.8,306.1]],2.38,false],
  [[[-616,462.1],[-628.2,464.1],[-655.3,468.1]],2.13,false],
  [[[-879.5,488.6],[-850.8,487.4],[-824,486]],1.69,false],
  [[[-797,280.6],[-798.9,225],[-803.5,116],[-809,-32]],2.15,false],
  [[[-743.3,275.6],[-746.5,207],[-752.2,81.5],[-739,-39]],2.15,false],
  [[[-752.2,81.5],[-718.4,82.2],[-709,-39]],1.92,false],
  [abbey,6.35,true],
  [[[-591,265.2],[-588.2,215.6],[-586.5,176],[-592.1,150],[-598.7,92.1],[-603.6,49],[-608,45],[-618.3,43.8]],6.7,true],
  [[[-655.9,153.4],[-592.1,150]],5.9,true],
  ...bayPaths,
  ...botleyRoads
]

// Give the carriageway, stone footways and handrails one level over the river.
// 1929 Thames Survey (transcribed at thames.me.uk/s01770.htm)
// gives 8 ft 9 in headway before the 1932 pipeline. Use as a proxy
// for 1909 at the EA 56.14 m pool. Allow for the deck and rib flange.
const deckLevel=56.14-64+8.75*.3048+.516,turn=.079,cos=Math.cos(turn),sin=Math.sin(turn)
const footYaw=-1.34,footDrop=2.71,footLength=17.5
function footLevel(u){return deckLevel+.12-footDrop*u/footLength}
// Short spans over the backwater at Bridge Street and Swan Street.
// Deck heights and simple timber parapets are inferred from the approaches.
const spans=[[-773,289,Math.PI/2,16,6.3,-6.85],[-886,465,schoolAngle,19,2.36,schoolDeck]]
export function osneyDeck(a,b){
  const deck=botleyDeck(a,b)??millDeck(a,b)??bayDeck(a,b)
  if(deck!=null)return deck
  for(const [x,z,t,length,width,h] of spans){
    const u=a-x,v=b-z,c=Math.cos(t),s=Math.sin(t)
    if(Math.abs(u*c-v*s)<=length/2&&Math.abs(u*s+v*c)<=width/2)return h
  }
  const x=a+688,z=b-270
  const along=(a+713)*Math.cos(footYaw)-(b-277.3)*Math.sin(footYaw)
  const cross=(a+713)*Math.sin(footYaw)+(b-277.3)*Math.cos(footYaw)
  if(along>=0&&along<=footLength&&Math.abs(cross)<=.88)return footLevel(along)
  const u=x*cos-z*sin
  if(u< -29||u>17)return null
  const v=Math.abs(x*sin+z*cos)
  return v<=5.56?deckLevel+(v>3.865?.12:0):null
}
// Keep procedural hedges and tree trunks outside the crossings and
// the narrow space between East Street and the surveyed waterline.
export function osneyWalk(a,b){
  if(a< -760||a> -620||b<240||b>535)return false
  if(Math.abs(b-270+.079*(a+688))<8)return true
  if(a> -716&&a< -706&&b>=275&&b<298)return true
  const line=eastStreet[0]
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i]
    if(b>=z-2&&b<=Z+2&&Math.abs(a-x-(X-x)*(b-z)/(Z-z))<6.5)return true
  }
  return false
}
export function gradeOsney(){
  gradeBotley()
  gradeBay()
  // One level across the asphalt, blending back before the stream.
  const schoolLevel=heightAt(...world(-923.15,441.05))
  gradeTerrain(-954,404,-880,481,(x,z,h)=>{
    const [a,b]=grid(x,z),u=a+923.15,v=b-441.05
    const edge=Math.max(Math.abs(.968*v-.249*u)-25,Math.abs(.968*u+.249*v-7)-22)
    return T.MathUtils.lerp(schoolLevel,h,T.MathUtils.smoothstep(edge,0,4))
  })
  // Support both ends of the footbridge across the last terrain cell.
  for(const [a,b] of [schoolEast,schoolWest]){
    gradeTerrain(a-6,b-6,a+6,b+6,(x,z,h)=>{
      const [u,v]=grid(x,z)
      return T.MathUtils.lerp(schoolDeck,h,T.MathUtils.smoothstep(Math.hypot(u-a,v-b),2.9,5.6))
    })
  }
  // OS XXXIII.14, Mill Cottage and the lock keeper's plot. The EA
  // 1 m DTM puts the two door yards around 56.8–57.0 m. Keep their
  // sills above the pool without flattening the neighbouring channels.
  for(const [x,z,w,d,y] of [[-641.7,606.8,10.25,5,-7.14],[-662.6,639.4,7.3,4.9,-7.08]]){
    gradeTerrain(x-16,z-16,x+16,z+16,(X,Z,h)=>{
      const [a,b]=grid(X,Z)
      const u=(a-x)*.552+(b-z)*.834,v=(a-x)*.834-(b-z)*.552
      const edge=Math.max(Math.abs(u)-w,Math.abs(v)-d)
      return T.MathUtils.lerp(Math.max(h,y),h,T.MathUtils.smoothstep(edge,0,2.6))
    })
  }
  // The four-metre terrain grid otherwise drops the ends of the
  // sluice and weir paths into the pools. Grade the landings only.
  for(const [a,b] of [[-717.4,598.1],[-703.4,597.5],[-684.7,597.3],[-675.5,611.8]]){
    gradeTerrain(a-6,b-6,a+6,b+6,(x,z,h)=>{
      const [u,v]=grid(x,z),r=Math.hypot(u-a,v-b)
      return T.MathUtils.lerp(Math.max(h,-7.14),h,T.MathUtils.smoothstep(r,2.4,5.4))
    })
  }
  // Bridge Street. The timber deck meets the bank before the rails
  // reach either junction. Keep the middle of the backwater open.
  gradeTerrain(-782,272,-764,305,(x,z,h)=>{
    const [a,b]=grid(x,z),u=Math.abs(a+773),v=Math.abs(b-289)
    if(v<4.8)return h
    const blend=T.MathUtils.smoothstep(Math.max(u-3,v-10),0,5)
    return T.MathUtils.lerp(-6.88,h,blend)
  })
  gradeTerrain(-737,250,-650,296,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const u=(a+688)*cos-(b-270)*sin,v=Math.abs((a+688)*sin+(b-270)*cos)
    if(u< -48||u>36||v>15)return h
    // Leave both waterways clear. The cutwaters, island pier and
    // abutments carry the road independently of the terrain grid.
    if(u> -26&&u<10)return v<7?Math.min(h,-8.48):h
    if(v>7&&u< -26&&b>278)return h
    const blend=Math.min(1,Math.max(0,(u-19)/17,(-30-u)/18,(v-6)/8))
    return h+(deckLevel-.004-h)*(1-blend)
  })
}
const brick='#a1593d',red='#8d4837',stock='#ba9162',cream='#e8d7b9',ash='#c9b596',iron='#303335',slate='#565459',glass='#394849'
const paint=['#303d38','#513029','#32424c','#774438','#405147','#53322f']
const both=[-1,1],pi=Math.PI
export function* osney(s){
  frideswide(s)
  yield
  osneyCemetery(s)
  yield
  osneyFrontages(s)
  yield
  osneyMill(s)
  yield
  botleyWest(s)
  yield
  tumblingBay()
  let seed=1851
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // A left-to-right baseline viewed from the street, positive v outwards.
  function frontage(a,b,A,B){
    const x=(a+A)/2,z=(b+B)/2
    return placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  }
  function shell(g,w,d,h,r,c){
    g.block(0,-d/2,w,d)
    if(c===cream||c===ash)g.box(0,(h-1.1)/2,-d/2,w,h+1.1,d,c)
    else masonry(g,0,(h-1.1)/2,-d/2,w,h+1.1,d,c,0,'brick')
    g.gable(0,h,-d/2,w,r,d,c)
    for(const k of both)g.box(0,h+r/2,-d/2+k*d/4,w+.17,.16,Math.hypot(r,d/2)+.24,slate,0,0,k*Math.atan2(2*r,d))
    g.box(0,h+r,-d/2,w+.12,.18,.23,red)
    g.box(0,h-.07,.04,w,.17,.26,iron)
  }
  function sash(g,u,y,v,W=1.03,H=1.38,bar=true){
    framedSash(g.box,u,y,v,W,H,glass,cream,ash,bar?2:1)
    g.box(u,y+H/2+.175,v+.037,W+.42,.166,.152,ash)
  }
  function stack(g,u,y,v,c){
    g.box(u,y+.31,v,.69,1.87,1.21,c)
    for(const H of [1.02,1.23])g.box(u,y+H,v,.82,.124,1.38,red)
    for(const k of both)g.cyl(u,y+1.557,v+k*.288,.121,.169,.558,'#b76948',8)
  }
  function door(g,u,col,arch){
    const {box}=g
    entrance(box,u,.14,1,2.08,col,ash,.18)
    box(u,2.483,.062,1.23,.324,.17,ash)
    box(u,2.488,.178,.97,.213,.064,glass)
    box(u,.038,.144,1.26,.184,.41,ash)
    g.obstacle(u,.144,1.26,.41)
    if(arch)for(let j=0;j<9;j++){
      const a=(j+.5)*pi/9
      box(u+.607*Math.cos(a),2.43+.327*Math.sin(a),.132,.214,.168,.204,cream,0,Math.atan2(-.327*Math.cos(a),.607*Math.sin(a)))
    }
  }
  // A ruled plot between the rear wall and the surveyed parcel boundary.
  // Keep both ends independently located where plots fan out on the bends.
  // The paving, cinders, garden paths and planting beds share one mesh.
  const positions=[],colours=[],indices=[]
  const mix=([x,z],[X,Z],t)=>[x+(X-x)*t,z+(Z-z)*t]
  const lengths=([x,z],[X,Z])=>Math.hypot(x-X,z-Z)
  const earth=['#856849','#816749','#716044','#8f7859','#746346']
  const greens=['#78804b','#727840','#657441','#727044','#838953']
  const paving=['#a29177','#998268','#978973','#8b8069']
  const boundary=['#745643','#795643','#785449','#645240','#705448']
  const sample=list=>list[Math.floor(rand()*list.length)]
  function surface(a,b,c,d,y,tint){
    const count=Math.max(1,Math.ceil(Math.max(lengths(a,c),lengths(b,d))/2.9))
    const col=new T.Color(tint)
    for(let i=0;i<=count;i++){
      const base=positions.length/3
      const [x,z]=mix(a,c,i/count),[X,Z]=mix(b,d,i/count)
      positions.push(x,y,z,X,y,Z)
      colours.push(col.r,col.g,col.b,col.r,col.g,col.b)
      if(i)indices.push(base-2,base-1,base,base,base-1,base+1)
    }
  }
  function divide([x,z],[X,Z],h,w,col,solid=true){
    const yaw=Math.atan2(z-Z,X-x),L=Math.hypot(X-x,Z-z)
    s.box((x+X)/2,h/2-.16,(z+Z)/2,L,h+.32,w,col,yaw)
    if(solid)s.obstacle((x+X)/2,(z+Z)/2,L,w,yaw)
  }
  function backPlot(g,u,pitch,depth,entry,c,d,last,wingLength){
    const a=g.survey(u-pitch/2,-depth),b=g.survey(u+pitch/2,-depth)
    const len=lengths(mix(a,b,.5),mix(c,d,.5))
    if(len<1.45)return
    const point=(r,t)=>mix(mix(a,b,r),mix(c,d,r),t)
    const section=(x,X,t,T,y,col)=>surface(point(x,t),point(X,t),point(x,T),point(X,T),y,col)
    const yard=Math.min(1,(wingLength?wingLength+.94:4.42+rand()*2.32)/len)
    section(0,1,0,yard,.058,sample(paving))
    if(yard<1){
      section(0,1,yard,1,.048,sample(greens))
      const left=entry>u?.12:.77
      section(left,left+.135,yard,.99,.081,sample(paving))
      const lo=entry>u?.32:.11,hi=lo+.56
      if(len>9){
        const count=len>15?3:1
        for(let i=0;i<count;i++){
          const t=yard+(1-yard)*i/count
          section(lo,hi,t+.024,t+(1-yard)*.82/count,.073,rand()>.45?sample(earth):sample(greens))
        }
      }
    }
    // Close-boarded divisions thin out into low hedges at the far end.
    const h=1.02+rand()*.28,edge=mix(a,c,yard)
    divide(a,edge,h,.135,sample(boundary))
    if(yard<.94)divide(edge,c,h*.79,.29,sample(['#475431','#55613a','#615b3a','#506036']))
    divide(c,d,.89,.16,sample(boundary))
    if(last)divide(b,d,1.04,.16,sample(boundary))
    if(!wingLength&&len>4.2){
      const extension=Math.min(len*.56,2.1+rand()*2.73)
      const w=Math.min(pitch*.48,2.38),H=rand()>.82?4.66:2.64+rand()*.46
      const U=u+Math.sign(entry-u)*(pitch-w-.2)/2
      g.box(U,H/2-.49,-depth-extension/2,w,H+.98,extension,sample([brick,red,stock]))
      g.box(U,H+.098,-depth-extension/2,w+.22,.16,extension+.29,slate,0,0,-.115)
      g.box(U,H-.43,-depth-extension-.051,.787,.617,.104,glass)
      g.block(U,-depth-extension/2,w,extension)
      if(H>4)g.box(U,1.12,-depth-extension-.08,.95,2.23,.14,sample(paint))
    }
    if(!wingLength&&len>9&&rand()<.42){
      const [x,z]=point(entry>u?.7:.3,1-1.26/len)
      const yaw=Math.atan2(c[1]-d[1],d[0]-c[0])
      s.box(x,.868,z,1.72,2.12,1.9,sample(boundary),yaw)
      s.box(x,1.956,z,1.92,.127,2.12,sample([slate,'#665f54']),yaw,0,-.139)
      s.obstacle(x,z,1.72,1.9,yaw)
    }
    if(len>12&&rand()<.21){
      const [x,z]=point(.49,.63+rand()*.13)
      tree(s,x,z,3.65+rand()*2.26,seed)
    }
  }
  function row(a,b,A,B,n,c=brick,h=5.57,d=7.11,style='',rear){
    const L=Math.hypot(A-a,B-b),w=L/n
    const pair=style==='pair',bay=pair||style==='bay',band=style==='band'
    // Step longer rows at party walls to follow the fall to the south.
    for(let i=0;i<n;){
      const m=pair?Math.min(2,n-i):n-i>8?6:n-i
      const start=i/n,end=(i+m)/n
      const g=frontage(a+(A-a)*start,b+(B-b)*start,a+(A-a)*end,b+(B-b)*end)
      const {box}=g,W=w*m-(pair&&m===2?.66:0),pitch=W/m,r=.302*d
      shell(g,W,d,h,r,c)
      const accent=c===stock?red:stock
      if(band||bay)box(0,2.94,.049,W,.154,.15,accent)
      if(band||pair)for(const y of [2.32,h-.47])box(0,y,-.054,W,.103,.14,accent)
      for(let j=0;j<m;j++){
        const u=(j+.5)*pitch-W/2,k=(j+i)%2?-1:1,win=u-k*pitch*.19,entry=u+k*pitch*.26
        const colour=paint[Math.floor(rand()*paint.length)],tall=h>7.6
        door(g,entry,colour,band||bay)
        for(const [l,r] of [[u-pitch/2,entry-.5],[entry+.5,u+pitch/2]]){
          box((l+r)/2,.271,.019,r-l,.294,.107,red)
          if(band||pair)box((l+r)/2,1.12,-.054,r-l,.103,.14,accent)
        }
        if(bay){
          box(win,1.51,.396,1.89,3.06,.861,ash)
          box(win,3.107,.462,2.088,.204,1.159,slate)
          for(const t of both)sash(placed(g,win+t*.945,.45,t*pi/2,0),0,1.643,0,.439,1.41,false)
        }
        sash(g,win,1.647,bay?.8265:0,bay?1.312:1.086,1.484)
        for(let l=1;l<=(tall?2:1);l++){
          const y=l*(tall?h/3:h/2)+1.383
          sash(g,win,y,0,1.047,l===2?1.17:1.361)
          if((pitch>4.75&&style!=='stone')||pair)sash(g,entry,y,0,.801,1.17)
        }
        if(band||pair)for(let l=-2;l<=2;l++)
          box(win+.26*l,5.232-.022*l*l,.133,.222,.173,.106,accent,0,-l*.095)
        if(j%2===0)stack(g,u+pitch*.37,h+r,-d*.52,brick)
        if(j%2===0){
          g.cyl(u-pitch*.48,h/2,.145,.043,.053,h,iron,6)
          g.obstacle(u-pitch*.48,.145,.106,.106)
        }
        for(const y of [1.53,4.08]){
          box(win,y,-d-.054,1.036,1.298,.139,cream)
          box(win,y,-d-.136,.88,1.133,.062,glass)
          box(win,y,-d-.18,.91,.066,.079,cream)
        }
        if(rear){
          const index=i+j
          const end=t=>[rear[0]+(rear[2]-rear[0])*t/n,rear[1]+(rear[3]-rear[1])*t/n]
          backPlot(g,u,pitch,d,entry,end(index),end(index+1),index===n-1)
        }
        if(bay){
          box(win,.347,2.31,pitch*.55,.83,.173,c)
          box(win,.816,2.31,pitch*.55+.11,.123,.26,ash)
          for(const t of both)box(win+t*pitch*.267,.503,2.31,.279,1.088,.29,c)
        }
      }
      if(band&&i===0){
        const endWall=placed(g,-W/2,-d/2,-pi/2,0)
        for(const y of [1.12,2.32,4.18,h-.47,h+.11])endWall.box(0,y,.019,d,.13,.12,accent)
        for(let t=-1;t<=1;t++)endWall.box(t*1.25,h+.689,.061,.651,.651,.09,accent,0,pi/4)
      }
      i+=m
    }
  }
  yield
  osneyEast(s,row)
  yield
  osneyBridgeStreet(s,row,backPlot)
  yield
  osneySouth(s,row)
  yield
  osneyWest({row,frontage,shell,sash,door,stack})
  for(const plot of westTerraces(s))backPlot(...plot)

  // The last four numbers, when present, are the two rear boundary corners.
  const houses=[
    // Castle's Mill Street houses and the railway-facing ends.
    [-590,279.3,-585.4,312.2,7,stock,5.5,7.89,'',[-555.7,276.7,-548.8,307.2]],
    [-585.4,312.2,-580.8,340.6,6,red,5.54,7.56,'',[-548.8,307.2,-542.3,334.3]],
    [-580.7,340.7,-574.4,384.1,9,brick,5.53,7.81,'',[-542.3,334.3,-533.8,375.9]],
    [-574.4,384.1,-568.4,420.7,8,brick,5.56,7.74,'',[-533.8,375.9,-528.7,414]],
    [-568.4,420.8,-563,453.6,7,red,5.63,7.74,'',[-528.7,414,-521.3,446]],
    [-563,453.7,-559.8,481.6,6,brick,5.63,7.17,'',[-521.3,446,-516.9,473.2]],
    [-593.6,350.1,-600.6,305.3,9,brick,5.63,8.1,'',[-617.6,354,-622.7,308.8]],
    [-581.1,411.8,-587.9,370.5,8,red,5.67,7.17,'',[-599.2,414.9,-605.9,373.3]],
    [-575.1,453.8,-581.1,411.8,9,stock,5.63,7.75,'',[-592.6,456.1,-599.2,414.9]],
    [-570.1,481.6,-574.9,453.8,5,brick,5.72,9.16,'',[-588.9,484.3,-592.6,456.1]],
    [-565.2,512.8,-567.95,490.6,5,brick,5.83,8.87,'',[-579.8,514.9,-581.7,492.8]],
    [-670.4,375.1,-614,363.5,12,brick,5.8,8,'',[-670.6,361.6,-615.9,351]],
    [-622.1,378.4,-608.3,456.1,17,brick,5.73,7.33,'',[-604.9,375.8,-590.5,453.8]],
    [-621.2,446.7,-631.7,379.3,14,red,5.76,8.24,'',[-639.4,449.6,-647.5,381.6]],
    [-649.3,495.3,-587.9,484.3,12,brick,5.84,8,'',[-653,468.1,-591.9,457.8]],
    [-580.1,492.7,-646.7,503.1,13,stock,5.64,8.63,'',[-578.4,522,-645.2,530.7]],
    // Botley Road: larger front rooms above the shopfronts.
    [-571.1,271.8,-589.4,273.5,3,brick,7.92,7.33,'band'],
    // 1877–86 Cripley estate. East and west faces of Abbey Road.
    [-617.1,-58.5,-611,35.5,18,brick,6.1,9.31,'pair',[-601,-58.8,-594.7,34.9]],
    // OS Osney, west plots terminate inside the riverside path.
    // Keep the boundary clear through the northern bend.
    [-623.1,22.6,-629.4,-57.1,16,stock,6.02,8.87,'pair',[-636.8,19.1,-644.6,-56.1]],
    [-640.5,66,-623.1,22.6,8,red,6.05,9.43,'pair',[-657.4,57.7,-636.8,19.1]],
    [-645.3,78.7,-640.8,66.4,2,ash,6.03,10.32],
    [-662.5,126.9,-650.1,93.4,6,brick,6.18,9.81,'pair',[-684.9,121.2,-669.1,84.2]],
    [-661.8,150.5,-662.5,128.1,4,stock,6.16,9.33,'pair',[-688,151.7,-684.9,122.8]],
    [-659,170.1,-661.6,156.1,2,red,6.27,10.75,'pair',[-684.9,172.3,-687.1,158.9]],
    [-630.6,77.2,-641.7,102.5,5,brick,5.98,9.73,'pair',[-620.2,80.4,-623.2,108.4]],
    [-641.7,102.5,-649.9,133,6,brick,6.05,8.83,'pair',[-623.2,108.4,-622.4,131]],
    [-649.9,133.3,-649.3,147.7,2,stock,6.19,10.41,'pair',[-622.4,131,-621.3,145.4]],
    [-644.1,163.1,-640.6,194.7,6,brick,6.16,9.97,'pair',[-628.9,161.7,-624.4,193.6]],
    [-640.6,194.7,-637.1,228.3,6,red,6.23,9.73,'pair',[-624.4,193.6,-619.6,226]],
    [-596.7,144.8,-608.3,52.6,18,stock,6.03,9.61,'pair',[-620.2,146.2,-621,62.7]],
    [-594.6,171.9,-596,159.2,2,red,6.1,9.86,'pair',[-626.3,175,-627.4,161.5]],
    [-596.7,203.5,-594.5,175.6,5,brick,6.03,9.81,'pair',[-621.5,205.5,-626.1,178.6]],
    [-598.5,224.3,-596.8,203.5,4,brick,6.12,10.26,'pair',[-618.7,225.4,-621.5,205.5]],
    // Beckett Street returns to the edge of the St Thomas plate.
    [-435.2,265.3,-434.4,284.8,3,brick,6.05,8.79],
    [-434.9,297.4,-433.6,320.8,4,stock,5.87,9.19]
  ]
  yield
  for(const house of houses)row(...house)
  // Twenty Pound Meadow, allotted from 1890. The three track boundaries
  // are on the survey. The vegetable strips and timber huts are inferred.
  function allotments(a,b,c,d,n){
    for(let i=0;i<n;i++){
      const near=mix(a,c,(i+.04)/n),far=mix(a,c,(i+.94)/n)
      const right=mix(b,d,(i+.04)/n),end=mix(b,d,(i+.94)/n)
      const m=3+Math.floor(rand()*4)
      for(let j=0;j<m;j++){
        const lo=(j+.04)/m,hi=(j+.96)/m
        const left=mix(near,right,lo),edge=mix(near,right,hi)
        const top=mix(far,end,lo),corner=mix(far,end,hi)
        const planted=rand()<.54
        surface(left,edge,top,corner,.06,planted?sample(greens):sample(earth))
        // Individual drills follow the slope on the same terrain mesh.
        if(planted&&lengths(left,edge)>3){
          for(let k=1;k<=5;k++){
            const t=k/6
            surface(mix(left,top,t-.028),mix(edge,corner,t-.028),
              mix(left,top,t+.028),mix(edge,corner,t+.028),.103,greens[(k+i)%greens.length])
          }
        }
      }
      const [x,z]=mix(mix(near,far,.54),mix(right,end,.54),i%2?.087:.91)
      const yaw=Math.atan2(near[1]-right[1],right[0]-near[0])
      if(rand()<.23){
        const g=placed(s.level(x,z),x,z,yaw,0)
        g.box(0,.826,0,2.83,2.41,2.55,sample(boundary))
        g.box(0,2.071,0,3.17,.152,2.85,slate,0,0,.177)
        g.box(-.6,.86,1.3,.82,1.81,.09,'#534438')
        g.box(.62,1.25,1.3,.94,.71,.09,cream)
        for(const k of both)g.box(.62+k*.21,1.25,1.36,.38,.59,.04,glass)
        g.block(0,0,2.83,2.55,false)
      }else if(rand()<.14)tree(s,x,z,3.44+rand()*2.61,seed)
      else if(i%3===1&&lengths(near,right)>22){
        const g=placed(s.level(x,z),x,z,yaw,0)
        for(let k=-2;k<=2;k++)for(const side of both)
          g.beam(k*.76,-.12,side*.62,k*.76,1.88,-side*.08,.05,'#af9065')
        g.box(0,1.69,0,3.64,.067,.067,'#937250')
        g.block(0,0,3.2,1.1,false)
      }
    }
  }
  allotments([-841,272],[-801,269],[-855,-22],[-813,-27],35)
  allotments([-795,269],[-747,265],[-801,86],[-755,86],22)
  allotments([-801,80],[-755,80],[-805,-27],[-742,-32],14)
  allotments([-748,79],[-722,79],[-736,-34],[-713,-33],14)
  allotments([-746,264],[-716,253],[-749,143],[-713,143],15)
  allotments([-749,141],[-713,141],[-749,86],[-699,86],7)
  // The hedgerow follows the outer ditch, leaving the field entrances open.
  for(const line of [[[-858,-25],[-854,63],[-850,151],[-845,274]],
    [[-749,-36],[-785,-32],[-854,-25]],[[-717,139],[-711,190],[-713,251]],
    [[-846,399],[-857,424],[-873,458]],[[-737,601],[-782,580],[-809,565]]]){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],n=Math.ceil(lengths(a,b)/5)
      for(let j=0;j<n;j++){
        const [x,z]=mix(a,b,(j+.5)/n)
        s.ball(x,.67,z,3.17,.75+rand()*.53,1.16,sample(['#50592e','#536132','#4c592c']),Math.atan2(a[1]-b[1],b[0]-a[0]))
      }
    }
  }
  // Keep the established Osney gardens and subsequent tree choices stable.
  const savedSeed=seed
  yield
  meadowPlots(allotments)
  seed=savedSeed
  yield
  const soil=new T.BufferGeometry()
  soil.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  soil.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  soil.setIndex(indices)
  soil.computeVertexNormals()
  const gardens=new T.Mesh(soil,new T.MeshLambertMaterial({vertexColors:true}))
  gardens.receiveShadow=true
  s.add(gardens)

  yield
  row(-665.36,261.84,-649.83,260.05,2,ash,6.24,10.76,'band')
  function works(a,b,A,B,d,h,n,material=red){
    const g=frontage(a,b,A,B),w=Math.hypot(A-a,B-b)
    shell(g,w,d,h,d*.277,material)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      for(const k of both){
        const p=placed(g,k*u,k>0?0:-d,k>0?0:pi,0)
        if(i===0){
          p.box(0,1.62,.08,2.48,3.39,.21,'#504232')
          for(let j=-4;j<=4;j++)p.box(j*.267,1.57,.19,.047,3.14,.047,'#382f26')
          for(const y of [.44,2.58])p.box(0,y,.215,2.44,.102,.067,iron)
        }else{
          const y=h*.565,H=h*.51
          p.box(0,y,.081,1.85,H,.19,glass)
          for(let t=-1;t<=1;t++)p.box(t*.443,y,.199,.058,H,.058,iron)
          for(let j=1;j<5;j++)p.box(0,y+H*(j/5-.5),.204,1.86,.055,.059,iron)
          p.box(0,y-H/2,.169,2.08,.159,.29,ash)
        }
        p.box(w/n*.48,h/2,.113,.313,h,.371,material)
      }
    }
    return g
  }
  // Two builders' yards north of Russell Street and the Abbey Road timber yard.
  works(-669,352.9,-619.3,345.1,7.25,4.09,10)
  works(-676.1,318.9,-632.1,312.5,6.89,4.36,9,brick)
  works(-618.4,344.6,-622.47,312.2,5.49,4.66,6)
  works(-671.62,232.3,-677.21,174,7.36,4.21,10,brick)
  for(let j=0;j<6;j++){
    const g=placed(s.level(-661,183+j*7),-661+j*.84,183+j*7,.128,0)
    for(let i=0;i<7;i++)g.box(0,.11+i*.186,0,8.16-rand(),.158,1.434,'#ad7951')
  }
  // The sorting office on the later sheet replaced the industrial plots
  // in 1930. Oxford Preservation Trust, Heritage Walks 4, p.25 describes
  // Hanley’s 1883 maltings, three working floors and two barley lofts.
  const malt=frontage(-428,382.7,-427.4,401.18)
  malt.block(0,-22.91,18.49,45.82)
  masonry(malt,0,6.08,-22.91,18.49,14.16,45.82,red,0,'brick')
  // Five parallel roof spans, with vents in the storage lofts.
  for(let i=0;i<5;i++){
    const v=-4.58-i*9.16
    malt.gable(0,13.16,v,18.49,3.44,9.16,brick)
    for(const k of both)malt.box(0,14.88,v+k*2.29,18.8,.17,5.89,slate,0,0,k*.644)
  }
  for(const k of both){
    const side=placed(malt,k*9.24,-22.91,k*pi/2,0)
    for(let j=-7;j<=7;j++){
      const u=j*2.91
      if(j%3===0)side.box(u+1.43,6.47,.11,.381,13.09,.275,brick)
      for(let i=0;i<5;i++){
        const y=1.56+i*2.51
        side.box(u,y,.082,1.34,1.09,.19,iron)
        side.box(u,y+.61,.097,1.57,.179,.232,stock)
        for(const t of both)side.box(u+t*.26,y,.204,.046,1.09,.072,ash)
      }
    }
  }
  for(let j=-2;j<=2;j++)for(let i=0;i<5;i++){
    const y=1.6+i*2.51
    if(!j){
      malt.box(0,y,.14,2.09,2.39,.26,'#453129')
      malt.box(0,y,.291,.07,2.29,.074,iron)
    }else sash(malt,j*3.41,y,0,1.35,1.23)
  }
  malt.box(0,12.89,.9,.25,.29,2.51,iron)
  malt.sign('CITY  MALTINGS',0,10.31,.343,9.36,.823,'#423229',cream)
  for(const [x,z,t,length,width,h] of spans){
    const base=s.level(x,z),f=placed(base,x,z,t,h-base.height)
    f.box(0,-.12,0,length,.24,width,'#95866e')
    const railLength=x===-773?10.6:length
    for(const k of both){
      const v=k*width/2
      for(let i=-4;i<=4;i++)f.box(i*railLength/8,.37,v,.145,1.19,.145,'#524638')
      for(const y of [.45,.93])f.box(0,y,v,railLength+.13,.105,.12,'#766650')
      f.obstacle(0,v,railLength,.16)
    }
  }
  const base=s.level(-688,270)
  const deck=placed(base,-688,270,turn,deckLevel-base.height-.133)
  // W. H. White, 1888. Oxford directory, Seven Bridges Road, 60 ft
  // span. Thacker, The Stripling Thames (1909). OS lasher, sluice and
  // F.B. Stantec ADS 1004829, OBO_BR_11–13, 30, 33–34. The 2021–22
  // south face retains the six-rib span. Exclude the 1.91 m north
  // extension for the 1932 pipe from the c.12.5 m Earth measurement.
  // Paint, gate gear, timber walk and simplified arms are inferred.
  const half=30*.3048,metal='#30405a',rim='#d4c9ab',rail='#d9d5c6'
  for(const [left,right] of [[-29,-25],[-19.5,-18.5],[-13,-half],[half,17]]){
    const x=(left+right)/2,w=right-left
    masonry(deck,x,-1.87,0,w,3.83,10.68,'#918675',0,'ashlar')
    deck.box(x,-1.54,0,w+.15,.23,10.95,ash)
    deck.box(x,-.15,0,w+.17,.29,10.96,ash)
    for(const k of both){
      deck.box(x,-1.89,k*5.46,Math.min(w,.94),3.76,.36,'#a99c84')
      deck.box(x,-.07,k*5.49,Math.min(w+.14,1.11),.21,.59,ash)
    }
  }
  for(const x of [-22.25,-15.75]){
    for(let j=-11;j<11;j++){
      const u=(j+.5)/4,soffit=-.89-2.65+Math.sqrt(2.78**2-u*u)
      deck.box(x+u,soffit/2,0,.252,-soffit,10.62,'#776c5b')
      for(const k of both){
        const a=-Math.asin(u/2.78)
        deck.box(x+u,soffit+.135,k*5.34,.26/Math.cos(a),.32,.21,ash,0,a)
      }
    }
    for(let i=-7;i<=7;i++)deck.box(x+i*.36,-3.19,-3.85,.352,1.51,.14,'#523e30')
    for(const y of [-2.54,-3.28])deck.box(x,y,-3.76,5.46,.15,.15,iron)
    for(const k of both)deck.box(x+k*2.55,-1.48,-3.72,.15,2.97,.17,iron)
  }
  const arch=x=>-.248-1.81*(x/half)**2
  for(let i=0;i<6;i++){
    const z=(i-2.5)*1.94
    for(let j=-10;j<10;j++){
      const a=j*half/10,b=(j+1)*half/10
      deck.beam(a,arch(a),z,b,arch(b),z,.27,metal)
      if(Math.abs(j)>2)deck.box(a,arch(a)/2,z,.109,-arch(a),.186,iron)
      if(i<5&&j%4===0){
        deck.beam(a,arch(a)+.09,z,a,-.09,z+1.94,.095,iron)
        deck.beam(a,-.09,z,a,arch(a)+.09,z+1.94,.095,iron)
      }
    }
    deck.box(0,-.137,z,2*half,.228,.368,metal)
  }
  deck.box(-6,.067,0,46,.14,10.65,'#94846c')
  // Timber walk from the south parapet to North Street, kept clear
  // of the carriage road. East Street ends at the island corner.
  const walk=placed(base,-713,277.3,footYaw,footLevel(0)-base.height)
  const slope=-Math.atan2(footDrop,footLength)
  for(let i=0;i<70;i++){
    const u=footLength*(i+.5)/70
    walk.box(u,-.07-u*footDrop/footLength,0,.246,.14,1.76,'#896e51',0,slope)
  }
  for(const k of both){
    for(const y of [-.2,.54,1.01])walk.beam(0,y,k*.84,footLength,y-footDrop,k*.84,.106,'#634b36')
    for(let i=0;i<=10;i++)walk.box(footLength*i/10,.43-footDrop*i/10,k*.84,.105,1.21,.105,metal)
    walk.obstacle(footLength/2,k*.84,footLength,.1)
    const z=5.26*k
    deck.box(-6,.142,k*4.58,46,.23,1.43,ash)
    // Two open stone panels west and one east. Leave the landing
    // through the south wall at the far end of the western culvert.
    function parapet(left,right,panels){
      const mid=(left+right)/2,w=right-left
      deck.box(mid,.46,z,w,.48,.47,'#998b73')
      deck.box(mid,1.37,z,w,.15,.55,ash)
      deck.obstacle(mid,z,w,.46)
      let start=left
      for(const x of panels){
        const end=x-.56
        masonry(deck,(start+end)/2,1,z,end-start,.61,.46,'#aa9c82',0,'ashlar')
        for(const d of [-.21,.21]){
          deck.cyl(x+d,.98,z,.098,.076,.59,ash,8)
          deck.ball(x+d,.93,z,.123,.173,.123,ash)
          for(const y of [.75,1.24])deck.box(x+d,y,z,.25,.105,.27,ash)
        }
        start=x+.56
      }
      masonry(deck,(start+right)/2,1,z,right-start,.61,.46,'#aa9c82',0,'ashlar')
    }
    if(k>0)parapet(-29,-26.58,[])
    parapet(k>0?-24.38:-29,-half,[-22.25,-15.75])
    parapet(half,17,[13.3])
    // Projecting dressed piers and pierced iron spandrels.
    for(const side of both){
      const x=side*(half+.67)
      masonry(deck,x,-.99,k*5.48,1.34,5.08,.82,'#a4967d',0,'ashlar')
      for(const y of [-.53,.01,.18,1.54])deck.box(x,y,k*5.48,1.49,.13,.98,ash)
      for(let j=0;j<8;j++){
        const a=side*(half-.52*j),b=a-side*.52
        const h=arch(a)
        deck.beam(a,h,z,b,arch(b),z,.29,metal)
        deck.box(a,(h-.19)/2,z,.106,-.19-h,.17,metal)
        for(const t of [0,1]){
          const u=a+(b-a)*t
          deck.beam(u,-.44,z,u+side*(t?-.11:.11),-.31,z,.11,metal)
        }
        deck.cyl(a,-.084,z+k*.16,.064,.064,.046,metal,8,0,pi/2)
      }
      deck.beam(side*(half-4.16),arch(half-4.16),z,0,arch(0),z,.26,metal)
    }
    deck.box(0,.035,z,2*half,.57,.26,metal)
    for(const y of [-.235,.15,1.38])deck.box(0,y,z,2*half,.09,.34,metal)
    deck.obstacle(0,z,2*half,.27)
    for(const y of [.43,1.29])deck.box(0,y,z,2*half,.106,.14,rail)
    for(let j=-22;j<22;j++){
      const x=(j+.5)*half/22
      for(const m of both){
        const h=.866+m*.218
        for(let i=0;i<6;i++){
          const t=i*pi/6,T=t+pi/6
          deck.beam(x+.193*Math.cos(t),h+m*.186*Math.sin(t),z,
            x+.193*Math.cos(T),h+m*.186*Math.sin(T),z,.055,rail)
        }
        for(const l of both)deck.beam(x+.193*l,h,z,x+.06*l,.866,z,.053,rail)
      }
      deck.cyl(x,.866,z,.076,.076,.122,rim,10,0,pi/2)
      deck.cyl(x,.866,z,.052,.052,.139,'#9d4832',8,0,pi/2)
    }
    const plate=placed(deck,0,z,k<0?0:pi,0)
    plate.box(0,.946,.121,.714,.623,.116,'#927d50')
    for(const n of both){
      const u=n*.153
      plate.box(u,1.036,.193,.242,.303,.043,n<0?'#293b58':cream,0,n*.18)
      plate.box(u,1.036,.222,.18,.102,.023,n<0?cream:red,0,n*.18)
    }
    plate.sign('OXFORD LOCAL BOARD',0,.798,.194,.649,.1,cream,iron)
    plate.sign('1888',0,.696,.194,.24,.081,'#927d50',iron)
  }
  // Keep the river walk and both ends of the footbridge open.
  for(const [a,b] of [[-723,309],[-737,323],[-788,332],[-809,355],[-790,469],[-879,410],[-867,432],[-707,195],[-713,139],[-706,112],[-699,78],[-675,35],[-667,-4]])tree(s,a,b,8+rand()*6)
}
