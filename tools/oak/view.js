import * as T from 'three'
import {OrbitControls} from '../../lib/OrbitControls.js'
import {nativeCity} from '../../src/renderers/webgpu/native.js'
import {environment} from '../../src/lighting/environment.js'
import {prepareMinerals} from '../../src/lighting/grain.js'
import {pathView} from './path.js'
import {woodland} from './woodland.js'
import {setBarkSheet} from '../../src/landscape/v2/treeMaterials.js'
import {birch} from '../../src/landscape/v2/birch.js'
import {oak} from '../../src/landscape/v2/wood.js'
import {meadow} from './meadow.js'

const canvas=document.querySelector('canvas'),status=document.querySelector('output')
const fail=e=>{status.textContent=e.message;console.error(e)}
async function start(){
  const adapter=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'})
  if(!adapter)throw Error('Open on localhost or HTTPS in a WebGPU browser.')
  const device=await adapter.requestDevice()
  device.addEventListener('uncapturederror',event=>fail(event.error))
  device.lost.then(fail)
  const context=canvas.getContext('webgpu'),format=navigator.gpu.getPreferredCanvasFormat()
  context.configure({device,format,viewFormats:[format+'-srgb']})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.055,500)
  const species=document.querySelector('#species'),url=new URL(location.href)
  const silver=url.searchParams.get('tree')==='birch'
  const grove=url.searchParams.get('tree')==='woodland'
  species.value=grove?'woodland':silver?'birch':'oak'
  species.onchange=()=>{
    url.searchParams.set('tree',species.value)
    location.href=url.href
  }
  let shoots,stand
  if(grove||silver){
    const image=new Image()
    image.src='./trees.jpg'
    await image.decode()
    setBarkSheet(image)
  }
  if(grove){
    stand=woodland(scene)
  }else if(silver){
    meadow(scene,(...args)=>{shoots=birch(...args)})
  }else{
    // Poly Haven · Jolcham Oak Bark 01 (CC0), diffuse 1K
    // https://polyhaven.com/a/jolcham_oak_bark_01
    const image=new Image()
    image.src='./bark.jpg'
    await image.decode()
    const photo=document.createElement('canvas')
    photo.width=image.width
    photo.height=image.height
    photo.getContext('2d').drawImage(image,0,0)
    const bark=new T.CanvasTexture(photo)
    bark.wrapS=bark.wrapT=T.RepeatWrapping
    bark.colorSpace=T.SRGBColorSpace
    meadow(scene,(...args)=>oak(...args,bark))
  }
  const city=await nativeCity(canvas,device,context,format+'-srgb')
  const renderer={domElement:canvas,capabilities:{maxTextureSize:device.limits.maxTextureDimension2D},shadowMap:{}}
  const air=environment(scene,renderer,city)
  air.quality({street:29,town:0,shadow:4096,range:1})
  const time=document.querySelector('#time'),weather=document.querySelector('#weather')
  time.length=3
  weather.length=3
  time.value='Midday'
  weather.value='Scattered'
  time.onchange()
  const empty=new T.Data3DTexture(new Uint8Array(1),1,1,1)
  empty.onUpdate=()=>{}
  const value=v=>({value:v})
  Object.assign(air.uniforms,{
    mineral:value(await prepareMinerals(false)),frontages:value(empty),pendants:value([new T.Vector4(0,0,0,0)]),
    deposits:value(empty),depositBase:value(new T.Vector3()),streetOrigin:value(new T.Vector3()),localOrigin:value(new T.Vector4(0,0,0,0)),surfaceWear:value(0),
    roads:{image:{pixels:{copy(){}},width:1024,height:1024},userData:{bounds:new T.Vector4(-64,-64,128,128)}}
  })
  const leaves=document.querySelector('#leaves')
  if(grove){
    leaves.add(new Option('Floor only'))
    leaves.add(new Option('Leaf fall'))
    leaves.selectedIndex=3
  }
  leaves.onchange=()=>{
    if(grove){
      stand.fall.season(leaves.selectedIndex===3)
      for(const mesh of stand.trees)mesh.visible=leaves.selectedIndex!==2
    }
    for(const mesh of scene.children)if(mesh.userData.deciduous||mesh.material?.defines?.DECIDUOUS)mesh.visible=leaves.selectedIndex===0||leaves.selectedIndex===3
    renderer.shadowMap.needsUpdate=true
  }
  if(location.hash==='#bare')leaves.selectedIndex=1
  leaves.onchange()
  const orbit=new OrbitControls(camera,canvas)
  orbit.maxPolarAngle=Math.PI*.51
  orbit.minDistance=.16
  orbit.maxDistance=66
  const views=[
    [7,3.1,19,-3,7.25,-2],[1,1.5,4,-4,2.8,-2],
    [3.6,.89,7,0,1.46,-2],[12,2.2,-4,9,2.3,-10],[0,49,16,0,0,0],[-13,3.9,9,-3.8,6.5,-2],
    [5.055,4.24,-2.26,5.55,4.445,-2.13],[-3.77,4.14,7.74,-3.96,4.42,7.11]
  ]
  if(silver){
    views[0]=[7,3.1,20,-3.5,9.5,-2]
    views[1]=[-2.1,1.48,1,-4,3,-2]
    views[5]=[-10,3,5,-3.9,7.7,-2]
    // Pick exposed sprays for close inspection, facing morning sunlight and the brook.
    for(const [i,dir] of [[6,new T.Vector3(-1,-.36,-.2)],[7,new T.Vector3(.3,-.21,1)]]){
      const score=p=>p.dot(dir)-Math.abs(p.y-6)*.55
      const {p,v}=shoots.reduce((a,b)=>score(a.p)>score(b.p)?a:b)
      const target=p.clone().addScaledVector(v,.12)
      views[i]=[...target.clone().addScaledVector(dir,i===6?.64:.37),...target]
    }
  }
  const buttons=document.querySelectorAll('button')
  const walk=document.querySelector('#walk')
  if(grove){
    const names=['Copse','Entrance','Bend','Beech','Above','Crowns','Morning','Litter']
    buttons.forEach((button,i)=>button.textContent=names[i])
    views[0]=[15,9,41,0,9,0]
    views[1]=pathView(18.8)
    views[2]=pathView(9)
    views[3]=pathView(.5)
    views[4]=[0,50,2,0,0,0]
    views[5]=[-1,2.7,4,-4,12,0]
    views[6]=pathView(-6)
    views[7]=pathView(5,.58)
    walk.hidden=false
    walk.oninput=()=>pose(-1,pathView(19-Number(walk.value)))
  }
  function pose(i,view=views[i]){
    if(grove&&[1,2,3,6,7].includes(i))walk.value=19-view[2]
    if(i===6){
      time.value='Morning'
      time.onchange()
    }
    camera.position.fromArray(view)
    orbit.target.fromArray(view,3)
    orbit.update()
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  }
  buttons.forEach((b,j)=>b.onclick=()=>pose(j))
  pose(0)
  function resize(){
    const scale=Math.min(Math.max(1.5,devicePixelRatio),2560/Math.max(innerWidth,innerHeight))
    canvas.width=Math.round(innerWidth*scale)
    canvas.height=Math.round(innerHeight*scale)
    camera.aspect=innerWidth/innerHeight
    camera.fov=2*Math.atan(Math.max(.47,.59/camera.aspect))*180/Math.PI
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize',resize)
  let last=performance.now()
  status.textContent=''
  function draw(now){
    air.update((now-last)/1000,0,2,0,30,camera,null)
    if(grove)stand.fall.update(Math.min(.15,(now-last)/1000))
    last=now
    scene.updateMatrixWorld(true)
    city.begin()
    city.shadow(scene,air)
    renderer.shadowMap.needsUpdate=false
    city.draw(scene,camera,null,canvas,air,6)
    requestAnimationFrame(draw)
  }
  draw(last)
}
start().catch(fail)
