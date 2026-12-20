import * as T from 'three'
import {mitres} from '../../survey/streetProfile.js'
import {run} from '../../architecture/range.js'
import {addAtLevel,site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// The OS gives the field line. The laid stems, local gaps in the leaf
// cover and occasional uncut shoots are inferred. Carry one shaded
// section along the line instead of instancing a sphere for each bush.
const leaves=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
const tones=['#3f4929','#52602e','#657239','#7a8442','#89904e'].map(c=>new T.Color(c))

// Geograph 2768701 (2011), Bell Inn entrance. Keep the stone foot
// exposed and round over the clipped upper corners. A few leaf tips
// break the surface at close range without separate foliage objects.
const clipped=new T.MeshLambertMaterial({vertexColors:true})
const dark=new T.Color('#315739'),sun=new T.Color('#63914a'),shoot=new T.Color('#a2b64a')
const profile=[[-.23,0],[-.82,.06],[-.96,.15],[-.99,.34],[-1,.52],[-.99,.69],
  [-.93,.81],[-.81,.9],[-.61,.96],[-.33,.99],[0,1],[.33,.99],[.61,.96],
  [.81,.9],[.93,.81],[.99,.69],[1,.52],[.99,.34],[.96,.15],[.82,.06],[.23,0]]

// Share the ring at each turn. The stone wall and collision keep their
// straight runs while the crown flows over the change of direction.
function clippedRun(points,h,width,plinth,noise){
  const [a,b]=points[0],f=site(0,0,a,b),normals=mitres(points)
  const positions=[],colors=[],indices=[],n=profile.length
  const tint=new T.Color()
  let distance=0
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],length=Math.hypot(X-x,Z-z)
    const count=Math.max(2,Math.ceil(length/.19))
    for(let j=i===1?0:1;j<=count;j++){
      const u=j/count,A=x+u*(X-x),B=z+u*(Z-z)
      const dx=normals[i-1][0]*(1-u)+normals[i][0]*u
      const dz=normals[i-1][1]*(1-u)+normals[i][1]*u
      const ground=heightAt(...world(A,B))-f.datum
      const s=distance+u*length,base=ground+plinth-.065
      const d=Math.min(s,i===points.length-1?length*(1-u):width)
      const roll=Math.max(0,1-d/(width*.58))**2
      const r=width*.5*(1-.68*roll)+.017*Math.sin(s*2.49)
      const rise=ground+h-base-.26*roll+.038*Math.sin(s*1.7)+.019*Math.sin(s*4.6)
      const start=positions.length/3
      for(const [l,t] of profile){
        const v=l*r+.025*(noise()-.5)
        positions.push(A-a+v*dx,base+t*rise+.025*(noise()-.5),B-b+v*dz)
        // Brighter new growth follows loose patches over the shoulders,
        // interspersed with cooler leaves below the clip line.
        const patch=.32*Math.sin(3.7*s+8*t+2*l)+.22*Math.sin(7.8*s-11*t+l)
        const fresh=Math.max(0,patch+.34*t-.31)
        tint.copy(dark).lerp(sun,.14+.64*t).lerp(shoot,fresh*fresh)
          .multiplyScalar(.74+.57*noise()+.55*patch)
        colors.push(tint.r,tint.g,tint.b)
      }
      if(start)for(let k=0;k<n;k++){
        const p=start+k,q=start+(k+1)%n
        indices.push(p-n,q-n,p,p,q-n,q)
      }
      if(!start||i===points.length-1&&j===count)for(let k=1;k<n-1;k++){
        if(start)indices.push(start,start+k,start+k+1)
        else indices.push(0,k+1,k)
      }
    }
    distance+=length
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  const hedge=new T.Mesh(shape,clipped)
  hedge.castShadow=hedge.receiveShadow=true
  hedge.userData.maxRange=185
  f.add(hedge)
  leafSprays(f,shape,noise)
}

