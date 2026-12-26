import {streamLine} from '../../survey/castleSurvey.js'

// OS 25-inch Oxford city plate. Half widths to the two retaining faces.
// Keep the registration of the narrow walk between Fisher Row and the mill.
export const radii=[9.8,9.8,10,9.65,7.55,7.05,6.9,5.8,5.3,5.8,5.75,5.66,
  5.42,5.04,4.94,4.98,4.22,5.21,5.9,5.06,4.47,4.58,4.79,4.9,5.2,5.2]
export const water=-7.112

// Use the water ribbon's mitre at each bend. The two abutments of a
// skew arch can land on entirely different sections of the stream.
const normals=streamLine.slice(1).map(([x,z],i)=>{
  const dx=x-streamLine[i][0],dz=z-streamLine[i][1],length=Math.hypot(dx,dz)
  return [dz/length,-dx/length]
})
export const east=[],west=[]
for(const [i,[x,z]] of streamLine.entries()){
  const [a,b]=normals[Math.max(0,i-1)],[c,d]=normals[Math.min(i,normals.length-1)]
  const k=radii[i]/(1+a*c+b*d)
  west.push([x-k*(a+c),z-k*(b+d)])
  east.push([x+k*(a+c),z+k*(b+d)])
}
