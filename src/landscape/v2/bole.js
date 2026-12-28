import * as T from 'three'

// Fuse the roots, bole and primary forks before meshing. Each tapered
// capsule touches only a small box of the specimen's local distance grid.
export function bole(origin,extent=5.4){
  const h=.052,n=Math.ceil(2*extent/h),rows=208,row=n*rows
  let dist
  const zero=origin.clone().sub(new T.Vector3(extent,.88,extent))
  const local=p=>p.clone().sub(zero).divideScalar(h)
  function segment(a,b,r,s){
    const v=b.clone().sub(a),inv=1/v.lengthSq()
    const pad=(Math.max(r,s)+.21)/h
    const lo=a.clone().min(b).addScalar(-pad).floor().max(new T.Vector3())
    const hi=a.clone().max(b).addScalar(pad).ceil().min(new T.Vector3(n-1,rows-1,n-1))
    const blend=Math.min(.17,r*.48)
    for(let z=lo.z;z<=hi.z;z++)for(let y=lo.y;y<=hi.y;y++){
      let i=z*row+y*n+lo.x
      for(let x=lo.x;x<=hi.x;x++,i++){
        const u=x-a.x,w=y-a.y,q=z-a.z
        const t=Math.min(1,Math.max(0,(u*v.x+w*v.y+q*v.z)*inv))
        const d=h*Math.sqrt((u-t*v.x)**2+(w-t*v.y)**2+(q-t*v.z)**2)-r-t*(s-r)
        const k=Math.max(0,blend-Math.abs(d-dist[i]))
        dist[i]=Math.min(d,dist[i])-.25*k*k/blend
      }
    }
  }
  const axes=[]
  function add(path,radii,join=path.length-1){
    axes.push({path,radii,join})
  }

  // Surface nets. One vertex at the average of the cell's edge crossings,
  // one quad round each sign-changing edge, continuous normals through each fork.
  function finish(scene,map,species='Oak'){
    // Keep all the root and fork axes for reduction without allocating
    // the two distance-grid buffers for a surface nobody will draw.
    if(scene.userData.scaffoldOnly){
      const core=new T.Object3D()
      core.axes=axes
      scene.add(core)
      return
    }
    dist=new Float32Array(n*row).fill(1)
    for(const {path,radii,join} of axes){
      for(let i=1;i<=join;i++)segment(local(path[i-1]),local(path[i]),radii[i-1],radii[i])
    }
    const p=[],indices=[],col=[],ids=new Int32Array(dist.length)
    const yew=species==='Yew'
    const strides=[1,n,row],corners=[0,1,n,n+1,row,row+1,row+n,row+n+1]
    for(let z=1;z<n-1;z++)for(let y=1;y<rows-1;y++)for(let x=1;x<n-1;x++){
      const i=z*row+y*n+x
      if(dist[i]===1&&dist[i+1]===1&&dist[i+n]===1&&dist[i+row]===1&&dist[i+n+1]===1&&dist[i+row+1]===1&&dist[i+row+n]===1&&dist[i+row+n+1]===1)continue
      const point=new T.Vector3()
      let count=0
      for(let j=0;j<8;j++)for(let axis=0;axis<3;axis++){
        if(j&(1<<axis))continue
        const k=i+corners[j],a=dist[k],b=dist[k+strides[axis]]
        if((a<0)===(b<0))continue
        point.x+=j&1
        point.y+=(j>>1)&1
        point.z+=j>>2
        point.setComponent(axis,point.getComponent(axis)+a/(a-b))
        count++
      }
      if(!count)continue
      const id=p.length/3
      ids[i]=id+1
      point.divideScalar(count).add(new T.Vector3(x,y,z)).multiplyScalar(h).add(zero)
      const u=point.x-origin.x,v=point.z-origin.z,t=point.y-origin.y
      const a=Math.atan2(v,u),r=Math.hypot(u,v)
      // Old yew trunks rise in coalescing vertical columns. Follow the
      // root ribs up the bole into the lower forks, exposing a red inner
      // surface where thin strips of grey-brown bark have fallen away.
      const rib=yew?Math.sin(7*a+.48*t+.45*Math.sin(3*a))+.44*Math.sin(11*a-.72*t):0
      const fold=yew?.085*rib:.027*Math.sin(13*a+t*.9)+.018*Math.sin(23*a-t*1.4)+.009*Math.sin(36*a+t*.8)
      const dr=fold*Math.min(1,r)*Math.exp(-.085*t*t)
      p.push(point.x+dr*Math.cos(a),point.y,point.z+dr*Math.sin(a))
      const moss=.36*Math.max(0,1-t*.86)*(.7+.3*Math.sin(7*a))
      if(yew){
        const strip=T.MathUtils.smoothstep(rib,.33,1.4)
        col.push(.31+.18*strip-.28*moss,.117+.014*strip,.064-.021*strip)
      }else col.push(1.2-moss,1.19,1.13-moss)
      for(let j=0;j<3;j++)if((dist[i]<0)!==(dist[i+strides[j]]<0)){
        const b=strides[(j+1)%3],c=strides[(j+2)%3]
        const cycle=[id,ids[i-b]-1,ids[i-b-c]-1,ids[i-c]-1]
        if(cycle.includes(-1))continue
        if(dist[i]>0)cycle.reverse()
        indices.push(cycle[0],cycle[1],cycle[2],cycle[0],cycle[2],cycle[3])
      }
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
    geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length/3*2),2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide}))
    mesh.axes=axes
    mesh.name=species+' · fused bole and scaffold'
    mesh.userData.level=mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  return {add,finish}
}
