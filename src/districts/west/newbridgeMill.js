import {Color} from 'three'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,run,pi,sides,gradedSill,groundLevel} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {mouldings,patch} from '../../architecture/nearby.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {current} from '../../landscape/v2/season.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {gardenTree,shrub} from '../../landscape/trees.js'
import {gravel,lawn,parcel,path} from '../../landscape/cover.js'

// Northmoor, 1900. OS 25-inch SP 402 018, Newbridge Mill (Corn), plot 139.
// The surviving house is only the right-hand part of POX0650741. The mill
// reached the far bank, with two small ground lights staggered under two
// wider upper lights. Keep the bare gable and the dark openings at water level.
// Do not project the modern extension (W75/1214) over the lost water mill.
const period=1900
const source='OS 25-inch SP 402 018, plot 139. POX0650741, Newbridge Mill c.1900, SW view.'
const w=15.94,d=8.26,h=6.34,r=3.33
const stone=material('rubble','#b7a88e'),dress=material('ashlar','#cabb9f')
const chalk=material('paint','#d4ccaf'),oak='#664c35',oldOak='#504131',iron='#403e35',slates='#726e60'
const a=-10819.55,b=4643.35,angle=-.291,c=Math.cos(angle),s=Math.sin(angle)
const floor=.405

// One datum across the meal floor and the house sill. Only the
// dry gallery beside the wheel pit has a walking surface in the mill.
export function millFloor(e,n){
  const x=(e-a)*c+(n-b)*s,z=(n-b)*c-(e-a)*s
  if(x>=10.65&&x<=25.1&&z>=-15.35&&z<=-d)return floor
  if(x>=10.65&&x<=w&&z>=-d&&z<=0)return floor
  if(x>=w&&x<=28&&z>=-6.92&&z<=0)return floor
  if(x>=w&&x<=25.1&&z>=-d&&z< -6.92)return floor
  if(Math.abs(x-23.32)<.81&&z>0&&z<.52)return floor-.09
  if(Math.abs(z+11.64)<1.17&&x>25.1&&x<26.48)return floor-.12*(x-25.1)
  return null
}

function millLight(f,id,x,y,width,height,lights=2,rows=3){
  f.opening({id,x,y,width,height,lights,rows,kind:'casement',trim:chalk,sill:dress})
  f.box(x,y+height/2+.072,.013,width+.34,.144,.115,oldOak)
}

// The cheeks die into the slate where the slope reaches the dormer
// eaves. Cut the parent roof along that pentagon and turn lead up it.
function loftLight(model,f,id,x,base,pitch,width,lift){
  const z=-(base-f.eaves)/pitch,top=base+lift,half=width/2
  const rise=half*.83,back=lift/pitch,end=(lift+rise)/pitch
  const plane=face(f,x,z)
  gableFace(plane,{width,base,eaves:top,rise,wall:dress})
  const front=model.elevation(id,plane,{width,base,top:top+rise,wall:dress})
  front.opening({id:'light',kind:'casement',x:0,y:base+lift/2,width:width-.22,
    height:lift-.18,lights:2,rows:2,trim:chalk,sill:dress})
  const leaf=mouldings(plane,1600),colour=new Color('#a99a80'),faces=[]
  for(const k of sides){
    const u=k*half
    leaf(colour,[u,base,0],[u,top,0],[u,top,-back])
    faces.push([[u,top,.103],[u,top,-back],[0,top+rise,-end],[0,top+rise,.103]])
    plane.beam(u,top-.038,.025,0,top+rise-.038,.025,.087,'#d1c5ac')
  }
  roofPlanes(plane,{faces,colour:slates,thickness:.062})
  return {plan:[[-half,0],[half,0],[half,-back],[0,-end],[-half,-back]].map(([u,v])=>[x+u,z+v]),upstand:.048,apron:.096}
}

// Four low mouths read against the lighter tail in the postcard. The
// broad centre mouth and narrower neighbour share one thin pier. The
// throat sizes, head gates and one internal low-breast wheel are inferred.
const outlets=[[2.13,1.58,.065],[6.70,1.36,.16],[8.81,2.09,.22],[11.26,1.28,.11]]
function tail(f,front){
  const colour=new Color('#9c8a6d'),soffit=new Color('#6c604a'),dark=new Color('#675743')
  let left=0
  for(const [i,[x,width,head]] of outlets.entries()){
    const span=width+.38,right=x+span/2
    const mouth=face(f,x,0),rise=width*.37,base=-2.29,top=.62
    const cut=openingContour({width,sill:base,head,rise,steps:7})
    const bevel=openingContour({width:width-.11,sill:base,head:head-.054,rise,steps:7})
    wallOpening(mouth,{width:span,base,top,depth:1.06,front:colour,back:dark,lining:soffit,
      layers:[{depth:0,cut},{depth:.093,cut:bevel},{depth:1.06,cut:bevel}],range:1600})
    front.part('outlet-'+i,{kind:'passage',x:x-w/2,y:(head+base)/2,width,height:head-base,rise})
    const draw=mouldings(mouth),arr=openingContour({width:width+.36,sill:base,head:head+.19,rise:rise+.19,steps:7})
    for(let j=1;j<cut.length-2;j++){
      const p=cut[j],q=cut[j+1],u=arr[j],v=arr[j+1]
      draw(j%3?colour:new Color('#ac987d'),[...p,.028],[...q,.028],[...v,.028],[...u,.028])
      draw(soffit,[...q,.028],[...p,.028],[...p,0],[...q,0])
      draw(colour,[...u,.028],[...v,.028],[...v,0],[...u,0])
      if(j===1)draw(soffit,[...p,.028],[...u,.028],[...u,0],[...p,0])
      if(j===cut.length-3)draw(soffit,[...v,.028],[...q,.028],[...q,0],[...v,0])
    }
    const pier=x-span/2-left
    if(pier>0)f.box(left+pier/2,(top+base)/2,-.53,pier,top-base,1.06,stone)
    left=right
  }
  f.box((w+left)/2,-.835,-.53,w-left,2.91,1.06,stone)
}

