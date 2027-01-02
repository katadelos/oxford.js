import {horizon} from '../src/data/heights.js'
import {post,store,emit,write,packets} from './city-packets.js'
import {surveyGrid,surveyRoadCuts} from '../src/landscape/terrain.js'
import {outlines,roadSurfaces} from '../src/survey/plan.js'
import {habitatPages} from './habitat-pages.js'
import {coverPages,atlasBatch} from './cover-pages.js'
import {boundsFor} from '../src/landscape/ground.js'
import {coverPlan,paintCover} from '../src/landscape/cover.js'
import {columns as coverColumns,directoryRows,offsetX,offsetZ} from '../src/landscape/coverGrid.js'
import {compileRoadPlan,junctions,roadRegion,roadTiles} from '../src/landscape/roadPlan.js'
import {groundFinishes} from './ground-finishes.js'
import {roadSheet} from '../src/landscape/roads.js'
import {grounds} from '../src/landscape/pitches.js'
import {workedParcels} from '../src/landscape/v2/husbandry.js'
import {captureHabitat} from '../src/landscape/v2/groundRegion.js'
import {captureEnclosures} from '../src/landscape/v2/fieldMap.js'

function complete(steps){
  let result
  do result=steps.next()
  while(!result.done)
  return result.value
}

// Cut after drainage and wall shading so each side of a page boundary
// has exactly the pixels of the continuous survey. A bare verge is black
// with the neutral water level in alpha. Omit it from the directory.
async function captureRoads(){
  const batch=atlasBatch(),side=256,directory=[]
  const {data,width,height,mask}=complete(roadSheet(boundsFor()))
  const pixels=new Uint32Array(data.buffer)
  for(let y=0;y<height;y+=side)for(let x=0;x<width;x+=side){
    const right=Math.min(x+side,width),bottom=Math.min(y+side,height)
    let l=right,t=bottom,r=x,b=y
    for(let j=y;j<bottom;j++){
      const start=j*width
      let i=x
      while(i<right&&pixels[start+i]===0xbf000000)i++
      if(i===right)continue
      l=Math.min(l,i)
      t=Math.min(t,j)
      i=right
      while(pixels[start+i-1]===0xbf000000)i--
      r=Math.max(r,i)
      b=j+1
    }
    if(l===right)continue
    const page=new Uint32Array((r-l)*(b-t))
    for(let j=t;j<b;j++)page.set(pixels.subarray(j*width+l,j*width+r),(j-t)*(r-l))
    const key=y/side*Math.ceil(width/side)+x/side
    directory.push([key,l,t,r,b])
    batch.add(page)
  }
  batch.add(mask)
  const packed=await batch.pack()
  for(const [key] of directory){
    emit({road:packed.page()})
    await write('road-'+key)
  }
  const occupancy=packed.page(store,false,true)
  packed.finish()
  return {width,height,side,directory,mask:occupancy}
}

// Capture the actual coordinates, transforms and stroke settings produced
// by a custom painter. The callback can depend on a live frame, the crop
// date or a graded level. A function name or source string omits all three.
// Re-evaluate in page and pass order, sharing only identical command lists.
function customPaint(){
  const last=new Map(),commands=[],pen={}
  for(const method of ['beginPath','closePath','moveTo','lineTo','quadraticCurveTo','bezierCurveTo',
    'ellipse','fillRect','translate','rotate','transform','clip','fill','stroke']){
    pen[method]=(...args)=>{
      for(const arg of args)if(typeof arg!=='string'&&!Number.isFinite(arg)&&typeof arg!=='boolean')
        throw Error('Cover '+method+' requires scalar arguments or an explicit recipe')
      commands.push(method,args.length,...args)
    }
  }
  for(const name of ['lineWidth','lineCap']){
    Object.defineProperty(pen,name,{set(value){commands.push(name,-1,value)}})
  }
  Object.freeze(pen)
  return layer=>{
    if(layer.recipe)return layer
    const {colour,height,worked,wash}=layer.material
    commands.length=0
    layer.draw(pen)
    const prior=last.get(layer)
    if(prior){
      const {material,recipe:[,steps]}=prior
      if(material.colour===colour&&material.height===height&&material.worked===worked&&material.wash===wash&&
        commands.length===steps.length&&commands.every((value,i)=>value===steps[i]))return prior
    }
    const steps=commands.slice()
    const recorded={material:{colour,height,worked,wash},recipe:['paint',steps],draw(g){
      for(let i=0;i<steps.length;){
        const name=steps[i++],n=steps[i++]
        if(n<0)g[name]=steps[i++]
        else{
          g[name](...steps.slice(i,i+n))
          i+=n
        }
      }
    }}
    last.set(layer,recorded)
    return recorded
  }
}

