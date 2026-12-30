// Transcode the viewer's decoded meshes into directly addressable Metal
// buffers. One street can retire without taking its shared window shapes away.
import * as T from 'three'
import {heightAt} from '../../src/landscape/terrain.js'
import {windowShape} from '../../src/core/windowShapes.js'
import {foliage} from './foliage.js'
import {specimens} from './specimens.js'
import {deckMetal,setts} from '../../src/landscape/sett.js'

const byte = n => Math.round(Math.max(0, Math.min(1, n)) * 255)
function pigment(bytes, k, r, g, b) {
  bytes[k] = byte(Math.sqrt(r))
  bytes[k+1] = byte(Math.sqrt(g))
  bytes[k+2] = byte(Math.sqrt(b))
}

class Page {
  constructor(id) {
    this.id = id
    this.runs = []
    this.buffer = new ArrayBuffer(256 * 1024)
    this.used = 0
  }
  reserve(n, width) {
    const offset = this.used
    // Keep starts only. Welding can shorten a vertex array before the
    // following index array is reserved.
    if (this.id !== undefined && n && this.runs.at(-1)?.width !== width)
      this.runs.push({start:offset,width})
    this.used += n
    if (this.used > this.buffer.byteLength) {
      const copy = new ArrayBuffer(Math.max(this.used, this.buffer.byteLength*2))
      new Uint8Array(copy).set(new Uint8Array(this.buffer))
      this.buffer = copy
    }
    return offset
  }
  bytes() { return new Uint8Array(this.buffer, 0, this.used) }
}

// Welding is local to one packed shape. Compare all six words, including
// the shoot flag, door hardware, and both half-precision section offsets.
// Reuse the table across streets without retaining any geometry.
function vertexIndex() {
  let slots = new Uint32Array(0), remap = new Uint32Array(0)
  return function index(page, vertices, count, length, source) {
    const capacity = 2 ** Math.ceil(Math.log2(count * 2))
    if (slots.length < capacity) {
      slots = new Uint32Array(capacity)
      remap = new Uint32Array(capacity/2)
    } else slots.fill(0, 0, capacity)
    const mask = capacity-1
    const words = new Uint32Array(page.buffer, vertices, count*6)
    // City recognises complete unit boxes and jointed roof profiles by
    // the offset of the first index. Reuse their corners in the draw
    // while retaining those vertex slots for the profile construction.
    const fixed = length===36 || length===840 || length===1284 || length===1680 || length===1968
    let used = 0
    for (let i=0; i<count; i++) {
      const p = i*6
      let hash = 0
      for (let k=0; k<6; k++) hash = Math.imul(hash^words[p+k], 0x9e3779b1)
      let slot = (hash^(hash>>>16)) & mask
      while (slots[slot]) {
        const q = 6*(slots[slot]-1)
        let k = 0
        while (k<6 && words[p+k]===words[q+k]) k++
        if (k===6) break
        slot = (slot+1)&mask
      }
      if (!slots[slot]) {
        const dest = fixed ? i : used++
        if (dest!==i) words.copyWithin(dest*6,p,p+6)
        slots[slot] = dest+1
      }
      remap[i] = slots[slot]-1
    }
    if (fixed) used = count
    if (used<count) {
      // Later meshes rely on zero-filled optional colour and UV words.
      words.fill(0, used*6)
      page.used -= (count-used)*24
    }
    const indices = page.reserve(length*4,4)
    const out = new Uint32Array(page.buffer, indices, length)
    for (let i=0; i<length; i++) out[i] = remap[source ? source[i] : i]
    return {id:page.id,vertices,indices,length,count:used}
  }
}

