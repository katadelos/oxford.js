import {angle,grid,world} from '../survey/southRoads.js'
import {illustrationMap} from './illustration.js'

export function atlas(data,compact){
  const {places,landmarks,art,motors,teams}=data
  const stations=data.stations.map(i=>places[i])
  const connected=Promise.withResolvers()
  let registered,survey
  // A few addresses have multiple viewpoints with exactly the same name.
  // The printed index and viewer come from the same release. Free pins
  // already carry their own coordinates and have no catalogue entry.
  function resolve(place,catalogue=registered){
    if(!catalogue||!place)return place
    const index=places.indexOf(place)
    if(index<0)return place
    if(catalogue[index]?.[0]!==place[0])throw Error('Different place catalogue for '+place[0])
    return catalogue[index]
  }
  function connect(visit,catalogue){
    registered=catalogue
    connected.resolve(visit)
  }
  async function visit(place,mode,current){
    const go=await connected.promise
    if(current())return go(resolve(place),mode,current)
  }
  const $=id=>document.getElementById(id)
  const page=$('atlas'),pins=$('pins'),input=$('find').querySelector('input'),results=$('results')
  const choice=$('choice'),go=$('mapGo'),close=$('closeAtlas'),you=$('you')
  const vehicle=$('startVehicle'),vehicles=[null],drive=$('mapDrive')
  const notice=$('mapNotice'),journey=$('journey'),loading=$('loading')
  let fare,trip,railway,launch,pending
  function addVehicles(label,specs){
    const group=document.createElement('optgroup')
    group.label=label
    for(const spec of specs){
      group.append(new Option(spec.make))
      vehicles.push(spec)
    }
    vehicle.append(group)
  }
  addVehicles('Motor cars',[motors[0],...motors.slice(1).sort((a,b)=>a.make.localeCompare(b.make,'en'))])
  addVehicles('Horse-drawn',teams)
  vehicle.onchange=()=>{
    const spec=vehicles[vehicle.selectedIndex]
    notice.textContent=''
    $('travel').className=spec?spec.kind?'team':'motor':'foot'
    vehicle.title=spec?.make??'On foot'
    if(launch?.driver&&selected&&!choice.hidden)choose(selected)
  }
  vehicle.onchange()
  const simplify=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
  function entry(place){
    const [name,x,z]=place
    const [a,b]=grid(x,z)
    return {name,place,a,b,key:simplify(name),station:stations.includes(place)}
  }
  const entries=places.map(entry)
  const featured=[]
  for(const [name,kind,label] of landmarks){
    const place=entries.find(p=>p.name===name)
    if(!place)continue
    place.art=art[kind]
    place.label=label
    if(label)place.alias=simplify(label)
    featured.push(place)
  }
  for(const p of entries)if(p.station&&!p.art){
    p.art=art.train
    featured.push(p)
  }
  const others=entries.filter(p=>!p.art)
  const pointers=new Map()
  let centreX,centreY,zoom,here,selected,draw,frame,dragged
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  function redraw(){
    if(!frame)frame=requestAnimationFrame(paint)
  }
  function paint(){
    frame=0
    if(!page.open)return
    const w=page.clientWidth,h=page.clientHeight
    centreX=clamp(centreX,Math.min(-26700,here[0]),Math.max(8350,here[0]))
    centreY=clamp(centreY,Math.min(-11500,here[1]),Math.max(11000,here[1]))
    draw(centreX,centreY,zoom,w,h)
    const small=w<621||h<431
    const art=clamp(68*Math.sqrt(zoom/.55),small?34:44,small?58:83)
    pins.style.setProperty('--art',art+'px')
    const balloon=$('balloon')
    balloon.style.width=art*1.56+'px'
    balloon.style.left=(w/2+(1355-centreX)*zoom-art*.8)+'px'
    balloon.style.top=(h/2+(-139-centreY)*zoom-art*1.2)+'px'
    balloon.style.display=zoom<.23?'none':''
    const bounds=[$('find'),$('closeAtlas'),$('cartouche'),$('rose'),page.querySelector('.controls'),choice.hidden?$('mapHint'):choice]
      .map(el=>el.getBoundingClientRect()).filter(r=>r.width)
    const buttons=[]
    const ctx=page.querySelector('canvas').getContext('2d')
    if(trip){
      ctx.save()
      ctx.beginPath()
      for(const [x,z] of trip.points){
        const [a,b]=grid(x,z)
        ctx.lineTo(w/2+(a-centreX)*zoom,h/2+(b-centreY)*zoom)
      }
      ctx.lineCap=ctx.lineJoin='round'
      ctx.lineWidth=7;ctx.strokeStyle='#fff3d3';ctx.stroke()
      ctx.lineWidth=3.4;ctx.strokeStyle='#a33e27';ctx.stroke()
      if(railway)for(const {a,b} of railway){
        ctx.beginPath()
        ctx.arc(w/2+(a-centreX)*zoom,h/2+(b-centreY)*zoom,4.5,0,2*Math.PI)
        ctx.fillStyle='#fff3d3';ctx.fill()
        ctx.lineWidth=2;ctx.stroke()
      }
      ctx.restore()
    }
    function place(p){
      const x=w/2+(p.a-centreX)*zoom
      let y=h/2+(p.b-centreY)*zoom
      // The Camera and the Bodleian share a very short stretch of map.
      // Stack their miniatures above and below the square at town scale.
      if(p.name==='Bodleian')y-=Math.max(0,(art+25)*.32+15-20*zoom)
      if(p.name==='Radcliffe Camera')y+=Math.max(0,(art+25)*.68+10-117*zoom)
      if(x<0||y<0||x>w||y>h)return
      const stop=railway?.includes(p)
      const title=stop?p.name.replace(/ [Ss]tation$/,''):p.label||p.name
      ctx.font='bold '+(p.art?(small?14:16):13)+'px Georgia'
      const half=Math.max(p.art?art*.65:0,ctx.measureText(title).width/2+10)
      const height=p.art?art+25:42
      const anchor=stop?clamp(x,half+11,w-half-11):x
      const left=anchor-half,right=anchor+half
      // In a narrow view three branch stops can fall within the width
      // of a single name. Stagger the labels and lead back to the track.
      const hereNow=stop&&Math.hypot(here[0]-p.a,here[1]-p.b)*zoom<18
      const shifts=stop?(hereNow?[1,-1,2,-2]:[0,-1,1,-2,2,-3,3]):[0]
      // The centre of a dropped pin marks the exact tapped position.
      const point=p.name==='Map point'
      const top=shifts.map(k=>y-height*(point?1:.68)+k*(height+8)).find(t=>p===selected||
        t>=10&&left>=10&&right<=w-10&&t+height<=h-10&&
        !bounds.some(r=>left<r.right+6&&right>r.left-6&&t<r.bottom+5&&t+height>r.top-5))
      if(top===undefined)return
      bounds.push({left,right,top,bottom:top+height})
      if(stop&&Math.abs(y-top-height*.68)>1){
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.lineTo(anchor,top+height*.5)
        ctx.strokeStyle='#7c4c31';ctx.lineWidth=1.2;ctx.stroke()
      }
      if(!p.el){
        const el=p.el=document.createElement('button')
        if(p.art)el.innerHTML=p.art
        else el.className=point?'minor point':'minor'
        const text=document.createElement('span')
        el.append(text)
        el.onclick=e=>{if(!dragged||!e.detail)choose(p)}
      }
      if(p.el.lastChild.textContent!==title)p.el.lastChild.textContent=title
      p.el.classList.toggle('chosen',selected===p)
      p.el.style.left=anchor+'px'
      p.el.style.top=(top+height/2)+'px'
      buttons.push(p.el)
    }
    if(selected)place(selected)
    if(railway)for(const p of railway)if(p!==selected)place(p)
    if(!railway||zoom>.19){
      for(const p of featured)if(p!==selected&&!railway?.includes(p))place(p)
      if(zoom>.74||buttons.length<5)for(const p of others)if(p!==selected)place(p)
    }
    const focus=document.activeElement
    pins.replaceChildren(...buttons)
    if(pins.contains(focus))focus.focus({preventScroll:true})
    you.style.left=w/2+(here[0]-centreX)*zoom+'px'
    you.style.top=h/2+(here[1]-centreY)*zoom+'px'
  }
  function dismiss(){
    results.hidden=true
    results.replaceChildren()
    input.value=''
    input.blur()
  }
  function choose(p,message=''){
    dismiss()
    selected=p
    const driver=launch?.driver
    drive.hidden=!driver||vehicles[vehicle.selectedIndex]!==driver.car.spec
    if(!drive.hidden)trip=driver.plan({x:p.place[1],z:p.place[2],name:p.name})
    else if(fare)trip=fare.plan?.(p)
    else if(launch)trip=null
    drive.disabled=!trip
    go.disabled=!!fare?.plan&&!trip
    go.textContent=launch?'Start':fare?'Drive here':p.station&&travel==='Visit'?'To platform':travel
    let text=p.name
    if(fare||!drive.hidden){
      if(trip)text+=' · '+(trip.length>1000?(trip.length/1000).toFixed(1)+' km':Math.ceil(trip.length)+' m')
      else if(fare?.plan)text+=' · Already nearby'
      else message||='No driving route from here'
      if(trip?.walk>15)text+=' · '+trip.walk+' m on foot'
      if(trip){
        const a=trip.points.map(([x,z])=>grid(x,z))
        const xs=a.map(p=>p[0]),ys=a.map(p=>p[1])
        const west=Math.min(p.a,...xs),east=Math.max(p.a,...xs)
        const north=Math.min(p.b,...ys),south=Math.max(p.b,...ys)
        centreX=(west+east)/2;centreY=(north+south)/2
        zoom=clamp(Math.min((innerWidth-130)/(east-west),(innerHeight-220)/(south-north)),.012,1.9)
      }
    }else{
      centreX=p.a;centreY=p.b
      zoom=Math.max(zoom,.64)
    }
    choice.hidden=false
    $('mapPlace').textContent=text
    notice.textContent=message
    const action=!drive.hidden&&trip?drive:go
    action.focus({preventScroll:true})
    redraw()
  }
  drive.onclick=()=>{
    launch.driver.book(trip)
    launch=null
    page.close()
  }
  go.onclick=async()=>{
    if(fare){
      page.close()
      fare.book(trip??selected.place)
      return
    }
    // Let the map release its canvas while the street is being prepared.
    // Only an explicit change of destination brings the map back.
    const request=pending={}
    const current=()=>pending===request&&journey.open&&$('retry').hidden
    $('journeyPlace').textContent=selected.name
    page.close()
    if(loading.open)loading.close()
    journey.showModal()
    stage('Finding nearby streets…')
    const ready=await (launch
      ?launch.start(resolve(selected.place),vehicle.selectedIndex?'drive':'walk',current)
      :visit(selected.place,'walk',current))
    if(!current())return
    if(ready)request.arriving=true
    stage(ready?'Drawing the street…':'Could not open this street. Choose another place.')
  }
  function changePlace(){
    pending=null
    journey.close()
    openMap()
    go.focus({preventScroll:true})
  }
  $('changePlace').onclick=changePlace
  journey.oncancel=e=>{e.preventDefault();changePlace()}
  journey.onkeydown=e=>e.stopPropagation()
  function arrive(){
    pending=launch=null
    journey.close()
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('view').animate({opacity:[.5,1]},{duration:160,easing:'ease-out'})
  }
  close.onclick=()=>page.close()
  function locate(){
    centreX=here[0];centreY=here[1]
    zoom=Math.max(zoom,.68)
    selected=null;choice.hidden=true
    redraw()
  }
  $('locate').onclick=locate
  function search(){
    const q=simplify(input.value).replace(/^horsepath/,'horspath')
    results.replaceChildren()
    if(!q){results.hidden=true;return}
    const score=p=>p.alias?.includes(q)?p.alias.indexOf(q):p.key.indexOf(q)
    // Keep Witney itself ahead of the station and the mill interiors.
    const matches=entries.filter(p=>score(p)>=0)
      .sort((a,b)=>Number(b.key===q)-Number(a.key===q)||score(a)-score(b)).slice(0,8)
    for(const p of matches){
      const item=document.createElement('button')
      item.textContent=p.name
      item.onclick=()=>choose(p)
      results.append(item)
    }
    if(!matches.length){
      const empty=document.createElement('p')
      empty.textContent='No places found'
      results.append(empty)
    }
    results.hidden=false
    results.scrollTop=0
  }
  input.oninput=search
  page.onpointerdown=e=>{if(!e.target.closest('#find'))dismiss()}
  page.onkeydown=e=>{
    if(e.target===vehicle)return
    if(e.key==='Escape'&&!results.hidden){dismiss();e.preventDefault();return}
    if(e.target.closest('#find')){
      if(e.key==='Enter'&&e.target===input){
        e.preventDefault()
        results.querySelector('button')?.click()
      }
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault()
        const target=e.target===input?results.firstElementChild:e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling||input
        target?.focus()
      }
      return
    }
    if(e.key==='+'||e.key==='=')magnify(1.5)
    if(e.key==='-')magnify(1/1.5)
    if(launch&&e.target===pins&&e.key==='Enter'){
      e.preventDefault()
      choosePoint(centreX,centreY)
      return
    }
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    if(launch&&e.target===go&&e.key==='ArrowLeft'){
      vehicle.focus()
      return
    }
    if(launch)pins.focus({preventScroll:true})
    centreX+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*90/zoom
    centreY+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*90/zoom
    redraw()
  }
  function magnify(factor,x=0,y=0){
    const next=clamp(zoom*factor,trip ? .012 : .085,6)
    centreX+=x*(1/zoom-1/next)
    centreY+=y*(1/zoom-1/next)
    zoom=next
    redraw()
  }
  $('mapIn').onclick=()=>magnify(1.5)
  $('mapOut').onclick=()=>magnify(1/1.5)
  pins.onwheel=e=>{
    e.preventDefault()
    magnify(Math.exp(-clamp(e.deltaY,-150,150)*.003),e.clientX-innerWidth/2,e.clientY-innerHeight/2)
  }
  pins.onpointerdown=e=>{
    if(e.button||pointers.size>=2)return
    dragged=pointers.size>0
    pointers.set(e.pointerId,e)
    if(dragged){
      for(const id of pointers.keys())pins.setPointerCapture(id)
    }else{
      const target=e.target.closest('button')||pins
      target.setPointerCapture(e.pointerId)
    }
  }
  pins.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev)return
    const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
    if(!dragged&&Math.hypot(dx,dy)<5)return
    dragged=true
    pins.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
    if(pointers.size===2){
      const other=[...pointers.values()].find(q=>q!==e)
      const distance=q=>Math.hypot(q.clientX-other.clientX,q.clientY-other.clientY)
      magnify(distance(e)/Math.max(1,distance(prev)),(prev.clientX+other.clientX-innerWidth)/2,(prev.clientY+other.clientY-innerHeight)/2)
    }
    centreX-=dx/zoom/pointers.size
    centreY-=dy/zoom/pointers.size
    redraw()
  }
  page.onpointercancel=page.onpointerup=e=>pointers.delete(e.pointerId)
  function choosePoint(a,b){
    choose(entry(['Map point',...world(a,b),angle*180/Math.PI]))
  }
  pins.onclick=e=>{
    if(!dragged&&e.target===pins){
      if(fare||launch){
        const a=centreX+(e.clientX-innerWidth/2)/zoom,b=centreY+(e.clientY-innerHeight/2)/zoom
        choosePoint(a,b)
        return
      }
      selected=null
      choice.hidden=true
      redraw()
    }
  }
  page.onclose=()=>{
    if(page.open)return
    pointers.clear()
    dismiss()
    // Drop the town's print paths and paper texture while travelling.
    draw=trip=fare=railway=null
    page.querySelector('canvas').width=0
    if(pending)return
    if(launch){
      const {back}=launch
      launch=null
      back()
      return
    }
    $('view').focus()
  }
  addEventListener('resize',()=>{if(page.open)redraw()})
  let travel
  function show(position,flying,booking=null,itinerary){
    page.classList.toggle('explore',!!launch)
    const menu=launch?.menu??false
    page.classList.toggle('fromMenu',menu)
    close.setAttribute('aria-label',menu?'Back to main menu':'Close illustrated map')
    $('travel').hidden=!launch
    $('locate').hidden=you.hidden=menu
    fare=booking?.plan?{plan:p=>{const [x,z]=world(p.a,p.b);return booking.plan({x,z,name:p.name})},book:booking.book}:booking
    here=grid(position.x,position.z)
    selected=null
    choice.hidden=true
    $('mapHint').textContent=launch?.driver||fare?.chauffeur?'Where shall the chauffeur take you?':launch?'Choose where to start':fare?'Where shall the coachman take you?':flying?'Choose a place to fly to':'Choose a place to visit'
    travel=flying?'Fly here':'Visit'
    centreX=here[0];centreY=here[1]
    zoom=clamp(Math.min(innerWidth/1940,innerHeight/1430),.37,.85)
    if(itinerary&&!fare&&!flying){
      trip=itinerary
      railway=trip.stops.map(view=>entries[(registered??places).indexOf(view)])
      const points=trip.points.map(([x,z])=>grid(x,z))
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
      const west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...ys),south=Math.max(...ys)
      centreX=(west+east)/2;centreY=(north+south)/2
      zoom=Math.max(.012,Math.min((innerWidth-175)/(east-west),(innerHeight-245)/(south-north)))
      $('mapHint').textContent=railway[0].name+' → '+railway.at(-1).name
    }
    openMap()
  }
  function print(){
    draw=illustrationMap(page.querySelector('canvas'),data,compact,survey)
    redraw()
  }
  function detail(){
    const first=draw,reading=survey?.loadOutlines()
    reading?.then(()=>{if(page.open&&draw===first)print()})
    return reading
  }
  function outlines(loadOutlines,eachOutline,fieldLines){
    survey={loadOutlines,eachOutline,fieldLines}
    if(page.open&&!detail())print()
  }
  function openMap(){
    print()
    page.showModal()
    detail()
  }
  function explore(place,start,back,message,current,driver){
    selected=null
    launch={start,back,menu:current===undefined,driver}
    if(!message){
      vehicle.selectedIndex=vehicles.indexOf(current??null)
      vehicle.onchange()
    }
    const [,x,z]=place
    const previous=here
    show({x,z},false)
    if(message){
      if(!launch.menu)here=previous
      choose(entries[(registered??places).indexOf(place)]??entry(place),message)
    }else pins.focus({preventScroll:true})
  }
  function stage(message,done,total){
    if(pending)loading.stage(message,done,total)
  }
  const guide={get open(){return page.open||!!pending},get arriving(){return pending?.arriving},stage,
    get vehicle(){return vehicles[vehicle.selectedIndex]},show,explore,arrive}
  loading.connectMap(select=>{
    if(guide.open)return
    if(!$('blend').hidden)$('survey').click()
    explore(places.find(([name])=>name==='Radcliffe Camera'),(place,mode,current)=>{
      select(place)
      return visit(place,mode,current)
    },loading.menu)
  })
  return {guide,connect,resolve,outlines}
}
