import {Frustum,MathUtils,Matrix4,Sphere} from 'three'
import {timetable} from './timetable.js'
import {local,platformPoint} from './network.js'
import {consist} from './consist.js'
import {rollingStock} from './stock.js'
import {contact,carriageLight} from './finish.js'
import {railSound} from './sound.js'
import {shunting} from './shunting.js'
import {movingSwitches} from './switchwork.js'
import {signals} from './signals.js'
import {crossings,nearCrossing,onCrossing} from './crossings.js'
import {railway} from './railway.js'
import {gates} from './gates.js'
import {riderCount} from './passengers.js'

const $=id=>document.getElementById(id)
const stations=new Map()
for(const train of timetable)for(const leg of train.schedule){
  const {stop}=leg
  if(!stations.has(stop.name))stations.set(stop.name,[])
  stations.get(stop.name).push({train,leg})
}
const terminus=leg=>leg.trip.calls.at(-1).name
// A branch train meets the main line in the bay. At Yarnton offer
// the other branch to passengers arriving from the country.
function connection(service,leg){
  const name=leg.stop.name
  if(name==='Radley')return stations.get(name).find(d=>d.train!==service)
  if(name==='Yarnton'&&leg.dir<0)return stations.get(name).find(d=>d.train!==service&&d.leg.dir>0)
}
function platformName(name){
  if(name==='Horsepath Halt')return 'Horspath Halt'
  return name.endsWith('Halt')||name.endsWith('Platform')?name:name+' Station'
}
const stationNames=[...stations.keys()]
export const stationViews=Array.from(stations,([name,[{leg:{stop:p}}]])=>[
  name==='Oxford'?'Oxford station':platformName(name),...platformPoint(p,p.side*2.63,-9),
  MathUtils.radToDeg(p.side>0?-2.67-p.angle:2.67-p.angle),1.65,0
])
export const stationView=stationViews[0]
const stationAt=name=>stationViews[stationNames.indexOf(name)]
function countdown(seconds){
  const t=Math.ceil(seconds)
  return t<60?t+' s':Math.floor(t/60)+' min '+String(t%60).padStart(2,'0')+' s'
}