function waterMill(origin,id){
  const f=face(origin,w/2,0)
  const model=building(f,{id,period,source,width:w,depth:d,eaves:h,base:-2.29,wall:stone,
    roof:{rise:r,cover:slates},inferred:'Mill height, aperture sizes, wheel and mechanism, headrace side.'})
  const front=model.elevation('front',f,{base:.62,skin:true})
  const head=model.elevation('headrace',face(origin,5.325,-d,pi),{width:10.65,base:.62,skin:true})
  const west=face(f,-w/2,-d/2,-pi/2)
  gableFace(west,{width:d,base:-2.29,eaves:h,rise:r,wall:stone})
  model.elevation('west',west,{width:d,top:h+r})
  f.footprint(0,-d/2,w,d)
  f.obstacle(0,-.53,w,1.06)
  f.obstacle(-2.645,.21-d,10.65,.42)
  f.obstacle(-w/2+.24,-d/2,.48,d)
  tail(origin,front)
  for(const [id,x,y,width,height,n] of [
    ['left',7.12,1.94,.91,1.09,2],['right',12.86,1.93,.89,1.03,2],
    ['upper-west',4.63,4.58,1.62,1.15,3],['upper-east',11.84,4.63,1.43,1.2,3]
  ])millLight(front,id,x-w/2,y,width,height,n)
  millLight(head,'wheel',2.75,4.53,1.38,1.21,3)
  millLight(head,'runner',-2.69,4.53,1.19,1.21)
  const pitch=r/(d/2)
  const openings=[6.7,12.86].map((x,i)=>loftLight(model,{...f,eaves:h},'dormer-'+i,x-w/2,h+.25,pitch,1.61,1.15))
  roofPlanes(f,{wings:[{z:-d/2,width:w+.21,depth:d+.36,y:h+.114-.18*pitch,rise:r+.18*pitch}],
    openings,colour:slates,thickness:.134})
  gutter(f,{path:[[-w/2,h-.15,.069],[w/2,h-.106,.069]]})
  const end=face(origin,w,-d/2,pi/2)
  gableFace(end,{width:d,base:-2.29,eaves:h,rise:r,wall:stone})
  model.elevation('party',end,{width:d,top:h+r})
  origin.obstacle(w-.1,-d/2,.2,d)
  origin.block(5.325,-d/2,10.65,d,false)
  machinery(origin)
  timberFloor(origin,10.65,w,-d,-1.06,3.13)
  origin.box(5.325,3.065,-d/2,10.65,.13,d-.32,oldOak)
  for(let x=1.3;x<10.6;x+=2.28)origin.box(x,2.91,-d/2,.22,.205,d-.22,oldOak)
  for(const z of [-1.12,-2.96,-5.8,-7.86])origin.box(10.73,.59,z,.12,1.18,.12,oak)
  for(const y of [.47,1.11])origin.box(10.73,y,-4.46,.106,.12,6.94,oak)
}

export function cornMill(scene){
  const root=site(0,0,a,b,angle),f=placed(root,0,0,0,floor-root.datum)
  waterMill(f,'newbridge/mill')
  millHouse(f,'newbridge/mill-house')
  mealStore(f,'newbridge/meal-store')
  stores(f)
  yard(scene)
}

function timberFloor(f,left,right,rear,front,top){
  const width=right-left,depth=front-rear,x=(right+left)/2,z=(front+rear)/2
  f.box(x,-.21,z,width,.338,depth,oldOak)
  const n=Math.ceil(depth/.241),pitch=depth/n
  for(let i=0;i<n;i++)f.box(x,-.022,front-(i+.5)*pitch,width,.044,pitch-.003,i%3?'#967757':'#8c7052')
  f.box(x,top-.055,z,width,.11,depth,'#75604b')
  for(let i=1;i<width/1.52;i++)f.box(left+i*1.52,top-.188,z,.137,.159,depth,oldOak)
}

