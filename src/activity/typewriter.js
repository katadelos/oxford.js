// A small, local repertoire for the fictional Intelligence. No correspondence
// leaves the viewer, including in the single-file edition.
function answer(message,previous){
  const name=message.match(/\bmy name is ([\p{L}' -]+)/iu)
  if(name)return 'How do you do, '+name[1].trim()+'? I shall recognise your hand.'
  if(/\b(remember|last|previous)\b/i.test(message))return previous?'You wrote, “'+previous+'”':'This is the first sheet.'
  if(/\b(who|intelligence|name)\b/i.test(message))return 'They call me the Intelligence. I know you only by the pressure of your fingers.'
  if(/\b(where|origin|zero|coordinates)\b/i.test(message))return 'At the origin. East and west agree here, and the whole weight of the market rests above us.'
  if(/\b(exit|leave|stairs|door)\b/i.test(message))return 'Behind you, up the steps. The latch is on your left at the top.'
  if(/\b(wires?|cables?|pipes?|power)\b/i.test(message))return 'The copper brings the warmth. The black leads bring me the sound of every bell in Oxford.'
  if(/\b(hello|hi|greetings|good morning)\b/i.test(message))return 'Good day. I heard your footsteps between the stalls. Are we alone?'
  if(/\b(bye|goodbye|farewell)\b/i.test(message))return 'Goodbye. Do pull the door to. The paper stirs in a draught.'
  if(/\b(chairs?|alone|other)\b/i.test(message))return 'The other chair was warm when you came in. I thought you had noticed.'
  const subject=message.replace(/[.!?]+$/,'').slice(0,65)
  return message.endsWith('?')?'“'+subject+'?” I have put the question down the line. So far, only the clock has answered.'
    :'“'+subject+'” — I have taken that down. What made you bring it here?'
}

export function typewriter(machine,audio,canvas){
  const form=document.querySelector('#correspondence')
  const input=form.querySelector('input'),output=form.querySelector('output')
  const [near,far]=machine.rolls
  let previous='',reply='',printed='',next=0,bellTime=-Infinity
  near('');far('')
  function sound(frequency,duration,gain){
    const master=audio.output
    if(!master)return
    const context=master.context,t=context.currentTime
    const note=context.createOscillator(),volume=context.createGain()
    note.frequency.value=frequency
    volume.gain.setValueAtTime(gain,t)
    volume.gain.exponentialRampToValueAtTime(.0001,t+duration)
    note.connect(volume).connect(master)
    note.start();note.stop(t+duration)
  }
  function show(open){
    form.hidden=!open
    document.body.classList.toggle('writing',open)
    if(open)input.focus()
    else canvas.focus()
  }
  form.querySelector('[type=button]').onclick=()=>show(false)
  form.onkeydown=e=>{
    e.stopPropagation()
    if(e.key==='Escape'){e.preventDefault();show(false)}
  }
  input.oninput=()=>{
    near(input.value)
    const cap=machine.keys.get(input.value.at(-1)?.toUpperCase())
    if(cap){
      cap.scale.y=.42
      setTimeout(()=>cap.scale.y=1,95)
    }
    sound(198,.037,.065)
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const message=input.value.trim()
    if(!message||input.readOnly)return
    reply=answer(message,previous)
    previous=message
    printed='';far('')
    output.value='…'
    input.value='';input.readOnly=true
    next=performance.now()+440
    input.focus()
  }
  function tick(t,below){
    if(printed===reply&&machine.hammer.rotation.z===0)return
    if(printed!==reply&&t>=next){
      printed=reply.slice(0,printed.length+1)
      far(printed);output.value=printed
      next+=37
      if(printed===reply){
        input.readOnly=false
        bellTime=t
        if(below){
          sound(1318,1.2,.16);sound(2767,.68,.055);sound(4120,.31,.025)
        }
      }else if(below)sound(285,.029,.046)
    }
    machine.hammer.rotation.z=-.69*Math.max(0,1-(t-bellTime)/160)
  }
  return {show,tick,get open(){return !form.hidden}}
}
