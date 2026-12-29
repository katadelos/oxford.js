import {loadOutlines} from '../core/districts.js'
import {raster} from '../core/raster.js'
import {profile} from '../engine/profile.js'
import {mitres} from '../survey/streetProfile.js'
import {extent} from '../data/heights.js'
import {heightAt} from '../landscape/terrain.js'
import {outlines,roads,streets} from '../survey/plan.js'
import * as T from 'three'
import {plates} from '../survey/plates.js'
import {slots,contours,mapOpacity} from '../lighting/surveyShader.js'
import {grid,angle,world} from '../survey/southRoads.js'

const valePlates=new Set(['abconnection','boarshill','abingdon','standlake','bampton','southmoor','newbridge','yarnton','cassington','begbroke','worton','cassbridges'])
const northernPlates=new Set(['wychwood','leafield','ramsden','woodstock','blenheimwest','blenheimnorth'])
const burfordPlates=new Set(['burford','curbridge','minsterlovell','swinbrook','asthall','burfordroad','broadwell','tadpole'])
const easternPlates=new Set(['wheatley','shotover','garsington','garsingtonvillage','shotoverpark','woodeaton','elsfield','oldheadington','quarry','foresthill','horspath','iffley','cowley'])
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
      if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}))
      const sources=$('sheets').dataset
      for(;;){
        const i=wanted.find(i=>!sheets[i])
        if(i===undefined)break
        const [key,,,width,height]=plates[i]
        const limit=key==='wide'?2048:(key==='vale'||key==='berkshire'||valePlates.has(key)||burfordPlates.has(key)||easternPlates.has(key)||key==='wallingford'||northernPlates.has(key)||key==='kidlington'||key==='kidlingtonvillage'||key==='kidlingtonstation'||key==='woodgreen'||key==='crawley'||key==='evenlode'||key==='eynsham'||key==='hanboroughvale'||key==='cassingtonvale'||key==='freeland'||key==='northleigh'||key==='hanborough'||key==='churchhanborough'||key==='towerhill'||key==='witney'||key==='ducklington'||key==='blenheim'||key==='thrupp'||key==='bladon'||key==='southhinksey'||key==='grandpont'||key==='botley'||key==='headington'||key==='wolvercot'||key==='godstow'||key==='summertown'||key==='northward')?4000:key==='college'?3456:2560
        const image=await raster(sources[key],profile.compact?limit/2:limit,width,height)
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
      }else if(key==='berkshire'){
        if((x< -2200||z>2900)&&distance<last.y)insets.push({i,distance:distance+.5})
      }else if(key==='windrush'||key==='vale'){
        if(x< -5850&&distance<last.y)insets.push({i,distance:distance+1})
      }else if((burfordPlates.has(key)||easternPlates.has(key)||key==='evenlode'||key==='wallingford'||northernPlates.has(key)||key==='kidlington'||key==='kidlingtonvillage'||key==='kidlingtonstation'||key==='woodgreen'||key==='crawley'||key==='eynsham'||key==='hanboroughvale'||key==='cassingtonvale'||key==='freeland'||key==='northleigh'||key==='hanborough'||key==='churchhanborough'||key==='towerhill'||key==='witney'||key==='ducklington')&&distance<last.y)insets.push({i,distance})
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
