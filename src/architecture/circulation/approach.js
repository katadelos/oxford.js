// Local +Z points out from the door. Keep the walk surface independent
// of the rendering modules so the packed viewer can query it directly.
export function stairApproach({width,rise,count,tread,front,splay=0}){
  const landing=front-tread*count
  if(!(landing>0&&width>0&&rise>0&&Number.isInteger(count)&&count>0&&tread>0&&width+2*splay>0))
    throw Error('Invalid porch approach')
  const sections=Array.from({length:count+1},(_,i)=>[-1,1].map(k=>[k*(width/2+splay*(1-i/count)),front-tread*i]))
  function floor(x,z){
    if(z<0||z>front||Math.abs(x)>width/2+splay*Math.max(0,z-landing)/(tread*count))return null
    return Math.min(count,1+Math.floor((front-z)/tread))*rise/count
  }
  return {sections,floor,landing,rise,width,front}
}
