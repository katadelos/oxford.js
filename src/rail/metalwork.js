import * as T from 'three'

// Sections in actual vehicle coordinates. Keep continuous vertex normals
// around rolled edges, but duplicate the rings at a change of material.
const pi=Math.PI
export function metalwork(f){
  const positions=[],colours=[],indices=[]
  const colour=new T.Color()
  function surface(m,n,paint,at){
    const first=positions.length/3
    colour.set(paint)
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const [x,y,z,c=1]=at(i,j)
      positions.push(x,y,z)
      colours.push(c*colour.r,c*colour.g,c*colour.b)
      if(!i||!j)continue
      const k=first+i*(n+1)+j
      indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  function turn(x,y,z,profile,paint,axis='y',segments=24){
    surface(profile.length-1,segments,paint,(i,j)=>{
      const [r,h,c]=profile[i],angle=2*pi*j/segments,a=Math.cos(angle)*r,b=Math.sin(angle)*r
      if(axis==='x')return [x+h,y+b,z+a,c]
      if(axis==='z')return [x+b,y+a,z+h,c]
      return [x+a,y+h,z+b,c]
    })
  }
  function pipe(path,r,paint,closed=false){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),closed)
    const m=path.length*3,{normals,binormals}=curve.computeFrenetFrames(m,closed)
    const points=curve.getSpacedPoints(m)
    surface(m,8,paint,(i,j)=>{
      const a=pi*j/4,p=points[i].clone().addScaledVector(normals[i],r*Math.cos(a))
        .addScaledVector(binormals[i],r*Math.sin(a))
      return [p.x,p.y,p.z,.81+.19*Math.sin(a)]
    })
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    mesh.receiveShadow=true
    f.add(mesh)
  }
  return {surface,turn,pipe,finish}
}
