import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {palaceWindow,palaceOculus} from './blenheimWindows.js'

// The 1912 plan and heights follow the main range. The Water Terraces
// elevation shows the three projecting aprons, wedge keys and open slots
// between the lantern arches and diagonal piers. Check the spacing against
// the south front, where both end pavilions show the same arrangement.
const source='NHLE 1052912; OS 25-inch plot 59; Wikimedia Commons, Blenheim Palace Water Terraces and south facade (Oct 2016), North Gate (2014).'
const wall=material('ashlar','#c9b28a'),dress=material('ashlar','#dbc79e')
const stone=new Color(wall.tint),trim=new Color(dress.tint)
const half=5.8,lantern=4.07,top=17.94,wingTop=14.16
const plinth=profile(-.015).projection(.226).fillet(.129).weather(.077,.068).fillet(.087).points
const corona=profile(-.026).projection(.223).fillet(.076).ovolo(.179,.138)
  .projection(.323).fillet(.224).projection(.131).fillet(.081).weather(.192,.112).points
const impost=profile(-.016).projection(.087).fillet(.05).line(.091,.082).fillet(.087).points

// The ball is cupped in a collar of leaves. Retain its outsize coronet
// beyond the range at which the individual points can be distinguished.
function trophy(f,distant=false){
  const steps=distant?8:12,range=380
  const shaft=distant?[[0,.8],[.6,.47],[1.14,.6],[1.62,.32],[2.8,.24],[3.45,.33]]:
    [[0,.82],[.16,.82],[.23,.64],[.54,.58],[.61,.68],[.74,.68],[.81,.37],
     [.87,.56],[1.02,.57],[1.43,.34],[1.61,.29],[2.67,.23],[2.76,.29],[2.89,.25],
     [3.2,.28],[3.26,.38],[3.37,.39]]
  revolve(f,stone,shaft,{steps,range,caps:true})
  revolve(f,trim,Array.from({length:distant?7:11},(_,i)=>{
    const t=(i/(distant?6:10)-.5)*pi*.96
    return [2.09+.656*Math.sin(t),.63*Math.cos(t)]
  }),{steps,range})
  if(distant)return
  for(let i=0;i<8;i++){
    const a=i*pi/4,x=Math.sin(a),z=Math.cos(a)
    revolve(f,trim,[[.97,.088],[1.24,.173],[1.48,.123],[1.59,.012]],
      {range,steps:5,x:.431*x,z:.431*z})
    revolve(f,trim,[[3.34,.069],[3.49,.048],[3.59,.096],[3.66,.024]],
      {range,steps:5,x:.334*x,z:.334*z,caps:true})
  }
}

function arcade(a){
  const base=18.47,spring=21.04,r=.61,depth=1.02
  const cut=openingContour({width:r*2,sill:base,head:spring+r,rise:r,steps:7})
  wallOpening(a,{base,width:4.08,top:22.76,depth,front:stone,back:stone,lining:stone,
    layers:[{depth:0,cut},{depth,cut}],range:1500})
  const draw=mouldings(a,640)
  section(archPath(0,spring,r,r,false,7),[[0,-.01],[0,.087],[.146,.087],[.146,-.01]],
    (...p)=>draw(trim,...p))
}

function crown(f){
  const a=face(f,0,lantern-half)
  f.part('lantern',{kind:'arcade',x:0,y:20.615,z:lantern-half-.51,width:4.08,height:4.29,depth:1.02})
  const piers=[]
  for(const side of sides){
    const x=1.373*side
    a.box(x,20.61,.146,1.15,4.32,.326,wall)
    a.box(x,18.73,.236,1.32,.51,.49,dress)
    piers.push(f.part(side>0?'right-pier':'left-pier',{kind:'pier',x,y:20.61,z:lantern-half+.146,width:1.15,height:4.32,depth:.326}))
  }
  const edge=piers[1].x+piers[1].width/2
  f.moulding({y:22.54,from:-edge,to:edge,z:lantern-half,profile:impost,colour:dress,
    around:piers,range:950})
  // Each face owns the corner on the right. The pier is square on
  // the diagonal and has daylight to either side of the central arch.
  const corner=face(f,lantern,lantern-half,pi/4)
  for(const [y,w,h,colour] of [[18.67,1.85,.49,dress],[20.66,1.57,3.68,wall],
      [22.56,1.79,.21,dress],[22.88,1.91,.48,wall],[23.19,2.16,.17,dress],[23.43,2.28,.31,dress]])
    corner.box(0,y,0,w,h,w,colour)
  f.part('coronet',{kind:'finial',x:lantern,y:25.4,z:lantern-half,width:1.64,height:3.66,depth:1.64})
}

