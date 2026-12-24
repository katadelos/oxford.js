import {Color} from 'three'
import {building} from '../architecture/building.js'
import {facingDepth as skin} from '../core/facade.js'
import {material} from '../architecture/materials.js'
import {elevationGrid} from '../architecture/elevationGrid.js'
import {line,offset,intersect} from '../architecture/geometry/settingOut.js'
import {profile} from '../architecture/geometry/moulding.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {block} from '../architecture/geometry/solids.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {face,pi,sides,run} from '../architecture/range.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {parcel,path,lawn,surround} from '../landscape/cover.js'

// OS 25-inch, Kitchen Quad and the Warden's Garden. ASC, The Hall,
// https://www.asc.ox.ac.uk/about/buildings/hall. Earth roof plan at
// 696,169 and view from the east at 709,161. Keep the mapped service
// yards open between the rear of the Hall and the garden wall.
export const gardenBoundary={from:[721.8,205.69],to:[713.59,163.11],depth:6.59}
const wall=material('weatheredAshlar','#baaa8f'),slate=material('slate','#5b5955')
const sill=profile(-.016).projection(.126).fillet(.086).weather(.136,.052).points
const trim='#d3c1a2',dress=new Color(trim)
function service(name,from,to,depth,eaves,rise,count,{door,flues=[],storeys=2,stone=false,blind=false,
    abut=0,kitchen=false,joined,frame}={}){
  const s=frame??run(...from,...to),width=s.w
  const record={id:'all-souls/'+name,period:1901,width,depth,eaves,wall,base:-1.32,
    roof:{kind:'hipped',rise,cover:slate},
    source:'OS 25-inch. ASC The Hall, Kitchen Quad. Earth 696,169 and 709,161.',
    inferred:'Service range heights, opening schedules, stack locations and garden planting.'}
  const model=building(s,record),y=eaves
  s.block(0,-depth/2,width,depth)
  if(joined)joined.cores.add(name,s,block(joined.side*skin/2,-depth/2,width-skin,depth-2*skin,record.base,y),wall)
  else s.box(0,(record.base+y)/2,-depth/2,width-2*skin,y-record.base,depth-2*skin,wall)
  const front=model.elevation('front',s,{skin:true})
  const rear=model.elevation('rear',face(s,0,-depth,pi),{skin:true})
  const openings=flues.map(t=>{
    const x=t*width,z=-depth/2,top=y+rise+1.48
    return roofStack(s,{x,z,base:y+rise-.88,shoulder:y+rise-.12,sill:y+rise+.48,
      top,width:1.24,depth:.69,colour:dress,flues:2})
  })
  if(!joined){
    const plan=roofFootprint({z:-depth/2,width:width+.27,depth:depth+.29})
    const end={pitch:rise/Math.min(depth*.39,width*.24)}
    roofOnPlan(s,{plan,y,pitch:rise/(depth/2+.145),edges:[{},end,{},end],
      colour:slate.tint,wall,thickness:.129,openings,clearance:.12})
  }
  const sidesOfHouse=sides.map(k=>model.elevation(k<0?'left':'right',
    face(s,k*width/2,-depth/2,k*pi/2),{width:depth,skin:k!==joined?.side}))
  const head=(f,{id,x,row})=>{
    const upper=row==='upper',h=eaves/storeys
    f.opening({id,x,y:h*(upper?1.5:.55),width:Math.min(1.56,.48*width/count),
      height:Math.min(upper?1.75:2.04,h*.56),kind:stone?'square':'sash',
      lights:2,bars:stone&&!upper?1:0,rows:upper?4:5})
  }
  const rows=storeys===1?{lower:head}:{lower:head,upper:head}
  const overrides=door?{['lower-'+door]:(f,{id,x})=>f.door({id,x,sill:.095,
    width:1.27,height:2.45,kind:'boarded',trim,paint:'#45332b'})}:{}
  for(let i=1;i<=abut;i++)for(const row in rows)overrides[row+'-'+i]=null
  elevationGrid(front,{count,rows,overrides})
  if(!blind)elevationGrid(rear,{count,rows})
  if(kitchen){
    // The short south end faces the Warden's garden. The long return
    // faces Kitchen Quad only as far as the back of the Hall.
    const south=sidesOfHouse[0]
    for(const [i,x] of [-2.76,0,2.76].entries()){
      south.opening({id:'store-'+i,x,y:2.01,width:1.24,height:1.6,kind:'square',lights:2,bars:0})
      south.opening({id:'loft-'+i,x,y:5.76,width:1.59,height:2.6,kind:'segmental',
        rise:.36,lights:2,bars:1,rows:6})
    }
    rear.door({id:'yard-door',x:width/2-2.01,sill:.08,width:1.73,
      height:2.68,kind:'boarded',paired:true,trim})
    rear.opening({id:'yard-loft',x:width/2-2.01,y:5.71,width:1.67,height:2.36,
      kind:'square',lights:2,bars:1})
  }
  const [left,right]=sidesOfHouse
  if(!joined)belts([front,right,rear,left],eaves)
  return {s,width,openings,front,right,rear,left}
}

