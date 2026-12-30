// Pose each rig once per gait phase at build time. Clips reference shared
// frames, colours and topology independently, including across different rigs.
import * as T from 'three'
import {fabrics} from './fabrics.js'
import {mahogany,morocco,deck,tread} from '../../src/rail/coachFinish.js'
import {MeshoptSimplifier} from 'meshoptimizer'

await MeshoptSimplifier.ready

// Canvas roll and drop in motor.js and coach.js. They share the same
// instanced boxes as the polished fittings either side of the window.
const blinds=new Set([0xd1ad69,0xdfc68c,0xc4965c,0xb3824d])

// The two flying machines batch their woodwork, brass and iron by colour.
// Give those fittings the corresponding coachwork finish at export.
const aircraftFinish=new Map([
  [0xdcae5c,20],[0xd59842,20],[0x626466,3],[0x353334,3],[0x37312b,3],
  ...[0x89482a,0xb27b49,0xdec796,0x875030,0x90532b,0x582f1d,0xc18a4b,0xb57d43,0xab713e].map(t=>[t,64+37])
])

// Partition each finished LOD without cutting triangles, changing the
// simplifier's seams or reordering the transparent tail. A long roof or
// handrail belongs to one bin but its bounds still include both ends.
function sections(index,points,vertices,train,cutouts){
  const bins=new Map()
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2]
    const z=(points[3*a+2]+points[3*b+2]+points[3*c+2])/3
    const y=(points[3*a+1]+points[3*b+1]+points[3*c+1])/3
    const band=train ? y<1.02?0:y<3.25?1:2 : y<.66?0:1
    const masked=cutouts.has(vertices[a*6+3])||cutouts.has(vertices[b*6+3])||cutouts.has(vertices[c*6+3])
    const key=(masked?1024:0)+Math.floor(z/(train?2:1))*4+band
    if(!bins.has(key))bins.set(key,{key,masked,corners:[]})
    bins.get(key).corners.push(a,b,c)
  }
  let start=0
  return Array.from(bins.values()).sort((a,b)=>a.key-b.key).map(({masked,corners})=>{
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
    for(const i of corners)for(let k=0;k<3;k++){
      const p=points[3*i+k]
      if(p<lo[k])lo[k]=p
      if(p>hi[k])hi[k]=p
    }
    const centre=lo.map((p,k)=>(p+hi[k])*.5),half=lo.map((p,k)=>(hi[k]-p)*.5)
    const count=corners.length
    index.set(corners,start)
    start+=count
    return {start:start-count,count,centre,half,masked}
  })
}

