import {streetRange} from '../../architecture/stoneRange.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {face,sides,gradedSill,brickHead} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {jointedArch,stoneBed} from '../../architecture/masonry/jointedStone.js'
import {eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {frontage,light,gutter,ledge,ridge,fillet,pier,iron} from '../../union/streetFabric.js'
import {schoolGrounds} from './bulwarksGrounds.js'

// 1907. OA OXWOCPBA fig 10, OXWSMO10 §§1.3.15–16. St Peter's
// Heritage Impact Assessment (2023) p5, aerial captioned 1920, looking
// east: the old chapel gable looks over two smaller gables and the hip.
// The long block behind the church on the later sheet belongs to Dodd's
// 1930s work (British Brick Society, Oxford visit 2015, pp8–9).
const source='OS 1900, OXWOCPBA fig 10. OXWSMO10 §1.3.15. St Peter’s College HIA p5, aerial c.1920.'
const inferred='Room divisions, yard elevations, heights, glazing, materials and roof intersections.'
const brick=material('brick','#9d644b'),old=material('weatheredAshlar','#b9ab90')
const pale=material('ashlar','#d3bf9c'),stone=material('rubble','#b7a68b')
const cream=material('render','#d6c8ab'),slate=material('slate','#58565a')
const oak=material('wood','#503928'),paint=material('paint','#584f3c')
const bead=stockSection('bulwarks-cill',[
  [-.5,-.5],[.32,-.5],[.34,-.31],[.388,-.31],[.399,-.5],
  [.479,-.5],[.5,-.431],[.5,.151],[.472,.214],[-.5,.5]])(old)

function schoolRange(s,id,a,b,depth,eaves,rise,wall,hip=false){
  const f=frontage(s,a,b)
  const range=streetRange({id:'bulwarks/'+id,source,inferred,period:1907,
    depth,eaves,wall,roof:{kind:hip?'hipped':'pitched',rise,cover:slate},
    frontDepth:.457,rearDepth:.457,gableEnds:sides,endDepth:{1:.407,'-1':.407}},f)
  for(const plane of [range.front,range.rear]){
    gutter(plane,eaves)
    ledge(plane,0,eaves-.232,f.w,fillet,.016,old,.147)
  }
  if(hip)for(const end of Object.values(range.ends)){
    eavesGutter(end,depth,eaves-.09)
    ledge(end,0,eaves-.232,depth,fillet,.016,old,.147)
  }
  return range
}

function entry(f,x,w,h,head='segmental'){
  const sill=gradedSill(f,x,w,.148)
  historicDoor(f,{id:'entry-'+x,x,width:w,height:h,sill,head,
    kind:'boarded',paint:oak,trim:pale,hardware:'strap',paired:w>1.51,z:-.214})
  f.box(x,sill-.159,-.045,w+.386,.318,.521,old)
  f.box(x,sill-.027,.213,w+.386,.053,.043,pale)
}

// A common seat and a lintel cut in line with each intermediate upright.
// A weather check on the sill and iron pins on the opening upper lights
// show at eye level on the climb from the mews.
function group(f,name,x,n,bottom=1.59,height=2.674){
  const w=1.038,pitch=1.318,span=w+pitch*(n-1),t=bottom+height
  const {stone}=stoneBed(f,{joint:.006,arris:.009})
  for(let j=0;j<n;j++){
    const u=x+pitch*(j-(n-1)/2)
    light(f,name+'-'+j,u,bottom+height/2,w,height,3,'casement',6,paint)
    for(const k of sides){
      const a=u+k*(w/2+.061)
      for(let i=0;i<6;i++){
        const y=bottom+height*i/6
        stone([[a-.061,y],[a+.061,y],[a+.061,y+height/6],[a-.061,y+height/6]],.038,.16,(j+i)%3?pale:old)
      }
      for(const y of [t-.721,t-.173]){
        const hinge=u+k*(w/2-.066)
        f.cyl(hinge,y,-.063,.012,.012,.096,iron,10)
        f.box(hinge-k*.038,y,-.064,.081,.037,.01,iron)
        f.ball(hinge-k*.062,y,-.057,.006,.006,.004,iron)
      }
    }
    const a=u-pitch/2-(j===0?.111:0),b=u+pitch/2+(j===n-1?.111:0)
    stone([[a,t],[b,t],[b,t+.246],[a,t+.246]],.063,.224,pale)
  }
  f.box(x,bottom-.086,-.011,span+.444,.172,.326,bead)
  ledge(f,x,t+.222,span+.49,fillet,.031,old,.132)
}

function school(s){
  // The seven tall lights face the lane in 1920. Keep them open here,
  // before the blocking described on the later walk in OXWOCPBA §4.2.2.
  const low=schoolRange(s,'school',[44.46,244.03],[61.7,251.04],6.616,5.18,2.697,stone,true)
  const f=low.front
  group(f,'west',-6.27,2)
  group(f,'middle',.034,3)
  group(f,'east',6.13,2)
  group(low.left,'return',.13,2,1.64,2.23)
  entry(low.right,-.94,1.24,2.383)
  group(low.right,'lobby',1.51,1,1.76,2.08)
  entry(low.rear,-3.51,1.29,2.55)
  for(const g of [f,low.left,low.right]){
    ledge(g,0,.584,g.w,fillet,.01,old,.147)
    for(const k of sides)for(let j=0;j<15;j++){
      const w=(j%2===0)===(g===f)?.623:.353
      g.box(k*(g.w-w)/2,.217+j*.322,.014,w+.009,.315,.085,j%3?old:pale)
    }
  }
  // The cross ranges fan out towards the chapel. Their west gables
  // stand proud of the low hip, separated by a narrow service yard.
  for(const [id,a,b,d,h,r,count] of [
    ['return-wing',[48.02,238.4],[66.88,229.12],6.45,5.933,3.14,5],
    ['classroom',[57.48,242.11],[70.36,235.77],5.408,5.77,2.85,3]
  ]){
    const {front,rear,left,right}=schoolRange(s,id,a,b,d,h,r,brick)
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*(front.w-.674)/count
      if(j===0)entry(front,x,1.234,2.511)
      else group(front,'yard-'+j,x,2,1.927,3.005)
      if(j===1)entry(rear,x,1.25,2.42)
      else group(rear,'upper-'+j,x,2,2.142,2.789)
    }
    for(const end of [left,right]){
      group(end,'end',0,2,1.899,2.76)
      light(end,'vent',0,h+.797,.77,1.146,2,'fan',3)
      jointedArch(face(end,0,.049),{width:.77,spring:h+.985,rise:.385,base:h+.213,
        depth:.159,band:.166,palette:[old,pale],joint:.007,arris:.011,count:9,rows:3,key:false})
    }
    ridge(front,-front.w/2+.891,h+r+.386,-d/2,2)
  }
}

