import {stockLoft,stockSection} from '../geometry/stock.js'
import {material} from '../materials.js'

// Only a shaft in the same rigid frame can inherit these slopes. A
// return, dormer or rotated stack needs its own fitting plan. Ordinary
// copies of the plane (including the cut front) share the ridge levels.
const pitches=Symbol('pitches')
export function stackBearing(f,x,y,z,width,depth,fall){
  if(!(fall>.12&&fall<2))return
  const roofs=f[pitches]??=[]
  roofs.push({x,y,z,width,depth,fall})
}

// The edges of the lead lie on the two roof planes. One folded saddle
// continues over the ridge and turns up against both cheeks of the breast.
// Its skirts are wider than the chase, which is let into the masonry.
// Dimensions are inferred for the common 736 mm breast.
const saddle=stockSection('stack-saddle',[
  [-.5,-.5],[-.5,-.43],[-.375,-.23],[-.37,.037],[-.345,.077],
  [0,.5],[.345,.077],[.37,.037],[.375,-.23],[.5,-.43],[.5,-.5],[0,.15]])
const rect=(y,x,z)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]
const apron=stockLoft('stack-apron',[
  rect(-.5,.5,.5),rect(-.34,.5,.5),rect(-.29,.448,.398),rect(.5,.448,.398)])
const lead=material('lead','#706e69')
export function flashBreast(s,x,y,z,width){
  const roofs=s[pitches]
  if(!roofs)return
  let height=-Infinity,bearing
  for(const roof of roofs){
    const u=Math.abs(x-roof.x),d=Math.abs(z-roof.z)
    if(u>roof.width/2+.01||d+.5>roof.depth/2)continue
    const level=roof.y-d*roof.fall
    if(level<y-1||level>y+.87||level<=height)continue
    height=level
    bearing=roof
  }
  if(!bearing)return
  const dz=z-bearing.z
  if(Math.abs(dz)<.015){
    const h=.54*bearing.fall
    s.box(x,bearing.y-.34*h,bearing.z,width+.111,h*1.42,1.08,saddle(lead))
  }else if(Math.abs(dz)>.54){
    const angle=Math.sign(dz)*Math.atan(bearing.fall)
    s.box(x,height+.052,z,width+.249,.145,1.06/Math.cos(angle),apron(lead),0,0,angle)
  }
}

// Corbel the two oversailing courses back into the shaft. The flaunching
// falls away from the pots and keeps their original seating and outlets.
const courses=stockLoft('stack-head',[
  rect(-.5,.42,.41),rect(-.39,.465,.46),rect(-.16,.465,.46),
  rect(-.16,.443,.44),rect(.042,.443,.44),rect(.042,.5,.5),
  rect(.36,.5,.5),rect(.376,.472,.47),rect(.5,.39,.38)])
const cap=stockLoft('stone-stack-head',[
  rect(-.5,.437,.426),rect(-.24,.441,.43),rect(-.05,.491,.491),
  rect(.32,.5,.5),rect(.5,.397,.402)])
const pot=material('tile','#885640'),lip={memberBand:6,finish:material('tile','#aa7051')}
export function stackHead(s,x,y,z,n,c){
  const stone=c.role==='ashlar'||c.role==='rubble'||c.role==='weatheredAshlar'
  const height=stone?.309:.418
  const top=stone?cap(material('ashlar','#c8b594')):courses(c.role?c:material('brick',c))
  s.box(x,y+1.395-height/2,z,n*.396+.346,height,.888,top)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.386
    s.cyl(u,y+1.73,z,.109,.143,.681,pot,8)
    s.cyl(u,y+2.014,z,.134,.126,.077,lip,8)
  }
}