// Shaft and bearings line through the broad pen, offset from the
// centre of the mill. The south light falls on the inside of the rim.
function machinery(f){
  const x=8.81,y=.15,z=-4.46,rad=1.888,t=pi/12
  const wheel=face(f,x,z,pi/2)
  wheel.cyl(0,y,.424,.153,.166,5.568,iron,10,0,pi/2)
  for(const k of sides){
    const post=k*1.74
    wheel.box(0,y-1.16,post,1.45,2,.54,stone)
    wheel.box(0,y-.235,post,1.28,.225,.68,oldOak)
    wheel.cyl(0,y,post,.201,.201,.57,iron,12,0,pi/2)
    wheel.cyl(0,y,k*.727,.318,.318,.24,oldOak,12,0,pi/2)
    for(let i=0;i<8;i++){
      const a=pi*i/4
      wheel.beam(0,y,k*.73,rad*Math.cos(a),y+rad*Math.sin(a),k*.73,.152,oak)
      wheel.cyl(.234*Math.cos(a),y+.234*Math.sin(a),k*.864,.036,.036,.041,iron,6,0,pi/2)
    }
  }
  for(let i=0;i<24;i++){
    const u=i*t,X=Math.cos(u),Y=Math.sin(u)
    wheel.box(X*rad,y+Y*rad,0,.337,.094,1.763,i%2?oldOak:'#604932',0,u+.22)
    for(const k of sides){
      const a=u+t/2
      wheel.box(1.756*Math.cos(a),y+1.756*Math.sin(a),k*.737,.19,.478,.149,oak,0,a)
      wheel.box(1.777*X,y+1.777*Y,k*.815,.128,.107,.045,iron,0,u)
    }
  }
  // Raking debris screen in front of the two pens, with a fixed
  // guard over the heel of each shutter. Keep its foot in the water.
  const rack=face(f,5.325,-d,pi)
  for(const u of [-4.995,-.35,4.995]){
    rack.box(u,-.88,.34,.58,2.94,1.21,stone)
    rack.box(u,.635,.34,.73,.135,1.367,dress)
    rack.box(u,.416,1.18,.177,2.779,.205,oldOak)
    rack.beam(u,-.187,1.16,u,.682,2.19,.142,oak)
  }
  rack.box(0,1.655,1.18,10.49,.199,.237,oldOak)
  rack.box(0,.552,.575,10.19,.16,1.18,oak)
  for(const u of [-2.67,2.32]){
    const width=u<0?4.12:4.82
    for(let i=0;i<5;i++)rack.box(u,-.617+i*.207,1.18,width,.201,.117,oldOak)
    for(const k of sides){
      rack.box(u+width*.32*k,.605,1.262,.126,2.676,.102,iron)
      rack.cyl(u+width*.32*k,1.651,1.427,.186,.186,.147,iron,10,0,pi/2)
    }
    rack.cyl(u,1.65,1.455,.062,.062,width-.25,oldOak,8,pi/2)
    rack.beam(u,1.644,1.457,u+.132,1.334,1.457,.061,iron)
    rack.cyl(u+.132,1.334,1.555,.044,.044,.231,oak,7,0,pi/2)
  }
  for(let i=-22;i<=22;i++)rack.box(.219*i,-.41,1.98,.053,1.993,.061,iron,0,0,-.45)
  rack.box(0,.442,1.568,10.094,.103,.151,iron)
  for(const u of [1.3,4.39,6.264,10.326])f.box(u,-.895,-d/2,.477,2.82,d-2.13,stone)
}

function archHead(f,x,y,width,rise){
  const draw=mouldings(f),a=width/2+.055
  const colours=['#b6a789','#d1bf9e','#c3b495'].map(c=>new Color(c))
  const point=(u,t,z)=>[x+u*(a+.103*t),y+(1-u*u)*rise+t*.206,z]
  for(let i=0;i<9;i++){
    const u=(i+.034)*2/9-1,v=(i+.966)*2/9-1
    draw(colours[i%3],point(u,0,.041),point(v,0,.041),point(v,1,.041),point(u,1,.041))
    draw(colours[0],point(u,0,0),point(v,0,0),point(v,0,.041),point(u,0,.041))
  }
}

