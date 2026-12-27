import {landmarks,illustration} from '../../src/viewer/landmarks.js'
import {mount,icon} from './controls.js'

// Keep a single live city, camera and pair of sticks across all three layouts.
export function preview(doc){
  const root=doc.body,$=id=>doc.getElementById(id)
  const style=doc.createElement('link')
  style.rel='stylesheet'
  style.href=new URL('./mobile.css',import.meta.url)
  doc.head.append(style)
  root.classList.add('mobile','touch')
  const select=doc.querySelector('.destination select'),settings=$('settings')
  const places=Array.from(select.options,o=>o.text)
  const drawings=new Map(landmarks.map(([place,key])=>[place,illustration(key)]))
  const art=name=>drawings.get(name)||icon('pin')
  const ui=mount(root,{places,settings,art,run})
  const look=doc.createElement('div')
  look.className='lookHint'
  root.append(look)
  const preferences=doc.createElement('div')
  preferences.className='phoneOptions'
  preferences.innerHTML=`
    <label>Joystick size<select>
      <option value="86">Small</option><option value="" selected>Medium</option><option value="126">Large</option>
    </select></label>
    <label>Gesture tips<input type="checkbox" role="switch" checked></label>
    <label>Joystick on right when walking<input type="checkbox" role="switch"></label>`
  $('time').closest('label').before(preferences)
  const [size,tips,swap]=preferences.querySelectorAll('select,input')
  size.onchange=()=>root.style.setProperty('--preferred-size',size.value?size.value+'px':'')
  tips.onchange=()=>look.hidden=!tips.checked
  swap.onchange=()=>root.classList.toggle('swap',swap.checked)
  const camera=$('viewpoint').cloneNode(true)
  camera.removeAttribute('id')
  camera.className='flightKey'
  camera.onclick=()=>$('viewpoint').click()
  root.append(camera)
  const has=name=>root.classList.contains(name)
  let layout,mode
  function sync(){
    if(!has('handset'))return
    const next=has('flying')?'fly':has('walking')?'walk':'orbit'
    if(mode!==next){
      mode=next
      look.textContent=mode==='orbit'?'Drag to orbit · Pinch to zoom':'Drag to look around'
      look.hidden=has('riding')||!tips.checked
    }
    const action=$('mode').textContent
    camera.querySelector('span').textContent=$('viewpoint').querySelector('span').textContent
    camera.ariaLabel=camera.querySelector('span').textContent
    ui.render({layout,mode,action,place:select.value,riding:has('riding'),
      // The carriage offer can change as the player walks. Read it on opening.
      get hail(){return $('cab').hidden||$('hail').hidden?'':$('hail').textContent}
    })
  }
  function run(cmd,i){
    if(cmd==='visit'||cmd==='next'||cmd==='prev'){
      const index=cmd==='visit'?i:select.selectedIndex+(cmd==='next'?1:-1)
      select.selectedIndex=(index+places.length)%places.length
      select.dispatchEvent(new Event('change'))
      return
    }
    const ids={map:'atlasButton',land:'mode',walk:'mode',orbit:mode==='fly'?'fly':'mode',leave:'mode'}
    $(ids[cmd]||cmd).click()
  }
  const observer=new MutationObserver(changes=>{
    if(changes.some(c=>c.target!==root||c.oldValue!==root.className))sync()
  })
  observer.observe(root,{attributes:true,attributeFilter:['class'],attributeOldValue:true})
  observer.observe($('street'),{attributes:true,attributeFilter:['href']})
  for(const id of ['mode','viewpoint'])observer.observe($(id),{childList:true,subtree:true})
  $('view').addEventListener('pointermove',e=>{if(e.buttons)look.hidden=true})
  $('survey').addEventListener('click',ui.close)
  $('fullscreen').addEventListener('click',ui.close)
  const fast=$('fast')
  return name=>{
    ui.close()
    root.classList.remove('quiet')
    $('tools').append(settings)
    layout=name
    mode=null
    const active=root.classList.toggle('handset',layout!=='current')
    fast.innerHTML=active?icon('speed')+'Fast':'Fast'
    sync()
  }
}
