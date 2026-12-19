import * as T from 'three'

// The cut trunk in Wren's Cottage (Wolvercote History Society, 1905)
// carries a close fan of upright rods. Taunt's Trout view of 1897 shows
// both regrowth and recently cut limbs. The amount of leaf and the
// choice of willow on the river margins are interpretations.
export function wolvercotTree(willow){
  const V=T.Vector3,up=new V(0,1,0)
  const wood=[],normals=[],grain=[],indices=[]
  function limb(start,end,radius,tip,sides=4){
    const axis=end.clone().sub(start),length=axis.length()
    const turn=new T.Quaternion().setFromUnitVectors(up,axis.normalize())
    // Overlap adjacent limbs so an angled joint cannot show sky.
    const tube=new T.CylinderGeometry(tip,radius,length+radius*.64,sides,1,true)
    tube.applyQuaternion(turn).translate(...start.clone().lerp(end,.5).toArray())
    const base=wood.length/3
    for(const id of tube.index.array)indices.push(id+base)
    wood.push(...tube.attributes.position.array)
    normals.push(...tube.attributes.normal.array)
    const uv=tube.attributes.uv
    for(let i=0;i<uv.count;i++)grain.push(uv.getX(i),uv.getY(i)*length/(6*radius))
  }

  // Leaf sprays hang from the ends of the growing rods. On a fruit
  // tree they fan sideways from the low spreading scaffold branches.
  const leaves=[],light=[],uv=[],colours=[],offsets=[],faces=[]
  function spray(p,angle,r,h,lean){
    const base=leaves.length/3
    const dx=new V(Math.cos(angle),0,Math.sin(angle))
    const dy=new V(-dx.z*Math.sin(lean),Math.cos(lean),dx.x*Math.sin(lean))
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const arm=dx.clone().multiplyScalar(x*r).addScaledVector(dy,y*h)
      const q=p.clone().add(arm)
      leaves.push(q.x,q.y,q.z)
      offsets.push(arm.x,arm.y,arm.z)
      light.push(...new V(q.x,q.y-.59,q.z).normalize().toArray())
      uv.push(.5+.5*x,.5+.5*y)
      const value=.46+.78*q.y+.05*y
      colours.push(value*.96,value,value*(willow?1.08:.94))
    }
    faces.push(base,base+1,base+2,base,base+2,base+3)
  }
  const foot=new V(0,-.09,0),root=new V(.003,.063,-.012)
  const joint=new V(.022,willow?.355:.302,.015),head=new V(.028,.433,.009)
  limb(foot,root,willow?.079:.052,willow?.051:.027,8)
  limb(root,joint,willow?.053:.028,willow?.039:.019,8)
  if(willow){
    limb(joint,head,.039,.069,8)
    limb(head,new V(.019,.473,.012),.069,0,8)
  }
  for(let i=0;i<(willow?9:6);i++){
    const angle=2.4*i
    const reach=(willow?.175:.259)+.046*Math.sin(i*4)
    const base=willow?head:joint
    const tip=new V(reach*Math.cos(angle),(willow?.75:.663)+.083*Math.cos(i*5),reach*Math.sin(angle))
    const elbow=base.clone().lerp(tip,willow?.4:.6)
    elbow.y-=willow?.024:.098
    elbow.x+=.045*Math.cos(angle+.73)
    limb(base,elbow,willow?.015:.017,.009)
    limb(elbow,tip,.009,.002)
    if(willow)limb(head,head.clone().add(new V(.075*Math.cos(angle),.056,.075*Math.sin(angle))),.024,.013)
    else limb(elbow,tip.clone().add(new V(.092*Math.sin(angle),.054,-.092*Math.cos(angle))),.009,.002)
    for(let j=0;j<4;j++){
      const a=angle+j*1.6
      const p=tip.clone().add(new V(.065*Math.cos(a),.048*Math.sin(2*a),.065*Math.sin(a)))
      spray(p,a,willow?.098:.166,willow?.192:.151,(willow?.31:1.06)*Math.cos(a))
    }
  }
  for(let i=0;i<7;i++)spray(new V(.063*Math.sin(i),.74+.095*Math.sin(i*2),.061*Math.cos(i)),i*2.4,.158,.167,i*.23)
  const crown=new T.BufferGeometry(),trunk=new T.BufferGeometry()
  for(const [mesh,p,n,t,ids] of [[crown,leaves,light,uv,faces],[trunk,wood,normals,grain,indices]]){
    mesh.setAttribute('position',new T.Float32BufferAttribute(p,3))
    mesh.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    mesh.setAttribute('uv',new T.Float32BufferAttribute(t,2))
    mesh.setIndex(ids)
  }
  crown.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  crown.setAttribute('twigOffset',new T.Float32BufferAttribute(offsets,3))
  // Field batches share one visibility bound between the two meshes.
  crown.computeBoundingSphere()
  trunk.computeBoundingSphere()
  crown.boundingSphere.union(trunk.boundingSphere)
  const tints=willow?[0x889c62,0x77925e,0x8b9e6a]:[0x74903d,0x627f34,0x819342]
  return {crown,trunk,tints,bark:willow?0x695c4a:0x5b4637}
}