// POX0419630 (1987–89), NHLE 1199064: squared limestone front,
// rubble returns, four bays, segmental ground heads, brick ridge stack.
// Keep the older door opening but not its C20 leaf or replacement lights.
// EA 1 m DSM at (-10800,4635), surviving roof ~8.1 m above ground,
// pitch 41°. Dormers are set back further than those above the water.
function millHouse(origin,id){
  const width=28-w,x=w+width/2,depth=6.92,eaves=5.05,rise=3.02
  const f=face(origin,x,0),model=building(f,{id,width,depth,eaves,period,
    source:source+' POX0419630, NHLE 1199064. EA 1 m DSM minus DTM.',
    inferred:'Pre-conversion door and dormer casements, hearth and furnishings.',
    wall:stone,base:-1.58,roof:{rise,cover:slates}})
  f.footprint(0,-depth/2,width,depth)
  const front=model.elevation('front',f,{wall:dress,skin:true})
  const end=face(f,width/2,-depth/2,pi/2)
  gableFace(end,{width:depth,base:-1.58,eaves,rise,wall:stone})
  const east=model.elevation('east',end,{width:depth,top:eaves+rise})
  millLight(east,'kitchen',1.13,1.347,.967,1.107)
  millLight(east,'bedroom',1.13,3.78,.967,1.13)
  millLight(east,'garret',0,6.04,.89,.93)
  const entry=23.32-x
  for(const [i,u] of [-4.11,-1.33,entry,3.94].entries()){
    const span=i===2?.57:1.07
    front.opening({id:'upper-'+i,kind:'sash',x:u,y:4.01,width:span,height:1.38,
      lights:i===2?2:4,rows:4,trim:chalk,sill:dress})
    archHead(front,u,4.715,span,0)
    if(i===2){
      front.door({id:'house-door',x:u,width:1.067,height:2.074,sill:.016,paint:'#4a573f',trim:chalk,walkThrough:'right'})
      archHead(front,u,2.12,1.091,.141)
      f.box(u,-.246,.254,1.62,.312,.53,dress)
      continue
    }
    front.opening({id:'ground-'+i,kind:'sash',x:u,y:1.346,width:1.117,height:1.412,lights:4,rows:4,trim:chalk,sill:dress})
    archHead(front,u,2.064,1.117,.139)
  }
  front.course({y:.056,height:.247,depth:.088,material:stone})
  const pitch=rise/(depth/2),openings=[-4.08,3.96].map((u,i)=>
    loftLight(model,{...f,eaves},'attic-'+i,u,eaves+.871,pitch,1.086,.882))
  const stack=1.413
  openings.push({plan:[[-.48,-.31],[.48,-.31],[.48,.31],[-.48,.31]].map(([u,v])=>[stack+u,v-depth/2]),upstand:.13})
  roofPlanes(f,{wings:[{width:width+.164,z:-depth/2,depth:depth+.36,y:eaves+.109-.18*pitch,
    rise:rise+.18*pitch}],openings,thickness:.124,colour:slates})
  const brick=material('brick','#945e44')
  f.box(stack,8.444,-depth/2,.965,2.076,.625,brick)
  for(const y of [9.33,9.513])f.box(stack,y,-depth/2,1.071,.117,.752,brick)
  for(const k of sides)f.box(stack+k*.23,9.583,-depth/2,.279,.026,.291,'#403b35')
  f.flue(stack+.23,9.6,-depth/2)
  gutter(f,{path:[[-width/2,eaves-.09,.08],[width/2,eaves-.15,.08]]})
  downpipe(f,{path:[[width/2-.204,eaves-.167,.147],[width/2-.204,.095,.147],[width/2-.204,.007,.275]],radius:.048,head:false})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{skin:true})
  millLight(rear,'dairy',-4.68,1.29,.907,1.153)
  millLight(rear,'upper',-4.68,3.866,1.03,1.266)
  f.obstacle(0,.16-depth,width,.32)
  f.obstacle(width/2-.14,-depth/2,.28,depth)
  f.obstacle((entry-.534-width/2)/2,-.13,width/2+entry-.534,.26)
  f.obstacle((entry+.534+width/2)/2,-.13,width/2-entry-.534,.26)
  timberFloor(f,-width/2+.16,width/2-.16,-depth+.16,-.16,2.587)
  hearth(f,stack,-depth/2)
  table(f,-2.83,-3.139,2.36,.91)
  f.box(-2.83,.467,-4.041,2.12,.077,.347,oak)
  f.obstacle(-2.83,-4.041,2.12,.347)
  for(const k of sides)f.box(-2.83+k*.822,.211,-4.041,.152,.427,.298,oldOak)
  // The narrow return behind the east gable joins both roofs below
  // their rear eaves. Omit its outer leaf where it meets the long range.
  origin.block((w+25.1)/2,-(d+depth)/2,25.1-w,d-depth)
  origin.box((w+25.1)/2,1.345,-(d+depth)/2,25.1-w,6.044,d-depth,stone)
  origin.box((w+25.1)/2,4.471,-(d+depth)/2,25.1-w,.14,d-depth+.29,'#6b6a61')
}

function hearth(f,x,z){
  for(const k of sides)f.box(x+.691*k,.596,z,.317,1.192,.914,stone)
  f.box(x,1.875,z,1.699,1.386,.914,stone)
  f.box(x,.598,z-.323,1.107,1.204,.223,'#423526')
  f.box(x,1.218,z+.449,1.903,.186,.182,oldOak)
  f.box(x,.027,z+.653,1.723,.063,.841,'#786a57')
  f.box(x,.178,z+.058,.931,.068,.394,iron)
  for(const k of sides)f.box(x+.358*k,.084,z+.058,.107,.17,.31,iron)
  f.obstacle(x,z,1.703,.916)
}

function table(f,x,z,width,depth){
  f.box(x,.792,z,width,.074,depth,'#976e46')
  f.box(x,.692,z,width-.133,.132,depth-.141,oldOak)
  for(const i of sides)for(const j of sides)f.box(x+i*(width/2-.123),.351,z+j*(depth/2-.126),.091,.7,.09,oak)
  f.obstacle(x,z,width,depth)
}

