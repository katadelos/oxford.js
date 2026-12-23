import * as T from 'three'

// Work in world metres. For each pair test whether the entire inner box,
// translated upwards by d and dilated horizontally by k*d, fits inside
// the blocker. Every ray to an eye above that cone then crosses an opaque
// face. A small inset excludes touching surfaces and coplanar trim.
const inset=.015
const pose=new T.Matrix4(),inverse=new T.Matrix4()
const axes=new Float64Array(6),limits=new Float64Array(6),basis=new Float64Array(12)

function cone(target,blocker){
  const m=target.matrix,n=blocker.normals
  const x=m[12]-blocker.matrix[12],y=m[13]-blocker.matrix[13],z=m[14]-blocker.matrix[14]
  for(let i=0;i<12;i+=4){
    const a=n[i],b=n[i+1],c=n[i+2]
    basis[i]=a*x+b*y+c*z
    basis[i+1]=.5*(a*m[0]+b*m[1]+c*m[2])
    basis[i+2]=.5*(a*m[4]+b*m[5]+c*m[6])
    basis[i+3]=.5*(a*m[8]+b*m[9]+c*m[10])
    axes[i/2]=b
    axes[i/2+1]=Math.sqrt(a*a+c*c)
  }
  // A thin roof can cover a tall wall. Let each corner reach the roof
  // at its own height. For any fixed ray direction the covered region
  // is convex, so eight successful corner tests cover the entire box.
  let width=Infinity
  for(let j=0;j<8;j++){
    const u=j&1?1:-1,v=j&2?1:-1,w=j&4?1:-1
    for(let i=0;i<12;i+=4){
      const p=basis[i]+u*basis[i+1]+v*basis[i+2]+w*basis[i+3]
      const h=n[i+3]
      if(h<=0||Math.abs(p)>=h&&p*axes[i/2]>=0)return 0
      limits[i/2]=h-p
      limits[i/2+1]=h+p
    }
    width=Math.min(width,corner())
    if(width<=.125)return 0
  }
  return width
}

function corner(){
  // Each face gives a linear constraint on u=1/d:
  // normal.y + k*length(normal.xz) <= clearance*u.
  // Intersect the lower and upper limits on u to find the widest cone.
  let width=Infinity
  for(let i=0;i<6;i++){
    const hi=limits[i]
    if(hi>0)continue
    const row=i&~1,b=axes[row]*(i&1?-1:1),c=axes[row+1]
    if(c)width=Math.min(width,-b/c)
    for(let j=0;j<6;j++){
      const lo=limits[j]
      if(lo<=0)continue
      const k=j&~1,d=axes[k]*(j&1?-1:1),e=axes[k+1]
      const numerator=hi*d-lo*b
      if(numerator<=0)return 0
      const denominator=lo*c-hi*e
      if(denominator>0)width=Math.min(width,numerator/denominator)
    }
  }
  return width
}

function box(mesh,id,record){
  mesh.getMatrixAt(id,pose)
  pose.premultiply(mesh.matrixWorld)
  const m=pose.elements
  record.matrix.set(m)
  record.x=.5*(Math.abs(m[0])+Math.abs(m[4])+Math.abs(m[8]))
  record.z=.5*(Math.abs(m[2])+Math.abs(m[6])+Math.abs(m[10]))
  record.top=m[13]+.5*(Math.abs(m[1])+Math.abs(m[5])+Math.abs(m[9]))
  if(!(pose.determinant()>0))return false
  const inv=inverse.copy(pose).invert().elements,n=record.normals
  for(let i=0;i<3;i++){
    const w=1/Math.hypot(inv[i],inv[i+4],inv[i+8])
    n[4*i]=inv[i]*w
    n[4*i+1]=inv[i+4]*w
    n[4*i+2]=inv[i+8]*w
    n[4*i+3]=w*.5-inset
  }
  return true
}

// A shell stores omissions from an ordered list of existing affine
// records. A blocker must be resident whenever its target is selected.
// Only use a coarser or equal band in this mesh, with no per-run range
// cutoff. A ray hitting the target then crosses the blocker's cluster
// too. Strictly increasing top heights make these dependencies acyclic.
const boxes=[],masks=new Uint32Array(3),slopes=new Uint32Array(96)
export function compileAerial(mesh,clusters){
  const {material,geometry}=mesh
  if(!material.defines?.BOX||material.transparent||material.alphaTest||!material.depthWrite||
      material.map||mesh.bindInstances||geometry.type!=='BoxGeometry'||
      geometry.parameters.width!==1||geometry.parameters.height!==1||geometry.parameters.depth!==1)return
  const rows=[]
  let end=0
  for(let i=0;i<clusters.length;i+=7){
    const first=clusters[i+4],count=clusters[i+5],range=clusters[i+6]
    if(range<=380)break
    // Include later instances in the same prefix. Selection never
    // bisects a range, even when an adjoining cluster is off screen.
    if(end===first){
      let j=i
      while(j<clusters.length&&clusters[j+6]===range){
        end+=clusters[j+5]
        j+=7
      }
      for(let k=first;k<end;k++){
        const b=boxes[k]??={matrix:new Float64Array(16),normals:new Float64Array(12)}
        b.solid=box(mesh,k,b)
      }
    }
    if(count>slopes.length)continue
    const ceiling=clusters[i+1]+clusters[i+3]
    let threshold=65535
    for(let j=0;j<count;j++){
      const target=boxes[first+j]
      let width=0
      for(let k=0;k<end;k++){
        const block=boxes[k]
        if(!block.solid||block.top>ceiling||block.top<target.top+inset||
          block.x<target.x+Math.abs(block.matrix[12]-target.matrix[12])||
          block.z<target.z+Math.abs(block.matrix[14]-target.matrix[14]))continue
        width=Math.max(width,cone(target,block))
      }
      // A single fixed-point threshold for the broadest safe viewing
      // cone. Round towards steeper eyes so quantisation cannot open it.
      const slope=width>.125?Math.ceil(256/width):65535
      slopes[j]=slope
      if(slope<threshold)threshold=slope
    }
    if(threshold===65535)continue
    masks.fill(0)
    for(let j=0;j<count;j++)if(slopes[j]<=threshold)masks[j>>5]|=1<<(j&31)
    rows.push(i/7,threshold,...masks)
  }
  if(rows.length)return new Uint32Array(rows)
}
