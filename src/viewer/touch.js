// Touch input is independent of the look pointer so both thumbs can move together.
export function touchControls(){
  const stick=document.querySelector('#stick'),knob=stick.firstElementChild
  const state={forward:0,right:0,lift:0,release}
  for(const button of document.querySelectorAll('#lift button')){
    button.onpointerdown=e=>{
      button.setPointerCapture(e.pointerId)
      state.lift=Number(button.value)
    }
    button.onlostpointercapture=()=>state.lift=0
  }
  let pointer
  function steer(e){
    if(e.pointerId!==pointer)return
    const b=stick.getBoundingClientRect()
    const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2
    const r=b.width*.32,length=Math.hypot(dx,dy)
    const factor=Math.min(1,r/(length||1))
    knob.style.transform='translate('+dx*factor+'px,'+dy*factor+'px)'
    const power=Math.max(0,Math.min(1,(length/r-.1)/.9))
    state.right=dx/(length||1)*power
    state.forward=-dy/(length||1)*power
  }
  stick.onpointerdown=e=>{
    if(pointer!==undefined)return
    pointer=e.pointerId;stick.setPointerCapture(pointer);steer(e)
  }
  stick.onpointermove=steer
  function centre(){
    pointer=undefined;knob.style.transform=''
    state.forward=state.right=0
  }
  stick.onlostpointercapture=centre
  function release(){centre();state.lift=0}
  addEventListener('blur',release)
  addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')document.body.classList.add('touch')
  })
  return state
}
