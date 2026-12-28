import {layPaving} from '../survey/flagstones.js'

// Pitch each course to the sloping landing. Alternate the closing
// piece at the edges so there is no straight open joint down the fall.
export function apronFlags(f,length,width,at){
  const data=[],n=Math.ceil(length/.69),count=Math.ceil(width/1.12)
  for(let i=0;i<n;i++){
    const u=length*i/n,U=length*(i+1)/n
    let v=-width/2
    for(let j=1;j<=count+(i%2);j++){
      const V=Math.min(width/2,width*((j-.5*(i%2))/count-.5))
      data.push(...at(U,V),...at(u,V),...at(u,v),...at(U,v),(i*3+j*5)%8)
      v=V
    }
  }
  layPaving(f,data)
}
