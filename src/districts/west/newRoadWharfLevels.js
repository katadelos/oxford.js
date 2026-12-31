// The six single-room coal offices rise with New Road. The L-shaped
// office across the gateway has a short hall between rooms at two
// levels. Survey metres, relative to the 64 m scene datum. Floor and
// sill levels inferred from the fall across the doorways.
export const wharfWest=[20.5,279.4,38.5,289.5],wharfEast=[51,296.5,60.5,301.9]
export const coalFloors=[-3.797,-3.72,-3.643,-3.567,-3.482,-3.398]
export const officeFloors={accounts:-2.881,hall:-2.746,manager:-2.622,store:-2.49}
export const hallHalf=1.432
export const yardSteps=[
  {x:2.51,z:-5.3,d:.382,w:1.394,y:officeFloors.manager-.129},
  {x:-3.663,z:-11.16,d:.349,w:1.381,y:officeFloors.accounts-.097}
]

function range([a,b,A,B]){
  const w=Math.hypot(A-a,B-b)
  return {x:(a+A)/2,z:(b+B)/2,h:w/2,c:(A-a)/w,s:(B-b)/w}
}
const west=range(wharfWest),east=range(wharfEast)

export function newRoadWharfFloor(a,b){
  if(a<43){
    const X=a-west.x,Z=b-west.z,x=X*west.c+Z*west.s,z=Z*west.c-X*west.s
    if(Math.abs(x)<west.h&&z<=0&&z>=-3.85)
      return coalFloors[Math.floor(3+3*x/west.h)]
  }else{
    const X=a-east.x,Z=b-east.z,x=X*east.c+Z*east.s,z=Z*east.c-X*east.s
    if(x< -east.h||z>0)return
    for(const step of yardSteps)
      if(Math.abs(x-step.x)<step.w/2&&z<step.z&&z>=step.z-step.d)return step.y
    if(x>east.h){
      if(x<=east.h+4.98&&z<=-.074&&z>=-2.384)return officeFloors.store
    }else if(z>=-5.3){
      if(x< -hallHalf)return officeFloors.accounts
      return x>hallHalf?officeFloors.manager:officeFloors.hall
    }else if(x<=east.h-5.486&&z>=-11.16)return officeFloors.accounts
  }
}
