import {Vector3,MathUtils} from 'three'
import {exhaustStride} from './engine.js'
import {axleOffset,bogieOffset} from './coach.js'

// Synthesised effects. Pressure, whistle pitch and the 40 ft spacing
// between rail joints are illustrative. Wheel dimensions come from the stock.
const joint=12.192,rate=24000,tau=2*Math.PI
const axles=[-bogieOffset-axleOffset,-bogieOffset+axleOffset,bogieOffset-axleOffset,bogieOffset+axleOffset]
const accents=[1,.69,.86,.69]
const {smoothstep}=MathUtils
function samples(context){
  // Split the turbulent noise into low rumble, body and air. Store the
  // short sounds once so individual wheels need no real-time filters.
  function make(seconds,voice){
    const buffer=context.createBuffer(1,Math.ceil(seconds*rate),rate)
    const data=buffer.getChannelData(0)
    let low=0,mid=0,high=0
    for(let i=0;i<data.length;i++){
      const n=Math.random()*2-1,t=i/rate
      low+=(n-low)*.022
      mid+=(n-mid)*.17
      high+=(n-high)*.53
      data[i]=voice(t,low,mid-low,high-mid,n-high)*Math.min(1,(seconds-t)*100)
    }
    return buffer
  }
  const hiss=make(3.7,(t,l,m,h,a)=>1.26*l+(.45*m+.66*h+.29*a)*(1+.17*Math.sin(5*t)+.08*Math.sin(11*t)))
  const rolling=make(4.1,(t,l,m,h)=>(3*l+.36*m+.082*h)*(1+.11*Math.sin(29*t)))
  const beat=make(.33,(t,l,m,h,a)=>{
    const burst=(1-Math.exp(-t*170))*Math.exp(-t*14)
    const thump=Math.sin(tau*(103*t-112*t*t))*Math.exp(-t*32)
    return (3.8*l+1.5*m+.68*h+.21*a)*burst+.35*thump
  })
  const clack=make(.23,(t,l,m,h,a)=>{
    const ring=(hz,decay)=>Math.sin(tau*hz*t)*Math.exp(-t*decay)
    return .58*ring(119,28)+.31*ring(316,37)+.15*ring(1072,20)+.06*ring(2354,44)
      +(.77*m+.52*h+.34*a)*Math.exp(-t*172)
  })
  // Air reaches the lip before the note settles. Let the pitch sag as
  // the valve closes, with a quieter reflection trailing the direct sound.
  let phase=0
  const whistle=make(1.96,(t,l,m,h,a)=>{
    const pressure=smoothstep(t,0,.085)*(1-smoothstep(t,1.04,1.29))
    phase+=tau/rate*(490+48*pressure+2.2*Math.sin(t*36)+19*l)
    const tone=Math.sin(phase)+.45*Math.sin(2*phase+.3)+.18*Math.sin(3*phase)+.08*Math.sin(4*phase)
    const breath=smoothstep(t,0,.03)*(1-smoothstep(t,1.08,1.41))
    return .39*tone*pressure**2*(1+.12*m)+(.38*h+.22*a)*breath
  })
  const note=whistle.getChannelData(0)
  const near=Math.round(rate*.18),far=Math.round(rate*.29)
  for(let i=note.length-1;i>=far;i--)
    note[i]+=.16*note[i-near]+.07*note[i-far]
  return {hiss,rolling,beat,clack,whistle}
}

