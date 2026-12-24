import {Color} from 'three'
import {streetRange} from '../architecture/stoneRange.js'
import {crossGable} from '../architecture/gable.js'
import {hoodMould} from '../architecture/hood.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {face,sides,gradedSill} from '../architecture/range.js'
import {frame} from './mansfieldSite.js'

// Alden's Oxford guide (1903) p.121 shows the paired gables, hall
// undercroft and projecting bay before the south side was enclosed.
const source="OS 25-inch north sheet, EA DSM/DTM, Alden (1903) p.121. Mansfield: Past & Present (Feb 2025), panel 5 photo 5. Commons: Mansfield Gate 2.jpg and Mansfield College Library, exterior, July 26, 2023.jpg."
const inferred='Rear fenestration, details of the undercroft, buttress setbacks, carving, roof pitches and glazing estimated.'
const wall=material('ashlar','#c9b792'),trim=material('ashlar','#e2d1af')
const slate='#56565a',lead='#555050',glass=material('glass','#354044')
const honey=new Color(wall.tint),stone=new Color(trim.tint)

function range(id,left,right,z,depth,eaves,rise){
  const f=frame((left+right)/2,z)
  f.w=right-left
  const {front,rear}=streetRange({id:'mansfield/'+id,period:1911,source,inferred,
    depth,eaves,wall,roof:{rise,cover:slate},frontDepth:.54},f)
  for(const plane of [front,rear]){
    if(id==='west'||plane===rear)plane.course({y:.31,height:.14,z:.035,depth:.23,material:trim})
    plane.box(0,eaves-.31,.053,f.w,.115,.24,trim)
    plane.box(0,eaves-.41,.03,f.w,.068,.16,wall)
    plane.box(0,eaves+.035,.03,f.w,.075,.23,lead)
  }
  return {front,rear}
}

function light(f,id,x,y,width,height,lights=2,bars=1){
  f.opening({id,x,y,width,height,lights,bars,kind:'square',trim,glass,rows:Math.round(height/.28)})
}

// Two separate trefoil heads inside a single straight lintel. Cut the
// cusp back to the upper pane without interrupting the lower transom.
function pair(f,id,x,y,height){
  light(f,id,x,y,1.23,height)
  const {plane,bevel}=stoneTrace(mouldings(face(f,x,0)))
  const top=y+height/2-.045
  for(const k of sides){
    const centre=k*.3075
    const cusp=(r,h)=>{
      const half=j=>[[1,0],[.96,.29],[.82,.49],[.58,.58],[.46,.55],[.49,.69],[.38,.83],[.17,.95],[0,1]]
        .map(([a,b])=>[centre+j*a*r,top-.365+b*h])
      return [...half(-1),...half(1).reverse().slice(1),[centre+r,top],[centre-r,top]]
    }
    const mouth=cusp(.267,.321),back=cusp(.241,.287)
    plane(stone,-.021,mouth)
    bevel(honey,mouth,-.021,back,-.079)
    plane(honey,-.079,back)
  }
}

function drain(f,x,head){
  const top=head>8?.426:.21
  const knee=head>8?6.148:head
  f.cyl(x,knee/2,.21,.056,.056,knee,lead,10)
  if(knee<head){
    f.beam(x,knee,.21,x,knee+.195,top,.109,lead)
    f.cyl(x,(head+knee+.179)/2,top,.056,.056,head-knee-.179,lead,10)
  }
  for(const y of [.61,3.37,head-.16]){
    f.cyl(x,y,y>knee?top:.21,.086,.086,.119,lead,10)
    f.box(x,y,.103,.071,.076,.22,lead)
  }
  f.cyl(x,head,top,.177,.073,.27,lead,8)
  f.box(x,head+.135,top-.035,.396,.089,.36,lead)
}

