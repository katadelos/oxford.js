// A clearance group contains solids which must not penetrate one another.
// Model non-convex members as a union of convex cells with the same ID.
// The sweep runs in survey space so nested returns can share a group.
import {Vector3,Box3,Euler} from 'three'

const sides=[[0,1,2,3],[4,5,6,7],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]
function cuboid({x=0,y,z=0,width,height,depth,yaw=0,pitch=0,roll=0}){
  if(!(width>0&&height>0&&depth>0))throw Error('Invalid solid dimensions')
  const rotation=new Euler(pitch,yaw,roll,'YXZ')
  return [-1,1].flatMap(k=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
    const v=new Vector3(i*width/2,j*height/2,k*depth/2).applyEuler(rotation)
    return [x+v.x,y+v.y,z+v.z]
  }))
}
function axis(list,v){
  if(v.lengthSq()<1e-18)return
  v.normalize()
  if(!list.some(a=>Math.abs(a.dot(v))>1-1e-12))list.push(v)
}
export function solid(f,owner,id,spec){
  const {group,vertices=cuboid(spec),faces=sides}=spec
  if(!id||!group||vertices.length<4||faces.length<4)throw Error('Incomplete solid '+id)
  const points=vertices.map(([x,y,z])=>{
    const [a,b]=f.survey(x,z)
    if(!Number.isFinite(a+b+y+f.datum))throw Error('Invalid vertex in '+id)
    return new Vector3(a,y+f.datum,b)
  })
  const edges=[],normals=[],incidence=new Map()
  for(const indices of faces){
    if(indices.length<3||indices.some(i=>!points[i]))throw Error('Invalid face in '+id)
    const normal=new Vector3(),base=points[indices[0]]
    for(const [j,i] of indices.entries()){
      const k=indices[(j+1)%indices.length],key=[Math.min(i,k),Math.max(i,k)].join('/')
      incidence.set(key,(incidence.get(key)??0)+1)
      const v=points[k].clone().sub(points[i])
      normal.add(points[i].clone().sub(base).cross(v))
      axis(edges,v)
    }
    if(normal.lengthSq()<1e-18)throw Error('Degenerate face in '+id)
    normal.normalize()
    const d=points.map(p=>normal.dot(p)-normal.dot(base))
    if(indices.some(i=>Math.abs(d[i])>1e-6)||Math.min(...d)<-1e-6&&Math.max(...d)>1e-6)
      throw Error('Split non-convex solid into convex cells: '+id)
    axis(normals,normal)
  }
  if(normals.length<3||[...incidence.values()].some(n=>n!==2))throw Error('Open solid '+id)
  return {id,owner,group,points,edges,normals,bounds:new Box3().setFromPoints(points)}
}

// Face normals alone miss skew edge contacts. Project onto every distinct
// edge cross product as well, allowing two millimetres at a shared joint.
export function penetration(a,b,tolerance=.002){
  if(!a.bounds.intersectsBox(b.bounds))return 0
  const axes=[...a.normals,...b.normals]
  for(const u of a.edges)for(const v of b.edges)axis(axes,u.clone().cross(v))
  let depth=Infinity
  for(const n of axes){
    const p=a.points.map(v=>n.dot(v)),q=b.points.map(v=>n.dot(v))
    depth=Math.min(depth,Math.max(...p)-Math.min(...q),Math.max(...q)-Math.min(...p))
    if(depth<=tolerance)return 0
  }
  return depth
}
export function checkSolids(solids,report){
  const groups=new Map()
  for(const a of solids){
    if(!groups.has(a.group))groups.set(a.group,[])
    groups.get(a.group).push(a)
  }
  for(const group of groups.values()){
    group.sort((a,b)=>a.bounds.min.x-b.bounds.min.x)
    for(const [i,a] of group.entries())for(let j=i+1;j<group.length;j++){
      const b=group[j]
      if(b.bounds.min.x>=a.bounds.max.x)break
      if(a.id===b.id)continue
      const depth=penetration(a,b)
      if(depth>0){
        const p=a.bounds.clone().intersect(b.bounds).getCenter(new Vector3())
        report({owner:a.owner,p},'interference in '+a.group+' between '+a.id+' and '+b.id,depth)
      }
    }
  }
}
