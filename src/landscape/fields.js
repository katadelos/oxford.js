import {inReach} from './v2/habitat.js'
import {yarntonFields} from '../survey/yarntonFields.js'
import {approachFields,approachTrees} from '../survey/yarntonApproach.js'
import {woodstockFields,woodstockTrees} from '../survey/woodstockApproach.js'
import {eynshamFields,eynshamTrees} from '../survey/eynshamApproach.js'
import {witneyFields,witneyTrees} from '../survey/witneyApproach.js'
import {turnpikeFields,turnpikeTrees} from '../survey/barnardGateFields.js'
import {northFields,northTrees} from '../survey/oxfordNorthFields.js'
import {westFields,westTrees} from '../survey/oxfordWestFields.js'
import {eastFields,eastTrees} from '../survey/oxfordEastFields.js'
import {southFields,southTrees} from '../survey/oxfordSouthFields.js'
import {abFields,ockTrees} from '../survey/abFields.js'
import {kidlingtonFields} from '../survey/kidlingtonFields.js'
import {hanboroughFields} from '../survey/hanboroughFields.js'
import {wolvercotFields,wolvercotTrees} from '../survey/wolvercotFields.js'
import {valeBoundaries} from '../data/valeBoundaries.js'
import {fields as southmoorValeFields} from '../survey/southmoorVale.js'
import {fields as burfordValeFields} from '../survey/burfordVale.js'
import {fields as curbridgeValeFields} from '../survey/curbridgeVale.js'
import {berkshireBoundaries} from '../data/berkshireBoundaries.js'
import {berkshireTrees} from '../survey/berkshireFields.js'
import {windrushBoundaries} from '../data/windrushBoundaries.js'
import {burfordFields} from '../survey/burfordFields.js'
import {thruppFields} from '../survey/thruppFields.js'
import {wallingfordFields,wallingfordTrees} from '../survey/wallingfordLandscape.js'
import {fulbrookWalls,fulbrookWire} from '../survey/burfordPastures.js'
import {widfordLines,widfordTrees} from '../survey/widfordPastures.js'
import {asthallWalls} from '../survey/asthallPastures.js'
import {lowerFields,lowerTrees} from '../survey/lowerFields.js'
import {boundaries} from '../data/fields.js'
import {horizon} from '../data/heights.js'
import {bounds} from '../data/wallingfordTerrain.js'
import {onRailway} from '../rail/line.js'
import {world} from '../survey/southRoads.js'
import {spatialIndex} from '../core/spatial.js'
import {nearestBank} from '../water/valley.js'
import {random} from './v2/random.js'
import {fieldMasks} from './v2/fieldMasks.js'
import {fieldTraces} from './v2/fieldTraces.js'
import {fieldSeed,hedgeRun,plantation,plantationLight,standards} from './v2/fieldEcology.js'

// The Vale reaches far south of the Windrush, but the two meet on the
// same rotated horizon. Wallingford has a separate DTM beyond the gap.
const [west,north,grid,nx,nz]=horizon,[left,top,step,n]=bounds
const east=west+grid*(nx-1),south=north+grid*(nz-1),size=step*(n-1)
function onLand(a,b){
  const [x,z]=world(a,b)
  return x>=west&&x<=east&&z>=north&&z<=south||
    x>=left&&x<=left+size&&z>=top&&z<=top+size
}

// Keep dates and exceptions of local 25-inch surveys. Elsewhere interpret
// the mixed NLS revisions as working land around 1910. The compiler cuts
// shared Oxford edges. Both western mosaics have an offset on each side.
export function fieldSurvey(western){
  if(western){
    // Fulbrook, 1913. Plot 90 returns square to the road. The low wall
    // by the school (POX0164831, 1906) and thorn on Fulbrook Hill
    // (POX0117523, 1886–96) suggest the contrast, not each wall's fabric.
    const walls=new Set([...fulbrookWalls,...asthallWalls]),low=new Set()
    for(const line of widfordLines)(line[1]< -5600||line[1]>=-4800?walls:low).add(line)
    return [
      {lines:[...walls],management:'wall'},
      {lines:[...low],management:'trimmed'},
      {lines:fulbrookWire,management:'fence'},
      {lines:burfordFields.filter(p=>!walls.has(p)&&!low.has(p)&&!fulbrookWire.includes(p))},
      {lines:turnpikeFields},{lines:witneyFields},
      // SP3709, 1913. Follow the step behind Clementsfield 152 to
      // the east cheek of the fold. The raster takes in the farm name.
      {lines:[[-13732,-3417,-13745,-3353,-13762,-3273,-13732,-3267,-13743,-3178]]},
      // These approaches cross the Windrush sheet. Reserve the hand
      // lines here, draw them once in the Oxford pass.
      {lines:lowerFields,reserve:true},{lines:eynshamFields,reserve:true},{lines:hanboroughFields,reserve:true},
      {lines:windrushBoundaries,auto:true,rings:true,enclose:false}
    ]
  }
  return [
    {lines:wolvercotFields,gardens:true},{lines:thruppFields},{lines:kidlingtonFields},
    {lines:hanboroughFields},{lines:yarntonFields},{lines:approachFields},
    {lines:woodstockFields},{lines:eynshamFields},{lines:northFields},{lines:westFields},
    {lines:eastFields},{lines:southFields},{lines:lowerFields},{lines:abFields},{lines:wallingfordFields},
    {lines:burfordValeFields},{lines:curbridgeValeFields},{lines:southmoorValeFields},
    // Draycott Moor, Berkshire SU3898–3998, 1907. Follow 196 round
    // the Lodge to the solid edge of the track. A cart opening at 218
    // is inferred. Keep the rounded tongue of 190 above the open 191.
    {lines:[
      [-12248,8285,-12204,8276,-12136,8273,-12082.5,8271,-12079,8444],
      [-11912,8073,-11897,8159,-11905,8168,-11981,8218,-11987,8226,-11988,8235,
        -11984,8238,-11944,8242,-11914,8238,-11879,8225,-11839,8225,-11822,8223,-11804,8225]
    ],management:'trimmed'},
    {lines:boundaries,auto:true,enclose:false},{lines:valeBoundaries,auto:true,rings:true},
    {lines:berkshireBoundaries,auto:true,rings:true}
  ]
}

