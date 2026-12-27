import {margin} from './cherwellMeadows.js'
import {kidlingtonChannels} from '../../survey/kidlingtonRiver.js'
import {spatialIndex} from '../../core/spatial.js'
import {oval,parcel,path} from '../../landscape/cover.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {churchRoads} from '../../survey/kidlingtonChurch.js'
import {greenRoads} from '../../survey/kidlingtonGreen.js'
import {highRoads} from '../../survey/kidlingtonHigh.js'
import {kidlingtonRoads} from '../../survey/kidlington.js'
import {churchLand,greenLand,millLand,moorsLand,quarryWays,stationLand,stationPlots} from '../../survey/kidlingtonMargins.js'

// Keep the narrow village boundaries and the school gate clearance.
// Trim the backs of gardens annually, lay the stock side of the larger
// closes and allow a little hazel on the wet side of the mill.
export function hedge(g,points,height=1.22,management='trimmed',brush=1){
  const species=management==='trimmed'?{hawthorn:9,blackthorn:1}:
    management==='laid'?{hawthorn:6,blackthorn:2,hazel:1}:{hawthorn:3,blackthorn:2,hazel:3}
  laidHedge(g,points,height,{width:.79,management,brush,species})
}

// The orchard symbols continue over the F.P.s on the village sheet.
// Leave both shoulders and a trunk clear of the two diagonals behind
// Mill Street and the cut between the church and the mill.
const paths=spatialIndex(32)
for(const [line,width,,sections] of [...churchRoads,...highRoads,...greenRoads,...kidlingtonRoads]){
  const half=j=>sections?sections[j].width/2+Math.max(sections[j].left,sections[j].right):width/2
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],dx=u-x,dz=v-z
    const r=Math.max(half(i-1),half(i))+1.25
    paths.add({x,z,dx,dz,r},Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r)
  }
}
function onWay(a,b){
  return paths.at(a,b)?.some(({x,z,dx,dz,r})=>{
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz||1)))
    return (a-x-t*dx)**2+(b-z-t*dz)**2<r*r
  })
}
export function fruitTrees(g,trees){
  const cells=new Map()
  for(const [a,b,height] of trees){
    if(onWay(a,b))continue
    const d=height*.06
    g.block(a,b,d,d,false)
    const i=Math.floor(a/400)+64*Math.floor(b/400)
    if(!cells.has(i))cells.set(i,[])
    cells.get(i).push({species:'orchard',a,b,height,width:height*1.08,seed:fieldSeed(a,b,1910)})
  }
  for(const cell of cells.values())fieldTrees(g,cell,[],{worldSpace:false})
}

function group(g,trees){
  plantStand(g,trees.map(([species,a,b,height])=>({species,a,b,height,seed:fieldSeed(a,b,148)})))
}

const [[canal],[river],[mill]]=kidlingtonChannels
function margins(beds){
  for(const bed of beds)margin(bed,kidlingtonChannels)
}

// The allotments show up from the railway bridge. A grass balk each
// side of the access on 73. Bed spacing, winter tilth and sowing dates
// are inferred. Keep the cutting, timber yard and western towpath clear.
export function stationMargins(g){
  farmlandV2(g,stationLand)
  const [west,east,lower,pits]=stationPlots
  for(const [i,points] of stationPlots.entries()){
    workedField({points,use:i===3?'plough':'arable',angle:[.14,-.1,.54,-.27,.21][i],priority:3})
  }
  const walk=[[-2738,-8653],[-2748,-8619],[-2748,-8582],[-2754,-8529]]
  path(walk,3.8,{colour:'#858946',height:.082,priority:6})
  path(walk,1.23,{colour:'#a39572',height:0,priority:7})
  path([[-2840,-8319],[-2768,-8319],[-2767,-8351]],1.4)
  hedge(g,[west[0],west[1]],.96)
  hedge(g,[east[0],east[1]],.81)
  hedge(g,[lower[1],lower[2],lower[3]],1.04,'laid',-1)
  hedge(g,[pits[0],pits[1]],.94)
  // Soft ground at the bottom of 64, well below the sidings.
  parcel([[-2907,-8196],[-2897,-8219],[-2901,-8147],[-2893,-8088],[-2882,-8067],
    [-2892,-8043],[-2896,-7998],[-2913,-8073],[-2914,-8139]],{colour:'#72824b',height:.34,priority:3})
  margins([[canal,-2903,-8281,-1,.21,.53],[canal,-2922,-8140,-1,.08,.41],
    [canal,-2922,-8070,-1,.75,.9],[canal,-2878,-7923,-1,.06,.3]])
  group(g,[['willow',-2905,-8121,10.8],['alder',-2908,-8115,7.3],['alder',-2900,-8116,8.3],
    ['pollard',-2893,-7991,5.6],['ash',-2761,-8429,9],['elm',-2746,-8427,13]])
}

export function kidlingtonMargins(g){
  for(const land of [moorsLand,churchLand,millLand,greenLand])farmlandV2(g,land)
  // 230, a single pond with a narrow neck. Like the yard ponds on
  // Mill Street this has no independent depth or water level.
  oval(-1593,-7474,15.2,8.3,1.21,{colour:'#6c8145',height:.49,priority:3})
  oval(-1593,-7474,11.7,5.9,1.21,{colour:'#687754',height:0,priority:22})
  oval(-1596,-7484,4.1,1.19,1.45,{colour:'#687754',height:0,priority:22})
  // The paired dots meet below the old quarry. Dotted way across
  // 95 to the church yard, distinct from the metalled lane.
  const track={colour:'#8a9051',height:.048,priority:9}
  for(const {points,width} of quarryWays)path(points,width,track)
  // Plot 94, OS tree symbols on the turn immediately below the
  // raised footway. Concentrate wet wood around that return. Keep
  // both F.B.s and the long view back to the spire open.
  group(g,[['ash',-1228,-8384,11],['pollard',-1208,-8521,6.8],['willow',-1224,-8540,11],
    ['alder',-1231,-8537,7.2],['alder',-1232,-8543,8.4],['hazel',-1227,-8537,3.1],
    ['pollard',-1250,-8554,7],['ash',-1278,-8563,10],['alder',-1296,-8569,9],
    ['willow',-1331,-8490,10],['pollard',-961,-8475,6.4],['willow',-959,-8456,9]])
  // Mill head 188, 189 and 191. The hachures and trees lie on
  // the inside of the turn, opposite the open head meadow.
  group(g,[['willow',-817,-7624,10],['ash',-810,-7651,16],['alder',-805,-7647,13],
    ['alder',-805,-7656,9],['pollard',-755,-7695,6.8],['willow',-698,-7711,10.5],
    ['alder',-844,-7671,15],['ash',-874,-7689,14],['pollard',-854,-7573,8.6]])
  margins([[river,-1061,-8633,1,.32,.8],[river,-958,-8496,1,.11,.52],
    [river,-408,-8156,1,.21,.59],[river,-366,-7905,1,.13,.34],
    [mill,-550,-7761,-1,.25,.81],[mill,-711,-7725,-1,.16,.5],
    [mill,-790,-7695,-1,.16,.86],[mill,-816,-7676,-1,.07,.43],
    [mill,-806,-7470,1,.23,.54]])
}