function belts(faces,eaves){
  const belt=perimeter(faces)
  for(const y of [.48,eaves-.51])belt.moulding({y,profile:sill,colour:trim})
}

// One stepped wall head rather than two hips crossing at the junction.
// Both ranges share the south datum. The return rises .17 m higher and
// has a shorter ridge. The re-entrant corner generates the lead valley.
function gardenRoof(corner,joint,end){
  const s=run(...corner,...joint),cores=masonryAssembly(s)
  const south=service('garden-south',corner,joint,7.56,6.94,2.19,3,
    {door:1,flues:[.2],joined:{cores,side:1},frame:s})
  const {width,openings}=south
  const a=width/2,b=Math.hypot(end[0]-joint[0],end[1]-joint[1])
  const frame=face(s,a+b/2,0)
  frame.w=b
  const wing=service('garden-return',joint,end,12.87,7.11,1.94,2,{door:1,blind:true,joined:{cores,side:-1},frame})
  cores.finish()
  belts([south.front,wing.front,wing.right,wing.rear,wing.left,south.rear,south.left],6.94)
  const x=a+b+.135,left=-a-.135,step=a-.135,back=-12.87-.145,short=-7.56-.145
  const plan=[[left,.145],[x,.145],[x,back],[step,back],[step,short],[left,short]]
  const turn={eaves:7.11,pitch:1.94/(b/2+.135)},front={eaves:7.11,pitch:2.02/3.925}
  roofOnPlan(s,{plan,y:6.94,edges:[front,turn,front,turn,{pitch:2.19/3.925},{pitch:.759}],
    colour:slate.tint,wall,thickness:.129,openings})
}

export function allSoulsEast(){
  // Set the garden return perpendicular to the neighbouring range.
  // Meet its rear wall with the short end, keeping the roofs apart.
  const {from,to,depth}=gardenBoundary
  const boundary=offset(line(from,to),-depth)
  const corner=[695.8,184.26],end=intersect(line(corner,offset(corner,boundary.normal)),boundary)
  const joint=offset(end,boundary.normal,-4.36)
  service('hall-return',[680.52,178.595],[683.91,177.593],10.36,11.98,1.39,1,
    {stone:true,blind:true})
  service('kitchen',[695.8,184.26],[692.07,169.8],9.14,8.56,3.23,3,
    {stone:true,kitchen:true,door:3,abut:2,flues:[-.24,.24],blind:true})
  gardenRoof(corner,joint,end)
  service('garden-north',[693.19,166.24],[699.19,165.33],5.37,4.63,1.49,2,
    {storeys:1,door:2})
  service('garden-east',[700.57,149.47],[704.14,165.93],3.47,7.79,2.49,4,
    {door:2,flues:[-.19]})
  service('garden-lodge',[690.16,159.28],[688.11,150.15],7.11,5.79,1.24,3,
    {door:3,storeys:1,blind:true})
  // The detached service buildings across the dividing wall belong to
  // the neighbouring plots. Only the strip west of the wall is lawn.
  parcel([[682.73,149.45],[701.09,148.65],[703.49,115.01],[672.06,107.21]],lawn)
  parcel([[671.2,183.14],[686.56,178.99],[694.69,214.1],[681.35,216.16]],surround)
  parcel([[694.02,185.06],[714.13,180.63],[719.55,205.32],[698.32,210.1]],lawn)
  path([[692.27,212.74],[689.72,200.14],[684.12,180.46]],2.11)
}
