import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {run,face,pitch,groundLevel,pi,sides,slate,iron} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {cuspedHead} from '../../architecture/gothic/tracery.js'
import {gothicOrder} from '../../architecture/gothic/orders.js'
import {mouldings} from '../../architecture/nearby.js'
import {shield} from '../../architecture/ornament/sculpture.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {gardenWall} from '../west/newRoadEdges.js'
import {parcel,gravel} from '../../landscape/cover.js'

// HE 1323171, New College School, A History pp.34–35 (NC 9297,
// NC 623), Oxford Heritage Walks III pp.35–36. Check the four lower
// lights, three upper, forked heads and transoms in Street View,
// June 2022 uKhs4H94_OITpjqInG3RVw. Teaching moved in 1903.
const wall=material('ashlar','#bda988'),dress=material('ashlar','#ccba98')
const stone=reliefColour('#c4af8c','ashlar'),edge=reliefColour('#dfcbaa','ashlar')
const dark=reliefColour('#39434a','ashlar')
const cope=stockSection('school-gable',[
  [-.5,-.32],[-.45,-.32],[-.45,-.5],[.29,-.5],[.29,-.375],[.34,-.33],
  [.431,-.29],[.452,-.13],[.5,-.13],[.5,.35],[.43,.5],[-.5,.5]
])(dress)

// The narrow upper light branches below a separate inverted eye.
// Carry the bevel through both sides of the fork to the glazing rebate.
function tracery(f,n,w,h){
  const frame=stoneTrace(mouldings(f,380)),glass=stoneTrace(glassFaces(f,381))
  const step=(w-.082)/n,r=step/2-.054,transom=h-.968
  const outside=[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]],lights=[]
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    const left=x-r,right=x+r
    const head=cuspedHead(x,h-.605,r,.389)
    lights.push([[left,.057],[left,transom-.064],[right,transom-.064],[right,.057]],
      [[left,transom+.064],...head,[right,transom+.064]])
    for(const k of sides){
      const u=x+k*r
      lights.push([[u,h-.304],[u,h-.057],[x+k*.068,h-.057],[x+k*.179,h-.182]])
    }
    const mid=transom/2
    f.box(x,mid,-.118,.028,transom-.083,.042,iron)
    for(const y of [mid,transom-.132]){
      f.box(x,y,-.097,r*2,.023,.025,iron)
      f.box(x,y,-.079,.046,.038,.022,iron)
      f.cyl(x,y,-.063,.008,.008,.011,iron,8,0,pi/2)
    }
  }
  frame.plane(stone,.018,outside,lights)
  for(const opening of lights){
    const bevel=insetContour(opening,.023),seat=insetContour(opening,.033)
    frame.bevel(edge,opening,.018,bevel,-.017)
    frame.bevel(stone,bevel,-.017,bevel,-.073)
    frame.bevel(edge,bevel,-.073,seat,-.09)
    frame.bevel(stone,seat,-.09,seat,-.139)
    glass.plane(dark,-.138,seat)
  }
  f.box(0,transom-.034,.028,w,.043,.081,cope)
  f.box(0,-.074,.048,w+.254,.148,.318,cope)
}

function light(order,f,id,x,sill,n,height){
  const width=n===4?4.02:2.819
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',lights:n,rise:0,bars:1},()=>{
    tracery(placed(f,x,0,0,sill),n,width,height)
  })
  order.label(f,{x,spring:sill+height+.036,width:width+.106,drop:.298})
}

function gable(f,w,y,h){
  const rake=Math.atan2(h,w/2),span=Math.hypot(w/2,h)
  const count=Math.ceil(span/.72)
  for(const k of sides){
    f.box(k*(w/2-.056),y-.107,0,.365,.336,.494,cope)
    for(let j=0;j<count;j++){
      const t=(j+.5)/count
      f.box(k*t*w/2,y+h*(1-t)+.067,.02,span/count-.006,.193,.399,cope,0,-k*rake)
    }
  }
  f.box(0,y+h+.072,.02,.186,.217,.414,cope)
}

// Two chevrons between three roses. The relief and the petals are
// reconstructed, including the little drilled centre of each rose.
function arms(f){
  shield(f,{y:8.878,z:.035,size:.812,colour:'#d2c1a1',charge:g=>{
    for(const y of [-.139,.012])g.slab([[-.391,y+.049],[0,y+.216],[.391,y+.049],
      [.391,y-.044],[0,y+.121],[-.391,y-.044]],0,.038,.008)
    for(const [x,y] of [[-.24,.322],[.24,.322],[0,-.253]]){
      const rose=g.child(x,y,.028,.102)
      for(let i=0;i<5;i++)rose.child(0,0,0,1,i*2*pi/5).oval(0,.59,0,.39,.44,.193)
      rose.oval(0,0,.146,.286,.286,.178)
    }
  }})
}

export function school(){
  const f=run(622.02,35.57,629.43,36.31),depth=12.3,width=f.w,eaves=7.54,base=-1.17
  const model=building(f,{id:'new-college/lane/school',width,depth,eaves,base,period:1914,wall,
    source:'HE 1323171. Shire, New College School, A History pp.34–35. OS north. Street View June 2022.',
    inferred:'Return and rear light spacing, kneeler profiles, glazing bars and heraldic carving.'})
  const order=gothicOrder(f)
  f.box(0,(base+eaves)/2,-depth/2,width-.32,eaves-base,depth-.32,wall)
  f.block(0,-depth/2,width,depth)
  const positions=[-3.6,0,3.6]
  pitch(face(f,0,-depth/2,pi/2),0,eaves,0,depth,width,3.27,slate,wall,sides,[],
    positions.map(x=>({x,z:0,width:width+.23,depth:2.982,rise:1.486,y:eaves+.073,yaw:pi/2})))
  for(const k of sides){
    const g=model.elevation(k>0?'lane':'yard',k>0?f:face(f,0,-depth,pi),{skin:true})
    light(order,g,'lower',0,.681,4,3.34)
    light(order,g,'upper',0,4.722,3,2.445)
    gable(g,width,eaves,3.27)
    if(k>0)arms(g)
    g.course({y:3.98,height:.089,z:.028,depth:.139,material:dress})
    const a=face(f,k*width/2,-depth/2,k*pi/2)
    const side=model.elevation(k<0?'passage':'garden',a,{width:depth-.32,skin:true})
    for(const [i,x] of positions.entries()){
      a.gable(x,eaves,-.11,.22,1.46,2.982,wall,pi/2)
      gable(face(a,x,0),2.982,eaves,1.46)
      light(order,side,'upper-'+i,x,4.722,3,2.445)
      if(!i&&k<0)side.door({id:'entry',x,sill:.14,width:1.08,height:2.26,kind:'boarded'})
      else light(order,side,'lower-'+i,x,.762,3,3.17)
    }
    eavesGutter(a,depth,eaves-.073)
    for(const x of [-5.65,5.65])fallPipe(a,x,eaves-.073,groundLevel(a,x))
  }
  order.finish()
  gardenWall([[621.95,36.42],[629.42,37.16]],.117,{width:.245,rails:1.21})
  parcel([[621.95,36.42],[629.42,37.16],[629.47,36.08],[622,35.4]],gravel)
}
