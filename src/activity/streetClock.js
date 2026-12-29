import {profile} from '../engine/profile.js'

// Fixed simulation time is independent of render cadence. Hold the cursor
// during map visits and hidden tabs, with bounded catch-up after a long task.
export function streetClock(population,train,view,paused,inspect){
  function advance(dt){
    const {walking,below,indoors,eye,pos,night,flyerPosition}=view()
    const onStreet=walking&&!below&&!indoors
    population.advanceCrossingWalkers(dt,train.clock)
    population.carts.advance(dt,onStreet?pos:eye,night,onStreet)
    if(!below)population.simulate(dt,eye,walking,flyerPosition)
    inspect()
  }
  const period=1000/30
  let stamp,timer
  function stop(){
    clearTimeout(timer)
    stamp=undefined
  }
  function tick(){
    const now=performance.now()
    if(paused())stamp=undefined
    else if(stamp===undefined){
      stamp=now
      advance(0)
    }else{
      stamp=Math.max(stamp,now-3*period)
      while(stamp+period<=now){
        stamp+=period
        advance(period/1000)
        // A busy street can take most of the interval on a phone. Don't
        // let a late timer run three such steps and delay the next frame
        // enough to repeat the same burst. Keep each physics step fixed.
        if(profile.compact&&stamp+period<=now&&performance.now()-now>=period/4){
          // Drop whole overdue steps, preserving the interpolation phase.
          stamp+=Math.floor((now-stamp)/period)*period
          break
        }
      }
    }
    const wait=stamp===undefined?period:stamp+period-performance.now()
    timer=setTimeout(tick,Math.max(1,Math.ceil(wait)))
  }
  return {
    stop,
    start(){stop();tick()},
    alpha(now){return stamp===undefined?0:Math.min(1,Math.max(0,(now-stamp)/period))}
  }
}
