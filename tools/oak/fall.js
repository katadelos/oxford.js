import * as T from 'three'
import {random,tau} from '../../src/landscape/v2/wood.js'
import {ground,distance,width,track} from './path.js'

// Sample real shoot positions before thinning the autumn canopy. A shared
// breeze carries both previous falls and the visible, tumbling leaves.
export function leafFall(scene,crowns){
  const rand=random(801)
  const sources=crowns.map(mesh=>{
    const beech=mesh.name.startsWith('beech'),ash=mesh.name.startsWith('ash')
    const colour=mesh.instanceColor.array.slice(),poses=mesh.instanceMatrix.array.slice()
    const count=mesh.count,autumn=new Float32Array(colour.length)
    const c=new T.Color()
    for(let i=0;i<count;i++){
      const t=rand(),light=Math.min(1,.52+colour[3*i+1])
      c.setHex(beech?0x964021:ash?0x74752a:0xb47e17)
      c.lerp(new T.Color(beech?0xf39228:0xf6ce37),t).multiplyScalar(light).toArray(autumn,3*i)
    }
    return {mesh,poses,colour,autumn,count,retain:beech?.74:ash?.38:.57,size:beech?.097:ash?.08:.062}
  })
  const total=sources.reduce((sum,s)=>sum+s.count,0)
  function release(){
    let i=Math.floor(rand()*total)
    for(const s of sources){
      if(i>=s.count){i-=s.count;continue}
      const k=i*16
      return {x:s.poses[k+12],y:s.poses[k+13],z:s.poses[k+14],phase:rand()*tau,
        speed:.74+.65*rand(),size:s.size*(.76+.51*rand()),tint:new T.Color().fromArray(s.autumn,i*3)}
    }
  }
  function drift(p,t){
    const a=p.phase
    const x=p.x+.28*t+.46*(Math.sin(a+t*1.3)-Math.sin(a))+.13*t*Math.sin(a)
    const z=p.z+.29*(Math.cos(a+1.66*t)-Math.cos(a))+.19*t*Math.cos(a)
    return [x,z]
  }
  // Preceding days' fall. Foot traffic displaces loose leaves into both verges.
  const deposits=new Float32Array(401*401)
  for(let i=0;i<145000;i++){
    const p=release()
    let [x,z]=drift(p,(p.y-.7)/p.speed)
    if(distance(x,z)<width(z)&&rand()<.89)x=track(z)+Math.sign(x-track(z))*(width(z)+.34*rand())
    if(Math.abs(x)>19.8||Math.abs(z)>19.8)continue
    const k=Math.round(200+x*10)+401*Math.round(200+z*10)
    for(let j=-2;j<=2;j++)for(let l=-2;l<=2;l++)deposits[k+401*j+l]+=(3-Math.abs(j))*(3-Math.abs(l))/81
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([
    0,0,-.5,-.31,.065,-.08,0,0,.05,.31,.065,-.08,-.24,.1,.22,.24,.1,.22,0,.03,.5],3))
  geometry.setIndex([0,1,2,0,2,3,1,4,2,2,5,3,4,6,2,2,6,5])
  geometry.computeVertexNormals()
  const count=1540,mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide}),count)
  mesh.userData.level=true
  mesh.frustumCulled=false
  mesh.name='Drifting leaves'
  scene.add(mesh)
  const frame=new T.Object3D()
  const particles=Array.from({length:count},()=>{
    const p=release()
    p.age=rand()*Math.max(0,p.y-.7)/p.speed
    return p
  })
  function update(dt){
    if(!mesh.visible)return
    for(let i=0;i<count;i++){
      let p=particles[i]
      if(p.rest>0){
        p.rest-=dt
        if(p.rest>0)continue
        p=particles[i]=release()
        p.age=0
      }
      const t=p.age+=dt,[x,z]=drift(p,t),floor=ground(x,z)+.014
      const y=p.y-t*p.speed+.083*Math.sin(t*5+p.phase)
      if(y<=floor||Math.max(Math.abs(x),Math.abs(z))>19.95){
        if(y<=floor)p.rest=8+rand()*14
        else {p.rest=.01;frame.scale.setScalar(0);frame.updateMatrix();mesh.setMatrixAt(i,frame.matrix);continue}
      }
      frame.position.set(x,Math.max(floor,y),z)
      frame.rotation.set(p.rest?0:t*2.9+p.phase,p.phase+t*1.7,p.rest?0:Math.sin(4*t+p.phase))
      frame.scale.setScalar(p.size)
      frame.updateMatrix()
      mesh.setMatrixAt(i,frame.matrix)
      mesh.setColorAt(i,p.tint)
    }
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
  function season(autumn){
    mesh.visible=autumn
    for(const s of sources){
      const {mesh,poses,colour,count}=s
      const m=mesh.instanceMatrix.array,c=mesh.instanceColor.array
      if(autumn){
        let k=0
        for(let i=0;i<count;i++){
          if((i*.61803399)%1>s.retain)continue
          m.set(poses.subarray(16*i,16*i+16),16*k)
          c.set(s.autumn.subarray(3*i,3*i+3),3*k++)
        }
        mesh.count=k
      }else{
        m.set(poses);c.set(colour);mesh.count=count
      }
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
  }
  return {deposits,season,update}
}
