import {loadOutlines} from '../core/districts.js'
import {raster} from '../core/raster.js'
import {mobile} from '../core/device.js'
import {mitres} from '../survey/streetProfile.js'
import {extent} from '../data/heights.js'
import {heightAt} from '../landscape/terrain.js'
import {outlines,roads,streets} from '../survey/plan.js'
import * as T from 'three'
import {grid,C,S,angle,world} from '../survey/southRoads.js'

// Inset extents, in order of priority. Offsets from E451000 N206500,
// followed by width and depth in metres.
export const plates=[
  ['wide',-2200,-2100,5000,5000],
  ['windrush',-16000,-8500,14000,14000],
  ['vale',-21000,-1500,12000,12000],
  ['standlake',-13400,2000,3500,2400],
  ['bampton',-20600,2300,2400,2100],
  ['southmoor',-12700,7400,3600,2100],
  ['newbridge',-11100,4400,1400,1200],
  ['wallingford',9000,16500,1500,1500],
  ['woodstock',-7500,-11500,5500,5500],
  ['blenheimwest',-11100,-11200,3200,2800],
  ['blenheimnorth',-8100,-12200,2900,2300],
  ['kidlington',-4500,-7000,5500,5500],
  ['burfordroad',-24900,-3950,2200,900],
  ['swinbrook',-24900,-6750,2200,2800],
  ['asthall',-22700,-6750,2100,3700],
  ['burford',-26700,-6650,1800,2100],
  ['minsterlovell',-20600,-5800,2500,2750],
  ['crawley',-18100,-6100,1900,2150],
  ['woodgreen',-16200,-6100,1900,2150],
  ['hanboroughvale',-8700,-7750,3500,2200],
  ['cassingtonvale',-9050,-5550,3850,2200],
  ['eynshammill',-7410,-4540,450,450],
  ['hanboroughmill',-7390,-7520,400,450],
  ['evenlode',-7250,-8150,650,750],
  ['eynsham',-8550,-3400,1400,1300],
  ['freeland',-11300,-7550,2250,2450],
  ['northleigh',-14050,-7950,2750,2750],
  ['hanborough',-10250,-8300,3000,1100],
  ['churchhanborough',-8700,-6650,700,700],
  ['curbridge',-18100,-2150,2100,1600],
  ['towerhill',-18100,-3950,1800,1800],
  ['witney',-16300,-4250,1800,2100],
  ['ducklington',-16000,-2150,1400,1600],
  ['blenheim',-8050,-10600,2100,2050],
  ['cassbridges',-7150,-3990,1450,900],
  ['worton',-5150,-5320,850,830],
  ['yarnton',-4050,-6250,1500,1500],
  ['cassington',-6200,-4850,1300,1250],
  ['begbroke',-4850,-7860,1250,1200],
  ['abconnection',-350,2010,1750,1250],
  ['boarshill',-2150,3050,3200,4850],
  ['abingdon',-2800,7900,3100,2600],
  ['kidlingtonvillage',-2500,-8900,2700,2400],
  ['kidlingtonstation',-3000,-8800,700,1000],
  ['thrupp',-3300,-9800,900,1000],
  ['bladon',-6600,-8800,1200,1000],
  ['woodeaton',1950,-5950,1100,1300],
  ['elsfield',1500,-4700,2200,2400],
  ['shotover',4400,-800,4250,3450],
  ['garsington',4300,2650,4250,3100],
  ['garsingtonvillage',6220,3740,1720,1590],
  ['shotoverpark',6050,-750,2100,1550],
  ['wheatley',8200,250,1400,1550],
  ['oldheadington',2400,-1900,2400,1800],
  ['foresthill',5350,-2100,3000,2300],
  ['horspath',3950,850,2900,2000],
  ['iffley',1200,800,1400,3200],
  ['cowley',1850,600,2900,3150],
  ['quarry',2950,-1500,2550,2100],
  ['cherwell',150,-1650,2400,2250],
  ['marston',0,-2800,2600,1300],
  ['botley',-3250,-200,2000,1200],
  ['osney',-1300,-300,1100,1200],
  ['wolvercot',-2400,-3700,1350,800],
  ['godstow',-3700,-3100,1400,1200],
  ['summertown',-900,-3600,1400,2000],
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
const valePlates=new Set(['abconnection','boarshill','abingdon','standlake','bampton','southmoor','newbridge','yarnton','cassington','begbroke','worton','cassbridges'])
const woodstockPlates=new Set(['woodstock','blenheimwest','blenheimnorth'])
const burfordPlates=new Set(['burford','curbridge','minsterlovell','swinbrook','asthall','burfordroad'])
const easternPlates=new Set(['wheatley','shotover','garsington','garsingtonvillage','shotoverpark','woodeaton','elsfield','oldheadington','quarry','foresthill','horspath','iffley','cowley'])
const slots=Array.from({length:3},()=>({
  sheet:{value:null},bounds:{value:new T.Vector4()},cherwell:{value:false}
}))
export const mapOpacity={value:0}
const contours={value:0}

// Project the survey at display resolution. A city-sized texture loses
// individual walls and kerbs as soon as the camera approaches a street.
function plotOverlay(camera,footways,trace){
  loadOutlines()
  const canvas=document.createElement('canvas')
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.setAttribute('aria-hidden','true')
  document.getElementById('view').after(canvas)
  const g=canvas.getContext('2d')
  const view=new T.Matrix4(),previous=new T.Matrix4()
  const a=new T.Vector4(),b=new T.Vector4()
  const edges=[]
  for(const [index,[line,width,,sections]] of roads.entries()){
    if(!sections&&!footways.has(streets[index][0]))continue
    const normals=mitres(line)
    for(const side of [-1,1])edges.push(line.map(([x,z],i)=>{
      const r=side*(sections?sections[i].width:width)/2
      return [x+r*normals[i][0],z+r*normals[i][1]]
    }))
  }
  // Split visible lines at the terrain grid and its NE–SW diagonals.
  // A straight chord between endpoints would float over changes of grade.
  const [west,north,step]=extent
  const cuts=[],point=new T.Vector4()
  function crossGrid(start,end){
    for(let v=(Math.floor(Math.min(start,end)/step)+1)*step;v<Math.max(start,end);v+=step)
      cuts.push((v-start)/(end-start))
  }
  let count=-1
  function line(points,closed=false){
    for(let i=closed?0:1;i<points.length;i++){
      const [x,z]=points[i?i-1:points.length-1],[X,Z]=points[i]
      a.set(x,heightAt(x,z),z,1).applyMatrix4(view)
      b.set(X,heightAt(X,Z),Z,1).applyMatrix4(view)
      if(a.w<camera.near&&b.w<camera.near)continue
      if(a.w<camera.near)a.lerp(b,(camera.near-a.w)/(b.w-a.w))
      if(b.w<camera.near)b.lerp(a,(camera.near-b.w)/(a.w-b.w))
      if(a.x>a.w&&b.x>b.w||a.x< -a.w&&b.x< -b.w)continue
      if(a.y>a.w&&b.y>b.w||a.y< -a.w&&b.y< -b.w)continue
      g.moveTo((1+a.x/a.w)*canvas.width/2,(1-a.y/a.w)*canvas.height/2)
      cuts.length=0
      crossGrid(x-west,X-west)
      crossGrid(z-north,Z-north)
      crossGrid(x+z-west-north,X+Z-west-north)
      cuts.sort((u,v)=>u-v)
      for(const t of cuts){
        const u=x+t*(X-x),v=z+t*(Z-z)
        point.set(u,heightAt(u,v),v,1).applyMatrix4(view)
        if(point.w>=camera.near)g.lineTo((1+point.x/point.w)*canvas.width/2,(1-point.y/point.w)*canvas.height/2)
      }
      g.lineTo((1+b.x/b.w)*canvas.width/2,(1-b.y/b.w)*canvas.height/2)
    }
  }
  function draw(){
    camera.updateMatrixWorld()
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const w=Math.round(canvas.clientWidth*devicePixelRatio),h=Math.round(canvas.clientHeight*devicePixelRatio)
    if(view.equals(previous)&&count===outlines.length&&canvas.width===w&&canvas.height===h)return
    previous.copy(view)
    count=outlines.length
    if(canvas.width!==w)canvas.width=w
    if(canvas.height!==h)canvas.height=h
    g.clearRect(0,0,w,h)
    g.lineWidth=1.25*devicePixelRatio
    g.lineCap='round'
    function stroke(color){
      g.strokeStyle=color
      g.stroke()
      g.beginPath()
    }
    g.beginPath()
    for(const poly of outlines)line(poly,true)
    stroke('#bd2117')
    for(const path of edges)line(path)
    stroke('#007952')
    for(const [path] of roads)line(path)
    stroke('#075a96')
    if(trace){
      for(const side of [0,1])line(trace.map(row=>row[side]))
      stroke('#ff8000')
      line(trace.map(row=>row[2]))
      stroke('#c000ac')
    }
  }
  return {draw,remove:()=>canvas.remove()}
}

// Survey rasters are north-up, sampled after street registration.
// Use the same local grid transform as the roads and model footprints.
export function surveyShader(shader){
  Object.assign(shader.uniforms,{mapOpacity,contours})
  let samplers='', layers=''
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
  shader.fragmentShader=samplers+'uniform float mapOpacity,contours;\n'+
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

export function surveyMap(scene,sun,renderer,camera,footways,visitAlignment){
  const $=id=>document.getElementById(id)
  const button=$('survey'),blend=$('blend'),slider=$('mix'),output=$('percent')
  // Draw the actual terrain in isolation at 100%, independent of when
  // a district or moving object enters the scene or changes visibility.
  let plots=false,overlay,trace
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
      // A standalone file served over HTTP can still be receiving the
      // embedded sheets when the user first opens the map.
      if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}))
      const sources=$('sheets').dataset
      for(;;){
        const i=wanted.find(i=>!sheets[i])
        if(i===undefined)break
        const [key,,,width,height]=plates[i]
        const limit=key==='wide'?2048:(key==='vale'||valePlates.has(key)||burfordPlates.has(key)||easternPlates.has(key)||key==='wallingford'||woodstockPlates.has(key)||key==='kidlington'||key==='kidlingtonvillage'||key==='kidlingtonstation'||key==='woodgreen'||key==='crawley'||key==='evenlode'||key==='eynsham'||key==='hanboroughvale'||key==='cassingtonvale'||key==='freeland'||key==='northleigh'||key==='hanborough'||key==='churchhanborough'||key==='towerhill'||key==='witney'||key==='ducklington'||key==='blenheim'||key==='thrupp'||key==='bladon'||key==='southhinksey'||key==='grandpont'||key==='botley'||key==='headington'||key==='wolvercot'||key==='godstow'||key==='summertown'||key==='northward')?4000:key==='college'?3456:2560
        const image=await raster(sources[key],mobile?limit/2:limit,width,height)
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
      if(valePlates.has(key)){
        // At Begbroke two overlapping overview sheets cover the village.
        if(distance<last.y)insets.push({i,distance:distance-1})
      }else if(key==='windrush'||key==='vale'){
        if(x< -5850&&distance<last.y)insets.push({i,distance:distance+1})
      }else if((burfordPlates.has(key)||easternPlates.has(key)||key==='evenlode'||key==='wallingford'||woodstockPlates.has(key)||key==='kidlington'||key==='kidlingtonvillage'||key==='kidlingtonstation'||key==='woodgreen'||key==='crawley'||key==='eynsham'||key==='hanboroughvale'||key==='cassingtonvale'||key==='freeland'||key==='northleigh'||key==='hanborough'||key==='churchhanborough'||key==='towerhill'||key==='witney'||key==='ducklington')&&distance<last.y)insets.push({i,distance})
      else if(key==='botley'&&x-last.y< -2200&&distance<last.y)insets.push({i,distance:0})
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
    const pct=plots?100:Number(slider.value)
    output.value=ready?pct+'%':'Loading…'
    mapOpacity.value=blend.hidden||!ready?0:pct/100
    if(!plots||blend.hidden){
      overlay?.remove()
      overlay=null
    }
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
    }else{
      wanted=[0]
      load()
    }
    button.setAttribute('aria-pressed',String(!blend.hidden))
    update()
  }
  function showPlots(active){
    plots=active
    $('plots').setAttribute('aria-pressed',String(active))
    slider.disabled=active
    if(active){slider.dataset.previous=slider.value;slider.value=100}
    else slider.value=slider.dataset.previous
    update()
  }
  $('plots').onclick=()=>{
    showPlots(!plots)
    if(plots)$('plan').click()
  }
  if(new URLSearchParams(location.search).has('alignment')){
    const file=document.createElement('input'),sites=document.createElement('select')
    const note=document.createElement('p')
    file.type='file'
    file.accept='.json'
    file.setAttribute('aria-label','Load alignment report')
    sites.setAttribute('aria-label','Alignment sites')
    sites.style.maxWidth='100%'
    sites.hidden=true
    note.textContent='Load an alignment report to review inferred OS kerbs.'
    blend.append(note,file,sites)
    file.onchange=async()=>{
      if(!file.files.length)return
      sites.hidden=true
      overlay?.remove()
      overlay=trace=null
      try{
        const {issues}=JSON.parse(await file.files[0].text())
        const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
        if(!issues.every(r=>point(r.at)&&Array.isArray(r.trace)&&r.trace.length>=3&&
            r.trace.every(row=>Array.isArray(row)&&row.length===3&&row.every(point))))throw Error()
        sites.replaceChildren(...issues.map((r,i)=>new Option((i+1)+'. '+r.score+' · '+r.near,i)))
        sites.onchange=()=>{
          const r=issues[sites.selectedIndex]
          trace=r.trace.map(row=>row.map(p=>world(...p)))
          overlay?.remove()
          overlay=null
          if(!plots)showPlots(true)
          visitAlignment(...world(...r.at))
          note.textContent='Orange OS kerbs · Magenta midpoint · '+r.reasons.join(', ')
        }
        sites.hidden=!issues.length
        if(issues.length)sites.onchange()
        else note.textContent='No alignment findings.'
      }catch{
        note.textContent='Could not read the alignment report.'
      }
    }
  }
  slider.oninput=update
  $('lines').onclick=()=>{
    contours.value=1-contours.value
    $('lines').setAttribute('aria-pressed',String(!!contours.value))
  }
  let lastHeading,lastTilt
  return (pos,yaw,pitch,focus)=>{
    if(blend.hidden)return
    if(plots&&mapOpacity.value===1){
      overlay??=plotOverlay(camera,footways,trace)
      overlay.draw()
    }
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