export function actors(){
  const clips=new Map(),cloth=fabrics(),lights=[],lampSlots=new Map()
  function coach(name,columns){
    lights.push(...columns,0,0,0,0)
    lampSlots.set(name,lights.length/16)
  }
  const uv=new T.Vector2()
  const matrix=new T.Matrix4(),normal=new T.Matrix3()
  const p=new T.Vector3(),n=new T.Vector3(),t=new T.Color(),c=new T.Color()
  // A sample finds candidates cheaply. Only byte-identical arrays share a slot.
  const samples=[],blocks=[],buckets=new Map()
  function store(data,stride=4,first){
    const words=data instanceof ArrayBuffer ? new Uint32Array(data) :
      new Uint32Array(data.buffer,data.byteOffset,data.byteLength/4)
    let key=words.length
    const step=Math.max(1,Math.floor(words.length/32))
    for(let i=0;i<words.length;i+=step)key=Math.imul(key^words[i],0x9e3779b1)
    let candidates=buckets.get(key)
    if(!candidates)buckets.set(key,candidates=[])
    match:for(const id of candidates){
      const other=samples[id]
      if(other.length!==words.length)continue
      for(let i=0;i<words.length;i++)if(other[i]!==words[i])continue match
      return id
    }
    const id=samples.length
    candidates.push(id)
    // A shared first frame may itself be a delta in another cycle.
    // Always refer directly to the independent frame used by that cycle.
    const anchor=blocks[first]?.anchor??first
    blocks.push({stride,size:words.byteLength,anchor})
    samples.push(words)
    return id
  }
  function cycle(name,source){
    clips.set(name,{...clips.get(source),name,frames:[]})
  }
  function pose(name,group,paintOf){
    const rail=lampSlots.get(name.split('-').slice(0,3).join('-'))??0
    const aircraft=['mayfly','mooring','deck','sail'].includes(name)||name.startsWith('propeller')
    const motor=name.startsWith('motor-'),tyre=name.startsWith('tyre-')
    group.updateMatrixWorld(true)
    const meshes=[]
    let count=0,length=0,glass=0
    group.traverseVisible(mesh=>{
      // Exhaust.h animates the same boiler exhaust. A frozen billboard
      // here would be treated as a second, rectangular pane of glass.
      if(!mesh.isMesh||mesh.railSteam||mesh.material.visible===false||mesh.material.opacity===0)return
      const g=mesh.geometry,multiplicity=mesh.isInstancedMesh?mesh.count:1
      const start=g.drawRange.start
      const total=Math.min(g.drawRange.count,(g.index??g.attributes.position).count-start)
      if(!total||!multiplicity)return
      if(rail && mesh.userData.firebox && !clips.has(name)){
        // The near motor and shunting engines keep their own linkage.
        // rail/finish.js locates the source just beyond the ash lip.
        const k=rail*16-4
        p.setFromMatrixPosition(mesh.matrixWorld)
        lights[k]=p.x
        lights[k+1]=p.y
        lights[k+2]=p.z-.11
        lights[k+3]=mesh.material.color.g
      }
      if(!g.attributes.normal)g.computeVertexNormals()
      count+=g.attributes.position.count*multiplicity
      const pane=!!(mesh.material.userData.transmit||mesh.material.transparent||mesh.material.defines?.SHOP_PLATE)
      if(pane)glass+=total*multiplicity
      else length+=total*multiplicity
      meshes.push({mesh,start,total,multiplicity,pane})
    })
    if(!count)throw Error('Empty animation '+name)
    const clip=clips.get(name)??{name,count,length,glass,rail,radius:0,frames:[]}
    let radius2=0
    const first=clip.indices===undefined
    if(clip.count!==count||clip.length!==length||clip.glass!==glass)throw Error('Topology changed on '+name)
    const buffer=new ArrayBuffer(12*count)
    const v=new Int16Array(buffer),b=new Int8Array(buffer)
    const index=first&&new Uint32Array(length+glass),dye=first&&new Uint8ClampedArray(8*count)
    const coords=first&&new Uint16Array(dye.buffer)
    let base=0,cursor=0,paneCursor=length
    for(const {mesh,start,total,multiplicity,pane} of meshes){
      const g=mesh.geometry,{position,normal:normals,color,binding,rest,cloth:garment}=g.attributes
      const label=cloth.fabric(mesh)
      const mat=mesh.material
      // 64..127 are the original coachwork, tack and coat dye slots.
      // In rolling stock bit 7 marks a rectangular joinery face. On a
      // seated figure it marks a wardrobe slot with the draft in alpha.
      const veneer=rail && (mat.map===mahogany.fabric.map || mat.map===deck.fabric.map || mat.map===tread.fabric.map)
      const box=rail && !label && !pane && g.type==='BoxGeometry' && g.attributes.uv
      const finish=mesh.userData.firebox?31:mesh.userData.source==='gas'||mat.railGlobe?30:
        mesh.userData.sign?29:veneer?64+37:rail&&mat.map===morocco.fabric.map?64+24:
          mat.defines?.FINISH??(motor?23:tyre?28:0)
      for(let j=0;j<multiplicity;j++){
        if(mesh.isInstancedMesh){
          mesh.getMatrixAt(j,matrix)
          matrix.premultiply(mesh.matrixWorld)
        }else matrix.copy(mesh.matrixWorld)
        normal.getNormalMatrix(matrix)
        let slot=finish
        if(first){
          if(mesh.instanceColor)t.fromBufferAttribute(mesh.instanceColor,j)
          else t.setRGB(1,1,1)
          if(mesh.material.color)t.multiply(mesh.material.color)
          if(rail && !finish && !label && blinds.has(t.getHex()))slot=27
          for(let i=start;i<start+total;i++)index[pane?paneCursor++:cursor++]=base+(g.index?g.index.array[i]:i)
        }
        for(let i=0;i<position.count;i++){
          const k=base+i
          p.fromBufferAttribute(position,i).applyMatrix4(matrix)
          n.fromBufferAttribute(normals,i).applyNormalMatrix(normal)
          const distance2=p.lengthSq()
          if(!(distance2<256))throw Error('Unseated '+name+' at '+p.toArray())
          radius2=Math.max(radius2,distance2)
          v[6*k]=Math.round(p.x*2048)
          v[6*k+1]=Math.round(p.y*2048)
          v[6*k+2]=Math.round(p.z*2048)
          b[12*k+8]=Math.round(n.x*127)
          b[12*k+9]=Math.round(n.y*127)
          b[12*k+10]=Math.round(n.z*127)
          // The coat's white margin is reserved for the harness. Its
          // empty UVs can carry the leather at rest through a gallop.
          const painted=label && !(rest && !g.attributes.uv.getX(i) && !g.attributes.uv.getY(i))
          v[6*k+3]=painted ? label : 0
          b[12*k+11]=garment ? garment.getY(i) : Math.round(mat.opacity*127)
          if(first){
            if(color)c.fromBufferAttribute(color,i).multiply(t)
            else c.copy(t)
            dye[k*8]=Math.sqrt(c.r)*255
            dye[k*8+1]=Math.sqrt(c.g)*255
            dye[k*8+2]=Math.sqrt(c.b)*255
            const coating=aircraft && !slot && !painted ? aircraftFinish.get(c.getHex())??0 : slot
            dye[k*8+3]=garment ? 128+garment.getX(i) : (binding ? 64+binding.getW(i) : coating) | (box ? 128 : 0)
            if((painted&&g.attributes.uv) || box || binding || garment){
              if(painted)uv.fromBufferAttribute(g.attributes.uv,i).applyMatrix3(mat.map.matrix)
              else if(box || garment)uv.fromBufferAttribute(g.attributes.uv,i)
              else {
                const point=rest??position
                uv.set(point.getX(i)+.63*point.getZ(i),point.getY(i))
              }
              coords[k*4+2]=T.DataUtils.toHalfFloat(uv.x)
              coords[k*4+3]=T.DataUtils.toHalfFloat(uv.y)
            }
          }
        }
        base+=position.count
      }
    }
    // One loose horse can wear any of the stable coats. Keep each set
    // of colours and UVs beside the same animation on the native reel.
    if(paintOf){
      const original=clips.get(paintOf)
      if(count!==original.count||length!==original.length)throw Error('Different skin on '+name)
      clips.set(name,{...original,name,colours:store(dye,8)})
      return
    }
    if(first){
      // Retain the original skin and poses at every distance. Re-index
      // only subpixel faces in distant teams and in the shadow atlas.
      clip.levels=[]
      clip.masked=meshes.some(({mesh,pane})=>!pane && cloth.cutouts.has(cloth.fabric(mesh)))
      if(length>3000 && name!=='compass'){
        const points=new Float32Array(count*3)
        for(let i=0;i<count;i++)for(let j=0;j<3;j++)points[3*i+j]=v[6*i+j]/2048
        const train=/^rail-(yard)?\d+-\d+$/.test(name)
        const split=length>95000 && (train || /^motor-\d+$/.test(name))
        if(split)clip.sections=[]
        for(const error of [.011,.035]){
          const [faces]=MeshoptSimplifier.simplify(index.subarray(0,length),points,3,0,error,['ErrorAbsolute','Permissive'])
          if(faces.length){
            if(split)clip.sections.push(sections(faces,points,v,train,cloth.cutouts))
            clip.levels.push([store(faces),faces.length])
          }
        }
        if(split)clip.sections.unshift(sections(index.subarray(0,length),points,v,train,cloth.cutouts))
      }
      // A distant saloon still has glass. Keep its few panes independent
      // of the full-resolution opaque triangles.
      clip.indices=store(index.subarray(0,length))
      if(glass)clip.panes=store(index.subarray(length))
      clip.colours=store(dye,8)
      clips.set(name,clip)
    }
    // Bound the whole gait, including the rounding of packed coordinates.
    clip.radius=Math.max(clip.radius,Math.sqrt(radius2)+.001)
    clip.frames.push(store(buffer,12,clip.frames[0]))
  }
  // Columns of wrapping differences preserve every packed Metal byte.
  // A pose is relative to the same key at every phase, including after
  // reversing direction or jumping the clock.
  async function pack(id){
    const {size,stride,anchor}=blocks[id]
    const bytes=words=>new Uint8Array(words.buffer,words.byteOffset,words.byteLength)
    const source=bytes(samples[id]),base=anchor===undefined?null:bytes(samples[anchor])
    const lanes=new Uint8Array(size)
    let out=0
    for(let lane=0;lane<stride;lane++){
      let previous=0
      for(let i=lane;i<size;i+=stride){
        const v=base?source[i]-base[i]:source[i]
        lanes[out++]=v-previous
        previous=v
      }
    }
    const stream=new Blob([lanes]).stream().pipeThrough(new CompressionStream('deflate-raw'))
    return new Response(stream).blob()
  }
  async function finish(write){
    const chunks=[]
    let size=0
    function append(data){
      const start=size
      chunks.push(data)
      size+=data.size??data.byteLength
      return start
    }
    const anchors=new Set(blocks.map(block=>block.anchor))
    for(let i=0;i<blocks.length;i+=8){
      const pages=await Promise.all(blocks.slice(i,i+8).map((_,k)=>pack(i+k)))
      for(const [k,page] of pages.entries()){
        const id=i+k
        blocks[id].offset=append(page)
        blocks[id].length=page.size
        if(!anchors.has(id))samples[id]=null
      }
    }
    samples.length=0
    append(new Uint8Array((-size)&15))
    const fabrics=await cloth.finish(write,append)
    const lamps=append(new Float32Array(lights))
    await write('actors.bin',new Blob(chunks))
    await write('actors.json',JSON.stringify({clips:[...clips.values()],blocks,fabrics,lamps}))
    console.log(clips.size,'motion clips,',blocks.length,'unique buffers,',size,'bytes')
  }
  return {pose,cycle,finish,coach}
}
