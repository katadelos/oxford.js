// Read only the district pages that carry long-range structure. A structural
// instance keeps its true plan bearing so an oblique lane stays open.
import {Group,Matrix4} from 'three'
import {cityArchive} from '../src/core/cityArchive.js'
import {streetDirectory} from '../src/core/streetDirectory.js'
import {spatialIndex} from '../src/core/spatial.js'
import {heightAt} from '../src/landscape/terrain.js'
import {survey,axis} from './sim-survey.js'

function extreme(a,b,x,y,z){
  return x*(x<0?a.x:b.x)+y*(y<0?a.y:b.y)+z*(z<0?a.z:b.z)
}

function capture(group){
  const rows=[],matrix=new Matrix4()
  group.updateMatrixWorld(true)
  group.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.userData.rollingStock)return
    const {level,levels,plant}=mesh.userData
    const end=levels?.findLast(l=>l.range>=800)?.count??(plant&&mesh.name==='Tree crowns'?mesh.count:0)
    if(!end)return
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
    const {min,max}=mesh.geometry.boundingBox
    for(let i=0;i<end;i++){
      mesh.getMatrixAt(i,matrix)
      const m=matrix.premultiply(mesh.matrixWorld).elements,x=m[12],z=m[14]
      const ground=heightAt(x,z),top=m[13]+extreme(min,max,m[1],m[5],m[9])+(level?0:ground)
      if(top<ground+.65)continue
      const yaw=Math.atan2(m[2],m[0]),c=Math.cos(yaw),s=Math.sin(yaw)
      const ax=c*m[0]+s*m[2],ay=c*m[4]+s*m[6],az=c*m[8]+s*m[10]
      const bx=c*m[2]-s*m[0],by=c*m[6]-s*m[4],bz=c*m[10]-s*m[8]
      const lo=extreme(max,min,ax,ay,az),back=extreme(max,min,bx,by,bz)
      const w=(extreme(min,max,ax,ay,az)-lo)/2,d=(extreme(min,max,bx,by,bz)-back)/2
      const a=x+c*(lo+w)-s*(back+d),b=z+s*(lo+w)+c*(back+d)
      rows.push([...survey(a,b),...axis(c,s),Math.ceil(1000*w),Math.ceil(1000*d),Math.ceil(top*1000)])
    }
  })
  return rows
}

// A taller roof can hide hundreds of details under it. Drop a box only
// if the full projection fits both at the point and at skid clearance.
function contains([x,z,c,s,w,d,top],[a,b,u,v,h,k,y]){
  if(y>top)return false
  const along=Math.abs(c*u+s*v)/1e12,across=Math.abs(c*v-s*u)/1e12
  const pad=2850*Math.max(0,along+across-1)
  return Math.abs(c*(a-x)+s*(b-z))/1e6+h*along+k*across+pad<=w&&
    Math.abs(c*(b-z)-s*(a-x))/1e6+h*across+k*along+pad<=d
}

export async function bakeRoofs(){
  const source=document.getElementById('terrain')
  const shared={shapes:[],paints:[],textures:[]}
  async function decode(url,options){
    for(const task of cityArchive(url)(options))if(task)await task
  }
  const library=name=>decode(source.asset(name+'.bin').href,{resources:shared})
  const files=await Promise.all(['tiles.bin','packets.bin'].map(source.payload))
  const tiles=Array.from(streetDirectory(...files)).filter(t=>!(t.reach<800))
  const libraries=[...new Set(tiles.flatMap(tile=>tile.libraries??[]))]
  await library('shared')
  for(let i=0;i<libraries.length;i+=8)
    await Promise.all(libraries.slice(i,i+8).map(id=>library('shapes-'+id)))
  const roofs=[],covers=spatialIndex(4000)
  async function street(tile){
    const group=new Group()
    await decode(new URL(tile.packet,source.href).href,{group,shared,herds:false})
    return capture(group)
  }
  for(let i=0;i<tiles.length;i+=8){
    for(const rows of await Promise.all(tiles.slice(i,i+8).map(street))){
      rows.sort((a,b)=>b[6]-a[6])
      for(const box of rows){
        const [a,b,c,s,w,d]=box
        if(covers.at(a,b)?.some(roof=>contains(roof,box)))continue
        roofs.push(box)
        if(w*d<250000)continue
        const u=(Math.abs(c*w)+Math.abs(s*d))/1e6,v=(Math.abs(s*w)+Math.abs(c*d))/1e6
        covers.add(box,a-u,b-v,a+u,b+v)
      }
    }
  }
  if(!roofs.length)throw Error('Missing roof survey')
  return roofs
}

export function roofQuery(roofs){
  const index=spatialIndex(12000)
  for(let i=0;i<roofs.length;i++){
    const [a,b,c,s,w,d]=roofs[i]
    const u=(Math.abs(c*w)+Math.abs(s*d))/1e6+4100,v=(Math.abs(s*w)+Math.abs(c*d))/1e6+4100
    index.add(i,a-u,b-v,a+u,b+v)
  }
  return (x,z)=>{
    const [a,b]=survey(x,z)
    let y=-Infinity
    for(const i of index.at(a,b)??[]){
      const [u,v,c,s,w,d,top]=roofs[i]
      if(top>y&&Math.abs(c*(a-u)+s*(b-v))<(w+2850)*1e6&&
         Math.abs(c*(b-v)-s*(a-u))<(d+2850)*1e6)y=top
    }
    return y/1000
  }
}
