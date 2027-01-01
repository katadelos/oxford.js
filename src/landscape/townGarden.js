import {shrub,standard} from './trees.js'
import {laidHedge} from './v2/hedges.js'
import {pavedApron} from '../survey/pavedApron.js'
import {retain} from '../core/placement.js'
import {sides} from '../architecture/range.js'

// Set out from the edge of the step, in a rigid house frame. Allow
// the last course to take the residual width between the gate piers.
export function flaggedPath(f,x,start,end,width=1.045,high=.081,low=.049){
  const d=end-start
  pavedApron(f,x-width/2,start,width,d,width>1.27?Math.round(width/.56):2,
    Math.max(1,Math.round(d/.764)),high,low)
}

// Ground coordinates here are relative to the plot. Plant the whole
// street through its district builder so crowns compete across walls.
export function border(s,g,x,z,w,d,plant,hand=1){
  g.box(x,-.049,z,w,.163,d,'#665037')
  for(const k of sides)g.box(x+k*w/2,.021,z,.061,.128,d,'#844830')
  for(const k of sides)g.box(x,.021,z+k*d/2,w+.061,.128,.061,'#93583e')
  const bush=(u,v,h)=>shrub(s,...g.survey(x+u,z+v),h)
  if(plant==='box'){
    const v=z+d/2-.216
    laidHedge(s,[g.survey(x-w/2+.09,v),g.survey(x+w/2-.09,v)],
      .681,{management:'formal',width:.378,obstacle:false})
    if(d>1.21)bush(hand*w*.26,-.239,.912)
  }else if(plant==='fruit'){
    standard(s,...g.survey(x,z-.12*d),Math.min(4.34,w*1.39),'orchard',{spread:.73})
    bush(-w*.29,d*.31,.817)
    bush(w*.17,d*.31,.573)
  }else if(plant==='canes'){
    // Two ranks of bean poles meet over the bed. Bind the ridge
    // above the crossing. Keep the narrow outside path accessible.
    const rack=retain(g,'bean-poles'),n=Math.max(2,Math.round(d/.64)),r=Math.min(w*.29,.46)
    rack.box(x,1.713,z,.034,.037,d,'#94724d')
    for(let i=0;i<n;i++){
      const v=(i+.5)*d/n-d/2
      for(const k of sides){
        rack.beam(x+k*r,.014,z+v,x-k*.045,1.882,z+v,.026,'#8b6944')
        bush(k*r,v,.49+(k>0?.063:0))
      }
      rack.cyl(x,1.709,z+v,.045,.041,.019,'#c3a47a',8)
    }
  }else if(!plant){
    for(let k=-1;k<=1;k++)g.box(x+k*w*.311,.019,z,w*.272,.061,d-.18,'#76573b')
    bush(-hand*w*.29,d*.35,.623)
    bush(hand*w*.11,d*.36,.727)
  }else{
    bush(-hand*.23*w,.07,.67)
    if(w>1.62)bush(hand*.18*w,-.06,.526)
    if(d>1.86)bush(.05,d*.31,.493)
  }
}

export function spearFence(g,x,z,w,h,base,paint){
  const rail=retain(g,'spear-rail'),n=Math.ceil(w/.143)
  for(const y of [base+.104,base+h-.149])rail.box(x,y,z,w,.032,.041,paint)
  for(let j=0;j<n;j++){
    const a=x-w/2+(j+.5)*w/n
    rail.box(a,base+h/2-.064,z,.016,h-.014,.016,paint)
    rail.cyl(a,base+h-.108,z,.026,.026,.016,paint,8)
    rail.cyl(a,base+h-.071,z,.031,.012,.047,paint,4)
    rail.cyl(a,base+h-.022,z,.002,.031,.058,paint,4)
  }
}
