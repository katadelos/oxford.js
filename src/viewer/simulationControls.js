import {downloadSession} from '../engine/simulation/bridge.js'
import {Bits,Command,Entity,Event as SimEvent,FlightAction,Kind,VehicleAction,WalkSpeed} from '../engine/simulation/protocol.js'
import {cabTypes} from '../activity/cabSeats.js'
import {touchControls} from './touch.js'
import {world,grid,angle} from '../survey/southRoads.js'
import {mertonAircraft} from '../survey/southPlaces.js'

const tramDestinations=['Cowley Road','Railway Stations','New Hinksey','Banbury Road']
const places=[
  ['Carfax',333,323],['Broad Street',356,57.8],['Cornmarket',285.25,176.99],
  ['Oxford station',-559.906,101.095],['High Street',745,238],
  ['Magdalen Bridge',1090,341],['Radcliffe Square',545,177],
  ['Merton aircraft',mertonAircraft[0],mertonAircraft[1]+3.4]
]
const clock=n=>String(n).padStart(2,'0')
const hhmm=minute=>clock(Math.floor(minute/60))+':'+clock(minute%60)
const $=id=>document.getElementById(id)

export function simulationControls(sim,nav,visit,metadata,maps,roofs,photograph){
  const style=document.createElement('style')
  style.textContent=`
    #sessions{width:min(28rem,calc(100vw - 24px));position:fixed;z-index:4;top:calc(var(--top) + 55px);left:50%;transform:translateX(-50%);padding:12px 16px;max-height:calc(100dvh - 100px);overflow:auto}
    #sessions label,#sessions div{display:flex;align-items:center;gap:6px;justify-content:space-between;margin:6px 0;flex-wrap:wrap}
    #sessions div button{flex:1 1 auto}
    #sessions button,#sessions select,#rate{border:1px solid #ffffff30;border-radius:7px;min-height:36px;padding:4px 8px}
    #sessions select{max-width:70%}
    #sessions output{display:block;white-space:normal;padding-top:8px}
    #clock{font:500 16px/1.3 ui-monospace,monospace;letter-spacing:.03em;padding:0 8px}
    #cityClock{display:block;padding:4px 6px}
    #cityClock [hidden]{display:none}
    #cityClock label{padding-inline:0}
    #clockTarget{color:var(--gold);font-variant-numeric:tabular-nums}
    #cityTime{width:100%;margin:0;height:30px;cursor:pointer;accent-color:var(--gold)}
    #cityClock small{display:block;white-space:normal;line-height:1.4;padding-bottom:6px}
    #cityClock progress{width:100%;accent-color:var(--gold)}
    #cityClock button{color:var(--gold)}
    #sessions details{border-top:1px solid #ffffff26;padding:7px 0}
    #sessions summary{cursor:pointer;line-height:1.8}
    #sessions output{line-height:1.4;overflow-wrap:anywhere}
    #sessions input[type=number]{width:140px}
    #sessions .move button{touch-action:none;user-select:none}
    #sessions button:disabled{opacity:.5}
    #sessions[hidden],#sessions [hidden],.mobile .compact #sessionMenu{display:none}
    #sessionMenu{color:var(--gold)}
    #sessionMenu svg{display:none}
    .mobile #sessions{top:auto;bottom:var(--above-bar)}
    @media(max-width:760px){#sessionMenu svg{display:block}#sessionMenu span{display:none}}
    @media(max-width:440px){.mobile #atlasButton span,.mobile #snapshot{display:none}}
    nav button{min-height:36px}
  `
  document.head.append(style)
  const bar=document.querySelector('nav')
  const canvas=$('view'),splash=$('loading'),camera=nav.controls.object
  const hint=document.querySelector('footer small')
  $('more').insertAdjacentHTML('beforebegin',`
    <button id="sessionMenu" aria-controls="sessions" aria-expanded="false" aria-label="City and time">
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg><span>City &amp; time</span></button>`)
  const panel=document.createElement('section')
  panel.id='sessions';panel.className='panel';panel.hidden=true
  panel.innerHTML=`
    <div>
    <time id="clock"></time>
    <select id="rate" aria-label="Playback">
      <option value="0">Pause</option><option value="1" selected>1×</option>
      <option value="2">2×</option><option value="4">4×</option><option value="8">8×</option>
      <option value="max">Max</option>
    </select></div>
    <label>Location <select id="place"></select></label>
    <div><button id="visit">Look here</button><button id="join">Walk here</button></div>
    <label>Follow player <input type="checkbox" id="followPlayer"></label>
    <label>Wait for <select id="condition">
      <option value="${SimEvent.TRAIN_ARRIVED}">Train arrival</option>
      <option value="${SimEvent.GATE_OPEN}">Crossing opens</option>
      <option value="${SimEvent.LOCK_FINISHED}">Lock operation</option>
      <option value="${SimEvent.CAB_READY}">Cab pickup</option>
      <option value="${SimEvent.CAB_ARRIVED}">Cab arrival</option>
      <option value="${SimEvent.MOTOR_ARRIVED}">Motor arrival</option>
      <option value="${SimEvent.LANDED}">Aircraft landing</option>
      <option value="${SimEvent.BOARDED}">Boarding</option>
      <option value="${SimEvent.CART_CLEAR}">Cart clears crossing</option>
      <option value="${SimEvent.CLOCK_IN}">Cooper’s clock-in</option>
      <option value="${SimEvent.CLOCK_OUT}">Cooper’s clock-out</option>
      <option value="${SimEvent.ORDER_COLLECTED}">Cooper’s order collected</option>
      <option value="${SimEvent.ORDER_HOME}">Cooper’s order reaches home</option>
    </select></label>
    <div><button id="wait">Wait</button><button id="stopWaiting" disabled>Stop waiting</button></div>
    <details><summary>Travel</summary>
    <div class="move"><button data-key="A" aria-label="Left">←</button><button data-key="W" aria-label="Forward">↑</button><button data-key="S" aria-label="Back">↓</button><button data-key="D" aria-label="Right">→</button></div>
    <label>Carriage <select id="carriage"><option value="0">Any cab</option></select></label>
    <div><button id="hailCab">Hail cab</button><button id="book">Ride to location</button>
    <button id="rideTrain">Board train</button><button id="leave">Alight</button></div>
    <label>Ride motion <input type="range" id="rideMotion" min="0" max="1" step=".05" value="1"></label>
    <label>Vehicle <select id="motorModel"></select></label>
    <div><button id="motorDrive">Drive here</button><button id="chauffeur">Chauffeur</button><button id="halt">Brake</button></div>
    <div id="pilotKeys" hidden><button data-key="Q">Descend (Q)</button><button data-key="E">Climb (E)</button></div>
    <div><button id="flyTo">Fly to location</button><button id="touchDown">Land</button><button id="cancelCab">Cancel cab</button></div>
    </details>
    <details><summary>Canal locks</summary>
    <label>Lock <select id="chamber"></select></label>
    <div><button id="lockAuto">Automatic</button><button id="lockManual">Manual</button></div>
    <div><button id="topGate">Head gate</button><button id="bottomGate">Tail gate</button><button id="fill">Fill</button><button id="empty">Empty</button></div>
    </details>

    <div><button id="download">Save session</button><button id="upload">Open session</button>
    <input id="file" type="file" accept=".oxsession" hidden></div>
    <details><summary>Traffic</summary>
    <div><button id="inspectTraffic">Inspect traffic</button></div>
    <section id="trafficDetail" hidden>
      <label>Incident <select id="trafficIncident"></select></label>
      <output id="trafficCause"></output>
      <section id="trafficApproach" hidden>
        <label>Approach <input id="trafficTick" type="range" min="0" step="1"></label>
        <output id="trafficReading"></output>
      </section>
      <div><button id="visitIncident">Visit street</button><button id="captureIncident">Save incident</button></div>
    </section>
    <output id="trafficCount" aria-live="polite"></output>
    </details>
    <details><summary>Branch a session</summary>
    <label>At tick <input id="branchTick" type="number" step="1" min="0" required></label>
    <div><button id="branch">Open file at tick</button></div>
    </details>
    <output id="message" aria-live="polite">Walk with W A S D or the arrow buttons. Pick a location before choosing a destination.</output>`
  document.body.append(panel)
  const lighting=$('time').closest('label')
  lighting.firstChild.textContent='Lighting preview'
  const cityClock=document.createElement('section')
  cityClock.id='cityClock'
  cityClock.innerHTML=`
    <label for="cityTime">Simulation time <span id="clockTarget"></span></label>
    <input type="range" id="cityTime" min="0" max="1439" step="1" aria-describedby="jumpHint">
    <small id="jumpHint">Release to start a new timeline and pause. Save first to keep this run.</small>
    <progress id="seeking" aria-label="Setting simulation time" hidden></progress>
    <button id="resumeClock" hidden>Resume at 1×</button>
    <label>Follow city light <input type="checkbox" id="followLight" role="switch" checked></label>`
  lighting.before(cityClock)
  const message=s=>$('message').textContent=s
  const action=fn=>async e=>{try{await fn(e)}catch(error){message(error.message)}}
  const button=(id,fn)=>{$(id).onclick=action(fn)}
  const command=(verb,fields={})=>sim.enqueue({verb,...fields})
  button('sessionMenu',()=>{
    options(false)
    if(panel.hidden)release()
    panel.hidden=!panel.hidden
    if(panel.hidden)lighting.before(cityClock)
    else panel.firstElementChild.after(cityClock)
    $('sessionMenu').setAttribute('aria-expanded',String(!panel.hidden))
  })
  const shutter=$('snapshot'),photoStatus=$('photoStatus')
  let requested=false,clearPhotoStatus
  shutter.onclick=()=>{
    options(false)
    canvas.focus()
    clearTimeout(clearPhotoStatus)
    photoStatus.textContent='Taking photograph…'
    shutter.disabled=requested=true
  }
  async function savePhoto(){
    requested=false
    try{
      const blob=await photograph()
      const link=document.createElement('a')
      link.download='Oxford-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.png'
      link.href=URL.createObjectURL(blob)
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),60000)
      photoStatus.textContent='Photograph saved'
    }catch(error){
      console.error(error)
      photoStatus.textContent='Could not save photograph'
    }finally{
      shutter.disabled=false
      clearPhotoStatus=setTimeout(()=>{photoStatus.textContent=''},2400)
    }
  }
  const toolbar=bar,more=$('more')
  function options(open){
    if(open)release()
    if(open&&!$('blend').hidden)$('survey').click()
    toolbar.classList.toggle('open',open)
    more.setAttribute('aria-expanded',String(open))
  }
  more.onclick=()=>options(!toolbar.classList.contains('open'))
  const barToggle=$('barToggle'),fullscreen=$('fullscreen'),fullscreenError=$('fullscreenError')
  function compactBar(compact){
    options(false)
    toolbar.classList.toggle('compact',compact)
    barToggle.title=barToggle.ariaLabel=compact?'Expand toolbar':'Collapse toolbar'
    barToggle.setAttribute('aria-expanded',String(!compact))
    if(compact)$('atlasButton').after(fullscreen)
    else $('survey').before(fullscreen)
  }
  barToggle.onclick=()=>compactBar(!toolbar.classList.contains('compact'))
  function fullscreenState(){
    const label=document.fullscreenElement?'Exit fullscreen':'Fullscreen'
    fullscreen.title=fullscreen.ariaLabel=label
    fullscreen.querySelector('span').textContent=label
    fullscreen.hidden=!document.fullscreenEnabled
  }
  fullscreenState()
  document.addEventListener('fullscreenchange',fullscreenState)
  fullscreen.onclick=async()=>{
    fullscreenError.hidden=true
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      options(false)
      canvas.focus()
    }catch{
      compactBar(false)
      options(true)
      fullscreenError.textContent='This browser blocked the fullscreen change.'
      fullscreenError.hidden=false
    }
  }
  addEventListener('pointerdown',e=>{
    if(toolbar.classList.contains('open')&&!e.target.closest('#tools,#more'))options(false)
  })
  $('survey').addEventListener('click',()=>{
    options(false)
  })
  function takePhoto(){
    if(!requested)return false
    savePhoto()
    return true
  }
  function layout(){
    document.body.classList.toggle('mobile',!!getComputedStyle(document.body).getPropertyValue('--mobile'))
    if(innerWidth<=520)$('tools').prepend($('fly'),$('train'))
    else $('sessionMenu').before($('fly'),$('train'))
  }
  layout()
  addEventListener('resize',layout)
  function closePanels(){
    options(false)
    if(!panel.hidden)$('sessionMenu').click()
  }
  addEventListener('pointerdown',e=>{
    if(!panel.hidden&&!e.target.closest('#sessions,#sessionMenu'))closePanels()
  })
  button('mainMenu',()=>{closePanels();release();$('resume').hidden=false;splash.menu()})
  button('resume',()=>{splash.close();canvas.focus()})
  button('atlasButton',()=>{closePanels();release();maps.showMap()})
  button('train',()=>visit(maps.stationView,'railway'))
  function land(){
    release()
    return command(Command.LAND)
  }
  button('fly',()=>{
    if(flying)return land()
    release()
    if(aboard===Entity.AIRCRAFT){$('followPlayer').checked=true;return}
    return visit(['Flight',camera.position.x,camera.position.z,0,5],'fly')
  })
  button('viewpoint',()=>{outside=!outside})
  button('mode',async()=>{
    closePanels()
    if($('followPlayer').checked){
      release()
      $('followPlayer').checked=false
    }else{
      await maps.walkHere()
      $('followPlayer').checked=true
    }
    canvas.focus()
  })
  let flightLens=0,boom=1
  function zoom(factor){
    if(!flying)return nav.zoom(factor)
    flightLens=Math.min(100,Math.max(30,camera.fov*factor))
  }
  button('north',()=>{if(flying)yaw=angle;else nav.north(false)})
  button('closer',()=>zoom(.7))
  button('farther',()=>zoom(1/.7))
  for(const [i,[name]] of places.entries())$('place').add(new Option(name,i))
  const selected=()=>places[Number($('place').value)]
  const point=()=>({x:Math.round(selected()[1]*1000),z:Math.round(selected()[2]*1000)})
  async function observe(){
    const [name,a,b]=selected()
    await visit([name,...world(a,b),0,5])
  }
  button('visit',async()=>{$('followPlayer').checked=false;await observe()})
  button('join',async()=>{
    await command(Command.RELOCATE,point())
    await observe()
    $('followPlayer').checked=true
    $('view').focus()
  })
  for(const [i,spec] of Object.values(cabTypes).entries())$('carriage').add(new Option(spec.name,i+1))
  button('hailCab',()=>command(Command.HAIL,{value:Number($('carriage').value)}))
  button('book',()=>command(Command.BOOK,point()))
  button('rideTrain',async()=>{
    const p=await sim.inspect(Entity.PLAYER)
    if(!p)return message('Choose Walk here on the station platform first.')
    for(const i of metadata.trains){
      const train=await sim.inspect(Entity.TRAIN+i),door=train.platform
      if(door&&Math.hypot(p.x-door.x,p.z-door.z)<=3200)return command(Command.BOARD,{target:train.id})
    }
    message('Move to the open doorway of a waiting train.')
  })
  button('leave',()=>command(Command.ALIGHT))
  button('cancelCab',()=>command(Command.CANCEL))
  for(const [i,id] of metadata.garage.entries())$('motorModel').add(new Option(metadata.vehicles[id],i+1))
  button('motorDrive',async()=>{
    const value=Number($('motorModel').value)
    await observe()
    await command(Command.DRIVE,{...point(),value})
    $('followPlayer').checked=true
    closePanels()
    canvas.focus()
  })
  let stop
  button('boardTram',async()=>{
    if(!stop)return
    const target=stop.id
    closePanels()
    release()
    if(!$('followPlayer').checked){
      const [east,south]=grid(camera.position.x,camera.position.z)
      await command(Command.RELOCATE,{x:Math.round(east*1000),z:Math.round(south*1000)})
    }
    await command(Command.BOARD,{target})
    $('followPlayer').checked=true
    canvas.focus()
  })
  button('tramStop',()=>command(Command.ALIGHT))
  button('drive',()=>command(Command.DRIVE))
  button('motorExit',()=>command(Command.ALIGHT))
  let controls=0
  const gears=[...document.querySelectorAll('#shiftControls [data-gear]')]
  const toolKeys={KeyH:'soundHorn',KeyL:'lampSwitch',KeyV:'manualMode',KeyK:'startEngine',
    KeyJ:'clutchPedal',BracketLeft:'signalLeft',BracketRight:'signalRight'}
  const gear=value=>command(Command.GEAR,{value})
  const signal=value=>command(Command.SIGNAL,{value:Bits.signal(controls)===value?0:value})
  button('driveTools',()=>{
    const panel=$('drivePanel')
    panel.hidden=!panel.hidden
    $('driveTools').setAttribute('aria-expanded',String(!panel.hidden))
    canvas.focus()
  })
  button('lampSwitch',()=>command(Command.LAMPS))
  button('soundHorn',()=>command(Command.HORN))
  button('signalLeft',()=>signal(-1))
  button('signalRight',()=>signal(1))
  button('startEngine',()=>command(Command.CRANK))
  button('serviceMotor',()=>command(Command.SERVICE))
  button('manualMode',()=>gear(Bits.manualGears(controls)?-2:-3))
  button('clutchPedal',()=>command(Command.CLUTCH,{value:1-Bits.clutch(controls)}))
  for(const b of gears)b.onclick=action(()=>gear(Number(b.dataset.gear)))
  function instruments(vehicle){
    const {power,speed}=vehicle
    controls=vehicle.controls
    const motor=mount.gears>0,manual=!!Bits.manualGears(controls)
    const gear=Bits.gear(power),rpm=Bits.rpm(power),heat=Bits.heat(controls)
    const ford=Bits.ford(controls),clutch=!!Bits.clutch(controls)
    const stopped=!speed,crank=Bits.crank(controls),wear=Bits.wear(controls)
    const state=motor?(crank?'Cranking':!rpm?'Stopped':(gear<0?'R':gear||'N')+' · '+Math.round(rpm/10)*10+' rpm'):
      (speed<0?'Rein-back':!speed?'Standing':Math.abs(speed)<2200?'Walk':'Trot')
    const hint=motor?(heat>100?' · Hot':clutch?' · Clutch in':''):Bits.alert(controls)>40?' · Alert':wear>70?' · Tired':''
    // Keyboard shortcuts use the same buttons, even with the panel closed.
    $('manualMode').disabled=automatic||!manual&&!stopped
    $('startEngine').disabled=!manual||!stopped||!!rpm||!!crank||heat>=112||!!gear&&!clutch
    $('clutchPedal').disabled=!manual
    if(!$('drivePanel').hidden){
      const pressed=(el,on)=>el.setAttribute('aria-pressed',String(!!on))
      pressed($('lampSwitch'),Bits.lamp(controls))
      pressed($('signalLeft'),Bits.signal(controls)===-1)
      pressed($('signalRight'),Bits.signal(controls)===1)
      $('soundHorn').hidden=!motor
      $('engineControls').hidden=!motor||automatic
      $('shiftControls').hidden=!manual||automatic
      $('manualMode').textContent=manual?'Assisted':'Manual start'
      $('startEngine').hidden=!manual
      $('serviceMotor').disabled=!stopped
      pressed($('clutchPedal'),clutch)
      $('clutchPedal').textContent=clutch?'Engage':'Disengage'
      for(const b of gears){
        const n=Number(b.dataset.gear)
        b.hidden=n>mount.gears
        b.disabled=!ford&&!clutch
        pressed(b,n===gear)
        if(n>0)b.textContent=ford?(n===1?'Low':'High'):String(n)
      }
      const advice=!manual?'':crank?' · Turning over':!rpm?' · Crank in neutral':
        !ford&&!clutch?' · Disengage to shift':clutch?' · Select a gear, then engage':' · Select a pedal'
      $('driveState').textContent=motor?heat+' °C · '+wear+'% wear'+advice:
        Math.round(100*Bits.effort(power)/127)+'% '+(Bits.holding(power)?'restraint':'pull')+' · '+wear+'% fatigue'
    }
    return metadata.vehicles[vehicle.flags]+' · '+(speed*.00223694).toFixed(1)+' mph · '+state+hint
  }
  button('motorView',()=>{outside=!outside;canvas.focus()})
  button('motorPilot',()=>{
    if(automatic)return command(Command.BRAKE)
    release()
    maps.chauffeur()
  })
  button('chauffeur',()=>command(Command.CHAUFFEUR,point()))
  button('halt',()=>command(Command.BRAKE))
  button('flyTo',()=>{release();return command(Command.FLY,point())})
  button('touchDown',land)
  for(const [i,name] of metadata.locks.entries())$('chamber').add(new Option(name,Entity.LOCK+i))
  const lock=(verb,value=0)=>command(verb,{target:Number($('chamber').value),value})
  button('lockAuto',()=>lock(Command.LOCK_AUTO))
  button('lockManual',()=>lock(Command.LOCK_MANUAL))
  for(const [i,id] of ['topGate','bottomGate','fill','empty'].entries())button(id,()=>lock(Command.LOCK,i))
  const touch=touchControls(),keys=new Set()
  const turnSpeed=$('turnSpeed'),walkMotion=$('walkMotion')
  const field=$('fieldOfView'),dot=$('showDot'),blur=$('drivingBlur')
  for(let f=45;f<=90;f+=5)field.add(new Option(f+'°',f))
  field.onchange=()=>{flightLens=0;nav.controls.fieldOfView=Number(field.value)}
  field.onchange()
  dot.onchange=()=>$('centreDot').hidden=!dot.checked
  dot.onchange()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let preference
  function applyMotion(){
    walkMotion.disabled=blur.disabled=reduced.matches
    if(reduced.matches){
      preference=[walkMotion.value,blur.checked]
      walkMotion.value='0'
      blur.checked=false
    }else if(preference){
      ;[walkMotion.value,blur.checked]=preference
    }
  }
  reduced.addEventListener('change',applyMotion)
  applyMotion()
  turnSpeed.onchange=()=>nav.controls.speed=Number(turnSpeed.value)
  turnSpeed.onchange()
  const scales=[.01,.02,.05,.1,.2,.25,.5,1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000]
  let driving=false,automatic=false,flying=false,canPilot=false,firstPerson=false,outside=false,coveredSeat=false,mode
  let yaw=0,pitch=0,heading=0,lastBearing=0,lastMotion='',drag,mount,aboard,boarding=false
  const clamp=value=>Math.max(-1,Math.min(1,value))
  let walkX=0,walkZ=0
  const driveView={speed:0,bearing:0,outside:false}
  function follow(poses,t,dt){
    const p=poses.find(p=>p.kind===Kind.PLAYER)
    const vehicle=p?.parent?poses.find(q=>q.id===p.parent):null
    const watching=p&&$('followPlayer').checked
    driving=watching&&vehicle?.kind===Kind.MOTOR
    driveView.speed=0
    flying=watching&&vehicle?.kind===Kind.AIRCRAFT
    canPilot=flying&&[FlightAction.CLIMB,FlightAction.CRUISE,FlightAction.HOVER,FlightAction.PILOT].includes(vehicle.action)
    const bearing=vehicle?Math.PI-vehicle.heading+angle:0
    automatic=driving&&vehicle.action===VehicleAction.CHAUFFEUR
    const next=!watching?'orbit':flying?'flight':driving?'drive':vehicle?'ride':'walk'
    const tram=watching&&vehicle?.kind===Kind.TRAM
    const entering=watching&&p.action===VehicleAction.BOARDING
    const stairs=tram&&(entering||p.action===VehicleAction.ALIGHTING)
    const takeSeat=tram&&boarding&&!entering
    const leaving=tram&&p.action===VehicleAction.ALIGHTING
    const changed=mode!==next||aboard!==vehicle?.id||entering&&!boarding
    if(!changed&&flying&&vehicle.continuous&&
      (vehicle.action===FlightAction.CLIMB||vehicle.action===FlightAction.CRUISE)){
      const change=bearing-lastBearing
      yaw+=Math.atan2(Math.sin(change),Math.cos(change))
    }
    lastBearing=bearing
    mount=driving?metadata.mounts[vehicle.flags]:null
    if(changed)outside=!!(watching&&vehicle)&&(!tram||stairs)
    if(takeSeat){outside=false;yaw=.22;pitch=-.16}
    if(leaving&&!outside){outside=true;yaw=.58;pitch=-.16}
    aboard=vehicle?.id
    boarding=entering
    const nearby=watching&&!vehicle&&poses.find(q=>q.kind===Kind.MOTOR&&!q.speed&&metadata.garage.includes(q.flags)
      &&Math.hypot(p.x-q.x,p.z-q.z)<5500)
    const eye=camera.position,target=nav.controls.target
    stop=null
    if(!vehicle&&!nearby){
      const [e,s]=watching?[p.x/1000,p.z/1000]:grid(eye.x,eye.z)
      const floor=watching?p.y/1000:eye.y-1.65
      let best=9.75
      for(const q of poses){
        if(q.kind!==Kind.TRAM||q.speed||Math.abs(floor-q.y/1000)>.94)continue
        const d=Math.hypot(e-q.x/1000,s-q.z/1000)
        if(d<best){best=d;stop=q}
      }
    }
    function show(id,on){
      const element=$(id)
      if(element.hidden===!!on)element.hidden=!on
    }
    function label(id,text){
      if($(id).textContent!==text)$(id).textContent=text
    }
    show('motor',driving||nearby||stop||tram)
    show('drive',nearby)
    show('boardTram',stop)
    show('tramStop',tram&&!stairs)
    show('motorView',driving||tram&&!stairs)
    show('motorGear',driving||tram)
    show('driveTools',driving&&!entering)
    if(changed){
      $('drivePanel').hidden=true
      $('driveTools').setAttribute('aria-expanded','false')
    }
    for(const id of ['motorBrake','motorExit','motorPilot'])show(id,driving)
    if(nearby)label('drive','Drive '+metadata.vehicles[nearby.flags])
    if(stop)label('boardTram','Board tram · '+tramDestinations[stop.flags])
    if(tram){
      const requested=p.action===VehicleAction.STOP_REQUESTED
      const status=stairs?(entering?'Boarding':'Alighting'):requested?'Stop requested':'Top deck'
      label('motorGear',tramDestinations[vehicle.flags]+' · '+status)
      label('motorView',outside?'Top deck':'Outside')
      label('tramStop',requested?'Cancel stop':vehicle.speed?'Request stop':'Alight')
    }
    if(driving){
      const label=entering?'Boarding '+metadata.vehicles[vehicle.flags]:instruments(vehicle)
      if($('motorGear').textContent!==label)$('motorGear').textContent=label
      const pilot=$('motorPilot')
      const text=automatic?'Take over':'Chauffeur'
      if(pilot.textContent!==text)pilot.textContent=text
      pilot.classList.toggle('active',automatic)
      const view=outside?'Driver’s seat':'Outside'
      if($('motorView').textContent!==view)$('motorView').textContent=view
    }
    if(changed){
      nav.controls.turn.set(0,0)
      flightLens=0
      walkX=walkZ=0
      drag=null
      heading=Math.atan2(target.x-eye.x,eye.z-target.z)
      yaw=flying?bearing:tram?(stairs ? .58 : .22):vehicle?0:heading
      pitch=tram ? -.16 : 0
      nav.controls.enabled=!watching
      $('mode').textContent=watching?'Orbit':'Walk'
      $('fly').textContent=flying?'Land':'Fly'
      $('pilotKeys').hidden=!flying
      document.body.classList.toggle('walking',!!watching&&!flying)
      document.body.classList.toggle('flying',!!flying)
      hint.textContent=!watching?'Drag to orbit · WASD or right drag to pan · Scroll to zoom · Double-click to approach':
        flying?'WASD to fly · Shift for speed · E/Q for height · C for camera · L to land':
        driving?'W and S for speed · A and D to steer · Space to brake · C for camera · E to alight':
        tram?'Drag to look · C for camera · B to request a stop':
        vehicle?'Drag to look · C for camera · B to alight':'Drag to look · WASD to move · Shift to hurry'
      touch.mode(next)
      lastMotion=''
      mode=next
    }
    firstPerson=!!watching&&!outside
    coveredSeat=firstPerson&&(vehicle?.kind===Kind.TRAIN||
      vehicle?.kind===Kind.CARRIAGE&&!!cabTypes[metadata.vehicles[vehicle.flags]].covered)
    if(!watching){
      const right=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
      const ahead=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
      const distance=nav.frame(t,right,ahead,dt)
      const px=innerHeight/(2*Math.tan(Math.PI*camera.fov/360)*distance)
      const span=scales.find(n=>n*px>63)??5000
      const unit=span<1?Math.round(span*100)+' cm':span+' m'
      if($('metres').textContent!==unit)$('metres').textContent=unit
      const width=Math.round(span*px*10)/10+'px'
      if($('ruler').style.width!==width)$('ruler').style.width=width
      compass(Math.atan2(target.x-eye.x,eye.z-target.z))
      return distance
    }
    if(flying)nav.controls.turn.x+=touch.left.x*1.6*dt
    const turn=nav.controls.takeTurn(t)
    yaw+=turn.x
    pitch=Math.max(-1.51,Math.min(1.51,pitch+turn.y))
    // The screw turns to face its velocity. Keep the pilot's reference
    // direction independent so backing up or strafing cannot steer itself.
    heading=flying?yaw:bearing+yaw
    if(driving&&blur.checked&&rate.value==='1'&&!changed&&vehicle.continuous){
      driveView.speed=vehicle.speed*.001
      driveView.bearing=bearing
      driveView.outside=outside
    }
    if(keys.size||touch.braking||touch.left.x||touch.left.y||touch.right.x||touch.right.y||lastMotion)movement(dt)
    const origin=tram&&!outside?p:vehicle??p
    const [x,z]=world(origin.x*.001,origin.z*.001),y=origin.y*.001
    const kind=vehicle?.kind??0
    const seat=kind===Kind.CARRIAGE?metadata.cabEyes[metadata.vehicles[vehicle.flags]]:
      kind===Kind.TRAIN?metadata.aisles[vehicle.id-Entity.TRAIN]:mount?.eye
    const view=sim.display.camera(kind,outside,heading,pitch,bearing,vehicle,mount,seat,Number($('rideMotion').value))
    eye.set(x+view[0],y+view[1],z+view[2])
    if(flying&&outside){
      const dy=view[1]-1.65
      const clear=roofs.boom(x,y+1.65,z,view[0],dy,view[2])
      // Retract immediately on contact and ease back out above the roof.
      boom=changed||clear<boom?clear:clear+(boom-clear)*Math.exp(-6*dt)
      eye.set(x+view[0]*boom,y+1.65+dy*boom,z+view[2]*boom)
    }
    if(!p.parent){
      const {ground,breath,rise}=sim.display.walk,motion=Number(walkMotion.value)
      eye.y+=ground+(motion?breath:0)+(motion===2?rise:0)
    }
    camera.quaternion.fromArray(view,3)
    target.set(0,0,-10).applyQuaternion(camera.quaternion).add(eye)
    const fov=flightLens||nav.controls.fieldOfView||68
    if(camera.near!==.06||camera.fov!==fov){camera.near=.06;camera.fov=fov;camera.updateProjectionMatrix()}
    if(flying){
      compass(heading)
      const height=Math.max(0,Math.round(y-nav.elevation(x,z)))
      label('instruments',height+' m above ground · '+(vehicle.speed*.0036).toFixed(1)+' km/h')
      $('viewpoint').querySelector('span').textContent=outside?'Pilot view':'Outside'
    }
    return 10
  }
  function compass(direction){
    const rotation='rotate('+((angle-direction)*180/Math.PI).toFixed(2)+' 24 24)'
    if($('needle').getAttribute('transform')!==rotation)$('needle').setAttribute('transform',rotation)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(nav.controls.enabled||e.button!==0||drag)return
    canvas.setPointerCapture(e.pointerId)
    drag=e
  })
  canvas.addEventListener('pointermove',e=>{
    if(drag?.pointerId!==e.pointerId)return
    nav.controls.turn.x+=(e.clientX-drag.clientX)*.0024
    nav.controls.turn.y-=(e.clientY-drag.clientY)*.0024
    drag=e
  })
  canvas.addEventListener('lostpointercapture',e=>{if(drag?.pointerId===e.pointerId)drag=null})
  for(const key of panel.querySelectorAll('button[data-key]')){
    const code='Key'+key.dataset.key
    key.onpointerdown=e=>{key.setPointerCapture(e.pointerId);keys.add(code);movement()}
    key.onlostpointercapture=()=>{if(keys.delete(code))movement()}
  }
  function movement(dt=0,stop=false){
    if(mode==='orbit'||flying&&!canPilot)return
    if(mode==='walk'&&!dt&&!stop)return
    const dx=clamp(Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+(flying?touch.right.x:touch.left.x))
    const dz=clamp(Number(keys.has('KeyS'))-Number(keys.has('KeyW'))-(flying?touch.right.y:touch.left.y))
    const lift=clamp(Number(keys.has('KeyE'))-Number(keys.has('KeyQ'))+(flying?touch.left.y:0))
    const fast=touch.fast||keys.has('ShiftLeft')||keys.has('ShiftRight')
    const speed=(flying?(fast?35000:16000):fast?WalkSpeed.FAST:WalkSpeed.NORMAL)/Math.max(1,Math.hypot(dx,dz))
    const a=heading-angle,c=Math.cos(a),s=Math.sin(a)
    let x=(dx*c-dz*s)*speed,z=(dx*s+dz*c)*speed
    if(mode==='walk'){
      // Ramp the command, keeping the eye on the collision-tested path.
      // Braking is quicker than starting. Never coast on losing focus.
      const delta=Math.hypot(x-walkX,z-walkZ)
      const braking=x*walkX+z*walkZ<walkX*walkX+walkZ*walkZ
      const hurry=Math.max(Math.hypot(walkX,walkZ),Math.hypot(x,z))>WalkSpeed.NORMAL+1
      const limit=(hurry?28000:16000)*(braking?2:1)*Math.min(dt,.05)
      if(!stop&&delta>limit){
        x=walkX+(x-walkX)*limit/delta
        z=walkZ+(z-walkZ)*limit/delta
      }
      walkX=x;walkZ=z
    }
    x=Math.round(x);z=Math.round(z)
    const braking=driving&&(touch.braking||keys.has('Space'))
    const motion=braking?[Command.BRAKE,{value:Math.round(dx*1000)}]:driving?[Command.STEER,{value:Math.round(dx*1000),x:Math.round(-dz*(dz<0?mount.top:mount.reverse))}]:
      flying?[Command.PILOT,{x,z,value:Math.round(lift*9000)}]:[Command.WALK,{x,z}]
    const token=motion[0]+':'+motion[1].x+':'+(motion[1].z??0)+':'+(motion[1].value??0)
    const active=x||z||lift||braking
    if(token===lastMotion||!lastMotion&&!active)return
    lastMotion=active?token:''
    command(...motion).catch(error=>message(error.message))
  }
  function release(){
    nav.controls.turn.set(0,0)
    touch.release()
    keys.clear()
    drag=null
    if(lastMotion)movement(0,true)
    walkX=walkZ=0
  }
  addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,select,textarea')||document.querySelector('dialog[open]'))return
    if(e.code==='Escape'){
      if(!panel.hidden||bar.classList.contains('open'))closePanels()
      else if(!$('blend').hidden)$('survey').click()
      else if($('followPlayer').checked)$('mode').click()
      else if($('blend').hidden)$('mainMenu').click()
      return
    }
    if(driving&&!boarding){
      const key=toolKeys[e.code]
      if(key&&(mount.gears||!['startEngine','soundHorn','manualMode','clutchPedal'].includes(key))){
        e.preventDefault()
        return $(key).click()
      }
      if(Bits.manualGears(controls)&&/^(Digit[0-4]|KeyR|KeyN)$/.test(e.code)){
        const value=e.code==='KeyR'?-1:e.code==='KeyN'?0:Number(e.code.at(-1))
        e.preventDefault()
        if(value<=mount.gears)gear(value).catch(error=>message(error.message))
        return
      }
    }
    if(e.code==='KeyB'&&stop)return $('boardTram').click()
    if(e.code==='KeyL'&&flying)return $('touchDown').click()
    const id={KeyG:'atlasButton',KeyP:'snapshot',KeyF:'fly',KeyT:'train',KeyB:mode==='walk'?'rideTrain':'leave'}[e.code]
    if(id)return $(id).click()
    if(e.code==='KeyE'&&driving)return $('motorExit').click()
    if(e.code==='KeyE'&&!$('drive').hidden)return $('drive').click()
    if(e.code==='Space'&&driving){e.preventDefault();keys.add(e.code);movement();return}
    if(e.code==='KeyC'&&['drive','ride','flight'].includes(mode))return $('viewpoint').click()
    if(!$('followPlayer').checked){
      if(mode==='orbit'&&/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){
        e.preventDefault()
        keys.add(e.code)
      }
      return
    }
    if(/^Key[WASD]$|^Shift/.test(e.code)||flying&&/^Key[QE]$/.test(e.code)){keys.add(e.code);movement()}
  })
  addEventListener('keyup',e=>{if(keys.delete(e.code))movement()})
  addEventListener('blur',release)
  document.addEventListener('visibilitychange',release)
  $('followPlayer').onchange=release
  const slider=$('cityTime'),rate=$('rate')
  let draft,goal
  function updateClock(tick){
    const minute=Math.floor(tick/3600)%1440
    const target=goal?.minute??draft??minute
    const label=hhmm(target)+(target<minute?' tomorrow':'')
    if($('clockTarget').textContent!==label){
      $('clockTarget').textContent=label
      slider.setAttribute('aria-valuetext',label)
    }
    if(slider.valueAsNumber!==target)slider.valueAsNumber=target
    $('resumeClock').hidden=!!goal||rate.value!=='0'
  }
  function waiting(value){
    $('wait').disabled=value
    $('stopWaiting').disabled=!value||!!goal
    rate.disabled=!!goal
    slider.disabled=value
    $('seeking').hidden=!goal
  }
  slider.oninput=()=>{draft=slider.valueAsNumber;updateClock(Number(sim.tick))}
  slider.onpointercancel=slider.onblur=()=>{draft=undefined}
  slider.onchange=action(async()=>{
    const start=Number(sim.tick),minute=slider.valueAsNumber
    draft=undefined
    if(Math.floor(start/3600)%1440===minute)return
    release()
    goal={minute}
    waiting(true)
    updateClock(start)
    try{
      resetTraffic()
      await sim.jump(minute)
      rate.value='0'
      message('New timeline paused at '+hhmm(minute)+'.')
    }finally{
      goal=undefined
      waiting(false)
      updateClock(Number(sim.tick))
    }
  })
  button('resumeClock',async()=>{await sim.play(1);rate.value='1'})
  rate.onchange=action(()=>sim.play(rate.value==='max'?'max':Number(rate.value)))
  button('wait',async()=>{
    waiting(true)
    try{
      const result=await sim.wait({kind:$('condition').value})
      if(result.reason!=='interrupted')$('rate').value='0'
      message('Wait ended at tick '+result.tick+' ('+result.reason+').')
    }finally{waiting(false)}
  })
  button('stopWaiting',async()=>{
    await sim.cancelWait()
    rate.value='1'
  })
  let episodes=[],startTick=0n
  const incident=()=>episodes[$('trafficIncident').selectedIndex]
  function readApproach(){
    const e=incident()
    const sample=e.history[Number($('trafficTick').value)]
    const speed=(sample.speed/1000).toFixed(1)
    const held=sample.blocking?' waiting for #'+sample.blocking:''
    $('trafficReading').textContent='Tick '+sample.tick+' · '+speed+' m/s'+held+' · '+(sample.x/1000).toFixed(1)+', '+(sample.z/1000).toFixed(1)+' m'
  }
  $('trafficTick').oninput=readApproach
  function explainIncident(){
    const e=incident()
    if(!e)return
    const lines=['#'+e.id+(e.other?' with #'+e.other:'')+' at tick '+e.firstTick+'.']
    if(e.pose)lines.push('Street position '+(e.pose.x/1000).toFixed(1)+', '+(e.pose.z/1000).toFixed(1)+' m.')
    if(e.gapMm!=null)lines.push('Body separation '+e.gapMm+' mm.')
    const first=e.history.find(r=>r.blocking)
    if(first)lines.push('First recorded obstruction by #'+first.blocking+' at tick '+first.tick+'.')
    const other=e.otherHistory.find(r=>r.blocking)
    if(other)lines.push('#'+e.other+' was waiting for #'+other.blocking+'.')
    $('trafficCause').textContent=lines.join(' ')
    $('visitIncident').disabled=!e.pose
    $('trafficApproach').hidden=e.history.length<2
    if(e.history.length>=2){
      $('trafficTick').max=e.history.length-1
      $('trafficTick').value=e.history.length-1
      readApproach()
    }
  }
  $('trafficIncident').onchange=explainIncident
  button('inspectTraffic',async()=>{
    const {trafficIncidents:report,start}=await sim.inspect(0)
    startTick=start
    episodes=report.incidents.reverse()
    $('trafficIncident').replaceChildren(...episodes.map(e=>new Option(e.kind.replaceAll('_',' ')+' · #'+e.id)))
    $('trafficDetail').hidden=!episodes.length
    $('trafficCount').textContent=episodes.length
      ?'Showing '+episodes.length+' of '+(episodes.length+report.dropped)+' recorded incidents.'
      :'No traffic incidents recorded in this run.'
    explainIncident()
  })
  button('visitIncident',async()=>{
    const {x,z}=incident().pose
    $('followPlayer').checked=false
    await visit(['Traffic',...world(x/1000,z/1000),0,5])
    closePanels()
  })
  button('captureIncident',async()=>{
    const e=incident(),before=BigInt(e.firstTick)-300n
    const tick=before<startTick?startTick:before
    const file='Oxford-traffic-'+e.id+'-'+tick+'.oxsession'
    downloadSession(await sim.checkpoint(),file)
    $('trafficCount').textContent='./oxford traffic record --load '+file+' --from-tick '+tick+' --target '+e.id
  })
  function resetTraffic(){
    episodes=[]
    $('trafficDetail').hidden=true
    $('trafficCount').textContent=''
  }
  button('download',async()=>downloadSession(await sim.checkpoint(),'Oxford-'+sim.tick+'.oxsession'))
  let fork
  button('upload',()=>{fork=undefined;$('file').click()})
  button('branch',()=>{
    if(!$('branchTick').reportValidity())return
    fork=BigInt($('branchTick').value)
    $('file').click()
  })
  $('file').onchange=action(async()=>{
    const file=$('file').files[0]
    if(!file)return
    $('file').value=''
    const {tick}=await sim.restore(file,fork)
    resetTraffic()
    $('rate').value='0'
    const summary=await sim.inspect(0)
    $('weather').value=summary.weather
    $('weather').onchange()
    message('Session opened at tick '+tick+'.')
  })
  $('time').addEventListener('change',()=>{$('followLight').checked=false})
  for(const id of ['aurora','overrideSky'])$(id).addEventListener('change',()=>{
    if($(id).checked)$('followLight').checked=false
  })
  $('followLight').onchange=()=>{
    if(!$('followLight').checked)return
    for(const id of ['aurora','overrideSky'])if($(id).checked)$(id).click()
  }
  $('weather').addEventListener('change',action(()=>command(Command.WEATHER,{
    value:({Rain:1,Thunderstorm:1,Snow:2})[$('weather').value]??0
  })))
  function time(tick){
    const sec=Math.floor(tick/60)%86400,h=Math.floor(sec/3600)
    const text=clock(h)+':'+clock(Math.floor(sec/60)%60)+':'+clock(sec%60)
    if($('clock').textContent!==text)$('clock').textContent=text
    if(!panel.hidden||toolbar.classList.contains('open')||!$('preferences').hidden)updateClock(tick)
    const period=h<5?'Night':h<10?'Morning':h<14?'Midday':h<18?'Afternoon':h<20?'Sunset':h<21?'Twilight':'Night'
    if($('followLight').checked&&$('time').value!==period){
      $('time').value=period
      $('time').onchange()
    }
  }
  function events(batch){
    for(const event of batch){
      if([SimEvent.ACCEPTED,SimEvent.REFUSED,SimEvent.BOARDED,SimEvent.ALIGHTED,SimEvent.CAB_READY,SimEvent.CAB_ARRIVED,SimEvent.BLOCKED].includes(event.kind)){
        message(event.kind.replaceAll('_',' ')+' · tick '+event.tick)
      }
    }
  }
  return {time,events,follow,takePhoto,driveView,get firstPerson(){return firstPerson},get coveredSeat(){return coveredSeat},get driving(){return driving}}
}
