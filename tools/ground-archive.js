import {horizon} from '../src/data/heights.js'
import {post,store,emit,write,packets} from './city-packets.js'
import {surveyGrid} from '../src/landscape/terrain.js'
import {outlines,roadSurfaces} from '../src/survey/plan.js'
import {habitatPages} from './habitat-pages.js'
import {coverPages} from './cover-pages.js'
import {bytePlanes} from '../src/landscape/pageColumns.js'
import {boundsFor} from '../src/landscape/ground.js'
import {coverPlan,paintCover} from '../src/landscape/cover.js'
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

// Neighbouring palette entries have almost identical colours. Difference
// each channel separately, so a carry in red cannot change green. The
// literal tail must stay in encounter order. Predict its premultiplied
// green from opacity, then red and blue from green. All residuals wrap.
function atlasColours(pixels){
  const n=pixels.length,planes=new Uint8Array(4*n)
  let r=0,g=0,b=0,a=0
  for(let i=0;i<n;i++){
    const value=pixels[i]
    const red=value&255,green=value>>>8&255,blue=value>>>16&255,alpha=value>>>24
    if(i<65535){
      planes[i]=red-r
      planes[n+i]=green-g
      planes[2*n+i]=blue-b
      planes[3*n+i]=alpha-a
      r=red;g=green;b=blue;a=alpha
    }else{
      planes[i]=red-green
      planes[n+i]=green-(alpha>>1)
      planes[2*n+i]=blue-(green>>1)
      planes[3*n+i]=alpha
    }
  }
  return planes
}

// The crop rule and paint change at the same edges. Store a run once
// for both sheets. The ninth growth bit distinguishes the seasonal
// field palette from unmodified thatch samples on the directory page.
function packer(store,detail=false){
  function pack(samples,growth,firstField=0){
    // Two linear passes avoid retaining a JS number and a length per
    // run while the entire colour sheet is still resident.
    function scan(visit){
      for(let i=0;i<samples.length;){
        const pixel=samples[i],height=growth?.[i],start=i++
        const end=Math.min(start<firstField?firstField:samples.length,start+255)
        while(i<end&&samples[i]===pixel&&(!growth||growth[i]===height))i++
        const tag=start>=firstField&&height>=192&&height<255?height+256:height
        visit(growth?pixel*512+tag:pixel,i-start)
      }
    }
    const frequency=new Map()
    let count=0
    scan(value=>{
      count++
      frequency.set(value,(frequency.get(value)??0)+1)
    })
    // Reserve the last index for literal values beyond the palette.
    const palette=[...frequency.keys()].sort((a,b)=>frequency.get(b)-frequency.get(a)).slice(0,65535)
    const planar=samples instanceof Uint32Array
    // Preserve frequency selection. Only change the order of the chosen
    // colours, keeping crop tags together at both resolutions.
    if(planar)palette.sort(growth?(a,b)=>(a&511)-(b&511)||a-b:(a,b)=>a-b)
    let size=palette.length+count
    for(const value of palette)size-=frequency.get(value)
    const runs=new Uint8Array(count),codes=samples instanceof Uint8Array?new Uint8Array(count):new Uint16Array(count)
    const pixels=new samples.constructor(size),tags=growth&&new Uint16Array(size)
    const lookup=new Map()
    let cursor=0,n=0
    function write(value){
      pixels[cursor]=growth?Math.floor(value/512):value
      if(tags)tags[cursor]=value&511
      return cursor++
    }
    for(const value of palette)lookup.set(value,write(value))
    scan((value,length)=>{
      const id=lookup.get(value)
      if(id===undefined)write(value)
      runs[n]=length
      codes[n++]=id??65535
    })
    // On the large, detailed pages the high byte changes much less
    // often than the low byte, especially across a single worked field.
    return {length:samples.length,runs:store(runs),
      [detail?'codePlanes':'codes']:store(detail?bytePlanes(codes,1):codes),
      pixels:store(planar?atlasColours(pixels):pixels),growth:tags&&store(tags)}
  }
  return pack
}

// Cut after drainage and wall shading so each side of a page boundary
// has exactly the pixels of the continuous survey. A bare verge is black
// with the neutral water level in alpha. Omit it from the directory.
async function captureRoads(regional){
  const pack=packer(store),side=256,directory=[]
  const {data,width,height,mask}=complete(roadSheet(boundsFor(regional),regional))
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
    emit({road:pack(page)})
    await write((regional?'west-road-':'road-')+key)
  }
  return {width,height,side,directory,mask:pack(mask)}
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

async function* coverArchive(regional,habitat){
  const path=regional?'/west-cover-match':'/cover-match'
  const plan=coverPlan(),drawings=new Map()
  const saved=await post(path,coverInputs(plan,habitat,drawings))
  if(saved.status===200){
    plan.dispose()
    return readHeader(await saved.arrayBuffer())
  }
  const painted=complete(paintCover(true,plan,drawings))
  const columns=[]
  const header=packer(array=>{
    const view=store(array)
    columns.push([view[1],array])
    return view
  })
  const plants=yield* coverPages(painted,packer(store,true),regional,header,packer(store))
  await post(path+'/save',saveHeader(plants,columns))
  return plants
}

async function* captureGround(regional){
  // Finish all independent transfers before storing any directory
  // offsets. Each yield closes one packet and resets the writer.
  const rows=[]
  const groups=yield* captureHabitat(habitatPages,array=>{
    rows.push(array)
    return store(array)
  },regional)
  const plants=yield* coverArchive(regional,rows)
  const habitat=store(groups)
  return {regional,pitches:grounds.slice(),plants,
    habitat,worked:workedParcels.slice(),enclosures:captureEnclosures(store)}
}

// Include the graded heights used by drainage, before any subsequent
// region edits the elevation array. Both layouts share the final survey.
export async function gradeKey(){
  const {field,valley,town,columns,size}=surveyGrid()
  const sums=await Promise.all([field,valley,town].map(async data=>
    Array.from(new Uint32Array(await crypto.subtle.digest('SHA-256',data)))))
  return [columns,size,...sums]
}
async function roads(regional,grade){
  const path=regional?'/west-roads':'/roads'
  // The painted mask reads every projected outline and the full kerb
  // profile. An upstairs window cannot change it, a moved wall can.
  const input=JSON.stringify([await grade,outlines,roadSurfaces])
  const saved=await post(path,input)
  if(saved.status===200){
    packets.push(new Uint8Array(await saved.arrayBuffer()))
    return
  }
  // The ground and road directories share the atlas with the lamps.
  // Keep them out of the independently compressed road pages.
  const header=packets.splice(0)
  emit({roads:await captureRoads(regional)})
  await post(path+'/save',new Blob(packets))
  packets.unshift(...header)
}

export async function writeGround(regional,grade){
  const ground=captureGround(regional)
  for(;;){
    const {value,done}=await ground.next()
    if(done){emit({ground:value});break}
    emit({cover:value.cover})
    await write(value.name)
  }
  await roads(regional,grade)
}

// Both layouts share the finished survey. Capture it after the railways,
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
