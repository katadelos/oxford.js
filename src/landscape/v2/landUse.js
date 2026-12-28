// Keep cut lines in survey metres all the way to a footstep. The habitat
// grid describes the soil either side. A spade cut or wheel rut can pass
// through a cell without changing the underlying soil.
import {spatialIndex} from '../../core/spatial.js'
import * as garden from '../../survey/botanicLandscape.js'
import * as farm from '../../survey/crawleyLandscape.js'
import {hillGreens} from '../../survey/burford.js'
import {bankWalk,bankWalkWidth} from '../../survey/southRoads.js'
import {current} from './season.js'
import {woodlandSoil} from './woodlandLight.js'
import {division,boundaryRun} from './parcelsPlan.js'
import {recordMargins,surveyWalk,marginsAt,nearbyLines,nearRegion,nearbyTrees} from './groundRegion.js'

const beds=spatialIndex(8),lawns=spatialIndex(8),shapes=[]
function shape({points,width=0},kind,pad=0){
  const x=points.map(p=>p[0]),z=points.map(p=>p[1]),r=pad+width/2
  const west=Math.min(...x)-r,east=Math.max(...x)+r,north=Math.min(...z)-r,south=Math.max(...z)+r
  shapes.push({points,width,kind,west,north,east,south})
  if(kind==='lawn')lawns.add(points,west,north,east,south)
}
for(const green of hillGreens())shape(green,'lawn')
for(const p of garden.parcels){
  if(p.use==='garden'||p.use==='lawn')shape(p,'lawn')
  if(p.use!=='bed')continue
  const [[a,b],[x,z]]=p.points,c=(x-a)/p.w,s=(z-b)/p.w
  const u=p.points.map(p=>p[0]),v=p.points.map(p=>p[1])
  beds.add({a,b,c,s,w:p.w,d:p.d,kind:'bed'},Math.min(...u)-2,Math.min(...v)-2,Math.max(...u)+2,Math.max(...v)+2)
}
for(const p of farm.parcels)if(p.use==='orchard')shape(p,'orchard')
const {runs}=division(farm.parcels,farm.boundaries)
recordMargins(runs.map(boundaryRun),true)
for(const p of farm.paths)surveyWalk(p.points,p.width,p.width>2.7?'cart':'track')
surveyWalk(bankWalk,bankWalkWidth,'walk')
for(const p of garden.paths){
  shape(p,'gravel',2.2)
  surveyWalk(p.points,p.width,'walk')
}

function bedEdge(bed,a,b){
  const u=a-bed.a,v=b-bed.b
  const x=u*bed.c+v*bed.s,z=v*bed.c-u*bed.s
  const dx=Math.max(-x,x-bed.w),dz=Math.max(-z,z-bed.d)
  return dx>0&&dz>0?Math.sqrt(dx*dx+dz*dz):Math.max(dx,dz)
}
// A short cut in a grazed copse can match a town green. Use the surveyed
// perimeter for the latter even where the trees meet over the turf.
function onLawn(a,b){
  const plots=lawns.at(a,b)
  if(!plots)return false
  for(const points of plots){
    let [x,z]=points.at(-1),inside=false
    for(const [u,v] of points){
      if((v>b)!==(z>b)&&a<x+(u-x)*(b-z)/(v-z))inside=!inside
      x=u;z=v
    }
    if(inside)return true
  }
  return false
}
const hedge=kind=>kind==='laid'||kind==='trimmed'||kind==='overgrown'
const walk=kind=>kind==='walk'||kind==='track'||kind==='gate'||kind==='cart'

// Keep the axial turf between the two ruts. A gate is an open rectangle
// between its posts. A round cap at either end would mow through the bank.
function edge(line,a,b){
  const u=a-line.a,v=b-line.b,l=u*line.c+v*line.s
  const beyond=Math.max(0,-l,l-line.length),cross=Math.abs(v*line.c-u*line.s)
  if(line.kind==='gate')return Math.max(-l,l-line.length,cross-line.r)
  const d=beyond?Math.sqrt(beyond*beyond+cross*cross):cross
  return line.kind==='cart'?Math.abs(d-line.r*.52)-line.r*.25:d-line.r
}
export function clearance(a,b){
  let distance=Infinity
  const plots=beds.at(a,b),lines=marginsAt(a,b)
  if(plots)for(const bed of plots)distance=Math.min(distance,bedEdge(bed,a,b))
  if(lines)for(const line of lines)distance=Math.min(distance,edge(line,a,b))
  return distance
}
export function cutHeight(a,b){
  const plots=beds.at(a,b),lines=marginsAt(a,b)
  if(plots)for(const bed of plots)if(bedEdge(bed,a,b)<=0)return 0
  if(!lines)return
  let height
  for(const line of lines){
    const d=edge(line,a,b)
    if(d<=0)return 0
    if(d>=1.2)continue
    const kind=line.kind
    if(walk(kind))height=Math.min(height??1,kind==='walk'?.045:.084)
    else if(hedge(kind))height=Math.min(height??1,.28)
  }
  return height
}

