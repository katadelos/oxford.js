import {layFlag} from '../../survey/streetProfile.js'
import {world,angle} from '../../survey/southRoads.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,run,sides,pi,stack,pitch,gradedSill,groundLevel} from '../../architecture/range.js'
import {sash,storeyLight} from '../../architecture/streetHouse.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {Color} from 'three'
import {stockSection} from '../../architecture/geometry/stock.js'
import {facingDepth} from '../../core/facade.js'
import {casing,ledge} from './highDressings.js'
import {crown} from './marketJoinery.js'

// Oxford History 19–20, 21, 22, occupier tables for 1907 (Druce still
// opposite). Taylor's lodgings over the robe makers linked 20 to 21.
// Retain separate shells and the small rise in the parapet. The 2018
// and 2025 photos show 4 + 2 + 2 axes, with the second-floor consoles
// confined to the four-window house. Only 22 drops to a paired dormer.
const paint='#e7dfcd',slate='#555963',brick=material('brick','#a46750')
const houses=[
  {id:'high-street/19-20',to:[513.25,269.88],depth:7.13,eaves:12.84,tint:'#cda89e',bays:4,
    rows:[[5.074,2.397,1.106],[8.024,1.916,1.099],[11.162,1.205,.961]],
    shops:[{id:'shop-19',width:3.74,name:'L. E. FRENCH',number:19,tint:'#523638',trade:'hats',entry:-1,awning:true},
      {id:'shop-20',name:'SHEPPERD BROTHERS',number:20,tint:'#303433',trade:'robes',entry:1,style:'oak',lights:3}]},
  {id:'high-street/21',to:[517.86,268.74],depth:13.74,eaves:13.16,tint:'#d3c4a7',bays:2,
    rows:[[5.031,2.08,1.044],[8.229,1.806,1.038],[11.364,1.198,.953]],
    shops:[{id:'shop-21',name:'ROBE MAKERS',number:21,tint:'#303433',trade:'robes',style:'oak',entry:0}]},
  {id:'high-street/22',to:[522.9,267.48],depth:13.96,eaves:10.05,tint:'#d7c9ae',bays:2,coatDepth:.047,
    rows:[[5.214,2.025,1.094],[8.349,1.749,1.071]],
    shops:[{id:'shop-22',name:'E. BASSETT',number:22,tint:'#43534a',trade:'barber',entry:-1,awning:true}]}
]
export const churchHouseIds=houses.map(p=>p.id)

export function churchShops(only){
  for(const [i,house] of houses.entries()){
    if(only&&house.id!==only)continue
    const {depth:d,eaves:h,rows,bays,shops}=house,wall=material('render',house.tint)
    const s=run(...(i?houses[i-1].to:[503.1,272.4]),...house.to),w=s.w
    const b=building(s,{...house,period:1907,width:w,wall,base:-.86,roof:{kind:i===2?'mansard':'pitched',rise:i===2?2.48:1.69},
      source:'OS 25-inch city sheet. Oxford History, High 19–22, Salter widths, occupier tables and upper elevations in 2018 and 2025.',
      inferred:'Shop joinery, paint, back rooms, stack sections and yard gate.'})
    const side=i?0:facingDepth
    s.box(side/2,(h-.86)/2,-d/2,w-side,h+.86,d-2*facingDepth,wall)
    s.block(0,-d/2,w,d)
    const f=b.elevation('front',s,{skin:true})
    const finish=face(f,0,house.coatDepth??.022)
    const rear=b.elevation('rear',face(s,0,-d,pi),{skin:true,wall:brick})
    for(const [j,[y,height,width]] of rows.entries()){
      for(let k=0;k<bays;k++){
        const x=w*((k+.5)/bays-.5)
        storeyLight(f,j,k,{...sash,x,y,width,height})
        if(j<2||i)casing(finish,x,y,width,height,{colour:paint,hood:!!i&&!j,brackets:!i&&j===1})
        if(i||j===2)storeyLight(rear,j,k,{...sash,x,y,width:.968,height:height*.848,lights:2})
      }
    }
    let edge=-w/2
    for(const spec of shops){
      const width=spec.width??w/2-edge
      const x=edge+width/2
      f.shop({...spec,x,width,awning:false})
      if(spec.awning)shopBlind(f,{id:spec.id+'-blind',width:width-.212,x,tint:spec.tint,
        head:[3.048,.81],rail:[2.817,1.923],drop:.134})
      edge+=width
    }
    ledge(f,0,h-.337,w+.114,paint,true)
    if(i!==2){
      f.box(0,h+.346,-.114,w,.743,.303,wall)
      f.box(0,h+.739,-.109,w+.05,.092,.385,'#787773')
      const n=Math.round(w/.132)
      for(let k=0;k<n;k++)f.box(w*((k+.5)/n-.5),h-.365,.142,.072,.141,.158,paint)
      if(i)roofPlanes(s,{wings:[{width:d,depth:w,z:-d/2,y:h,rise:1.69,hip:1.93,yaw:pi/2}],colour:slate,thickness:.102})
      else pitch(s,0,h,-d/2,w,d,1.69,slate,wall)
    }else{
      bassettRoof(b,f,h,w,d)
      const r=w/2
      roofPlanes(s,{faces:[[[-r,h+2.48,-5.975],[r,h+2.48,-5.975],[r,h,-d],[-r,h,-d]]],colour:slate,thickness:.095})
      f.box(0,h+.102,-.035,w,.263,.322,apron(material('lead','#777977')))
      downpipe(f,{path:[[r-.081,h-.361,.101],[r-.081,3.822,.101],[r-.081,3.617,.336]]})
    }
    for(const x of i?[w/2-.439]:[0,w/2-.464])stack(face(s,x,-d/2,pi/2),0,h+(i===2?2.241:1.054),0,3,brick)
    gutter(rear,{path:[[-w/2,h,0],[w/2,h,0]]})
    if(i){
      rear.door({id:'yard-door',x:-1.073,width:.946,height:2.049,sill:gradedSill(rear,-1.073,.946),paint:'#564236'})
      rear.opening({...sash,id:'service',x:1.062,y:1.651,width:1.06,height:1.293})
      downpipe(rear,{path:[[0,h-.26,.149],[0,.247,.149],[0,.109,.263]]})
    }else churchPassage(s,b,w,d,h)
  }
}