// Page order assigns the layer numbers used by the directory and its
// overview. A stroke across several pages needs only one description.
function coverInputs(plan,habitat,drawings){
  const {pages,side,stack,depth,blades}=plan
  const ids=new Map(),layers=[],order=[],record=customPaint()
  function reference(layer){
    if(!ids.has(layer)){
      const {colour,height,worked,wash}=layer.material
      ids.set(layer,layers.length)
      layers.push([layer.recipe,colour,height,worked,wash])
    }
    return ids.get(layer)
  }
  for(const [id,page] of pages){
    if(page.layers.every(layer=>layer.recipe)){
      order.push([id,page.layers.map(reference)])
      continue
    }
    const layers=page.layers.map(record),maskLayers=[]
    for(const layer of page.layers)if(!layer.material.wash)maskLayers.push(record(layer))
    drawings.set(id,{i:page.i,j:page.j,layers,maskLayers})
    order.push([id,layers.map(reference),maskLayers.map(reference)])
  }
  // The stand packets contain the ordered memberships as well as every
  // recorded crown, specimen, path and hedge used to stain the soil.
  const header=JSON.stringify([side,stack,depth,order,layers,habitat.map(a=>a.byteLength)])
  return new Blob([header,blades,...habitat])
}

// The first record in the ground frame holds the header and layer
// directory. Retain the original column offsets, including writer padding.
// The habitat index, pitches and enclosures follow it and are always live.
function saveHeader(plants,columns){
  const json=JSON.stringify(plants)
  const [last,array]=columns.at(-1)
  const bytes=new Uint8Array(last+array.byteLength)
  for(const [offset,values] of columns)
    bytes.set(new Uint8Array(values.buffer,values.byteOffset,values.byteLength),offset)
  return new Blob([new Uint32Array([bytes.length]),bytes,json])
}
function readHeader(buffer){
  const size=new Uint32Array(buffer,0,1)[0]
  const [,offset]=store(new Uint8Array(buffer,4,size))
  if(offset)throw Error('Expected a fresh ground frame')
  return JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4+size)))
}

// Gravel paths use the land-cover atlas rather than the road texture.
// Follow the source strokes across page boundaries after compositing.
// Other layers may own the colour at a crossing, but a point inside
// the path must have paint. Never sample a gutter or an adjacent page.
function checkPaths({pages,resolution},{side,data}){
  const seen=new Set(),span=128,border=(side-span*resolution)/2
  const directory=new Uint16Array(data.buffer)
  for(const {layers} of pages.values())for(const layer of layers){
    if(layer.recipe?.[0]!=='path'||layer.material.height||layer.material.wash||seen.has(layer))continue
    seen.add(layer)
    const [,points,width]=layer.recipe
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z
      const steps=Math.ceil(Math.hypot(dx,dz)*resolution)
      for(let j=0;j<steps;j++){
        const a=x+dx*(j+.5)/steps,b=z+dz*(j+.5)/steps
        const u=Math.floor(a/span),v=Math.floor(b/span)
        if(u+offsetX<0||u+offsetX>=coverColumns||v+offsetZ<0||v+offsetZ>=directoryRows)continue
        const id=u+offsetX+(v+offsetZ)*coverColumns
        const col=Math.floor((a-u*span)*resolution+border),row=Math.floor((b-v*span)*resolution+border)
        const index=(directory[id]*side+row)*side+col
        if(directory[id]&&data[4*index+3])continue
        // A narrow stroke can pass through a pixel corner without
        // covering its centre. Test that centre against the round stroke.
        const px=u*span+(col-border+.5)/resolution,pz=v*span+(row-border+.5)/resolution
        const t=Math.min(1,Math.max(0,((px-x)*dx+(pz-z)*dz)/(dx*dx+dz*dz)))
        if(!directory[id]||Math.hypot(px-x-t*dx,pz-z-t*dz)<width/2)
          throw Error('Missing path paint '+JSON.stringify({at:[px,pz],width,colour:layer.material.colour}))
      }
    }
  }
}

async function* coverArchive(habitat){
  const path='/cover-match'
  const plan=coverPlan(),drawings=new Map()
  const saved=await post(path,coverInputs(plan,habitat,drawings))
  if(saved.status===200){
    plan.dispose()
    return readHeader(await saved.arrayBuffer())
  }
  const painted=complete(paintCover(true,plan,drawings))
  checkPaths(plan,painted)
  const columns=[]
  const header=array=>{
    const view=store(array)
    columns.push([view[1],array])
    return view
  }
  const plants=yield* coverPages(painted,header)
  await post(path+'/save',saveHeader(plants,columns))
  return plants
}

async function* captureGround(){
  // Finish all independent transfers before storing any directory
  // offsets. Each yield closes one packet and resets the writer.
  const rows=[]
  const groups=yield* captureHabitat(habitatPages,rows)
  const plants=yield* coverArchive(rows)
  const habitat=store(groups)
  return {pitches:grounds.slice(),plants,
    habitat,worked:workedParcels.slice(),enclosures:captureEnclosures(store)}
}