function buttress(f,x,top){
  const base=top*.56
  f.box(x,base/2-.46,.245,.485,base+.92,.545,wall)
  f.box(x,(base+top)/2,.147,.416,top-base,.332,wall)
  for(const [y,w,d] of [[.38,.593,.652],[base,.531,.602],[top,.465,.411]]){
    f.box(x,y,d/2-.049,w,.116,d,trim)
    f.box(x,y+.152,d/2-.065,w-.027,.132,d+.031,wall,0,0,.48)
  }
  f.block(x,.249,.49,.524,false)
}

function twinGables(f,x,i){
  for(const k of sides){
    const dormer=crossGable(f,'gable-'+i+'-'+k,{x:x+k*.854,width:1.708,base:6.48,z:.353,
      eaves:8.92,rise:.91,depth:3.91,wall,cover:slate,coping:trim})
    pair(dormer,'attic',0,7.69,2.09)
    dormer.box(k*.765,7.686,-.868,.178,2.42,1.721,wall)
    dormer.box(0,7.92,-1.052,1.703,1.986,1.463,wall)
    dormer.box(0,6.51,.01,1.708,.129,.236,trim)
    hoodMould(dormer,{spring:8.846,radius:.704,drop:.122,thickness:.077,colour:trim})
    pair(f,'lower-'+i+'-'+k,x+k*.858,1.645,2.15)
    light(f,'vent-'+i+'-'+k,x+k*.568,3.98,.226,.379,1,0)
    hoodMould(f,{x:x+k*.568,spring:4.248,radius:.17,thickness:.073,colour:trim})
  }
  drain(f,x,8.85)
  f.box(x,6.359,.193,.304,.246,.419,trim)
  f.box(x,6.136,.115,.206,.227,.266,wall)
}

function west(){
  const {front:f,rear}=range('west',-28.6,-4.24,4.63,8.68,7.41,2.89)
  f.box(0,6.976,.022,f.w,1.042,.179,wall)
  for(const y of [2.933,6.388]){
    f.box(0,y,.058,f.w,.135,.243,trim)
    f.box(0,y-.109,.047,f.w,.084,.151,wall)
  }
  for(let j=-8;j<=8;j++){
    f.box(j*1.44,6.224,.075,.148,.213,.227,trim)
    f.box(j*1.44,6.126,.054,.128,.091,.16,wall)
  }
  for(const [i,x] of [-8.08,0,8.08].entries()){
    twinGables(f,x,i)
    for(const k of sides){
      const u=x+2.652*k
      light(f,'high-sill-'+i+'-'+k,u,2.288,1.505,.865,3,0)
      for(const [level,y] of [1.735,5.237].entries())
        light(rear,'room-'+i+'-'+k+'-'+level,-x-k*1.799,y,1.861,level?1.788:2.08,3)
    }
  }
  for(const x of [-4.04,4.04])buttress(f,x,5.064)
}

function hallLight(f,id,x){
  f.opening({id,x,y:4.998,width:1.475,height:4.044,kind:'tracery',lights:2,
    rows:13,bars:1,rise:1.095,glass,trim})
  hoodMould(f,{x,spring:5.925,radius:.853,rise:1.219,pointed:true,colour:trim,thickness:.119})
  for(const k of sides){
    f.box(x+k*.857,5.881,.078,.146,.18,.208,trim)
    f.box(x+k*.45,2.811,.089,.137,.266,.211,trim)
    f.box(x+k*.45,2.646,.043,.097,.068,.153,wall)
  }
  f.box(x,2.923,.072,1.695,.134,.236,trim)
}

