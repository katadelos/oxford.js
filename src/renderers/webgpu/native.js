import * as T from 'three'
import foliage from './foliage.wgsl'
import nativeSource from './native.wgsl'
import {paints} from '../../activity/people/rig.js'
import snow from './snow.wgsl'
import rain from './rain.wgsl'
import curtains from './aurora.wgsl'
import {aurora} from './aurora.js'
import water from './water.wgsl'
import {waterConstants} from '../../water/disturbances.js'
import masonry from './masonry.wgsl'
import {fabricConstants} from '../../lighting/fabric.js'
import finishes from './materials.wgsl'
import indirect from './transport.wgsl'
import {transport} from './transport.js'
import {rooms} from './rooms.js'
import {roomSchedule} from '../../lighting/roomPlans.js'
import atmosphere from './sky.wgsl'
import illumination from './lighting.wgsl'
import {lighting} from './lighting.js'
import {lampTable} from '../../lighting/photometry.js'
import {actorLight,actorMode} from '../../lighting/movingSun.js'
import {rainfall} from './rain.js'
import {snowfall} from './snow.js'
import film from './film.wgsl'
import temporal from './viewer.wgsl'
import motion from './motion.wgsl'
import {pixelOffsets} from '../sampling.js'
import attachments from './attachments.wgsl'
import {layout,groundLayout,positions,shadowLayout,packets} from './packets.js'
import {shadowFootprints} from './shadow.js'
import {texture,mipTexture,mineralTexture} from './texture.js'
import {setts,roadMaterials} from '../../landscape/sett.js'
import {survey} from './survey.js'
import {mapOverlay} from './map.js'
import {surfacePage,nearPlan} from '../../landscape/v2/landUse.js'
import {fieldBuffer,fieldShader} from '../../landscape/v2/fieldMap.js'
import {coverWindow} from '../../landscape/cover.js'
import {profile} from '../../engine/profile.js'
import {uploadPage} from '../../core/staticInstances.js'
import {grid,C,S} from '../../survey/southRoads.js'

