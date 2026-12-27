// Preserve the six survey doubles in their original insertion order.
// Walking and planting both resolve unrotated blocks as (1, 0).
export function rectangles(rows){
  const data=new Float64Array(rows.length*6)
  let i=0
  for(const [x,z,w,d,c=1,s=0] of rows){
    data[i++]=x;data[i++]=z;data[i++]=w;data[i++]=d;data[i++]=c;data[i++]=s
  }
  return data
}
