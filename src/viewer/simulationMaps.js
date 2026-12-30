// The atlas works in survey metres, while the catalogue stores each
// viewpoint in scene coordinates with a heading and pitch in degrees.
import {atlas} from './atlas.js'
import {surveyMap,coordinates} from './map.js'
import {anchorFor,millViews} from '../survey/windrushPlaces.js'
import {world,grid,angle} from '../survey/southRoads.js'
import {garageView} from '../survey/morris.js'
import {mooring} from './airship.js'
import {townViews} from './registration.js'
import {northOxfordViews} from '../survey/northOxfordViews.js'
import {radcliffeViews,bodleianView} from '../survey/radcliffeViews.js'
import {highSouthViews,highNorthViews} from '../districts/central/highViews.js'
import {eastViews} from '../survey/eastSurvey.js'
import {botanicViews} from '../survey/botanicSurvey.js'
import {plainViews,plainWestViews,plainSouthViews,plainEastViews} from '../districts/east/plainViews.js'
import {southPlaces} from '../survey/southPlaces.js'
import {westPlaces} from '../survey/westPlaces.js'
import {churchBase,churchViews} from '../colleges/stPeterPlan.js'
import {theatreViews} from '../university/sheldonianPlan.js'
import {libraryViews} from '../university/libraryPlan.js'
import {cameraViews,cameraDatum} from '../districts/radcliffe/cameraFloorWalk.js'
import {crossingViews} from '../rail/crossings.js'
import {yardViews} from '../rail/shunting.js'
import {stationView,stationViews} from '../rail/shuttle.js'
import {heightAt} from '../landscape/terrain.js'

const rad=Math.PI/180
const places=[
  ...[bodleianView,mooring,garageView,...townViews,...northOxfordViews,...radcliffeViews,
    ...highSouthViews,...highNorthViews,...eastViews,...botanicViews,...plainViews,
    ...plainWestViews,...plainSouthViews,...plainEastViews].map(([name,a,b,h,...view])=>
      [name,...world(a,b),h+angle/rad,...view]),
  ...southPlaces.map(([name,x,z,h,,,y,tilt])=>[name,x,z,h,y,tilt]),
  ...libraryViews,...cameraViews,...theatreViews,...churchViews,...stationViews,
  ...yardViews,...crossingViews,...westPlaces
].filter(place=>!stationViews.some(view=>view!==place&&view[0]===place[0]))

function linked(){
  return places.find(([name])=>anchorFor(name)===location.hash.slice(1))
}

export function startPlace(){
  return linked()??places.find(([name])=>name==='Carfax')
}

export function simulationMaps({scene,sun,renderer,camera,footways,nav,towns,elevation,simulation}){
  const $=id=>document.getElementById(id)
  const canvas=$('view'),splash=$('loading')
  const guide=atlas(places,place=>visit(place).catch(splash.failed),stationViews)
  const survey=surveyMap(scene,sun,renderer,camera,footways,(x,z)=>{
    detach()
    nav.visit(x,z,elevation(x,z)+95,angle,-Math.PI/2+.001,0)
  })
  let destination=0
  function detach(){
    if($('followPlayer'))$('followPlayer').checked=false
  }
  function closeSurvey(){
    if(!$('blend').hidden)$('survey').click()
  }
  function floor(place){
    const [name,x,z,,y]=place
    if(churchViews.includes(place))return heightAt(...churchBase)+y
    if(cameraViews.includes(place))return cameraDatum()+y
    if(theatreViews.includes(place)||libraryViews.includes(place))return y
    if(millViews.some(view=>view[0]===name))return elevation(x,z)+y-1.65
  }
  function position(place){
    const [name,x,z,heading=0,h=1.7,tilt=0]=place
    const feet=floor(place)
    const eye=feet==null?elevation(x,z)+Math.max(h,1.7):feet+1.65
    nav.visit(x,z,eye,heading*rad,tilt*rad,0)
    const [lat,lon]=coordinates(x,z)
    $('atlasButton').title=name+' · Map (G)'
    $('street').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+(heading+360-angle/rad)%360
    $('earth').href='https://earth.google.com/web/@'+lat+','+lon+',65a,225d,35y,346h,55t,0r'
  }
  async function visit(place,travel){
    const ticket=++destination
    const ready=towns.destination(place,false)
    if(ready&&await ready===false||ticket!==destination)return
    closeSurvey()
    detach()
    position(place)
    const url=new URL(location.href)
    url.hash=places.includes(place)?anchorFor(place[0]):''
    history.replaceState(null,'',url)
    if(splash.open)splash.close()
    canvas.focus()
    if(['walk','drive','railway','fly'].includes(travel)){
      const [a,b]=grid(place[1],place[2])
      const feet=floor(place)
      const deck=feet==null?{}:{actor:3000000000,value:Math.round(feet*1000)}
      const target={x:Math.round(a*1000),z:Math.round(b*1000)}
      if(travel==='fly'){
        const aircraft=await simulation.inspect(2500000000)
        if(!aircraft)return
        if(!aircraft.aboard)await simulation.enqueue({verb:'relocate',x:aircraft.pose.x,z:aircraft.pose.z})
        await simulation.enqueue({verb:'fly',...target})
      }else if(travel==='drive'){
        await simulation.enqueue({verb:'drive',...target,value:$('startVehicle').selectedIndex||1})
      }else await simulation.enqueue({verb:'relocate',...target,...deck})
      $('followPlayer').checked=true
    }
  }
  function chauffeur(){
    if(guide.open)return
    closeSurvey()
    guide.show(camera.position,false,{chauffeur:true,book:([,x,z])=>{
      const [a,b]=grid(x,z)
      simulation.enqueue({verb:'chauffeur',x:Math.round(a*1000),z:Math.round(b*1000)}).catch(splash.failed)
    }})
  }
  function showMap(){
    if(guide.open)return
    closeSurvey()
    guide.show(nav.controls.target,false)
  }
  function explore(place=places.find(([name])=>name==='Radcliffe Camera'),message){
    if(guide.open)return
    closeSurvey()
    const menu=splash.open
    guide.explore(place,(p,mode)=>visit(p,mode).catch(splash.failed),
      menu?splash.menu:()=>canvas.focus(),message,menu?undefined:null)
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
    survey(camera.position,-camera.rotation.y,camera.rotation.x,nav.controls.target)
  }
  function walkHere(){
    const {x,z}=camera.position
    const place=places.find(p=>Math.abs(p[1]-x)+Math.abs(p[2]-z)<.05&&floor(p)!=null)
    if(place)return visit(place,'walk')
    const [a,b]=grid(x,z)
    return simulation.enqueue({verb:'relocate',x:Math.round(a*1000),z:Math.round(b*1000)})
  }
  return {places,stationView,position,visit,showMap,chauffeur,explore,walkHere,frame}
}
