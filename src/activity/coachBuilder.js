import {carriageModels} from './carriageModels.js'
import {roadCoats,roadHorse} from './horseSkin.js'

// Send each finished carriage straight away. Keep shared horse surfaces
// together so each set of vertices and indices crosses the boundary once.
function send(name,parts){
  const buffers=new Set(),attributes=new Map()
  function pack(a){
    if(!attributes.has(a)){
      buffers.add(a.array.buffer)
      if(a.palette)buffers.add(a.palette.buffer)
      attributes.set(a,{array:a.array,size:a.itemSize,normalized:a.normalized,palette:a.palette})
    }
    return attributes.get(a)
  }
  const pieces=parts.map(({geometry:g,material,joint})=>{
    const channels={}
    for(const [key,value] of Object.entries(g.attributes))channels[key]=pack(value)
    return {joint,glass:!!material,channels,index:pack(g.index),sphere:g.boundingSphere,data:g.userData}
  })
  postMessage({name,pieces},[...buffers])
}

for(const [name,parts] of carriageModels())send(name,parts)
const horses=[]
for(const [coat,paired] of roadCoats())horses.push({geometry:roadHorse(coat,paired)})
send('horses',horses)
