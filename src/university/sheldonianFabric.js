import * as T from 'three'

export const both=[-1,1],pi=Math.PI
export const oak='#77412b',edge='#aa6c40',dark='#43231b',walnut='#5c2e24',gold='#dcab52',cream='#ecd6a8'
export const paint='#f1e3cb',red='#923339',black='#342927',brass='#bf873b'

// A single coloured mesh for non-rectangular fabric (stone arch heads,
// wedge treads, radial boards, plaster and folded lead). Faces are flat.
export function surfaces(){
  const positions=[],colors=[],tint=new T.Color()
  function face(col,...points){
    tint.set(col)
    for(let i=2;i<points.length;i++){
      positions.push(...points[0],...points[i-1],...points[i])
      for(let j=0;j<3;j++)colors.push(tint.r,tint.g,tint.b)
    }
  }
  function slab(points,y,d,col,side=col){
    const top=points.map(([x,z])=>[x,y,z]),base=points.map(([x,z])=>[x,y-d,z])
    face(col,...top)
    face(side,...base)
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length
      face(side,top[i],top[j],base[j],base[i])
    }
  }
  function finish(t){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
    mesh.castShadow=mesh.receiveShadow=true
    t.add(mesh)
  }
  return {face,slab,finish}
}
export function panel(f,x,y,z,w,h,field,rim,depth=.04){
  f.box(x,y,z,w,h,depth,field)
  for(const k of both){
    f.box(x+k*(w/2-.028),y,z+.02,.056,h,depth,rim)
    f.box(x,y+k*(h/2-.024),z+.021,w,.048,depth,rim)
  }
}
export function urn(f,x,y,z,r,col){
  f.cyl(x,y+.38*r,z,.65*r,.88*r,.76*r,col,8)
  f.ball(x,y+1.36*r,z,r,1.03*r,r,col)
  f.cyl(x,y+2.48*r,z,.92*r,.46*r,.47*r,col,8)
  f.ball(x,y+2.95*r,z,.32*r,.41*r,.32*r,col)
}
