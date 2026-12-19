import {world} from '../survey/southRoads.js'

const actionKeys=['Digit1','Digit2','ArrowUp','ArrowDown']
const verbs=['Upper','Lower','Fill','Empty']

export function lockKeeper(traffic,canvas){
  const panel=document.getElementById('lock')
  const status=panel.querySelector('output'),toggle=panel.querySelector('button')
  const controls=document.getElementById('lockGear')
  const actions=[...controls.querySelectorAll('button')]
  const skip=document.getElementById('lockNext')
  const locations=traffic.locks.map(lock=>({lock,point:world(lock.site.a,lock.site.b)}))
  let active,hint,until
  function manual(value){
    active.manual=value
    controls.hidden=!value
    toggle.setAttribute('aria-expanded',String(value))
    toggle.firstChild.data=value?'Auto ':'Work lock '
    hint=null
    canvas.focus()
  }
  function use(action){
    if(!active.manual)manual(true)
    hint=active.start(action)
    if(hint)status.value=hint
    until=performance.now()+1800
    canvas.focus()
  }
  toggle.onclick=()=>manual(!active.manual)
  actions.forEach((button,i)=>button.onclick=()=>use(i))
  skip.onclick=()=>{
    if(!active.boat)traffic.nextBoat(active)
    hint=null
    canvas.focus()
  }
  function key(e){
    if(!active)return false
    if(e.code==='KeyL'||active.manual&&e.code==='Escape'){
      if(!e.repeat)manual(!active.manual)
    }else if(e.code==='KeyN'&&!skip.hidden){
      if(!e.repeat)skip.click()
    }else if(active.manual&&e.code==='Space'){
      const action=active.next()
      if(action!==undefined&&!e.repeat)use(action)
    }else if(active.manual&&actionKeys.includes(e.code)){
      if(!e.repeat)use(actionKeys.indexOf(e.code))
    }else return false
    return true
  }
  function update(pos,allowed){
    const nearby=allowed&&locations.find(({point:[x,z]})=>(pos.x-x)**2+(pos.z-z)**2<48**2)
    if(nearby?.lock!==active){
      if(active)active.manual=false
      active=nearby?.lock
      panel.hidden=!active
      if(!active)return
      controls.hidden=true
      toggle.setAttribute('aria-expanded','false')
      toggle.firstChild.data='Work lock '
      hint=null
    }
    if(!active)return
    const {site,level,boat,motion,gates}=active
    const next=active.next()
    const state=motion?motion.action>1?(motion.action===2?'Filling':'Emptying')+' '+Math.round(level*100)+'%'
      :(motion.open?'Opening ':'Closing ')+(motion.action?'lower':'upper')+' gate'
      :active.passage?(active.departing?'Boat leaving':'Boat entering')
      :gates[0]?'Upper gate open':gates[1]?'Lower gate open':level?'Full':'Empty'
    const travel=boat?boat.direction>0?'Downbound':'Upbound':'No boat'
    const text=hint&&performance.now()<until?hint:site.number+' · '+travel+' · '+state
    if(status.value!==text)status.value=text
    skip.hidden=!!boat||!!motion
    if(!active.manual)return
    actions.forEach((button,i)=>{
      const label=(i<2?(gates[i]?'Close ':'Open ')+verbs[i].toLowerCase():verbs[i])+' '
      if(button.firstChild.data!==label)button.firstChild.data=label
      button.classList.toggle('suggest',i===next)
      const blocked=String(!!active.blocked(i))
      if(button.getAttribute('aria-disabled')!==blocked)button.setAttribute('aria-disabled',blocked)
    })
  }
  return {key,update}
}
