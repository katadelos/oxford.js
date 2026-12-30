import * as T from 'three'
import {heightAt,terrainRevision} from '../landscape/terrain.js'
import {cuts,gridPage,bankSide as side,sectionSites} from '../landscape/surfacePages.js'

function meshFor({x,z},material,{attributes,index}){
  const g=new T.BufferGeometry()
  for(const [name,values] of Object.entries(attributes))g.setAttribute(name,new T.BufferAttribute(values,name==='uv'?2:3))
  g.setIndex(new T.BufferAttribute(index,1))
  const mesh=new T.Mesh(g,material)
  mesh.name='Bank · drawdown and crest'
  mesh.position.set(x,0,z)
  mesh.receiveShadow=mesh.userData.level=true
  mesh.updateMatrixWorld(true)
  return mesh
}

// Recheck only patches whose sample apron changed as survey tiles arrived.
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

export function bankMeshes(scene,material,engine){
  const active=new Map(),waiting=[]
  const sections=engine?[...sectionSites()]:[]
  let lastX=Infinity,lastZ=Infinity,revision=-1
  function replace(p,mesh){
    p.mesh?.removeFromParent()
    p.mesh?.geometry.dispose()
    p.mesh=mesh
    if(mesh)scene.add(mesh)
  }
  function schedule(p,d){
    p.d=d
    p.ticket=(p.ticket??0)+1
    p.pending=true
    waiting.push(p)
  }
  return eye=>{
    const X=eye.x,Z=eye.z
    if(Math.abs(X-lastX)+Math.abs(Z-lastZ)>8||revision!==terrainRevision){
      lastX=X;lastZ=Z
      waiting.length=0
      for(const [key,p] of active)if(Math.hypot(p.x+side/2-X,p.z+side/2-Z)>176){
        p.ticket++
        replace(p,null)
        active.delete(key)
      }
      for(const p of sections){
        const d=Math.hypot(p.x-X,p.z-Z)-p.r
        if(d<175&&(!p.requested||p.pending||p.graded&&revision!==terrainRevision)){
          p.requested=true
          schedule(p,d)
        }else if(d>210&&p.requested){
          p.ticket++
          p.requested=false
          replace(p,null)
        }
      }
      for(let j=Math.floor((Z-145)/side);j<=(Z+145)/side;j++)
        for(let i=Math.floor((X-145)/side);i<=(X+145)/side;i++){
          const key=i+j*65536,x=i*side,z=j*side
          const d=Math.hypot(x+side/2-X,z+side/2-Z)
          if(d>145)continue
          let p=active.get(key)
          if(!p){
            const cells=cuts(x,z)
            p={x,z,cells,build:()=>gridPage(x,z,cells)}
            active.set(key,p)
          }
          if(p.cells.length&&(p.pending||p.revision!==terrainRevision&&changed(p)))schedule(p,d)
        }
      revision=terrainRevision
      waiting.sort((a,b)=>b.d-a.d)
    }
    const start=performance.now()
    while(waiting.length&&!engine.busy){
      const p=waiting.pop(),ticket=p.ticket
      p.pending=false
      const page=p.build()
      if(page)engine.submit(page.recipe,geometry=>{
        if(ticket===p.ticket)replace(p,meshFor(page,material,geometry))
      })
      else replace(p,null)
      if(!engine.synchronous&&performance.now()-start>2.5)break
    }
  }
}