// The broken northern edge in the hatched plan steps past a small
// lean-to. Keep the cart approach against the clear eastern gable.
function mealStore(f,id){
  const left=10.65,right=25.1,width=right-left,mid=(left+right)/2
  const depth=15.35-d,eaves=4.53,rise=2.53,z=-d-depth/2
  const model=building(face(f,mid,-d),{id,width,depth,eaves,period,source,
    inferred:'Height, loading doors, interior passage, machinery and use of the rear wing.',
    wall:stone,base:-1.42,roof:{rise,cover:slates}})
  f.footprint(mid,z,width,depth)
  const inner=model.elevation('front',face(f,mid,-d),{skin:true})
  const hole=13.285-mid
  inner.aperture({x:hole,base:0,top:2.42,width:1.886,part:'gallery'})
  inner.part('gallery',{x:hole,y:1.21,width:1.886,height:2.42,kind:'passage'})
  f.obstacle(11.496,-d,1.692,.33)
  f.obstacle(19.664,-d,10.872,.33)
  f.box(13.285,2.53,-d,2.47,.22,.33,oldOak)
  f.box(13.295,(h+eaves)/2,-d+.08,5.29,h-eaves,.16,stone)
  for(const k of sides){
    const plane=face(f,mid+k*width/2,z,k*pi/2)
    gableFace(plane,{width:depth,base:-1.42,eaves,rise,wall:stone})
    const side=model.elevation(k<0?'west':'east',plane,{width:depth,top:eaves+rise})
    if(k<0){
      side.obstacle(0,-.17,depth,.34)
      millLight(side,'yard',.16,3.55,1.136,1.079)
      continue
    }
    const u=z+11.64
    side.door({id:'loading',x:u,width:1.32,height:2.347,sill:.027,kind:'boarded',paint:oak,trim:oldOak,walkThrough:'left'})
    side.box(u,2.521,.026,1.818,.242,.216,oldOak)
    side.door({id:'grain',x:u,width:1.751,height:2.232,sill:2.82,kind:'boarded',paired:true,paint:oak,trim:oldOak})
    side.box(u,2.754,.108,2.128,.163,.402,dress)
    side.box(u,5.163,.024,2.293,.222,.243,oldOak)
    side.box(u,5.582,.843,.184,.218,2.336,oldOak)
    side.cyl(u,5.441,1.79,.091,.091,.144,iron,10,pi/2)
    side.cyl(u,5.041,1.86,.019,.019,.86,oldOak,6)
    side.box(u,-.25,.674,2.338,.331,1.402,dress,0,0,.119)
    for(const k of sides){
      const lo=u+k*.66,hi=k*depth/2
      side.obstacle((lo+hi)/2,-.143,Math.abs(hi-lo),.286)
      millLight(side,'vent-'+k,u+k*2.294,1.445,.793,1.193)
      side.beam(u+k*.81,5.17,.093,u,5.486,1.361,.141,oak)
      for(const y of [3.14,4.72])side.box(u+k*.424,y,.037,.772,.071,.058,iron)
    }
  }
  const yard=model.elevation('court',face(f,mid,-15.35,pi),{skin:true})
  for(const u of [-5.11,-1.63])for(const y of [1.448,3.572])millLight(yard,'light-'+u+'-'+y,u,y,1.141,1.14)
  yard.obstacle(0,-.137,width,.274)
  timberFloor(f,left+.144,right-.144,-15.2,-d+.039,2.788)
  table(f,17.8,-14.32,3.412,.825)
  runner(face(f,12.229,-4.46))
  // Keep the loaded sacks along the inside wall, out of the path
  // from the hoist to the stones. The stock on hand is conjectural.
  for(const [x,z,h] of [[20.22,-8.79,.97],[20.92,-8.83,.91],[21.57,-8.76,1],[21.22,-9.36,.83]])
    sack(f,x,z,h)
  f.obstacle(20.88,-9.09,1.96,1.101)
  roofPlanes(f,{wings:[{width:width+.36,x:mid,z,depth:depth+.29,y:eaves,rise:rise+.104},
    {x:13.624,z:-17.996,width:11.096,depth:5.37,y:3.192,rise:1.926,yaw:pi/2-.149}],
    thickness:.137,colour:'#787266'})
  gutter(yard,{path:[[-width/2,eaves-.215,.06],[width/2-5.45,eaves-.12,.06]]})
  downpipe(yard,{path:[[-width/2+.244,eaves-.241,.14],[-width/2+.244,.14,.14],[-width/2+.244,.04,.271]],head:false})
}

// The broad end of the hopper rests on a timber horse. The narrow
// end empties into a separate sloping shoe just above the runner.
// Number, position and fittings of the stones are inferences.
function runner(f){
  f.cyl(0,.454,0,.849,.833,.932,oldOak,20)
  f.cyl(0,.983,0,.835,.834,.133,dress,20)
  f.cyl(0,1.301,0,.916,.913,.497,oak,20)
  for(const y of [1.136,1.464])f.cyl(0,y,0,.927,.924,.059,iron,20)
  f.cyl(0,1.558,0,.179,.178,.022,'#332a1d',10)
  const cheek=(height,r)=>[[-r,height,-r-.218],[r,height,-r-.218],[r,height,r-.218],[-r,height,r-.218]]
  loft(f,new Color('#977150'),[cheek(1.848,.102),cheek(2.494,.519),cheek(2.494,.479),cheek(1.848,.069)],
    {range:90,smooth:false})
  f.box(0,1.707,-.197,.249,.034,.439,oak,0,0,.225)
  for(const k of sides){
    f.box(.109*k,1.758,-.189,.033,.099,.447,oak,0,0,.225)
    f.box(.56*k,2.064,0,.076,1.042,.091,oldOak)
    f.box(.56*k,2.498,-.218,.079,.084,1.215,oak)
    f.box(0,2.498,-.218+k*.552,1.189,.084,.083,oak)
    f.beam(.56*k,2.121,0,.56*k,2.456,-.639,.052,oldOak)
    f.beam(.23*k,2.455,-.766,.11*k,1.846,-.374,.016,iron)
    f.beam(.31*k,2.455,.319,.11*k,1.779,.018,.016,iron)
  }
  f.obstacle(0,0,1.853,1.853)
}