// Reuse the sign painter, including local type, borders and house numbers.
function lettering() {
  const labels = new Map(), sheets = [], artwork = new Map(), panels = []
  const width = 1024, cell = 256, height = 64, columns = width/cell
  const canvas = document.createElement('canvas')
  const source = document.createElement('canvas')
  canvas.width = width
  canvas.height = height*16
  const ink = canvas.getContext('2d', {willReadFrequently:true})
  const srgb = Uint8ClampedArray.from({length:256}, (_,i) =>
    255*new T.Color(i/255,0,0).convertLinearToSRGB().r)
  function flush() {
    sheets.push(ink.getImageData(0,0,width,canvas.height).data)
    ink.clearRect(0,0,width,canvas.height)
  }
  function pixels(image,linear=false) {
    if (!image.data) return image
    const {data,width,height}=image
    source.width=width
    source.height=height
    const rgba=new Uint8ClampedArray(data.buffer,data.byteOffset,data.byteLength)
    const bytes=linear ? rgba.map((b,i)=>i%4===3 ? b : srgb[b]) : rgba
    source.getContext('2d').putImageData(new ImageData(bytes,width,height),0,0)
    return source
  }
  // The library presses, portraits and individual painted lights need
  // square pages. Keep their addresses independent of the number of fascias
  // by counting back from the last layer. Small patterns share a panel.
  let patterns
  function picture(mesh,recipe,map) {
    const key=recipe ? JSON.stringify(recipe) : map.id
    if (artwork.has(key)) return artwork.get(key)
    if (recipe?.[0]==='painting') {
      const url=new URL(recipe[1],document.baseURI)
      if (url.origin!==location.origin || !url.pathname.startsWith('/assets/sheldonian/'))
        throw Error('Unexpected painting '+url)
      const image=new Image()
      image.src=url.href
      map.image=image
      map.ready=image.decode()
    } else if (recipe && recipe[0]!=='trade-print') mesh.onBeforeRender()
    const image=map.image
    if (!map.ready && !(image?.getContext || image?.naturalWidth ||
      image?.data?.length===4*image?.width*image?.height)) return 0
    const small=!map.ready && image.width<=256 && image.height<=256
    if (small && (!patterns || patterns.length===16)) panels.push(patterns=[])
    const i=small ? panels.indexOf(patterns)*16+patterns.push(map)-1 : panels.push([map])-1
    if (i>4095) throw Error('Illustration atlas full')
    const label=0x8000 | (map.wrapS===T.RepeatWrapping ? 0x4000 : 0) |
      (map.wrapT===T.RepeatWrapping ? 0x2000 : 0) | (small ? 0x1000 : 0) | i
    artwork.set(key,label)
    return label
  }
  function label(mesh) {
    const recipe=mesh.userData.lazyTexture, map=mesh.material.map
    if (!map || !mesh.geometry.attributes.uv) return 0
    if (recipe?.[0]!=='sign') return picture(mesh,recipe,map)
    const key=JSON.stringify(recipe)
    if (labels.has(key)) return labels.get(key)
    mesh.onBeforeRender()
    const slot=labels.size
    if (slot && slot%(columns*16)===0) flush()
    ink.drawImage(pixels(map.image),slot%columns*cell,Math.floor(slot/columns)%16*height,cell,height)
    map.image=null
    labels.set(key,slot+1)
    return slot+1
  }
  async function finish(write) {
    flush()
    // One panel per upload. A portrait should not keep three unrelated
    // interiors resident or share their colours in the smallest mipmaps.
    for (let i=panels.length-1;i>=0;i--) {
      for (const [k,map] of panels[i].entries()) {
        await map.ready
        const image=map.image
        const size=!map.ready && image.width<=256 && image.height<=256 ? 256 : 1024
        ink.save()
        ink.translate(k%4*size,Math.floor(k/4)*size)
        if (map.flipY) { ink.translate(0,size);ink.scale(1,-1) }
        ink.drawImage(pixels(image,map.colorSpace!==T.SRGBColorSpace),0,0,size,size)
        ink.restore()
      }
      flush()
    }
    for (const sheet of sheets) {
      const compressed = new Blob([sheet]).stream().pipeThrough(new CompressionStream('deflate-raw'))
      const bytes = await new Response(compressed).arrayBuffer()
      await write('signs.bin', new Uint32Array([bytes.byteLength]))
      await write('signs.bin', new Uint8Array(bytes))
    }
    return {labels:labels.size,width,height:canvas.height,cell,rows:16,layers:sheets.length}
  }
  return {label,finish}
}

