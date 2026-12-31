import {samples as trainSamples} from '../rail/voices.js'
import {panelLength} from '../rail/trackPanel.js'
import {millSound} from './millSound.js'
import {gearAt,engineRPM} from './transmission.js'
import {Vector3,MathUtils} from 'three'
import {grid,C,S} from '../survey/southRoads.js'
import {landUse} from '../landscape/ground.js'
import {nearestBank,canalLevel,lakeLevel,hinkseyLevel,pondLevel} from '../water/valley.js'
import {signedDistance,level as riverLevel} from '../water/channelLevels.js'
import {strikes} from '../data/hoofbeats.js'
import {footsteps} from '../data/footsteps.js'
import {sampler,doppler,impacts,roofDrops} from './samples.js'
import {Kind} from '../engine/simulation/protocol.js'

const {smoothstep,clamp}=MathUtils
const tau=2*Math.PI
const random=(a,b)=>a+(b-a)*Math.random()

function ambience(output,camera,air,pavement,roof,{footsteps,strikes,pcm,info}){
  const context=output.context,make=sampler(context)
  const fx={}
  for(const [key,clips] of Object.entries(info.samples)){
    fx[key]=clips.map(([start,length])=>{
      const buffer=context.createBuffer(1,length,info.rate)
      const samples=buffer.getChannelData(0)
      for(let i=0;i<length;i++)samples[i]=pcm[i+start]/32768
      return buffer
    })
  }
  const street=context.createBiquadFilter()
  street.type='lowpass'
  street.connect(output)
  // Short reflected paths under the market roof and gatehouse vaults.
  const reflections=context.createGain()
  reflections.gain.value=0
  street.connect(reflections)
  for(const [seconds,level,pan] of [[.024,.67,-.53],[.037,.47,.6],[.065,.25,.12]]){
    const delay=context.createDelay(.1),gain=context.createGain(),side=context.createStereoPanner()
    delay.delayTime.value=seconds
    gain.gain.value=level
    side.pan.value=pan
    reflections.connect(delay).connect(gain).connect(side).connect(output)
  }
  const playing=new Set()
  function reset(){
    for(const source of playing)source.stop()
    playing.clear()
  }
  // A scheduled exponential ramp keeps running on the audio clock.
  // Do not enqueue the same target again on every animation frame.
  const targets=new WeakMap()
  function ease(param,value){
    if(targets.get(param)===value)return
    targets.set(param,value)
    param.setTargetAtTime(value,context.currentTime,.09)
  }
  function voice(buffer,level,pan,pitch,loop=false,when=0,bus=street,offset=0){
    const source=context.createBufferSource(),gain=context.createGain(),stereo=context.createStereoPanner()
    source.buffer=buffer
    source.loop=loop
    source.playbackRate.value=pitch
    gain.gain.value=offset?0:level
    if(offset)gain.gain.linearRampToValueAtTime(level,when+.008)
    stereo.pan.value=pan
    source.connect(gain).connect(stereo).connect(bus)
    source.start(when,loop?Math.random()*buffer.duration:offset)
    if(!loop){
      playing.add(source)
      source.onended=()=>playing.delete(source)
      return
    }
    const play=(level,pitch=1,pan=0)=>{
      ease(gain.gain,level)
      ease(source.playbackRate,pitch)
      ease(stereo.pan,pan)
    }
    play.stop=()=>{
      gain.gain.setTargetAtTime(0,context.currentTime,.025)
      source.stop(context.currentTime+.16)
    }
    return play
  }
  // Keep the prepared samples, but leave silent weather, flight and
  // water loops out of the mixer. Allow a full fade before retiring one.
  function loop(buffer){
    let track,lastHeard
    function play(level,pitch=1,pan=0){
      if(level){
        lastHeard=context.currentTime
        track??=voice(buffer,0,pan,pitch,true)
      }else if(!track)return
      else if(context.currentTime-lastHeard>1)return play.stop()
      track(level,pitch,pan)
    }
    play.stop=()=>{
      track?.stop()
      track=null
    }
    return play
  }
  const wind=loop(make(5.8,(t,l,m)=> (3.3*l+.18*m)*(.7+.18*Math.sin(3*t)+.12*Math.sin(7*t))))
  const canvas=loop(make(3.7,(t,l,m,h)=>(3.45*l+.66*m+.115*h)*(.74+.18*Math.sin(42*t)+.07*Math.sin(91*t))))
  const hub=loop(make(3,(t,l,m)=>.23*Math.sin(tau*86*t)+.09*Math.sin(tau*171*t)+1.9*l+.13*m))
  const rain=loop(make(4.1,(t,l,m,h,a)=>.6*l+.5*m+.31*h+.23*a+(a>.46?.55*a:0)*Math.sin(27000*t)))
  const patter=loop(roofDrops(make))
  // Independent washes of filtered noise. Let the brighter eddies rise
  // and subside at irregular intervals while the low current continues.
  function wash(seconds,body,edge){
    let swell=.5,target=.5,next=0
    return loop(make(seconds,(t,l,m,h)=>{
      if(t>=next){
        target=Math.random()
        next=t+random(.14,1.6)
      }
      swell+=(target-swell)*.00022
      return body*(1.24*l+.42*m)*(.76+.33*swell)+edge*(.53*m+.27*h)*(.16+swell)
    }))
  }
  const current=wash(9.7,1,.35),ripples=wash(7.13,.26,1)
  const laps=[.36,.59,.83].map(duration=>make(duration,(t,l,m,h)=>{
    const u=t/duration
    return Math.min(1,u*9)*(1-u)**2*(1.5*l+.74*m+.33*h*(1-u))
  }))
  let nextLap=0
  const crowd=loop(fx.crowd[0])
  const hooves=impacts(context,strikes)
  const takes={}
  for(const [name,clips] of Object.entries(footsteps))takes[name]=impacts(context,clips)
  // Iron tyres rumble between irregular stone joints. The wooden frame
  // knocks on the larger ridges, with a brief loose fitting rattle.
  let joint=0,nextJoint=0,bump=0
  const wheels=make(4.3,(t,l,m,h,a)=>{
    if(t>=nextJoint){
      joint=t
      nextJoint=t+random(.042,.151)
      bump=random(.12,.62)
    }
    const u=t-joint,after=Math.max(0,u-.025)
    const wood=(.53*Math.sin(tau*91*u)+.35*Math.sin(tau*217*u)+m)*Math.exp(-52*u)
    const rattle=(.39*h+.14*a+.12*Math.sin(tau*1290*after))*Math.min(1,after*800)*Math.exp(-95*after)
    return (1.6*l+.25*m+.053*h)*(.77+.15*Math.sin(7*t)+.08*Math.sin(33*t))+bump*(wood+rattle)
  })
  const bird=make(.86,t=>{
    const u=t%.215
    return Math.sin(Math.PI*u/.215)**3*Math.sin(tau*((2360-320*t)*u+560*u*u)+3*Math.sin(138*t))
  })
  const beds={tramRoll:loop(fx.tramRoll[0]),cycleChain:loop(fx.cycleChain[0]),tavern:loop(fx.tavern[0])}
  const lastTake={}
  function cue(name,level,pan,pitch,delay,kind){
    if(kind===3)return reset()
    if(kind===2){
      const bed=beds[name]
      bed.active=true
      return bed(level,pitch,pan)
    }
    const hoof=name==='hooves'
    const clips=hoof?hooves:fx[name]
    let i=Math.floor(Math.random()*clips.length)
    if(i===lastTake[name])i=(i+1)%clips.length
    lastTake[name]=i
    const sample=hoof?clips[i][snow||level<.04?1:0]:clips[i]
    if((hoof||name==='hoofShift')&&snow){
      const crunch=takes.snow[i%takes.snow.length]
      voice(crunch[1],level*.41,pan,pitch*.84,false,context.currentTime+delay)
      level*=.38
    }
    if(kind!==1)pitch*=random(.965,1.035)
    const offset=Math.max(0,-delay*pitch)
    if(offset<sample.duration)
      voice(sample,level,pan,pitch,false,context.currentTime+Math.max(0,delay),street,offset)
  }
  let scene,listenerE,listenerS,floor
  function transmission(x,y,z){
    const [e,s]=grid(x,z)
    return scene.soundPath(listenerE,listenerS,camera.position.y,e,s,y)
  }
  const east=new Vector3()
  const pan=(x,z,d)=>clamp(((x-camera.position.x)*east.x+(z-camera.position.z)*east.z)/Math.max(2,d),-.88,.88)
  let nearLeft,nearRight,snow,wet
  const bearing=make(.19,(t,l,m)=>Math.exp(-25*t)*(.36*Math.sin(1780*t)+.42*Math.sin(879*t)+.53*m))
  const flyerShift=doppler()
  let lastSpoke=0
  let nextBird=0
  const player={seed:0}
  let phase=.72,side=1,lastMove=-1
  function foot(p,d,pan,level,pitch,boards,when){
    const self=p===player
    const {x,y,z}=self?camera.position:p
    const surface=self?floor:scene.soundFloor(...grid(x,z),y)
    const exposed=!boards&&!surface&&(wet||snow)&&roof(x,z,0)<y+(self?.12:1.77)
    let bank
    if(boards)bank=takes.boards
    else if(exposed&&snow)bank=takes.snow
    else if(!surface&&!pavement(x,z)&&!landUse(x,z,...grid(x,z)))bank=takes.grass
    else bank=p.lady||(p.seed&12)===4?takes.shoes:takes.boots
    // Give each walker a consistent shoe and avoid repeating its last take.
    let i=Math.floor(Math.random()*bank.length)
    if(bank[i]===p.lastFoot)i=(i+1+Math.floor(Math.random()*(bank.length-1)))%bank.length
    p.lastFoot=bank[i]
    const bus=self&&!surface?output:street
    // Dull the heel and add a little dry scuff on the swept strips.
    if(surface===2){
      const scuff=takes.grass[Math.floor(Math.random()*takes.grass.length)]
      voice(scuff[1],level*.37,pan,pitch*.85,false,when+.014,bus)
      level*=.42
    }
    const damp=exposed&&wet&&!snow
    voice(bank[i][d>5||damp||surface===2?1:0],level,pan,pitch,false,when,bus)
    if(damp&&d<5){
      const splash=takes.wet[Math.floor(Math.random()*takes.wet.length)]
      voice(splash[0],level*random(.27,.48),pan,pitch,false,when+.009,bus)
    }
  }
  // Integrate only accepted horizontal travel (coach-local when aboard).
  // Lengthen the stride as speed rises, including diagonal stick input.
  function walk(distance,dt,boards){
    if(!distance||!dt)return
    const now=context.currentTime,speed=distance/dt
    if(now-lastMove>.24)phase=.72
    lastMove=now
    const run=smoothstep(speed,2.6,6.5)
    const cadence=Math.min(speed/.65,1.44+.25*speed+.24*run,3.45)
    phase+=dt*cadence
    if(phase<1)return
    phase-=1
    side=-side
    const when=now+Math.max(0,.022-phase/cadence)
    foot(player,0,side*.095,(.20+.055*run)*random(.88,1.04),
      (1+.106*run+side*.013)*random(.98,1.02),boards,when)
  }
  function person(p,d,stepped,boards=false){
    const side=pan(p.x,p.z,d)
    const through=transmission(p.x,p.y,p.z)
    const weight=through*(p.talking?2.2:.46)*(1-smoothstep(d,4,31))
    nearLeft+=weight*(1-side)
    nearRight+=weight*(1+side)
    if(!stepped||d>=13)return
    const level=through*.115*(1-smoothstep(d,7,13))/(1+(d/2.55)**1.85)
    const pitch=(.94+.016*(p.id%8))/p.scale
    foot(p,d,side,level*random(.82,1),pitch*random(.97,1.03),boards,context.currentTime+d/343)
  }
  const rolling=new Map()
  // A wheel set belongs to the vehicle. The acoustic sampler follows
  // each horse separately, including bare shafts and off-screen teams.
  function cart(vehicle,rear,y){
    const {pace}=vehicle,now=context.currentTime,eye=camera.position
    let track=rolling.get(vehicle)
    if(!track){
      track={wheel:loop(wheels),axleShift:doppler()}
      rolling.set(vehicle,track)
    }
    track.active=true
    const strength=transmission(rear.x,y,rear.z)*Math.min(1,pace/1.7)
    const ratio=track.axleShift(now,eye,rear.x,y+.7,rear.z)
    const distance=Math.hypot(rear.x-eye.x,y+.7-eye.y,rear.z-eye.z)
    const rumble=(snow?.032:.087)*strength/(1+(distance/8)**1.8)
    track.wheel(rumble,Math.max(.16,pace/2.3)*ratio,pan(rear.x,rear.z,distance))
  }
  // Passenger and yard engines use the same committed distance and speed.
  // Emit joint impacts only across continuous samples, never across a seek.
  const trains=new Map(),audible=document.getElementById('trainSound')
  let bank
  function rail(row,x,z){
    if(!audible.checked)return
    const d=Math.hypot(camera.position.x-x,camera.position.z-z)
    if(d>=250)return
    bank??=trainSamples(context)
    const at=row.travel*.001,speed=Math.abs(row.speed)*.001
    let track=trains.get(row.id)
    if(!track){
      track={wheel:loop(bank.rolling),steam:loop(bank.hiss),at}
      trains.set(row.id,track)
    }
    const gain=1/(1+(d/24)**2),side=pan(x,z,d)
    track.active=true
    track.wheel(.13*gain*Math.min(1,speed/8),.63+speed*.025,side)
    track.steam(.046*gain,1,side)
    if(speed&&Math.abs(at-track.at)<4&&Math.floor(at/panelLength)!==Math.floor(track.at/panelLength))
      voice(bank.clack,.19*gain,side,random(.92,1.08))
    track.at=at
  }
  function finish(){
    for(const [id,t] of trains){
      if(t.active){t.active=false;continue}
      t.wheel.stop()
      t.steam.stop()
      trains.delete(id)
    }
    const density=nearLeft+nearRight
    crowd(.114*density/(density+12),1,.72*(nearRight-nearLeft)/(density+.1))
    for(const [vehicle,track] of rolling){
      if(track.active){track.active=false;continue}
      track.wheel?.stop()
      track.tyres?.stop()
      rolling.delete(vehicle)
    }
    if(!driverPresent)exhaust?.(0)
    driverPresent=false
  }
  // A short crack and successive low echoes from the length of the bolt.
  // Delay in the audio clock so a slow frame cannot stretch the interval.
  let pending,rumble
  function thunder(x,z,distance){
    pending={x,z,distance,at:context.currentTime+distance/343}
    rumble??=make(5.6,(t,l,m,h)=>{
      const crack=Math.exp(-t*8)*(.83*m+.32*h)
      const roll=.83+.21*Math.sin(9*t)+.19*Math.sin(15*t)
      return crack+(2.4*l+.14*m)*roll*Math.exp(-t*.84)
    })
  }
  // Four-cylinder four-stroke. Two exhaust pulses per revolution,
  // with a different attack on each of the four successive beats.
  let exhaust,pulses,rubber,driverPresent=false
  function engine(){
    pulses??=make(2,(t,l,m,h)=>{
      const beat=t*32,u=beat%1,stroke=Math.floor(beat)%4
      const burst=Math.exp(-5.2*u)*(1+.084*Math.cos(stroke*Math.PI/2))
      return burst*(.47*Math.sin(tau*3*u)+.28*Math.sin(tau*5*u)+.55*m+.96*l)
        +.13*Math.sin(tau*beat*2)+.046*h*Math.exp(-24*((u+.38)%1))
    })
    return loop(pulses)
  }
  function motor(rpm,drive){
    driverPresent=!!rpm
    if(rpm)exhaust??=engine()
    exhaust?.(rpm?.145+rpm*.000031:0,rpm?rpm*drive.cylinders/3840:1)
  }
  // Pneumatic tyres soften the individual joints heard under iron
  // wheels. Their road noise rises with speed independently of gear.
  function tyres(){
    rubber??=make(3.7,(t,l,m,h,a)=>{
      const ripple=.8+.1*Math.sin(tau*4.6*t)+.1*Math.sin(tau*13.5*t)
      return (1.8*l+.49*m+.14*h+.045*a)*ripple
    })
    return loop(rubber)
  }
  function passingMotor(vehicle,point,d){
    const {pace,backing,source:{driversEye,steer,motor:{spec}}}=vehicle
    const now=context.currentTime
    let track=rolling.get(vehicle)
    if(!track){
      track={wheel:engine(),tyres:tyres(),shift:doppler(),gear:0,pace,time:now,load:0}
      rolling.set(vehicle,track)
    }
    track.active=true
    // Infer engine load from the committed speed. Gear selection and
    // pitch are presentation only and cannot advance the car.
    const dt=now-track.time
    if(dt>0){
      const pull=dt<.3?clamp((pace-track.pace)/(2.2*dt),0,1):0
      track.load=MathUtils.damp(track.load,pull,8,dt)
      track.time=now
      track.pace=pace
    }
    track.gear=backing?0:gearAt(spec.drive,pace,track.gear,track.load)
    const rpm=engineRPM(spec,backing?-pace:pace,track.gear,track.load)
    const {x,y,z}=point
    const ratio=driversEye?1:track.shift(now,camera.position,x,y,z)
    const side=driversEye?0:pan(x,z,d)
    const gain=driversEye?1:transmission(x,y,z)*(1-smoothstep(d,45,80))/(1+(d/10)**1.7)
    if(driversEye){
      motor(rpm,spec.drive)
      track.wheel(0)
    }else{
      track.wheel((.13+pace*.012+track.load*.055)*gain,rpm*spec.drive.cylinders/3840*ratio,side)
    }
    const scrub=Math.min(.6,Math.abs(steer??0))
    const roll=smoothstep(pace,.1,3)*(.032+.007*pace+.043*wet+.034*scrub)
    track.tyres(roll*gain*(snow?.5:1),(.48+.08*pace)*ratio,side)
  }
  const listeners={rail,walk,person,cart,finish,thunder,motor,passingMotor,mill:millSound(camera,make,voice,pan,cart)}
  let priorTravel=0,priorTime=-1
  function frame(flight,snapshots,seconds,firstPerson){
    const {position:eye}=camera,now=context.currentTime
    east.set(1,0,0).applyQuaternion(camera.quaternion)
    nearLeft=nearRight=0
    snow=air.snow.value
    const [a,b]=grid(eye.x,eye.z)
    scene=snapshots
    listenerE=a;listenerS=b
    floor=scene.soundFloor(a,b,eye.y)
    ease(reflections.gain,floor===3?.34:floor?.21:0)
    const ground=1-smoothstep(eye.y,12,76)
    wet=air.wetness.value
    if(!air.storm.value)pending=null
    if(pending&&now>=pending.at){
      const {x,z,distance,at}=pending
      if(now-at<.5)voice(rumble,.84/(1+distance/820),pan(x,z,distance),random(.76,1.03))
      pending=null
    }
    ease(street.frequency,snow?4300:floor?10000:15500)
    scene.sounds(a,b,eye.y,C*east.x+S*east.z,C*east.z-S*east.x,cue)
    for(const bed of Object.values(beds)){
      if(!bed.active)bed(0)
      bed.active=false
    }
    const walker=firstPerson&&scene.visible.find(p=>p.kind===Kind.PLAYER&&!p.parent)
    if(walker){
      const delta=(walker.travel-priorTravel)*.001,dt=seconds-priorTime
      if(priorTime>=0&&walker.continuous&&dt>0&&dt<.25&&delta>0&&delta<1.5)walk(delta,dt,false)
      priorTravel=walker.travel
    }
    priorTime=walker?seconds:-1
    // A single linen helix with twelve radial battens per turn. Follow
    // the animated rim, including the coast down after touching earth.
    const spin=flight?.spin??0,phase=flight?.phase??0,travel=flight?.travel??0
    const load=Math.min(1.42,spin/2.3)*(flight?.pilot?1:.73)
    const source=flight?.source,range=source?eye.distanceTo(source):0
    const side=source?pan(source.x,source.z,range):0
    const shift=source?flyerShift(now,eye,source.x,source.y,source.z):1
    const level=.16*load/(1+(range/16)**2)
    const sweep=.72+.28*Math.cos(phase)+.23*Math.cos(phase*12)
    canvas(.27*level*sweep,(.54+spin*.18)*shift,source?side:.29*Math.sin(phase))
    hub(.16*level*(.84+.29*Math.cos(phase*6)),(.48+spin*.22)*shift,side)
    const spoke=Math.floor(phase*6/tau)
    if(load>.1&&spoke!==lastSpoke)voice(bearing,.12*level,side,shift*random(.82,1.05))
    lastSpoke=spoke
    wind((floor?.25:1)*(.031+.084*air.storm.value+.038*(1-ground)+.098*Math.min(1,travel/32)),.81+Math.min(.5,travel/62))
    const sheltered=wet&&(floor||roof(eye.x,eye.z,0)>eye.y+.12)
    rain((sheltered?.021:.115)*wet*(1+.46*air.storm.value))
    patter(sheltered?.135*wet:0)
    // Include the managed quays omitted by the pedestrian collision query.
    const bank=ground?nearestBank(a,b,true):null
    const south=ground?signedDistance(a,b):100
    const valley=bank&&bank.distance<south
    const waterY=valley?bank.y:riverLevel
    const still=valley&&(waterY===canalLevel||waterY===lakeLevel||waterY===hinkseyLevel||waterY===pondLevel)
    const reach=still?5:6
    const distance=Math.hypot(Math.max(0,valley?bank.distance:south),Math.max(0,eye.y-waterY-2))
    const shore=1-smoothstep(distance,0,reach)
    current(shore*(still?.011:.076),.82,-.21)
    ripples(shore*(still?.017:.045),.93,.24)
    if(shore>0&&now>=nextLap){
      nextLap=now+(still?random(2.2,8):random(.48,3.3))
      voice(laps[Math.floor(Math.random()*laps.length)],shore*random(.021,.058),random(-.65,.65),random(.65,1.16))
    }
    if(now>=nextBird){
      nextBird=now+random(6,19)
      if(!floor&&!air.dusk.value&&!snow&&!wet&&ground>.7)
        voice(bird,random(.009,.023),random(-.85,.85),random(.79,1.22))
    }
    return listeners
  }
  frame.reset=reset
  return frame
}

