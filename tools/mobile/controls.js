// Each design uses the same destinations and travel actions.
const paths={
  walk:'<circle cx="14" cy="4" r="2"/><path d="m5 13 2-4 5-2 4 5 4 1m-8-6-2 7 5 3 1 5m-6-8-2 5-4 3"/>',
  orbit:'<circle cx="12" cy="12" r="7.4"/><path d="M4.6 11C-4 20 6 20 14 15S26 3 17 6m0-3v3.4l3.5.2"/>',
  fly:'<path d="M12 2v12m-8-2q3-4 8-8 7 1 8 4c-1 3-9 1-16 4 3 3 11 3 16 0M8 15l2 4h4l2-4m-9 5q5 2 10 0"/>',
  land:'<path d="M12 3v13m-6-6 6 6 6-6M4 20h16"/>',
  map:'<path d="m2.5 5 6-2.5 7 2.5 6-2.5V19l-6 2.5-7-2.5-6 2.5ZM8.5 3v16m7-14v16"/>',
  more:'<path stroke-width="3.6" d="M5 12h.01M12 12h.01M19 12h.01"/>',
  menu:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  pin:'<path d="M19 10c0 4-7 11.5-7 11.5S5 14 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  scene:'<path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 6 6 6-6 6"/>',prev:'<path d="m15 6-6 6 6 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',speed:'<path d="m5 6 6 6-6 6m8-12 6 6-6 6"/>',
  train:'<rect x="5" y="2" width="14" height="16" rx="4"/><path d="M5 11h14M5 6h14m-7 0v5m-4 7-3 4m11-4 3 4m-12-1h10M9 14.5h.1m5.9 0h.1"/>',
  carriage:'<circle cx="7" cy="17" r="4"/><circle cx="18" cy="18" r="3"/><path d="M3 5h13L13 16H9M5 5l1 8m8-1h5l2-4m-7 7.5h3M9 5v5h5"/>',
  hide:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
}
export function icon(name){
  return `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24">${paths[name]}</svg>`
}
const control=(cmd,label,art,cls='',text='',attrs='')=>
  `<button type="button" data-do="${cmd}" aria-label="${label}" class="${cls}" ${attrs}>${art}${text}</button>`
const round=(cmd,label,art=cmd)=>control(cmd,label,icon(art),'round')
const modes={walk:'Walk',orbit:'Orbit',fly:'Fly'}
function modeButtons({mode,action,riding}){
  if(riding)return control('leave','Exit to orbit',icon('orbit'),'','Orbit')
  return Object.entries(modes).map(([cmd,label])=>{
    if(cmd==='walk'&&mode==='fly'&&action!=='Walk')
      return control('land',action,icon(action==='Land'?'land':'close'),'primary',action)
    return control(cmd,label,icon(cmd),'',label,`aria-pressed="${cmd===mode}"`)
  }).join('')
}
function controls(state,art){
  const {layout,mode,action,place,riding}=state
  const flight=mode==='fly'
  const placeName=`<span class="placeName" dir="auto"></span>`
  const placeButton=control('places','Choose a place',layout==='pocket'?icon('pin'):art(place),
    'destinationKey',placeName+icon(layout==='guide'?'search':'down'))
  const map=round('map','Map'),settings=round('scene','Settings')
  if(layout==='dock')return `
    <div class="headKeys">${placeButton}${settings}</div>
    <div class="modeKeys dockKeys">${modeButtons(state)}
      ${control('map','Map',icon('map'),'','Map')}${control('more','More',icon('more'),'','More')}
    </div>`
  const land=flight?control('land',action,icon(action==='Walk'?'walk':action==='Land'?'land':'close'),'primary',action):''
  if(layout==='pocket')return `
    <div class="headKeys">${placeButton}</div>
    <div class="thumbKeys">${flight?land:control('map','Map',icon('map'),'','Map')}
      ${control('more','Explore',icon('menu'),'explore','Explore')}
    </div>`
  const current=riding?'Travelling':({walk:'Walking',orbit:'Orbit',fly:'Flying'})[mode]
  return `
    <div class="headKeys">
      ${control('more','Travel options',icon(mode),'tripKey',current+icon('down'))}
      ${map}${settings}
    </div>
    <div class="guideKeys">
      ${round('prev','Previous viewpoint')}${placeButton}${round('next','Next viewpoint')}
    </div>${land}`
}