function sack(f,x,z,h){
  const rings=[[0,.255],[.137,.303],[.522,.298],[.706,.25],[.88,.065],[1,.125]]
  loft(f,new Color('#c0aa84'),rings.map(([y,r])=>Array.from({length:10},(_,i)=>{
    const a=i*pi/5,l=i%2&&y===1?r*.71:r
    return [x+l*Math.sin(a)+.089*y*y,h*y,z+.869*l*Math.cos(a)]
  })),{caps:true,range:90})
  f.cyl(x+.069,.882*h,z,.086,.092,.05,'#705236',9)
}

// OS: two hatched end bays linked only along their waterside edge.
// Keep the recess in the court, between the long arm and the short
// projection from the meal store. A low door opens into that recess.
function stores(f){
  const g=face(f,13.216,-15.35,-.149),width=5.07,depth=8.086
  const m=building(g,{id:'newbridge/pen-store',width,depth,period,source,
    base:-1.44,wall:stone,eaves:3.217,roof:{rise:1.81,cover:slates},
    inferred:'Return angle, door, roof intersection and pen-store use.'})
  const end=face(g,0,-depth,pi)
  gableFace(end,{width,base:-1.44,eaves:3.217,rise:1.81,wall:stone})
  const north=m.elevation('north',end,{top:5.027})
  millLight(north,'hay',-.825,3.796,.748,.738)
  // The two returns meet the straight court wall at unequal lengths.
  // Terminate them at the wall, keeping the meal store clear inside.
  const skew=width/2*Math.tan(.149)
  const east=m.elevation('east',face(g,width/2,-(depth+skew)/2,pi/2),{width:depth-skew,skin:true})
  east.door({id:'pen-door',x:.754-skew/2,width:1.267,height:2.082,sill:.043,kind:'boarded',paint:oldOak})
  millLight(east,'low',-1.75-skew/2,1.673,1.027,.849)
  g.box(-width/2+.08,.807,(skew-depth)/2,.16,4.815,depth+skew,stone)
  for(const y of [-.086,2.54])g.box(0,y,-(depth+skew)/2,width-.308,.17,depth-skew,oak)
  g.block(0,-depth/2,width,depth)
  const wall=run(...g.survey(-width/2,-depth),-10815.02,4609.73)
  wall.box(0,.765,0,wall.w,3.75,1.67,stone)
  wall.box(0,2.724,0,wall.w+.121,.139,1.98,slates,0,0,-.219)
  wall.block(0,0,wall.w,1.67)
  const bank=store('race',[-10810.1,4609.36,-10812.3,4598.61],4.34,3.083,1.735)
  millLight(bank.front,'low',-2.57,1.542,1.126,1.077)
  millLight(bank.rear,'race-light',-.57,1.692,.766,.815)
  boarded(bank.front,'store',1.278,1.457,2.34)
  const wash=store('north',[-10812.15,4597.86,-10806.75,4598.35],4.213,2.447,1.607)
  boarded(wash.front,'gate',-.877,1.087,1.934)
  millLight(wash.front,'casement',1.167,1.416,.897,.793)
  const eastBarn=store('yard',[-10802.74,4601.64,-10794.66,4603.54],4.37,2.786,1.742)
  boarded(eastBarn.front,'left',-2.16,1.438,2.134)
  boarded(eastBarn.front,'right',1.937,1.847,2.286)
  cartLodge()
  const link=store('link',[-10782.24,4646.37,-10775.46,4646.31],3.584,2.064,1.05)
  boarded(link.front,'yard',-.97,1.163,1.763)
  const south=store('south',[-10780.85,4650.37,-10772.76,4650.07],3.976,2.486,1.24)
  boarded(south.front,'west',-2.21,.932,1.887)
  millLight(south.front,'window',1.253,1.274,.961,.819)
  const barn=store('east',[-10772.69,4645.82,-10772.1,4658.09],7.08,3.671,2.775)
  boarded(barn.front,'south',3.09,2.94,3.038)
  for(const k of sides){
    const end=barn.ends[k]
    millLight(end,'high',0,4.305,1.073,1.201)
    for(const j of sides)millLight(end,'low-'+j,j*1.738,1.836,.708,.871)
  }
}

function store(id,line,depth,eaves,rise){
  const f=run(...line)
  const range=streetRange({id:'newbridge/mill-'+id,period,source,depth,eaves,wall:stone,
    roof:{rise,cover:slates},gableEnds:sides,inferred:'Uses, roof material, doors and openings.'},f)
  range.front.course({y:eaves-.112,height:.163,depth:.126,material:oldOak})
  return range
}

function boarded(f,id,x,width,height){
  const sill=gradedSill(f,x,width,.055)
  f.door({id,x,width,height,sill,kind:'boarded',paint:oak,trim:oldOak,paired:width>1.35})
  for(const y of [sill+.231,sill+height-.244]){
    if(width>1.35)for(const k of sides)f.box(x+k*width*.251,y,.015,width*.46,.063,.058,iron)
    else f.box(x-width*.14,y,.015,width*.687,.063,.058,iron)
  }
  f.box(x,sill+height+.103,.029,width+.373,.162,.191,oldOak)
}