// Include the graded heights used by drainage, before any subsequent
// region edits the elevation array. Both stages share the final survey.
export async function gradeKey(){
  const {field,valley,town,columns,size}=surveyGrid()
  const sums=await Promise.all([field,valley,town].map(async data=>
    Array.from(new Uint32Array(await crypto.subtle.digest('SHA-256',data)))))
  return [columns,size,...sums]
}
async function roadCuts(){
  for(const {key,geometry} of surveyRoadCuts()){
    if(geometry){
      const {groundXZ,position,uv,normal}=geometry.attributes
      const indices=geometry.index.array,plan=groundXZ.array
      // The 4 m survey has 1/256 m elevations. Interpolating at quarter
      // metres gives a 1/4096 m lattice, or 1/32 in packed height units.
      // The wheel cut is already in uv.x. Save a sparse bit correction
      // where rounding the cut before addition would change the result.
      const heights=position.array,grades=new Int32Array(heights.buffer,heights.byteOffset,position.count)
      const corrections=[]
      let previous=0,last=0
      for(let i=0;i<grades.length;i++){
        const cut=128*uv.array[2*i],grade=Math.round((heights[i]-cut)*32)
        const word=grades[i]
        heights[i]=grade/32+cut
        if(word!==grades[i]){
          corrections.push(i-last,word-grades[i])
          last=i
        }
        grades[i]=grade-previous
        previous=grade
      }
      // The compiler owns these arrays until write takes its snapshot.
      for(let i=plan.length-1;i>=2;i--)plan[i]-=plan[i-2]
      for(let i=indices.length-1;i>0;i--)indices[i]-=indices[i-1]
      packets.push(new Uint32Array([position.count,...geometry.userData.roadLevel.rows]),
        plan,grades,uv.array,indices,normal.array,new Int32Array(corrections))
    }else packets.push(new Uint32Array(1))
    await write('road-cut-'+key)
  }
}
async function roadPlans(){
  const plan=compileRoadPlan()
  // The Metal exporter walks the entire full plan in survey order.
  if(!import.meta.surveyCompiler){
    packets.push(plan)
    await write('road-plan')
    return
  }
  // Split only between resolved tiles. Keep owner slots, edge coordinates
  // and tie order byte-for-byte identical to the continuous plan.
  const groups=new Map()
  for(const {x,z,offset,end} of roadTiles().values()){
    const key=roadRegion(x)+65536*roadRegion(z)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(plan.subarray(offset-1,end))
  }
  for(const [key,parts] of groups){
    packets.push(...parts)
    await write('road-plan-'+key)
  }
  return [...groups.keys()]
}
async function roads(grade){
  const path='/roads'
  // The painted mask reads every projected outline and the full kerb
  // profile. An upstairs window cannot change it, a moved wall can.
  // Survey and drawing use the same road plan. Check both lane scales
  // once, independently of each stage's land-cover atlas.
  if(import.meta.surveyCompiler){
    const {issues,gaps}=groundFinishes()
    if(issues.length)throw Error('Ground finish mismatch '+JSON.stringify(issues.slice(0,8)))
    if(gaps.length)console.warn('Check '+gaps.length+' ground setbacks at '+
      gaps.slice(0,8).map(({at,nearby})=>at.map(n=>n.toFixed(2)).join(' ')+' ('+nearby+')').join(', '))
  }
  const input=JSON.stringify([await grade,outlines,roadSurfaces,junctions])
  const saved=await post(path,input)
  if(saved.status===200){
    packets.push(new Uint8Array(await saved.arrayBuffer()))
    return
  }
  // The ground and road directories share the atlas with the lamps.
  // Keep them out of the independently compressed road pages.
  const header=packets.splice(0)
  const regions=await roadPlans()
  if(import.meta.surveyCompiler)await roadCuts()
  emit({roads:{...await captureRoads(),regions}})
  await post(path+'/save',new Blob(packets))
  packets.unshift(...header)
}

export async function writeGround(grade){
  const ground=captureGround()
  for(;;){
    const {value,done}=await ground.next()
    if(done){emit({ground:value});break}
    emit({cover:value.cover})
    await write(value.name)
  }
  await roads(grade)
}

// Both stages share the finished survey. Capture it after the railways,
// banks, streets and foundations have been graded. Limit each transfer to
// one row of tiles, including the final partial row.
export async function writeTerrain(grade){
  const {field,valley,town,columns,size}=surveyGrid()
  if((await post('/terrain-match',JSON.stringify(await grade))).status===200)return
  await Promise.all([post('/survey/horizon/'+horizon[3],valley),post('/survey/wallingford/'+Math.sqrt(town.length),town)])
  for(let j=0;j*columns<field.length;j+=size){
    const body=field.subarray(j*columns,(j+size)*columns)
    await post('/survey/'+j+'/'+columns+'/'+size,body)
  }
}