function elevation(f,exposed,abutment,wingEnd){
  const ends={from:-half,to:half,mitres:[1,1]}
  const stopAt=abutment?[abutment]:[]
  if(exposed){
    for(const [i,x] of [-2.93,0,2.93].entries()){
      const id='bay-'+(i+1)
      palaceOculus(f,x,1.18,.418,id+'-roundel')
      palaceWindow(f,x,4.86,1.35,3.89,true,id+'-lower','tower')
      palaceWindow(f,x,11.95,1.35,3.89,true,id+'-upper','tower')
      f.box(x,9.095,.106,1.54,1.285,.246,wall)
      f.box(x,8.49,.112,1.58,.101,.258,dress)
    }
  }
  // Carry the bed joints to the abutting wings. The recessed beds stop
  // at the sash reveals and continue on the far side of the same opening.
  // On the library side only the outer end turns. Above the wing roof
  // the last two courses and the cornice wrap all four corners.
  const lower={...ends,stopAt,mitres:wingEnd>0?[1,0]:wingEnd<0?[0,1]:ends.mitres}
  if(exposed||abutment){
    f.moulding({...lower,y:2.125,profile:plinth,colour:dress})
    f.moulding({...lower,y:6.775,profile:impost,colour:dress,clearance:exposed?.16:0})
  }
  for(let i=0;i<22;i++){
    const y=2.453+.586*i,above=y>=wingTop
    if(!above&&!exposed&&!abutment)continue
    if(y<6.99&&y+.55>6.775)continue
    f.moulding({...(above?ends:lower),y,clearance:exposed?.064:0,
      profile:[[-.01,0],[.031,.024],[.031,.532],[-.01,.556]],colour:wall,range:185})
  }
  // A projecting cornice on all four elevations, including the faces
  // that rise directly from the adjacent range roofs.
  f.moulding({...ends,y:15.69,profile:plinth,colour:dress})
  f.moulding({...ends,y:17.29,profile:corona,colour:dress,range:1500})
  f.moulding({...ends,y:16.76,profile:impost,colour:dress})
  for(let i=-5;i<=5;i++){
    const x=i*1.012
    f.box(x,16.84,.224,.498,.82,.53,wall)
    f.box(x,17.19,.292,.584,.19,.65,dress)
    for(const k of sides)f.box(x+k*.16,16.8,.486,.067,.539,.069,dress)
  }
  crown(f)
}

export function palaceTower(p,k,n){
  const id='blenheim/tower-'+(n<0?'n':'s')+(k<0?'w':'e')
  const width=2*half,core=width-2*facingDepth,base=-1.7
  const model=building(face(p,0,half),{id,period:1912,source,wall,width,depth:width,base,eaves:top,
    inferred:'Hidden wall faces, projection depths, lantern orders and coronet carving.'})
  p.block(0,0,width,width)
  p.box(0,(top+base)/2,0,core,top-base,core,wall)
  p.box(0,18.18,0,11.41,.62,11.41,wall)
  p.box(0,23.081,0,8.56,.68,8.56,wall)
  p.box(0,23.483,0,8.94,.17,8.94,dress)
  p.box(0,23.63,0,8.33,.154,8.33,material('lead','#66676a'))
  const placements=[],arches=[]
  for(const [i,name] of ['south','east','north','west'].entries()){
    const f=model.elevation(name,face(face(p,0,0,i*pi/2),0,half),{width:i%2?core:width,skin:true})
    const exposed=i===(n>0?0:2)||i===(k>0?1:3)
    let abutment
    if(!exposed&&i%2){
      const span=n>0?8.17:6.66
      abutment=f.part('wing',{kind:'abutment',x:k*n*(span/2-half),y:(base+wingTop)/2,width:span,height:wingTop-base})
    }
    elevation(f,exposed,abutment,i===1?n:i===3?-n:0)
    arches.push({x:[0,lantern,0,-lantern][i],z:[lantern,0,-lantern,0][i],yaw:i*pi/2})
    placements.push({x:i<2?lantern:-lantern,z:i===1||i===2?-lantern:lantern,y:23.564})
  }
  repeatRelief(p,arches,arcade)
  repeatRelief(p,placements,trophy,f=>trophy(f,true))
}
