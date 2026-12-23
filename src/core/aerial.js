import * as T from 'three'

const sphere=new T.Sphere()

// Only visit a shell when the complete predicted camera path is above
// its visibility cone. Reserve 24 metres for the near plane at wide
// angles, in addition to the maximum eye travel between selections.
export function appendAerial(item,stream,view,eye,margin,scale,clipSphere){
  const {mesh,edges}=item,{orbitClusters:a,aerial:rows,count,staticOffset}=mesh
  // A selected prefix containing fittings needs individual run cutoffs.
  if(mesh.userData.levels.find(level=>level.count===count)?.range<=380)return false
  let first=-1
  for(let i=0;i<rows.length;i+=5){
    const k=rows[i]*7
    if(a[k+4]>=count)break
    const radius=a[k+3]+margin+24
    if(eye.y-a[k+1]>radius+rows[i+1]/256*(Math.hypot(eye.x-a[k],eye.z-a[k+2])+radius)){
      first=i
      break
    }
  }
  if(first<0)return false
  const {array:ids}=stream.ids
  let dst=stream.mesh.count,dirty=stream.dirty,end=stream.end
  for(let k=0;k<a.length&&a[k+4]<count;k+=7){
    const row=first<rows.length&&rows[first]*7===k?first:-1
    if(row>=0)first+=5
    sphere.center.fromArray(a,k)
    sphere.radius=a[k+3]
    if(edges&&clipSphere(view,sphere,edges)<0)continue
    const radius=sphere.radius+margin+24
    const apply=row>=0&&eye.y-a[k+1]>radius+rows[row+1]/256*(Math.hypot(eye.x-a[k],eye.z-a[k+2])+radius)
    const base=staticOffset+a[k+4]
    for(let j=0;j<a[k+5];j++){
      if(apply&&(rows[row+2+(j>>5)]&(1<<(j&31))))continue
      const id=stream.features[base+j]
      if(ids[dst]!==id){
        ids[dst]=id
        dirty=Math.min(dirty,dst)
        end=dst+1
      }
      dst++
    }
  }
  stream.mesh.count=dst
  stream.dirty=dirty
  stream.end=end
  return true
}
