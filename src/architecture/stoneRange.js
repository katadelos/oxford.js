import {facingDepth} from '../core/facade.js'
import {building} from './building.js'
import {gableFace} from './gable.js'
import {run,shell,face,passage,pitch,pi,sides,trim} from './range.js'

// Survey points run from left to right as seen from the pavement.
// A frame can be supplied when several wings share a surveyed datum.
export function streetRange(site,s=run(...site.from,...site.to)){
  const {depth,eaves,wall,roof,gableEnds}=site
  const model=building(s,{...site,width:s.w})
  if(gableEnds){
    const base=-1.42,ends={}
    const left=gableEnds.includes(-1)?facingDepth:0,right=gableEnds.includes(1)?facingDepth:0
    s.box((left-right)/2,(eaves+base)/2,-depth/2,s.w-left-right,eaves-base,depth-2*facingDepth,wall)
    s.block(0,-depth/2,s.w,depth)
    s.box(0,eaves-.147,-depth/2,s.w+.219,.237,depth+.27,trim)
    pitch(s,0,eaves,-depth/2,s.w,depth,roof.rise,roof.cover,wall,sides.filter(k=>!gableEnds.includes(k)))
    const front=model.elevation('front',s,{base,skin:true})
    const rear=model.elevation('rear',face(s,0,-depth,pi),{base,skin:true})
    for(const k of gableEnds){
      const plane=face(s,k*s.w/2,-depth/2,k*pi/2)
      gableFace(plane,{width:depth,base,eaves,rise:roof.rise,wall})
      ends[k]=model.elevation(k<0?'left-gable':'right-gable',plane,{width:depth,base,top:eaves+roof.rise})
    }
    return {model,front,rear,ends}
  }
  const back=shell(s,depth,eaves,roof.rise,wall,roof.cover)
  const front=model.elevation('front',s,{base:-1.42})
  const rear=model.elevation('rear',back,{base:-1.42})
  return {model,front,rear}
}

export function stoneLight(f,id,x,y,width,height,lights,bars=1,options={}){
  f.opening({id,kind:'square',x,y,width,height,lights,bars,rows:Math.max(3,Math.round(height/.35)),...options})
}

// The frame is at the outer face of the bay. Keep the backing behind
// the rebate, even when the projection is only a shallow breakfront.
export function projection(b,id,s,{width,base,top,depth,wall}){
  s.box(0,(base+top)/2,-(depth+facingDepth)/2,width,top-base,depth-facingDepth,wall)
  return b.elevation(id,s,{width,base,top,wall,skin:true})
}

export function gateTower(b,s,{depth,eaves,radius,spring,rise,wall}){
  const base=spring+rise+.04
  passage(s,depth,base,radius,spring,rise,wall.tint)
  s.box(0,(base+eaves)/2,-depth/2,s.w,eaves-base,depth-2*facingDepth,wall)
  b.part('passage',{kind:'passage',x:0,y:(base-.04)/2,width:2*radius,height:base-.04,spring,rise})
  return [s,face(s,0,-depth,pi)].map((f,i)=>b.elevation(i?'court':'street',f,{base,skin:true}))
}