// One gesture-unlocked mix for street, flyer, train and music. The atlas
// fades only the effects. Background tabs suspend the whole mix.
export function soundscape(camera,air){
  const enabled=document.getElementById('sound')
  const music=document.getElementById('music'),score=document.getElementById('score')
  let master,effects,mix,standby,active=false,inMap=false
  let samples,loading=false
  async function recordings(){
    if(samples||loading)return
    loading=true
    try{
      const [steps,info,bytes]=await Promise.all([
        import.meta.prebuilt?document.getElementById('terrain').payload('steps.bin')
          .then(data=>JSON.parse(new TextDecoder().decode(data))):{footsteps,strikes},
        fetch('assets/sound/street-fx.json').then(response=>response.json()),
        fetch('assets/sound/street-fx.bin').then(response=>response.arrayBuffer())
      ])
      samples={...steps,info,pcm:new Int16Array(bytes)}
    }catch(error){
      console.warn('Street recordings unavailable',error)
    }finally{
      loading=false
    }
  }
  // Stream only the selected piece. Decoding five full stereo buffers
  // would cost hundreds of megabytes on a phone.
  function play(){
    if(!music.selectedIndex||!score.paused)return
    score.play().catch(error=>{
      // A new selection can interrupt loading. Retry a blocked resume
      // in the next gesture, e.g. after returning to a mobile browser.
      if(error.name!=='AbortError'&&error.name!=='NotAllowedError')console.warn(error)
    })
  }
  music.onchange=()=>{
    score.pause()
    if(!music.selectedIndex){
      score.removeAttribute('src')
      score.load()
      return
    }
    score.src=music.value
    if(active)play()
  }
  if(music.selectedIndex)music.onchange()
  function resume(){
    const context=master.context
    if(context.state==='suspended'||context.state==='interrupted')context.resume()
  }
  function unlock(event){
    if(!enabled.checked||document.hidden||event&&!event.isTrusted)return
    recordings()
    if(!master){
      // Use the media volume on iOS. Ambient Web Audio follows the ringer.
      if(navigator.audioSession)navigator.audioSession.type='playback'
      const context=new AudioContext()
      master=context.createGain()
      master.gain.value=0
      master.connect(context.destination)
      effects=context.createGain()
      effects.connect(master)
      const level=context.createGain()
      level.gain.value=.18
      context.createMediaElementSource(score).connect(level).connect(master)
      // Start a source in the gesture itself. The full mix is built on
      // the next animation frame, outside Safari's activation window.
      const start=context.createBufferSource()
      start.buffer=context.createBuffer(1,1,context.sampleRate)
      start.connect(master)
      start.start()
    }
    if(!standby)resume()
    if(active)play()
  }
  function start(){
    // Both the context and the media element need the entry gesture on iOS.
    unlock()
    if(master)activate()
    for(const event of ['pointerdown','touchstart','pointerup','touchend','click','keydown'])
      addEventListener(event,unlock,{capture:true,passive:true})
  }
  enabled.onchange=()=>{
    if(!enabled.checked)return quiet()
    clearTimeout(standby)
    standby=null
    unlock()
  }
  function quiet(){
    if(!active)return
    active=false
    mix?.reset()
    score.pause()
    master.gain.setTargetAtTime(0,master.context.currentTime,.028)
    standby=setTimeout(()=>master.context.suspend(),2200)
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()})
  addEventListener('focus',()=>{if(active)resume()})
  function activate(){
    clearTimeout(standby)
    standby=null
    active=true
    resume()
    play()
    master.gain.setTargetAtTime(.89,master.context.currentTime,.07)
  }
  // Synthesis does not require a running audio clock. Prepare the
  // samples during entry even if WebKit is still resuming the context.
  function prepare(pavement,roof){
    if(master&&enabled.checked&&samples)mix??=ambience(effects,camera,air,pavement,roof,samples)
  }
  function update(map){
    if(!master||!enabled.checked||document.hidden)return
    if(!active)activate()
    if(map!==inMap){
      inMap=map
      if(map)mix?.reset()
      effects.gain.setTargetAtTime(map?0:1,master.context.currentTime,.028)
    }
    return master.context.state==='running'
  }
  function frame(flight,pavement,roof,snapshots,seconds,firstPerson){
    // An interrupted clock cannot consume scheduled hoofbeats or exhaust.
    if(!update(false))return
    if(!mix)prepare(pavement,roof)
    return mix?.(flight,snapshots,seconds,firstPerson)
  }
  return {start,prepare,frame,map:()=>update(true)}
}
