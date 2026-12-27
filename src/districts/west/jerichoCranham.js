import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {slate,trim,ash,iron,sides,gradedSill} from '../../architecture/range.js'
import {crossGable} from '../../architecture/gable.js'
import {gutter,partyStack,scullery,yardWall} from './jerichoWharfYards.js'

const stock=material('brick','#ba976b'),cover=material('slate',slate)
const sill=material('ashlar','#d8c9ad')
const sash={kind:'sash',lights:1,rows:2,sill}

// Jericho Study, p.55, and the SW view across Cranham Terrace
// (Google, May 2026). One continuous central bay, flanked by low
// ones. The paired little dormers may belong to later work.
export function cranhamBays(p){
  const depth=9.24,eaves=5.85,w=p.w/3
  const {model,front,rear}=streetRange({
    id:'jericho/cranham-terrace/villas',period:1901,depth,eaves,wall:stock,
    source:'OS Jericho 25-inch. Jericho Study (2010) p.55. Cranham Terrace looking SW, May 2026.',
    inferred:'Bay projections, rail and gate detail, roof of service wing.',
    roof:{type:'pitched',rise:2.71,cover},storeys:2
  },p)
  gutter(front,eaves,-p.w/2,p.w/2,[-w/2,w/2])
  gutter(rear,eaves,-p.w/2,p.w/2,[w/2])
  for(const k of sides)partyStack(p,k*w/2,eaves+2.71,-depth/2)
  for(const i of [-1,0,1]){
    const x=i*w,hand=i===-1?1:-1,a=x+hand*(w/2-.94),bay=x-hand*.79,id='plot-'+(i+2)
    const tiers=[{y:1.52,height:1.59}]
    if(!i)tiers.push({y:4.31,height:1.45})
    const top=i?2.57:5.28
    front.bay({id:id+'-bay',x:bay,width:2.54,frontWidth:1.42,projection:.87,
      lights:1,aperture:1.08,returnAperture:.56,base:-.56,top,tiers,
      surround:stock,trim,courses:i?[.55]:[.55,2.6,3.35],
      roof:{colour:slate,y:top+.08,out:.106,ridge:[[0,top+.46,.01]]}})
    p.block(bay,.43,1.42,.86,false)
    if(i)front.opening({...sash,id:id+'-upper',x:bay,y:4.34,width:1.08,height:1.49})
    else{
      const gable=crossGable(front,'central',{x,width:w,eaves,rise:2.65,depth:4.54,wall:stock,cover,z:.18})
      gable.opening({id:'attic',kind:'fan',x:0,y:6.78,width:1,height:1.55,rows:2,lights:2})
    }
    front.opening({...sash,id:id+'-landing',x:a,y:4.35,width:.87,height:1.47})
    front.box(a,5.19,.032,1.16,.188,.15,sill)
    const step=gradedSill(front,a,1.16,.125)
    front.door({id:id+'-door',x:a,sill:step,height:2.04,width:.96,fanlight:'square',
      fanHeight:.34,trim,paint:'#344345'})
    front.box(a,step-.114,.142,1.24,.222,.52,ash)
    const g=p.ground,bars=retain(g,id+'-rails')
    g.box(a,-.021,1.55,1.19,.14,3.1,'#ae9b80')
    const mid=x-hand*.77
    yardWall(g,mid-(w-1.54)/2,3.07,mid+(w-1.54)/2,3.07,.62,stock)
    yardWall(g,x-w/2,0,x-w/2,3.07,.56,stock)
    for(const k of sides){
      const post=a+k*.664
      g.box(post,.42,3.07,.236,1.28,.261,stock)
      g.box(post,1.08,3.07,.3,.104,.312,sill)
    }
    for(let j=-7;j<=7;j++)bars.box(mid+j*.23,.84,3.07,.03,.477,.03,iron)
    bars.box(mid,1.015,3.07,w-1.58,.047,.054,iron)
    rear.opening({...sash,id:id+'-room',x:-bay,y:4.23,width:1.07,height:1.31})
    rear.door({id:id+'-yard',x:-a,width:.86,height:1.96,sill:gradedSill(rear,-a,.99),kind:'boarded'})
    scullery(model,rear,id,-x+hand*(w/2-1.06),hand,2.1,3.76,stock)
    yardWall(g,x-w/2,-depth,x-w/2,-depth-15,1.41,stock)
    g.box(a,-.04,-depth-3.76,1.13,.154,7.52,'#ab977b')
  }
  yardWall(p.ground,p.w/2,0,p.w/2,3.07,.56,stock)
  yardWall(p.ground,p.w/2,-depth,p.w/2,-depth-15,1.41,stock)
  yardWall(p.ground,-p.w/2,-depth-15,p.w/2,-depth-15,1.43,stock)
}
