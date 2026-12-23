import {facingDepth} from '../core/facade.js'
import {building} from './building.js'
import {face,pitch,pi} from './range.js'

// One rigid shell and two cut faces for the full run. Plot centres are
// measured left to right from the street, so the rear sees -x.
export function pairedTerrace(s,spec){
  const {width,depth,eaves,base,roof,wall,houses,doorInset,windowFraction}=spec
  if(!Number.isInteger(houses)||houses<1)throw Error(spec.id+' needs a positive house count')
  const b=building(s,spec)
  s.box(0,(eaves+base)/2,-depth/2,width,eaves-base,depth-2*facingDepth,wall)
  s.block(0,-depth/2,width,depth)
  pitch(s,0,eaves,-depth/2,width,depth,roof.rise,roof.cover,wall)
  const front=b.elevation('front',s,{base,skin:true})
  const rear=b.elevation('rear',face(s,0,-depth,pi),{base,skin:true})
  const span=width/houses,plots=[]
  for(let i=0;i<houses;i++){
    const x=(i-(houses-1)/2)*span,hand=(i%2?-1:1)*(spec.firstHand??1),id='house-'+(i+1)
    const door=x+hand*(span/2-doorInset),window=x-hand*windowFraction*span
    const party=hand===1&&i+1<houses?x+span/2:null
    b.part(id,{kind:'house',x,y:eaves/2,width:span,height:eaves,door,window,party})
    plots.push({id,index:i,x,hand,width:span,door,window,party})
  }
  return {building:b,front,rear,plots}
}
