// Sweep a cross section along a path in the elevation plane. Both arrays
// use metres. The two profile coordinates are normal offset and depth.
// Limit acute mitres so cusp points cannot run beyond the head.
export function section(path,profile,quad){
  let last
  const normal=([x,y],[u,v])=>{
    const l=Math.hypot(u-x,v-y)
    return [(y-v)/l,(u-x)/l]
  }
  for(let j=0;j<path.length;j++){
    const p=path[j],prev=path[j-1],next=path[j+1]
    const [a,c]=prev?normal(prev,p):normal(p,next)
    const [e,f]=next?normal(p,next):[a,c]
    const scale=1/Math.max(.5,1+a*e+c*f)
    const section=profile.map(([d,z])=>[p[0]+(a+e)*scale*d,p[1]+(c+f)*scale*d,z])
    if(last)for(let i=0;i<section.length-1;i++)quad(last[i],section[i],section[i+1],last[i+1])
    last=section
  }
}
