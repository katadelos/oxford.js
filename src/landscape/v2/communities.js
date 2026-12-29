import * as T from 'three'
import {angle,grid,world} from '../../survey/southRoads.js'
import {heightAt,terrainRevision} from '../terrain.js'
import {growthAt} from '../cover.js'
import {profile} from '../../engine/profile.js'
import {habitat,nearHabitat,nearbyTrees} from './habitat.js'
import {habitatRevision,soilNoise} from './groundRegion.js'
import {landRevision,landUse} from '../ground.js'
import {clearance} from './landUse.js'
import {floorState} from './soil.js'
import {wildPlant} from './wildPlants.js'
import {woodlandForm} from './woodlandFloor.js'
import {groundLeaves} from './hedgeLeaves.js'
import {wetMargin} from './wetMargin.js'
import {wetForms,wetFlora} from './wetFlora.js'
import {hedgeFeet} from './hedgeFeet.js'
import {bankSurface} from '../../water/bankSurface.js'
import {channelAt} from './channel.js'
import {leafSources} from './specimenView.js'
import {current,phenology} from './season.js'
import {environment} from './environment.js'

const tau=Math.PI*2
const smooth=T.MathUtils.smoothstep
function random(a,b){
  let n=Math.imul(a,73856093)^Math.imul(b,19349663)
  n=Math.imul(n^(n>>>16),0x7feb352d)
  return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
}