// The outer hip to the right in POX0650741 shelters a deep dark bay.
// Use the first of the stepped sheds for it. Carry each jack back to a
// real corner post and leave the cart floor accessible from the SW.
function cartLodge(){
  const f=run(-10789.23,4644.18,-10782.34,4644.216),width=f.w,depth=5.55,h=2.783
  const model=building(f,{id:'newbridge/cart-lodge',width,depth,eaves:h,wall:stone,
    roof:{rise:2.521,cover:slates},period,source,inferred:'Assignment of hip, width of cart bay, carpentry.'})
  const front=model.elevation('front',f,{base:-1.26})
  const rear=model.elevation('back',face(f,0,-depth,pi),{skin:true})
  millLight(rear,'fixed',-1.598,1.634,.915,.813)
  f.footprint(0,-depth/2,width,depth)
  rear.obstacle(0,-.12,width,.241)
  const right=width/2-.17,left=-right
  for(const x of [left,.259,right]){
    for(const z of [-.146,.19-depth]){
      f.box(x,.012,z,.376,.622,.381,dress)
      f.box(x,h/2+.097,z,.21,h-.332,.202,oldOak)
      f.obstacle(x,z,.339,.339)
      for(const k of sides){
        if(x===left&&k<0||x===right&&k>0)continue
        f.beam(x,h-.937,z,x+k*.923,h-.175,z,.137,oak)
      }
    }
    f.box(x,h-.146,-depth/2,.233,.248,depth-.14,oak)
  }
  for(const x of [left,right]){
    f.box(x,.461,-depth/2,.261,2.773,depth-.49,stone)
    f.box(x,2.22,-depth/2,.186,.84,depth-.49,oldOak)
    f.obstacle(x,-depth/2,.272,depth-.49)
  }
  f.box(0,h-.131,-.146,width+.057,.231,.206,oldOak)
  f.box((right+.259)/2,.695,-.128,right-.46,3.793,.182,stone)
  f.obstacle((right+.259)/2,-.118,right-.46,.219)
  // Back rail with turned pegs and a hanging line. The left bay
  // remains clear all the way back to the wall below it.
  f.box(-1.473,1.693,.203-depth,2.773,.177,.104,oak)
  for(let i=0;i<6;i++){
    const x=-2.621+i*.471
    f.cyl(x,1.721,.366-depth,.033,.04,.28,oldOak,7,0,pi/2-.163)
    f.cyl(x,1.742,.492-depth,.051,.044,.036,oldOak,7,0,pi/2-.163)
  }
  for(let j=0;j<3;j++)for(let i=0;i<16;i++){
    const line=a=>[-1.208+(.116+j*.017)*Math.cos(a),1.398+(.364+j*.013)*Math.sin(a),.301+j*.047-depth]
    f.beam(...line(i*pi/8),...line((i+1)*pi/8),.024,'#a48555')
  }
  front.part('cart',{kind:'passage',x:(left+.259)/2,y:1.187,width:.259-left-.221,height:2.374})
  roofPlanes(f,{wings:[{width:width+.41,depth:depth+.41,z:-depth/2,y:h-.076,rise:2.526,hip:2.874}],
    thickness:.143,colour:slates})
}

// Plot 139. The long wall returning into the distance is light above
// dark feet in POX0650741. Follow the mapped edge of the widening tail.
// Added returns, gates, use of the enclosed beds and species are choices.
function yard(scene){
  const earth={colour:'#907658',height:0,priority:21}
  parcel([[-10808,4640],[-10797,4650],[-10789,4658],[-10784,4660],[-10778,4653],
    [-10773,4651],[-10773,4643],[-10789,4639],[-10787,4611],[-10795,4610],
    [-10796,4599],[-10812,4595],[-10815,4612],[-10810,4624]],gravel)
  parcel([[-10788.3,4601.6],[-10764.6,4606.7],[-10765.7,4645.2],
    [-10776,4646.7],[-10782.3,4642.4],[-10789.23,4643.3]],lawn)
  path([[-10796.67,4637.4],[-10794,4641],[-10785,4654],[-10783,4662]],1.37,earth)
  path([[-10784.5,4654],[-10779.83,4654.8],[-10772.5,4655]],2.16,earth)
  path([[-10785.4,4653],[-10787.5,4647],[-10787.5,4642]],1.78,earth)
  path([[-10795,4641],[-10791,4636],[-10791.5,4625],[-10794,4623],
    [-10798.6,4625]],1.88,earth)
  path([[-10792,4625],[-10797.6,4617.11],[-10802,4616.8],[-10806.41,4615.72],[-10807.16,4607.6],[-10811,4603.2]],1.22,earth)
  parcel([[-10770.5,4737.6],[-10768,4733.9],[-10765,4732.7],[-10761.6,4736],
    [-10760,4742.5]],gravel)
  millGate(-10765,4734,4.47)
  wall([[-10767.13,4734.31],[-10769.65,4734.65],[-10773.43,4732.87]],.718)
  wall([[-10762.8,4733.71],[-10760.96,4733.4],[-10760.08,4730.42]],.717)
  // The outer hedge along the lower drive comes from valeBoundaries.
  // The inner edge of the orchard closes against the field to the east.
  laidHedge(scene,[[-10764.92,4603.23],[-10765.51,4623.33],[-10765.37,4645.47]],1.46,
    {management:'laid',species:{hawthorn:6,hazel:2,blackthorn:1}})
  wall([[-10807.78,4639.94],[-10805.74,4641.69],[-10795.22,4650.42],
    [-10789.85,4657.48],[-10788.7,4661.22]],.784,true)
  wall([[-10794.97,4602.92],[-10794.88,4614.29],[-10804.55,4615.06]],1.04)
  wall([[-10809.61,4615.64],[-10808.32,4615.52]],1.04)
  wall([[-10789.21,4638.86],[-10787.91,4624.11]],1.086)
  wall([[-10787.72,4620.8],[-10787.51,4601.57],[-10794.65,4600.01]],1.086)
  wall([[-10779.21,4662.21],[-10764.61,4660.37],[-10762.61,4673.18],
    [-10776.04,4674.89]],.921)
  garden(scene,earth)
}

