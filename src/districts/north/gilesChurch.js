import {Color} from 'three'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {face,pitch,sides,pi,slate,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {battlement,gothicOrder} from '../../architecture/gothic/orders.js'
import {buttress} from '../../architecture/gothic/stonework.js'
import {clock} from '../../architecture/clock.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {path} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

const ash='#b9a688',buff='#d2bf9d',dress='#e1d0ae',oak='#51382b'
const wall=material('rubble',ash),stone=new Color(buff)
const source='Church Heritage Record 627220, Exterior and Ground Plan. Google Street View KkCA2ApF7M_zW6nk6A-f3w Aug 2024, Dgd4pBbLuyBZeK7U7qJXlw July 2026.'
const inferred='Circa 1900. Heights below tower parapet, window spacing, tracery detail and porch joinery estimated. Before the 1920 chancel repairs.'

// Keep the three lancets west of the porch clear of its returns. The
// continuous sill string carries on eastwards to the intersecting light.
function windowAt(order,f,id,x,sill,width,height,rise,n=1){
  const design=id==='chapel-east'?{tiers:[
    {head:2.94,lights:Array(3).fill({rise:.71})},
    {roundel:{radius:.667,y:3.923,foils:4}}
  ]}:n===1?{}:n===2?{ribs:[
    {from:0,to:.5,spring:height-rise-.24,rise:rise*.86},
    {from:.5,to:1,spring:height-rise-.24,rise:rise*.86}
  ]}:{lights:[{rise:.78},{rise:1.06},{rise:.78}]}
  order.window(f,{id,x,sill,width,height,rise,design,stone:buff,trim:dress,
    jamb:.091,mullion:.125,glass:'#434846',pitch:.18})
  f.box(x,sill-.057,.06,width+.27,.135,.25,buff)
}

// A separate, recessed oak screen sits inside the two orders of the
// porch. Return the outer roll onto paired shafts at the springing.
function porch(church){
  const f=face(church,-2.03,9.75)
  const width=3.71,h=4.03,d=2.2
  f.block(0,-d/2,width,d)
  for(const k of sides){
    f.box(k*1.487,h/2-.2,-d/2,.736,h+.4,d,material('ashlar',buff))
    f.box(k*1.49,.29,-d/2,.85,.58,d+.15,ash)
    for(const j of [0,1]){
      const x=k*(1.024+j*.203),z=.056+j*.1
      f.cyl(x,1.137,z,.092,.11,1.99,dress,12)
      for(const [y,r,R,t] of [[.3,.144,.176,.19],[1.95,.143,.144,.07],[2.08,.201,.12,.18],[2.21,.217,.22,.08]])
        f.cyl(x,y,z,r,R,t,buff,12)
    }
  }
  const draw=mouldings(f,850),trace=stoneTrace(draw)
  const spring=2.23,head=archPath(0,spring,.936,1.164,true)
  const panel=[[-.936,.15],...head,[.936,.15]]
  const lights=sides.map(k=>roundel(.362*k,2.54,.184,4))
  trace.plane(new Color(oak),-.173,panel,lights)
  for(const light of lights)trace.plane(new Color('#40464a'),-.192,light)
  trace.plane(stone,0,[[-1.12,h],[-1.12,spring],...head,[1.12,spring],[1.12,h]])
  section(head,[[0,-.18],[0,.042],[.052,.121],[.112,.14],[.16,.1],[.16,.028],
    [.231,.032],[.231,.119],[.266,.191],[.34,.218],[.41,.148],[.41,.002]],(...p)=>draw(stone,...p))
  f.box(0,2.177,-.125,1.873,.113,.154,'#33261f')
  for(const k of sides){
    const x=k*.458
    for(let i=-2;i<=2;i++)f.box(x+i*.181,1.16,-.149,.171,1.932,.062,'#493226')
    for(const y of [.52,1.81])f.box(k*.626,y,-.102,.59,.061,.049,iron)
    f.ball(k*.108,1.067,-.055,.048,.05,.065,iron)
  }
  f.box(0,.065,-.77,2.37,.22,2.65,buff)
  f.box(0,h-.306,-d/2,width,.612,d,buff)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,width,1.89,slate,buff)
  for(const k of sides)f.beam(k*1.94,h-.06,.046,0,h+1.967,.046,.154,buff)
  cross(f,h+1.94)
}

function cross(f,y){
  f.box(0,y+.33,0,.108,.83,.132,buff)
  f.box(0,y+.48,0,.526,.108,.132,buff)
  f.cyl(0,y+.079,0,.107,.224,.198,buff,8)
}

