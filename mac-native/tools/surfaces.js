import * as T from 'three'
import {river} from '../../src/water/waterways.js'
import {fringe} from '../../src/landscape/v2/channelMesh.js'
import {reachesV2} from '../../src/landscape/v2/channel.js'
import {bankSide,bankCuts,buildBank} from '../../src/water/bankMesh.js'
import {bankMaterial} from '../../src/water/bankMaterial.js'
import {roadTiles,roadFaces,courseAt,roadSide,loadRoadPlan} from '../../src/landscape/roadPlan.js'
import {heightAt,carriagewayHeight} from '../../src/landscape/terrain.js'

// Match the one-metre crown lattice and its NE–SW diagonal, including
// between the kerbs of broad streets. This also cuts every underlying
// four-metre survey triangle and every boundary of the contact index.
const axes=[p=>p[0],p=>p[1],p=>p[0]+p[1]]
function facets(poly,step,emit,axis=0){
  if(axis===axes.length)return emit(poly)
  const value=axes[axis]
  let min=Infinity,max=-Infinity
  for(const p of poly){
    min=Math.min(min,value(p))
    max=Math.max(max,value(p))
  }
  const split=step*Math.round((min+max)*.5/step)
  if(split<=min+1e-7||split>=max-1e-7)return facets(poly,step,emit,axis+1)
  const low=[],high=[]
  let a=poly.at(-1),u=value(a)-split
  for(const b of poly){
    const v=value(b)-split
    if(u*v<0){
      const t=u/(u-v),cut=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
      low.push(cut)
      high.push(cut)
    }
    if(v<=0)low.push(b)
    if(v>=0)high.push(b)
    a=b;u=v
  }
  facets(low,step,emit,axis)
  facets(high,step,emit,axis)
}

function sheets(){
  const cells=new Map()
  function cell(x,z){
    const key=Math.floor(x/192)+65536*Math.floor(z/192)
    if(!cells.has(key))cells.set(key,{vertices:[],colours:[],uv:[],indices:[],slots:new Map()})
    return cells.get(key)
  }
  return {
    cell,
    async emit(pack,kind){
      const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
      for(const [key,{vertices,colours,indices,uv}] of cells){
        cells.delete(key)
        if(!indices.length)continue
        const geometry=new T.BufferGeometry()
        geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
        geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
        if(uv.length)geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
        geometry.setIndex(indices)
        geometry.computeVertexNormals()
        geometry.computeBoundingBox()
        const {min,max}=geometry.boundingBox
        const mesh=new T.Mesh(geometry,material)
        mesh.userData.level=true
        const group=new T.Group()
        group.add(mesh)
        await pack.tile(group,{kind,bounds:[min.x,min.z,max.x,max.z]})
      }
    }
  }
}

