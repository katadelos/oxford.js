import * as T from 'three'
import {placed} from '../core/placement.js'
import {unitBox} from '../core/instanceGeometry.js'
import {stockGeometry} from './geometry/stock.js'
import {pendants,pendantShader} from '../lighting/pendants.js'
import {spokedWheel} from './freight.js'

export const iron='#303434',enamel='#345044',steel='#88877b',brass='#c29952'
export const oak='#8c6138',elm='#ba8c55',walnut='#593d28',leather='#684529'
export const wool='#f2e9cf',flax='#d6c5a2',indigo='#27374e',madder='#883d34'
export const tau=2*Math.PI,half=Math.PI/2
const sides=[-1,1]

// A change of room should only change the instance lists. Share the
// same meshes' source geometry and lighting program across all floors.
const paint=new T.MeshLambertMaterial(),shapes=new Map(),tints=new Map()
paint.onBeforeCompile=shader=>{
  shader.uniforms.pendants=pendants
  shader.fragmentShader=pendantShader+shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    reflectedLight.directDiffuse+=pendantLight(vViewPosition,normal)*diffuseColor.rgb*RECIPROCAL_PI;
  `)
}

// As in the street pass, draw one face from each opposing pair. On a
// loom the facing test and rotation must use each strand's own centre.
const boxPaint=paint.clone()
boxPaint.onBeforeCompile=shader=>{
  paint.onBeforeCompile(shader)
  shader.vertexShader='attribute float strand;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      mat3 basis=mat3(instanceMatrix);
      vec3 axis=mat3(modelViewMatrix)*cross(basis*normal.zxy,basis*normal.yzx);
      vec3 centre=(modelViewMatrix*(instanceMatrix[3]+strand*instanceMatrix[0])).xyz;
      bool opposite=dot(axis,centre)>0.;
      if(opposite)objectNormal=-objectNormal;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(opposite)transformed*=normal.y>.5?vec3(1.,-1.,-1.):vec3(-1.,1.,-1.);
      transformed.x+=strand;
    `)
}

function boxShape(){
  const shape=unitBox()
  shape.setAttribute('strand',new T.BufferAttribute(new Float32Array(shape.attributes.position.count),1))
  return shape
}
function frontFaces(){this.geometry.drawRange.count=18}
function allFaces(){this.geometry.drawRange.count=Infinity}

// One stream per shape. Keep the fixed fittings at the front so a
// stationary view only uploads moving parts. The sun needs all fixed
// fittings, including those behind the eye, and no animated ones.
function upload(attribute,start,end){
  if(start>=end)return
  // Three merges pending ranges and clears them after the draw.
  attribute.addUpdateRange(start*attribute.itemSize,(end-start)*attribute.itemSize)
  attribute.needsUpdate=true
}

// The moving fittings are affine. Compose straight into the GPU upload
// buffer. Axis-aligned fittings only need three scaled columns.
function pose(out,n,a,b,aligned){
  const i=n*16
  if(aligned){
    out[i]=a[0]*b[0];out[i+1]=a[1]*b[0];out[i+2]=a[2]*b[0]
    out[i+4]=a[4]*b[5];out[i+5]=a[5]*b[5];out[i+6]=a[6]*b[5]
    out[i+8]=a[8]*b[10];out[i+9]=a[9]*b[10];out[i+10]=a[10]*b[10]
  }else for(let j=0;j<12;j+=4){
    const x=b[j],y=b[j+1],z=b[j+2]
    out[i+j]=a[0]*x+a[4]*y+a[8]*z
    out[i+j+1]=a[1]*x+a[5]*y+a[9]*z
    out[i+j+2]=a[2]*x+a[6]*y+a[10]*z
  }
  const x=b[12],y=b[13],z=b[14]
  out[i+12]=a[0]*x+a[4]*y+a[8]*z+a[12]
  out[i+13]=a[1]*x+a[5]*y+a[9]*z+a[13]
  out[i+14]=a[2]*x+a[6]*y+a[10]*z+a[14]
}

