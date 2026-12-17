import * as T from 'three'

// Each row holds the six directions seen from a lantern. The upper half
// is redrawn for moving figures, leaving the street geometry cached.
const slots=4,faceSize=192,near=.83,far=12,extent=1.04
const directions=[
  [1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,1],
  [0,-1,0,0,0,-1],[0,0,1,0,1,0],[0,0,-1,0,1,0]
]

export function lampShadows(scene,air,lamps,renderer){
  const lights=[]
  for(let i=0;i<lamps.length;i+=3)lights.push(new T.Vector3().fromArray(lamps,i))
  const rows=Array.from({length:slots},()=>new T.Vector4(0,0,0,0))
  const movingFaces=new Int32Array(slots)
  const width=faceSize*6,height=faceSize*slots*2
  // Daylight needs a valid comparison sampler. Allocate the full atlas
  // only when the first visible lantern actually casts a shadow.
  const depth=new T.DepthTexture(1,1)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const atlas=new T.WebGLRenderTarget(1,1,{depthTexture:depth,format:T.RedFormat})
  renderer.initRenderTarget(atlas)
  atlas.scissorTest=true
  air.lampDepth={value:depth}
  air.lampRows={value:rows}
  air.movingFaces={value:movingFaces}

  const eye=new T.PerspectiveCamera(2*Math.atan(extent)*180/Math.PI,1,near,far)
  const street=new T.Scene(),people=new T.Scene(),casters=[],moving=[]
  const frustum=new T.Frustum(),projection=new T.Matrix4(),pool=new T.Sphere(undefined,11)
  const cache=Array(slots).fill(null)
  // Share the existing GPU buffers and terrain-aware depth materials.
  function collectCaster(mesh){
    if(!mesh.isMesh||(!mesh.castShadow&&!mesh.userData.walkers)||mesh.userData.source==='gas')return
    const lod=mesh.parent?.parent
    if(lod?.isLOD&&mesh.parent!==lod.levels[0].object)return
    if(mesh.userData.walkers){
      const copy=new T.InstancedMesh(mesh.geometry,mesh.customDepthMaterial,128)
      copy.instanceMatrix.setUsage(T.StreamDrawUsage)
      copy.frustumCulled=false
      people.add(copy)
      moving.push({mesh,copy})
    }else{
      if(!mesh.boundingSphere&&!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
      const bounds=(mesh.boundingSphere||mesh.geometry.boundingSphere).clone().applyMatrix4(mesh.matrixWorld)
      casters.push({mesh,bounds})
    }
  }
  function draw(objects,row,face){
    const [x,y,z,u,v,w]=directions[face]
    eye.up.set(u,v,w)
    eye.lookAt(eye.position.x+x,eye.position.y+y,eye.position.z+z)
    atlas.viewport.set(face*faceSize,row*faceSize,faceSize,faceSize)
    atlas.scissor.copy(atlas.viewport)
    renderer.setRenderTarget(atlas)
    renderer.render(objects,eye)
  }
  // A figure in one pool needn't draw into every other lamp or every
  // direction of the cube. Test the actual posed parts against each face.
  // Their local shapes all fit in a unit cube of half-extent one.
  function movingFace(lamp,face){
    const [x,y,z]=directions[face]
    let occupied=false
    for(const {mesh,copy} of moving){
      const m=mesh.instanceMatrix.array
      const limit=mesh.userData.shadowCount*16
      if(copy.instanceMatrix.array.length<limit){
        copy.dispose()
        copy.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(limit*2),16).setUsage(T.StreamDrawUsage)
      }
      const attribute=copy.instanceMatrix
      let end=0
      for(let i=0;i<limit;i+=16){
        const a=m[i+12]-lamp.x,b=m[i+13]-lamp.y,c=m[i+14]-lamp.z
        const w=Math.abs(m[i])+Math.abs(m[i+4])+Math.abs(m[i+8])
        const h=Math.abs(m[i+1])+Math.abs(m[i+5])+Math.abs(m[i+9])
        const d=Math.abs(m[i+2])+Math.abs(m[i+6])+Math.abs(m[i+10])
        const depth=a*x+b*y+c*z+(x?w:y?h:d)
        if(depth<near||Math.max(Math.abs(a)-w,Math.abs(b)-h,Math.abs(c)-d)>extent*depth)continue
        for(let k=i;k<i+16;k++)attribute.array[end++]=m[k]
      }
      copy.visible=!!end
      if(!end)continue
      copy.count=end/16
      attribute.clearUpdateRanges()
      attribute.addUpdateRange(0,end)
      attribute.needsUpdate=true
      occupied=true
    }
    return occupied
  }
  function clearRows(first,count){
    atlas.scissor.set(0,first*faceSize,width,count*faceSize)
    renderer.setRenderTarget(atlas)
    renderer.clearDepth()
  }
  function bake(lamp,row){
    eye.position.copy(lamp)
    for(const caster of casters){
      const {mesh,bounds}=caster
      if(bounds.distanceToPoint(lamp)>11)continue
      if(caster.copy){
        street.add(caster.copy)
        continue
      }
      const copy=mesh.isInstancedMesh?new T.InstancedMesh(mesh.geometry,mesh.customDepthMaterial,0)
        :new T.Mesh(mesh.geometry,mesh.customDepthMaterial)
      if(mesh.isInstancedMesh){
        copy.instanceMatrix=mesh.instanceMatrix
        copy.count=mesh.userData.levels?mesh.instanceMatrix.count:mesh.count
        copy.boundingSphere=mesh.boundingSphere
      }
      copy.matrixAutoUpdate=false
      copy.matrix.copy(mesh.matrixWorld)
      caster.copy=copy
      street.add(copy)
    }
    clearRows(row,1)
    for(let f=0;f<6;f++)draw(street,row,f)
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
    const nearby=[],reach=fast?26:90
    for(const lamp of lights){
      pool.center.copy(lamp)
      if(lamp.distanceToSquared(camera.position)<reach*reach&&frustum.intersectsSphere(pool))nearby.push(lamp)
    }
    nearby.sort((a,b)=>a.distanceToSquared(camera.position)-b.distanceToSquared(camera.position))
    const selected=nearby.slice(0,slots)
    if(!fast)return selected
    // Light flakes in the camera's snow volume without rendering shadow
    // faces or collecting extra pedestrians for the depth pass.
    for(const [i,lamp] of selected.entries()){
      const weight=1-T.MathUtils.smoothstep(lamp.distanceTo(camera.position),16,reach)
      rows[i].set(lamp.x,lamp.y,lamp.z,weight)
    }
    return []
  }
  function render(camera,selected,walkers){
    if(!selected.length)return
    if(atlas.width!==width){
      atlas.setSize(width,height)
      scene.traverse(collectCaster)
    }
    const clear=renderer.autoClear,update=renderer.shadowMap.needsUpdate
    renderer.autoClear=false
    renderer.shadowMap.needsUpdate=false
    // Empty cube faces need neither a depth clear nor a second set of
    // comparison samples. Ignore their previous contents until redrawn.
    movingFaces.fill(0)
    if(walkers.length)clearRows(slots,slots)
    // Spread cache misses across frames during flights between districts.
    let baked=false
    for(const lamp of selected){
      let row=cache.indexOf(lamp)
      if(row<0){
        if(baked)continue
        baked=true
        row=cache.findIndex(old=>!selected.includes(old))
        bake(lamp,row)
        cache[row]=lamp
      }
      const weight=1-T.MathUtils.smoothstep(lamp.distanceTo(camera.position),60,90)
      rows[row].set(lamp.x,lamp.y,lamp.z,weight)
      if(!walkers.length)continue
      eye.position.copy(lamp)
      const close=walkers.filter(p=>p.distanceToSquared(lamp)<12*12)
      for(let f=0;f<6;f++){
        const [x,y,z]=directions[f]
        const occupied=close.some(p=>{
          const a=p.x-lamp.x,b=p.y-lamp.y,c=p.z-lamp.z
          return a*x+b*y+c*z+1.8>=Math.max(Math.abs(a),Math.abs(b),Math.abs(c))/extent
        })
        if(occupied&&movingFace(lamp,f)){
          movingFaces[row]|=1<<f
          draw(people,row+slots,f)
        }
      }
    }
    renderer.setRenderTarget(null)
    renderer.autoClear=clear
    renderer.shadowMap.needsUpdate=update
  }
  return {select,render}
}

export const shadowShader=`
  uniform highp sampler2DShadow lampDepth;
  uniform vec4 lampRows[${slots}];
  uniform int movingFaces[${slots}];
  float visibilityAt(vec3 lamp,vec3 ray,float incidence){
    int row=-1;
    float strength=0.;
    for(int i=0;i<${slots};i++){
      vec4 entry=lampRows[i];
      if(entry.w>0. && all(lessThan(abs(entry.xyz-lamp),vec3(.01)))){
        row=i;
        strength=entry.w;
        break;
      }
    }
    if(row<0)return 1.;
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
    vec2 texel=1./vec2(textureSize(lampDepth,0));
    bool moving=(movingFaces[row]&(1<<face))!=0;
    float sum=0.;
    for(int i=0;i<8;i++){
      float angle=float(i)*2.39996;
      vec2 q=uv+texel*sqrt(float(i)+.5)*vec2(cos(angle),sin(angle));
      float fixedShadow=texture(lampDepth,vec3(q,depth));
      float movingShadow=moving?texture(lampDepth,vec3(q+vec2(0.,.5),depth)):1.;
      sum+=min(fixedShadow,movingShadow);
    }
    return mix(1.,.075+.925*sum/8.,strength);
  }
`