// Narrow strip east of the churchyard partition on the OS city sheet.
// Its outer gate is shown open against the jambs. The lower return
// behind French carries the rooms backing the two shops.
function churchPassage(s,b,w,d,h){
  const side=b.elevation('churchyard',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true})
  for(const [i,y] of [5.16,8.232,11.235].entries())
    side.opening({...sash,id:'stair-'+i,x:-1.696,y,width:.924,height:i===2?1.095:1.655})
  side.door({id:'lodgings',x:1.971,width:1.056,height:2.258,sill:gradedSill(side,1.971,1.056),
    paint:'#413528',fanlight:'square',fanHeight:.449})
  ledge(side,0,h-.336,d,paint,true)
  const path=face(s,-w/2-1.12,-.035)
  const route=[path.survey(0,.841),path.survey(0,-13.372)]
  for(let i=0;i<16;i++){
    const z=.396-i*.885
    for(const k of sides){
      const x=k*.506
      const top=groundLevel(path,x,z)+.041
      path.box(x,(top-.42)/2,z,1.004,top+.42,.879,'#ada596')
    }
    layFlag(...world(...path.survey(0,z)),path.yaw-angle,2.022,.885,0,route)
  }
  const g=retain(path,'church-yard-gate')
  for(const k of sides){
    const x=k*.896
    g.box(x,1.112,-.145,.119,2.525,.119,'#393932')
    g.ball(x,2.414,-.145,.084,.102,.084,'#393932')
    g.box(k*.986,1.106,-.145,.176,2.448,.137,'#393932')
    for(const y of [.221,1.806])g.box(x,y,-.595,.064,.055,.943,'#383833')
    for(let j=0;j<7;j++)g.cyl(x,1.038,-.22-j*.121,.017,.017,1.951,'#393932',6)
    g.obstacle(x,-.576,.124,1.02)
  }
  const length=6.38,t=face(s,0,-d),top=7.153
  t.box(0,(top-.86)/2,-(length-facingDepth)/2,w,top+.86,length-facingDepth,brick)
  t.block(0,-length/2,w,length)
  pitch(t,0,top,-length/2,w,length,1.456,slate,brick)
  const back=b.elevation('workrooms',face(t,0,-length,pi),{width:w,top,wall:brick,skin:true})
  for(const [i,x] of [-3.92,-1.28,1.28,3.92].entries()){
    back.opening({...sash,id:'upper-'+i,x,y:5.094,width:1.056,height:1.633})
    if(!i)back.door({id:'delivery',x,width:1.357,height:2.291,sill:gradedSill(back,x,1.357),paired:true,paint:'#524131'})
    else back.opening({...sash,id:'lower-'+i,x,y:1.807,width:1.162,height:1.536})
  }
  gutter(back,{path:[[-w/2,top,0],[w/2,top,0]]})
}

// No.22, Oxford History photograph 2018. The lime joint at No.21,
// folded apron and narrow lead cheeks frame the paired dormer. Depth
// of the coat and the hidden stepped flashings are estimates.
const apron=stockSection('bassett-apron',[[-.5,-.5],[.46,-.5],[.5,-.43],
  [.4,-.37],[.4,.27],[.49,.32],[.49,.41],[.23,.5],[-.5,.5]])
function bassettRoof(model,f,h,w,d){
  const slate='#555963',lead='#797c79',r=w/2,b=1.018,y=h+1.81
  const faces=[[[-r,y,-.807],[r,y,-.807],[r,h+2.48,-5.975],[-r,h+2.48,-5.975]]]
  for(const k of sides){
    const l=k<0?-r:b,u=k<0?-b:r
    faces.push([[l,h+.09,.012],[u,h+.09,.012],[u,y,-.807],[l,y,-.807]])
    f.box(k*.996,h+.936,-.443,.103,1.733,.874,lead)
    const end=k<0?13.74:11.95
    const path=[[.012,h+.09],[-.807,y],[-5.975,h+2.48],[-end,h+2.48*(d-end)/(d-5.975)]]
    loft(f,new Color(lead),path.map(([z,level])=>[
      [k*(r-.145),level+.013,z],[k*(r-.024),level+.026,z],
      [k*(r-.024),level+.134,z],[k*(r+.026),level+.148,z]
    ]),{closed:false,smooth:false})
  }
  roofPlanes(f,{faces,colour:slate,thickness:.086})
  f.box(0,y+.046,-.428,2.144,.086,.911,lead)
  f.box(0,h+.91,-.55,1.966,1.807,.601,'#e3ded1')
  const attic=model.elevation('dormer-1',face(f,0,-.087),{width:2.033,base:h,top:y,skin:true})
  for(const k of sides)attic.opening({id:k<0?'left':'right',kind:'sash',x:k*.466,y:h+.93,width:.839,
    height:1.437,lights:2,rows:2})
  crown(f,0,y-.078,.009,2.151)
}
