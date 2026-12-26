import * as T from 'three'
import {grid,world} from '../../survey/southRoads.js'
import {heightAt,terrainRevision} from '../terrain.js'
import {growthAt} from '../cover.js'
import {mobile} from '../../core/device.js'
import {inReach,habitat,planting} from './habitat.js'
import {channelAt} from './channel.js'
import {leafSources} from './specimenView.js'
import {current} from './season.js'

const tau=Math.PI*2
function random(a,b){
  let n=Math.imul(a,73856093)^Math.imul(b,19349663)
  return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
}

// All shapes measured in metres. A clump owns its stems and folded blades.
// Bend only rooted growth. Dry leaves conform to the terrain separately.
function form(kind){
  const p=[],c=[],rand=random(12,56)
  function tri(a,b,d,tone){
    p.push(...a,...b,...d)
    for(const k of [.69,.95,1.13])c.push(k*tone[0],k*tone[1],k*tone[2])
  }
  const leaf=[.9,1,.72]
  if(kind==='litter'){
    for(const s of [-1,1]){
      const a=[0,0,-.049],b=[s*.026,.007,-.011],d=[0,.004,.042]
      tri(a,b,d,leaf)
      tri(d,b,[s*.018,.011,.026],leaf)
    }
  }else if(kind==='flower'){
    for(let i=0;i<6;i++){
      const a=i*2.4,x=.25*Math.cos(a),z=.25*Math.sin(a),h=.38+rand()*.34
      tri([x*.7,-.08,z*.7],[x+.006,h,z],[x-.006,h,z],[.28,.44,.09])
      for(let j=0;j<9;j++){
        const u=x+.042*Math.cos(j*2.4),v=z+.042*Math.sin(j*2.4)
        tri([u-.019,h,v],[u,h+.019,v+.025],[u+.024,h,v-.013],[1,.98,.8])
      }
    }
  }else{
    const sedge=kind==='sedge',fern=kind==='fern'
    for(let i=0;i<(sedge?44:15);i++){
      const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),h=(sedge?.79:fern?.45:.62)*(.5+.52*rand())
      const point=(t,s)=>[dx*(.08+t*.3)+s*dz,h*(t+(sedge?0:.33*Math.sin(t*3.8)))-.045,dz*(.08+t*.3)-s*dx]
      const w=sedge?.019:.008
      tri(point(0,-w),point(0,w),point(.55,w),leaf)
      tri(point(0,-w),point(.55,w),point(.55,-w),leaf)
      tri(point(.55,-w),point(.55,w),point(1,0),leaf)
      if(!sedge)for(const sign of [-1,1])for(let t=.3;t<.98;t+=fern?.078:.17){
        const w=sign*(fern?.097:.121)*Math.sin(2.8*t)
        tri(point(t,0),point(t+.06,w),point(t+(fern?.075:.2),0),leaf)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals()
  return g
}

export function communities(scene,clear){
  const radius=mobile?15:23
  const groups=new Map(),pose=new T.Object3D(),colour=new T.Color()
  let lastA=Infinity,lastB=Infinity,revision,trees=[]
  function put(kind,x,y,z,size,turn,tint,light,roll=0){
    let mesh=groups.get(kind)
    if(!mesh){
      const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
      if(kind!=='litter'&&kind!=='fall')material.defines={GROWTH:1}
      const count=kind==='fall'?256:kind==='litter'?6000:1400
      mesh=new T.InstancedMesh(form(kind==='fall'?'litter':kind),material,count)
      mesh.count=0
      mesh.name='Understorey · '+kind
      mesh.userData.level=mesh.receiveShadow=true
      mesh.frustumCulled=false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      groups.set(kind,mesh)
      scene.add(mesh)
    }
    if(mesh.count===mesh.instanceMatrix.count)return
    pose.position.set(x,y,z)
    pose.scale.setScalar(size)
    pose.rotation.set(roll,turn,0)
    pose.updateMatrix()
    mesh.setMatrixAt(mesh.count,pose.matrix)
    mesh.setColorAt(mesh.count++,colour.setHex(tint).multiplyScalar(light))
  }
  function publish(mesh){
    mesh.visible=mesh.count>0
    if(mesh.visible)mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
  }
  function refresh(a,b){
    for(const mesh of groups.values())mesh.count=0
    trees=[]
    if(inReach(a,b,radius)){
      trees=planting.filter(t=>t.species!=='holly'&&Math.hypot(t.a-a,t.b-b)<radius)
      for(let i=a-radius;i<=a+radius;i++)for(let j=b-radius;j<=b+radius;j++){
        const fade=Math.min(1,(radius-Math.hypot(i-a,j-b))*.31)
        if(fade<=0)continue
        const rand=random(i,j),u=i+rand(),v=j+rand(),s=habitat(u,v)
        if(!s||s.water||s.use==='outside'||s.use==='arable')continue
        const cut=growthAt(u,v)
        if(!cut||cut>.54||channelAt(u,v)?.distance<1.25)continue
        const [x,z]=world(u,v)
        if(!clear(u,v,x,z))continue
        const y=heightAt(x,z),shade=s.shade*current.leaf,light=(.83+.44*rand())*(1-.59*shade)
        const patch=.5+.23*Math.sin(u*.67+v*.43)+.22*Math.sin(v*.84-u*.28)
        if(s.wear<.55&&cut>.04){
          const size=fade*(.75+.49*rand())*current.growth
          if((s.margin||s.use==='marsh')&&rand()<s.moisture*patch)
            put('sedge',x,y,z,size,rand()*tau,0x839046,light)
          else if(s.hedge&&rand()<.56)put('bramble',x,y,z,size,rand()*tau,0x506328,light)
          else if(shade>.13&&rand()<patch*.51)put('fern',x,y,z,size,rand()*tau,0x7a9538,light)
          else if(rand()<current.bloom*.28*patch**2)
            put('flower',x,y,z,size,rand()*tau,0xfff5d4,light)
        }
        const n=s.litter*(1-.8*s.wear)*(3+23*current.bronze)
        for(let k=0;k<n;k++){
          const X=x+rand()-.5,Z=z+rand()-.5
          put('litter',X,heightAt(X,Z)+.014,Z,fade*(.63+rand()*.53),rand()*tau,
            rand()<.4?0xb47a34:0x79532e,light)
        }
      }
    }
    for(const mesh of groups.values())publish(mesh)
  }
  return (eye,clock)=>{
    const [u,v]=grid(eye.x,eye.z),a=Math.floor(u),b=Math.floor(v)
    if(a!==lastA||b!==lastB||revision!==terrainRevision){
      if(inReach(a,b,radius)||trees.length||groups.size&&inReach(lastA,lastB,radius))refresh(a,b)
      lastA=a;lastB=b;revision=terrainRevision
    }
    if(!current.fall)return
    const falling=groups.get('fall')
    if(falling)falling.count=0
    for(const t of trees){
      const sites=leafSources.get(t.a+','+t.b)
      if(!sites)continue
      const rand=random(t.seed,42)
      for(let i=0;i<t.height*2.5*current.fall;i++){
        const {x,y,z}=sites[Math.floor(rand()*sites.length)]
        const p=rand()*tau,h=y-heightAt(x,z)
        const age=(clock*(.86+.39*rand())+rand()*h)%(h+2)
        const X=x+.26*age+.32*Math.sin(age*2+p)
        const Z=z+.12*age+.24*Math.cos(age*1.7+p)
        const floor=heightAt(X,Z)+.014,Y=Math.max(floor,y-age)
        put('fall',X,Y,Z,.91,p+age,0xcd8327,1,Y<=floor?0:age*2.4)
      }
    }
    if(groups.has('fall'))publish(groups.get('fall'))
  }
}
