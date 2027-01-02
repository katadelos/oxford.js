// The atlas works in survey metres, while the catalogue stores each
// viewpoint in scene coordinates with a heading and pitch in degrees.
import {surveyMap,coordinates} from './map.js'
import {anchorFor} from '../survey/windrushPlaces.js'
import {grid,angle} from '../survey/southRoads.js'
import {stationView} from '../rail/shuttle.js'
import {places,viewpoint} from './places.js'
import {Command,Entity} from '../engine/simulation/protocol.js'
import {prepareCatVisit} from '../activity/catCoat.js'

const rad=Math.PI/180
const $=id=>document.getElementById(id)
function closeSurvey(){
  if(!$('blend').hidden)$('survey').click()
}
function linked(){
  return places.find(([name])=>anchorFor(name)===location.hash.slice(1))
}

export function startPlace(action){
  if(action==='railway')return stationView
  if(action==='orbit')return places.find(([name])=>name==='Radcliffe Square from above')
  if(action==='fly')return places[0]
  return linked()??places.find(([name])=>name==='Carfax')
}

export function simulationMaps({scene,sun,renderer,camera,footways,nav,towns,elevation,simulation,guide,start}){
  const canvas=$('view'),splash=$('loading')
  const survey=surveyMap(scene,sun,renderer,camera,footways,(x,z)=>{
    detach()
    nav.visit(x,z,elevation(x,z)+95,angle,-Math.PI/2+.001,0)
  })
  let destination=0,initial=start,follow=false,crossing=false,restoring
  function detach(){
    if($('followPlayer'))$('followPlayer').checked=false
  }
  function position(place){
    const [name,x,z]=place
    const {y,heading,pitch,floor}=viewpoint(place,elevation)
    nav.visit(x,z,y,heading,pitch,0,place[6])
    const [lat,lon]=coordinates(x,z)
    $('atlasButton').title=name+' · Map (G)'
    $('street').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+(360+(heading-angle)/rad)%360
    $('earth').href='https://earth.google.com/web/@'+lat+','+lon+',65a,225d,35y,346h,55t,0r'
    return floor
  }
  async function visit(place,travel,current){
    const ticket=++destination
    restoring=null
    // The initial neighbourhood is already ready for a first frame, just
    // as it is for a direct link. Stream the larger travel radius later.
    const ready=place!==initial&&towns.destination(place,false)
    const cats=place!==initial&&prepareCatVisit(simulation,...grid(place[1],place[2]))
    initial=null
    if(current&&ready){
      crossing=true
      guide.stage('Preparing nearby buildings and paths…')
    }
    if(ready||cats){
      const [loaded]=await Promise.all([ready,cats])
      if(ready&&loaded===false)return false
    }
    if(ticket!==destination||current&&!current())return false
    closeSurvey()
    detach()
    const feet=position(place)
    const url=new URL(location.href)
    url.hash=places.includes(place)?anchorFor(place[0]):''
    history.replaceState(null,'',url)
    if(!current){
      if(splash.open)splash.close()
      canvas.focus()
    }
    if(['walk','drive','railway','fly'].includes(travel)){
      const [a,b]=grid(place[1],place[2])
      const deck=feet==null?{}:{actor:Entity.PLAYER,value:Math.round(feet*1000)}
      const target={x:Math.round(a*1000),z:Math.round(b*1000)}
      if(travel==='fly'){
        const aircraft=await simulation.inspect(Entity.AIRCRAFT)
        if(!aircraft)return
        if(!aircraft.aboard)await simulation.enqueue({verb:Command.RELOCATE,x:aircraft.pose.x,z:aircraft.pose.z})
        await simulation.enqueue({verb:Command.FLY,...target})
      }else if(travel==='drive'){
        await simulation.enqueue({verb:Command.DRIVE,...target,value:$('startVehicle').selectedIndex||1})
      }else await simulation.enqueue({verb:Command.RELOCATE,...target,...deck})
      if(!current)$('followPlayer').checked=true
    }
    if(current&&current())follow=!!travel
    return true
  }
  function arrive(){
    crossing=false
    if(splash.open)splash.close()
    guide.arrive()
    $('followPlayer').checked=follow
    canvas.focus()
  }
  $('atlas').addEventListener('close',()=>{
    // A distant map jump may already have evicted the departure streets.
    // If the user backs out, keep the last frame while reloading them.
    if(guide.open||!crossing)return
    crossing=false
    const {x,z}=camera.position
    const ready=restoring=towns.destination(['',x,z],false)
    ready?.catch(splash.failed).finally(()=>{if(restoring===ready)restoring=null})
  })
  function chauffeur(){
    if(guide.open)return
    closeSurvey()
    guide.show(camera.position,false,{chauffeur:true,book:([,x,z])=>{
      const [a,b]=grid(x,z)
      simulation.enqueue({verb:Command.CHAUFFEUR,x:Math.round(a*1000),z:Math.round(b*1000)}).catch(splash.failed)
    }})
  }
  function showMap(){
    if(guide.open)return
    closeSurvey()
    const {x,z}=nav.controls.target
    guide.explore(['',x,z],(place,mode,current)=>visit(place,mode,current).catch(splash.failed),
      ()=>canvas.focus(),null,null)
  }
  $('plan').onclick=()=>{detach();nav.north(true)}
  $('closeMap').onclick=closeSurvey
  addEventListener('hashchange',()=>{
    const place=linked()
    if(place)visit(place).catch(splash.failed)
  })
  addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||guide.open||splash.open||e.target.matches?.('input,textarea,select'))return
    if(e.code==='KeyM')$('survey').click()
  })
  function frame(){
    if(!splash.open)initial=null
    survey(camera.position,-camera.rotation.y,camera.rotation.x,nav.controls.target)
  }
  function walkHere(){
    const {x,z}=camera.position
    const place=places.find(p=>Math.abs(p[1]-x)+Math.abs(p[2]-z)<.05&&viewpoint(p,elevation).floor!=null)
    if(place)return visit(place,'walk')
    const [a,b]=grid(x,z)
    return simulation.enqueue({verb:Command.RELOCATE,x:Math.round(a*1000),z:Math.round(b*1000)})
  }
  position(start)
  return {stationView,visit,showMap,chauffeur,walkHere,frame,arrive,get restoring(){return !!restoring}}
}
