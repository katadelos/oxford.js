import * as T from 'three'
import {grid} from '../survey/southRoads.js'
import {heightAt,terrainRevision,carriagewayHeight} from '../landscape/terrain.js'
import {bankVertex,shoreAt,towDistance,perMetre} from './bankSurface.js'
import {deposits} from './bankDeposits.js'

// Stream the section in small patches. Centrelines do not own triangles:
// the nearest wet arm wins at a confluence, even on the back of an island.
// Each fine cell splits on the same diagonal as its parent in the DTM.
const side=24,n=side*perMetre,stride=n+3
export {side as bankSide,patches as bankCuts,build as buildBank}
const smooth=T.MathUtils.smoothstep
const moss=new T.Color('#7c8046'),loam=new T.Color('#826343'),silt=new T.Color('#67503a')
const sand=new T.Color('#b19b75'),track=new T.Color('#ac9777'),grit=new T.Color('#998467')
const verge=new T.Color('#8b904d'),yard=new T.Color('#b7a481')
const temp=new T.Color()

function patches(x,z){
  const cuts=[]
  for(let j=0;j<side;j+=4)for(let i=0;i<side;i+=4){
    const [a,b]=grid(x+i+2,z+j+2)
    const near=shoreAt(a,b)
    if(near&&near.distance>=-4.5||towDistance(a,b)<5.53)
      cuts.push(i*perMetre,j*perMetre)
  }
  return cuts
}

function build({x,z,cuts},material,stones){
  const points=new Array(stride*stride),position=[],colour=[],uv=[],normal=[],index=[]
  const washed=deposits(position,colour,uv,index,normal,x,z,stones)
  function sample(i,j){
    const key=(j+1)*stride+i+1
    if(points[key])return points[key]
    const X=x+i/perMetre,Z=z+j/perMetre
    return points[key]={i,j,...bankVertex(X,Z,heightAt,carriagewayHeight),id:-1}
  }
  function vertex(p,other){
    if(p.id>=0)return p.id
    const {i,j,h}=p
    const {water,gravel,tread,firm,turf:edge,root=0,apron=0}=p.bank??other
    const X=i/perMetre,Z=j/perMetre
    const dx=sample(i-1,j).h-sample(i+1,j).h,dz=sample(i,j-1).h-sample(i,j+1).h
    // Turn the normal out onto the flat turf as the bank mesh is
    // buried. The canal is perched above this dry side of the path.
    const run=2/perMetre*(1+1.6*root)
    const inv=1/Math.hypot(dx,run,dz)
    const rise=h-water
    const seam=.58*Math.sin((x+X)*2.1+(z+Z)*.83)+.42*Math.cos((x+X)*3.2-(z+Z)*4.1)
    const turf=edge??(firm?0:smooth(rise+.085*seam,.17,.41)*(1-gravel*.52))
    const shingle=gravel*(1-turf)*(1-tread)-tread
    temp.copy(silt).lerp(loam,smooth(rise,.01,.23))
      .lerp(firm?grit:sand,gravel).lerp(moss,turf).lerp(track,tread)
      .multiplyScalar(.90+.11*seam-.12*tread)
      .lerp(verge,root).lerp(yard,apron)
    p.id=position.length/3
    position.push(X,h,Z)
    normal.push(dx*inv,run*inv,dz*inv)
    colour.push(temp.r,temp.g,temp.b)
    uv.push(Math.max(rise,.46*root),shingle*(1-root)+apron*.43)
    return p.id
  }
  function triangle(a,b,c){
    if(!a.exposed&&!b.exposed&&!c.exposed)return
    const other=a.bank??b.bank??c.bank
    index.push(vertex(a,other),vertex(b,other),vertex(c,other))
    if(!a.exposed||!b.exposed||!c.exposed)return
    if(!other.firm)washed(a.id,b.id,c.id)
    else if(other.pitch!==undefined){
      const pitch=(a.bank.pitch+(b.bank.pitch??0)+(c.bank.pitch??0))/3
      if(pitch>0)washed(a.id,b.id,c.id,pitch)
    }
  }
  for(let p=0;p<cuts.length;p+=2){
    const u=cuts[p],v=cuts[p+1]
    for(let j=v;j<v+4*perMetre;j++)for(let i=u;i<u+4*perMetre;i++){
      const a=sample(i,j),b=sample(i+1,j),c=sample(i,j+1)
      triangle(a,c,b)
      triangle(b,c,sample(i+1,j+1))
    }
  }
  if(!index.length)return
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Bank · drawdown and crest'
  mesh.position.set(x,0,z)
  mesh.receiveShadow=mesh.userData.level=true
  mesh.updateMatrixWorld(true)
  return mesh
}

// A single new terrain page can arrive after the first glimpse of the
// opposite bank. Retain unaffected meshes, including their GPU buffers.
function changed(p){
  p.revision=terrainRevision
  let dirty=!p.heights,k=0
  p.heights??=new Float32Array((side/4+3)**2)
  for(let j=-4;j<=side+4;j+=4)for(let i=-4;i<=side+4;i+=4){
    const h=Math.fround(heightAt(p.x+i,p.z+j))
    if(h!==p.heights[k])dirty=true
    p.heights[k++]=h
  }
  return dirty
}

export function bankMeshes(scene,material){
  const active=new Map()
  let lastX=Infinity,lastZ=Infinity,revision=-1
  const waiting=[]
  return eye=>{
    const X=eye.x,Z=eye.z
    if(Math.abs(X-lastX)+Math.abs(Z-lastZ)>8||revision!==terrainRevision){
      lastX=X;lastZ=Z
      waiting.length=0
      for(const [key,p] of active)if(Math.hypot(p.x+side/2-X,p.z+side/2-Z)>176){
        p.mesh?.removeFromParent()
        p.mesh?.geometry.dispose()
        active.delete(key)
      }
      for(let j=Math.floor((Z-145)/side);j<=(Z+145)/side;j++)
        for(let i=Math.floor((X-145)/side);i<=(X+145)/side;i++){
          const key=i+j*65536,x=i*side,z=j*side
          const d=Math.hypot(x+side/2-X,z+side/2-Z)
          if(d>145)continue
          let p=active.get(key)
          if(!p){
            p={x,z,cuts:patches(x,z)}
            active.set(key,p)
          }
          if(p.cuts.length&&(p.pending||!p.heights||p.revision!==terrainRevision&&changed(p))){
            p.d=d
            p.pending=true
            waiting.push(p)
          }
        }
      revision=terrainRevision
      waiting.sort((a,b)=>b.d-a.d)
    }
    const start=performance.now()
    while(waiting.length){
      const p=waiting.pop()
      changed(p)
      p.pending=false
      p.mesh?.removeFromParent()
      p.mesh?.geometry.dispose()
      p.mesh=build(p,material)
      if(p.mesh)scene.add(p.mesh)
      if(performance.now()-start>2.5)break
    }
  }
}
