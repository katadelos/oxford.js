import {run} from '../../architecture/range.js'
import {railSegment,timbers,sleeper} from '../../rail/permanentWay.js'

export const ballast='#807769'

// The through road keeps its panel spacing round the bend above the
// station. Heights refer to the underside of the permanent way.
export function track(points){
  let runLength=0
  for(let i=1;i<points.length;i++){
    const [a,b,y]=points[i-1],[A,B,Y]=points[i],f=run(a,b,A,B)
    const mid=(y+Y)/2-f.height,slope=Math.atan2(Y-y,f.w)
    f.box(0,mid-.145,0,Math.hypot(f.w,Y-y)+.13,.41,3.38,ballast,0,slope)
    railSegment(f,0,mid,0,Math.PI/2,-slope,f.w)
    timbers(runLength,runLength+f.w,(s,index)=>{
      const x=s-runLength
      sleeper(f,x-f.w/2,y-f.height+x*(Y-y)/f.w,0,Math.PI/2,-slope,index)
    })
    runLength+=f.w
  }
}
