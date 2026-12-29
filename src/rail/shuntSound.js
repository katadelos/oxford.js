import {MathUtils,Vector3} from 'three'
import {doppler,sampler} from '../activity/samples.js'
import {railVoices} from './sound.js'
import {panelLength} from './trackPanel.js'

const {smoothstep}=MathUtils
const accents=[1,.71,.84,.76],vary=()=>.946+.108*Math.random()

// Three loose links striking one another or drawing tight under load.
// Leave a little scrape before the final bite of the hook.
function drawgear(context){
  const make=sampler(context),{sin,exp}=Math
  const metal=(t,f)=>sin(t*f*2*Math.PI)*exp(-17*t)
  const chain=make(.72,(t,l,m,h)=>{
    const v=Math.max(0,t-.037),w=Math.max(0,t-.123)
    return .23*metal(t,461)+.21*metal(t,1467)+.13*metal(t,3158)+.49*h*exp(-t*92)
      +.31*metal(v,614)+.18*metal(v,1890)+.16*metal(w,731)+.22*metal(w,1389)
  })
  const strain=make(.52,(t,l,m,h)=>{
    const v=Math.max(0,t-.178)
    const drag=(1-exp(-44*t))*exp(-14*v)*(.52+.42*sin(213*t+1.21*sin(t*67)))
    return (.54*m+.29*h+.16*sin(t*(2918+820*t)+1.43*sin(t*88)))*drag
      +.33*metal(v,213)+.19*metal(v,874)+.13*metal(v,1392)
  })
  return {chain,strain}
}