// All shapes measured in metres. A clump owns its stems and folded blades.
// Bend only rooted growth. Dry leaves conform to the terrain separately.
function form(kind,material){
  if(wetForms[kind])return wetFlora(kind)
  const p=[],c=[],rand=random(12,56)
  const tree=kind==='holly'||kind==='hazel'
  const foliage=tree||kind==='bramble'||kind==='dock'||kind==='rosette'||kind==='mercury'
  const uv=[],arms=[],binding=[]
  function tri(a,b,d,tone,leaf,root,cell){
    p.push(...a,...b,...d)
    if(!foliage){
      for(const k of [.69,.95,1.13])c.push(k*tone[0],k*tone[1],k*tone[2])
      return
    }
    // The last cell is opaque stem. Keep the attachment fixed in
    // both wind paths, including where a blade meets a bowed cane.
    for(const [i,v] of [a,b,d].entries()){
      const t=leaf?leaf[i*2+1]:0
      if(leaf)uv.push(.5*((cell&1)+leaf[i*2]),1-.5*((cell>>1)+t))
      else uv.push(.75,.25)
      const light=leaf?.96+.23*t:.94
      c.push(light*tone[0],light*tone[1],light*tone[2])
      if(!tree)binding.push(0,Math.round(255*t),0,3)
      else if(root)arms.push(v.x-root.x,v.y-root.y,v.z-root.z)
      else arms.push(0,0,0)
    }
  }
  if(kind==='litter'){
    // Curl the margin above the midrib. The tip turns over on one
    // side and a short petiole protrudes from the opposite end.
    const a=[0,.003,-.038],mid=[0,0,-.006],tip=[.006,.007,.049]
    tri([-.002,.004,-.033],[.002,.004,-.033],[-.004,.012,-.062],[.7,.52,.31])
    for(const s of [-1,1]){
      const hue=s>0?[1.04,.96,.69]:[.78,.83,.65]
      const heel=[s*.018,.008,-.027],rim=[s*.027,.012-.006*s,-.007]
      const curl=[s*.02,.014+.008*s,.019]
      tri(a,heel,mid,hue)
      tri(mid,heel,rim,hue)
      tri(mid,rim,curl,hue)
      tri(mid,curl,tip,hue)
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
  }else woodlandForm(kind,tri,rand)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  if(foliage){
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    material.map=groundLeaves(kind)
    material.alphaTest=.37
    material.defines={TREE:1,CANOPY:1,LANDSCAPE_V2:1}
    if(tree)g.setAttribute('twigOffset',new T.Float32BufferAttribute(arms,3))
    else{
      g.setAttribute('binding',new T.Uint8BufferAttribute(binding,4,true))
      material.defines.HERB=1
    }
  }
  // Include the farthest reach of each tip in a wet gale. The quadratic
  // bend and the much smaller branch sway follow wind.js.
  const rigid=kind==='bough'||kind==='litter'||kind==='twig'||kind==='moss'
  let radius=0
  for(let i=0;i<p.length;i+=3){
    const reach=rigid?0:tree?.095:.63*Math.max(0,p[i+1])**2
    radius=Math.max(radius,Math.hypot(p[i],p[i+2])+reach)
  }
  g.userData.radius=radius
  g.userData.rigid=rigid
  g.computeVertexNormals()
  return g
}

// Wytham Woods management plan 2020–25, annex p.37. Plant associations
// are plausible here, their extent c.1910 inferred. The summer canopy
// determines which colonies establish. Spring light releases the bulbs.
function community(s,patch,u,v,rand,spring,short){
  const {shade,overhead,species,brush,moisture}=s
  const cover=.65*shade+.35*overhead
  const beech=species==='beech',ash=species==='ash'
  const wood=s.use==='wood'||s.use==='rough'&&(overhead>.12||shade>.18)
  const graze=s.use==='pasture'
  // Taunt, Crawley Bridge, POX0091306 (1900). Short pasture reaches
  // right down to the water. Reserve broad stands for marsh and ditches.
  // Keep the low layer under grazed avenues and fruit trees. No stools
  // on the cut side of a hedge or in the run-up to a gate.
  if(short||s.use==='orchard'||s.hedge&&(!brush||s.managed&&!s.raised)){
    if(patch>.63&&rand()<.42*current.growth)return 'rosette'
    return
  }
  if(s.wall<.98&&patch>.47||s.walk<1.2&&patch>.57)
    return s.wall<.98&&patch>.69&&moisture>.43?'dock':'rosette'
  // Inferred nettle colonies on fertile disturbed soil. The sunny face
  // of a bank, a woodland gap and the grazed side grow quite differently.
  if(current.growth>.36&&s.fertility>.42&&moisture>.32&&shade<.71&&s.walk>1.06&&
      (brush||s.wall<1.4||wood&&s.walk<3.1)&&patch>.46&&rand()<patch*.73)return 'nettle'
  if(s.use==='arable')return brush&&patch>.41&&rand()<.78*(1-shade)?'bramble':undefined
  if((s.margin||s.use==='marsh')&&rand()<moisture*patch*(graze?.21:1))return 'sedge'
  if(wood||brush){
    // As in tools/oak/woodland.js, favour colonies below high crowns
    // admitting side light. Leave the deep shade under beech nearly bare.
    const closed=smooth(cover+.095*Math.cos(u+2*v),beech?.32:.39,beech?.68:.78)
    const clearing=soilNoise(.17*u,.16*v)
    const fringe=smooth(clearing,-.11,.48)*smooth(patch,.29,.72)
    if(!s.hedge&&s.trunk>1.15&&s.walk>1.42&&fringe>0){
      if(shade>.26&&overhead>.21&&rand()<.56*fringe*shade)return 'holly'
      if(shade>.065&&shade<.7&&rand()<.47*fringe*(1-closed))return 'hazel'
      if(!beech&&rand()<.68*fringe*(1-closed))return 'bramble'
    }
    if(rand()<closed*.98)return
    if((brush||s.walk<1.53||species==='birch'||shade<.26)&&patch>.41&&
      rand()<(brush?.78:.39)*(1-shade))return 'bramble'
    if(shade>.13&&patch<.49&&rand()<(ash?.93:.63)*(.52+s.fertility)*(1-.35*s.acidity))return 'mercury'
    if(spring&&s.organic>.25&&patch>.43&&rand()<spring*(1-s.shadow)*.85)return 'bluebell'
    if(shade>.12&&patch>.42&&rand()<(.33+.69*moisture)*(.76+.49*s.acidity))return 'fern'
  }
  if(patch>.61&&graze&&rand()<.43*current.growth)return 'rosette'
  if(!wood&&patch>.42&&rand()<current.bloom*(graze?.095:.49)*patch**2*(1-shade))return 'flower'
}

// Use individual tips on resolved specimens. In the field batches sample
// the same leaned, elliptical envelope as the planted crown in survey space.
function releases(t){
  const rand=random(t.seed,42),sites=leafSources.get(t.a+','+t.b)
  const {species,height,radius,aspect}=t
  const turn=angle+t.angle,cos=Math.cos(turn),sin=Math.sin(turn)
  const [a,b]=world(t.a,t.b),ground=heightAt(a,b)
  const result=[]
  const size=species==='birch'?.7:species==='ash'?.9:1
  const tint=species==='beech'?0xcd6a2c:species==='ash'?0xb8a438:0xd7912c
  const count=height*1.65*phenology(species).fall
  for(let i=0;i<count;i++){
    let x,y,z
    if(sites?.length)({x,y,z}=sites[Math.floor(rand()*sites.length)])
    else{
      const p=rand()*tau,r=radius*(.43+.55*rand()),h=height*(.42+.43*rand())
      const dx=r*Math.cos(p)+h*t.lean,dz=r*aspect*Math.sin(p)
      x=a+cos*dx-sin*dz;z=b+sin*dx+cos*dz;y=ground+h
    }
    const h=y-heightAt(x,z)
    if(h>.15)result.push({x,y,z,h,p:tau*rand(),speed:.74+.65*rand(),start:rand(),size,tint})
  }
  return result
}

// The moving window selects roots. Keep their transforms in metres and
// let the renderers trade coverage continuously between window updates.
// Field rings share one pair of limits. Wild plants supply their own.
export function plantBatch(scene,name,shape,material,capacity,range){
  const mesh=new T.InstancedMesh(shape,material,capacity)
  mesh.name=name
  mesh.count=0
  mesh.userData.level=mesh.receiveShadow=true
  mesh.frustumCulled=mesh.visible=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.setColorAt(0,new T.Color())
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  if(range){
    const limits=new T.InstancedBufferAttribute(new Float32Array(2*capacity),2)
    if(range.length)for(let i=0;i<capacity;i++)limits.setXY(i,...range)
    else limits.setUsage(T.DynamicDrawUsage)
    shape.setAttribute('plantRange',limits)
    material.defines??={}
    material.defines.PLANT_RANGE=1
  }
  scene.add(mesh)
  return mesh
}

// A stand reserves enough slots for a whole meadow of one species.
// Upload only the occupied rows. Field rings have fixed range limits.
export function publishPlants(mesh){
  mesh.visible=mesh.count>0
  if(mesh.visible)for(const attr of [mesh.instanceColor,mesh.instanceMatrix,mesh.geometry.attributes.plantRange]){
    if(attr?.usage!==T.DynamicDrawUsage)continue
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,mesh.count*attr.itemSize)
    attr.needsUpdate=true
  }
}