// Threads on a common rail move as a unit. Keep each strand's faces
// but share one animated transform across the entire row.
function strandRow(count,pitch,width){
  const unit=unitBox().scale(width,1,1),row=new T.BufferGeometry()
  const {position,normal}=unit.attributes,indices=[]
  const points=new Float32Array(count*position.array.length),normals=new Float32Array(points.length)
  const centres=new Float32Array(count*position.count)
  for(let i=0;i<count;i++){
    const vertex=i*position.count,offset=(i-(count-1)*.5)*pitch
    points.set(position.array,vertex*3)
    normals.set(normal.array,vertex*3)
    // WebGPU draws complete boxes. The WebGL half-box shader needs the
    // separate centre so it can turn each strand about its own axis.
    if(import.meta.webgpu){
      for(let j=vertex;j<vertex+position.count;j++)points[j*3]+=offset
    }else centres.fill(offset,vertex,vertex+position.count)
    // Only moving parts use these rows. They never cast sun shadows.
    for(let j=0;j<(import.meta.webgpu?unit.index.count:18);j++)indices.push(vertex+unit.index.array[j])
  }
  row.setAttribute('position',new T.BufferAttribute(points,3))
  row.setAttribute('normal',new T.BufferAttribute(normals,3))
  row.setAttribute('strand',new T.BufferAttribute(centres,1))
  row.setIndex(indices)
  return row
}