function yard(output,camera,engine){
  const context=output.context,sounds=railVoices(context),{chain,strain}=drawgear(context)
  const filter=context.createBiquadFilter(),master=context.createGain()
  filter.type='lowpass'
  filter.Q.value=-3
  master.gain.value=0
  filter.connect(master).connect(output)
  const right=new Vector3(),p=new Vector3()
  const ease=(control,value)=>control.setTargetAtTime(value,context.currentTime,.042)
  const loops=[]
  function emitter(z,y,reach){
    const pan=context.createStereoPanner(),gain=context.createGain(),shift=doppler()
    gain.connect(pan).connect(filter)
    let ratio=1
    function position(){
      p.set(0,y,z).applyMatrix4(engine.group.matrixWorld)
      ratio=shift(context.currentTime,camera.position,p.x,p.y,p.z)
      const d=p.sub(camera.position).length()
      ease(gain.gain,1/(1+(d/reach)**1.64))
      ease(pan.pan,.88*right.dot(p)/Math.max(3,d))
    }
    function play(buffer,volume,pitch=1,delay=0,loop=false){
      const voice=context.createBufferSource(),level=context.createGain()
      voice.buffer=buffer
      voice.loop=loop
      voice.playbackRate.value=pitch*ratio
      level.gain.value=volume
      voice.connect(level).connect(gain)
      voice.start(context.currentTime+delay,loop?Math.random()*buffer.duration:0)
      return {voice,level}
    }
    function loop(buffer){
      let source
      function set(level,rate){
        if(level<.001){
          if(source){
            ease(source.level.gain,0)
            source.voice.stop(context.currentTime+.24)
            source=null
          }
          return
        }
        source??=play(buffer,0,rate,0,true)
        ease(source.level.gain,level)
        ease(source.voice.playbackRate,rate*ratio)
      }
      loops.push(set)
      return set
    }
    return {position,play,loop}
  }
  const chimney=emitter(2.43,3.32,36),gear=emitter(.14,.64,16),hook=emitter(-4.28,1.03,21)
  const hiss=chimney.loop(sounds.hiss),rumble=gear.loop(sounds.rolling),squeal=gear.loop(sounds.scrape)
  let previous,loaded=false
  function quiet(){
    for(const stop of loops)stop(0)
    ease(master.gain,0)
    previous=null
  }
  function move(dt,{speed,distance,whistle,couple,uncouple,braking,loaded:coupled},range){
    const v=Math.abs(speed),pace=Math.min(1,Math.sqrt(v/5))
    const jump=previous&&(dt>1||Math.abs(distance-previous.distance)>Math.max(.72,dt*9))
    if(jump)quiet()
    if(coupled!==undefined)loaded=coupled
    right.set(1,0,0).applyQuaternion(camera.quaternion)
    chimney.position()
    gear.position()
    hook.position()
    ease(master.gain,.84*(1-smoothstep(range,72,278)))
    ease(filter.frequency,14300/(1+.021*Math.max(0,range-15)))
    const acceleration=previous&&dt>0?(v-Math.abs(previous.speed))/dt:0
    const effort=braking?0:smoothstep(acceleration,-.26,.28)
    const brake=braking?1:smoothstep(-acceleration,.17,.55)
    hiss(.082+.08*pace*effort,.83+.17*effort)
    rumble(.147*pace,.45+.33*pace)
    squeal(.152*brake*smoothstep(v,0,.48),.82+.23*pace)
    if(whistle)chimney.play(sounds.crow,.43,.957*vary())
    if(couple){
      loaded=true
      hook.play(sounds.buffer,.56,.86*vary())
      hook.play(sounds.spring,.26,.84,.068)
      hook.play(chain,.29,1.03,.193)
      hook.play(chain,.19,1.17,.413)
    }
    if(uncouple){
      loaded=false
      hook.play(strain,.21,1.36)
      hook.play(chain,.36,1.17,.209)
      hook.play(sounds.rod,.21,.75,.394)
    }
    if(previous&&!jump){
      if(brake>.6&&!previous.brake)gear.play(sounds.release,.17,1.41)
      if(!v&&previous.speed){
        gear.play(sounds.spring,.16,.87)
        hook.play(loaded?sounds.buffer:sounds.rod,loaded?.23:.13,.79,.114)
      }
      if(v&&!previous.speed){
        chimney.play(sounds.release,.244,.786)
        if(loaded){
          hook.play(speed<0?sounds.buffer:strain,.33,.92)
          hook.play(chain,.17,speed<0?.85:1.13,.206)
          hook.play(sounds.spring,.14,.72,.34)
        }
      }
      if(v&&speed*previous.speed>=0){
        // Schedule each crossing in the audio clock, including on
        // reversal. A slipping frame does not turn the rods into a chord.
        const dir=Math.sign(speed),lead=.082
        const a=dir*(previous.distance+lead*previous.speed),b=dir*(distance+lead*speed)
        const delay=d=>Math.max(0,lead-(b-d)/v)
        const stride=engine.exhaustStride
        for(let j=Math.floor(a/stride)+1;j*stride<=b;j++){
          const stroke=Math.abs(j)%4,t=delay(j*stride)
          const blast=sounds.heavy[stroke+4*Math.floor(Math.random()*3)]
          const strength=accents[stroke]*(.067+.472*effort)*(1-.26*pace)
          chimney.play(blast,strength,(.862+.151*pace)*vary(),t)
          gear.play(sounds.rod,(stroke%2?.067:.108)*(.79+.32*pace),vary(),t+.027)
          if(loaded&&!stroke)hook.play(speed<0?sounds.spring:chain,.084*pace,.82*vary(),t+.112)
        }
        for(const z of engine.axles??[]){
          const joint=(Math.floor((a+dir*z)/panelLength)+1)*panelLength-dir*z
          if(joint<=b)gear.play(sounds.clack,.142*pace,.82*vary(),delay(joint))
        }
      }
    }
    previous={speed,distance,brake:brake>.6}
  }
  return {move,quiet}
}

export function shuntSound(audio,camera,engine){
  const enabled=document.getElementById('trainSound'),point=new Vector3()
  let mix,active=false
  return (dt,state)=>{
    const range=camera.position.distanceTo(engine.group.getWorldPosition(point))
    if(!enabled.checked||!audio.output||!state||range>=278){
      if(active)mix.quiet()
      active=false
      return
    }
    mix??=yard(audio.output,camera,engine)
    mix.move(dt,state,range)
    active=true
  }
}
