import {wykeham as at} from '../survey/eastSurvey.js'
import {range} from './collegeGothic.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {material} from '../architecture/materials.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {profile,runMoulding} from '../architecture/geometry/moulding.js'
import {carving} from '../architecture/ornament/relief.js'
import {cartouche} from '../architecture/ornament/heraldry.js'
import {ash,trim,lead,pi,sides,stack,run,slate,wall} from '../architecture/range.js'

const stone=material('weatheredAshlar','#bdab8e')
const source='OS 25-inch east inset. Photochrom 10,095 P.Z., LCCN 2002708032. Cole, William Byrd, Oxoniensia XIV, pl IX (later design).'
const inferred='Bay stations fitted to OS. Rear joinery, flues, heraldic relief and colours inferred.'
const cornice=profile(-.018,-.24).projection(.14).ovolo(.064,.078).fillet(.035)
  .projection(.091).drip(.046,.022).fillet(.071).weather(.205,.056).points

// P.Z. 10,095, north wing. One bed mould, two rakes. The middle of
// the three windows on the short east return has a segmental hood.
function hood(f,x,width,curved){
  const half=width/2+.22,y=6.94,rise=.52
  const arc=[]
  if(curved){
    const r=(half*half+rise*rise)/(2*rise)
    for(let i=-6;i<=6;i++){
      const u=i*half/6
      arc.push([u,rise-r+Math.sqrt(r*r-u*u)])
    }
  }else arc.push([-half,0],[0,rise],[half,0])
  carving(f,{x,y,z:0,colour:ash,range:300}).slab(arc,-.015,.125)
  f.box(x,y-.085,.119,2*half+.12,.17,.263,trim)
  runMoulding(f,{plane:'elevation',colour:trim,path:arc.map(([u,h])=>[x+u,y+h,0]),
    section:[[-.08,-.01],[-.08,.16],[-.035,.197],[-.035,.27],[.042,.27],[.079,.054],[.079,-.01]]})
}

function lights(f,stations,door=-1,formal=true){
  stations.forEach((x,i)=>{
    for(const [level,y,height] of [[0,2.01,2.16],[1,5.44,2.43],[2,9.13,2.03]]){
      if(level===0&&i===door){
        f.door({id:'stair',x,width:1.43,height:2.49,paired:true})
        f.box(x,3.1,.07,1.62,.88,.17,ash)
        cartouche(f,{x,y:3.13,z:.18,size:.59})
        continue
      }
      const width=Math.min(formal?1.19:1.1,f.w/stations.length-.86)
      f.opening({id:'sash-'+level+'-'+i,kind:'sash',x,y,width,height,lights:3,rows:level===1?6:4})
      if(!formal)continue
      for(const k of sides)f.box(x+k*(width/2+.073),y,.045,.146,height+.12,.12,ash)
      f.box(x,y+height/2+.08,.045,width+.292,.16,.12,ash)
      f.box(x,y-height/2-.08,.081,width+.36,.136,.198,trim)
      if(level===1)hood(f,x,width,i%2===1)
    }
  })
}