export function textileShop(parent){
  const parts=[],batches=new Map(),matrix=new T.Matrix4(),q=new T.Quaternion()
  const angles=new T.Euler(),v=new T.Vector3(),size=new T.Vector3(),sphere=new T.Sphere()
  function shape(key,create){
    let batch=batches.get(key)
    if(!batch){
      if(!shapes.has(key))shapes.set(key,create())
      batch={geometry:shapes.get(key),fixed:[],moving:[]}
      batches.set(key,batch)
    }
    return batch
  }
  let cube,tuft,ball
  function fittings(part){
    function add(batch,x,y,z,w,h,d,colour,ry=0,rz=0,rx=0,span){
      q.setFromEuler(angles.set(rx,ry,rz,'YXZ'))
      const local=new T.Matrix4().compose(v.set(x,y,z),q,size.set(w,h,d))
      const key=colour.ornament??colour.tint??colour
      if(!tints.has(key))tints.set(key,new T.Color(key))
      const tint=tints.get(key)
      const radius=span?Math.hypot(span,h,d)/2:batch===cube?size.length()/2:
        batch===ball||batch===tuft?Math.max(w,h,d):Math.hypot(w,h/2)
      if(part){
        sphere.center.copy(v)
        sphere.radius=radius
        part.bounds.union(sphere)
        batch.moving.push({local,tint,part,aligned:!rx&&!ry&&!rz})
        if(part.core&&batch.geometry.type==='CylinderGeometry'&&!y&&!z&&Math.abs(rz)===half)
          (batch.cores??=[]).push({local:part.core.clone().multiply(local),tint})
      }else batch.fixed.push({local,tint,bounds:new T.Sphere(v.clone(),radius)})
    }
    return {
      matrix:part?.world,
      strands(count,pitch,x,y,z,w,h,d,colour){
        const row=shape(['row',count,pitch,w].join(),()=>strandRow(count,pitch,w))
        add(row,x,y,z,1,h,d,colour,0,0,0,(count-1)*pitch+w)
      },
      box(x,y,z,w,h,d,c,ry,rz,rx){
        // The pressed canvas bundle travels from the platen to the
        // dray and the railway in exactly the same folded wrapper.
        const stock=c.stockShape
        if(stock)add(shape('stock/'+stock.name,()=>stockGeometry(stock)),x,y,z,w,h,d,c.paint,ry,rz,rx,w)
        else add(cube??=shape('box',boxShape),x,y,z,w,h,d,c,ry,rz,rx)
      },
      ball:(...args)=>add(part?(tuft??=shape('tuft',()=>new T.IcosahedronGeometry(1,0))):
        (ball??=shape('ball',()=>new T.SphereGeometry(1,9,6))),...args),
      cyl(x,y,z,r,R,h,c,n=part?12:10,rz,rx,ry){
        const m=Math.max(r,R),a=r/m,b=R/m
        add(shape([a,b,n].join(),()=>new T.CylinderGeometry(a,b,1,n)),x,y,z,m,h,m,c,ry,rz,rx)
      },
      beam(x,y,z,X,Y,Z,w,c){
        const a=X-x,b=Y-y,d=Z-z
        add(cube??=shape('box',boxShape),(x+X)/2,(y+Y)/2,(z+Z)/2,w,Math.hypot(a,b,d),w,c,
          Math.atan2(a,d),0,Math.atan2(Math.hypot(a,d),b))
      }
    }
  }
  const fixed=fittings(null)
  function moving(frame,x,y,z,animate,core){
    const pivot={position:new T.Vector3(x,y,z),rotation:new T.Euler(),scale:new T.Vector3(1,1,1)}
    const part={pivot,base:frame.matrix,world:new T.Matrix4(),bounds:new T.Sphere(),animate}
    // The winding web always covers its core. Survey the minimum
    // concentric cylinder once, independent of the phase of the roll.
    if(core)part.core=frame.matrix.clone().multiply(new T.Matrix4().makeScale(1,core,core).setPosition(x,y,z))
    parts.push(part)
    return fittings(part)
  }
  function finish(){
    const previous=new T.Frustum()
    let cached=false
    for(const batch of batches.values()){
      const {geometry,fixed,moving}=batch
      const mesh=new T.InstancedMesh(geometry,geometry.attributes.strand?boxPaint:paint,fixed.length+moving.length)
      // The storey transform already includes the surveyed floor height.
      mesh.userData.level=true
      // Keep the uncropped columns for the local light survey. A draw
      // overwrites the visible prefix and appends moving parts.
      if(batch.cores)mesh.fixedFittings=fixed.concat(batch.cores)
      else if(fixed.length&&(batch===cube||batch===ball||geometry.type==='CylinderGeometry'))mesh.fixedFittings=fixed
      if(batch===cube){
        mesh.onBeforeRender=frontFaces
        mesh.onAfterRender=allFaces
      }
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(mesh.count*3),3).setUsage(T.DynamicDrawUsage)
      mesh.frustumCulled=false
      mesh.receiveShadow=true
      mesh.castShadow=!!fixed.length
      parent.add(mesh)
      batch.mesh=mesh
      batch.slots=[]
    }
    function tick(seconds,phase,view,shadow=false){
      // A sun pass replaces the prefix with every fixed fitting.
      const reuse=cached&&view&&view.planes.every((p,i)=>p.equals(previous.planes[i]))
      cached=!!view
      if(view&&!reuse)previous.copy(view)
      if(!shadow)for(const part of parts){
        const {pivot,base,world,animate,bounds}=part
        animate(pivot,seconds,phase)
        matrix.compose(pivot.position,q.setFromEuler(pivot.rotation),pivot.scale)
        world.multiplyMatrices(base,matrix)
        part.visible=!view||view.intersectsSphere(sphere.copy(bounds).applyMatrix4(world))
      }
      for(const batch of batches.values()){
        const {fixed,moving,mesh,slots}=batch
        let n=reuse?batch.prefix:0,first=Infinity,colour=Infinity
        if(!reuse)for(const item of fixed){
          if(view&&!view.intersectsSphere(item.bounds))continue
          if(slots[n]!==item){
            slots[n]=item
            mesh.setMatrixAt(n,item.local)
            mesh.setColorAt(n,item.tint)
            if(n<first)first=colour=n
          }
          n++
        }
        batch.prefix=n
        first=Math.min(first,n)
        if(!shadow)for(const item of moving){
          if(!item.part.visible)continue
          if(slots[n]!==item){
            slots[n]=item
            mesh.setColorAt(n,item.tint)
            if(n<colour)colour=n
          }
          pose(mesh.instanceMatrix.array,n++,item.part.world.elements,item.local.elements,item.aligned)
        }
        mesh.visible=n>0
        mesh.count=n
        upload(mesh.instanceMatrix,first,n)
        if(colour<n)upload(mesh.instanceColor,colour,n)
      }
    }
    return tick
  }
  return {moving,finish,frame:(x,z,yaw)=>placed(fixed,x,z,yaw,0)}
}