const shader=`const dyesPerStyle=${paints.length}u; const faceShape=${paints.indexOf('features')}u;`+lampTable(true)+roomSchedule(true)+nativeSource
const reversed=new T.Matrix4().set(1,0,0,0,0,1,0,0,0,0,-.5,.5,0,0,0,1)
const depthRange=new T.Matrix4().set(1,0,0,0,0,1,0,0,0,0,.5,.5,0,0,0,1)
export async function nativeCity(canvas,device,context,format){
  const terrain=survey(device)
  // Store untonemapped scene colour. Only history also needs an AO channel.
  const hdr=device.features.has('rg11b10ufloat-renderable')?'rg11b10ufloat':'rgba16float'
  const source=terrain.constants+`const surveyRotation=mat2x2f(${C},-${S},${S},${C});`+shader+snow+rain+waterConstants(true)+water+fabricConstants(true)+masonry+illumination+atmosphere+curtains+foliage+finishes+indirect+fieldShader+motion
  const module=device.createShaderModule({code:source})
  const post=device.createShaderModule({code:temporal+attachments+film})
  for(const info of await Promise.all([module.getCompilationInfo(),post.getCompilationInfo()])){
    const errors=info.messages.filter(m=>m.type==='error')
    if(errors.length)throw Error(errors.map(m=>m.lineNum+' '+m.message).join('\n'))
  }
  const blend={color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}
  // On WebKit, reusing a module across vertex layouts recompiles its
  // fragment program. Finish the first translation before submitting
  // variants of that entry point. Independent passes compile in parallel.
  const webkit=navigator.vendor==='Apple Computer, Inc.'||CSS.supports('-webkit-touch-callout','none')
  const variants=new Map()
  function pipeline(vertex,fragment,cullMode='none',transparent=false,code=module,shared='auto',target=hdr){
    const full=vertex==='screen',caster=!fragment||fragment==='leafDepth',tracking=fragment==='velocity'
    const clear=vertex==='clearShadow'
    const buffers=clear?[]:vertex.startsWith('solidArchive')?[positions]:vertex.startsWith('solid')?[positions,layout[1]]:
      vertex.startsWith('archive')?[layout[0]]:vertex.startsWith('affine')?shadowLayout:vertex==='building'||vertex==='stand'?[layout[0],{arrayStride:4,stepMode:'instance',
      attributes:[{format:'uint32',offset:0,shaderLocation:5}]}]:full?[]:vertex==='groundTile'?groundLayout:layout
    const compile=program=>device.createRenderPipelineAsync({
      label:fragment??vertex,layout:shared,vertex:{module:program,entryPoint:vertex,buffers},
      fragment:fragment?{module:program,entryPoint:fragment,targets:fragment==='leafDepth'?[]:[{format:target,blend:transparent?blend:undefined}]}:undefined,
      primitive:{topology:'triangle-list',cullMode},
      depthStencil:full&&code===post?undefined:{format:caster?'depth24plus':'depth32float',
        depthWriteEnabled:!transparent&&!full&&!tracking,depthCompare:clear?'always':caster?'less':tracking?'equal':full?'greater-equal':'greater'}
    })
    if(!webkit||fragment!=='colour'&&fragment!=='emerging'&&fragment!=='leaves')return compile(code)
    const previous=variants.get(fragment)??Promise.resolve()
    const next=previous.then(()=>compile(device.createShaderModule({code:source})))
    variants.set(fragment,next)
    return next
  }
  // Pipeline variants share their bind groups. A shadow pass only needs
  // camera transforms and the terrain, never the maps it writes.
  const vs=GPUShaderStage.VERTEX,fs=GPUShaderStage.FRAGMENT
  const bindings=[
    {visibility:vs|fs,buffer:{}},{visibility:vs|fs,buffer:{type:'read-only-storage'}},
    {visibility:fs,texture:{viewDimension:'2d-array'}},
    {visibility:fs,texture:{}},{visibility:fs,texture:{}},
    {visibility:fs,sampler:{}},{visibility:fs,texture:{sampleType:'depth'}},
    {visibility:fs,texture:{sampleType:'depth',viewDimension:'2d-array'}},{visibility:fs,sampler:{type:'comparison'}},
    {visibility:vs,buffer:{type:'read-only-storage'}},{visibility:vs,texture:{}},
    {visibility:vs,buffer:{type:'read-only-storage'}},
    ...Array.from({length:4},()=>({visibility:fs,texture:{}})),
    {visibility:fs,texture:{viewDimension:'3d'}},{visibility:fs,texture:{}},{visibility:vs|fs,sampler:{}},
    {visibility:fs,buffer:{}},
    {visibility:fs,buffer:{type:'read-only-storage'}},{visibility:fs,buffer:{type:'read-only-storage'}},
    {visibility:fs,texture:{viewDimension:'3d'}}
  ].map((entry,binding)=>({...entry,binding}))
  bindings.push({binding:26,visibility:fs,texture:{}},{binding:27,visibility:fs,sampler:{}})
  bindings.push({binding:28,visibility:fs,texture:{viewDimension:'3d'}},
    {binding:29,visibility:fs,buffer:{type:'read-only-storage'}})
  // Water uses the previous depth and scene in place of room interiors.
  const riverMaterials=device.createBindGroupLayout({entries:bindings})
  bindings.push({binding:30,visibility:fs,texture:{}})
  bindings.push({binding:31,visibility:fs,texture:{viewDimension:'2d-array'}})
  bindings.push({binding:32,visibility:fs,buffer:{type:'read-only-storage'}})
  bindings.push({binding:34,visibility:fs,buffer:{type:'read-only-storage'}})
  const materials=device.createBindGroupLayout({entries:bindings})
  const pageLayout=device.createBindGroupLayout({entries:[
    {binding:0,visibility:vs,buffer:{type:'read-only-storage'}},{binding:1,visibility:vs,buffer:{}}]})
  const surface=device.createPipelineLayout({bindGroupLayouts:[materials]})
  const pages=device.createPipelineLayout({bindGroupLayouts:[materials,pageLayout]})
  const projection=device.createBindGroupLayout({entries:bindings.slice(0,2)})
  const modelLayout=device.createBindGroupLayout({entries:[{binding:1,visibility:vs,buffer:{}}]})
  const shadow=device.createPipelineLayout({bindGroupLayouts:[projection]})
  const movingBindings=bindings.filter(entry=>entry.visibility&vs)
  movingBindings.push({binding:33,visibility:vs,buffer:{type:'read-only-storage'}})
  const actorLayout=device.createBindGroupLayout({entries:movingBindings})
  const overlay=mapOverlay(device,module,actorLayout,format)
  const actorSun=device.createPipelineLayout({bindGroupLayouts:[actorLayout]})
  const rawLayout=device.createPipelineLayout({bindGroupLayouts:[projection,modelLayout]})
  const archiveLayout=device.createBindGroupLayout({entries:[2,3].map(binding=>({
    binding,visibility:vs,buffer:{type:'read-only-storage'}}))})
  const archiveSun=device.createPipelineLayout({bindGroupLayouts:[projection,archiveLayout]})
  const archivePaint=device.createPipelineLayout({bindGroupLayouts:[materials,archiveLayout]})
  const reflection=device.createBindGroupLayout({entries:[
    {binding:4,visibility:fs,texture:{}},{binding:5,visibility:fs,texture:{sampleType:'depth'}}]})
  const riverLayout=device.createPipelineLayout({bindGroupLayouts:[riverMaterials,reflection]})
  const actorMotion=device.createPipelineLayout({bindGroupLayouts:[actorLayout,reflection]})
  const leafBindings=device.createBindGroupLayout({entries:[0,1,15,18,19].map(i=>bindings[i])})
  const leafSun=device.createPipelineLayout({bindGroupLayouts:[leafBindings]})
  const leafArchive=device.createPipelineLayout({bindGroupLayouts:[leafBindings,archiveLayout]})
  // Match packet indices (Three side, then blended at 3). Only the sky
  // uses BackSide and has its own pass. Stand foliage uses alpha testing.
  function colourDraws(vertex,shared){
    return Promise.all([pipeline(vertex,'colour','back',false,module,shared),null,
      pipeline(vertex,'colour','none',false,module,shared),
      vertex!=='stand'&&pipeline(vertex,'colour','none',true,module,shared)])
  }
  function uniform(size){return device.createBuffer({size,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}
  const params=new Float32Array(272+4+24*8+6*8+4),view=uniform(params.byteLength),effects=uniform(176),resolve=new Float32Array(44)
  const maps=new WeakMap(),resources=[]
  const [clearShadow,moving,velocity,leaves,leafClose,leafWide,river,nearArchive,farArchive,
    archiveDraws,draws,arrival,stands,building,ground,nearRaw,farRaw,close,wide,sky,accumulate,extract,scatter,develop,direct,meter,
    drawMap,interiors,{minerals,tradeTexture},batch,glow,flakes,drops]=await Promise.all([
    pipeline('clearShadow',null),
    pipeline('movingShadow',null,'none',false,module,actorSun),
    pipeline('trackActor','velocity','none',false,module,actorMotion,'rg16float'),
    Promise.all([pipeline('forward','leaves','none',false,module,surface),
      pipeline('archiveColour','leaves','none',false,module,archivePaint),
      pipeline('stand','leaves','none',false,module,pages)]),
    ...['Close','Wide'].map(distance=>Promise.all([
      pipeline('leaf'+distance,'leafDepth','none',false,module,leafSun),
      pipeline('archiveLeaf'+distance,'leafDepth','none',false,module,leafArchive)])),
    pipeline('forward','waterSurface','none',false,module,riverLayout),
    ...['Close','Wide'].map(distance=>Promise.all(['archive','solidArchive'].map(prefix=>
      pipeline(prefix+distance,null,'none',false,module,archiveSun)))),
    colourDraws('archiveColour',archivePaint),colourDraws('forward',surface),
    Promise.all([pipeline('forward','emerging','none',false,module,surface),
      pipeline('archiveColour','emerging','none',false,module,archivePaint)]),
    colourDraws('stand',pages),
    pipeline('building','colour','back',false,module,pages),
    profile.compact&&pipeline('groundTile','colour','back',false,module,surface),
    pipeline('affineClose',null,'none',false,module,rawLayout),pipeline('affineWide',null,'none',false,module,rawLayout),
    ...['closeShadow','wideShadow'].map((vertex,i)=>Promise.all([vertex,i?'solidWide':'solidClose'].map(name=>
      pipeline(name,null,'none',false,module,shadow)))),
    pipeline('screen','backdrop'),
    pipeline('screen','resolveHDR','none',false,post,'auto','rgba16float'),
    pipeline('screen','extract','none',false,post),pipeline('screen','scatter','none',false,post),
    pipeline('screen','develop','none',false,post,'auto',format),pipeline('screen','direct','none',false,post,'auto',format),
    device.createComputePipelineAsync({label:'Exposure',layout:'auto',compute:{module:post,entryPoint:'meter'}}),
    // Stream the room strips and release the scan pixels while Metal
    // compiles the city pipelines. Neither upload needs a draw pipeline.
    overlay,rooms(device),mineralTexture(device),
    // The visibility pipelines, weather and indirect light directory are
    // independent of the mineral upload and the colour pipelines.
    packets(device,labelSheet,pageLayout,modelLayout,archiveLayout,paintGroup,maps),
    aurora(device,module,view),snowfall(device,module,hdr,weatherGroup),
    rainfall(device,module,hdr,weatherGroup),transport(device,resources)])
  draws.ground=ground
  const exposure={buffer:device.createBuffer({size:16,usage:GPUBufferUsage.STORAGE})}
  const upload=GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING
  // Allocate rows of eight full-resolution signs as they enter view.
  function lettering(height){
    return device.createTexture({size:[4096,height],format:'rgba8unorm-srgb',usage:upload|GPUTextureUsage.COPY_SRC})
  }
  let labels=lettering(256)
  function labelSheet(slot){
    if(slot*8>=labels.height){
      const next=lettering(labels.height*2)
      const encoder=device.createCommandEncoder()
      encoder.copyTextureToTexture({texture:labels},{texture:next},[labels.width,labels.height])
      device.queue.submit([encoder.finish()])
      labels.destroy()
      labels=next
      resources[4]=labels.createView()
      if(material)bindMaterials()
    }
    return labels
  }
  const linear=device.createSampler({minFilter:'linear',magFilter:'linear',mipmapFilter:'linear'})
  function attachment(width,height,type=hdr){
    return device.createTexture({size:[width,height],format:type,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING})
  }
  function group(pipe,entries){
    return device.createBindGroup({layout:pipe.getBindGroupLayout(0),
      entries:Object.entries(entries).map(([binding,resource])=>({resource,binding:Number(binding)}))})
  }
  const base=[{buffer:view},{buffer:terrain.buffer}]
  const caster=group(close[0],base)
  let backdrop
  Object.assign(resources,[...base,null,texture(device,setts().image.data,512,'rgba8unorm-srgb'),labels.createView(),
    device.createSampler({addressModeU:'repeat',addressModeV:'repeat',addressModeW:'repeat',minFilter:'linear',magFilter:'linear',mipmapFilter:'linear',maxAnisotropy:4}),
    null,null,device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'}),{buffer:batch.motionBuffer}])
  // Snow and rain share the street depth. A quality change can replace
  // that view while either weather effect is out of season.
  function weatherGroup(pipe,shelter){
    let street,binding
    return ()=>{
      if(street!==resources[6]){
        street=resources[6]
        binding=group(pipe,{0:base[0],6:street,25:{buffer:shelter}})
      }
      return binding
    }
  }
  const lanes=device.createTexture({size:[1024,1024],format:'rgba8unorm',usage:upload})
  const road=roadMaterials().image
  const layer=512*512*4
  resources[12]=lanes.createView()
  resources[13]=texture(device,road.data.subarray(0,layer),512,'rgba8unorm-srgb')
  resources[14]=texture(device,road.data.subarray(layer*2),512,'rgba8unorm-srgb')
  // Streamed bridges still use the stone texture's identity. Its texels
  // and the other road finishes already live in permanent GPU textures.
  if(import.meta.prebuilt&&profile.compact)road.data=setts().image.data=null
  const gaps=device.createTexture({size:[64,64],format:'rgba8unorm',usage:upload})
  resources[15]=resources[3]
  resources[17]=gaps.createView()
  resources[18]=linear
  resources[19]={buffer:uniform(32)}
  resources[26]=glow.texture
  resources[27]=glow.sampler
  resources[2]=minerals
  resources[30]=interiors
  const farms=fieldBuffer(device)
  resources[32]={buffer:farms.buffer}
  // Six by six rolling cover atlas, addressed modulo the survey page. Only
  // the new row/column crosses the bus when walking over a page edge.
  let sheet,tiles,stage,centreI,centreJ,paintRevision
  const slots=new Array(111)
  let fine=false,empty
  function allocateCover(side){
    tiles?.destroy()
    tiles=device.createTexture({size:[side,side,fine?111:36],format:'rgba8unorm',usage:upload})
    resources[31]=tiles.createView({dimension:'2d-array'})
    stage=new Uint32Array(side*side)
    empty=new Uint32Array(side*side)
    slots.fill(null)
  }
  allocateCover(1)
  // Three five-by-five windows. With the eye somewhere in the middle
  // square the inner two page radii are always resident, even on a turn.
  function detailWindow(a,b,span,base,side){
    const i=Math.floor(a/span),j=Math.floor(b/span)
    for(let y=j-2;y<=j+2;y++)for(let x=i-2;x<=i+2;x++){
      const slot=base+((x%5+5)%5)+5*((y%5+5)%5),key=x+65536*y
      if(slots[slot]===key)continue
      const page=surfacePage(x,y,span,side)
      if(page||slots[slot]!=null)
        device.queue.writeTexture({texture:tiles,origin:[0,0,slot]},page??empty,{bytesPerRow:side*4},[side,side])
      slots[slot]=key
    }
  }
  let fineX,fineZ
  function landscape(eye){
    farms.update(eye)
    const next=coverWindow()
    if(!next)return
    const [a,b]=grid(eye.x,eye.z),i=Math.round(a/128),j=Math.round(b/128)
    const x=Math.floor(a/12),z=Math.floor(b/12)
    if(paintRevision!==next.runs.revision){
      paintRevision=next.runs.revision
      slots.fill(NaN,0,36)
      centreI=undefined
    }
    if(sheet===next.runs&&i===centreI&&j===centreJ&&x===fineX&&z===fineZ)return
    fineX=x;fineZ=z
    const active=nearPlan(a,b,fine?280:254)
    const {side}=next
    if(tiles.width!==side||active!==fine){
      fine=active
      allocateCover(side)
      if(material)bindMaterials()
    }else if(sheet!==next.runs){
      // A replaced atlas can leave a previously painted slot empty.
      slots.fill(NaN)
    }
    if(fine){
      detailWindow(a,b,12,36,side)
      detailWindow(a,b,48,61,side)
      detailWindow(a,b,120,86,side)
    }
    sheet=next.runs
    centreI=i;centreJ=j
    params[96]=i;params[97]=j
    for(let y=j-3;y<j+3;y++)for(let x=i-3;x<i+3;x++){
      const slot=((x%6+6)%6)+6*((y%6+6)%6),key=x+65536*y
      if(slots[slot]===key)continue
      slots[slot]=key
      next.copy(x,y,stage)
      device.queue.writeTexture({texture:tiles,origin:[0,0,slot]},stage,{bytesPerRow:side*4},[side,side])
    }
  }
  const lights=lighting(device,resources)
  let stains,stainVersion=-1
  function weathering(u){
    const field=u.deposits.value
    const {data,width,height,depth}=field.image
    if(!stains){
      stains=device.createTexture({size:[width,height,depth],dimension:'3d',format:'r8unorm',usage:upload})
      resources[22]=stains.createView()
      // The CPU survey advances in two-metre strips. Keep that same
      // rolling window on the GPU instead of resending the whole volume.
      field.userData.writeStrip=(bytes,x,z,w,d)=>{
        device.queue.writeTexture({texture:stains,origin:[x,0,z]},bytes,
          {bytesPerRow:w,rowsPerImage:height},[w,height,d])
      }
    }
    if(field.version!==stainVersion){
      device.queue.writeTexture({texture:stains},data,{bytesPerRow:width,rowsPerImage:height},[width,height,depth])
      stainVersion=field.version
      field.onUpdate()
    }
    u.depositBase.value.toArray(params,116)
    params[119]=u.surfaceWear.value
    u.flash.value.toArray(params,120)
  }
  let frontages,reflectionVersion=-1,stepsVersion=0
  function reflectStreet(u){
    const field=u.frontages.value,steps=u.streetSteps.value
    if(field.version!==reflectionVersion){
      const {width,height,depth,data}=field.image
      const size=[width,height,depth]
      if(!frontages){
        frontages=device.createTexture({size,dimension:'3d',format:'rgba8unorm',usage:upload})
        resources[16]=frontages.createView()
      }
      device.queue.writeTexture({texture:frontages},data,{bytesPerRow:width*4,rowsPerImage:height},size)
      reflectionVersion=field.version
    }
    if(steps.version!==stepsVersion){
      device.queue.writeTexture({texture:gaps},steps.image.data,{bytesPerRow:256},[64,64])
      stepsVersion=steps.version
    }
    u.streetOrigin.value.toArray(params,108)
    params[111]=reflectionVersion?u.localBounce.value:0
    u.skyLight.value.toArray(params,112)
    params[115]=u.dusk.value
    u.localOrigin.value.toArray(params,172)
    if(u.railLamps){
      for(let i=0;i<4;i++)u.trainFrames.value[i].toArray(params,192+i*16)
      params.set(u.railLamps,256)
      u.railFire.toArray(params,268)
    }
    const row=u.pendants.value
    row[0].toArray(params,176)
    if(row[0].w)for(let i=1;i<4;i++)row[i].toArray(params,176+i*4)
  }
  // The clock, stained glass and instrument faces retain their own
  // resolution, colour space and UV transform across district changes.
  function paintGroup(map,cutoff,casting){
    let image=maps.get(map)
    if(!image){
      const {width,height,data}=map.image
      const format=map.colorSpace===T.SRGBColorSpace?'rgba8unorm-srgb':'rgba8unorm'
      // One averaged texel makes a distant spray either solid or absent.
      // Keep the last 4×4 hedge or 6×6 crown mask for both shadow and colour.
      const repeat=map.isDataTexture&&map.generateMipmaps&&map.wrapS===T.RepeatWrapping&&map.wrapT===T.RepeatWrapping
      const print=map.userData.tradePrint
      const mip=(cutoff||repeat)&&!print&&width===height
      const pixels=data??(mip&&map.image.getContext('2d').getImageData(0,0,width,height).data)
      const tex=print?tradeTexture(map.image):mip?mipTexture(device,pixels,width,format,cutoff?4:1,map.preparedMips):
        device.createTexture({size:[width,height],format,usage:pixels?upload:upload|GPUTextureUsage.RENDER_ATTACHMENT})
      if(map.preparedMips)delete map.preparedMips
      if(!mip&&pixels)device.queue.writeTexture({texture:tex},pixels,{bytesPerRow:width*4},[width,height])
      // writeTexture has copied every level. Keep the descriptor so later
      // streets can still find the same texture through the dictionary.
      if(map.userData.archivePixels)map.image.data=null
      maps.set(map,image={source:pixels||print?null:tex,view:print?tex.createView({format,usage:GPUTextureUsage.TEXTURE_BINDING}):tex.createView(),variants:new Map()})
      function release(){
        map.removeEventListener('dispose',release)
        tex.destroy()
        for(const entry of image.variants.values())entry.buffer.destroy()
        image.variants.clear()
        maps.delete(map)
      }
      map.addEventListener('dispose',release)
    }
    // Portraits can finish loading after the first frame of a painted
    // atlas. Refresh its pixels in place and retain existing bind groups.
    if(image.source&&image.version!==map.version){
      device.queue.copyExternalImageToTexture({source:map.image},{texture:image.source},
        [map.image.width,map.image.height])
      image.version=map.version
    }
    // The print and livery sheets are immutable for the life of the city.
    // Later shops and horses share the same texture, including after a turn.
    if(import.meta.prebuilt&&profile.compact&&map.image&&(map.userData.tradePrint||map.userData.horseCoat)){
      map.image.removeAttribute('src')
      map.image=null
      image.source=null
    }
    // Species can share a spray but shed at different dates. Match the
    // colour and shadow cutoffs without uploading the same leaves again.
    const threshold=cutoff||0
    let entry=image.variants.get(threshold)
    if(!entry){
      const buffer=uniform(32)
      device.queue.writeBuffer(buffer,0,new Float32Array([map.repeat.x,map.repeat.y,map.offset.x,map.offset.y,
        map.userData.triplanar?-1:Number(map.flipY),Number(map.wrapS===T.RepeatWrapping),map.userData.leafOptics?2:Number(map.wrapT===T.RepeatWrapping),threshold]))
      image.variants.set(threshold,entry={buffer})
    }
    if(casting){
      if(!entry.caster){
        const inputs=base.slice()
        inputs[15]=image.view
        inputs[18]=linear
        inputs[19]={buffer:entry.buffer}
        entry.caster=group(leafClose[0],inputs)
      }
      return entry.caster
    }
    if(entry.base!==material){
      const inputs=resources.slice()
      inputs[15]=image.view
      inputs[19]={buffer:entry.buffer}
      entry.group=group(draws[0],inputs)
      entry.base=material
    }
    return entry.group
  }
  const roadWindow=new Uint32Array(uploadPage?.buffer??1024*1024)
  let roadImage,roadRevision,lastCol,lastRow
  function streets(atlas,{x,z}){
    const {pixels,width,height}=atlas.image
    const bounds=atlas.userData.bounds
    const dx=bounds.z/width,dz=bounds.w/height
    const current=pixels===roadImage&&pixels.revision===roadRevision
    if(current&&Math.abs((x-params[104])/dx-512)<256&&Math.abs((z-params[105])/dz-512)<256)return
    const col=Math.max(0,Math.min(width-1024,Math.round((x-bounds.x)/dx)-512))
    const row=Math.max(0,Math.min(height-1024,Math.round((z-bounds.y)/dz)-512))
    if(current&&col===lastCol&&row===lastRow)return
    roadImage=pixels;roadRevision=pixels.revision;lastCol=col;lastRow=row
    for(let i=0;i<1024;i++)pixels.copy(roadWindow,i*1024,(row+i)*width+col,1024)
    device.queue.writeTexture({texture:lanes},roadWindow,{bytesPerRow:4096},[1024,1024])
    params.set([bounds.x+col*dx,bounds.y+row*dz,1024*dx,1024*dz],104)
  }
  let rig,material,waterGroup,movingGroup,poses,palette
  function bindMaterials(){
    material=group(draws[0],resources)
    waterGroup=group(river,resources.slice(0,30))
  }
  function bind(next){
    if(material&&rig===next)return
    rig=next
    const {width,height,data}=rig?.poses.image??{width:1,height:1}
    poses?.destroy();palette?.destroy()
    poses=device.createTexture({size:[width,height],format:'rgba16float',usage:upload})
    if(data)device.queue.writeTexture({texture:poses},data,{bytesPerRow:width*8},[width,height])
    const colours=rig?.colours.image.data
    palette=device.createBuffer({size:colours?.byteLength??16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
    if(colours){
      device.queue.writeBuffer(palette,0,colours)
      // Every district draws from one immutable wardrobe. The animation
      // updates only its pose and outfit indices after this upload.
      if(import.meta.prebuilt&&profile.compact)rig.colours.image.data=null
    }
    resources[10]=poses.createView()
    resources[11]={buffer:palette}
    movingGroup=device.createBindGroup({layout:actorLayout,
      entries:movingBindings.map(({binding})=>({binding,resource:binding===33?{buffer:batch.priorBuffer}:resources[binding]}))})
    bindMaterials()
  }
  const matrix=new T.Matrix4(),last=new T.Matrix4(),reproject=new T.Matrix4()
  function transform(camera,offset){
    matrix.multiplyMatrices(depthRange,camera.projectionMatrix).multiply(camera.matrixWorldInverse).toArray(params,offset)
  }
  function depth(view,depthClearValue=1){return {view,depthLoadOp:'clear',depthStoreOp:'store',depthClearValue}}
  function color(view){return [{view,loadOp:'clear',storeOp:'store'}]}
  let targets=[],groups=[],raw,frame=0,lastCloud,lastDusk,lastDay,lastDraw=0,temporalMode
  const rasterProjection=new T.Matrix4(),rotation=new T.Matrix4()
  let reflectedScene
  function resize(width,height,taa){
    // A resize in map or cellar view can leave the canvas and the
    // cached city targets at different sizes.
    if(canvas.width!==width)canvas.width=width
    if(canvas.height!==height)canvas.height=height
    if(taa===temporalMode&&targets.length&&width===targets[0].width&&height===targets[0].height)return
    heavy=true
    temporalMode=taa
    for(const tex of targets)tex.destroy()
    // In Performance modes the river still binds a valid previous view,
    // but no full-sized temporal or bloom targets are needed.
    const w=taa?width:1,h=taa?height:1
    // The temporal resolve records one radiance/depth pair per 2×2
    // footprint. Glass reads it before the next resolve overwrites it.
    reflectedScene?.destroy()
    reflectedScene=device.createBuffer({size:8*Math.ceil(w/2)*Math.ceil(h/2),usage:GPUBufferUsage.STORAGE})
    resources[34]={buffer:reflectedScene}
    if(material)bindMaterials()
    targets=[attachment(width,height),attachment(width,height,'depth32float'),attachment(w,h,'depth32float'),
      attachment(w,h,'rgba16float'),attachment(w,h,'rgba16float'),
      attachment(Math.ceil(w/4),Math.ceil(h/4)),attachment(Math.ceil(w/8),Math.ceil(h/8)),
      attachment(w,h,'rg16float')]
    const views=targets.map(t=>t.createView())
    raw=views[0]
    const depths=views.slice(1,3),history=views.slice(3,5),glints=views[5],spread=views[6]
    const uniforms={buffer:effects}
    groups=(taa?[0,1]:[0]).map(i=>({
      target:history[i],depth:depths[i],glints,spread,vectors:views[7],
      reflection:device.createBindGroup({layout:reflection,entries:[
        {binding:4,resource:history[1-i]},{binding:5,resource:depths[1-i]}]}),
      meter:group(meter,{0:uniforms,1:raw,4:depths[i],6:exposure}),
      direct:group(direct,{0:uniforms,1:raw,3:linear,4:depths[i],7:exposure}),
      accumulate:group(accumulate,{0:uniforms,1:raw,2:history[1-i],3:linear,4:depths[i],5:depths[1-i],10:views[7],11:resources[34]}),
      extract:group(extract,{0:uniforms,2:history[i],3:linear,7:exposure}),
      scatter:group(scatter,{3:linear,8:glints}),
      develop:group(develop,{0:uniforms,2:history[i],3:linear,4:depths[i],7:exposure,9:spread})
    }))
    frame=0
  }
  function postPass(encoder,pipe,resources,target){
    const p=encoder.beginRenderPass({colorAttachments:color(target)})
    p.setPipeline(pipe);p.setBindGroup(0,resources);p.draw(3);p.end()
  }
  // A streamed district can only add depth. Reuse the current projection
  // and let depth testing merge the new casters into the resident map.
  // A moving projection or light change starts a new map. An eviction
  // clears and repaints just the affected rectangle in a stationary one.
  const projections=new Map()
  const actorsLight=actorLight()
  let street,town,townDepth,movingDepth
  function shadowTargets(sun,wideLight){
    const near=sun.shadow.mapSize.x
    const far=wideLight.visible?wideLight.shadow.mapSize.x:0
    // The colour pass already uses all sixteen sampled textures. Keep the
    // moving map in the same array as the optional wide static projection.
    const edge=far||profile.shadowFar,layers=far?2:1
    const resizeTown=town?.width!==edge||town.depthOrArrayLayers!==layers
    if(street?.width===near&&!resizeTown)return
    if(street?.width!==near){
      street?.destroy()
      street=attachment(near,near,'depth24plus')
      resources[6]=street.createView()
      projections.delete(sun.shadow)
      sun.shadow.needsUpdate=true
    }
    if(resizeTown){
      town?.destroy()
      town=device.createTexture({size:[edge,edge,layers],format:'depth24plus',
        usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING})
      townDepth=far&&town.createView({dimension:'2d',arrayLayerCount:1})
      movingDepth=town.createView({dimension:'2d',baseArrayLayer:layers-1,arrayLayerCount:1})
      resources[7]=town.createView({dimension:'2d-array'})
      projections.delete(wideLight.shadow)
      wideLight.shadow.needsUpdate=!!far
    }
    if(material)bindMaterials()
  }
  let heavy=false
  function cast(scene,shadow,pipe,target,extend=false){
    const refresh=shadow.needsUpdate
    const encoder=device.createCommandEncoder()
    if(refresh)heavy=true
    const attachment=depth(target)
    if(!refresh)attachment.depthLoadOp='load'
    const pass=encoder.beginRenderPass({colorAttachments:[],depthStencilAttachment:attachment})
    // Frustum intersection alone cannot tell which meshes survived the
    // caster LOD, layer and visibility tests when this depth was drawn.
    const drawn=refresh?shadowFootprints(shadow.camera,pipe===close?street.width:town.width):projections.get(shadow).drawn
    const region=extend?null:drawn.region
    if(region)drawn.repair(pass,clearShadow)
    batch.collect(scene,shadow.camera,drawn,false,region)
    const fixed=pipe===close?nearArchive:farArchive
    batch.submit(pass,pipe,caster,pipe===close?nearRaw:farRaw,fixed,pipe===close?leafClose:leafWide)
    batch.release()
    pass.end()
    device.queue.submit([encoder.finish()])
    if(refresh)projections.set(shadow,{pipe,target,drawn})
    shadow.needsUpdate=false
  }
  return {
    hasSign:batch.hasSign,prepareSign:batch.prepareSign,prepareGround:batch.prepareGround,
    reset(){frame=0},
    arrive(meshes){
      // Only refine a live view. The initial scene and structural shells
      // must be fully opaque from their first frame.
      const start=performance.now()
      for(const mesh of meshes)if(mesh.userData.relief&&mesh.userData.maxRange<800&&!mesh.material.transparent)
        mesh.arrival=start
    },
    hasDepth(shadow){return projections.has(shadow)},
    retireDepth(shadow,root){projections.get(shadow)?.drawn.retire(root)},
    repairVolume(shadow){return projections.get(shadow)?.drawn.region},
    extendDepth(patch,shadow){
      const {pipe,target}=projections.get(shadow)
      cast(patch,shadow,pipe,target,true)
    },
    // Fence the whole frame, including both projections, map copies,
    // label uploads and work performed after the colour submission.
    heavy(){return heavy},
    begin(){heavy=false},
    shadow(scene,air){
      const sun=air.sun,wideLight=scene.children.find(m=>m.isDirectionalLight&&m!==sun)
      shadowTargets(sun,wideLight)
      terrain.update()
      transform(sun.shadow.camera,32)
      if(wideLight.visible)transform(wideLight.shadow.camera,48)
      params[99]=Number(wideLight.visible)
      device.queue.writeBuffer(view,0,params)
      if(sun.shadow.needsUpdate||this.repairVolume(sun.shadow))cast(scene,sun.shadow,close,resources[6])
      if(wideLight.visible&&(wideLight.shadow.needsUpdate||this.repairVolume(wideLight.shadow)))cast(scene,wideLight.shadow,wide,townDepth)
    },
    draw(scene,camera,forward,{width,height},air,count,shutter){
      // The OS map can be opened before the first shadow frame.
      if(!street)shadowTargets(air.sun,scene.children.find(m=>m.isDirectionalLight&&m!==air.sun))
      resize(width,height,!!count)
      const u=air.uniforms,dome=scene.children.find(m=>m.isHemisphereLight)
      const change=lastDay!==u.daypart.value&&!u.cycling.value
      lastDay=u.daypart.value
      if(change||params[83]!==u.aurora.value||Math.abs(lastCloud-u.cloud.value)>.08||Math.abs(lastDusk-u.dusk.value)>.08)frame=0
      lastCloud=u.cloud.value;lastDusk=u.dusk.value
      camera.updateMatrixWorld()
      terrain.update()
      streets(u.roads,camera.position)
      landscape(camera.position)
      reflectStreet(u)
      weathering(u)
      if(lights.update(u,air.sun)&&material)bindMaterials()
      let actors
      if(forward)forward.render(camera,{render(list){actors=batch.collect(list,camera,null,!!count)}})
      else actors=batch.collect(scene,camera,null,!!count)
      bind(actors)
      // Keep the visibility frustum in Three's coordinates. Only the main
      // raster uses reversed floating depth. Subtract the eye before the
      // rotation so turning at Wallingford cannot cancel 17 km translations
      // against millimetre-scale differences between a pane and its reveal.
      rasterProjection.multiplyMatrices(reversed,camera.projectionMatrix)
      const m=rasterProjection.elements
      if(count){
        // Resolve at pixel centres. Only the raster and the river's depth
        // lookup use the displaced sample location, never the view frustum.
        reproject.multiplyMatrices(last,camera.matrixWorld).toArray(resolve)
        last.multiplyMatrices(rasterProjection,camera.matrixWorldInverse)
        const [x,y]=pixelOffsets[frame%pixelOffsets.length]
        m[8]=x/(4*width)
        m[9]=y/(4*height)
        resolve[36]=resolve[38]+x/8
        resolve[37]=resolve[39]-y/8
        resolve[38]=-x/8;resolve[39]=y/8
      }
      rotation.copy(camera.matrixWorldInverse).setPosition(0,0,0)
      matrix.multiplyMatrices(rasterProjection,rotation).toArray(params,0)
      matrix.invert().toArray(params,16)
      camera.position.toArray(params,64)
      params[67]=u.photometric.value
      params[87]=u.hour.value
      params.set([1/width,1/height,2/(height*m[5]),performance.now()*.001],68)
      u.sunDir.value.toArray(params,72)
      function light(c,power,offset){
        params[offset]=c.r*power;params[offset+1]=c.g*power;params[offset+2]=c.b*power
      }
      light(air.sun.color,air.sun.intensity/Math.PI,76)
      light(dome.color,dome.intensity/Math.PI,80)
      light(dome.groundColor,dome.intensity/Math.PI,84)
      if(!backdrop){
        const {width,height,depth,data}=scene.children.find(o=>o.name==='Sky').material.uniforms.vapour.value.image
        const clouds=device.createTexture({size:[width,height,depth],dimension:'3d',format:'r8unorm',usage:upload})
        device.queue.writeTexture({texture:clouds},data,{bytesPerRow:width,rowsPerImage:height},[width,height,depth])
        const skyInputs=[base[0]]
        skyInputs[5]=resources[5]
        skyInputs[18]=linear
        skyInputs[30]=interiors
        skyInputs[26]=glow.texture
        skyInputs[27]=glow.sampler
        skyInputs[23]=clouds.createView()
        backdrop=group(sky,skyInputs)
      }
      u.skyDirection.value.toArray(params,124)
      params[127]=u.haze.value
      u.sunColor.value.toArray(params,128)
      params[131]=u.detail.value
      params[83]=u.aurora.value
      // Previous eye-relative clip transform and lens for river reflections.
      params[150]=Number(count&&frame>0)
      params[75]=u.surfaceWater.value
      params[79]=u.storm.value
      u.zenith.value.toArray(params,88)
      params[91]=u.cloud.value
      u.horizon.value.toArray(params,92)
      params[95]=scene.fog.density
      params[155]=u.airDensity.value
      params[98]=rig?.elapsed.value??0
      params.set([u.snow.value,u.night.value,u.wetness.value,u.windTime.value],100)
      params.set(u.skids.value,272)
      u.streetWindow.value.toArray(params,params.length-4)
      const castActors=batch.moving&&actorMode(u)
      const actorEye=castActors&&actorsLight(camera,u.sunDir.value,town.width,castActors<0)
      if(actorEye){
        transform(actorEye,156)
        // Signed radius distinguishes a beam from an overhead sky sample.
        params[171]=actorEye.right*castActors
      }else params[171]=0
      device.queue.writeBuffer(view,0,params)
      const encoder=device.createCommandEncoder()
      if(actorEye){
        const actors=encoder.beginRenderPass({colorAttachments:[],depthStencilAttachment:depth(movingDepth)})
        batch.submitMoving(actors,moving,movingGroup,actorEye)
        actors.end()
      }
      if(params[83])glow.update(encoder,u.windTime.value)
      batch.cull(encoder,params[70])
      const g=groups[frame%2]
      const output=context.getCurrentTexture().createView({format})
      const pass=encoder.beginRenderPass({colorAttachments:color(raw),depthStencilAttachment:depth(g.depth,0)})
      batch.submit(pass,draws,material,building,archiveDraws,leaves,stands,arrival,river,g.reflection,waterGroup,()=>{
        pass.setPipeline(sky);pass.setBindGroup(0,backdrop);pass.draw(3)
      })
      if(u.wetness.value)drops(pass,scene,camera,u)
      if(u.snow.value)flakes(pass,scene,camera,u)
      pass.end()
      if(count){
        const vectors=encoder.beginRenderPass({label:'Actor motion',colorAttachments:color(g.vectors),
          depthStencilAttachment:{view:g.depth,depthReadOnly:true}})
        if(frame&&batch.moving){
          vectors.setBindGroup(1,g.reflection)
          batch.submitMoving(vectors,velocity,movingGroup)
        }
        vectors.end()
      }
      const now=performance.now()
      resolve.set([Math.min(.1,(now-lastDraw)*.001),u.darkAdaptation.value,u.flash.value.w,Number(change)],32)
      lastDraw=now
      u.horizon.value.toArray(resolve,24)
      resolve.set([count,u.cloud.value,u.haze.value,u.dusk.value,Math.max(u.snow.value,u.wetness.value)],27)
      shutter.toArray(resolve,40)
      resolve.set([1/m[0],1/m[5],m[10],m[14],1/width,1/height,frame*.618034%1,Math.min(.86,frame/(frame+1))],16)
      if(count){
        params.copyWithin(132,0,16)
        params[148]=m[10];params[149]=m[14];params[151]=params[98]
        camera.position.toArray(params,152)
      }
      device.queue.writeBuffer(effects,0,resolve)
      const adaptation=encoder.beginComputePass()
      adaptation.setPipeline(meter)
      adaptation.setBindGroup(0,g.meter)
      adaptation.dispatchWorkgroups(1)
      adaptation.end()
      if(count){
        postPass(encoder,accumulate,g.accumulate,g.target)
        postPass(encoder,extract,g.extract,g.glints)
        postPass(encoder,scatter,g.scatter,g.spread)
        postPass(encoder,develop,g.develop,output)
        frame++
      }else{
        postPass(encoder,direct,g.direct,output)
        frame=0
      }
      drawMap(encoder,output,g.depth,batch,movingGroup)
      batch.release()
      device.queue.submit([encoder.finish()])
    }
  }
}