export function communities(scene,clear,cultivated){
  const radius=profile.compact?18:27
  const hedgeRadius=profile.compact?44:64
  const bankRadius=profile.compact?38:48
  const wet=wetMargin(bankRadius,clear)
  const groups=new Map(),pose=new T.Object3D(),colour=new T.Color()
  const feet=hedgeFeet(clear,kind=>groups.get(kind).geometry.userData.radius)
  // When a whole clearing flowers at once, spend each species' slots
  // on the nearest colonies. Walking east must not empty the foreground.
  const cells=[]
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
    const d2=i*i+j*j
    if(d2<radius*radius)cells.push({i,j,d2})
  }
  cells.sort((a,b)=>a.d2-b.d2)
  const spring=Math.max(0,1-((current.day-126)/21)**2)
  const capacities={fall:profile.compact?132:256,litter:profile.compact?3800:7000,bluebell:280,
    cocksfoot:profile.compact?480:780,cowParsley:profile.compact?160:280,
    tussock:profile.compact?640:1200,dock:180,rosette:340,twig:180,moss:140,
    holly:96,hazel:96,bough:240,bramble:400,fern:500,mercury:950,...wetForms,flower:profile.compact?52:112,nettle:profile.compact?72:128}
  let lastA=Infinity,lastB=Infinity,revision,land,stands,weather,lastHeight,active=false,falling=[]
  let previous=new Map(),samples=new Map()
  // Bind wind and snow when daylight traverses the scene. The moving
  // window then needs to update only the instance attributes.
  for(const [kind,capacity] of Object.entries(capacities)){
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    const herb=kind==='flower'||kind==='nettle'||kind==='fern'
    const shape=herb?wildPlant(kind,material):form(kind==='fall'?'litter':kind,material)
    if(!material.defines?.CANOPY&&!shape.userData.rigid)material.defines={GROWTH:1}
    const mesh=plantBatch(scene,'Understorey · '+kind,shape,material,capacity,kind==='litter'||kind==='fall'?null:[])
    groups.set(kind,mesh)
  }
  function put(kind,x,y,z,size,turn,tint,light,reach,space=Infinity,dx=0,dz=0,roll=0){
    const mesh=groups.get(kind)
    if(mesh.count===mesh.instanceMatrix.count||size*mesh.geometry.userData.radius>space)return
    if(roll){
      pose.position.set(x,y,z)
      pose.scale.setScalar(size)
      pose.rotation.set(roll,turn,0)
      pose.updateMatrix()
    }else{
      // Shear the root plane without tipping the growing stems. Fallen
      // wood and each clump of litter lie in the same local tangent plane.
      const c=size*Math.cos(turn),s=size*Math.sin(turn)
      pose.matrix.set(c,0,s,x,dx*c-dz*s,size,dx*s+dz*c,y,-s,0,c,z,0,0,0,1)
    }
    // Leave one cell diagonal for the eye and root within their
    // respective metre squares before retiring an invisible plant.
    mesh.geometry.attributes.plantRange?.setY(mesh.count,reach-1.5)
    mesh.setMatrixAt(mesh.count,pose.matrix)
    mesh.setColorAt(mesh.count++,colour.setHex(tint).multiplyScalar(light))
  }
  function refresh(a,b,above,near,verges,banks,changed){
    for(const mesh of groups.values())mesh.count=0
    falling=[]
    for(const {kind,x,y,z,size,reach,turn,tint,light,space} of banks){
      const span=size*groups.get(kind).geometry.userData.radius
      const fit=Math.min(1,.99*space/span)
      if(fit>.45)put(kind,x,y,z,size*fit,turn,tint,light,reach,space)
    }
    if(verges)feet(a,b,above,hedgeRadius,changed,put)
    if(near){
      const trees=nearbyTrees(a,b,radius).filter(t=>phenology(t.species).fall)
      trees.sort((u,v)=>(u.a-a)**2+(u.b-b)**2-(v.a-a)**2-(v.b-b)**2)
      for(const tree of trees){
        if(falling.length>=capacities.fall)break
        falling.push(...releases(tree))
      }
      for(const cell of cells){
        const i=a+cell.i,j=b+cell.j
        const distance=Math.sqrt(cell.d2+above**2)
        if(distance>=radius)break
        const rand=random(i,j),u=i+rand(),v=j+rand(),cut=growthAt(u,v)
        if(cut>.54)continue
        const [x,z]=world(u,v)
        if(cut===undefined&&landUse(x,z,u,v))continue
        // Only roots entering the window need a fresh canopy and slope.
        const key=i+65536*j,y=heightAt(x,z)
        const s=previous.get(key)??habitat(u,v,y,heightAt)
        if(!s)continue
        samples.set(key,s)
        if(s.water||s.use==='outside'||s.use==='bed'||s.use==='arable'&&!s.brush)continue
        const ride=s.walk<=0&&(s.use==='wood'||s.use==='rough'&&!s.hedge)
        if(!ride&&(cut===0||s.use==='walk'))continue
        const floor=floorState(s),light=floor.light*(.83+.44*rand())
        const mown=s.use==='lawn'||s.use==='garden'||cut<=.1&&!s.hedge&&s.use!=='wood'
        const space=Math.min(clearance(u,v),s.walk,s.trunk)
        // A broad colony follows the soil. Shorter breaks inside it
        // come from browsing, footfall and fallen limbs.
        const patch=.5+.35*soilNoise(.23*u+.12*v,.27*v-.09*u)+.21*soilNoise(.87*u,.74*v)
        const grow=!mown&&space>.15&&s.wear<.55&&s.compaction<.67&&
          (cut===undefined||cut>.04||s.brush||s.use==='wood')
        const short=cut<=.15&&!s.hedge&&s.wall>1&&s.use!=='wood'
        const sheltered=s.trunk<1.55||s.wall<.88
        const moss=sheltered&&s.moisture>.44&&s.shade>.22&&patch<.49
        const kind=grow&&!cultivated(u,v,cut)&&(moss?'moss':community(s,patch,u,v,rand,spring,short))
        const wood=random(i+71,j-29)
        const dead=grow&&!short&&s.use==='wood'&&!s.hedge&&space>.6&&wood()<.084*s.overhead
        const twig=!dead&&!ride&&space>.24&&wood()<(mown?.025:.28)*(s.mulch+.3*s.overhead)
        // Most of the bank of leaves comes to rest at the tread's edge.
        // Thin progressively with distance before filling the fixed buffer.
        const edge=s.walk>0&&s.walk<.65?1+4*(1-s.walk/.65):ride?.68:1
        const density=Math.max(0,1-distance/(radius*.68))**3
        const deposit=random(i-39,j+107)
        const n=Math.floor(floor.litter*edge*(mown?6:83)*density+deposit())
        if(!(kind||dead||twig||n)||channelAt(u,v)?.distance<1.25||bankSurface(u,v,y)||!clear(u,v,x,z))continue
        const dx=heightAt(x+.5,z)-heightAt(x-.5,z),dz=heightAt(x,z+.5)-heightAt(x,z-.5)
        if(kind){
          // Keep woody silhouettes. Stagger the disappearance of low
          // herbs so a whole colony never vanishes in one stride.
          const tall=kind==='holly'||kind==='hazel'||kind==='bramble'
          const reach=radius*(tall?1:.68+.32*rand())
          let size=(.66+.46*rand()+.34*s.fertility)*(1-.27*s.exposure),tint=0xffffff,leafLight=light
          if(kind==='holly'||kind==='hazel'){
            size*=.79+(.43*rand()+.57*patch)*(kind==='holly'?1.61:2.14)
            // On the edge of a ride, allow young growth only inside
            // the remaining clearance, right down to the lowest sprays.
            size=Math.min(size,.94*space/groups.get(kind).geometry.userData.radius)
          }
          else if(kind==='mercury'){
            const leaf=smooth(current.day,54,109)*(1-smooth(current.day,265,333))
            size*=leaf<.05?0:.64+.36*leaf
            tint=leaf>.62?0xffffff:0xe89e60
          }else if(kind==='sedge'){
            size*=(.74+.39*floor.damp)*(.66+.34*current.growth)
          }else if(kind==='rosette'){
            // Seedlings in short grass carry paler, smaller leaves.
            // A dock grows about its taproot, without a second runner.
            const age=rand()
            size*=(.46+.5*current.growth)*(.47+.56*age)
            leafLight*=1.94-.78*age
            if(current.day>245)tint=0xffd693
          }else if(kind==='flower')size*=current.growth*(s.use==='pasture'?.67:1)
          else if(kind==='nettle'){
            size*=(.41+.56*current.growth)*(.85+.36*patch)
            tint=current.day>259?0xdcb57d:0xfff5dc
          }
          else if(kind==='bluebell')size*=.71+.29*spring
          const turn=rand()*tau
          if(size>.04&&distance<reach)put(kind,x,y,z,size,turn,tint,leafLight,reach,space,dx,dz)
          // A runner forks sideways across the slope. Keep the whole
          // daughter clump in its parent's clear circle, including tips.
          if(size>.28&&space>1&&s.species!=='beech'&&distance<radius*.68+size*.67&&
            (kind==='nettle'||kind==='flower'&&patch>.68||kind==='mercury'&&patch<.39||kind==='fern'&&patch>.48||
              kind==='hazel'||kind==='holly'||kind==='bramble')){
            const step=size*(.31+.36*rand()),direction=turn+1.3+rand()
            const X=x+step*Math.cos(direction),Z=z-step*Math.sin(direction)
            const [A,B]=grid(X,Z)
            const cut=growthAt(A,B),lower=kind==='holly'||kind==='hazel'
            const h=heightAt(X,Z)
            if(cut!==0&&!(cut>.54)&&!(cut===undefined&&landUse(X,Z,A,B))&&!cultivated(A,B,cut)&&
                !bankSurface(A,B,h)&&!(channelAt(A,B)?.distance<1.25)&&clear(A,B,X,Z)){
              const companion=lower?s.moisture>.47||current.growth<.6?'fern':'mercury':kind
              const scale=lower?Math.min(1,size*.65):size
              put(companion,X,h,Z,scale*(.65+.48*rand()),turn+2.17,tint,light*.93,radius*.68,space-step,dx,dz)
            }
          }
        }
        if(dead)put('bough',x,y,z,.23+wood()**2*.97,tau*wood(),0xffffff,light,radius,space-.19,dx,dz)
        if(twig)put('twig',x,y,z,.43+.72*wood(),tau*wood(),0xffffff,light,radius,space,dx,dz)
        for(let k=0;k<n;k++){
          const X=x+deposit()-.5,Z=z+deposit()-.5
          const [easting,southing]=grid(X,Z)
          if(!ride&&growthAt(easting,southing)===0)continue
          const fresh=deposit()<floor.fresh,fragment=deposit()
          put('litter',X,heightAt(X,Z)+.012,Z,(fresh?.92:.74)+deposit()*.46,deposit()*tau,
            fresh?0xd88632:fragment<.37?0x542811:0x865431,light,null,Infinity,dx,dz)
        }
      }
    }
    const old=previous
    previous=samples
    samples=old
    samples.clear()
    for(const mesh of groups.values())publishPlants(mesh)
  }
  return (eye,clock)=>{
    const [u,v]=grid(eye.x,eye.z),a=Math.floor(u),b=Math.floor(v)
    const weatherStep=Math.round(environment.wetness*5)+10*Math.round(environment.snow*5)
    const above=Math.min(bankRadius,Math.max(0,Math.round(.81*(eye.y-heightAt(eye.x,eye.z)-3))))
    const changed=revision!==terrainRevision||land!==landRevision||stands!==habitatRevision
    if(a!==lastA||b!==lastB||above!==lastHeight||changed||weather!==weatherStep){
      if(changed)previous.clear()
      const near=above<radius&&nearHabitat(a,b,radius)
      // Verge tufts remain visible beyond the woodland sampling window.
      const verges=near||above<hedgeRadius&&nearHabitat(a,b,hedgeRadius)
      const banks=wet(a,b,above,changed)
      if(active||verges||banks.length)refresh(a,b,above,near,verges,banks,changed)
      lastA=a;lastB=b;active=verges||banks.length>0;lastHeight=above
      revision=terrainRevision;land=landRevision;stands=habitatRevision;weather=weatherStep
    }
    const leaves=groups.get('fall')
    leaves.count=0
    const wind=1+environment.storm*2.3
    for(const {x,y,z,h,p,speed,start,size,tint} of falling){
      const age=(clock*speed+start*h)%(h+2)
      const X=x+.26*wind*age+.32*(Math.sin(age*2+p)-Math.sin(p))
      const Z=z+.12*wind*age+.24*(Math.cos(age*1.7+p)-Math.cos(p))
      const floor=heightAt(X,Z)+.014,Y=Math.max(floor,y-age)
      put('fall',X,Y,Z,size,p+age,tint,1,null,Infinity,0,0,Y<=floor?0:age*2.4)
    }
    publishPlants(leaves)
  }
}