export function trestle(f,x,z,w,d,h,wood=oak){
  for(const k of sides){
    for(const j of sides){
      const u=x+k*(w/2-.095),v=z+j*(d/2-.09)
      f.box(u,h/2,v,.117,h,.117,wood)
      f.box(u,.047,v,.18,.094,.18,walnut)
      f.beam(u,h-.42,v,u-k*.32,h-.11,v,.061,wood)
    }
    f.box(x,h-.132,z+k*(d/2-.09),w,.137,.072,wood)
    f.box(x+k*(w/2-.095),.24,z,.071,.087,d-.16,wood)
  }
  f.box(x,h-.037,z,w,.074,d,elm)
}

// Wicker cop baskets in the spinning room, POX0441110 (1898).
export function hamper(f,x,z,r,h){
  f.cyl(x,h*.5,z,r,r*.81,h,oak,12)
  for(let i=0;i<=6;i++){
    const u=i/6,R=r*(.81+.19*u)+.012
    f.cyl(x,.025+(h-.03)*u,z,R,R,.034,elm,12)
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12,c=r*Math.cos(a),s=r*Math.sin(a)
    f.beam(x+c*.81,.03,z+s*.81,x+c,h,z+s,.024,walnut)
  }
  f.cyl(x,h,z,r*.94,r*.94,.018,walnut,12)
}

export function axle(f,x,y,z,r,w,c=steel){
  f.cyl(x,y,z,r,r,w,c,16,half)
}

export function drum(f,x,y,z,r,w,c){
  axle(f,x,y,z,r,w,c)
  for(const k of sides){
    axle(f,x+k*w*.5,y,z,r+.014,.046,iron)
    axle(f,x+k*(w*.5+.037),y,z,r*.36,.064,brass)
  }
}

export function frameEnds(f,x,y,z,w,d){
  for(const k of sides){
    const u=x+k*w/2
    f.box(u,.086,z,.24,.172,d+.15,iron)
    for(const j of sides){
      f.beam(u,.11,z+j*d/2,u,y,z+j*.081,.116,enamel)
      f.box(u,.182,z+j*d/2,.164,.12,.161,steel)
    }
    f.box(u,y,z,.173,.26,.35,enamel)
    f.box(u,y+.135,z,.189,.054,.39,iron)
    axle(f,u,y,z,.091,.19,brass)
  }
}

// Belt runs share tangent points on the countershaft and machine
// pulleys. Both are in the local YZ plane, as are the driving wheels.
export function beltDrive(f,move,x,y,z,r,speed=f.driveDirection??1,R=.153){
  f.pulleys?.push(f.point(x,0)[0])
  const top=2.49,delta=top-y,d=Math.hypot(delta,z)
  const phi=Math.atan2(-z,delta),offset=Math.acos((r-R)/d)
  for(const side of sides){
    const angle=phi+side*offset,a=Math.cos(angle),b=Math.sin(angle)
    const Y=y+r*a,Z=z+r*b,H=top+R*a,D=R*b
    const length=Math.hypot(H-Y,D-Z),tilt=Math.atan2(D-Z,H-Y)
    f.box(x,(Y+H)/2,(Z+D)/2,.108,length,.018,leather,0,0,tilt)
    // The laced joints pass up one side and down the other at the
    // rim velocity. Hide them behind the rims at each turn.
    const links=Math.max(1,Math.round(length/.88))
    for(let i=0;i<links;i++){
      const splice=move(f,x,Y,Z,(p,t)=>{
        const run=-t*speed*side*tau*R/length+i/links,u=run-Math.floor(run)
        p.position.set(x,Y+(H-Y)*u,Z+(D-Z)*u)
        p.rotation.x=tilt
      })
      splice.box(0,0,0,.112,.038,.023,elm)
      for(const k of sides)splice.box(k*.029,0,0,.013,.057,.026,brass)
    }
  }
  for(const [Y,Z,size] of [[top,0,R],[y,z,r]]){
    const wheel=move(f,x,Y,Z,(p,t)=>p.rotation.x=t*tau*speed*R/size)
    axle(wheel,0,0,0,size,.119,iron)
    axle(wheel,0,0,0,size*.33,.147,brass)
    for(let i=0;i<3;i++)wheel.box(0,0,0,.127,.029,size*1.9,enamel,0,0,i*Math.PI/3)
  }
  return tau*speed*R/r
}

