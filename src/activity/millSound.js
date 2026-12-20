import {grid,world} from '../survey/southRoads.js'
import {millFloors} from '../survey/millLayout.js'
import {millRace} from '../survey/witneyMill.js'

// Reconstructed colours, not recordings. The shaft's belt joint passes
// once a revolution. The shuttle hits opposite boxes twice per turn.
// Split sustained sounds from the impacts to keep those on machine time.
const tau=Math.PI*2
const tone=(hz,t)=>Math.sin(tau*hz*t)
const voices={
  shaft:(t,l,m,h)=>.84*l+.24*m+.08*h+.08*tone(62,t)+.044*tone(124,t),
  wire:(t,l,m,h)=>.71*l+.36*m+.15*h+.057*tone(194,t)+.026*tone(392,t),
  thread:(t,l,m,h)=>.59*l+.31*m+.1*h+.065*tone(317,t)+.037*tone(319,t),
  steam:(t,l,m,h)=>1.47*l+.37*m+.15*h+.087*tone(45,t),
  bath:(t,l,m,h)=>(1.2*l+.52*m+.098*h)*(.79+.2*tone(3,t)),
  race:(t,l,m,h)=>1.1*l+.37*m+.2*h,
  fabric:(t,l,m,h)=>(.41*l+.38*m+.17*h)*(.57+.4*tone(2,t))
}
const kinds={
  carding:'wire',spinning:'thread',winding:'thread',weaving:'shaft',
  fulling:'bath',scouring:'bath',dyeing:'bath',raising:'wire',shearing:'wire',
  baling:'shaft',boiler:'steam',engine:'steam',folding:'fabric',inspection:'fabric',fleece:'fabric'
}
const [millX,millZ]=world(-15565,-3850)
const [wheelX,wheelZ]=world(millRace.a,millRace.b)
const floats=millRace.radians*millRace.floats/tau
export function millSound(camera,make,voice,pan,cart){
  const sources=[],buffers={},playing=new Map(),best=new Map()
  for(const {room,layout,floor} of millFloors){
    for(const {id,x,z} of layout){
      const kind=kinds[id]
      if(!kind)continue
      const [X,Z]=room.world(x,z)
      sources.push({id,kind,room,x:X,y:floor+1.36,z:Z})
    }
  }
  function strike(kind,gain,side,rate=1){
    if(!buffers[kind]){
      const [body,ring,decay,noise]={
        shuttle:[312,1263,46,.59],stock:[84,163,13,.42],lash:[192,529,52,.64],
        valve:[51,116,11,.93],bale:[68,132,19,.37],clutch:[243,716,31,.72]
      }[kind]
      buffers[kind]=make(.47,(t,l,m,h)=>Math.exp(-decay*t)*
        (.52*tone(body,t)+.23*tone(ring,t)+.56*l+noise*(m+.69*h)))
    }
    voice(buffers[kind],gain,side,rate)
  }
  let previous
  return (seconds,drays)=>{
    const eye=camera.position
    const beat=(hz,offset=0)=>seconds-previous<.4&&Math.floor(seconds*hz+offset)!==Math.floor(previous*hz+offset)
    for(const d of drays){
      if(!d.visible)continue
      const distance=Math.hypot(d.x-eye.x,d.y+1-eye.y,d.z-eye.z)
      if(distance>48)continue
      if(d.pace>0)cart(d,d.horse,d.rear,d.h,d.y)
      if(d.loading||d.unloading){
        const gain=.27/(1+(distance/8)**2),side=pan(d.x,d.z,distance)
        const speed=Math.abs(d.hook.speed)
        if(speed>.12&&beat(6))strike('lash',gain*Math.min(.47,speed*.23),pan(d.hook.x,d.hook.z,distance),1.62)
        if(beat(.2,.035))strike('bale',gain,side)
        if(beat(.2,.83))strike('clutch',gain*.58,side,.73)
      }
    }
    for(const track of playing.values())track.active=false
    if(Math.abs(eye.x-millX)<153&&Math.abs(eye.z-millZ)<126){
      best.clear()
      const [a,b]=grid(eye.x,eye.z)
      const wheel=Math.hypot(eye.x-wheelX,eye.y-millRace.water,eye.z-wheelZ)
      if(wheel<35){
        const level=1/(1+(wheel/9)**2),side=pan(wheelX,wheelZ,wheel)
        let rush=playing.get('race')
        if(!rush){
          buffers.race??=make(4,voices.race)
          rush=voice(buffers.race,0,side,1,true)
          playing.set('race',rush)
        }
        rush.active=true
        rush(level*(.18+.056*Math.sin(tau*floats*seconds)),1,side)
        if(beat(floats))strike('stock',level*.17,side,.64)
      }
      for(const s of sources){
        const r=(s.x-eye.x)**2+(s.y-eye.y)**2+(s.z-eye.z)**2
        if(r>29*29)continue
        const [x,z]=s.room.local(a,b)
        const inside=Math.abs(x)<s.room.width/2&&z<0&&z> -s.room.depth
        const level=(inside?1:.26)*(Math.abs(eye.y-s.y)<2.07?1:.19)/(1+r/(6.8**2))
        if(level<.015||level<=(best.get(s.kind)?.level??0))continue
        best.set(s.kind,{s,d:Math.sqrt(r),level})
      }
      for(const [kind,{s,d,level}] of best){
        const side=pan(s.x,s.z,d),{id}=s
        let track=playing.get(kind)
        if(!track){
          buffers[kind]??=make(2,voices[kind])
          track=voice(buffers[kind],0,side,1,true)
          playing.set(kind,track)
        }
        track.active=true
        const draw=id==='spinning'?Math.sin(tau*seconds/6):0
        const pulse=kind==='steam'?Math.cos(tau*seconds*1.5):0
        const strength=kind==='fabric'?.062:.189+.037*draw+.03*pulse
        track(level*strength,id==='shearing'?1.39:1+.1*draw,side)
        if(id==='weaving'&&beat(2)){
          const k=Math.floor(2*seconds)%2?1:-1
          strike('shuttle',.33*level,side*.8+k*.17,1+k*.052)
        }else if(id==='fulling'&&beat(1.5))strike('stock',.47*level,side,.97)
        else if(id==='engine'&&beat(1.5))strike('valve',.31*level,side)
        else if(id==='spinning'&&beat(1/3))strike('clutch',.23*level,side)
        else if(id==='baling'&&beat(.2,.39)&&seconds%120<26)strike('stock',.36*level,side,.78)
        if((kind==='wire'||kind==='shaft'||kind==='thread')&&beat(1,.25))strike('lash',.1*level,side)
      }
    }
    for(const [kind,track] of playing){
      if(track.active)continue
      track.stop()
      playing.delete(kind)
    }
    previous=seconds
  }
}
