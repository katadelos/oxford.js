import {Color} from 'three'
import {face,sides,pi} from '../../architecture/range.js'
import {arcBays} from '../../architecture/masonry/bayRange.js'
import {through} from '../../architecture/geometry/sketch.js'
import {divide} from '../../architecture/geometry/settingOut.js'
import {elevationGrid} from '../../architecture/elevationGrid.js'
import {material} from '../../architecture/materials.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {leadRoof,ridgeLight} from '../../architecture/roofs/leadRoof.js'
import {roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {openingContour,piercedOrder} from '../../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {posedStatue} from '../../architecture/ornament/figureRelief.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {finial} from '../../architecture/roofs/crowns.js'
import {plinthRadius} from '../../architecture/classical/orders.js'
import {ledge,cornice,order} from './blenheimOrder.js'
import {palaceWindow as sash} from './blenheimWindows.js'

const trim='#dbc79e',wall=material('ashlar','#c9b28a')
const lead='#66676a',stone=new Color(trim)
const half=5.65,side=18.31-half
const fascia=profile(-.01).projection(.15).fillet(.19).weather(.15,.06).points

// The terrace arches have different widths. Place their crowns on a
// shared line so the keystones tuck under the continuous string.
function terraceArch(f,x,width,id){
  const sill=-.46,spring=2.025-width/2
  sash(f,x,(sill+spring)/2,width,spring-sill,true,id)
}

// Commons, Water Terraces October 2016. Four bays each side of the
// Long Library bow. Tall lower sashes, rectangular attic lights and
// basement arches rising directly from the terrace. Return glazing and
// the corresponding east garden bow are inferred from plan and massing.
function flank(f,j,mitre,terrace,rail){
  elevationGrid(f,{count:4,rows:{
    basement:(g,{x,id})=>terrace?terraceArch(g,x,1.58,id):sash(g,x,1.15,1.21,.83,false,id),
    lower:(g,{x,id})=>sash(g,x,5.39,1.49,3.78,true,id),
    upper:(g,{x,id})=>{
      sash(g,x,11.35,1.34,1.88,false,id)
      g.box(x,12.457,.079,1.81,.149,.234,trim)
      for(const k of sides)g.box(x+k*.792,11.354,.055,.121,2,.156,trim)
    }
  }})
  // The tower has independent bed joints. Return the moulding into
  // the wall at that end, and mitre the opposite end to the bow.
  const ends=j<0?{mitres:[0,mitre],returns:[.024,0]}:{mitres:[mitre,0],returns:[0,.024]}
  ledge(f,2.35,ends)
  ledge(f,9.07,ends)
  f.moulding({y:8.72,profile:fascia,colour:trim,...ends})
  cornice(f,13.77,ends)
  rail(f,f.w,14.11)
  for(const x of divide(-f.w/2+.23,f.w/2-.23,24))
    f.box(x,13.164,.176,.153,.203,.234,trim)
}

// Paired tiers of open-headed vents, seen above the west bow. The
// returns, thickness and depth of the pierced screen are estimated.
function lantern(f){
  const g=face(f,0,1.41)
  g.box(0,14.46,0,4.02,.63,2.18,wall)
  g.box(0,14.82,0,4.19,.17,2.38,trim)
  for(const k of sides){
    const panel=face(g,0,k*.779,k<0?pi:0)
    const trace=stoneTrace(mouldings(panel,960))
    const holes=[]
    for(const x of [-.52,0,.52])for(const y of [15.08,15.93])
      holes.push(openingContour({x,width:.34,sill:y,head:y+.649,rise:.17,steps:5}))
    piercedOrder(trace,{cut:[[-.94,14.89],[.94,14.89],[.94,16.75],[-.94,16.75]],
      depth:0,thickness:.32,holes,colour:stone})
    g.box(k*1.289,15.83,0,.755,1.96,1.789,wall)
    for(const y of [15.02,16.74])g.box(k*1.289,y,0,.904,.206,1.985,trim)
  }
  g.box(0,16.794,0,2.02,.185,1.65,trim)
}

export function libraryWing(outer,b,k,solidPlan,rail){
  // Three plan controls fix both springings and the nose. The core,
  // facing, stone string, parapet and lead cap share the same stations.
  const curve=through([-half,0],[0,4.4],[half,0])
  const {back,plan,joints}=arcBays(b,outer,curve,5,14.12,(f,i,ends)=>{
    sash(f,0,5.39,1.53,3.78,true,'lower')
    sash(f,0,11.12,1.13,2.11,true,'upper')
    if(k<0)terraceArch(f,0,1.35,'basement')
    for(const y of [2.35,9.07])ledge(f,y,ends)
    f.moulding({y:8.72,profile:fascia,colour:trim,...ends})
    cornice(f,13.77,ends)
  },{previous:[-18.31,0],next:[18.31,0]})
  for(const j of sides){
    const id=j*k>0?'park-north':'park-south'
    const f=b.elevation(id,face(outer,j*(half+side/2),0),{width:side,skin:true})
    flank(f,j,joints[j<0?0:joints.length-1],k<0,rail)
  }
  solidPlan(outer,back,14.12)
  // Follow the five actual chords. The stone bed and coping end on
  // the finial dies, leaving the back of the bow open to the flat.
  const y=14.226,edge={depth:.283,gutter:.209}
  const margins=leadRoof(outer,{support:plan,y,lead,edges:plan.slice(1).map(()=>edge)})
  const path=margins.inside.map(([x,z])=>[x,y,z])
  sweep(outer,stone,path,[[0,-.104],[edge.depth,-.104],[edge.depth,.253],[0,.253]],
    {closed:true,caps:true})
  sweep(outer,stone,path,[[-.055,.253],[edge.depth+.055,.253],[edge.depth+.055,.337],[-.055,.377]],
    {closed:true,caps:true})
  const supports=plan.slice(1,-1).map(([x,z])=>({x,z,yaw:Math.atan2(x,z-curve.centre[1])}))
  const lower=.362,upper=.293,plinth=2*plinthRadius(lower),seat=2*plinthRadius(upper)
  order(outer,supports,2.65,8.79,lower,true)
  for(const {x,z,yaw} of supports){
    const g=face(outer,x,z,yaw)
    // Stack both orders on the same bisector. The projecting basement
    // pier supports the whole plinth, and the die above the capital
    // carries the projecting slab beneath each term.
    g.box(0,.825,0,plinth-.08,3.05,plinth-.08,wall)
    g.box(0,2.5,0,plinth+.06,.3,plinth+.06,trim)
    g.box(0,8.95,.084,seat+.08,.32,seat+.19,wall)
    if(k<0)g.box(0,9.23,.127,1.143,.24,1.12,trim)
    else g.box(0,9.215,0,seat+.19,.21,seat+.22,trim)
    g.box(0,13.051,.142,1.104,.32,.91,trim)
  }
  if(k<0){
    // Standing terms on the west bow. Arms rise to the underside
    // of the cap. Use the bisector of each joint as the statue's axis.
    for(const [i,{x,z}] of supports.entries())
      b.part('term-'+(i+1),{kind:'statue',x,y:11.12,z,width:1.36,height:3.54})
    repeatRelief(outer,supports,f=>posedStatue(f,{x:0,y:9.35,z:.328,height:3.318,
      hands:[[-.202,1.813,.07],[.202,1.813,.07]],lady:true,detail:0,colour:trim,range:420}))
    lantern(outer)
  }else order(outer,supports,9.32,13.03,upper,true)
  for(const j of sides){
    const foot=face(outer,j*5.25,.34)
    foot.box(0,14.41,0,.71,.61,.76,wall)
    finial(foot,{y:14.695,radius:.315,height:1.17,colour:stone})
  }
}

// Aerial Blenheim-Palace: low roofs within the balustrades and tall
// paired stacks on the court side. Lantern glazing divisions inferred.
export function wingRoof(p,k){
  const y=14.226,group=k<0?'library-west':'library-east'
  const centre=k*41.29,width=16.58
  const support=roofFootprint({x:centre,z:15.85,width,depth:36.62})
  const outer=Math.abs(centre)+width/2-1.71
  const openings=[]
  for(const [i,z] of [1.9,16.85,29.77].entries()){
    const x=k*36.33,width=3.01,depth=1.49,base=14.13,top=19.018
    roofStack(p,{x,z,width,depth,flues:2,base,shoulder:14.86,
      sill:15.31,top,arcaded:true,colour:stone,pots:true})
    // The broad foot below the weathering passes through the roof.
    const foot=width+.24,bed=depth+.24
    openings.push({plan:roofFootprint({x,z,width:foot,depth:bed}),upstand:.215})
    p.solid?.('stack-'+i,{group,x,y:(base+top)/2,z,width:foot,depth:bed,height:top-base})

    // Leave room for both aprons between stack and lantern. Set
    // the outer curb back from the balustrade and its gutter.
    const inner=Math.abs(x)+foot/2+.391
    const light={x:k*(inner+outer)/2,z:[2,17,29][i],y,width:outer-inner,
      depth:1.164,rise:.304,upstand:.268,bars:14}
    openings.push(ridgeLight(p,light))
    const height=light.rise+light.upstand
    p.solid?.('light-'+i,{group,x:light.x,y:y+height/2,z:light.z,width:light.width,
      depth:light.depth,height})
  }
  const court={depth:.25,gutter:.294},tower={depth:.016,gutter:.26,flash:.223}
  const park={...court,gutter:.277}
  leadRoof(p,{support,y,lead,deckThickness:y-14.12,openings,rolls:{origin:[centre,0],across:0,spacing:.924,radius:.019},
    edges:[tower,k>0?park:court,tower,k>0?court:park]})
}