function mixer(context,camera,cars,engines,centre,topSpeed){
  const sounds=samples(context)
  const cabin=context.createBiquadFilter(),master=context.createGain()
  cabin.type='lowpass'
  cabin.Q.value=-3
  master.gain.value=0
  cabin.connect(master).connect(context.destination)
  const right=new Vector3(),offset=new Vector3()
  const ease=(param,value)=>param.setTargetAtTime(value,context.currentTime,.045)

  function vehicle({group},loop){
    const pan=context.createStereoPanner(),level=context.createGain()
    level.connect(pan).connect(cabin)
    function play(buffer,volume,pitch=1,when=context.currentTime){
      const source=context.createBufferSource(),gain=context.createGain()
      source.buffer=buffer
      source.playbackRate.value=pitch
      gain.gain.value=volume
      source.loop=buffer===loop
      source.connect(gain).connect(level)
      source.start(when,source.loop?Math.random()*buffer.duration:0)
      return {source,gain}
    }
    const bed=play(loop,0)
    function move(outside,volume,pitch){
      offset.subVectors(group.position,camera.position)
      const d=offset.length()
      // Give the remote chase camera a closer listening position.
      const falloff=outside?100:loop===sounds.rolling?12:36
      ease(level.gain,1/(1+(d/falloff)**1.55))
      ease(pan.pan,.78*offset.dot(right)/Math.max(5,d))
      ease(bed.gain.gain,volume)
      ease(bed.source.playbackRate,pitch)
    }
    return {play,move}
  }
  const tanks=engines.map(engine=>vehicle(engine,sounds.hiss))
  const coaches=cars.map(car=>vehicle(car,sounds.rolling))
  let soundingUntil=0,previous=null
  function whistle(i){
    if(previous===null||context.currentTime<soundingUntil)return
    soundingUntil=context.currentTime+1.55
    tanks[i].play(sounds.whistle,.49,i?1:.968)
  }
  function quiet(){
    if(previous===null)return
    ease(master.gain,0)
    previous=null
  }
  function update(distance,speed,direction,inside,outside,range){
    right.set(1,0,0).applyQuaternion(camera.quaternion)
    ease(cabin.frequency,inside?820:14500)
    ease(master.gain,(inside ? .53 : .92)*(1-smoothstep(range,100,360)))
    const v=Math.abs(speed),running=Math.sqrt(v/topSpeed)
    tanks.forEach((tank,i)=>tank.move(outside,.105-.055*running,.91+.07*i))
    coaches.forEach(car=>car.move(outside,.22*running,.53+.58*running))

    // Schedule in audio time just ahead of the picture. Interpolate every
    // crossing, including multiple exhaust beats in a slow graphics frame.
    const ahead=distance+speed*.12
    const from=previous
    previous=ahead
    if(from===null||!v||Math.abs(ahead-from)>6)return
    const now=context.currentTime
    function crossings(stride,offset,hit){
      const a=(from+offset)*direction,b=(ahead+offset)*direction
      for(let i=Math.floor(a/stride)+1;i*stride<=b;i++){
        const time=now+.12-(b-i*stride)/v
        hit(Math.max(now,time),i)
      }
    }
    const lead=tanks[direction>0?1:0]
    crossings(exhaustStride,0,(time,i)=>{
      const strength=accents[Math.abs(i)%4]*(.62-.29*running)
      lead.play(sounds.beat,strength,.76+.66*running+.1*Math.random(),time)
    })
    coaches.forEach((car,i)=>{
      // Keep the axle pairs of the centre coach distinct in the wide view.
      const weight=outside&&i!==1 ? .31 : 1
      for(const axle of axles){
        crossings(joint,centre(i)+axle,time=>{
          car.play(sounds.clack,weight*running*(.21+.09*Math.random()),.93+.14*Math.random(),time)
        })
      }
    })
  }
  return {update,quiet,whistle}
}

export function railSound(camera,cars,engines,centre,topSpeed){
  const enabled=document.getElementById('trainSound')
  let context,mix,standby
  function unlock(){
    if(!enabled.checked)return
    context??=new AudioContext()
    if(!standby&&context.state!=='running')context.resume()
  }
  addEventListener('pointerup',unlock)
  addEventListener('keydown',unlock)
  enabled.onchange=()=>enabled.checked?unlock():quiet()
  function quiet(){
    mix?.quiet()
    // Let even the longest whistle expire under the fade before sleeping.
    if(context&&!standby)standby=setTimeout(()=>context.suspend(),2100)
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()})
  function update(distance,speed,direction,inside,outside){
    if(!enabled.checked||!context||document.hidden)return
    const range=camera.position.distanceTo(cars[1].group.position)
    if(range>=360)return quiet()
    if(standby){
      clearTimeout(standby)
      standby=null
      context.resume()
    }
    mix??=mixer(context,camera,cars,engines,centre,topSpeed)
    mix.update(distance,speed,direction,inside,outside,range)
  }
  return {update,quiet,whistle:i=>mix?.whistle(i)}
}
