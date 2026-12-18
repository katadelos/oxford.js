import {raster} from '../core/raster.js'
import {mobile} from '../core/device.js'
import {projectAtlas} from '../landscape/terrain.js'
import {outlines,roads} from '../survey/plan.js'
import * as T from 'three'
import {grid,C,S,angle} from '../survey/southRoads.js'

// Inset extents, in order of priority. Offsets from E451000 N206500,
// followed by width and depth in metres.
const plates=[
  ['wide',-2200,-2100,5000,5000],
  ['cherwell',150,-1650,2400,2250],
  ['marston',0,-2800,2600,1300],
  ['botley',-3250,-200,2000,1200],
  ['osney',-1300,-300,1100,1200],
  ['northward',-700,-1850,1300,1150],
  ['jericho',-800,-950,800,1300],
  ['southhinksey',-1700,1500,2000,1800],
  ['grandpont',-600,800,2000,1400],
  ['headington',1200,-600,1800,2000],
  ['east',600,-100,1050,1050],
  ['college',-200,300,1350,1000],
  ['north',-425,-640,1175,715],
  ['city',-425,75,1175,420]
]
// The overview and the two nearest insets are the only textures resident
// at once. One sampler per plate exceeds the WebGL 2 fragment-unit budget.
const slots=Array.from({length:3},()=>({
  sheet:{value:null},bounds:{value:new T.Vector4()},cherwell:{value:false}
}))
export const mapOpacity={value:0}
const contours={value:0}

const plots={value:0},overlay={value:null}
function plotAtlas(){
  const canvas=document.createElement('canvas')
  canvas.width=mobile?1472:2944
  canvas.height=mobile?1280:2560
  const g=canvas.getContext('2d')
  projectAtlas(g)
  g.lineWidth=1.2
  g.lineJoin='round'
  function line(path,close){
    g.beginPath()
    for(const [x,z] of path)g.lineTo(x,z)
    if(close)g.closePath()
    g.stroke()
  }
  g.strokeStyle='#bd2117'
  for(const poly of outlines)line(poly,true)
  g.strokeStyle='#075a96'
  for(const [path] of roads)line(path,false)
  const texture=new T.CanvasTexture(canvas)
  texture.flipY=false
  texture.colorSpace=T.SRGBColorSpace
  return texture
}

