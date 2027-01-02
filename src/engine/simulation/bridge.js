import {presentation} from './presentation.js'

// x and z are survey east and south in millimetres. Read a row without
// allocating objects, e.g. frame.signed[i*frame.stride+frame.offset.x].
function frame(layout,{count,tick,generation,buffer}){
  const {stride,offset}=layout,length=count*stride
  return {tick,generation,count,stride,offset,
    signed:new Int32Array(buffer,0,length),unsigned:new Uint32Array(buffer,0,length)}
}

// Manual advance returns all events with its progress. Playback sends batches
// to onEvents in order, or holds two batches until events() drains them.
// A watched frame is borrowed until onFrame returns or its promise settles.
// sample() gives the caller an owned snapshot for longer-lived work.
// Queue the clock behind the city download directly on the worker. It can
// start dispatching vehicles while we are still building the first street.
export async function openSimulation({module,opened,config,...options}){
  const {worker,compiled,layout}=await module
  worker.postMessage({op:'open',arg:config})
  const display=await presentation(compiled,layout)
  return {display,async connect(){
    return connect(worker,layout,display,await opened,options)
  }}
}
function connect(owner,layout,display,{tick,generation},{onEvents,onFrame,onStop,onError}){
  let next=1,closed=false,delivery=Promise.resolve()
  let waiting=0,held=0
  const pending=new Map(),batches=[]
  const report=onError??(error=>console.error(error))
  function notify(op,arg,transfer=[]){
    if(!closed)owner.postMessage({op,arg},transfer)
  }
  function ask(op,arg,transfer=[]){
    if(closed)return Promise.reject(Error('The simulation has closed'))
    return new Promise((resolve,reject)=>{
      const id=next++
      owner.postMessage({id,op,arg},transfer)
      pending.set(id,{resolve,reject})
    })
  }
  function visibility(){
    notify('suspend',document.hidden)
  }
  function acknowledge(){
    while(held>0){notify('received');held--}
  }
  function dispose(error){
    if(closed)return
    closed=true
    display.dispose()
    owner.terminate()
    document.removeEventListener('visibilitychange',visibility)
    for(const request of pending.values())request.reject(error)
    pending.clear()
  }
  owner.onerror=event=>{
    const error=Error(event.message||'Simulation worker failed')
    dispose(error)
    report(error)
  }
  owner.onmessage=({data})=>{
    if(data.generation!=null){
      tick=data.tick
      generation=data.generation
    }
    if(data.id){
      const request=pending.get(data.id)
      pending.delete(data.id)
      if(data.error)request.reject(Error(data.error))
      else request.resolve(data.result)
      return
    }
    if(data.error)return report(Error(data.error))
    if(data.type==='frame'){
      const {buffer}=data
      Promise.resolve().then(()=>onFrame?.(frame(layout,data))).catch(report)
        .finally(()=>notify('recycle',buffer,[buffer]))
    }else if(data.type==='events'){
      if(!onEvents){
        batches.push(data.batch)
        held++
        if(waiting)acknowledge()
      }
      else delivery=delivery.then(()=>onEvents(data.batch,data.generation)).catch(report)
        .finally(()=>notify('received'))
    }else if(data.type==='stop')onStop?.(data.result)
  }
  Object.freeze(layout.offset)
  document.addEventListener('visibilitychange',visibility)
  visibility()
  return {
    display,
    get tick(){return tick},
    get generation(){return generation},
    enqueue:commands=>ask('enqueue',Array.isArray(commands)?commands:[commands]),
    inspect:id=>ask('inspect',id),
    jump:minute=>ask('jump',minute),
    advance:(through,stop,maxWork=8)=>ask('advance',{through,stop,maxWork}),
    watch:area=>ask('watch',area),
    async sample(area){return frame(layout,await ask('sample',area))},
    play:rate=>ask('play',{rate:rate==='max'?-1:rate}),
    pause:()=>ask('play',{rate:0}),
    async wait(stop){
      if(!stop?.kind)throw Error('A wait needs a stop condition')
      // A caller awaiting a stop cannot drain the event inbox until the
      // wait resolves. Preserve those records through the bounded wait.
      waiting++
      try{
        const result=ask('play',{rate:-1,stop})
        acknowledge()
        return await result
      }finally{waiting--}
    },
    cancelWait:()=>ask('play',{rate:1}),
    events(){
      const events=batches.flat()
      acknowledge()
      batches.length=0
      return events
    },
    checkpoint:()=>ask('checkpoint'),
    restore:(bytes,fork)=>ask('restore',{file:bytes instanceof Blob?bytes:new Blob([bytes]),fork}),
    async close(){
      if(closed)return
      try{await ask('close')}
      finally{dispose(Error('The simulation has closed'))}
    }
  }
}

export function downloadSession(session,name='Oxford.oxsession'){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(session)
  link.download=name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
