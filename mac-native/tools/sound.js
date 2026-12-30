import {footsteps} from '../../src/data/footsteps.js'
import {strikes} from '../../src/data/hoofbeats.js'
import {impacts,rate,sampler} from '../../src/activity/samples.js'
import {world} from '../../src/survey/southRoads.js'
import {voices as railway} from '../../src/rail/voices.js'

const tau=2*Math.PI
const random=(a,b)=>a+Math.random()*(b-a)

// The street effects use the same noise bands, impact recordings and
// resonances as activity/sound.js. Store mono PCM at the mixer's rate.
export async function sound(write){
  const context=new OfflineAudioContext(1,1,rate),make=sampler(context)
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
      if(name==='hooves'||name==='shoes')store(name+'Far',far)
    }
  }
  // Keep the railmotor's communication bell distinct from the tower.
  // The first heavy cylinder take already contains the standard beat.
  const {bell,heavy,light,beat,scrape,...stock}=railway(context)
  for(const [name,buffer] of Object.entries(stock))store(name,buffer)
  store('cabBell',bell)
  for(const buffer of heavy)store('heavy',buffer)
  for(const buffer of light)store('light',buffer)

  const {sin,exp}=Math
  store('bell',make(5.1,t=>.24*sin(1010*t)*exp(-t)+
    (.29*sin(2043*t)+.22*sin(2039*t))*exp(-t*.82)
    +(.22*sin(2451*t)+.13*sin(3084*t)+.22*sin(4216*t))*exp(-1.74*t)))
  store('bird',make(.86,t=>{
    const u=t%.215
    return sin(Math.PI*u/.215)**3*sin(tau*((2360-320*t)*u+560*u*u)+3*sin(138*t))
  }))
  store('wind',make(5.8,(t,l,m)=>(3.3*l+.18*m)*(.7+.18*sin(3*t)+.12*sin(7*t))))
  store('water',make(9.7,(t,l,m,h)=>(1.24*l+.42*m)*(.8+.21*sin(3.5*t))+
    (.53*m+.27*h)*(.36+.21*sin(5*t)+.09*sin(14*t))))
  store('rain',make(4.1,(t,l,m,h,a)=>.6*l+.5*m+.31*h+.23*a+(a>.46?.55*a:0)*sin(27000*t)))
  store('thunder',make(5.6,(t,l,m,h)=>exp(-t*8)*(.83*m+.32*h)+
    (2.4*l+.14*m)*(.83+.21*sin(9*t)+.19*sin(15*t))*exp(-t*.84)))
  store('engine',make(4,(t,l,m)=>(.26*sin(tau*60*t)+.22*sin(tau*60.75*t)+
    .13*sin(tau*120*t)+2.3*l+.25*m)*(.81+.19*sin(tau*10.75*t))))
  let joint=0,next=0,bump=0
  store('wheels',make(4.3,(t,l,m,h,a)=>{
    if(t>=next){joint=t;next=t+random(.042,.151);bump=random(.12,.62)}
    const u=t-joint,after=Math.max(0,u-.025)
    const wood=(.53*sin(tau*91*u)+.35*sin(tau*217*u)+m)*exp(-52*u)
    const rattle=(.39*h+.14*a+.12*sin(tau*1290*after))*Math.min(1,after*800)*exp(-95*after)
    return (1.6*l+.25*m+.053*h)*(.77+.15*sin(7*t)+.08*sin(33*t))+bump*(wood+rattle)
  }))
  // Slightly different overlapping phrases at each side of the street.
  for(const side of ['left','right']){
    const voices=context.createBuffer(1,7*rate,rate),data=voices.getChannelData(0)
    for(let i=0;i<78;i++){
      const fundamental=random(88,194)
      let start=Math.floor(Math.random()*data.length)
      for(let j=0;j<5;j++){
        const hz=fundamental*random(.82,1.2),length=Math.floor(rate*random(.05,.19))
        const a=Math.round(random(320,760)/hz),b=Math.round(random(900,2000)/hz)
        const slope=random(-.068,.064)
        let breath=0
        for(let k=0;k<length;k++){
          const t=k/length,w=tau*hz*k/rate*(1+slope*t)
          breath+=.28*(random(-1,1)-breath)
          data[(start+k)%data.length]+=.029*sin(Math.PI*t)*
            (.84*sin(w)+.51*sin(w*a)+.39*sin(w*(a+1))+.24*sin(w*b)+1.86*breath)
        }
        start+=length+Math.floor(rate*random(0,.075))
      }
    }
    store(side,voices)
  }
  await write('sound.bin',new Blob(chunks))
  await write('sound.json',JSON.stringify({rate,samples,tower:world(306.25,322.05)}))
}