// The row and belt generators retain their survey-specific stocking and
// alignment. Give each its own stream anchored at a local survey station.
// A clearance or another sheet's new orchard cannot shift these rows.
function plantations(western){
  return western?[
    [widfordTrees,-23763,-5994],[turnpikeTrees,-14084,-3451],[witneyTrees,-14910,-1664]
  ]:[
    [wolvercotTrees,-1548,-3528],[northTrees,2154,-3068],[westTrees,-2707,-980],
    [eastTrees,4244,-695],[southTrees,55,2480],[ockTrees,-2132,9737],
    [lowerTrees,-10978,-60],[wallingfordTrees,10312,16519],[approachTrees,-4559,-5869],
    [woodstockTrees,-6112,-8418],[eynshamTrees,-4518,-2801],[berkshireTrees,-7175,2010]
  ]
}

// Only the interior of a render cell owns a trunk. Its crown can
// influence competition on the other side of either edge or corner.
export function fieldBatches(){
  const groves=new Map(),hedges=new Map(),span=960
  function cell(i,j){
    const key=i+1024*j
    let result=groves.get(key)
    if(!result)groves.set(key,result={trees:[],neighbours:[]})
    return result
  }
  function tree(t){
    const {a,b}=t,x=Math.floor(a/span),z=Math.floor(b/span)
    for(let j=Math.floor((b-22)/span);j<=Math.floor((b+22)/span);j++){
      for(let i=Math.floor((a-22)/span);i<=Math.floor((a+22)/span);i++){
        const plot=cell(i,j)
        if(i===x&&j===z)plot.trees.push(t)
        else plot.neighbours.push(t)
      }
    }
  }
  function boundary(run){
    const {points}=run,[a,b]=points[0],[x,z]=points.at(-1)
    // Half-size cells for the more continuous cover along a field edge.
    const key=Math.floor((a+x)/span)+1024*Math.floor((b+z)/span)
    let runs=hedges.get(key)
    if(!runs)hedges.set(key,runs=[])
    runs.push(run)
  }
  return {tree,boundary,groves,hedges}
}

export function* planFields(western,corridors,clear,sheets,tiles,sample){
  const blocked=fieldMasks(corridors),planted=spatialIndex(24)
  function available(a,b,target,auto=false){
    if(!onLand(a,b)||inReach(a,b,1)||blocked(a,b,target,auto)||onRailway(a,b))return false
    const bank=nearestBank(a,b)
    return (!bank||bank.distance>=1)&&clear(a,b)
  }
  // Keep mapped stems ahead of inferred standards. Underwood can live
  // beneath a spreading tree. Another standard needs a patch of sky.
  function reserve(a,b,width,standard){
    const near=planted.at(a,b)
    if(near)for(const other of near){
      const r=standard?Math.min(9,(width+other.width)*.32):Math.min(2,(width+other.width)*.1)
      if((a-other.a)**2+(b-other.b)**2<r*r)return false
    }
    planted.add({a,b,width},a-9,b-9,a+9,b+9)
    return true
  }
  let work=0
  for(const [survey,u,v] of plantations(western)){
    const records=[]
    for(const tree of survey(random(fieldSeed(u,v)))){
      const [,a,b,,width]=tree
      if(available(a,b,'plantation')&&reserve(a,b,width,false))records.push(tree)
      if(++work%512===0)yield
    }
    const light=plantationLight(records)
    for(const [type,a,b,h,w] of records){
      tiles.tree(plantation(type,a,b,h,w,type==='wood'?light(a,b):1,sample))
      if(++work%512===0)yield
    }
  }
  function accept(points,sheet,line,_length,gateStart,gateEnd,margin){
    const run=hedgeRun(points,sheet.management,line,sample)
    if(gateStart)run.gateStart=true
    if(gateEnd)run.gateEnd=true
    tiles.boundary(run)
    if(!margin||sheet.gardens)return
    standards(margin,run,t=>{
      if(available(t.a,t.b,'standard',sheet.auto)&&reserve(t.a,t.b,t.width,true))tiles.tree(t)
    },sample)
  }
  yield* fieldTraces(sheets,(a,b,sheet)=>available(a,b,'boundary',sheet.auto),accept,blocked.near)
}
