import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {facingDepth} from '../../core/facade.js'
import {face,pi,slate,sides} from '../../architecture/range.js'

export function lights(f,id,x,y,width,height,columns=2,rows=4,options={}){
  f.opening({id,x,y,width,height,kind:'sash',lights:columns,rows,...options})
}

export function rangeAt(p,id,depth,eaves,rise,wall,source,inferred,cover=slate){
  return streetRange({id:'grandpont/'+id,depth,eaves,roof:{rise,cover},wall,gableEnds:sides,
    period:'1907',source,inferred},p)
}

// Hipped blocks need a cut return on both sides. The same recess is
// reserved in the structural core on all four planes.
export function returnBlock(p,id,width,depth,eaves,wall,roof,source,inferred,sideWalls={}){
  const base=-1.42
  const model=building(p,{id:'grandpont/'+id,width,depth,base,eaves,wall,roof,period:'1907',source,inferred})
  p.box(0,(base+eaves)/2,-depth/2,width-2*facingDepth,eaves-base,depth-2*facingDepth,wall)
  p.block(0,-depth/2,width,depth)
  const front=model.elevation('front',p,{skin:true})
  const rear=model.elevation('rear',face(p,0,-depth,pi),{skin:true})
  const ends={}
  for(const k of sides){
    ends[k]=model.elevation(k<0?'left':'right',face(p,k*width/2,-depth/2,k*pi/2),
      {width:depth,wall:sideWalls[k]??wall,skin:true})
  }
  return {model,front,rear,ends}
}

export const brick=c=>material('brick',c)