// The page's draw indices are in four-metre cell order. The last
// word of each range is the start of the next one. Swift can therefore
// sample the actual Metal triangles without a second elevation model.
async function streets(pack){
  await loadRoadPlan('full')
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const stride=roadSide/4
  const heights=new Float64Array((roadSide+1)**2)
  const detail=new Uint8Array(heights.length)
  for(const [key,tile] of roadTiles()){
    const vertices=[],colours=[],uv=[],cells=[],slots=new Map()
    heights.fill(NaN)
    // Sample a common lattice, then cut its planes. A kerb ending
    // halfway along its neighbour's edge must land on that edge.
    const slot=(x,z)=>(z-tile.z)*(roadSide+1)+x-tile.x
    function level(x,z){
      const i=slot(x,z)
      if(!Number.isNaN(heights[i]))return heights[i]
      const h=heightAt(x,z)
      // Metal retains the continuous terrain below the metalling.
      const y=Math.max(h+.009,carriagewayHeight(x,z,h))
      const u=x&1,v=z&1
      if(u||v){
        // An edge midpoint belongs to both neighbours. Collapse it
        // only when the two-metre chord follows the crown within 6 mm.
        const middle=(level(x-u,z+v)+level(x+u,z-v))*.5
        detail[i]=Number(Math.abs(y-middle)>.006)
        if(!detail[i])return heights[i]=middle
      }
      return heights[i]=y
    }
    function raised(x,z){
      level(x,z)
      return detail[slot(x,z)]
    }
    function divide(points,emit){
      let x=0,z=0
      for(const [u,v] of points){x+=u;z+=v}
      x/=points.length;z/=points.length
      const a=2*Math.floor(x/2)+1,b=2*Math.floor(z/2)+1
      const side=x+z<a+b?-1:1
      if(raised(a,b)||raised(a+side,b)||raised(a,b+side))facets(points,1,emit)
      else emit(points)
    }
    function bed(x,z){
      const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
      if(!u&&!v)return level(i,j)
      if(!u)return (1-v)*level(i,j)+v*level(i,j+1)
      if(!v)return (1-u)*level(i,j)+u*level(i+1,j)
      const e=level(i+1,j),s=level(i,j+1)
      return u+v<=1?(1-u-v)*level(i,j)+u*e+v*s:(u+v-1)*level(i+1,j+1)+(1-v)*e+(1-u)*s
    }
    for(const {poly,owner} of roadFaces(tile)){
      const {stone}=owner
      if(stone===null)continue
      const finish=stone==='gravel'?6:stone==='tram-setts'?3:stone==='centre-setts'?4:stone==='coach-setts'?5:
        stone==='cobbles'?2:stone&&stone!=='macadam'?1:0
      // Keep seams between materials, but share the physical ordinates.
      slots.clear()
      function vertex([x,z]){
        x=Math.fround(x);z=Math.fround(z)
        const k=Math.round((x-tile.x)*262144)+67108864*Math.round((z-tile.z)*262144)
        if(slots.has(k))return slots.get(k)
        const id=vertices.length/3
        vertices.push(x,bed(x,z),z)
        const {cross,along,width}=courseAt(owner,x,z)
        uv.push(finish+Math.min(31,width)/64,cross)
        const mm=Math.round((along+1024)*1024)
        colours.push(((mm&255)/255)**2,(((mm>>8)&255)/255)**2,(((mm>>16)&255)/255)**2)
        slots.set(k,id)
        return id
      }
      function emit(points){
        const a=vertex(points[0]),x=vertices[a*3],z=vertices[a*3+2]
        let c=vertex(points[1])
        for(let i=2;i<points.length;i++){
          const b=vertex(points[i])
          const u=vertices[b*3]-x,v=vertices[b*3+2]-z,U=vertices[c*3]-x,V=vertices[c*3+2]-z
          if(v*U-u*V>0){
            const col=Math.floor((x+(u+U)/3-tile.x)/4),row=Math.floor((z+(v+V)/3-tile.z)/4)
            ;(cells[row*stride+col]??=[]).push(a,b,c)
          }
          c=b
        }
      }
      facets(poly,2,points=>divide(points,emit))
    }
    const offsets=new Uint32Array(stride*stride+1),indices=[]
    for(let i=0;i<offsets.length-1;i++){
      if(cells[i])for(const id of cells[i])indices.push(id)
      offsets[i+1]=indices.length
    }
    if(!indices.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals()
    g.computeBoundingBox()
    const {min,max}=g.boundingBox,mesh=new T.Mesh(g,material)
    mesh.userData.level=true
    await pack.tile(mesh,{kind:'road',bounds:[min.x,min.z,max.x,max.z],key,offsets})
  }
}

async function waterways(pack){
  const pages=sheets(),scene=new T.Group()
  const banks=new Set()
  const {material}=river(scene,{})
  // Channel sections carry downstream velocity in metres/second and
  // the bed profile. Reserve blue to distinguish them from level pools.
  for(const mesh of scene.children){
    if(mesh.material!==material)continue
    const {position:p,uv:flow,color:profile}=mesh.geometry.attributes,ids=mesh.geometry.index.array
    for(let j=0;j<ids.length;j+=3){
      // Stream the same 24 m bank meshes as the web viewer. Include a
      // neighbouring strip for the top of the bank and the towpath.
      if(!profile){
        const a=ids[j],b=ids[j+1],c=ids[j+2]
        const left=Math.floor((Math.min(p.getX(a),p.getX(b),p.getX(c))-12)/bankSide)
        const east=Math.floor((Math.max(p.getX(a),p.getX(b),p.getX(c))+12)/bankSide)
        const top=Math.floor((Math.min(p.getZ(a),p.getZ(b),p.getZ(c))-12)/bankSide)
        const south=Math.floor((Math.max(p.getZ(a),p.getZ(b),p.getZ(c))+12)/bankSide)
        for(let z=top;z<=south;z++)for(let x=left;x<=east;x++)banks.add(x+65536*z)
      }
      const {vertices,colours,indices,slots,uv}=pages.cell(p.getX(ids[j]),p.getZ(ids[j]))
      for(let i=j;i<j+3;i++){
        const k=ids[i],key=mesh.id*4294967296+k
        if(!slots.has(key)){
          slots.set(key,vertices.length/3)
          vertices.push(p.getX(k),p.getY(k),p.getZ(k))
          if(profile){
            colours.push(profile.getX(k)/8,profile.getY(k),1)
            uv.push(flow.getX(k),flow.getY(k))
          }else{
            colours.push(0,0,0)
            uv.push(0,0)
          }
        }
        indices.push(slots.get(key))
      }
    }
  }
  await pages.emit(pack,'water')
  const sediment=bankMaterial({})
  async function bank(build,section){
    const stones=[]
    const mesh=build(section,sediment,stones)
    if(!mesh)return
    mesh.geometry.userData.stones=stones
    mesh.updateMatrixWorld(true)
    mesh.geometry.computeBoundingBox()
    const {min,max}=mesh.geometry.boundingBox
    const {x,z}=mesh.position
    await pack.tile(mesh,{kind:'bank',bounds:[min.x+x,min.z+z,max.x+x,max.z+z]})
  }
  for(const reach of reachesV2)
    for(const segment of reach.segments)await bank(fringe,segment)
  for(const key of banks){
    const row=Math.round(key/65536),x=(key-65536*row)*bankSide,z=row*bankSide
    const cuts=bankCuts(x,z)
    if(cuts.length)await bank(buildBank,{x,z,cuts})
  }
}

export async function surfaces(pack){
  await waterways(pack)
  await streets(pack)
}
