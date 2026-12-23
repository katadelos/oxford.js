import * as T from 'three'

// Compute an exclusion set per static batch. Restrict the proof to
// permanent walls in the same packet so it survives independent retirement,
// teleportation and cold starts. A missed blocker costs work, never a hole.
function collect(items){
  const targets=[],walls=[],matrix=new T.Matrix4()
  for(const {o,x,z,r} of items){
    if(!o.isMesh||!o.visible||!o.userData.level||o.children.length||o.bindInstances)continue
    const {levels}=o.userData
    if(r<12&&r>.05&&!o.userData.plant&&!o.userData.field){
      const bounds=(o.isInstancedMesh?o:o.geometry).boundingSphere.clone().applyMatrix4(o.matrixWorld)
      targets.push({o,x,z,r,y:bounds.center.y})
    }
    if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry'||!o.material.defines?.BOX||o.material.transparent||o.material.alphaTest||
       o.material.map||!o.material.depthWrite||o.userData.maxRange||o.userData.fittings)continue
    const count=levels?.findLast(l=>l.range>=800)?.count??0
    for(let i=0;i<count;i++){
      o.getMatrixAt(i,matrix)
      matrix.premultiply(o.matrixWorld)
      const m=matrix.elements
      if(m[5]<4||m[1]||m[4]||m[6]||m[9]||matrix.determinant()<=0)continue
      // The vertical mid-plane lies wholly inside even a sheared block.
      const k=Math.hypot(m[0],m[2])>Math.hypot(m[8],m[10])?0:8
      const width=Math.hypot(m[k],m[k+2])
      if(width<6||width>80)continue
      walls.push({x:m[12],y:m[13],z:m[14],u:m[k]/width,v:m[k+2]/width,w:width/2-.05,h:m[5]/2-.05})
    }
  }
  return {targets,walls}
}

export async function visibility(tiles,post){
  const jobs=tiles.map(t=>collect(t.items)).filter(j=>j.targets.length&&j.walls.length)
  if(!jobs.length)return
  const data=new Float64Array(jobs.reduce((n,j)=>n+2+j.targets.length*4+j.walls.length*7,0))
  let i=0
  for(const {targets,walls} of jobs){
    data[i++]=targets.length
    data[i++]=walls.length
    for(const {x,y,z,r} of targets){
      data[i++]=x;data[i++]=y;data[i++]=z;data[i++]=r
    }
    for(const {x,y,z,u,v,w,h} of walls){
      data[i++]=x;data[i++]=y;data[i++]=z;data[i++]=u;data[i++]=v;data[i++]=w;data[i++]=h
    }
  }
  const reply=await post('/visibility',data)
  const values=new Float64Array(await reply.arrayBuffer())
  i=0
  for(const {targets} of jobs){
    const end=i+1+values[i++]
    while(i<end){
      const t=targets[values[i++]],n=values[i++]
      t.o.userData.hiddenCells=Array.from(values.subarray(i,i+n))
      i+=n
    }
    if(i!==end)throw Error('Invalid compiler visibility record')
  }
  if(i!==values.length)throw Error('Unexpected compiler visibility data')
}
