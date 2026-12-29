import {maxGlazingDepth} from '../src/core/facade.js'

// The low six bits describe the two upright pairs of box faces. The
// upper ten store the continuous limestone response in linear colour.
// All thresholds use the same highp inputs as the workshop shader.
const f=Math.fround
function smooth(a,b,value){
  const t=Math.min(1,Math.max(0,(value-a)/(b-a)))
  return t*t*(3-2*t)
}
function limestone(r,g,b){
  return r<=.19?0:smooth(.19,.39,r)*smooth(.04,.14,r-b)*smooth(.5,.69,g/r)*smooth(.21,.38,b/r)
}
export function finishCode(r,g,b){
  let kind=0
  if(r>f(.216)&&g<f(r*f(.54))&&b<f(g*f(.87)))kind=2
  else if(r>f(.235)&&g>f(r*f(.54))&&g<f(r*f(.94))&&b<f(g*f(.88)))kind=r>f(.65)&&g>f(r*f(.82))?3:1
  else if(r<f(.09)&&g>=r&&b>f(f(1.09)*r))kind=4
  return (Math.round(1023*limestone(r,g,b))<<6)|kind
}
function face(span,depth,h,kind){
  if(span<f(.256)||h<f(.256))return 0
  if(kind!==4)return kind
  return span>=f(.29)&&span<=14&&h>=f(.48)&&h<=6&&depth<=f(maxGlazingDepth)?4:0
}
function width(m,i){
  return f(Math.sqrt(f(f(f(m[i]*m[i])+f(m[i+1]*m[i+1]))+f(m[i+2]*m[i+2]))))
}
export function finishes({geometry,instanceMatrix,instanceColor,count,material,surfaceIds}){
  if(geometry.type!=='BoxGeometry'||!instanceColor||material.defines?.FINISH)return
  const bond=material.defines?.BOND
  if(bond!==undefined&&(bond!==0||!surfaceIds))return
  const {array:m,itemSize:step}=instanceMatrix
  const c=instanceColor.array,scale=instanceColor.normalized?1/255:1
  const tags=new Uint16Array(count)
  for(let i=0,j=0,k=0;i<count;i++,j+=step,k+=3){
    // A face type of seven is reserved for whole-box finishes. Preserve
    // the unclassified entries of authored batches (no colour inference).
    if(bond===0){
      if(surfaceIds[i])tags[i]=56|surfaceIds[i]
      continue
    }
    const r=f(c[k]*scale),g=f(c[k+1]*scale),b=f(c[k+2]*scale)
    const h=Math.abs(m[j+step/4+1])
    const finish=finishCode(r,g,b),kind=finish&7
    let code=finish&~7
    if(kind&&h>=f(.256)){
      const x=width(m,j),z=width(m,j+step/2)
      code|=face(z,x,h,kind)|(face(x,z,h,kind)<<3)
    }
    if(surfaceIds?.[i])code=56|surfaceIds[i]
    tags[i]=code
  }
  return tags
}