function travel(state){
  const row=(cmd,label,glyph=cmd)=>control(cmd,label,icon(glyph),'sheetRow',label+icon('next'))
  return `${state.layout==='dock'?'':'<div class="modeKeys">'+modeButtons(state)+'</div>'}
    ${state.layout==='pocket'?row('places','Find a place','search')+row('map','Illustrated map'):''}
    ${state.hail?row('hail',state.hail,'carriage'):''}
    ${!state.riding?row('train',state.mode==='fly'?'Fly to Oxford station':'Go to Oxford station'):''}
    ${row('scene','Settings','scene')}${row('hide','Hide controls')}`
}

export function mount(root,{art,places,run,settings}){
  const doc=root.ownerDocument
  const keys=doc.createElement('div')
  keys.className='keys'
  const sheet=doc.createElement('dialog')
  sheet.className='travelSheet'
  sheet.setAttribute('aria-label','Explore')
  sheet.innerHTML=`<header><h2></h2>${round('close','Close')}</header><div class="sheetBody"></div>`
  const content=sheet.lastElementChild
  const restore=doc.createElement('button')
  restore.className='restoreKey'
  restore.textContent='Show controls'
  restore.onclick=()=>root.classList.remove('quiet')
  root.append(keys,sheet,restore)
  let state
  function render(next){
    state=next
    root.dataset.layout=state.layout
    keys.innerHTML=controls(state,art)
    const name=keys.querySelector('.placeName')
    name.textContent=state.place
    name.parentElement.setAttribute('aria-label','Find a place, selected viewpoint '+state.place)
  }
  function search(){
    content.innerHTML=`<label class="searchKey">${icon('search')}<input type="search" placeholder="Find a place" aria-label="Find a place" autocomplete="off"></label>
      <div class="resultsList"></div>`
    const input=content.querySelector('input'),list=content.lastElementChild
    function filter(){
      const query=input.value.toLowerCase().trim()
      const rows=doc.createDocumentFragment()
      for(const [i,name] of places.entries()){
        if(!name.toLowerCase().includes(query))continue
        const row=doc.createElement('button')
        row.className='sheetRow'
        row.dataset.do='visit'
        row.dataset.index=i
        row.innerHTML=art(name)
        row.append(name)
        row.insertAdjacentHTML('beforeend',icon(name===state.place?'check':'next'))
        rows.append(row)
      }
      if(!rows.childElementCount)rows.append('No matching places')
      list.replaceChildren(rows)
      list.scrollTop=0
    }
    input.oninput=filter
    input.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()}
    filter()
  }
  const home=settings.parentElement
  function returnSettings(){
    if(settings.parentElement===content)home.append(settings)
  }
  sheet.onclose=returnSettings
  function open(cmd){
    returnSettings()
    content.replaceChildren()
    const title={more:'Explore',scene:'Settings',places:state.mode==='fly'?'Fly to':'Choose a place'}[cmd]
    sheet.setAttribute('aria-label',title)
    sheet.querySelector('h2').textContent=title
    if(cmd==='places')search()
    if(cmd==='more')content.innerHTML=travel(state)
    if(cmd==='scene')content.append(settings)
    if(!sheet.open)sheet.showModal()
    content.scrollTop=0
  }
  function act(e){
    const button=e.target.closest('[data-do]')
    if(!button)return
    const cmd=button.dataset.do
    if(['more','scene','places'].includes(cmd))return open(cmd)
    if(sheet.open)sheet.close()
    if(cmd==='hide')root.classList.add('quiet')
    else if(cmd!=='close'&&cmd!==state.mode)run(cmd,Number(button.dataset.index))
  }
  keys.onclick=act
  sheet.onclick=e=>{
    if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()
    else act(e)
  }
  sheet.onkeydown=e=>e.stopPropagation()
  return {render,close:()=>sheet.close()}
}
