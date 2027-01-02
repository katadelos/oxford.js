// Authoring, archive compilation and the streaming worker use this same
// function. Cross products use doubles, each addition rounds into the
// Float32 accumulator and the final normalisation follows Three's order.
// The caller provides a zeroed array of the same length as the positions.
// The area-weighted field stays the archive predictor. For smooth static
// relief, mark only vertices where the incident planes actually turn.
export function normalField(p,indices,n,smooth=false){
  const bent=smooth?new Uint8Array(p.length/3):null
  function mark(i,x,y,z,size){
    const a=n[i],b=n[i+1],c=n[i+2],dot=a*x+b*y+c*z
    if(dot<0||dot*dot<(a*a+b*b+c*c)*size*(1-1e-10))bent[i/3]=1
  }
  for(let i=0;i<indices.length;i+=3){
    const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2]
    const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2]
    const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2]
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
    if(bent){
      const size=x*x+y*y+z*z
      mark(a,x,y,z,size)
      mark(b,x,y,z,size)
      mark(c,x,y,z,size)
    }
    n[a]+=x;n[a+1]+=y;n[a+2]+=z
    n[b]+=x;n[b+1]+=y;n[b+2]+=z
    n[c]+=x;n[c+1]+=y;n[c+2]+=z
  }
  if(bent)weightCorners()
  for(let i=0;i<n.length;i+=3){
    const x=n[i],y=n[i+1],z=n[i+2]
    const scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
    n[i]=x*scale;n[i+1]=y*scale;n[i+2]=z*scale
  }

  // A quad's diagonal splits two corner angles, not the other two. Weight
  // each unit face normal by the angle at the vertex so an extra station
  // or the diagonal direction cannot twist the highlight on a straight pipe.
  // Separate indices still break the field at every cut arris and end cap.
  function weightCorners(){
    function add(i,dot,x,y,z,size){
      if(!bent[i/3])return
      const w=Math.atan2(size,dot)/size
      n[i]+=x*w;n[i+1]+=y*w;n[i+2]+=z*w
    }
    for(let i=0;i<bent.length;i++)if(bent[i])n[3*i]=n[3*i+1]=n[3*i+2]=0
    for(let i=0;i<indices.length;i+=3){
      if(!(bent[indices[i]]|bent[indices[i+1]]|bent[indices[i+2]]))continue
      const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2]
      const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2]
      const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2]
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
      const size=Math.sqrt(x*x+y*y+z*z)
      if(!size)continue
      const dot=ux*vx+uy*vy+uz*vz
      add(a,vx*vx+vy*vy+vz*vz-dot,x,y,z,size)
      add(b,dot,x,y,z,size)
      add(c,ux*ux+uy*uy+uz*uz-dot,x,y,z,size)
    }
  }
}