// The lower arcade sits in front of the room wall. Cut the rectangular
// envelope, return the elliptical soffit and seat the masonry leaf behind.
function undercroft(f,x,i){
  const width=3.064,top=2.356,base=-1
  const p=face(f,x,-.35)
  f.cut(x,(top+base)/2,width,top-base)
  const inside=f.elevation('undercroft-'+i,p,{base,top,width,skin:true})
  const layers=[[0,2.932],[.053,2.826],[.117,2.826],[.158,2.751],[.35,2.751]]
    .map(([depth,span])=>({depth,cut:openingContour({width:span,sill:base,head:2.246-(width-span)/2,rise:.433})}))
  wallOpening(face(f,x,0),{width,base,top,depth:.35,layers,front:honey,lining:stone})
  if(i===0){
    const sill=gradedSill(p,0,1.263,.054)
    inside.door({id:'hall-door',sill,width:1.263,height:1.995-sill,paired:true,paint:'#402e21',trim})
  }else light(inside,'lower',0,1.066,1.676,1.231,3,0)
  f.box(x,2.513,.043,.338,.368,.144,wall)
  f.box(x,2.513,.118,.167,.251,.032,lead)
  f.box(x,2.74,.085,.396,.085,.21,trim)
}

function hallBay(f,x){
  const width=3.422,frontWidth=1.741,projection=1.218
  f.bay({id:'hall-bay',x,width,frontWidth,projection,joinery:'square',
    lights:3,returnLights:2,bars:2,rows:12,y:4.961,height:3.814,
    base:-.94,top:8.311,courses:[.34,2.865,7.051,8.311],trim,surround:wall})
  f.block(x,.622,frontWidth,1.244)
  f.block(x,.278,2.737,.576,false)
  const cut=(width-frontWidth)/2
  for(const k of [-1,0,1]){
    const p=face(f,x+k*(width+frontWidth)/4,k?projection/2:projection,k*Math.atan2(projection,cut))
    const span=k?Math.hypot(cut,projection):frontWidth
    for(let j=-1;j<=1;j++){
      p.box(j*span/3,8.503,0,span*.191,.291,.241,wall)
      p.box(j*span/3,8.659,0,span*.211,.061,.269,trim)
      p.box(j*span/3,7.222,.035,.151,.225,.213,trim)
    }
  }
}

function chimney(f,x,z){
  f.box(x,10.019,z,1.173,2.537,.848,wall)
  for(const y of [10.861,11.23])f.box(x,y,z,1.367,.159,1.009,trim)
  for(const k of sides){
    f.box(x+k*.262,12.193,z,.455,1.918,.476,wall)
    for(const y of [12.916,13.114])f.box(x+k*.262,y,z,.512,.109,.561,trim)
    f.box(x+k*.262,13.171,z,.303,.026,.314,lead)
  }
  f.flue(x+.262,13.18,z)
}

function east(){
  const {front:f,rear}=range('east',4.24,26.33,4.64,8.07,7.72,3.09)
  for(const p of [f,rear]){
    p.box(0,7.955,-.069,p.w,.729,.472,wall)
    p.box(0,8.337,-.041,p.w,.138,.571,trim)
    p.box(0,8.421,-.027,p.w,.068,.598,lead)
    for(let i=-11;i<=11;i++){
      p.box(i*.953,7.199,.092,.19,.182,.216,trim)
      p.box(i*.953,7.074,.062,.122,.09,.174,wall)
    }
  }
  const axes=[-6.93,-3.727,2.93,6.133,9.336]
  for(const [i,x] of axes.entries()){
    hallLight(f,'hall-'+i,x)
    undercroft(f,x,i)
    hallLight(rear,'garden-'+i,-x)
    light(rear,'garden-lower-'+i,-x,1.273,1.792,1.604,3,0)
  }
  hallBay(f,-.397)
  f.box(-9.786,.31,.035,2.514,.14,.23,trim)
  for(const [plane,x] of [[f,-9.648],[rear,9.648]]){
    light(plane,'landing',x,4.988,1.416,1.093,3,0)
    light(plane,'passage',x,1.498,1.416,1.315,3,0)
  }
  for(const x of [-8.532,-5.329,4.531,7.735,10.799])buttress(f,x,6.427)
  drain(f,-8.815,7.175)
  chimney(f,-4.014,-4.035)
  chimney(f,10.341,-4.035)
}

export function mansfieldNorth(){
  west()
  east()
}