export function flywheel(f,move,x,y,z,r,speed){
  const wheel=move(f,x,y,z,(p,t)=>p.rotation.z=t*speed*tau)
  spokedWheel(wheel,{x:0,y:0,z:0,radius:r,tyre:iron,spokes:enamel})
  wheel.cyl(0,0,.143,.072,.072,.047,brass,12,0,half)
  wheel.cyl(r*.74,0,.068,.048,.048,.092,steel,10,0,half)
}

// Taunt, POX0117055, Witney 1898. Narrow woven bars in groups near
// both ends. The colour of the contrast yarn is conjectural.
export function blanket(f,x,y,z,w,length,thickness=.048){
  f.box(x,y+thickness/2,z,w,thickness,length,wool)
  for(const k of sides)for(const [inset,band] of [[.077,.012],[.116,.027],[.155,.012]]){
    const end=z+k*length*(.5-inset)
    f.box(x,y+thickness+.002,end,w+.002,.006,length*band,indigo)
    for(const side of sides)f.box(x+side*w*.5,y+thickness/2,end,.005,thickness,length*band,indigo)
  }
}

// POX0441110 and POX0122128 (1898). Long ceiling-hung transmission
// lines, split journal boxes, coupling collars and flat leather drops.
// Position hangers between running pulleys, never through their belts.
export function shaftLine(f,move,length,pulleys,speed=1){
  const top=2.49
  axle(f,0,top,0,.042,length,steel)
  const count=Math.max(1,Math.ceil(length/3.54))
  for(let i=0;i<=count;i++){
    let x=(i/count-.5)*(length-.48)
    for(const pulley of pulleys)if(Math.abs(pulley-x)<.236)x=pulley+(x<0?.27:-.27)
    f.box(x,2.856,0,.252,.052,.444,iron)
    for(const k of sides){
      f.beam(x,2.844,k*.17,x,2.477,k*.092,.048,enamel)
      f.box(x,2.441,k*.092,.153,.046,.076,brass)
    }
    f.box(x,2.413,0,.162,.041,.259,iron)
    axle(f,x,top,0,.081,.172,brass)
    f.cyl(x,2.602,0,.036,.024,.087,brass,8)
    if(i===count)continue
    const u=x+.151
    const sleeve=move(f,u,top,0,(p,t)=>p.rotation.x=t*tau*speed)
    axle(sleeve,0,0,0,.072,.105,iron)
    sleeve.box(0,0,0,.034,.183,.034,brass)
  }
}

// Intersecting shaft centres meet inside two meshing mitre gears.
// The small end of each truncated cone points at the intersection.
export function bevelPair(f,move,x,z){
  const gear=move(f,x,2.49,z,(p,t)=>p.rotation.x=t*tau)
  gear.cyl(.123,0,0,.17,.076,.094,iron,16,-half)
  const pinion=move(f,x,2.49,z,(p,t)=>p.rotation.z=-t*tau)
  pinion.cyl(0,0,.123,.17,.076,.094,iron,16,0,half)
  for(let i=0;i<14;i++){
    const a=tau*i/14,b=a+tau/28
    gear.box(.167,.168*Math.cos(a),.168*Math.sin(a),.052,.03,.036,steel,0,0,a)
    pinion.box(.168*Math.cos(b),.168*Math.sin(b),.167,.03,.036,.052,steel,0,b)
  }
}
