import * as T from 'three'
import {mobile} from '../core/device.js'
import {lampReach} from './night.js'
import {movingShader} from './movingSun.js'
import {spatialIndex} from '../core/spatial.js'

// Each row holds the six directions seen from a lantern. The upper half
// is redrawn for moving figures, leaving the street geometry cached.
const slots=4,faceSize=192,near=.83,far=Math.max(...lampReach)+1,extent=1.04
const fullReach=90,mobileReach=48
const width=faceSize*6,height=faceSize*slots*2
const directions=[
  [1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,1],
  [0,-1,0,0,0,-1],[0,0,1,0,1,0],[0,0,-1,0,1,0]
]

export function lampShadows(scene,air,lamps,renderer,prismatic){
  const lights=spatialIndex(60)
  let indexed=0
  function extend(group){
    for(let i=indexed*3;i<lamps.length;i+=3){
      const lamp=new T.Vector3().fromArray(lamps,i)
      lamp.reach=lampReach[prismatic[indexed]>>1]+1
      lamp.id=++indexed
      lights.add(lamp,lamp.x-fullReach,lamp.z-fullReach,lamp.x+fullReach,lamp.z+fullReach)
    }
    if(group&&atlas.width===width)group.traverse(collectCaster)
  }
  extend()
  const lampIds=new T.Vector4(0,0,0,0)
  const rows=Array.from({length:slots},()=>new T.Vector4(0,0,0,0))
  const movingFaces=new Int32Array(slots)
  // Daylight needs a valid comparison sampler. Allocate the full atlas
  // only when the first visible lantern actually casts a shadow.
  const depth=new T.DepthTexture(1,1)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const atlas=new T.WebGLRenderTarget(1,1,{depthTexture:depth,format:T.RedFormat})
  renderer.initRenderTarget(atlas)
  atlas.scissorTest=true
  air.lampDepth={value:depth}
  air.movingProjection={value:new T.Matrix4()}
  air.movingRange={value:0}
  air.lampRows={value:rows}
  air.lampIds={value:lampIds}
  air.lampShadowsActive={value:false}
  air.movingFaces={value:movingFaces}

  const eye=new T.PerspectiveCamera(2*Math.atan(extent)*180/Math.PI,1,near,far)
  const street=new T.Scene(),people=new T.Scene(),casters=new Map(),moving=[]
  const frustum=new T.Frustum(),projection=new T.Matrix4(),pool=new T.Sphere()
  const cache=Array(slots).fill(null)
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    cache.fill(null)
    renderer.initRenderTarget(atlas)
  })
  // Draw all occupied moving faces together. Each instance retains its
  // affine xyz columns, leaving the last row for lamp and tile coordinates.
  const movingDepth=new T.ShaderMaterial({
    colorWrite:false,
    vertexShader:`
      flat out vec2 centre;
      void main(){
        vec3 lamp=vec3(instanceMatrix[0].w,instanceMatrix[1].w,instanceMatrix[2].w);
        float index=instanceMatrix[3].w;
        #ifdef LAMP_TEAM
          index=mod(index,float(LAMP_TEAM));
        #endif
        vec2 tile=vec2(mod(index,6.),floor(index/6.));
        centre=(tile+vec2(.5,${slots+.5}))*${faceSize}.;
        #include <beginnormal_vertex>
        #include <begin_vertex>
        vec3 p=(instanceMatrix*vec4(transformed,1.)).xyz-lamp;
        float side=1.-mod(index,2.)*2.;
        // Match the view axes in directions, including the polar faces.
        vec3 v=tile.x<2.?vec3(side*p.z,p.y,-side*p.x)
          :tile.x<4.?vec3(p.x,side*p.z,-side*p.y)
          :vec3(-side*p.x,p.y,-side*p.z);
        vec4 clip=projectionMatrix*vec4(v,1.);
        vec2 grid=vec2(6.,${slots}.);
        gl_Position=vec4((clip.xy+(2.*tile+1.-grid)*clip.w)/grid,clip.zw);
      }`,
    fragmentShader:`
      flat in vec2 centre;
      void main(){
        // Clip parts crossing a seam to their own cube face.
        if(any(greaterThan(abs(gl_FragCoord.xy-centre),vec2(${faceSize/2}.))))discard;
        gl_FragColor=vec4(0.);
      }`
  })
  // Share the existing GPU buffers and terrain-aware depth materials.
  function collectCaster(mesh){
    if(!mesh.isMesh||mesh.userData.proxy||(!mesh.castShadow&&!mesh.userData.walkers)||mesh.userData.source==='gas')return
    const lod=mesh.parent?.parent
    if(lod?.isLOD&&mesh.parent!==lod.levels[0].object)return
    if(mesh.userData.walkers){
      // Use a standing silhouette for each pedestrian in the lamp atlas.
      if(mesh.userData.crowdProp)return
      const depth=mesh.horsePose?movingDepth.clone():movingDepth
      if(mesh.horsePose){
        depth.defines={LAMP_TEAM:6*slots}
        depth.onBeforeCompile=mesh.sunDeform
      }
      const copy=new T.InstancedMesh(mesh.userData.crowdProxy??mesh.geometry,depth,128)
      copy.instanceMatrix.setUsage(T.StreamDrawUsage)
      copy.frustumCulled=false
      people.add(copy)
      moving.push({mesh,copy})
    }else{
      if(!mesh.boundingSphere&&!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
      const bounds=(mesh.boundingSphere||mesh.geometry.boundingSphere).clone().applyMatrix4(mesh.matrixWorld)
      casters.set(mesh,{mesh,bounds,shape:mesh.geometry})
    }
  }
  function remove(nodes){
    for(const mesh of nodes){
      const caster=casters.get(mesh)
      if(!caster)continue
      casters.delete(mesh)
      if(!caster.batches)continue
      for(const batch of caster.batches){
        if(!batch)continue
        const users=batch.userData.users
        const geometry=users.get(mesh)
        users.delete(mesh)
        if(users.size){
          if(batch.geometry===geometry)batch.geometry=users.values().next().value
        }else{
          const key=batch.geometry.attributes.position
          const list=shapes.get(key)
          list.splice(list.indexOf(batch),1)
          if(!list.length)shapes.delete(key)
          batch.dispose()
        }
      }
    }
  }
  function drawStreet(row,face){
    const [x,y,z,u,v,w]=directions[face]
    eye.layers.set(0)
    eye.layers.enable(face+1)
    eye.up.set(u,v,w)
    eye.lookAt(eye.position.x+x,eye.position.y+y,eye.position.z+z)
    atlas.viewport.set(face*faceSize,row*faceSize,faceSize,faceSize)
    atlas.scissor.copy(atlas.viewport)
    renderer.setRenderTarget(atlas)
    renderer.render(street,eye)
  }
  // Bits follow directions, positive then negative for each axis.
  const occupied=new Int32Array(slots),activeRows=new Int32Array(slots)
  function figureFaces(lamp,walkers){
    let faces=0
    for(const p of walkers){
      const a=p.x-lamp.x,b=p.y-lamp.y,c=p.z-lamp.z
      if(a*a+b*b+c*c>=lamp.reach*lamp.reach)continue
      const edge=Math.max(Math.abs(a),Math.abs(b),Math.abs(c))/extent-1.8
      faces|=(a>=edge?1:0)|(-a>=edge?2:0)|(b>=edge?4:0)|(-b>=edge?8:0)|(c>=edge?16:0)|(-c>=edge?32:0)
    }
    return faces
  }
  // Project each posed unit cube once, then scatter it into the occupied
  // faces it overlaps. A seam can include a part in more than one face.
  function collectMoving(active){
    for(const {mesh,copy} of moving){
      const m=mesh.instanceMatrix.array
      const limit=mesh.userData.shadowEnd*16
      for(let i=(mesh.userData.shadowStart??0)*16;i<limit;i+=16){
        const w=mesh.horsePose?4.6:Math.abs(m[i])+Math.abs(m[i+4])+Math.abs(m[i+8])
        const h=mesh.horsePose?2.5:mesh.userData.crowd?2*Math.abs(m[i+5]):Math.abs(m[i+1])+Math.abs(m[i+5])+Math.abs(m[i+9])
        const d=mesh.horsePose?4.6:Math.abs(m[i+2])+Math.abs(m[i+6])+Math.abs(m[i+10])
        for(let r=0;r<active;r++){
          const row=activeRows[r],lamp=rows[row]
          const a=m[i+12]-lamp.x,b=m[i+13]-lamp.y,c=m[i+14]-lamp.z
          const side=Math.max(Math.abs(a)-w,Math.abs(b)-h,Math.abs(c)-d)
          if(side>lamp.reach)continue
          const edge=Math.max(near,side/extent)
          let faces=occupied[row]&(
            (a+w>=edge?1:0)|(w-a>=edge?2:0)|
            (b+h>=edge?4:0)|(h-b>=edge?8:0)|
            (c+d>=edge?16:0)|(d-c>=edge?32:0))
          movingFaces[row]|=faces
          for(;faces;faces&=faces-1){
            const face=31-Math.clz32(faces&-faces)
            const offset=copy.count*16
            append(copy,m,i)
            const out=copy.instanceMatrix.array
            out[offset+3]=lamp.x
            out[offset+7]=lamp.y
            out[offset+11]=lamp.z
            // One team can be copied to several lamp faces. Keep its
            // original pose row above the tile number.
            out[offset+15]=row*6+face+(mesh.horsePose?i/16*slots*6:0)
          }
        }
      }
    }
  }
  function clearRows(first,count){
    atlas.scissor.set(0,first*faceSize,width,count*faceSize)
    renderer.setRenderTarget(atlas)
    renderer.clearDepth()
  }
  // A city block can contain thousands of instances outside one lamp's
  // reach. Keep world-space extents for the six face tests.
  const shapes=new Map(),matrix=new T.Matrix4(),point=new T.Vector3(),half=new T.Vector3()
  // Shadow copies live outside the main scene and can grow on later trips.
  renderer.domElement.addEventListener('webglcontextlost',()=>{
    for(const batches of shapes.values())for(const batch of batches)batch.dispose()
    for(const {copy} of moving)copy.dispose()
  })
  function staticBatch(mesh,layer){
    const {geometry,customDepthMaterial}=mesh
    const key=geometry.attributes.position
    let batches=shapes.get(key)
    if(!batches)shapes.set(key,batches=[])
    for(const batch of batches){
      if(batch.layers.isEnabled(layer)&&batch.geometry.index===geometry.index&&batch.material===customDepthMaterial&&batch.matrix.equals(mesh.matrixWorld))return batch
    }
    const batch=new T.InstancedMesh(geometry,customDepthMaterial,32)
    // Colour LOD can switch a mesh's geometry after this lamp was baked.
    // Retain the actual shape used as the batch key until its last owner leaves.
    batch.userData.users=new Map()
    batch.layers.set(layer)
    batch.instanceMatrix.setUsage(T.StreamDrawUsage)
    batch.matrixAutoUpdate=false
    batch.matrix.copy(mesh.matrixWorld)
    batch.frustumCulled=false
    batch.count=0
    batches.push(batch)
    return batch
  }
  function boundsFor(mesh){
    const {geometry}=mesh
    const count=mesh.userData.levels?mesh.instanceMatrix.count:mesh.count
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    const center=geometry.boundingBox.getCenter(new T.Vector3())
    geometry.boundingBox.getSize(half).multiplyScalar(.5)
    const limits=new Float32Array(6*count)
    for(let i=0;i<count;i++){
      mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      point.copy(center).applyMatrix4(matrix)
      const m=matrix.elements
      limits[i*6]=point.x
      limits[i*6+1]=point.y
      limits[i*6+2]=point.z
      limits[i*6+3]=Math.abs(m[0])*half.x+Math.abs(m[4])*half.y+Math.abs(m[8])*half.z
      limits[i*6+4]=Math.abs(m[1])*half.x+Math.abs(m[5])*half.y+Math.abs(m[9])*half.z
      limits[i*6+5]=Math.abs(m[2])*half.x+Math.abs(m[6])*half.y+Math.abs(m[10])*half.z
    }
    return limits
  }
  function collectLocal(caster,lamp){
    const {mesh}=caster
    if(mesh.isInstancedMesh&&!mesh.instanceMatrix.count)return
    const limits=caster.limits??=boundsFor(mesh)
    const batches=caster.batches??=[]
    // Each rigid face batch has a camera layer. Terrain-following
    // geometry has no fixed height, so all faces share it on layer 0.
    const rigid=mesh.userData.level,faces=rigid?6:1
    for(let k=0,i=0;k<limits.length;k+=6,i++){
      const a=limits[k]-lamp.x,b=limits[k+1]-lamp.y,c=limits[k+2]-lamp.z
      const w=limits[k+3],h=limits[k+4],d=limits[k+5]
      const x=Math.max(0,Math.abs(a)-w),z=Math.max(0,Math.abs(c)-d)
      // Keep a guard beyond each pool for the shadow filter.
      if(x*x+z*z>lamp.reach*lamp.reach)continue
      mesh.getMatrixAt(i,matrix)
      const side=Math.max(x,z,Math.abs(b)-h)
      for(let f=0;f<faces;f++){
        if(rigid){
          const centre=f<2?a:f<4?b:c,depth=f%2?-centre:centre
          const radius=f<2?w:f<4?h:d
          if(depth-radius>lamp.reach||depth+radius<near||side>extent*(depth+radius))continue
        }
        if(!batches[f]){
          batches[f]=staticBatch(mesh,rigid?f+1:0)
          batches[f].userData.users.set(mesh,mesh.geometry)
        }
        const batch=batches[f]
        if(!batch.count)street.add(batch)
        append(batch,matrix.elements,0)
      }
    }
  }
  function append(batch,m,i){
    if(batch.count===batch.instanceMatrix.count){
      const array=new Float32Array(batch.count*32)
      array.set(batch.instanceMatrix.array)
      batch.dispose()
      batch.instanceMatrix=new T.InstancedBufferAttribute(array,16).setUsage(T.StreamDrawUsage)
    }
    const out=batch.instanceMatrix.array
    let dst=batch.count++*16
    for(let k=i;k<i+16;k++)out[dst++]=m[k]
  }
  function upload(mesh){
    const attribute=mesh.instanceMatrix
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0,mesh.count*16)
    attribute.needsUpdate=true
  }
  function bake(lamp,row,viewer){
    eye.position.copy(lamp)
    for(const caster of casters.values()){
      const {mesh,bounds}=caster
      if(bounds.center.distanceToSquared(lamp)>(bounds.radius+lamp.reach)**2){
        // Retain the six floats per instance only around the current
        // street. Allow for the longest arc pool.
        if(caster.limits&&bounds.center.distanceToSquared(viewer)>(bounds.radius+fullReach+far)**2)caster.limits=null
        continue
      }
      if(mesh.isInstancedMesh){
        collectLocal(caster,lamp)
      }else{
        if(!caster.copy){
          const copy=new T.Mesh(caster.shape,mesh.customDepthMaterial)
          copy.matrixAutoUpdate=false
          copy.matrix.copy(mesh.matrixWorld)
          caster.copy=copy
        }
        street.add(caster.copy)
      }
    }
    for(const mesh of street.children)if(mesh.isInstancedMesh)upload(mesh)
    clearRows(row,1)
    for(let f=0;f<6;f++)drawStreet(row,f)
    for(const mesh of street.children)if(mesh.isInstancedMesh)mesh.count=0
    street.clear()
  }

  // Select by the visible pool, so a lantern behind the eye can still
  // throw a pedestrian's shadow into the frame.
  function select(camera){
    for(const row of rows)row.w=0
    const fast=air.fast.value
    if(!air.dusk.value||fast&&!air.snow.value)return []
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const small=mobile&&!air.detail.value&&!fast
    const nearby=[],reach=fast?26:small?mobileReach:fullReach
    for(const lamp of lights.at(camera.position.x,camera.position.z)??[]){
      if(lamp.distanceToSquared(camera.position)>=reach*reach)continue
      pool.center.copy(lamp)
      pool.radius=lamp.reach-1
      if(frustum.intersectsSphere(pool))nearby.push(lamp)
    }
    nearby.sort((a,b)=>a.distanceToSquared(camera.position)-b.distanceToSquared(camera.position))
    // People casting into a selected pool need their full pose, even out
    // of view. Limit that work to the closest pools on mobile Performance.
    const selected=nearby.slice(0,small?2:slots)
    if(!fast)return selected
    // Light flakes in the camera's snow volume without rendering shadow
    // faces or collecting extra pedestrians for the depth pass.
    for(const [i,lamp] of selected.entries()){
      const weight=1-T.MathUtils.smoothstep(lamp.distanceTo(camera.position),16,reach)
      rows[i].set(lamp.x,lamp.y,lamp.z,weight)
    }
    return []
  }
  // Keep nearby lamps warm when looking back and forth on a street.
  // A spare row costs no draw calls and saves six passes on a turn.
  function spareRow(selected,viewer){
    let row=-1,farthest=-1
    for(let i=0;i<slots;i++){
      const lamp=cache[i]
      if(!lamp)return i
      if(selected.includes(lamp))continue
      const distance=lamp.distanceToSquared(viewer)
      if(distance>farthest){row=i;farthest=distance}
    }
    return row
  }
  function initialize(){
    atlas.setSize(width,height)
    scene.traverse(collectCaster)
  }
  // The lantern atlas uses plain and instanced depth draws without the
  // colour attributes of the street. Compile those layouts and the
  // moving figures before the first turn towards a lit window.
  function prepare(camera){
    if(atlas.width===width||!air.dusk.value||air.fast.value||
      !lights.at(camera.position.x,camera.position.z))return
    initialize()
    const seen=new Map()
    for(const {mesh} of casters.values()){
      const depth=mesh.customDepthMaterial
      if(!depth)continue
      const bit=mesh.isInstancedMesh?2:1
      const layouts=seen.get(depth)??0
      if(layouts&bit)continue
      seen.set(depth,layouts|bit)
      street.add(mesh.isInstancedMesh?new T.InstancedMesh(mesh.geometry,depth,0):new T.Mesh(mesh.geometry,depth))
    }
    renderer.setRenderTarget(atlas)
    renderer.compile(street,eye)
    renderer.compile(people,eye)
    renderer.setRenderTarget(null)
    street.clear()
  }
  function render(camera,selected,walkers){
    air.lampShadowsActive.value=selected.length>0
    if(!selected.length)return
    if(atlas.width!==width)initialize()
    const clear=renderer.autoClear,update=renderer.shadowMap.needsUpdate
    renderer.autoClear=false
    renderer.shadowMap.needsUpdate=false
    // Empty cube faces need neither a depth clear nor a second set of
    // comparison samples. Ignore their previous contents until redrawn.
    movingFaces.fill(0)
    lampIds.set(0,0,0,0)
    for(const {copy} of moving)copy.count=0
    // Spread cache misses across frames during flights between districts.
    let baked=false,active=0
    const reach=mobile&&!air.detail.value?mobileReach:fullReach
    for(const lamp of selected){
      let row=cache.indexOf(lamp)
      if(row<0){
        if(baked)continue
        baked=true
        row=spareRow(selected,camera.position)
        bake(lamp,row,camera.position)
        cache[row]=lamp
      }
      const weight=1-T.MathUtils.smoothstep(lamp.distanceTo(camera.position),reach*2/3,reach)
      lampIds.setComponent(row,lamp.id)
      rows[row].set(lamp.x,lamp.y,lamp.z,weight)
      rows[row].reach=lamp.reach
      occupied[row]=figureFaces(lamp,walkers)
      if(occupied[row])activeRows[active++]=row
    }
    if(active)collectMoving(active)
    if(movingFaces.some(mask=>mask)){
      for(const {copy} of moving){
        copy.visible=copy.count>0
        if(copy.visible)upload(copy)
      }
      atlas.viewport.set(0,height/2,width,height/2)
      clearRows(slots,slots)
      renderer.render(people,eye)
    }
    renderer.setRenderTarget(null)
    renderer.autoClear=clear
    renderer.shadowMap.needsUpdate=update
  }
  return {select,render,extend,remove,prepare}
}