// One hood encloses both bell openings and a little ventilation slit.
function belfry(f){
  const draw=mouldings(f,950),trace=stoneTrace(draw)
  const arch=[[-1.221,11.57],...archPath(0,13.69,1.221,1.81,true),[1.221,11.57]]
  section(arch,[[0,.012],[.053,.137],[.139,.183],[.212,.142],[.24,-.015]],(...p)=>draw(stone,...p))
  trace.plane(new Color('#a59072'),.017,arch)
  for(const x of [-.55,.55,0]){
    const r=x?.444:.081,b=x?11.69:14.31,y=x?13.42:14.84
    const hole=[[x-r,b],...archPath(x,y,r,x?.74:.123,true),[x+r,b]]
    trace.plane(new Color('#292b29'),.029,hole)
    section(hole,[[0,.022],[.046,.096],[.092,.104]],(...p)=>draw(stone,...p))
    if(x)for(let i=0;i<9;i++)f.box(x,b+.09+i*.19,.071,.882,.07,.118,'#695e4d',0,0,.46)
  }
  f.box(0,11.55,.09,2.98,.156,.327,buff)
  battlement(f,{from:[-3.43,16.42],to:[3.43,16.42],count:5,high:1.49,low:.87,stone:ash,trim:buff})
}

export function gilesChurch(s){
  churchRow(s)
  const church=face(s.level(139,-483.8),139,-483.8,.19)
  const order=gothicOrder(church,{stone:buff,trim:dress,style:'earlyEnglish'})
  function range(id,x,z,width,depth,eaves,rise){
    const f=face(church,x,z+depth/2)
    const model=building(f,{id:'st-giles/church/'+id,width,depth,eaves,wall,source,inferred,period:1900})
    f.block(0,-depth/2,width,depth)
    f.box(0,(eaves-.82)/2,-depth/2,width-.32,eaves+.82,depth-.32,wall)
    const plane=(name,g,w)=>model.elevation(name,g,{skin:true,width:w,base:-.82})
    const front=plane('front',f,width),back=plane('back',face(f,0,-depth,pi),width)
    const gable=id==='chancel'||id==='south-chapel'
    const end=face(f,width/2,-depth/2,pi/2)
    const east=gable?gableFace(model.elevation('east',end,{width:depth-.32,base:-.82,top:eaves+rise}),
      {width:depth-.32,base:-.82,eaves,rise,wall}):plane('east',end,depth-.32)
    plane('west',face(f,-width/2,-depth/2,-pi/2),depth-.32)
    f.box(0,.34,-depth/2,width+.21,.68,depth+.21,ash)
    for(const g of [front,back])g.box(0,eaves-.137,0,width+.12,.173,.246,buff)
    if(gable)for(const k of sides)east.beam(k*depth/2,eaves,.016,0,eaves+rise+.08,.016,.149,buff)
    if(rise)pitch(f,0,eaves,-depth/2,width,depth,rise,slate,ash,gable?[-1]:sides)
    return {front,back,east}
  }
  const nave=range('nave',-1.66,0,19.52,7.49,9.48,1.31)
  for(const f of [nave.front,nave.back]){
    f.box(0,9.65,0,19.52,.74,.33,wall)
    f.box(0,10.02,0,19.61,.129,.45,buff)
    for(let i=-2;i<=2;i++){
      const x=i*3.79
      f.opening({id:'clerestory-'+i,x,y:8.05,width:1.442,height:1.49,kind:'square',lights:2,rows:1})
      f.box(x,8.876,.08,1.831,.115,.275,buff)
    }
  }
  const aisle=range('south-aisle',-4.18,5.65,22.92,3.99,5.87,.67).front
  for(const [i,x] of [-9.23,-6.61,-4,5.36,7.74].entries())windowAt(order,aisle,'lancet-'+i,x,1.88,.811,2.924,.727)
  windowAt(order,aisle,'east-pair',10,1.88,1.782,3.211,1.24,2)
  for(const y of [1.821,5.42])aisle.box(0,y,0,22.99,.096,.217,buff)
  aisle.course({y:4.26,height:.083,depth:.183,material:buff})
  aisle.box(0,6.067,0,22.92,.62,.34,wall)
  aisle.box(0,6.39,0,23.01,.137,.451,buff)
  porch(church)
  const north=range('north-aisle',-4.18,-5.65,22.92,3.99,5.63,.85).back
  for(const [i,x] of [-6.69,.17,6.99].entries()){
    pitch(face(north,x,-1.98,pi/2),0,5.63,0,3.98,6.49,1.88,slate,ash)
    windowAt(order,north,'bay-'+i,x,1.59,i?2.12:2.71,3.78,1.49,i?2:3)
  }
  const chancel=range('chancel',13.84,-2.984,11.88,6.772,6.69,3.39)
  const chapel=range('south-chapel',13.47,3.897,12.62,6.99,5.92,3.04)
  for(const i of [-1,0,1])windowAt(order,chancel.back,'choir-'+i,i*3.806,1.91,i?1.953:.84,3.762,i?1.363:.786,i?2:1)
  windowAt(order,chancel.east,'east',0,1.68,3.24,5.68,2,3)
  windowAt(order,chapel.east,'chapel-east',0,1.68,3.24,5.041,2,3)
  cross(chapel.east,8.99)
  chancel.east.box(0,8.48,.048,.287,.682,.115,iron)
  const south=chapel.front
  south.door({id:'priest',x:-4.18,width:1.19,height:2.1,paint:oak,kind:'boarded'})
  windowAt(order,south,'single',-.19,1.72,.971,3.21,.86)
  windowAt(order,south,'pair',3.71,1.72,2.11,3.52,1.42,2)
  for(const x of [-5.94,-2.11,1.59,5.91]){
    buttress(face(south,x,0),{width:.731,depth:.844,height:4.91,stages:2})
    south.obstacle(x,.422,.731,.844)
  }
  range('tower',-14.74,0,6.779,7.01,16.46,0)
  for(const y of [5.78,10.137,16.084])church.box(-14.74,y,0,7.163,.259,7.417,buff)
  for(let i=0;i<4;i++){
    const f=face(face(church,-14.74,0,i*pi/2),0,i%2?3.39:3.51)
    belfry(f)
    if(i===0||i===3)clock(f,8.355,.104,1.062,{rim:buff})
  }
  order.finish()
  churchyard(s,church)
}