// Survey rasters are north-up, sampled after street registration.
// Use the same local grid transform as the roads and model footprints.
export function surveyShader(shader){
  Object.assign(shader.uniforms,{plots,overlay,mapOpacity,contours})
  let samplers='uniform sampler2D overlay;', layers=''
  for(const [i,slot] of slots.entries()){
    for(const [key,type] of [['sheet','sampler2D'],['bounds','vec4'],['cherwell','bool']]){
      shader.uniforms[key+i]=slot[key]
      samplers+=`uniform ${type} ${key}${i};\n`
    }
    layers+=`
      if(bounds${i}.z>0.){
        uv=(os-bounds${i}.xy)/bounds${i}.zw;
        if(all(greaterThanEqual(uv,vec2(0.)))&&all(lessThanEqual(uv,vec2(1.)))
          && (!cherwell${i} || (os.x>=1050. && os.y>=-1600. && os.y<=150.)
            || (os.x<=1450. && os.y<=-150.)
            || (os.x>=1450. && os.x<=2100. && os.y>=50.))){
          paper=texture2D(sheet${i},uv).rgb;
          edge=${i===0?'max(abs(uv.x-.5),abs(uv.y-.5))':'0.'};
        }
      }
    `
  }
  shader.fragmentShader=samplers+'uniform float plots,mapOpacity,contours;\n'+
    shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(mapOpacity>0.){
        vec2 os=vec2(336.,326.)+mat2(${C},-${S},${S},${C})*(survey.xz-vec2(-83.,58.));
        vec2 uv;
        float edge=1.;
        vec3 paper=outgoingLight;
        ${layers}
        float relief=dot(outward,normalize(vec3(-.8,1.,.43)));
        paper*=mix(1.,clamp(.52+.61*relief,.46,1.04),smoothstep(.01,.24,1.-outward.y));
        outgoingLight=mix(outgoingLight,paper*.986,mapOpacity*(1.-smoothstep(.49,.5,edge)));
        if(plots>0.){
          uv=atlasUV(survey.xz);
          vec4 ink=texture2D(overlay,uv);
          if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.))))
            outgoingLight=mix(outgoingLight,ink.rgb,ink.a);
        }
      }
      float elevation=site.y+64.;
      float iso=1.-smoothstep(0.,max(.012,fwidth(elevation)),abs(mod(elevation+2.5,5.)-2.5));
      outgoingLight=mix(outgoingLight,vec3(.068,.038,.009),iso*contours*.83);
      #include <opaque_fragment>
    `)
}

export function coordinates(x,z){
  const [a,b]=grid(x,z)
  return [(51.75488176-.00000009171*a-.00000899051*b).toFixed(7),
    (-1.26253608+.00001448614*a-.00000014631*b).toFixed(7)]
}

export function surveyMap(scene,sun,renderer,camera){
  const $=id=>document.getElementById(id)
  const button=$('survey'),blend=$('blend'),slider=$('mix'),output=$('percent')
  // Draw the actual terrain in isolation at 100%, independent of when
  // a district or moving object enters the scene or changes visibility.
  const surveyLayer=30
  scene.traverse(o=>{
    if(o.isLight||o.name==='Sky'||o.userData.groundLevels)o.layers.enable(surveyLayer)
  })
  // Keep the overview underneath the closest insets. A single decode at
  // a time bounds peak memory even while flying across several districts.
  const last=new T.Vector3(),lastFocus=new T.Vector3(Infinity,Infinity,Infinity)
  let wanted=[],loading=false,settle
  const sheets=plates.map(()=>null)
  function bindSheets(){
    let n=0
    for(const [i,texture] of sheets.entries()){
      if(!texture)continue
      const slot=slots[n++],[key,x,z,w,h]=plates[i]
      slot.sheet.value=texture
      slot.bounds.value.set(x,z,w,h)
      slot.cherwell.value=key==='cherwell'
    }
    for(;n<slots.length;n++){
      slots[n].sheet.value=null
      slots[n].bounds.value.set(0,0,0,0)
    }
  }
  function release(i){
    const texture=sheets[i]
    if(!texture)return
    texture.dispose()
    texture.image.close()
    sheets[i]=null
    bindSheets()
  }
  async function load(){
    if(loading)return
    loading=true
    try{
      for(;;){
        const i=wanted.find(i=>!sheets[i])
        if(i===undefined)break
        const [key,,,width,height]=plates[i]
        const limit=key==='wide'?2048:(key==='southhinksey'||key==='grandpont'||key==='botley'||key==='headington'||key==='northward')?4000:key==='college'?3456:2560
        const image=await raster(blend.dataset[key],mobile?limit/2:limit,width,height)
        if(!wanted.includes(i)){image.close();continue}
        const sheet=new T.Texture(image)
        sheet.colorSpace=T.SRGBColorSpace
        sheet.anisotropy=4
        sheet.flipY=false
        sheet.needsUpdate=true
        sheets[i]=sheet
        bindSheets()
        update()
      }
    }catch{
      output.value='Map unavailable'
    }finally{loading=false}
  }
  function selectSheets(){
    const [x,z]=grid(lastFocus.x,lastFocus.z)
    const insets=[]
    for(let i=plates.length-1;i>0;i--){
      const [key,a,b,w,d]=plates[i]
      const distance=Math.hypot(Math.max(a-x,0,x-a-w),Math.max(b-z,0,z-b-d))
      // Load peripheral plates before their edge of the overview comes into view.
      if(key==='botley'&&x-last.y< -2200&&distance<last.y)insets.push({i,distance:0})
      else if(key==='southhinksey'&&z+last.y>2900&&distance<last.y)insets.push({i,distance:0})
      else if(key==='marston'&&z-last.y< -2100&&distance<last.y)insets.push({i,distance:0})
      else if(last.y<1800&&distance<150)insets.push({i,distance})
    }
    insets.sort((a,b)=>a.distance-b.distance)
    wanted=[0,...insets.slice(0,slots.length-1).map(item=>item.i)]
    for(let i=1;i<sheets.length;i++)if(!wanted.includes(i))release(i)
    load()
  }
  function update(){
    const ready=!!sheets[0]
    const pct=plots.value?100:Number(slider.value)
    output.value=ready?pct+'%':'Loading…'
    mapOpacity.value=blend.hidden||!ready?0:pct/100
    const visible=mapOpacity.value<1
    if(sun.castShadow!==visible){
      camera.layers.set(visible?0:surveyLayer)
      sun.castShadow=visible
      renderer.shadowMap.needsUpdate=true
    }
  }
  button.onclick=()=>{
    blend.hidden=!blend.hidden
    lastFocus.set(Infinity,Infinity,Infinity)
    if(blend.hidden){
      clearTimeout(settle)
      wanted=[]
      sheets.forEach((_,i)=>release(i))
      if(overlay.value){
        overlay.value.dispose()
        overlay.value.image.width=0
        overlay.value=null
      }
    }else{
      if(plots.value&&!overlay.value)overlay.value=plotAtlas()
      wanted=[0]
      load()
    }
    button.setAttribute('aria-pressed',String(!blend.hidden))
    update()
  }
  function showPlots(active){
    plots.value=Number(active)
    $('plots').setAttribute('aria-pressed',String(active))
    slider.disabled=active
    if(active){slider.dataset.previous=slider.value;slider.value=100}
    else slider.value=slider.dataset.previous
    update()
  }
  $('plots').onclick=()=>{
    if(!overlay.value)overlay.value=plotAtlas()
    showPlots(!plots.value)
    if(plots.value)$('plan').click()
  }
  slider.oninput=update
  $('lines').onclick=()=>{
    contours.value=1-contours.value
    $('lines').setAttribute('aria-pressed',String(!!contours.value))
  }
  let lastHeading,lastTilt
  return (pos,yaw,pitch,focus)=>{
    if(blend.hidden)return
    // Wait for a pan or flight to settle before requesting new insets.
    if(Math.hypot(focus.x-lastFocus.x,focus.z-lastFocus.z,pos.y-lastFocus.y)>5){
      lastFocus.set(focus.x,pos.y,focus.z)
      clearTimeout(settle)
      settle=setTimeout(selectSheets,160)
    }
    if(last.equals(pos)&&lastHeading===yaw&&lastTilt===pitch)return
    last.copy(pos)
    lastHeading=yaw
    lastTilt=pitch
    const [lat,lon]=coordinates(pos.x,pos.z)
    const heading=(360+(yaw-angle)*180/Math.PI%360)%360
    const tilt=90+pitch*180/Math.PI
    const zoom=T.MathUtils.clamp(Math.log2(940000/pos.y),14,18).toFixed(1)
    $('nls').href='https://maps.nls.uk/geo/explore/#zoom='+zoom+'&lat='+lat+'&lon='+lon+'&layers=168&b=ESRIWorld&o=100'
    const kml=`<?xml version="1.0" encoding="UTF-8"?>
      <kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>oxford.js</name>
      <Camera><longitude>${lon}</longitude><latitude>${lat}</latitude><altitude>${pos.y}</altitude>
      <heading>${heading}</heading><tilt>${tilt}</tilt><altitudeMode>relativeToGround</altitudeMode></Camera>
      <Placemark><visibility>0</visibility><Point><coordinates>${lon},${lat}</coordinates></Point></Placemark>
      </Document></kml>`
    $('kml').href='data:application/vnd.google-earth.kml+xml;charset=utf-8,'+encodeURIComponent(kml)
  }
}
