import * as T from 'three'
import {heightAt} from '../landscape/terrain.js'

// Walking footprints alone admit covered passages. Keep the actual bearings
// of roofs and walls so a diagonal terrace doesn't close the street below.
export function skyline(nearby){
  const matrix=new T.Matrix4()
  // Query the same district bounds used for visibility and perches.
  // Cache only the 48 m squares the aircraft actually visits.
  // Use signed coordinates so the western approaches never alias a city tile.
  const cache=new Map()
  // Each extreme of the transformed box is one corner. Choose it by
  // the signs of the three coefficients along that axis.
  function extreme(a,b,x,y,z){
    return x*(x<0?a.x:b.x)+y*(y<0?a.y:b.y)+z*(z<0?a.z:b.z)
  }
  function build(key,i,j){
    const values=[],cells=Array.from({length:16},()=>[])
    const x0=i*4,z0=j*4,cx=i*48+24,cz=j*48+24
    nearby(cx,cz,38,mesh=>{
      if(!mesh.isInstancedMesh||mesh.userData.rollingStock)return
      const {levels,level,plant}=mesh.userData
      const count=levels?.findLast(l=>l.range>=800)?.count??(plant&&mesh.name==='Tree crowns'?mesh.count:0)
      if(!count)return
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
      const {min,max}=mesh.geometry.boundingBox
      const rx=Math.max(-min.x,max.x),ry=Math.max(-min.y,max.y),rz=Math.max(-min.z,max.z)
      for(let i=0;i<count;i++){
        mesh.getMatrixAt(i,matrix)
        matrix.premultiply(mesh.matrixWorld)
        const m=matrix.elements,x=m[12],y=m[13],z=m[14]
        // Reject distant fittings before sampling terrain or computing
        // the oriented box. Include the same 3 m margin as the grid below.
        const reach=27+rx*(Math.abs(m[0])+Math.abs(m[2]))+
          ry*(Math.abs(m[4])+Math.abs(m[6]))+rz*(Math.abs(m[8])+Math.abs(m[10]))
        if(Math.abs(x-cx)>reach||Math.abs(z-cz)>reach)continue
        // Use the instance's original datum, including rigid building levels.
        const ground=heightAt(x,z)
        const top=y+extreme(min,max,m[1],m[5],m[9])+(level?0:ground)
        if(top<ground+.65)continue
        const yaw=Math.atan2(m[2],m[0]),c=Math.cos(yaw),s=Math.sin(yaw)
        const ax=c*m[0]+s*m[2],ay=c*m[4]+s*m[6],az=c*m[8]+s*m[10]
        const bx=c*m[2]-s*m[0],by=c*m[6]-s*m[4],bz=c*m[10]-s*m[8]
        const lo=extreme(max,min,ax,ay,az),back=extreme(max,min,bx,by,bz)
        const w=(extreme(min,max,ax,ay,az)-lo)/2,d=(extreme(min,max,bx,by,bz)-back)/2
        const a=x+c*(lo+w)-s*(back+d),b=z+s*(lo+w)+c*(back+d)
        const u=Math.abs(c*w)+Math.abs(s*d)+3,v=Math.abs(s*w)+Math.abs(c*d)+3
        const left=Math.max(0,Math.floor((a-u)/12)-x0),right=Math.min(3,Math.floor((a+u)/12)-x0)
        const north=Math.max(0,Math.floor((b-v)/12)-z0),south=Math.min(3,Math.floor((b+v)/12)-z0)
        if(left>right||north>south)continue
        const offset=values.length
        values.push(top,a,b,c,s,w,d,plant||mesh.userData.field?0:1)
        for(let row=north;row<=south;row++)for(let col=left;col<=right;col++)cells[row*4+col].push(offset)
      }
    })
    const shapes=new Float32Array(values)
    const tile={shapes,cells,cx,cz}
    if(cache.size===32)cache.delete(cache.keys().next().value)
    cache.set(key,tile)
    return tile
  }
  function square(x,z){
    const i=Math.floor(x/48),j=Math.floor(z/48),key=i+j*65536
    return cache.get(key)??build(key,i,j)
  }
  function roof(x,z,r=2.85){
    let h=-Infinity
    const {shapes,cells}=square(x,z)
    const nearby=cells[(Math.floor(z/12)&3)*4+(Math.floor(x/12)&3)]
    for(const i of nearby){
      const top=shapes[i]
      if(top<=h||!r&&!shapes[i+7])continue
      const dx=x-shapes[i+1],dz=z-shapes[i+2],c=shapes[i+3],s=shapes[i+4]
      if(Math.abs(c*dx+s*dz)<shapes[i+5]+r&&Math.abs(c*dz-s*dx)<shapes[i+6]+r)h=top
    }
    return h
  }
  // The rotor clears the court but the outside camera can be eight
  // metres behind it. Clip its boom against the oriented wall columns.
  // Each 4 m segment fits inside the middle cell's 3 m query margin.
  roof.boom=(x,y,z,dx,dy,dz)=>{
    const margin=.2
    let reach=1
    for(let t=.25;t<1;t+=.5){
      const a=x+t*dx,b=z+t*dz
      const {shapes,cells}=square(a,b)
      const nearby=cells[(Math.floor(b/12)&3)*4+(Math.floor(a/12)&3)]
      for(const i of nearby){
        const height=shapes[i]+margin-y
        if(height<Math.min(0,dy*reach)||!shapes[i+7])continue
        const u=x-shapes[i+1],v=z-shapes[i+2],c=shapes[i+3],s=shapes[i+4]
        const w=shapes[i+5]+margin,d=shapes[i+6]+margin
        const px=u*c+v*s,pz=v*c-u*s,vx=dx*c+dz*s,vz=dz*c-dx*s
        if(!vx&&Math.abs(px)>w||!vz&&Math.abs(pz)>d)continue
        const left=vx?(-w-px)/vx:-Infinity,right=vx?(w-px)/vx:Infinity
        const back=vz?(-d-pz)/vz:-Infinity,front=vz?(d-pz)/vz:Infinity
        const enter=Math.max(0,Math.min(left,right),Math.min(back,front),dy<0?height/dy:0)
        const exit=Math.min(reach,Math.max(left,right),Math.max(back,front),dy>0?height/dy:1)
        if(enter<=exit)reach=enter
      }
      if(reach<=.5)break
    }
    return reach
  }
  // A streamed district can only affect tiles whose original query
  // would have visited it. Keep the aircraft's current square warm.
  roof.invalidate=({center,radius})=>{
    for(const [key,{cx,cz}] of cache)
      if((cx-center.x)**2+(cz-center.z)**2<=(38+radius)**2)cache.delete(key)
  }
  return roof
}