export async function packer(write) {
  const leaves = foliage()
  const indexShape = vertexIndex()
  const shared = new WeakSet(), shapes = new WeakMap()
  const signs = lettering(), pages = [], streets = [], roads = [], draws = new Page()
  const bands = [], profiles = new WeakMap(), sill = new T.BoxGeometry()
  const crowns = new Page(), tiers = [], alternatives = new WeakMap(), registered = new WeakSet()
  shared.add(sill)
  const matrix = new T.Matrix4(), sphere = new T.Sphere(), tint = new T.Color()
  let bytes = 0, triangles = 0, instances = 0
  function newPage() {
    const page = new Page(pages.length)
    pages.push(null)
    return page
  }
  // Group every vertex in the page by byte lane, then every index,
  // placement and shoot. The draw directory keeps its Metal offsets.
  function transpose(source,lanes,out,width,runs) {
    for(let lane=0;lane<width;lane++){
      let last=0
      for(const {start,end} of runs){
        for(let i=start+lane;i<end;i+=width){
          lanes[out++]=source[i]-last
          last=source[i]
        }
      }
    }
    return out
  }
  function streetLanes(page) {
    const source=page.bytes(),runs=page.runs
    if(source.length<512)return source
    // One word per contiguous run, in original order. Store row count
    // above the six-bit stride so the decoder can scatter directly.
    const lanes=new Uint8Array(source.length+runs.length*4)
    const header=new Uint32Array(lanes.buffer,0,runs.length)
    for(let i=0;i<runs.length;i++){
      const run=runs[i]
      run.end=runs[i+1]?.start??source.length
      const count=(run.end-run.start)/run.width
      if(!Number.isInteger(count)||count>=2**26)throw Error('Invalid street run')
      header[i]=count*64+run.width
    }
    let out=header.byteLength
    for(const width of [24,4,56,52]){
      const group=runs.filter(run=>run.width===width)
      if(group.length)out=transpose(source,lanes,out,width,group)
    }
    if(out!==lanes.length)throw Error('Incomplete street page')
    return lanes
  }
  // Each road is a single indexed mesh. Store neighbouring bytes
  // as differences within each vertex lane, then within each index lane.
  function roadLanes(source,vertices) {
    const lanes=new Uint8Array(source.length)
    transpose(source,lanes,0,24,[{start:0,end:vertices*24}])
    transpose(source,lanes,vertices*24,4,[{start:vertices*24,end:source.length}])
    return lanes
  }
  async function store(id,source,size,layout) {
    const compressed = new Blob([source]).stream().pipeThrough(new CompressionStream('deflate-raw'))
    const data = new Uint8Array(await new Response(compressed).arrayBuffer())
    pages[id]=[0,data.length,size,...layout]
    // The projector can keep the original address of any matching page.
    await write('streets.bin',new Blob([new Uint32Array([id,data.length,size]),data]))
    bytes += data.length
  }
  async function save(page,vertices=0) {
    if (!page.used) return
    const source=vertices ? roadLanes(page.bytes(),vertices) : streetLanes(page)
    await store(page.id,source,page.used,vertices||source.length!==page.used ? [vertices,source.length] : [])
    page.used = 0
  }
  // Store the unmeshed section once. Draw counts refer to the mesh that
  // the shared landscape engine builds directly into a resident page.
  async function bank({bounds,vertices,indices,recipe}){
    const id=pages.length,at=draws.reserve(48)
    const [left,low,top,right,high,bottom]=bounds
    const radius=Math.hypot(right-left,high-low,bottom-top)*.5
    if(!Number.isFinite(radius)||vertices<=0||indices<=0||indices%3)throw Error('Invalid bank section')
    const first=24*vertices+4*indices
    new Float32Array(draws.buffer,at,6).set([(left+right)/2,(low+high)/2,(top+bottom)/2,radius,0,Infinity])
    new Uint32Array(draws.buffer,at+24,6).set([id,0,24*vertices,indices,first,1])
    streets.push([left,top,right,bottom,at/48,1,id,'bank'])
    triangles+=indices/3
    instances++
    const width=new DataView(recipe.buffer,recipe.byteOffset,recipe.byteLength).getUint32(0,true)===1 ? 20 : 0
    const source=width ? recipe.slice() : recipe
    if(width){
      if((recipe.length-24)%width)throw Error('Incomplete bank samples')
      transpose(recipe,source,24,width,[{start:24,end:recipe.length}])
    }
    await store(id,source,first+56,[vertices,recipe.length,width])
  }
  let library, local
  const fullLibraries=[]
  function libraryPage() {
    // A single district can introduce many large trees. Roll the page
    // between shapes so one request needs at most one oversized mesh.
    if(library?.used>=512*1024){
      fullLibraries.push(library)
      library=null
    }
    return library??=newPage()
  }
  function geometry(g, shoots, field=false) {
    const cache=field ? alternatives : shapes
    let entry = cache.get(g)
    if (entry) return entry
    const {position:p, color, uv, sectionOffset} = g.attributes
    if (!g.attributes.normal) g.computeVertexNormals()
    const n = g.attributes.normal, coords = sectionOffset ?? uv
    const page = field ? crowns : shared.has(g) ? libraryPage() : (local ??= newPage())
    const length = (g.index ?? p).count
    // Each species and seed shares the same shoot transforms. Put
    // the table next to its blade shape, never once per planted tree.
    if(shoots){
      const where=page.reserve(shoots.count*52,52)
      const f=new Float32Array(page.buffer,where,shoots.count*13)
      const dye=new Uint8Array(page.buffer,where,shoots.count*52)
      for(let j=0;j<shoots.count;j++){
        shoots.getMatrixAt(j,matrix)
        const e=matrix.elements
        for(let k=0;k<12;k++)f[j*13+k]=e[k+Math.floor(k/3)]
        if(shoots.instanceColor)tint.fromBufferAttribute(shoots.instanceColor,j)
        else tint.setRGB(1,1,1)
        pigment(dye,j*52+48,tint.r,tint.g,tint.b)
      }
    }
    // Vertex is 24 bytes. Positions stay in the original survey precision.
    const vertices = page.reserve(p.count*24,24)
    const floats = new Float32Array(page.buffer, vertices, p.count*6)
    const bytes = new Uint8Array(page.buffer, vertices, p.count*24)
    const halves = new Uint16Array(page.buffer, vertices, p.count*12)
    for (let j=0; j<p.count; j++) {
      const f = j*6, b = j*24
      floats[f] = p.getX(j)
      floats[f+1] = p.getY(j)
      floats[f+2] = p.getZ(j)
      bytes[b+12] = Math.round(n.getX(j)*127)
      bytes[b+13] = Math.round(n.getY(j)*127)
      bytes[b+14] = Math.round(n.getZ(j)*127)
      bytes[b+15] = shoots ? 1 : 0
      if (color) {
        const r=color.getX(j), green=color.getY(j)
        // Door furniture retains its metal tint. The green sign marks
        // glazed lights within an otherwise opaque leaf.
        bytes[b+19]=green<0 ? 2 : r<0 ? 1 : 0
        pigment(bytes,b+16,Math.abs(r),Math.abs(green),color.getZ(j))
      }
      else bytes.fill(255,b+16,b+19)
      if (coords) {
        halves[12*j+10] = T.DataUtils.toHalfFloat(coords.getX(j))
        halves[12*j+11] = T.DataUtils.toHalfFloat(coords.getY(j))
      }
    }
    entry=indexShape(page,vertices,p.count,length,g.index?.array)
    cache.set(g,entry)
    return entry
  }
  // A field tree shares its planting, bark and leaf atlas across all
  // three forms. Keep each alternate mesh once. The middle mesh's
  // existing page and byte offset identify the form across districts.
  function registerTree(shape,middle,{nearShape,horizonShape}) {
    if(registered.has(shape))return
    registered.add(shape)
    const row=[shape.id,shape.vertices]
    for(const g of [nearShape,horizonShape]){
      const {vertices,indices,length}=geometry(g,null,true)
      row.push(vertices,indices,length)
    }
    const bounds=new T.Box3()
    for(const g of [middle,nearShape,horizonShape]){
      if(!g.boundingBox)g.computeBoundingBox()
      bounds.union(g.boundingBox)
    }
    row.push(...bounds.min.toArray(),...bounds.max.toArray())
    tiers.push(row)
  }
  // Reuse the web's distant joinery. Every aperture keeps its own measured
  // bars, lights and arch. Only the sub-pixel bevels and putty are omitted.
  function distantProfile(g) {
    if (g.type==='WindowSill') return geometry(sill)
    if (g.type!=='WindowFrame') return
    if (!profiles.has(g)) {
      const frame=windowShape(g.userData.joinery,'frame',true)
      shared.add(frame)
      profiles.set(g,geometry(frame))
    }
    return profiles.get(g)
  }
  function emit(mesh, kind, near, far, specimenBounds) {
    const {geometry:g, material:m, userData:d} = mesh
    const shoots = near===-3
    const count = !shoots && mesh.isInstancedMesh ? mesh.count : 1
    if (!g.attributes.position?.count || !count || !m.visible || !m.colorWrite || m.opacity === 0 || d.proxy) return
    const start = g.drawRange.start
    const length = Math.min(g.drawRange.count,(g.index ?? g.attributes.position).count-start)
    if (length<3) return
    const shape = geometry(g,shoots && mesh)
    if(d.field && d.nearShape && d.horizonShape && d.nearRange===undefined) registerTree(shape,g,d)
    const distant = !start && length===shape.length && distantProfile(g)
    const switchAt = g.type==='WindowSill' ? 36 : 52
    const defs = m.defines ?? {}
    const level = !!(d.level || defs.LEVEL)
    const section = !!g.attributes.sectionOffset
    const glass = defs.PANE || defs.BOND === -.25
    const sheet = m.transparent && !m.depthWrite && !m.map && (m.userData.transmit || m.opacity<1)
    const surface = kind === 'road' ? 8 : kind === 'water' ? 9 : defs.RIPARIAN ? 17 :
      m.map && m.map===setts() ? 18 : m.map && m.map===deckMetal() ? 19 : defs.QUARRY_FLOOR ? 20 : defs.SHOP_PLATE ? 15 :
      defs.EARTH_BANK ? 21 : defs.STOCK_YARD ? 22 :
      defs.LEADED_GLASS ? (defs.GRISAILLE ? 26 : 25) : sheet ? 24 : glass ? 6 :
      defs.TREE || defs.GROWTH || defs.CANOPY || (m.alphaTest>0 && m.map?.image) ? 7 :
      m.transparent && !m.depthWrite && m.map?.image && !d.lazyTexture ? 16 : defs.PAVING ? 5 : defs.FINISH ? 32+defs.FINISH :
      defs.BOND === 5 ? 13 : defs.BOND === 1.25 ? 14 : (defs.BOND ?? 0)
    const leaf = surface===7 || surface===16
    const label = leaf ? leaves.label(m) : surface===8 || surface===9 || (surface>=17 && surface<=20) ? 0 : signs.label(mesh)
    const mapped = !leaf && (label&0x8000)
    const repeat = mapped ? (T.MathUtils.clamp(Math.round(m.map.repeat.x),1,16)-1) |
      ((T.MathUtils.clamp(Math.round(m.map.repeat.y),1,16)-1)<<4) : 0
    const box = (g.type==='BoxGeometry' || d.rigidBox) && !section && !label && (surface===0 || surface>=32)
    const fixtures = g.attributes.fixture?.array
    const alpha = surface===7 && label ? byte(m.alphaTest) : 0
    const page = local ??= newPage()
    const first = page.reserve(count*56,56)
    const f = new Float32Array(page.buffer,first,count*14)
    const b = new Uint8Array(page.buffer,first,count*56)
    const h = new Uint16Array(page.buffer,first,count*28)
    if (!g.boundingSphere) g.computeBoundingSphere()
    const ball = mesh.boundingSphere ?? g.boundingSphere
    sphere.copy(ball).applyMatrix4(mesh.matrixWorld)
    if (specimenBounds) sphere.copy(specimenBounds)
    else if (!level) sphere.center.y += heightAt(sphere.center.x,sphere.center.z)
    const {x,y,z} = sphere.center
    const radius = sphere.radius + (level ? 0 : 2)
    if (!Number.isFinite(x+y+z+radius)) throw Error('Invalid bounds on '+mesh.name)
    // The web can put a tower's pinnacles in the same street packet as
    // ground-floor fittings. Retain their authored range independently.
    // Use the highest placement in each band since the same box shape
    // can serve the sill and the crenellations on Merton Chapel.
    const trim = kind==='near' || kind==='ornament'
    const street = trim || !kind || kind==='street'
    const opening = distant || g.type==='Spandrel' || glass || g.type==='WindowGlass'
    const datum = street && level ? heightAt(x,z) : 0
    const centre = street && !mesh.isInstancedMesh ? y-heightAt(x,z) : 0
    let band = 0, begin = 0, high = centre
    function record(end, from, to, part, size, tag) {
      const at = draws.reserve(48)
      if (tag) {
        const last = bands.at(-1)
        if (last && last[1]===at/48 && last[2]===tag) last[1]++
        else bands.push([at/48,at/48+1,tag])
      }
      const bounds = new Float32Array(draws.buffer,at,6)
      bounds.set([x,y,z,radius,from,to])
      const draw = new Uint32Array(draws.buffer,at+24,6)
      // The transparent plate is drawn once the display behind it is lit.
      draw.set([part.id | (surface===15 || surface===16 || surface===24 ? 0x80000000 : 0) | (alpha ? 0x40000000 : 0) | (specimenBounds ? 0x20000000 : 0),part.vertices,part.indices+start*4,size,first+begin*56,shoots?mesh.count:end-begin])
    }
    function run(end, reach) {
      const range = Math.min(far, d.maxRange || Infinity, reach)
      if (range <= near || end === begin) return
      const crown = street && high>21 && range>(trim ? 145 : 340) && Number.isFinite(range)
      // A small pane may live in a short-range fittings page even when
      // the frame that holds it is part of the main street.
      const tag = crown ? 'skyline' : trim && opening && range>145 ? 'street' : null
      if (distant && range>switchAt) {
        if (near<switchAt) record(end,near,switchAt,shape,length,tag)
        record(end,Math.max(near,switchAt),range,distant,distant.length,tag)
      } else record(end,near,range,shape,length,tag)
      triangles += length*(shoots?mesh.count:end-begin)/3
      instances += end-begin
    }
    for (let i=0; i<count; i++) {
      const k = i*14
      if (!shoots && mesh.isInstancedMesh) {
        mesh.getMatrixAt(i,matrix)
        matrix.premultiply(mesh.matrixWorld)
      } else matrix.copy(mesh.matrixWorld)
      const e = matrix.elements
      if (street && mesh.isInstancedMesh) high = Math.max(high,e[13]-datum)
      for (let j=0; j<4; j++) {
        f[k+j*3] = e[j*4]
        f[k+j*3+1] = e[j*4+1]
        f[k+j*3+2] = e[j*4+2]
      }
      // getColorAt reads the raw array. Touch packets use normalised RGB8.
      if (!shoots && mesh.instanceColor) tint.fromBufferAttribute(mesh.instanceColor,i)
      else if (m.color) tint.copy(m.color)
      else tint.setRGB(1,1,1)
      pigment(b,i*56+48,tint.r,tint.g,tint.b)
      // As in core/staticInstances, 111xxx is a single authored finish.
      // The other six-bit values hold two independent wall face codes.
      const pair = (mesh.finishes?.[i] ?? 0) & 63
      b[i*56+51] = surface || (pair>=56 ? 32+(pair&7) : pair ? 64+pair : 0)
      let flags = +level | (section ? 2 : 0) | (mesh.castShadow ? 4 : 0)
      let detail = label
      // A pane has no printed sign. Share its label word and the spare
      // flag bits between the 13-bit room key and sqrt(luminance). Keep
      // the gas/pendant fixture codes distinct from every printed label.
      const fixture = fixtures?.[i] ?? 0
      let bake=mesh.surfaceBake?.[i] ?? 0
      if (!label && surface !== 7 && surface !== 16 && fixture !== 0) {
        if (fixture < 0) {
          flags |= 16
          detail = Math.round(-fixture*8)
        } else {
          const chamber = Math.floor(fixture*.5)
          // Each step also selects the occupant's closing time. Keep
          // all 1025 levels and the low three bits of local shelter.
          const power = Math.round((fixture-2*chamber)*1024)
          flags |= 8 | ((power&7)<<5)
          detail = (chamber<<3) | ((power>>3)&7)
          bake = (bake&7) | ((power>>6)<<3)
        }
      } else if (box) {
        // Physical box faces carry the joiner's local grain and edge.
        // Distinguish unclassified batches from an authored empty finish.
        flags |= 32
        if (!mesh.finishes && defs.BOX && defs.BOND===undefined) flags |= 64
      }
      if(surface===7){
        if(defs.GROWTH || defs.HERB)flags|=16
        else if(defs.CANOPY)flags|=8
        if(m.map?.userData.triplanar){
          b[i*56+53]=byte(m.map.repeat.x/3)
          flags|=Math.min(7,Math.round(3*Math.abs(m.map.repeat.y)))<<5
        }
      }
      b[i*56+52] = flags
      b[i*56+53] = surface===7 ? (m.map?.userData.triplanar ? b[i*56+53] : alpha) :
        surface===24 ? byte(m.opacity) : mapped ? repeat : bake
      h[i*28+27] = detail
      const step = d.levels?.[band]
      if (step && step.count === i+1) {
        run(i+1,step.range)
        begin = i+1
        high = centre
        band++
      }
    }
    run(count,Infinity)
  }
  const tree = await specimens(shared,emit)
  function visit(node, kind, near=0, far=Infinity) {
    if (node.userData.specimen) return tree(node,kind)
    if (node.isLOD) {
      const levels = node.levels
      for (let i=0; i<levels.length; i++) {
        visit(levels[i].object,kind,levels[i].distance,levels[i+1]?.distance ?? Infinity)
      }
      return
    }
    if (!node.visible && !node.parent?.isLOD) return
    if (node.isMesh) emit(node,kind,near,far)
    for (const child of node.children) visit(child,kind,near,far)
  }
  async function tile(group,{kind,bounds,key,offsets}) {
    let start = draws.used/48
    visit(group,kind)
    if (local) {
      // Split only the draw directory. Both ranges retain the same
      // compressed page, poses and indices, with no runtime scan.
      function packet(end, tag=kind ?? 'street') {
        if (end>start) streets.push([...bounds,start,end-start,local.id,tag])
        start=end
      }
      for (const [first,end,tag] of bands) {
        packet(first)
        packet(end,tag)
      }
      bands.length=0
      packet(draws.used/48)
      if(kind==='road'){
        const at=local.reserve(offsets.byteLength,4)
        new Uint32Array(local.buffer,at,offsets.length).set(offsets)
        const shape=shapes.get(group.geometry)
        if(shape.vertices!==0||shape.id!==local.id)throw Error('Expected a single road mesh')
        await save(local,shape.count)
        roads.push([key,shape.id])
      }else await save(local)
      local = null
    }
    for(const page of fullLibraries)await save(page)
    fullLibraries.length=0
  }
  async function finish(addresses) {
    if (library) await save(library)
    const offsets=await addresses()
    if(offsets.length!==pages.length||!offsets.every(Number.isSafeInteger))throw Error('Missing street page address')
    for(let i=0;i<pages.length;i++)pages[i][0]=offsets[i]
    await write('roads.json',JSON.stringify(roads.map(([key,id])=>[key,...pages[id]])))
    await write('draws.bin',draws.bytes())
    await write('crowns.bin',crowns.bytes())
    await write('crowns.json',JSON.stringify(tiers))
    await leaves.finish(write)
    const atlas = await signs.finish(write)
    await write('city.json',JSON.stringify({pages,streets,atlas}))
    console.log('Metal archive',JSON.stringify({pages:pages.length,streets:streets.length,bytes,draws:draws.used/48,instances,triangles,atlas}))
  }
  return {tile,bank,finish,library(list) { for (const shape of list) if (shape) shared.add(shape) }}
}
