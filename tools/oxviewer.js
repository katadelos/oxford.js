import {viewerCapacity} from '../src/engine/capacity.js'

// The CLI serves one leased world at this address. Install it before
// importing terrain, which needs the horizon for its first height sample.
async function inspectionWorld(at){
  const source=document.getElementById('terrain')
  const base=new URL('/dist/world/',location.href)
  const {files,streets}=await (await fetch(new URL('manifest.json',base))).json()
  function asset(key){
    if(!Object.hasOwn(files,key))throw Error('Missing world resource '+key)
    return new URL(files[key],base)
  }
  source.asset=asset
  source.href=asset('horizon.bin')
  source.horizon=fetch(source.href).then(r=>r.arrayBuffer())
  source.payload=async key=>{
    const response=await fetch(asset(key))
    return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  }
  if(viewerCapacity()==='compact')source.scans=fetch(asset('compact/scans.bin'))
    .then(response=>response.body.pipeThrough(new DecompressionStream('gzip')))
  source.city={asset,tiles:streets,at:at.split(',').map(Number),packet:file=>new URL(file,source.href).href}
}
const params=new URLSearchParams(location.search)
if(params.get('lint')==='pavements'){
  if(params.has('compiled'))await inspectionWorld(params.get('compiled'))
  await import('../src/app.js')
}
else location.replace('./dist/pages/'+location.search+location.hash)
