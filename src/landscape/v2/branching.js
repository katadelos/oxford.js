import {Vector3} from 'three'
import {skylight,allocate} from './light.js'

// Competition for space, after Runions, Lane & Prusinkiewicz (2007).
// Author the surviving scaffold. Allow only exposed sites to extend it.
// Each attraction point remembers its nearest node, so only new wood
// needs to compete again. The grid indexes the stationary points.
export function colonise(scaffold,points,rand,spacing=1){
  const nodes=[],bins=new Map(),stride=2.6
  const key=(x,y,z)=>x+64*y+4096*z
  for(const p of points){
    const bin=key(Math.floor(p.x/stride),Math.floor(p.y/stride),Math.floor(p.z/stride))
    if(!bins.has(bin))bins.set(bin,[])
    const target={p,nearest:null,d2:stride*stride}
    bins.get(bin).push(target)
  }
  const targets=Array.from(bins.values()).flat()
  function grow(p,parent,dir){
    const priority=parent?.dir.dot(dir)>.79?1.09:.94
    const node={p,parent,dir,priority,sky:new Vector3(),sum:new Vector3(),children:[],load:0}
    nodes.push(node)
    if(parent)parent.children.push(node)
    const id=key(Math.floor(p.x/stride),Math.floor(p.y/stride),Math.floor(p.z/stride))
    for(let z=-1;z<=1;z++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
      const bin=bins.get(id+key(x,y,z))
      if(!bin)continue
      for(const t of bin){
        const d=p.distanceToSquared(t.p)
        if(d<t.d2){
          t.nearest=d<(.39*spacing)**2?null:node
          t.d2=d
        }
      }
    }
  }
  for(const path of scaffold){
    for(let i=1;i<path.length;i++)grow(path[i],null,path[i].clone().sub(path[i-1]).normalize())
  }
  const delta=new Vector3(),illuminate=skylight(nodes)
  for(let iteration=0;iteration<40;iteration++){
    illuminate()
    for(const node of nodes){
      node.sum.set(0,0,0)
      node.bud=false
    }
    for(const t of targets){
      const node=t.nearest
      if(!node||node.children.length>=3)continue
      delta.subVectors(t.p,node.p).normalize()
      node.sum.add(delta)
      node.bud=true
    }
    allocate(nodes)
    const before=nodes.length
    for(let i=0;i<before;i++){
      const node=nodes[i]
      if(!node.bud||node.vigour<.49)continue
      const dir=node.sum.clone().normalize().addScaledVector(node.dir,.32)
      dir.addScaledVector(node.sky,.045+.27*(1-node.light))
      dir.x+=.38*(rand()-.5)
      dir.y+=.38*(rand()-.5)
      dir.z+=.38*(rand()-.5)
      dir.normalize()
      if(node.children.some(c=>c.dir.dot(dir)>.84))continue
      const step=spacing*(.25+.12*rand())*Math.min(1.32,.52+.54*node.vigour)
      grow(node.p.clone().addScaledVector(dir,step),node,dir)
    }
    if(nodes.length===before)break
  }
  illuminate()
  // Carry terminal load back up the tree. Follow the strongest child
  // through a fork, then start a separate taper for each lateral.
  for(let i=nodes.length-1;i>=0;i--){
    const n=nodes[i]
    n.load+=n.children.length ? .12 : .56+.55*n.light
    if(n.parent)n.parent.load+=n.load
    n.children.sort((a,b)=>b.load-a.load)
  }
  const branches=[]
  for(const node of nodes){
    if(!node.parent||node.parent.parent&&node.parent.children[0]===node)continue
    const path=[node.parent.p],radii=[]
    let tip=node
    for(let n=node;n;n=n.children[0]){
      path.push(n.p)
      radii.push(.012*Math.sqrt(n.load))
      tip=n
    }
    radii.push(.006)
    branches.push({path,radii,tip})
  }
  return branches
}
