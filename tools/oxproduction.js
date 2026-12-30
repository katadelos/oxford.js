// A registered row may expose both a plot list and an argument for the shared
// structures outside it. A direct call instead takes the requested arguments.
export function production(module,[path,fn,kind,remainder],selection,action,id){
  const file='src/'+path+'.js',call=selection.calls?.[file+'#'+fn]
  const draw=module[fn]
  if(typeof draw!=='function')throw Error(file+' does not export builder '+fn+'. Check this scene’s registry and synced modules.')
  const filtered=kind&&kind!=='world'&&kind!=='ground'
  let items=filtered?[...module[kind]]:[kind]
  if(filtered){
    if(!selection.context&&items.includes(id))items=[id]
    else{
      if(!selection.context&&remainder)items=[]
      if(action.startsWith('street')&&items.some(key=>selection.ids.includes(key)))
        items=items.filter(key=>selection.ids.includes(key))
      if(remainder)items.push(remainder)
    }
  }
  const {frame,args=[]}=call??{}
  function builder(s){
    const result=frame==='none'?draw(...args):draw(s,...args)
    if(result?.then||result?.[Symbol.asyncIterator])throw Error('Workshop builders must be synchronous')
    // Complete every yield before withSite restores the shared city.
    if(result?.next)while(!result.next().done){}
  }
  return {file,fn,builder,call,items:items.map(arg=>({arg,key:filtered&&arg!==remainder?arg:fn}))}
}