// Small paired leaves share the underlying crown normal so they catch
// the same light, even where the curled tips stand clear of the surface.
function leafSprays(f,shape,noise){
  const {position,normal,color}=shape.attributes
  const vertices=[],colors=[],normals=[],indices=[]
  const tip=new T.Vector3(),axis=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3()
  const blade=new T.Vector3()
  for(let i=0;i<shape.index.count;i+=3){
    const p=shape.index.getX(i),q=shape.index.getX(i+1),r=shape.index.getX(i+2)
    const v=noise()*.72,w=noise()*(1-v),u=1-v-w
    up.fromBufferAttribute(normal,p)
    if(up.y<-.45)continue
    const at=dim=>position.array[p*3+dim]*u+position.array[q*3+dim]*v+position.array[r*3+dim]*w
    tip.set(at(0),at(1),at(2))
    const angle=noise()*Math.PI*2
    for(const side of [-1,1]){
      const theta=angle+side*.74
      axis.set(Math.cos(theta),Math.sin(theta),Math.sin(theta+.9)).projectOnPlane(up).normalize()
      across.crossVectors(up,axis)
      const size=.041+.041*noise(),shade=.82+.86*noise(),start=vertices.length/3
      blade.copy(up).addScaledVector(axis,-.34).addScaledVector(across,side*.21).normalize()
      for(const [l,t,h] of [[0,0,.03],[.45,-.29,.19],[1,0,.38],[.42,.29,.21]]){
        for(const k of ['x','y','z'])vertices.push(tip[k]+size*(l*axis[k]+t*across[k]+h*up[k]))
        const light=shade*(.77+.62*l)
        colors.push(color.getX(p)*light*(1+.2*l),color.getY(p)*light,color.getZ(p)*light)
        normals.push(blade.x,blade.y,blade.z)
      }
      indices.push(start,start+1,start+2,start,start+2,start+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,clipped)
  mesh.userData.maxRange=32
  mesh.receiveShadow=true
  f.add(mesh)
}

// h includes the plinth. Its dry stone wall is laid separately.
export function villageHedge(points,h=1.21,width=.751,{plinth=0}={}){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i])
    if(!f.w)continue
    f.obstacle(0,0,f.w,width)
    const count=Math.ceil(f.w/.69)
    const [a,b]=points[i-1]
    let seed=(a*73856093^b*19349663)>>>0
    function noise(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    }
    if(plinth){
      if(i===1)clippedRun(points,h,width,plinth,noise)
      continue
    }
    let positions=[],colors=[],indices=[]
    function vertex(x,y,z,tone){
      const [u,v]=f.survey(x,z)
      positions.push(u,y,v)
      const color=tones[tone],shade=.83+noise()*.31
      colors.push(color.r*shade,color.g*shade,color.b*shade)
    }
    function flush(){
      const shape=new T.BufferGeometry()
      shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      shape.setIndex(indices)
      shape.computeVertexNormals()
      shape.computeBoundingSphere()
      const mesh=new T.Mesh(shape,leaves)
      mesh.castShadow=mesh.receiveShadow=true
      addAtLevel(mesh)
      // Carry the last section into the next culling cell.
      positions=positions.slice(-21)
      colors=colors.slice(-21)
      indices=[]
    }
    for(let j=0;j<=count;j++){
      const x=f.w*(j/count-.5),ground=heightAt(...world(...f.survey(x,0)))
      const crown=h*(.89+.11*Math.sin(a+x*1.27)+.21*noise())+(noise()<.09?.29:0)
      const drift=.21*(noise()-.5),r=width*(.55+.24*noise())
      const start=positions.length/3
      vertex(x,ground-.18,-r*.62,0)
      vertex(x,ground+crown*.37,-r,noise()<.5?0:1)
      vertex(x,ground+crown*(.7+.21*noise()),drift-r*.84,2)
      vertex(x,ground+crown,drift,noise()<.68?3:4)
      vertex(x,ground+crown*(.67+.21*noise()),drift+r*.88,2)
      vertex(x,ground+crown*.32,r,noise()<.5?0:1)
      vertex(x,ground-.18,r*.73,0)
      if(j)for(let k=start;k<start+6;k++)
        indices.push(k-7,k-6,k,k,k-6,k+1)
      if(j===0||j===count)for(let k=1;k<6;k++){
        if(j===0)indices.push(start,start+k+1,start+k)
        else indices.push(start,start+k,start+k+1)
      }
      if(j>0&&j<count&&noise()<.19){
        const side=noise()<.5?-1:1,y=ground-f.datum
        const tip=side*(r+.08),fork=y+crown*.47
        f.beam(x-.23,y-.04,side*r*.68,x,fork,tip,.061,'#5c4b31')
        f.beam(x,fork,tip,x+.31,y+crown*.73,side*r*.81,.037,'#69563c')
        f.beam(x,fork,tip,x-.13,y+crown*.69,side*r*.96,.032,'#584932')
      }
      if(j===count||j>0&&j%96===0)flush()
    }
  }
}
