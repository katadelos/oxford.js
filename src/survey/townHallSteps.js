// Blue Boar Street. Measure the fan at the open end of each tread in
// the same frame as the porch. Only the first three noses are curved.
export const libraryLine=[[374,395],[383.54,393.83]]
export const landing=.048,run=2.593,start=landing-run,doorX=1.315
export const flightWidth=1.966,projection=2.274,rise=.179,count=9
export const bedRise=.041,footDepth=1.02
export const treads=Array.from({length:count},(_,i)=>{
  const fan=Math.max(0,3-i),depth=flightWidth+.091*fan
  const nose=z=>start+run*i/count-.102*fan*(1-(z/depth)**2)
  return {depth,nose,back:start+run*(i+1)/count,height:(i+1)*rise}
})
const [[a,b],[A,B]]=libraryLine,length=Math.hypot(A-a,B-b)
const c=(A-a)/length,s=(B-b)/length,u=(A+a)/2,v=(B+b)/2
export const foot=[u+c*start-s*footDepth,v+s*start+c*footDepth]
export function libraryRise(east,south){
  const x=c*(east-u)+s*(south-v),z=c*(south-v)-s*(east-u)
  if(x>doorX||z<0)return
  for(let i=count-1;i>=0;i--){
    const tread=treads[i]
    if(z<=tread.depth&&x>=tread.nose(z))return tread.height
  }
}
