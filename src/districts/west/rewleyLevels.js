const a=-371.35,b=223.5,yaw=.563,C=Math.cos(yaw),S=Math.sin(yaw),level=-6.19
const bay=7.32,light=bay/3,length=14*bay,eave=5.45,post=4.52
const island=.343,rail=island-.914,edge=3.48,axis=5.12,stop=34.4
const runout=10,fall=.713
const clamp=t=>Math.min(1,Math.max(0,t))
const ramp=d=>island*clamp((d-22)/(stop-22))
const porch=d=>-.254*clamp((bay-d)/bay)
export function rewleyHeight(x,z,h){
  const u=Math.abs((x-a)*C-(z-b)*S),d=(a-x)*S+(b-z)*C
  if(u>bay||d<0)return h
  if(d>length){
    if(d>length+runout||u>edge-.39)return h
    return level+island-fall*(d-length)/runout
  }
  if(d<stop)return level+porch(d)+ramp(d)
  return level+(u<edge?island:rail)
}

export {a,b,yaw,C,S,level,bay,light,length,eave,post,island,rail,edge,axis,stop,runout,fall,clamp,porch}
