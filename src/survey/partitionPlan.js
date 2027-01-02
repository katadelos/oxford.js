// A partition is set out on its centre line. Preserve the actual cut
// planes at doors, even if either end of their wall is mitred. The same
// runs serve the ground survey, the two linings and the joiner.
export function partitionPlan(plan,{depth=.122,openings=[]}={}){
  const stations=[0],directions=[]
  for(let i=1;i<plan.length;i++){
    const dx=plan[i][0]-plan[i-1][0],dz=plan[i][1]-plan[i-1][1],d=Math.hypot(dx,dz)
    if(!(d>0))throw Error('Repeated partition point')
    directions.push([dx/d,dz/d])
    stations.push(stations.at(-1)+d)
  }
  const length=stations.at(-1)
  if(!(depth>0&&length>0))throw Error('Empty partition')
  const corners=plan.map(([x,z],i)=>{
    const [u,v]=directions[Math.max(i-1,0)],[a,b]=directions[Math.min(i,directions.length-1)]
    const d=1+a*u+b*v
    if(d<.1)throw Error('Reversing partition')
    return [x,z,-(v+b)/d,(u+a)/d]
  })
  function section(at){
    const i=stations.findIndex(s=>s>=at)
    if(i<0||at<0)throw Error('Station outside partition')
    if(at===stations[i])return corners[i]
    const [x,z]=plan[i-1],[u,v]=directions[i-1],d=at-stations[i-1]
    return [x+d*u,z+d*v,-v,u]
  }
  const cuts=openings.map(o=>{
    const {at,width}=o,left=at-width/2,right=at+width/2
    if(!(width>0&&left>0&&right<length)||stations.some(s=>s>=left&&s<=right))
      throw Error('Door crosses partition corner at '+at)
    const [x,z,u,v]=section(at)
    return {...o,left,right,x,z,yaw:Math.atan2(u,v)}
  }).sort((a,b)=>a.left-b.left)
  const piers=[],runs=[]
  function between(a,b,door){
    if(!(b>a))throw Error('Overlapping partition openings')
    const points=[a,...stations.filter(s=>a<s&&s<b),b].map(section)
    runs.push({points,door})
    if(!door)for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],l=Math.hypot(u-x,v-z)
      piers.push({x,z,l,dx:(u-x)/l,dz:(v-z)/l})
    }
  }
  let edge=0
  for(const cut of cuts){
    between(edge,cut.left)
    between(cut.left,cut.right,cut)
    edge=cut.right
  }
  between(edge,length)
  function blocks(x,z,radius){
    return piers.some(p=>{
      const a=x-p.x,b=z-p.z
      const d=Math.max(0,Math.min(p.l,a*p.dx+b*p.dz))
      return (a-d*p.dx)**2+(b-d*p.dz)**2<(depth/2+radius)**2
    })
  }
  return {depth,cuts,runs,piers,blocks}
}