// Detail trains close enough to see across the platforms. The closest
// train carries the active passengers. Use a cheaper outline in the
// distance, keeping all the services on the same clock.
export function shuttle(scene,camera,air,audio,elevation){
  const shadow=contact(),panel=$('rail'),readout=$('service'),route=$('railRoute')
  const button=$('boarding'),skip=$('railSkip'),change=$('changeTrain')
  const rail=railway(elevation),{due}=rail
  const fleet=rail.fleet.map(run=>({run,service:run.service,range:Infinity}))
  const clip=new Frustum(),projection=new Matrix4(),bounds=new Sphere()
  const signal=signals(scene,rail.fleet,air.dusk)
  const points=movingSwitches(scene,camera,rail.fleet)
  const yard=shunting(scene,camera,audio,shadow,elevation,points,inView)
  const drawGates=gates(scene,crossings,air.dusk)
  const watch=$('watchTrain')
  let crossing
  const vacant=Array.from({length:riderCount},()=>({hidden:true}))
  let aboard,nearest,selected,station,elapsed
  const view={scene,camera,elevation,rollingStock,railSound,air,audio,shadow,carriageLight}
  const make=(f,distant)=>consist(view,f.run,distant)
  function step(dt,walker,skipBy){
    elapsed=dt
    const pause=aboard?.model.doorway&&aboard.run.state.wait<=2
    const previous=rail.clock
    rail.advance(dt,walker,pause,skipBy)
    yard.step(dt,walker,skipBy?rail.clock-previous-dt:0)
    nearest=aboard
    for(const f of fleet){
      const {x,y,z}=f.run.point
      const p=camera.position
      f.range=Math.hypot(p.x-x,p.y-y,p.z-z)
      if(!aboard&&f.range<160&&(!nearest||f.range<nearest.range))nearest=f
    }
    if(!aboard&&station&&selected&&ready(selected)){
      const chosen=fleet.find(f=>f.service===selected.train)
      if(chosen.range<18)nearest=chosen
    }
    for(const f of fleet){
      // Resolve boarding, passengers and the full audible range before
      // moving the camera. More distant outlines can wait for the view.
      const immediate=f===nearest||f.range<400
      if(immediate)place(f)
      else if(f.immediate)f.model.quiet()
      f.immediate=immediate
    }
  }
  function place(f){
    const near=f===nearest
    const detailed=near||f.range<(f.model&&f.model===f.detail?100:75)
    const model=detailed?(f.detail??=make(f,false)):(f.outline??=make(f,true))
    if(f.model!==model){
      f.model?.display(Infinity)
      f.model?.quiet()
      f.model=model
    }
    model.place(elapsed,near)
  }
  function inView(point,radius){
    bounds.center.copy(point)
    bounds.radius=radius
    return clip.intersectsSphere(bounds)
  }
  function display(visible){
    if(visible){
      camera.updateMatrixWorld()
      clip.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    signal(camera,visible,elapsed,yard.display(visible,elapsed))
    drawGates(camera,visible)
    for(const f of fleet){
      let range=visible?(f===aboard?0:f.range-38):Infinity
      // Include the trailing plume. The nearest train also supplies the
      // moving shadow pass, which can see stock behind the camera.
      if(f!==nearest&&range<1600&&!inView(f.run.point,f.run.radius+80))range=Infinity
      if(!f.immediate){
        if(range>=1600){
          f.model?.display(Infinity)
          f.model=null
          continue
        }
        place(f)
      }
      f.model.display(range)
    }
  }
  function ready({train,leg}){
    const state=fleet.find(f=>f.service===train).run.state
    return state.leg===leg&&state.wait>1.2
  }
  function choose(name,choice){
    station=name
    const departures=stations.get(name)
    route.replaceChildren()
    for(const {train,leg} of departures){
      const dest=terminus(leg)
      const via=dest==='Radley'?(train.origin==='Oxford'?' for Abingdon':' for Oxford'):''
      const type=train.kind==='motor'?'Railmotor':train.kind==='local'?'517 tank':'Small Prairie'
      route.add(new Option(dest+via+' · '+type+' '+train.number))
    }
    selected=choice??departures.find(d=>nearest?.service===d.train&&ready(d))??
      departures.find(ready)??departures.reduce((a,b)=>due(a)<due(b)?a:b)
    route.selectedIndex=departures.indexOf(selected)
    route.hidden=departures.length===1
  }
  route.onchange=()=>{
    selected=stations.get(station)[route.selectedIndex]
    $('view').focus()
  }
  function nearby(pos){
    if(pos.y>16)return
    for(const [name,departures] of stations)for(const {leg:{stop:p}} of departures){
      if(Math.abs(pos.x-p.x)>125||Math.abs(pos.z-p.z)>125)continue
      const [u,v]=local(p,pos.x,pos.z)
      if(Math.abs(u-p.side*3)<10&&Math.abs(v)<(name==='Oxford'?113:66))return name
    }
  }
  function takePlatform(pos,departure,skipBy){
    const p=departure.leg.stop
    const [x,z]=platformPoint(p,p.side*2.54,-9)
    pos.set(x,1.65,z)
    camera.position.set(x,p.y+2.4,z)
    step(0,null,skipBy)
    return (p.side>0?-2.67:2.67)-p.angle
  }
  function nextTrain(pos,view,transfer){
    if(transfer)choose(transfer.leg.stop.name,transfer)
    else if(view)choose(stationNames[stationViews.indexOf(view)])
    const wait=fleet.find(f=>f.service===selected.train).run.state.wait
    return takePlatform(pos,selected,!ready(selected)||wait<6?due(selected)+1:0)
  }
  function available(){
    if(!selected||!ready(selected))return false
    const f=fleet.find(f=>f.service===selected.train)
    return f.model===f.detail&&f.model?.available()
  }
  function entry(x,z,dx,dz){
    if(!nearest||!nearest.model.entry(x,z,dx,dz))return false
    const {leg}=nearest.run.state
    choose(leg.stop.name,stations.get(leg.stop.name).find(d=>d.leg===leg))
    return true
  }
  function board(pos,walkIn){
    aboard=fleet.find(f=>f.service===selected.train)
    return aboard.model.board(pos,walkIn)
  }
  function leave(){
    aboard?.model.leave()
    aboard=null
    station=null
  }
  function alight(pos){
    const {leg}=aboard.run.state
    aboard.model.alight(pos)
    aboard=null
    return stationAt(leg.stop.name)
  }
  skip.onclick=()=>{
    if(!aboard||aboard.model.doorway)return
    const {wait,remaining}=aboard.run.state
    step(0,null,wait>0?wait+.1:remaining+1)
    $('view').focus()
  }
  watch.onclick=()=>{
    if(!crossing||crossing.stopping||watch.hidden||crossing.due<=crossing.warning+2)return
    step(0,null,crossing.due-crossing.warning-2)
    $('view').focus()
  }
  function crossingControls(p,pos){
    station=null
    for(const control of [route,skip,change,button,$('carriageView'),$('whistle'),$('interact'),$('connect'),$('calling')])
      control.hidden=true
    const inside=onCrossing(p,pos.x,pos.z)
    watch.hidden=inside||p.stopping||p.due<=p.warning+3
    const status=inside&&p.stopping?'Clear the crossing':
      p.stopping?(p.passed?'Train clear':p.due<=0?'Train passing':'Train approaching'):
      'Next train in '+countdown(p.due)
    const text=p.opening?(p.foot?'Train clear':'Gates opening'):status+' · '+p.destination
    if(readout.value!==text)readout.value=text
  }
  function controls(pos,hidden,yaw){
    for(const f of fleet)if(f.immediate)f.model.listen()
    crossing=aboard||hidden?null:nearCrossing(pos.x,pos.z)
    const name=aboard||crossing?null:nearby(pos)
    panel.hidden=hidden||(!name&&!aboard&&!crossing)||!$('blend').hidden
    if(panel.hidden){station=null;return}
    if(crossing)return crossingControls(crossing,pos)
    watch.hidden=true
    if(name&&station!==name)choose(name)
    let label
    route.hidden=!!aboard||stations.get(station).length===1
    skip.hidden=!aboard
    $('carriageView').hidden=!aboard
    const whistle=$('whistle'),cab=aboard?.model.cab
    whistle.hidden=!cab||aboard.model.outside
    if(!whistle.hidden){
      const call=cab.engine.integral&&cab.engine.sign<0?'Gong':'Whistle'
      if(whistle.textContent!==call){
        whistle.textContent=call
        whistle.title=(call==='Gong'?'Strike the gong':'Sound the whistle')+' (H)'
      }
    }
    const model=aboard?.model
    model?.choices(yaw)
    for(const [id,action] of [['interact',model?.primary],['connect',model?.secondary]]){
      const control=$(id)
      control.hidden=!action
      if(action&&control.textContent!==action.label){
        control.textContent=action.label
        control.title=action.label+(id==='interact'?' (E)':' (R)')
      }
    }
    const f=aboard??fleet.find(f=>f.service===selected.train)
    const {leg,s,speed,wait,since,opening}=f.run.state
    const transfer=model?.available()&&connection(f.service,leg)
    change.hidden=!transfer
    if(transfer){
      const text='Change for '+terminus(transfer.leg)
      if(change.textContent!==text)change.textContent=text
    }
    const departure=aboard?leg:selected.leg
    const {calls}=departure.trip
    const destination=calls.at(-1).name
    const departing=aboard||leg===selected.leg&&wait
    if(!departing){
      label=name+' → '+destination+' · Due in '+countdown(due(selected))
    }else if(wait){
      const status=model?.doorway?'Clear the doorway':wait<=1.2?'Closing doors':opening<.96?'Opening doors':
        (since<leg.turn?'Running round · ':'')+countdown(wait)
      label=leg.stop.name+' → '+destination+' · '+status
    }else{
      const metres=Math.round(Math.abs(leg.next.s-s))
      label='Next · '+leg.next.name+' · '+(metres<1000?metres+' m':(metres/1000).toFixed(1)+' km')+' · '+Math.round(Math.abs(speed)*2.237)+' mph'
    }
    if(readout.value!==label)readout.value=label
    const calling=$('calling')
    calling.hidden=!!aboard||departure.next===calls.at(-1)
    if(!calling.hidden&&calling.textContent!==departure.via)calling.textContent=departure.via
    if(aboard){
      const text=wait?'Depart':'Next stop'
      if(skip.textContent!==text)skip.textContent=text
      skip.disabled=model.doorway
    }
    button.hidden=aboard?!model.available():!!departing&&!available()&&wait<=1.2
    const text=aboard?'Alight':available()?'Board train':'Next train'
    if(button.textContent!==text)button.textContent=text
  }
  step(0,null,0)
  return {step,display,controls,entry,clear:(x,z)=>rail.clear(x,z)&&yard.clear(x,z),alight,leave,nextTrain,board,available,
    get clock(){return rail.clock},
    get currentStop(){return aboard?.run.state.wait?stationAt(aboard.run.state.leg.stop.name):null},
    get connection(){return aboard?.model.available()&&connection(aboard.service,aboard.run.state.leg)},
    get itinerary(){
      const trip=aboard?.run.state.leg.trip??(station&&selected.leg.trip)
      if(!trip)return
      const {calls,road}=trip,start=calls[0].s,end=calls.at(-1).s
      const n=Math.ceil(Math.abs(end-start)/20),points=[]
      for(let i=0;i<=n;i++){
        const {x,z}=road.sample(start+(end-start)*i/n)
        points.push([x,z])
      }
      return {points,stops:calls.map(p=>stationAt(p.name))}
    },
    interact:other=>aboard.model.interact(other),whistle:()=>aboard.model.whistle(),
    ride:(...args)=>aboard.model.ride(...args),walk:(...args)=>aboard.model.walk(...args),
    get walked(){return aboard.model.walked},
    toggle(yaw,pitch){
      const look=aboard.model.toggle(yaw,pitch)
      $('carriageView').textContent=aboard.model.outside?'Inside':'Outside'
      return look
    },
    cast:part=>nearest?.model.cast(part),
    get riders(){return nearest?.model.riders??vacant},
    get enclosed(){return !!aboard&&!aboard.model.outside&&!aboard.model.cab},
    get riding(){return !!aboard},get outside(){return !!aboard?.model.outside}}
}
