import {doppler} from '../activity/samples.js'
import {Vector3,MathUtils} from 'three'
import {bogieOffset,motorDimensions} from './dimensions.js'
import {axleOffset} from './coachLayout.js'
import {panelLength as joint} from './trackPanel.js'
import {voices} from './voices.js'
export {samples} from './voices.js'

const {smoothstep}=MathUtils
const buffers=new WeakMap(),accents=[1,.69,.86,.74]
const vary=()=>.957+.086*Math.random()

// The audio clock can resolve several valve events in one picture. Project
// both ends of the step ahead by the same time, including in reverse. A
// change of road during the run-round changes the origin of chainage.
function strikes(now,before,after,stride,offset,hit){
  if(!before||before.road!==after.road||!after.speed||before.speed*after.speed<0)return
  const dir=Math.sign(after.speed),v=Math.abs(after.speed),lead=.112
  const a=dir*(before.s+offset+lead*before.speed),b=dir*(after.s+offset+lead*after.speed)
  if(b-a>6)return
  for(let i=Math.floor(a/stride)+1;i*stride<=b;i++)
    hit(now+Math.max(0,lead-(b-i*stride)/v),i)
}

// Estimate drawbar effort from the speed profile, independent of the
// animation rate. On a falling regulator the motion still knocks.
function acceleration(before,after){
  if(!before||before.road!==after.road)return 0
  const d=Math.abs(after.s-before.s)
  return d<.00001?0:(after.speed**2-before.speed**2)/(2*d)
}

export function railVoices(context){
  if(!buffers.has(context))buffers.set(context,voices(context))
  return buffers.get(context)
}

