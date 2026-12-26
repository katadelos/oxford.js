// Keep cut lines in survey metres all the way to a footstep. The habitat
// grid describes the soil either side. A spade cut or wheel rut can pass
// through a cell without changing the underlying soil.
import {spatialIndex} from '../../core/spatial.js'
import * as garden from '../../survey/botanicLandscape.js'
import * as farm from '../../survey/crawleyLandscape.js'
import {current} from './season.js'
import {division} from './parcelsPlan.js'

const contacts=spatialIndex(8),shapes=[]
function shape({points,width=0},kind,pad=0){
  const x=points.map(p=>p[0]),z=points.map(p=>p[1]),r=pad+width/2
  const west=Math.min(...x)-r,east=Math.max(...x)+r,north=Math.min(...z)-r,south=Math.max(...z)+r
  shapes.push({points,width,kind,west,north,east,south})
}
function stroke(line,kind){
  shape(line,kind,2.2)
  const {points,width}=line
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i],x=u-a,z=v-b,r=width/2+2.1
    contacts.add({a,b,x,z,k:1/(x*x+z*z),r:width/2,kind},
      Math.min(a,u)-r,Math.min(b,v)-r,Math.max(a,u)+r,Math.max(b,v)+r)
  }
}
for(const p of garden.parcels){
  if(p.use==='garden'||p.use==='lawn')shape(p,'lawn')
  if(p.use!=='bed')continue
  const [[a,b],[x,z]]=p.points,c=(x-a)/p.w,s=(z-b)/p.w
  const u=p.points.map(p=>p[0]),v=p.points.map(p=>p[1])
  contacts.add({a,b,c,s,w:p.w,d:p.d,kind:'bed'},Math.min(...u)-2,Math.min(...v)-2,Math.max(...u)+2,Math.max(...v)+2)
}
for(const p of farm.parcels)if(p.use==='orchard')shape(p,'orchard')
for(const run of division(farm.parcels,farm.boundaries).runs){
  if(run.kind==='hedge')stroke({...run,width:1.2},'bottom')
}
for(const p of farm.paths)stroke(p,p.width>2.7?'cart':'track')
for(const p of garden.paths)stroke(p,'gravel')

// Negative in bare earth. Keep whole tufts inside the grass. Cart tracks
// leave a narrow green centre strip between the wheel marks.
function edge(line,a,b){
  const u=a-line.a,v=b-line.b
  if(line.kind==='bed'){
    const x=u*line.c+v*line.s,z=v*line.c-u*line.s
    return Math.max(-x,x-line.w,-z,z-line.d)
  }
  const {x,z,k,r,kind}=line,t=Math.max(0,Math.min(1,(x*u+z*v)*k))
  const d=Math.hypot(u-x*t,v-z*t)
  return kind==='cart'?Math.abs(d-r*.52)-r*.25:d-r
}
export function clearance(a,b){
  const nearby=contacts.at(a,b)
  if(!nearby)return Infinity
  let distance=Infinity
  for(const line of nearby)distance=Math.min(distance,edge(line,a,b))
  return distance
}
export function cutHeight(a,b){
  const nearby=contacts.at(a,b)
  if(!nearby)return
  let height
  for(const line of nearby){
    const d=edge(line,a,b)
    if(d<=0)return 0
    if(d<1.2&&line.kind!=='bed')height=Math.min(height??1,line.kind==='bottom'?.28:line.kind==='gravel'?.045:.084)
  }
  return height
}

// R gravel coverage, G clipped turf value, B country soil, A ownership.
// Paint all shoulders before the metalling so no joint crosses a junction.
// Each level has a four-pixel gutter. Empty tiles never need a canvas.
let ctx
export function surfacePage(i,j,span,side){
  const scale=(side-8)/span,left=span*i,top=span*j,pad=4/scale
  const local=shapes.filter(p=>p.east>left-pad&&p.west<left+span+pad&&p.south>top-pad&&p.north<top+span+pad)
  if(!local.length)return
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
    }else if(kind!=='gravel'){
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
  return shapes.some(p=>a>=p.west-reach&&a<p.east+reach&&b>=p.north-reach&&b<p.south+reach)
}