function plane(s,x,z,X,Z){
  const u=(x+X)/2,v=(z+Z)/2
  return face(s.level(u,v),u,v,Math.atan2(Z-z,x-X))
}

// Woodstock Road return. Surviving brickwork and sash proportions at
// No. 8 (Street View sTngDE4DplLt2WgrKaX8AA, March 2026). The OS gives
// the row depth. Ground-floor use and divisions before 1914 uncertain.
function churchRow(s){
  const row=plane(s,116.049,-465.363,110.329,-483.311)
  const w=Math.hypot(5.72,17.948)/4
  for(let j=0;j<4;j++){
    const f=face(row,(j-1.5)*w,0),h=j===3?8.72:8.39
    const brick=material('brick',['#a57760','#a96650','#99624d','#986e55'][j])
    const house=building(f,{id:'st-giles/woodstock/'+(j+1),width:w,depth:8.23,eaves:h,wall:brick,
      period:1900,source:'Street View sTngDE4DplLt2WgrKaX8AA, March 2026. OS north inset.',inferred:'Plot divisions and lower storeys.'})
    f.box(0,h/2-.41,-4.195,w,h+.82,8.07,brick)
    f.block(0,-4.115,w,8.23)
    pitch(f,0,h,-4.115,w,8.23,2.29,slate,ash)
    const front=house.elevation('front',f,{skin:true,base:-.82})
    front.shop({entry:j%2?-1:1,tint:j<2?'#514434':'#303b33'})
    for(const [i,y] of [4.67,7.156].entries()){
      const x=j===3?.37:0
      front.opening({id:'sash-'+i,x,y,kind:'sash',width:j===3?1.55:1.24,height:i?1.32:1.72,lights:j===3?4:3,rows:4})
      f.box(x,y+(i?.76:.96),.043,1.78,.172,.115,material('brick','#aa644b'))
    }
    f.box(0,h-.084,.09,w,.119,.226,iron)
    if(j%2){
      f.box(-w/2,h+2.05,-4.12,.77,2.61,1.21,brick)
      f.box(-w/2,h+3.34,-4.12,.94,.18,1.34,brick)
      for(const k of sides)f.cyl(-w/2,h+3.68,-4.12+k*.32,.141,.17,.53,'#ad6748',10)
    }
  }
}

function churchyard(s,church){
  for(const [x,z,h] of [[160,-477,9],[128,-472,6.5],[162,-499,9]])tree(s,x,z,h,0,true)
  // A short gravel walk through the break in the boundary. The OS
  // line runs south from the porch into the open ground at the fork.
  path([church.point(-2.03,9.75),[138.7,-470.4],[139.56,-463.58]],1.83)
  for(const [x,z] of [[136.84,-470.11],[140.56,-470.7]]){
    const pier=face(s.level(x,z),x,z,.154)
    pier.box(0,.63,0,.61,1.67,.61,wall)
    pier.box(0,1.466,0,.734,.153,.734,buff)
    pier.obstacle(0,0,.61,.61)
  }
  function boundary(A,B){
    const q=plane(s,...A,...B),w=Math.hypot(A[0]-B[0],A[1]-B[1])
    q.box(0,.362,0,w,1.281,.432,ash)
    q.box(0,1.021,0,w+.09,.154,.54,buff)
    q.block(0,0,w,.432)
  }
  boundary([119.27,-467.41],[136.84,-470.11])
  boundary([140.56,-470.7],[166.47,-473.2])
  boundary([166.47,-473.2],[161.69,-507.88])
  boundary([161.69,-507.88],[117.67,-497.64])
  for(let i=0;i<12;i++)for(let j=0;j<3;j++){
    const x=-18+i*3.107+j*.22,z=-10.18-j*1.797
    if((i*5+j)%6===0)continue
    const h=.778+(i*j+2)%5*.097
    church.box(x,h/2,z,.137,h,.614,ash)
    church.cyl(x,h,z,.306,.306,.14,ash,10,pi/2)
    church.box(x,.144,z,.42,.307,.841,buff)
  }
}
