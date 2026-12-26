import * as T from 'three'
import {grid,world} from '../../survey/southRoads.js'
import {heightAt,terrainRevision} from '../terrain.js'
import {growthAt} from '../cover.js'
import {mobile} from '../../core/device.js'
import {inReach,habitat,planting} from './habitat.js'
import {channelAt} from './channel.js'
import {leafSources} from './specimenView.js'
import {current,evergreen,phenology} from './season.js'
import {canopy} from './stand.js'
import {environment} from './environment.js'

const tau=Math.PI*2
const shadeBySpecies=species=>phenology(species).leaf
const litterBySpecies=species=>{
  if(evergreen(species))return .035
  const {leaf,bronze}=phenology(species)
  return .07+bronze*(1-leaf)*.93+.31*Math.max(0,1-current.day/126)
}
const crownAt=canopy(planting)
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
  }else if(kind==='bluebell'){
    // A spring colony. Nodding flowers hang from one side of the raceme.
    for(let i=0;i<7;i++){
      const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),x=.14*dx,z=.14*dz,h=.25+.14*rand()
      const at=(t,w=0)=>[x+.11*dx*t**4-w*dz,h*t-w,z+.11*dz*t**4+w*dx]
      for(let j=0;j<5;j++){
        const u=j*.2
        tri(at(u,-.002),at(u,.002),at(u+.2,.002),[.38,.57,.08])
        tri(at(u,-.002),at(u+.2,.002),at(u+.2,-.002),[.38,.57,.08])
        const b=a+j*1.26,ux=Math.cos(b),uz=Math.sin(b)
        const blade=(t,s)=>[x+.1*ux*t+s*uz,.19*Math.sin(t*2.25)-.022,z+.1*uz*t-s*ux]
        tri(blade(0,-.008),blade(0,.008),blade(.63,.007),[.22,.48,.11])
        tri(blade(0,-.008),blade(.63,.007),blade(.63,-.007),[.19,.34,.09])
        tri(blade(.63,-.007),blade(.63,.007),blade(1,0),[.34,.57,.12])
      }
      for(let k=0;k<9;k++){
        const u=.61+.39*k/8,b=a+.76*Math.sin(k*2.4)
        const [X,Y,Z]=at(u),mid=[X+.037*Math.cos(b),Y+.008,Z+.037*Math.sin(b)]
        tri([X,Y,Z],at(u-.012),mid,[.35,.52,.07])
        for(let j=0;j<4;j++){
          const lip=q=>[mid[0]+.011*Math.cos(q),Y-.019,mid[2]+.011*Math.sin(q)]
          tri(mid,lip(j*tau/4),lip((j+1)*tau/4),[.28,.2,.91])
        }
      }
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
      const curl=.21+.49*rand()
      const point=(t,s)=>{
        const r=.05+(sedge?curl*t*t*.63:t*.3)
        const y=sedge?t*(1.19-curl*t**2):t+.33*Math.sin(t*3.8)
        return [dx*r+s*dz,h*y-.045,dz*r-s*dx]
      }
      const w=sedge?.005:.008
      tri(point(0,-w),point(0,w),point(.55,w),leaf)
      tri(point(0,-w),point(.55,w),point(.55,-w),leaf)
      if(sedge){
        tri(point(.55,-w),point(.55,w),point(.84,w*.61),leaf)
        tri(point(.55,-w),point(.84,w*.61),point(.84,-w*.61),leaf)
        tri(point(.84,-w*.61),point(.84,w*.61),point(1,0),leaf)
      }else tri(point(.55,-w),point(.55,w),point(1,0),leaf)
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
  const spring=Math.max(0,1-((current.day-126)/21)**2)
  const litterLimit=mobile?3800:7000
  let lastA=Infinity,lastB=Infinity,revision,weather,trees=[]
  function put(kind,x,y,z,size,turn,tint,light,roll=0){
    let mesh=groups.get(kind)
    if(!mesh){
      const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
      if(kind!=='litter'&&kind!=='fall')material.defines={GROWTH:1}
      const count=kind==='fall'?256:kind==='litter'?litterLimit:kind==='bluebell'?280:1400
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
      trees=planting.filter(t=>phenology(t.species).fall&&Math.hypot(t.a-a,t.b-b)<radius)
      const {wetness,snow}=environment
      for(let i=a-radius;i<=a+radius;i++)for(let j=b-radius;j<=b+radius;j++){
        const fade=Math.min(1,(radius-Math.hypot(i-a,j-b))*.31)
        if(fade<=0)continue
        const rand=random(i,j),u=i+rand(),v=j+rand(),s=habitat(u,v)
        if(!s||s.water||s.use==='outside'||s.use==='arable'||s.use==='walk'||s.use==='bed')continue
        const cut=growthAt(u,v)
        if(!cut||cut>.54||channelAt(u,v)?.distance<1.25)continue
        const [x,z]=world(u,v)
        if(!clear(u,v,x,z))continue
        const crown=crownAt(u,v,shadeBySpecies,litterBySpecies)
        const y=heightAt(x,z),shade=crown.shade,light=(.83+.44*rand())*(1-.59*shade)*(1-.21*wetness)
        const patch=.5+.23*Math.sin(u*.67+v*.43)+.22*Math.sin(v*.84-u*.28)
        const mown=s.use==='lawn'||s.use==='garden'
        const damp=Math.min(1,s.moisture+wetness*.32*(1-s.drainage))
        const woodland=s.use==='wood'||s.hedge||s.use==='rough'&&s.shade>.22
        if(!mown&&s.wear<.55&&s.compaction<.67&&(cut>.04||woodland)){
          const vigour=fade*(.61+.44*rand()+.43*s.fertility)*(1-.33*s.exposure)*(1-.52*snow)
          const size=vigour*current.growth
          if((s.margin||s.use==='marsh')&&rand()<damp*patch)
            put('sedge',x,y,z,size,rand()*tau,0x839046,light)
          else if(woodland&&spring&&rand()<patch*(1-shade)*s.organic*1.44)
            put('bluebell',x,y,z,vigour*spring,rand()*tau,0xffffff,light)
          else if(s.hedge&&rand()<.67*(1-shade))put('bramble',x,y,z,size,rand()*tau,0x506328,light)
          else if((woodland||shade>.13)&&rand()<patch*(.38+damp)*(.75+s.acidity*.46))
            put('fern',x,y,z,size,rand()*tau,0x7a9538,light)
          else if(rand()<current.bloom*.38*patch**2*(1-shade))
            put('flower',x,y,z,size,rand()*tau,0xfff5d4,light)
        }
        const n=Math.floor(crown.litter*(1-.8*s.wear)*(mown?3:28)*(1-snow)+rand())
        for(let k=0;k<n;k++){
          const X=x+rand()-.5,Z=z+rand()-.5
          const [easting,southing]=grid(X,Z)
          if(!growthAt(easting,southing))continue
          put('litter',X,heightAt(X,Z)+.014,Z,fade*(.63+rand()*.53),rand()*tau,
            rand()<.4?0xb47a34:0x79532e,light)
        }
      }
    }
    for(const mesh of groups.values())publish(mesh)
  }
  return (eye,clock)=>{
    const [u,v]=grid(eye.x,eye.z),a=Math.floor(u),b=Math.floor(v)
    const weatherStep=Math.round(environment.wetness*5)+10*Math.round(environment.snow*5)
    if(a!==lastA||b!==lastB||revision!==terrainRevision||weather!==weatherStep){
      if(inReach(a,b,radius)||trees.length||groups.size&&inReach(lastA,lastB,radius))refresh(a,b)
      lastA=a;lastB=b;revision=terrainRevision;weather=weatherStep
    }
    const falling=groups.get('fall')
    if(falling)falling.count=0
    const wind=1+environment.storm*2.3
    for(const t of trees){
      const sites=leafSources.get(t.a+','+t.b)
      if(!sites)continue
      const rand=random(t.seed,42)
      for(let i=0;i<t.height*2.5*phenology(t.species).fall*(1+.48*environment.storm);i++){
        const {x,y,z}=sites[Math.floor(rand()*sites.length)]
        const p=rand()*tau,h=y-heightAt(x,z)
        const age=(clock*(.86+.39*rand())+rand()*h)%(h+2)
        const X=x+.26*wind*age+.32*Math.sin(age*2+p)
        const Z=z+.12*wind*age+.24*Math.cos(age*1.7+p)
        const floor=heightAt(X,Z)+.014,Y=Math.max(floor,y-age)
        put('fall',X,Y,Z,.91,p+age,0xcd8327,1,Y<=floor?0:age*2.4)
      }
    }
    if(groups.has('fall'))publish(groups.get('fall'))
  }
}
