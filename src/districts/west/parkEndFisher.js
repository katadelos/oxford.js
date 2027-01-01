import {placed} from '../../core/placement.js'
import {castleMillFloor} from './castleMillMargins.js'
import {run,gradedSill,groundLevel,stack,brickHead,wall,slate,iron,brick,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {hippedRange} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {industrialRange} from '../../architecture/industrial.js'
import {dormer} from '../../architecture/roofs/assembly.js'
import {downpipe} from '../../architecture/roofs/rainwater.js'

const source='OS Oxford XXXIII.15.21 POX0582104, POX0081074. Lower Fisher Row POX0102665 (1900), Minn POX0102656 and POX0108317 (1922).'
const inferred='House divisions at the bends, working doors, colours and hidden openings estimated. Roof changes interpreted from POX0102665.'
const red=material('brick','#9b5841'),plum=material('brick','#834b3e'),wash=material('render','#cbc0a6')
const timber='#494037',lead='#555658',tile='#815345',dress=material('ashlar','#c8b693')

// The sequence looking north in POX0102665 is a tall brick end, a white
// pair with a broad dormer, several much lower eaves, then brick cottages.
// Across the passage a separate strip of workshops runs by the back race.
function rowFrame(from,to){
  const base=run(...from,...to)
  const level=castleMillFloor(...base.survey(0,.13))
  if(level===null)throw Error('Fisher Row frontage outside the surveyed walk')
  const frame=placed(base,0,0,0,level-base.datum)
  frame.w=base.w
  return frame
}

function doorLevel(f,x,width,rise){
  return Math.max(...[-.5,0,.5].map(k=>{
    const y=castleMillFloor(...f.survey(x+k*width,.131))
    if(y===null)throw Error('Fisher Row sill outside the surveyed walk')
    return y-f.datum
  }))+rise
}
function cottages(id,from,to,depth,eaves,rise,finish,plots,{attic,roof=slate}={}){
  const host=rowFrame(from,to),span=host.w/plots
  const {front,rear}=streetRange({id:'park-end/fisher-'+id,period:1907,source,inferred,depth,eaves,
    wall:finish,roof:{kind:'pitched',rise,cover:roof}},host)
  for(let i=0;i<plots;i++){
    const x=span*(i+.5-plots/2),hand=i%2?-1:1,d=x+hand*(span/2-.772),u=x-hand*.62
    const width=Math.min(1.37,span*.321),sill=doorLevel(front,d,.899,.121)
    front.door({id:'entry-'+i,x:d,sill,width:.899,height:1.994,kind:'boarded',paint:finish===wash?'#47493d':timber})
    front.box(d,sill-.132,.096,1.112,.224,.35,'#aa9c83')
    front.box(d,sill+2.102,.016,1.167,.124,.221,timber)
    for(let j=0;j<2;j++){
      const y=j===0?1.586+sill*.42:eaves*.725
      const h=j?Math.min(1.45,eaves*.26):1.373,w=j?Math.min(1.168,width):width
      const station=j&&finish===wash?x-.147:u
      front.opening({id:'room-'+i+'-'+j,kind:finish===wash?'casement':'sash',x:station,y,width:w,height:h,lights:2,rows:4})
      if(finish!==wash)brickHead(front,station,y+h/2+.022,w)
      rear.opening({id:'rear-'+i+'-'+j,kind:'casement',x:-u,y,width:.911,height:h*.83,lights:2,rows:3})
    }
    rear.door({id:'yard-'+i,x:-d,sill:gradedSill(rear,-d,.896),width:.896,height:1.99,kind:'boarded',paint:timber})
    if(i%2===0)stack(front,i===plots-1?x-span/2+.71:x+span/2,eaves+rise-.13,-depth/2,3,plum)
    if(i===attic){
      const pitch=rise*2/depth
      dormer(front,{x,z:-.627,y:eaves+pitch*.627,pitch,opening:1.746,lift:1.356,rise:.534,lights:2,headRise:0})
    }
  }
  for(const p of [front,rear])p.box(0,eaves-.081,.115,p.w,.135,.268,iron)
  const a=-front.w/2+.171
  downpipe(front,{head:false,path:[[a,eaves-.073,.161],[a,eaves-.463,.112],[a,groundLevel(front,a)+.13,.112]]})
}

function wharfEnd(){
  const {front,left,right,rear}=hippedRange({id:'park-end/fisher-bridge',period:1907,source,inferred,depth:9.83,eaves:8.126,
    from:[-157.84,242.71],to:[-164.41,243.27],wall:wash,roof:{kind:'hipped',rise:2.31,cover:slate},cornice:iron})
  for(const k of sides){
    front.opening({id:'room-'+k,x:k*1.679,y:4.257,width:1.127,height:1.552,kind:'sash',lights:3,rows:4})
    front.opening({id:'upper-'+k,x:k*1.679,y:6.876,width:1.103,height:1.277,kind:'sash',lights:3,rows:4})
    rear.opening({id:'attic-'+k,x:k*1.31,y:6.854,width:1.072,height:1.328,kind:'casement',lights:2,rows:3})
  }
  front.door({id:'door',x:1.712,width:1.19,height:2.03,sill:gradedSill(front,1.712,1.19),fanlight:'square',fanHeight:.294,paint:'#343f39'})
  front.opening({id:'bar',x:-1.097,y:1.683,width:2.836,height:1.61,kind:'fixed',lights:4,rows:2})
  front.box(0,2.84,.072,front.w,.279,.316,timber)
  for(const y of [4.37,6.894])right.opening({id:'side-'+y,x:2.68,y,width:1.042,height:1.134,kind:'sash',lights:2,rows:4})
  for(const [x,y] of [[-2.82,1.634],[-2.82,4.345],[1.84,4.345],[1.84,6.792]])
    left.opening({id:'water-'+x+'-'+y,x,y,width:1.111,height:1.252,kind:'sash',lights:2,rows:4})
  stack(front,.137,10.19,-5.38,3,plum)
}

function rearWorks(){
  // The long shed steps twice in plan beside the parallel watercourse.
  // Doorways face the alley. Only high lights face the water.
  for(const [id,a,b,A,B,depth,levels,bays,colour] of [
    ['north',-163.93,272.24,-169.69,244.67,5.013,2,6,'#a5775b'],
    ['middle',-150.78,302.66,-163.52,272.35,7.831,2,7,'#97593f'],
    ['south',-140.12,318.41,-150.14,302.79,6.236,2,4,'#a57750'],
    ['yard',-151.73,348.52,-155.84,342.6,5.49,1,2,'#906148']
  ]){
    const {front,rear}=streetRange({id:'park-end/fisher-'+id,period:1907,from:[a,b],to:[A,B],
      depth,eaves:levels===1?3.75:6.253,wall:material('brick',colour),roof:{kind:'pitched',rise:depth*.377,cover:lead},source,inferred})
    const span=front.w/bays
    for(let i=0;i<bays;i++){
      const x=(i+.5-bays/2)*span
      if(i%3===0){
        const w=Math.min(2.533,span*.728)
        front.door({id:'cart-'+i,x,width:w,height:2.556,sill:gradedSill(front,x,w),paired:true,kind:'boarded',paint:timber})
        front.box(x,2.846,.041,w+.44,.219,.257,timber)
      }else front.opening({id:'shop-'+i,kind:'segmental',x,y:1.884,width:1.634,height:1.632,lights:3,rows:4})
      if(levels===2)front.opening({id:'loft-'+i,kind:'casement',x,y:4.911,width:1.31,height:1.297,lights:2,rows:3})
      if(i%2===1)rear.opening({id:'light-'+i,kind:'fixed',x:-x,y:levels===1?2.57:4.914,width:1.172,height:1.11,lights:3,rows:3})
    }
    if(levels===2)stack(front,front.w/2-.787,6.21+depth*.377,-depth/2,2,brick)
  }
}

export function fisherBacks(){
  wharfEnd()
  // The 1922 back view has little light at the water end. The narrowest
  // pair are only a single room deep. Leave the break below them open.
  cottages('paces',[-156.78,261.45],[-157.42,252.71],4.64,5.22,1.94,wash,2)
  cottages('brick',[-151.67,285.69],[-155.42,266.72],5.027,5.83,2.095,red,5)
  cottages('low',[-144.39,297.49],[-151.22,285.94],5.86,4.857,2.558,wash,3,{roof:tile})
  cottages('white',[-136.25,309.1],[-144.27,297.53],6.441,5.562,2.932,wash,2,{attic:0})
  const frame=rowFrame([-129.43,318.71],[-136.1,309.13])
  const {front,rear}=streetRange({id:'park-end/fisher-store',period:1907,depth:7.041,eaves:8.819,wall:plum,
    roof:{kind:'pitched',rise:2.039,cover:slate},source,inferred},frame)
  front.door({id:'loading',x:.226,width:2.394,height:2.751,kind:'boarded',paired:true,
    paint:'#564536',sill:doorLevel(front,.226,2.394,.094)})
  for(const j of [-1,0,1])for(const y of j===0?[4.444,7.377]:[1.729,4.444,7.377]){
    front.opening({id:'work-'+j+'-'+y,x:j*3.72,y,kind:'fixed',width:1.786,height:1.71,lights:4,rows:5})
    if(y>4)rear.opening({id:'room-'+j+'-'+y,x:j*3.76,y,kind:'fixed',width:1.28,height:1.45,lights:3,rows:4})
  }
  front.box(0,8.63,.064,front.w,.218,.271,dress)
  front.box(0,9.115,-.139,front.w,.66,.343,plum)
  front.box(0,9.491,-.123,front.w+.147,.143,.535,dress)
  for(const k of sides){
    front.ball(k*(front.w/2-.211),9.745,-.124,.169,.229,.169,dress)
    front.beam(0,10.802,.117,k*2.648,9.512,.117,.172,dress)
  }
  front.gable(0,9.481,-.129,.353,1.328,5.33,plum,pi/2)
  cottages('lower',[-122.71,328.16],[-129.29,318.84],6.904,5.913,2.319,red,2)
  cottages('bend',[-116.29,338.144],[-122.58,328.32],8.163,5.32,2.623,plum,3)
  // The south workshops face St Thomas Street, ending short of the ramp.
  industrialRange({id:'park-end/fisher-quaking',period:1907,from:[-130.2,348.19],to:[-112.87,341.84],
    levels:2,bays:4,depth:4.22,floor:2.926,ends:[1],doors:[2],rearDoors:[],graded:true,
    segmental:1,wall:red,rise:1.993,source,inferred})
  rearWorks()
  // Small detached gable inside the return by the race. Access is
  // from the enclosed yard, behind the wall on St Thomas Street.
  const loft=streetRange({id:'park-end/fisher-race',period:1907,source,inferred,
    from:[-132.22,343.19],to:[-138.34,343.73],depth:5.32,eaves:3.36,gableEnds:[1],
    wall:red,roof:{rise:1.97,cover:tile}})
  loft.front.door({id:'boards',x:1.02,width:2.37,height:2.63,paired:true,kind:'boarded',paint:timber})
  loft.front.opening({id:'yard',x:-1.69,y:1.79,width:1.54,height:1.42,kind:'segmental',lights:3,rows:4})
  loft.ends[1].opening({id:'gable',x:0,y:3.88,width:1.18,height:.88,kind:'fixed',lights:2,rows:2})
  for(const k of sides)loft.rear.opening({id:'street-'+k,x:k*1.44,y:2.43,width:1.56,height:.72,kind:'fixed',lights:3,rows:2})
  wall(-131.19,349.74,-137.69,351.04,1.52,red)
  wall(-131.62,337.08,-143.28,342.39,1.333,plum)
}
