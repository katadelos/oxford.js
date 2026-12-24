// A run connects inclusive bay addresses in the measured grid. The union
// owns a crossing once, and cancels both copies of each interior arcade.
export function walkPlan({xs,zs,runs,spring,rise}){
  for(const axis of [xs,zs])if(axis.length<2||axis.some((x,i)=>!Number.isFinite(x)||i&&x<=axis[i-1]))
    throw Error('Expected increasing cloister stations')
  const cells=new Map(),corners=new Map()
  function corner(i,j){
    const id=i+','+j
    if(!corners.has(id)){
      const x=xs[i],z=zs[j],y=typeof spring==='function'?spring(x,z):spring
      if(!Number.isFinite(y))throw Error('Invalid spring at '+id)
      corners.set(id,{x,z,y,id})
    }
    return corners.get(id)
  }
  for(const {from:[a,b],to:[u,v]} of runs){
    if(![a,b,u,v].every(Number.isInteger)||a!==u&&b!==v||
      Math.min(a,b,u,v)<0||Math.max(a,u)>=xs.length-1||Math.max(b,v)>=zs.length-1)
      throw Error('Invalid cloister run')
    for(let i=Math.min(a,u);i<=Math.max(a,u);i++)for(let j=Math.min(b,v);j<=Math.max(b,v);j++){
      const points=[corner(i,j+1),corner(i+1,j+1),corner(i+1,j),corner(i,j)]
      cells.set(i+','+j,{i,j,points,x:(xs[i]+xs[i+1])/2,z:(zs[j]+zs[j+1])/2,
        width:xs[i+1]-xs[i],depth:zs[j+1]-zs[j],rise})
    }
  }
  const edges=[]
  const sides=[[0,1],[1,0],[0,-1],[-1,0]]
  for(const cell of cells.values()){
    const {i,j,points}=cell
    for(const [k,[di,dj]] of sides.entries())if(!cells.has((i+di)+','+(j+dj))){
      const a=points[k],b=points[(k+1)%4]
      a.boundary=b.boundary=true
      edges.push({cell,k,a,b,width:Math.hypot(b.x-a.x,b.z-a.z),yaw:k*Math.PI/2})
    }
  }
  return {cells:[...cells.values()],edges,corners:[...corners.values()]}
}