// Projected version in Cole pl IX shows six court stations up to the
// change of width and three beyond, one stair at each stage. The photo
// resolves the second door beneath the middle hood and three lights
// across the return. The proposed straight outer walls were not built.
function wing(north,outer){
  const hand=north?1:-1,name=north?'north':'south'
  const a=outer?109.2:82.48,b=outer?123.65:109.2
  const z=north?(outer?-40.05:-33):(outer?-6.49:-14.4)
  const d=outer?8.73:north?7.05:7.91,h=10.99
  const frame=range(at,(a+b)/2,z,b-a,north?0:pi)
  const id='new-college/garden-'+name
  const {front,rear,ends}=streetRange({id:id+(outer?'-outer':''),depth:d,eaves:h,
    period:1914,wall:stone,roof:{rise:.66,cover:lead},source,inferred,gableEnds:sides,
    joins:outer&&north?[]:[{to:north?id+'-outer':outer?id:'new-college/common-south',
      straight:true,step:north?-d:outer?7.91:5.46}]},frame)
  const east=ends[hand],west=ends[-hand]
  const stations=outer?[-4.56,0,4.56]:[-11.15,-6.93,-2.82,1.04,5.98,10.83]
  lights(front,stations.map(x=>hand*x),outer?1:0)
  lights(rear,(outer?[-5.66,-2.86,0,2.86,5.66]:[-11.42,-7.8,-4.12,-.62,2.92,6.61,10.89]),-1,false)
  lights(east,[-d*.307,0,d*.307])
  if(outer)lights(west,[-2.71,0,2.71],-1,false)
  const belt=perimeter([front,ends[1],rear,ends[-1]])
  for(const y of [3.81,h])belt.moulding({y,colour:trim,profile:cornice})
  for(const f of [front,east,rear,west]){
    f.box(0,h+.39,-.135,f.w,.8,.31,ash)
    const n=Math.round(f.w/1.34)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      f.box(x,h+1.01,-.135,.68,.51,.31,ash)
      f.box(x,h+1.28,-.135,.77,.104,.419,trim)
    }
    f.box(0,h+.78,-.135,f.w,.094,.414,trim)
  }
  for(const x of outer?[4.3]:[-4.91,7.92])stack(frame,hand*x,h+.65,-d/2,3,ash)
}
// In the print a broad window stands alone on each east gable beneath
// the nine high windows of Great Quad. The west end is against that wall.
// The first floor string continues under the window and round both corners.
function commonRoom(north){
  const k=north?1:-1,z=north?-27.54:-19.86,depth=north?12.51:11.81
  const f=range(at,76.035,z,12.89,north?0:pi)
  const {front,rear,ends}=streetRange({
    id:'new-college/common-'+(north?'north':'south'),depth,eaves:7.36,
    roof:{rise:1.03,cover:lead},wall:stone,period:1914,source,
    inferred:'Depth and roof pitch. Upper sash divisions and internal court doors.',
    gableEnds:[k],joins:north?[{to:'new-college/garden-north',step:-5.46,straight:true}]:[]
  },f)
  const end=ends[k],offset=-k*(depth-5.46)/2
  for(const y of [2.05,5.43]){
    end.opening({id:y<3?'lower':'upper',x:offset,y,width:1.98,height:2.46,kind:'sash',lights:5,rows:6})
    for(const side of sides)end.box(offset+side*1.08,y,.041,.18,2.68,.15,ash)
    end.box(offset,y+1.32,.069,2.39,.18,.21,trim)
    for(const x of [-4.42,-1.5,1.46,4.42]){
      if(y<3&&x===-4.42)front.door({id:'court-door',x,width:1.34,height:2.54})
      else front.opening({id:'court-'+x+'-'+y,x,y,width:1.35,height:2.1,kind:'sash'})
      if(!north||x<2)stoneLight(rear,'yard-'+x+'-'+y,x,y,1.21,1.86,2)
    }
  }
  for(const side of sides)end.beam(0,8.42,.044,side*depth/2,7.39,.044,.17,trim)
  const belt=perimeter(north?[front,end,rear]:[rear,end,front],{closed:false})
  belt.moulding({y:3.81,colour:trim,profile:cornice})
  for(const plane of [front,rear]){
    plane.box(0,7.57,-.16,plane.w,.59,.36,ash)
    for(let j=-4;j<=4;j++){
      plane.box(j*1.43,8.04,-.16,.71,.47,.36,ash)
      plane.box(j*1.43,8.29,-.16,.78,.107,.45,trim)
    }
  }
}

// East sheet, SP 518 064. The service yard turns twice between the
// postern and garden. A low north range returns on the west of the yard.
// Openings and roof construction here are inferred from use and scale.
function offices(){
  function block(id,f,d,h,r,stations,levels,door,ends=sides){
    const {front,rear,ends:returns}=streetRange({id:'new-college/'+id,period:1914,
      wall:material('rubble','#b5a282'),depth:d,eaves:h,roof:{rise:r,cover:slate},gableEnds:ends,
      source:'OS 25-inch east inset, Slype and Queen’s Lane',inferred:'Use, storey breaks, roof, doors and service lights'},f)
    for(const [j,y] of levels.entries()){
      for(const [i,x] of stations.entries()){
        if(j===0&&i===door)front.door({id:'yard',x,width:1.44,height:2.52,kind:'boarded'})
        else stoneLight(front,'room-'+j+'-'+i,x,y,1.44,j?1.91:1.66,2)
        if(id!=='stores'&&!(id==='kitchen'&&x<0))
          stoneLight(rear,'back-'+j+'-'+i,-x,y+.18,1.18,1.42,2,0)
      }
      for(const k of ends)if(d>4)
        stoneLight(returns[k],'end-'+j,0,y,1.36,1.84,2)
    }
    if(h>5)for(const k of sides)stack(f,k*f.w*.31,h+r-.1,-d/2,id==='kitchen'?5:3,ash)
  }
  block('kitchen',range(at,86.735,-44.72,26.21),10.38,9.55,3.15,
    [-10.98,-7.4,-3.87,.38,4.36,8.18,11.34],[2.28,6.58],4,[1])
  block('stores',range(at,77.35,-62.23,14.6,pi),7.13,4.28,2.07,[-5.17,-1.56,2.28,5.38],[1.96],0,[1])
  block('yard-return',range(at,89.73,-60.39,10.16),1.84,3.61,.59,[-3.35,0,3.35],[1.92],1)
  block('slype-west',range(at,39.35,-63.25,11.84,pi),7.54,4.66,2.33,[-4.1,-1.2,2.63],[2.17],1)
  // The lane wall takes the street bearing independently of the quad.
  block('queens-lane',run(783.21,118.51,808.96,117.98),8.05,9.1,3.57,
    [-10.93,-7.71,-4.01,-.22,3.4,7.01,10.89],[1.93,5.15,7.82],-1)
  wall(808.96,117.98,827.97,117.69,2.21)
}

export function gardenBuildings(){
  for(const north of [true,false]){
    commonRoom(north)
    wing(north,false)
    wing(north,true)
  }
  offices()
}
