import {manchesterFrame} from './manchesterFrame.js'
import {Color} from 'three'
import {downpipe,gutter} from '../architecture/roofs/rainwater.js'
import {mouldings} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {section} from '../architecture/profiles.js'
import {building} from '../architecture/building.js'
import {face,pi,pitch,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {gableFace} from '../architecture/gable.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {cuspedHead,piercedTracery,roundel} from '../architecture/gothic/tracery.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'

// Manchester College, 1901. HMC Design & History, chapel-historic-plan.jpg
// (longitudinal section): five pairs with alternating heads, then organ
// arch. Commons Harris Manchester south, from Mansfield Road and Harris-47:
// corner spurs, blind base to the street and the shorter court elevation.
// Diliff, Chapel Interior 1 & 2 (2015): five lights at each end, a large
// quatrefoil between two small ones, two painted registers below the cusps.
const source='HE 1046676, HMC Design & History (chapel section), Commons Harris-47, Harris Manchester south, Harris Manchester College from Mansfield Road, Chapel Interior 1 & 2 (Diliff)'
const wall=material('ashlar','#d1bb95'),dress=material('ashlar','#decaab'),edge='#ae987a'
const base=-1.4,roof=material('slate','#56545a')
const blue='#2a4988',ruby='#9b2749',green='#3a715d',silver='#b1b9ac',gold='#c39345'

// The jamb cut continues into the gable. Each foil gets its own splay,
// rebate and sheet of coloured glass, including the small upper spandrels.
function aperture(order,f,id,x,sill,layout,lights,paint){
  const {width,height,spring,rise}=layout
  f.opening({id,x,y:sill+height/2,width,height,kind:'tracery',lights,rise,bars:0},(_,wall)=>{
    const g=placed(f,x,0,0,sill)
    order.repeat(f,x,sill,0,['tracery',layout],h=>{
      piercedTracery(h,layout,{stone:dress,trim:wall,wall,pitch:.204})
    })
    // Opaque enamel details on the reflecting quarry glass.
    paint(stoneTrace(mouldings(g,175)))
  })
  order.label(f,{x,spring:sill+spring,width:width+.21,rise:rise+.11})
  f.box(x,sill-.108,.073,width+.35,.185,.26,edge)
}

function light(x,r,top,h,glass){
  return {mouth:[[x-r,.13],...cuspedHead(x,top-h,r,h,5),[x+r,.13]],glass,maxBevel:.024}
}
function foil(x,y,r,n,glass){
  return {mouth:roundel(x,y,r,n),glass,maxBevel:.021}
}

// Restrained exterior value of the stained glass. The nimbus and mantle
// read across the quarries while the smaller drawing is left unresolved.
function mantle(glaze,x,y,w,h,colour){
  const piece=(c,z,path)=>glaze.plane(new Color(c),z,path.map(([u,v])=>[x+w*u,y+h*v]))
  piece(colour,-.122,[[-.46,0],[-.33,.65],[-.43,.78],[0,.87],[.33,.78],[.46,.04],[.14,0],[-.07,.06]])
  piece(silver,-.118,[[-.4,.76],[.31,.63],[.14,.35],[.31,.06],[.08,.12],[-.1,.54]])
  glaze.plane(new Color(gold),-.122,roundel(x,y+.902*h,w*.211))
  glaze.plane(new Color('#a89286'),-.117,roundel(x,y+.896*h,w*.129))
}

// Draw the lower point of the trefoil down to the intersection of
// the supporting arches, keeping the two upper shoulders intact.
function pendant(x,y,r,tip,glass,lean=0){
  const path=roundel(x,y,r,3).map(([u,v])=>[u+lean*(v-y),v])
  const low=path.findIndex(([u,v])=>v<y&&Math.abs(u-x-lean*(v-y))<.000001)
  return {mouth:[tip,...path.slice(low+1),...path.slice(0,low)],glass,maxBevel:.017}
}

function greatWindow(order,f,east){
  const spring=5.03,rise=3.42,width=5.1,height=spring+rise
  const holes=[foil(0,6.94,1.103,4,blue)]
  for(const k of sides){
    holes.push(foil(k*1.51,6.33,.43,4,ruby))
    holes.push({mouth:[[k*.47,4.84],[k*.513,5.55],[k*.31,5.625]],maxBevel:.014,glass:silver})
    holes.push({mouth:[[k*1.48,5.15],[k*1.63,5.78],[k*1.31,5.78]],maxBevel:.014,glass:silver})
  }
  for(let i=-2;i<=2;i++){
    const x=i*.96
    holes.push(light(x,.42,4.96,.68,blue))
    holes.push(foil(x,i?5.453:5.372,i?.403:.316,3,i?green:ruby))
  }
  for(const k of sides){
    holes.push({mouth:[[k*.583,7.925],[k*1.098,7.502],[k*.892,7.507],[k*.686,7.686]],glass:blue,maxBevel:.018})
    holes.push({mouth:[[k*1.13,6.15],[k*.93,5.96],[k*.524,5.767],[k*.847,6.25]],glass:green,maxBevel:.015})
  }
  const colours=east?[silver,green,blue,blue,silver]:[ruby,blue,ruby,blue,ruby]
  aperture(order,f,'great-window',0,east?4.19:3.19,{spring,rise,width,height,holes},5,glaze=>{
    for(const k of sides){
      glaze.plane(new Color(ruby),-.12,roundel(k*1.51,6.33,.294,4))
      for(const [x,y] of [[0,6.94+k*.69],[k*.69,6.94]])
        glaze.plane(new Color(east?blue:ruby),-.12,roundel(x,y,.356,4))
    }
    glaze.plane(new Color(gold),-.12,roundel(0,6.94,.237,6))
    for(let i=-2;i<=2;i++){
      const x=i*.96
      mantle(glaze,x,2.31,.69,1.81,colours[i+2])
      mantle(glaze,x,east?.84:.24,.63,east?.92:1.71,i%2?green:ruby)
      if(east)glaze.plane(new Color(gold),-.122,roundel(x,.49,.244,4))
      glaze.plane(new Color(silver),-.122,[[x-.36,1.98],[x-.36,2.21],[x+.36,2.21],[x+.36,1.98]])
    }
  })
}

// The two end planes own the triangular infill. Shorten both side skins
// to the back of their corner stones to keep the returns off the cuts.
function range(p,id,width,depth,eaves,rise,inferred){
  const model=building(p,{id:'manchester/'+id,width,depth,eaves,base,wall,period:1901,source,inferred})
  p.block(0,-depth/2,width,depth)
  const a=face(p,0,-depth/2,pi/2)
  pitch(a,0,eaves,0,depth-.23,width,rise,roof,wall,[])
  const end=(name,g)=>model.elevation(name,gableFace(g,{base,width,eaves,rise,wall}),{top:eaves+rise})
  const side=(name,k)=>model.elevation(name,face(a,0,k*width/2,k>0?0:pi),{skin:true,width:depth-2*facingDepth})
  const front=end('east',face(p,0,0)),back=end('west',face(p,0,-depth,pi))
  for(const f of [front,back]){
    f.part('coping',{kind:'coping',x:0,y:eaves+rise/2,width,height:rise+.26})
    for(const k of sides)f.beam(k*width/2,eaves+.08,-.08,0,eaves+rise+.09,-.08,.257,edge)
  }
  return {front,back,north:side('north',1),south:side('south',-1)}
}

// Measured from the 13 ft dimension in the college section, one pair
// occupies about 3.1 m. The two forms of the head alternate A B A B A.
// The Creation series fills the three pairs clear of the stair opposite.
function pair(order,f,x,i,north){
  const spring=4.46,rise=1.32,height=spring+rise,width=1.97
  const holes=sides.map(k=>light(k*.444,.374,4.24,.54,blue))
  if(i%2){
    holes.push(foil(0,5.27,.246,4,silver))
    for(const k of sides)holes.push(pendant(k*.338,4.794,.291,[k*.106,4.209],ruby,k*.18))
  }else{
    holes.push(pendant(0,5.02,.447,[0,4.336],silver))
    for(const k of sides)holes.push(foil(k*.611,4.6,.16,3,blue))
  }
  aperture(order,f,(north?'creation-':'garden-')+(i+1),x,3.34,{spring,rise,height,width,holes},2,glaze=>{
    for(const k of sides){
      const u=.444*k
      mantle(glaze,u,.74,.65,2.81,north?blue:(i%2?green:ruby))
      if(north)glaze.plane(new Color('#778889'),-.116,roundel(u,2.51,.182))
      glaze.plane(new Color(silver),-.122,[[u-.316,.36],[u-.316,.65],[u+.316,.65],[u+.316,.36]])
    }
  })
}

function piers(order,f,axes,projection=.82){
  order.buttresses(f,{axes,base,stages:[
    {top:2.45,width:.747,depth:projection},
    {top:6.72,width:.677,depth:projection*.95,weather:.42},
    {top:9.17,width:.618,depth:projection*.72,weather:.91},
    {top:9.42,width:.584,depth:.26,weather:.14}
  ]})
}

function flank(order,f,north){
  const sign=north?1:-1
  // Seat the first exposed northern pair beyond the east stair wall
  // (8.40 m from the road). Keep its axis and the next two opposite
  // the corresponding garden pair, allowing for the splayed reveals.
  const station=i=>sign*(3.55+i*3.14-12.525)
  const start=north?2:0
  const axes=[]
  for(let i=start;i<5;i++){
    pair(order,f,station(i),i,north)
    if(i>start)axes.push(station(i-.5))
  }
  axes.push(station(4.5))
  if(north){
    // Miriam and David face the organ. HMC dates both to 1900.
    for(const [id,x] of [['miriam',7.5],['david',10.44]]){
      order.window(f,{id,x,sill:4.58,width:1.05,height:3.91,rise:.79,
        design:{lights:[{rise:.61,cusps:5}]},glass:silver})
      order.label(f,{x,spring:7.7,width:1.24,rise:.88})
    }
    axes.push(9.03,12.125)
  }else axes.unshift(12.125)
  piers(order,f,axes)
  const left=north?-4.115:-6.225,right=f.w/2
  for(const [y,d,h] of [[.64,.24,.29],[2.35,.19,.14],[10.54,.24,.21],[10.726,.34,.14]])
    f.box((left+right)/2,y,.066,right-left,h,d,edge)
  gutter(f,{path:[[left,10.82,.139],[right,10.82,.139]]})
  for(const i of [2.5,4.5]){
    const x=station(i)+.53*sign
    downpipe(f,{path:[[x,10.46,.178],[x,9.96,.178],[x,9.74,.116],[x,2.68,.116],
      [x,2.53,.237],[x,.15,.237],[x,.069,.34]]})
  }
}

function gable(order,f,east){
  greatWindow(order,f,east)
  piers(order,f,[-4.86,4.86],east?.76:.59)
  for(const k of sides){
    const x=k*4.86
    f.box(x,10.064,.113,.59,1.31,.52,wall)
    f.gable(x,10.71,.113,.54,.592,.61,edge,pi/2)
  }
  const y=16.65
  f.part('cross',{kind:'finial',x:0,y:y+.69,width:.89,height:1.45})
  f.cyl(0,y+.15,-.067,.212,.141,.43,edge,8)
  f.cyl(0,y+.453,-.067,.158,.158,.251,dress,8)
  f.box(0,y+.871,-.067,.139,1.134,.165,edge)
  f.box(0,y+1.051,-.067,.879,.139,.165,edge)
  for(let i=0;i<12;i++){
    const at=t=>[.273*Math.sin(t*pi/6),y+1.051+.273*Math.cos(t*pi/6),-.067]
    f.beam(...at(i),...at(i+1),.072,edge)
  }
  if(!east){
    f.box(0,2.36,.061,9.22,.182,.294,edge)
    return
  }
  // A battered foot, plain staining field and corbel table under the
  // street sill. The four receding beds meet the adjacent range at 1.87.
  const draw=mouldings(f,850),weathering=new Color(edge)
  const bed=(height,profile)=>section([[-4.54,height],[4.54,height]],profile,(...q)=>draw(weathering,...q))
  // The projecting ground roll turns around the two corner spurs.
  // Its centre section meets the vestibule's .54 m weathering line.
  const roll=[[-5.252,0],[-5.252,.779],[-4.468,.779],[-4.468,.47],
    [4.468,.47],[4.468,.779],[5.252,.779],[5.252,0]]
  course(f,weathering,roll.map(([x,z])=>[x,.68,z]),
    [[-.02,-1.67],[0,-1.67],[0,-.13],[.07,-.09],[.07,0],[-.02,.04]])
  f.obstacle(0,.235,8.98,.47)
  for(let i=0;i<4;i++){
    const z=.54-.133*i
    bed(.68+.296*i,[[0,z],[.036,z],[.296,z-.133]])
  }
  bed(1.864,[[0,.015],[.08,-.012]])
  bed(3.19,[[0,-.017],[0,.234],[.087,.31],[.184,.31],[.662,.047],[.75,.105],[.809,.105],[.85,-.01]])
  for(let i=-24;i<=24;i++)f.box(i*.182,3.369,.31,.137,.128,.199,dress)
}

function organ(order,p){
  // The OS projection south of the communion end aligns with the
  // organ arch. Retain the earlier model's external door on the garden.
  const g=face(p,-19.975,-18.75)
  const {front,back,south}=range(g,'vestry',4.83,6.30,6.42,2.85,
    'Garden door, rear light, pitch and fittings inferred from the chapel.')
  order.window(front,{id:'organ',x:0,sill:1.71,width:2.35,height:3.68,rise:1.08,
    design:{lights:[{rise:.43,cusps:3},{rise:.51,cusps:3},{rise:.43,cusps:3}]},glass:blue})
  order.label(front,{spring:4.31,width:2.51,rise:1.16})
  back.opening({id:'lane',x:0,y:3.86,width:1.53,height:2.67,rise:.81,kind:'pointed',lights:2,bars:0})
  south.door({id:'vestry-door',x:0,sill:.16,width:1.23,height:2.42,paint:'#564032',trim:dress})
  south.box(0,.047,.157,1.58,.21,.381,edge)
  south.box(0,6.23,.043,6.26,.21,.246,edge)
}

export function manchesterChapel(lots){
  const p=manchesterFrame(lots)
  const g=face(p,-12.32,0),order=gothicOrder(g,{stone:wall,trim:dress,edge,style:'decorated'})
  const {front,back,north,south}=range(g,'chapel',10.48,25.05,10.87,5.68,
    'End light proportions, organ and stair junction, staged pier dimensions, exterior colour and figure detail estimated.')
  gable(order,front,true)
  gable(order,back,false)
  flank(order,north,true)
  flank(order,south,false)
  organ(order,p)
  order.finish()
}