// Convert the eight points on the shadow filter disc to atlas UV offsets
// once. The sample pattern stays fixed across lamps and camera motion.
const taps=Array.from({length:8},(_,i)=>{
  const angle=i*2.39996,radius=Math.sqrt(i+.5)
  return `vec2(${Math.cos(angle)*radius/width},${Math.sin(angle)*radius/height})`
})
export const shadowShader=`
  const vec2 lampFilter[8]=vec2[8](${taps.join(',')});
  uniform highp sampler2DShadow lampDepth;
  ${movingShader}
  uniform vec4 lampRows[${slots}];
  uniform vec4 lampIds;
  uniform int movingFaces[${slots}];
  float visibilityAt(float lamp,vec3 ray,float incidence){
    bvec4 hit=equal(lampIds,vec4(lamp));
    if(!any(hit))return 1.;
    int row=hit.x?0:hit.y?1:hit.z?2:3;
    float strength=lampRows[row].w;
    vec3 a=abs(ray);
    float d=max(max(a.x,a.y),a.z);
    if(d<=${near})return 1.;
    // Camera bases match the face order above. A guard band allows the
    // comparison filter to cross a cube edge without sampling the next tile.
    vec2 uv;
    int face;
    if(a.x==d){
      face=ray.x>0.?0:1;
      uv=vec2(sign(ray.x)*ray.z,ray.y);
    }else if(a.y==d){
      face=ray.y>0.?2:3;
      uv=vec2(ray.x,sign(ray.y)*ray.z);
    }else{
      face=ray.z>0.?4:5;
      uv=vec2(-sign(ray.z)*ray.x,ray.y);
    }
    uv=(vec2(float(face),float(row))+.5+.5*uv/(d*${extent}))/vec2(6.,${2*slots}.);
    float bias=.015+d*(.003+.012*(1.-incidence));
    float depth=${far/(far-near)}*(1.-${near}/(d-bias));
    bool moving=(movingFaces[row]&(1<<face))!=0;
    float sum=0.;
    for(int i=0;i<8;i++){
      vec2 q=uv+lampFilter[i];
      float fixedShadow=texture(lampDepth,vec3(q,depth));
      float movingShadow=moving?texture(lampDepth,vec3(q+vec2(0.,.5),depth)):1.;
      sum+=min(fixedShadow,movingShadow);
    }
    return mix(1.,.075+.925*sum/8.,strength);
  }
`
