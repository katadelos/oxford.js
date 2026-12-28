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
  const side=Math.sign(x-bearing.x),end=bearing.width/2-Math.abs(x-bearing.x)
  const cut=Math.max(0,width/2-end)
  // Stop lead at the verge. For a slightly displaced breast, carry
  // the saddle over the ridge and down past the lower face.
  const u=x-side*cut/2
  if(Math.abs(dz)<.54){
    const run=.54+Math.abs(dz),h=run*bearing.fall
    s.box(u,bearing.y-.34*h,bearing.z,width+.111-cut,h*1.42,2*run,saddle(lead))
  }else{
    const angle=Math.sign(dz)*Math.atan(bearing.fall)
    s.box(u,height+.052,z,width+.249-cut,.145,1.06/Math.cos(angle),apron(lead),0,0,angle)
  }
  return side*cut
}

// Victor Street POX0065580 and James Street POX0027702 (1908).
// Rise on the party line without displacing the pots. Where a gable
// steps down, work the projection back into its masonry course by
// course. The concealed offsets and brick gauge are inferred.
function corbel(courses){
  const profile=[[-.5,-.5]]
  for(let i=1;i<=courses;i++){
    const z=i/courses-.5
    profile.push([z,(i-1)/courses-.5],[z,i/courses-.5])
  }
  return stockSection('flue-corbel-'+courses,[...profile,[-.5,.5]])
}
const small=corbel(4),medium=corbel(8),large=corbel(12)
export function stackBreast(s,x,y,z,width,c){
  const offset=flashBreast(s,x,y,z,width)
  if(!offset)return s.box(x,y-.052,z,width,2.68,.736,c)
  const side=Math.sign(offset),out=Math.abs(offset)+.034
  const courses=out<.237?4:out<.492?8:12
  const draw=courses===4?small:courses===8?medium:large
  const height=courses*.083,bed=y-.31
  s.box(x,y+.489,z,width,1.598,.736,c)
  s.box(x-side*out/2,y-.851,z,width-out,1.082,.736,c)
  s.box(x+side*(width-out)/2,bed-height/2,z,.736,height,out,
    draw(c.role?c:material('brick',c)),side*Math.PI/2)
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
// Rolled collar, with a return into a recessed dark bore. The tapered
// cylinder inside the ceramic still owns the working smoke outlet.
const bore={memberBand:6,finish:'#3a302c'}
const pot=stockLoft('clay-pot',[
  [-.5,.5],[.32,.389],[.352,.455],[.467,.469],[.5,.412],[.5,.268],[.34,.268]
].map(([y,r])=>Array.from({length:8},(_,j)=>{
  const a=j*Math.PI/4
  return [r*Math.cos(a),y,r*Math.sin(a)]
})))(material('tile','#934e38'))
export function stackHead(s,x,y,z,n,c){
  const stone=c.role==='ashlar'||c.role==='rubble'||c.role==='weatheredAshlar'
  const height=stone?.309:.418
  const top=stone?cap(material('ashlar','#c8b594')):courses(c.role?c:material('brick',c))
  s.box(x,y+1.395-height/2,z,n*.396+.346,height,.888,top)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.386
    s.box(u,y+1.756,z,.286,.733,.286,pot)
    s.cyl(u,y+1.73,z,.082,.114,.681,bore,8)
  }
}
