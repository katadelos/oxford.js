// Capture each thumb separately so the other stick and canvas can still move.
function stick(id){
  const pad=document.getElementById(id),knob=pad.querySelector('span')
  const state={x:0,y:0,since:null,release}
  let pointer
  function steer(e){
    if(e.pointerId!==pointer)return
    const b=pad.getBoundingClientRect()
    const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2
    const r=b.width*.32,length=Math.hypot(dx,dy)
    const factor=Math.min(1,r/(length||1))
    knob.style.transform='translate('+dx*factor+'px,'+dy*factor+'px)'
    const power=Math.max(0,Math.min(1,(length/r-.14)/.86))
    state.x=dx/(length||1)*power
    state.y=-dy/(length||1)*power
    if(power)state.since??=performance.now()
    else state.since=null
  }
  function release(){
    if(pointer===undefined)return
    if(pad.hasPointerCapture(pointer))pad.releasePointerCapture(pointer)
    pointer=undefined
    knob.style.transform=''
    pad.classList.remove('active')
    state.x=state.y=0
    state.since=null
  }
  pad.onpointerdown=e=>{
    if(e.button!==0)return
    if(pointer!==undefined&&pointer!==e.pointerId&&pad.hasPointerCapture(pointer))return
    release()
    pad.setPointerCapture(e.pointerId)
    pointer=e.pointerId
    pad.classList.add('active')
    steer(e)
  }
  pad.onpointermove=steer
  function end(e){
    if(e.pointerId===pointer)release()
  }
  // Capture interrupted before the first move can leave the up or cancel
  // on another element without ever firing lostpointercapture on the pad.
  addEventListener('pointerup',end,true)
  addEventListener('pointercancel',end,true)
  pad.onlostpointercapture=end
  return state
}

export function touchControls(){
  const left=stick('stick'),right=stick('rightStick')
  const leftLabel=document.querySelector('#stick b'),rightLabel=document.querySelector('#rightStick b')
  const hold=document.getElementById('hold'),button=document.getElementById('fast')
  const brake=document.getElementById('motorBrake')
  let braking=false
  brake.onpointerdown=e=>{
    e.preventDefault()
    brake.setPointerCapture(e.pointerId)
    braking=true
  }
  brake.onlostpointercapture=()=>{braking=false}
  let fast=false
  function speed(on){
    fast=on
    button.setAttribute('aria-pressed',String(on))
  }
  // A second thumb tapping while the first steers may not generate a click.
  button.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault()
    speed(!fast)
  }
  button.onclick=e=>{if(!e.detail)speed(!fast)}
  function mode(next,keepLeft=false){
    braking=false
    // A thumb still looking around must not suddenly apply thrust.
    right.release()
    if(!keepLeft)left.release()
    speed(false)
    button.hidden=next!=='walk'&&next!=='flight'
    hold.hidden=true
    leftLabel.textContent=next==='drive'?'Drive · Steer':next==='walk'?'Move':next==='auto'?'Hold 5s to fly':'Lift · Turn'
    rightLabel.textContent=next==='auto'?'Look':'Move'
  }
  function takeover(time){
    const remaining=left.since===null?5:5-(time-left.since/1000)
    hold.hidden=remaining>=5||remaining<=0
    if(!hold.hidden){
      const label='Hold to take control · '+Math.ceil(remaining)+' s'
      if(hold.value!==label)hold.value=label
    }
    return remaining<=0
  }
  function release(){left.release();right.release();speed(false);braking=false}
  addEventListener('blur',release)
  addEventListener('pagehide',release)
  document.addEventListener('visibilitychange',release)
  addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')document.body.classList.add('touch')
  })
  return {left,right,mode,takeover,release,get fast(){return fast},get braking(){return braking}}
}
