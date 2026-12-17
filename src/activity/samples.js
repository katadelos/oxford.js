export const rate=24000
export function sampler(context){
  // Split the turbulent noise into low rumble, body and air. Store the
  // short sounds once so individual sounds need no real-time filters.
  return function make(seconds,voice){
    const buffer=context.createBuffer(1,Math.ceil(seconds*rate),rate)
    const data=buffer.getChannelData(0)
    let low=0,mid=0,high=0
    for(let i=0;i<data.length;i++){
      const n=Math.random()*2-1,t=i/rate
      low+=(n-low)*.022
      mid+=(n-mid)*.17
      high+=(n-high)*.53
      data[i]=voice(t,low,mid-low,high-mid,n-high)*Math.min(1,t*1300,(seconds-t)*100)
    }
    return buffer
  }
}