function wall(points,height,bank=false){
  const stocks=['#ad9d84','#b6a78c','#c1b299']
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.65),length=f.w/n
    const top=x=>bank?height-f.datum+.16:height+groundLevel(f,x,0)
    for(let j=0;j<n;j++){
      const x=(j+.5)*length-f.w/2,L=top(x-length/2),R=top(x+length/2)
      const y=(L+R)/2,roll=Math.atan2(R-L,length),base=bank?-2.33-f.datum:groundLevel(f,x,0)-.61
      f.box(x,(base+y)/2,0,length+.02,y-base,.449,stone,0,roll)
      for(let k=0;k<4;k++){
        const u=(k-1.5)*length/4
        f.box(x+u,y+.061+u*Math.tan(roll),0,length/4-.008,.139,.525,stocks[(j*2+k)%3],0,roll)
      }
      if(bank)f.box(x,-.995-f.datum,0,length+.032,.393,.518,material('rubble','#827358'))
    }
    f.obstacle(0,0,f.w,.453)
  }
}

function millGate(a,b,width){
  const f=site(0,0,a,b,-.148)
  for(const k of sides){
    const x=k*width/2,h=groundLevel(f,x,0)
    f.box(x,h+.478,0,.445,1.891,.437,stone)
    f.box(x,h+1.42,0,.56,.113,.56,dress)
    f.box(x,h+1.504,0,.49,.074,.491,dress)
    f.obstacle(x,0,.457,.457)
  }
  const gate=face(f,-width/2+.259,-.129,1.914),length=width-.552
  const y=groundLevel(gate,0,0)
  for(const x of [0,length])gate.box(x,y+.694,0,.131,1.25,.114,oak)
  for(const h of [.197,.409,.656,.925,1.211])gate.box(length/2,y+h,0,length,.087,.069,'#877053')
  gate.beam(.039,y+.147,-.065,length-.079,y+1.21,-.065,.104,oak)
  for(const h of [.193,1.219]){
    gate.box(.314,y+h,.068,.744,.064,.042,iron)
    gate.cyl(-.025,y+h,.017,.042,.042,.157,iron,8)
  }
  gate.obstacle(length/2,0,length,.137)
}

function garden(scene,earth){
  const beds={colour:'#735842',height:.024,priority:22}
  parcel([[-10792.95,4604.15],[-10789.19,4604.45],[-10789.34,4614.25],[-10792.96,4613.96]],beds)
  // Only the enclosure is surveyed. Keep the planting below the
  // coping and leave one short bed fallow by the service wall.
  const g=run(-10791.16,4604.4,-10791.39,4614.01),draw=mouldings(g,90),blade=patch(g,90)
  const earthTone=new Color('#63472e'),leaves=['#799550','#6a8549','#7b974a'].map(x=>new Color(x))
  for(let row=0;row<5;row++){
    const z=-1.382+row*.673
    const point=(x,u,h)=>[x,groundLevel(g,x,z+u)+h,z+u]
    for(let j=0;j<16;j++){
      const x=-4.56+j*.562
      for(const k of sides)draw(earthTone,point(x,k*.224,-.011),point(x,0,.07),
        point(x+.562,0,.07),point(x+.562,k*.224,-.011))
      if(row===3||row===1&&j>12)continue
      const root=x+.266+.032*Math.sin(row+j*4.91),y=groundLevel(g,root,z)+.061
      const size=(.92+.166*Math.sin(j*1.12+row*7.36))*current.growth
      for(let i=0;i<6;i++){
        const a=i*2.4+j*1.16+row,c=Math.cos(a),s=Math.sin(a)
        const length=size*(.224-.021*i),h=(.139+.025*i)*size
        const section=(t,w,r)=>[-1,0,1].map(k=>{
          const u=length*t,v=k*size*w
          return [root+c*u-s*v,y+h*r+Math.abs(v)*.341,z+s*u+c*v]
        })
        blade(leaves[(row+i)%3],[section(0,.011,0),section(.55,.069,.793),section(.88,.061,1),
          section(1,.009,.849+i*.029)])
      }
    }
  }
  path([[-10792,4601.04],[-10793.65,4605],[-10793.54,4613.69]],.78,earth)
  path([[-10788,4622],[-10780,4624],[-10768,4626]],1.103,{...earth,colour:'#959456',height:.067})
  for(const [x,z,h] of [[-10782,4611,4.2],[-10777,4613,4.8],[-10771,4615,4.3],
    [-10782.8,4618,4.9],[-10776.5,4620,5.1],[-10770,4622,4.3],[-10777,4630,5.2],
    [-10771.2,4630.77,4.4],[-10784,4633,4.8],[-10770.9,4637.7,4.9]])gardenTree(scene,x,z,h)
  for(const p of [[-10800,4639.66,2.68],[-10776,4671,1.679],[-10783.38,4637.2,1.49],
    [-10789.99,4654.23,1.321],[-10776.21,4664.84,1.646],[-10761,4730.82,1.95]])shrub(scene,...p)
}