function chapel(s){
  // 1818 Wesleyan Chapel, adapted for school use after 1877. In the
  // aerial the gable has two round heads and a small eye over the
  // projecting entrance. The four bays along the walk remain estimates.
  const {front,rear,left,right}=schoolRange(s,'wing',[75.86,240.59],[96.97,230.94],
    12.71,7.878,3.811,cream)
  function tall(g,x,y=4.183,h=4.89,w=1.758){
    light(g,'chapel-'+x,x,y,w,h,4,'fan',8,paint)
    jointedArch(face(g,x,.043),{width:w,spring:y+(h-w)/2,rise:w/2,base:y-h/2,
      band:.212,depth:.192,palette:[pale,old,pale],rows:10,count:15,joint:.006,arris:.012})
    g.box(x,y-h/2-.083,.012,w+.666,.166,.33,bead)
  }
  for(const k of sides){
    tall(left,4.263*k,4.024,4.13,1.522)
    tall(right,3.621*k)
  }
  entry(left,0,1.94,3.22,'round')
  for(const k of sides)pier(left,k*1.897,-.201,4.06,.367,.549,old)
  ledge(left,0,3.81,4.452,fillet,.646,pale,.732)
  for(const k of sides)left.beam(0,4.636,.307,k*2.294,3.965,.307,.151,slate)
  left.gable(0,4.018,.309,.731,.603,4.472,old,Math.PI/2)
  left.box(0,3.98,.303,4.46,.118,.813,slate)
  light(left,'loft',0,8.058,.874,1.071,2,'fan',2)
  for(const g of [front,rear]){
    for(const x of [-8.294,-2.757,2.757,8.294])tall(g,x)
    for(const x of [-5.534,0,5.534])pier(g,x,-.214,7.787,.476,.144,old)
    ledge(g,0,.559,g.w,fillet,.009,old,.15)
  }
  entry(right,.118,1.634,2.919)
  // Small parallel service buildings, in the strip below the old wall.
  for(const [name,a,b,d] of [
    ['shed',[67.24,219.7],[73.73,216.96],3.91],
    ['store',[79.47,221.25],[89.88,216.78],2.57]
  ]){
    const r=schoolRange(s,name,a,b,d,3.156,d*.354,brick)
    entry(r.front,-r.front.w/2+1.36,1.183,2.234)
    const n=name==='shed'?1:3
    for(let i=0;i<n;i++){
      const x=r.front.w/2-1.519-i*2.434
      light(r.front,'yard-'+i,x,1.838,1.313,1.293,3,'fixed',3,paint)
      brickHead(r.front,x,2.491,1.313,brick)
    }
  }
}

export function innBacks(s){
  school(s)
  chapel(s)
  schoolGrounds(s)
}
