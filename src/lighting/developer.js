import * as T from 'three'

const {degToRad,radToDeg,lerp,smoothstep}=T.MathUtils
const latitude=degToRad(51.75)
const pad=n=>String(n).padStart(2,'0')

// Local solar time, with noon due south. The season selects a representative
// solar declination independently of the simulation's historical date.
function path(minutes,declination,sun){
  const hour=degToRad(minutes*.25-180)
  const east=-Math.cos(declination)*Math.sin(hour)
  const south=Math.sin(latitude)*Math.cos(declination)*Math.cos(hour)-Math.cos(latitude)*Math.sin(declination)
  const up=Math.cos(latitude)*Math.cos(declination)*Math.cos(hour)+Math.sin(latitude)*Math.sin(declination)
  sun.altitude=radToDeg(Math.asin(up))
  sun.bearing=180-radToDeg(Math.atan2(east,south))
}

const colours=['tint','sky','bounce','top','rim']
const fields=['grey','beam','fill','density','haze','cloud']
function blend(out,from,to,t){
  for(const name of fields)out[name]=lerp(from[name],to[name],t)
}

export function developerTools(times,skies,presets,restore){
  const panel=document.getElementById('developer')
  if(!panel)return
  const get=id=>panel.querySelector('#'+id)
  const enabled=get('overrideSky'),controls=get('skyControls'),play=get('playDay'),duration=get('dayLength')
  const clock=get('solarTime'),season=get('sunPath'),bearing=get('bearing'),altitude=get('altitude')
  const cloud=get('cloudCover'),haze=get('skyHaze'),type=get('precipitation'),amount=get('precipitationRate')
  const sun={},light={},sky={},state={light,sky}
  const keys=[[-12,'Night'],[-5,'Twilight'],[7,'Sunset'],[22,'Morning'],[45,'Afternoon'],[61,'Midday']]
  for(const key of colours)light[key]=new T.Color()
  let minutes=clock.valueAsNumber,playing=false,manual=false,changed=true,scrubbing=false
  let front=0,rate=0,idle=0
  function run(value){
    playing=value
    scrubbing=false
    play.textContent=value?'Pause':'Play day'
    play.setAttribute('aria-pressed',String(value))
    if(value)manual=false
    changed=true
  }
  function show(slider,text){
    if(slider.previousElementSibling.textContent===text)return
    slider.previousElementSibling.textContent=text
    slider.setAttribute('aria-valuetext',text)
  }
  function refresh(){
    if(!manual){
      path(minutes,degToRad(Number(season.value)),sun)
      clock.valueAsNumber=Math.floor(minutes+1e-8)%1440
      bearing.valueAsNumber=sun.bearing
      altitude.valueAsNumber=sun.altitude
    }else{
      sun.bearing=bearing.valueAsNumber
      sun.altitude=altitude.valueAsNumber
    }
    const minute=clock.valueAsNumber
    show(clock,manual?'Manual':pad(Math.floor(minute/60))+':'+pad(minute%60))
    show(bearing,bearing.value+'°')
    show(altitude,altitude.value+'°')
    for(const input of [cloud,haze,amount])show(input,input.value+'%')
  }
  panel.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()})
  enabled.onchange=()=>{
    for(const input of presets)input.disabled=enabled.checked
    controls.hidden=!enabled.checked
    run(false)
    if(!enabled.checked)restore()
    else{
      refresh()
      panel.scrollIntoView({block:'start'})
    }
  }
  play.onclick=()=>run(!playing)
  controls.oninput=e=>{
    const input=e.target
    if(input===clock||input===season){
      manual=false
      if(input===clock){
        run(false)
        minutes=clock.valueAsNumber
      }
    }else if(input===bearing||input===altitude){
      run(false)
      manual=true
    }
    scrubbing=input===clock||input===bearing||input===altitude
    idle=0
    refresh()
    changed=true
  }
  controls.onchange=()=>{
    scrubbing=false
    changed=true
  }
  function sample(){
    const h=sun.altitude
    let i=1
    while(i<keys.length-1&&h>keys[i][0])i++
    const [low,a]=keys[i-1],[high,b]=keys[i]
    const t=smoothstep(h,low,high),from=times[a],to=times[b]
    for(const key of colours)light[key].lerpColors(from[key],to[key],t)
    light.power=lerp(from.power,to.power,t)
    light.fill=lerp(from.fill,to.fill,t)
    state.night=1-smoothstep(h,-12,-5)
    state.late=(1-state.night)*(1-smoothstep(h,-5,7))
    state.dusk=1-.72*smoothstep(h,-5,7)-.28*smoothstep(h,7,22)
    state.period=h< -8?'Night':h<0?'Twilight':h<12?'Sunset':sun.bearing<148?'Morning':sun.bearing>212?'Afternoon':'Midday'
    // Move the light to the opposite horizon while both discs are hidden.
    // At night it stands in for a full moon.
    light.bearing=sun.bearing+180*smoothstep(-h,5,9)
    light.altitude=h>=-5?h:-10-h
    const c=cloud.valueAsNumber/100,m=haze.valueAsNumber/100
    if(c<.46)blend(sky,skies.Clear,skies.Scattered,c/.46)
    else blend(sky,skies.Scattered,skies.Overcast,(c-.46)/.54)
    sky.cloud=c
    sky.haze=m
    sky.density=lerp(sky.density,skies.Mist.density,m*m)
    // Close the sky before redirecting the shadow projection to shield
    // precipitation. At the handover both directional beams are dark.
    const deck=smoothstep(front,0,.5)
    blend(sky,sky,skies.Overcast,deck)
    blend(sky,sky,skies[type.value],rate)
    sky.beam*=front<=.5?1-deck:smoothstep(front,.5,1)
    state.mist=smoothstep(m,.77,.95)*(1-deck)
    state.snow=type.value==='Snow'?rate:0
    state.wet=type.value==='Snow'?0:rate
    state.storm=type.value==='Thunderstorm'?rate:0
  }
  return dt=>{
    if(!enabled.checked)return
    const target=amount.valueAsNumber/100
    if(!changed&&!playing&&!scrubbing&&rate===target&&front===Number(target>0))return
    idle+=dt
    if(idle>=.16)scrubbing=false
    const step=dt*3
    if(target>0)front=Math.min(1,front+step)
    else front=Math.max(0,front-step)
    const falling=smoothstep(front,.5,1)
    rate=Math.min(falling,T.MathUtils.clamp(target*falling,rate-step,rate+step))
    if(playing)minutes=(minutes+1440*dt/Number(duration.value))%1440
    refresh()
    sample()
    state.playing=playing||scrubbing
    changed=false
    return state
  }
}
