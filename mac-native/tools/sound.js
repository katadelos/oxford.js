import {footsteps} from '../../src/data/footsteps.js'
import {strikes} from '../../src/data/hoofbeats.js'
import {impacts,rate,sampler,flightSamples} from '../../src/activity/samples.js'
import {roadTakes} from '../../src/activity/roadSound.js'
import {breweryTakes} from '../../src/activity/brewerySound.js'
import {cooperTakes} from '../../src/activity/cooperSound.js'
import {voices as railway} from '../../src/rail/voices.js'

const tau=2*Math.PI
const random=(a,b)=>a+Math.random()*(b-a)

// The street effects use the same noise bands, impact recordings and
// resonances as activity/sound.js. Store mono PCM at the mixer's rate.
export async function sound(write){
  const context={createBuffer(channels,length,sampleRate){
    if(channels!==1)throw Error('Expected mono effect')
    const data=new Float32Array(length)
    return {sampleRate,getChannelData:()=>data}
  }}
  const make=sampler(context)
  const samples={},chunks=[]
  let cursor=0
  function store(name,buffer){
    const data=buffer.getChannelData(0)
    const pcm=new Int16Array(Math.round(data.length*rate/buffer.sampleRate))
    for(let i=0;i<pcm.length;i++){
      const p=i*buffer.sampleRate/rate,j=Math.floor(p)
      const value=data[j]+((data[j+1]??0)-data[j])*(p-j)
      pcm[i]=Math.round(Math.max(-1,Math.min(1,value))*32767)
    }
    ;(samples[name]??=[]).push([cursor,pcm.length])
    chunks.push(pcm)
    cursor+=pcm.length
  }
  for(const [name,bank] of Object.entries({...footsteps,hooves:strikes})){
    for(const [near,far] of impacts(context,bank)){
      store(name,near)
      if(['hooves','shoes','boots','grass','snow','boards'].includes(name))store(name+'Far',far)
    }
  }
  for(const [name,takes] of Object.entries({...cooperTakes,...breweryTakes,...roadTakes}))
    for(const sample of takes(make))store(name,sample)
  // Keep the railmotor's communication bell distinct from the tower.
  // The first heavy cylinder take already contains the standard beat.
  const {bell,heavy,light,beat,scrape,...stock}=railway(context)
  for(const [name,buffer] of Object.entries(stock))store(name,buffer)
  store('cabBell',bell)
  for(const buffer of heavy)store('heavy',buffer)
  for(const buffer of light)store('light',buffer)

  const {sin,exp}=Math
  store('bird',make(.86,t=>{
    const u=t%.215
    return sin(Math.PI*u/.215)**3*sin(tau*((2360-320*t)*u+560*u*u)+3*sin(138*t))
  }))
  for(const [name,buffer] of Object.entries(flightSamples(make)))store(name,buffer)
  store('thunder',make(5.6,(t,l,m,h)=>exp(-t*8)*(.83*m+.32*h)+
    (2.4*l+.14*m)*(.83+.21*sin(9*t)+.19*sin(15*t))*exp(-t*.84)))
  let joint=0,next=0,bump=0
  store('wheels',make(4.3,(t,l,m,h,a)=>{
    if(t>=next){joint=t;next=t+random(.042,.151);bump=random(.12,.62)}
    const u=t-joint,after=Math.max(0,u-.025)
    const wood=(.53*sin(tau*91*u)+.35*sin(tau*217*u)+m)*exp(-52*u)
    const rattle=(.39*h+.14*a+.12*sin(tau*1290*after))*Math.min(1,after*800)*exp(-95*after)
    return (1.6*l+.25*m+.053*h)*(.77+.15*sin(7*t)+.08*sin(33*t))+bump*(wood+rattle)
  }))
  for(const chunk of chunks)await write('sound.bin',chunk)
  await write('sound.json',JSON.stringify({rate,samples}))
}
