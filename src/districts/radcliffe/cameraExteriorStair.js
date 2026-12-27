// A. Clark, A Bodleian Guide for Visitors (1906), pp.78–79, two sevens
// outside, then 13 + 12 + 12 indoors. Going and spread inferred from
// the OS city sheet, POX0119058 and the surviving 1863 bowed apron.
// Distances out along bay 8 are positive, site z is negative.
export const threshold=1.87, doorPlane=14.65, halfFlight=1.46
export const treads=Array.from({length:14},(_,j)=>{
  const toe=Math.max(0,j-9)
  return {top:threshold*(14-j)/14,run:16.32+.302*j+(j>=7?.39:0),
    spread:halfFlight+.075*toe,bow:toe*.164}
})
export function nosing(step,x){
  return step.run+step.bow*Math.sqrt(Math.max(0,1-(x/step.spread)**2))
}

export function cameraStairHeight(x,z){
  const v=-z
  if(v<doorPlane||v>21.35||Math.abs(x)>1.8)return null
  for(const step of treads){
    if(v<=nosing(step,x))return Math.abs(x)<=step.spread?step.top:null
  }
  return null
}