function mixer(output,camera,cars,engines,centre,service){
  const context=output.context
  const sounds=railVoices(context),power=engines.at(-1),motor=power.integral
  const {pivot,datum}=motor?motorDimensions(service.number):{pivot:bogieOffset,datum:0}
  const branch=service.kind==='local'
  const note=motor?1.035+.014*(Number(service.number)%5):branch?1.028:.956
  const cabin=context.createBiquadFilter(),master=context.createGain()
  cabin.type='lowpass'
  cabin.Q.value=-3
  master.gain.value=0
  cabin.connect(master).connect(output)
  const right=new Vector3(),point=new Vector3()
  const targets=new WeakMap(),emitters=[],loops=[]
  function ease(param,value){
    if(targets.get(param)===value)return
    targets.set(param,value)
    param.setTargetAtTime(value,context.currentTime,.045)
  }

  function source(group,z,y,reach){
    const pan=context.createStereoPanner(),level=context.createGain()
    level.connect(pan).connect(cabin)
    const shift=doppler()
    let ratio=1,signal
    function play(buffer,volume,pitch=1,when=context.currentTime,loop=false){
      const node=context.createBufferSource(),gain=context.createGain()
      node.buffer=buffer
      node.playbackRate.value=pitch*ratio
      node.loop=loop
      gain.gain.value=volume
      if(buffer===sounds.whistle||buffer===sounds.crow||buffer===sounds.gong){
        signal={node,pitch}
        node.onended=()=>{if(signal?.node===node)signal=null}
      }
      node.connect(gain).connect(level)
      node.start(when,loop?Math.random()*buffer.duration:0)
      return {node,gain}
    }
    function move(outside){
      point.set(0,y,z).applyMatrix4(group.matrixWorld)
      ratio=shift(context.currentTime,camera.position,point.x,point.y,point.z)
      const d=point.sub(camera.position).length()
      // The chase camera listens nearer the train than its optical position.
      ease(level.gain,1/(1+(d/(outside?reach*3.4:reach))**1.65))
      ease(pan.pan,.87*point.dot(right)/Math.max(4,d))
      if(signal)ease(signal.node.playbackRate,signal.pitch*ratio)
    }
    // Stop inaudible loops completely. The bank is shared by every
    // service but the active nodes belong to this view of the train.
    function loop(buffer){
      let track
      function set(volume,pitch){
        if(volume<.001){
          if(!track)return
          ease(track.gain.gain,0)
          track.node.stop(context.currentTime+.25)
          track=null
          return
        }
        track??=play(buffer,0,pitch,context.currentTime,true)
        ease(track.gain.gain,volume)
        ease(track.node.playbackRate,pitch*ratio)
      }
      loops.push(set)
      return set
    }
    emitters.push(move)
    return {play,loop}
  }
  const boiler=motor?source(cars[0].group,datum+pivot,2.37,35):source(power.group,1.14,2.37,36)
  const vestibule=motor?source(engines[0].group,0,2.82,22):null
  const hiss=boiler.loop(sounds.hiss)
  const blasts=motor?sounds.light:sounds.heavy
  const carriages=cars.map(({group,bogies,doorZ=[]},i)=>{
    const trucks=[-1,1].map(k=>{
      const z=datum+k*pivot,axle=motor&&k===1?1.2192:axleOffset
      const wheels=source(group,z,.62,10.5)
      return {wheels,roll:wheels.loop(sounds.rolling),scrape:wheels.loop(sounds.scrape),
        axles:[centre(i)+z-axle,centre(i)+z+axle]}
    })
    const doors=doorZ.map(z=>source(group,z,1.9,8))
    return {trucks,doors,bogies}
  })

  // Didcot Railway Centre, Railmotor 93, Fascinating Features: foot
  // gong at the trailing end, steam whistle at the boiler. Before the
  // 1936 code change the electric bells gave 1 start, 2 stop, 3 release.
  let soundingUntil=0,previous,enginePrevious
  function whistle(direction,short){
    const now=context.currentTime
    if(now<soundingUntil)return
    soundingUntil=now+(short?.63:1.48)
    if(vestibule&&direction<0){
      vestibule.play(sounds.gong,.42,note)
      if(!short)vestibule.play(sounds.gong,.35,note,now+.43)
    }else boiler.play(short?sounds.crow:sounds.whistle,.51,note)
  }
  function ring(count){
    for(let i=0;i<count;i++){
      const t=context.currentTime+i*.235
      boiler.play(sounds.bell,.105,.977,t)
      vestibule.play(sounds.bell,.133,1.03,t+.014)
    }
  }
  function station(coach,now){
    if(!previous)return
    const {wait,since,leg,opening,dir,remaining}=coach
    if(previous.leg!==leg){
      boiler.play(sounds.release,.25,.84)
      for(const {trucks} of carriages)trucks[0].wheels.play(sounds.spring,.18,vary())
    }else{
      if(motor&&dir<0){
        if(previous.remaining>14&&remaining<=14)ring(2)
        if(previous.wait>2.6&&wait<=2.6)ring(3)
        if(previous.wait>.17&&wait<=.17)ring(1)
      }
      if(previous.since<leg.turn&&since>=leg.turn)boiler.play(sounds.buffer,.47,vary())
      if(previous.wait>1.76&&wait<=1.76)boiler.play(sounds.release,.23,1.29)
      if(previous.wait>0&&!wait){
        boiler.play(sounds.release,.33,.74)
        if(!motor)boiler.play(sounds.buffer,.17,1.22,now+.37)
      }
    }
    const closing=previous.opening>.08&&opening<=.08
    if(closing||previous.opening<.94&&opening>=.94){
      for(const {doors} of carriages)for(const door of doors)
        door.play(closing?sounds.slam:sounds.rod,closing?.29:.19,vary(),now+Math.random()*.09)
    }
  }

  function update(coach,engine,inside,outside,cab,range){
    const now=context.currentTime
    right.set(1,0,0).applyQuaternion(camera.quaternion)
    for(const move of emitters)move(outside)
    const shut=inside?1-coach.opening:0
    const cutoff=inside?4400-3260*shut:cab?8200:15100
    ease(cabin.frequency,cutoff/(1+.013*Math.max(0,range-27)))
    ease(master.gain,(inside?.74-.12*shut:cab?.85:.92)*(1-smoothstep(range,100,360)))

    station(coach,now)
    const pace=Math.sqrt(Math.abs(engine.speed)/service.speed)
    const effort=smoothstep(acceleration(enginePrevious,engine),-.19,.28)
    hiss((cab?.15:.108)+.056*pace*effort,note*(.89+.19*effort))
    // Four cylinder exhausts per turn. The coupling rods are most
    // apparent drifting into a station with the regulator shut.
    strikes(now,enginePrevious,engine,power.exhaustStride,0,(time,i)=>{
      const stroke=Math.abs(i)%4
      const strength=accents[stroke]*(.65-.345*pace)*(.09+.91*effort)
      const exhaust=blasts[stroke+4*Math.floor(3*Math.random())]
      boiler.play(exhaust,strength,(branch?.94:.83)*(.94+.29*pace)*vary(),time)
      if(stroke%2===0)boiler.play(sounds.rod,(cab?.135:.073)*(1-.38*pace),vary(),time+.021)
    })
    if(!motor)for(const axle of power.axles)
      strikes(now,enginePrevious,engine,joint,axle,time=>boiler.play(sounds.clack,.152*pace,.84*vary(),time))

    const running=Math.sqrt(Math.abs(coach.speed)/service.speed)
    const braking=smoothstep(-acceleration(previous,coach),.16,.59)
    for(const {trucks,bogies} of carriages){
      const angle=bogies.length?Math.sin(bogies[0].rotation.y-bogies[1].rotation.y):0
      const flange=smoothstep(Math.abs(angle)/(2*pivot),.003,.011)
      for(const [i,{wheels,axles,roll,scrape}] of trucks.entries()){
        roll((inside?.24:.147)*running,.51+.59*running+.024*i)
        scrape((.086*flange+.145*braking)*(1-.55*running)*smoothstep(running,0,.28),.87+.21*running+.076*i)
        for(const axle of axles)strikes(now,previous,coach,joint,axle,(time,j)=>{
          const weight=(Math.abs(j)%5===1?.284:.203)*running
          wheels.play(sounds.clack,weight,vary(),time)
          if(inside&&axle===axles[1])wheels.play(sounds.spring,.19*running,vary(),time+.032)
        })
      }
    }
    previous=coach
    enginePrevious=engine
  }
  function quiet(){
    ease(master.gain,0)
    for(const set of loops)set(0)
  }
  // Fittings within arm's reach are heard directly, even with the
  // saloon windows shut. Send them through the train master for mute.
  function fitting(action){
    function play(buffer,level,pitch,delay){
      const node=context.createBufferSource(),gain=context.createGain()
      node.buffer=buffer
      node.playbackRate.value=pitch*vary()
      gain.gain.value=level
      node.connect(gain).connect(master)
      node.start(context.currentTime+delay)
    }
    if(action==='seat'){
      play(sounds.spring,.24,1.2,0)
      play(sounds.rod,.18,.76,.41)
    }else if(action==='latch'){
      play(sounds.rod,.24,1.46,0)
      play(sounds.spring,.1,1.66,.09)
    }else play(sounds.slam,.25,1.18,.5)
  }
  return {update,quiet,whistle,fitting}
}

export function railSound(audio,camera,cars,engines,centre,service){
  const enabled=document.getElementById('trainSound')
  let mix,previous
  function quiet(){
    mix?.quiet()
    mix=previous=null
  }
  function update(coach,engine,inside,outside,cab){
    if(!enabled.checked||!audio.output)return quiet()
    const range=camera.position.distanceTo(cars[Math.floor(cars.length/2)].group.position)
    if(range>=360)return quiet()
    // A skip can cross many stations and wheel turns. Retire old tails
    // with their mixer and start from the new position without a burst.
    if(previous){
      const dt=previous.leg===coach.leg?coach.since-previous.since:previous.remaining+coach.since
      if(dt<0||dt>1)quiet()
    }
    mix??=mixer(audio.output,camera,cars,engines,centre,service)
    mix.update(coach,engine,inside,outside,cab,range)
    previous=coach
  }
  return {update,quiet,fitting:action=>mix?.fitting(action),whistle:(dir,short)=>mix?.whistle(dir,short)}
}