// Strip 119 on SP3311: the drain and bridle road part company and meet
// again. Use each actual cut, including the causeways, on either side of
// the coarse habitat cells. Keep woody recruits back from cut hedge ends.
export function vergeAt(a,b){
  const lines=marginsAt(a,b)
  let path=Infinity,ditch=Infinity,bottom=Infinity,wall=Infinity,brush=false,managed=false,raised=false
  if(lines)for(const line of lines){
    const {kind,r,c,s,length}=line,u=a-line.a,v=b-line.b
    const l=u*c+v*s,side=v*c-u*s,beyond=Math.max(0,-l,l-length)
    const d=(beyond?Math.sqrt(beyond*beyond+side*side):Math.abs(side))-r
    if(walk(kind))path=Math.min(path,kind==='gate'?edge(line,a,b):d)
    else if(kind==='ditch')ditch=Math.min(ditch,d)
    else if(kind==='wall'||kind==='mortared')wall=Math.min(wall,d)
    else if(hedge(kind)&&d<bottom){
      bottom=d
      managed=kind!=='overgrown'
      raised=line.raised
      brush=side*line.brush>0&&d>0&&d<(managed?1.28:2.1)&&
        (!line.start||l>.85)&&(!line.end||l<length-.85)
    }
  }
  const plots=beds.at(a,b),bed=plots?.some(p=>bedEdge(p,a,b)<=0)
  return {walk:path,ditch,bottom,wall,managed,raised,bed,lawn:onLawn(a,b),brush:brush&&path>.75,hedge:bottom<2.1}
}

// R gravel coverage, G clipped turf value, B country soil, A ownership.
// Paint all shoulders before the metalling so no joint crosses a junction.
// Each level has a four-pixel gutter. Empty tiles never need a canvas.
let ctx
export function surfacePage(i,j,span,side){
  const scale=(side-8)/span,left=span*i,top=span*j,pad=4/scale
  const local=shapes.filter(p=>p.east>left-pad&&p.west<left+span+pad&&p.south>top-pad&&p.north<top+span+pad)
  const a0=left+span/2,b0=top+span/2,extent=span/2+pad
  const trees=nearbyTrees(a0,b0,span/2+Math.max(pad,1.5),true)
  for(const line of nearbyLines(a0,b0,extent)){
    const {a,b,x,z,r,kind}=line
    if(!walk(kind)&&!hedge(kind)||kind==='walk'&&!trees.length)continue
    const d=r+2.2+pad
    if(Math.max(a,a+x)<left-d||Math.min(a,a+x)>left+span+d||
      Math.max(b,b+z)<top-d||Math.min(b,b+z)>top+span+d)continue
    local.push({points:[[a,b],[a+x,b+z]],width:2*r,kind:hedge(kind)?'bottom':kind})
  }
  if(!local.length&&!trees.length)return
  if(ctx?.canvas.width!==side){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=side
    ctx=canvas.getContext('2d',{willReadFrequently:true})
  }
  const g=ctx
  g.resetTransform()
  g.clearRect(0,0,side,side)
  g.setTransform(scale,0,0,scale,4-left*scale,4-top*scale)
  g.lineJoin='round'
  g.lineCap='round'
  function trace(points){
    g.beginPath()
    for(const [a,b] of points)g.lineTo(a,b)
  }
  function line(width,colour){
    g.lineWidth=width
    g.strokeStyle=colour
    g.stroke()
  }
  if(trees.length){
    woodlandSoil(g,trees,left,top,span)
    // Leave non-farm walks to their own paving, including estate gravel.
    g.globalCompositeOperation='destination-out'
    for(const {kind,points,width} of local)if(kind==='walk'){
      trace(points)
      line(width,'#000')
    }
    g.globalCompositeOperation='source-over'
  }
  // Keep green winter turf, with a brighter cut through the growing season.
  const lawn='rgb(0,'+Math.round(110+23*current.growth)+',0)'
  const orchard='rgb(0,'+Math.round(90+18*current.growth)+',206)'
  for(const {points,kind,width} of local){
    trace(points)
    if(!width){
      g.fillStyle=kind==='lawn'?lawn:orchard
      g.fill()
    }else if(kind==='bottom'){
      line(width+1.34,'#0065e49e')
      line(width+.36,'#0049d0')
      line(width,'#7629fc')
    }else if(kind==='cart'||kind==='track'){
      line(width+2.52,'#0086e656')
      line(width+1.53,'#0081e698')
      line(width+.77,'#007ae6ec')
    }
  }
  for(const {points,kind,width} of local){
    if(!width||kind==='bottom')continue
    trace(points)
    if(kind==='gravel'){
      line(width+.16,'#005800')
      line(width+.068,'#002b00')
    }else if(kind==='track')line(width+.22,'#305bd8')
  }
  for(const {points,kind,width} of local){
    if(!width||kind==='bottom')continue
    trace(points)
    if(kind==='gravel')line(width,'#ff8400')
    if(kind==='gate'){
      g.lineCap='butt'
      line(width,'#c364ebcf')
      g.lineCap='round'
    }
    if(kind==='track'){
      line(width,'#d17fff')
      line(width*.62,'#ff87ff')
    }
    if(kind==='cart'){
      line(width*.77,'#ff73ff')
      line(width*.27,'#0077e0')
    }
  }
  return g.getImageData(0,0,side,side).data
}

export function nearPlan(a,b,reach){
  return nearRegion(a,b,reach)||shapes.some(p=>a>=p.west-reach&&a<p.east+reach&&b>=p.north-reach&&b<p.south+reach)
}
