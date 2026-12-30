// Local consumers share a pinned catalogue. Asset names never resolve
// against the checkout, an installed website or a remote origin.
const fs=require('node:fs')
const path=require('node:path')

function openWorld(directory=path.resolve(__dirname,'../dist/world')){
  const bytes=fs.readFileSync(path.join(directory,'manifest.json'))
  const {version,files,streets}=JSON.parse(bytes)
  if(version!==1)throw Error('Unsupported Oxford world version '+version)
  return {files,streets,async read(name){
    if(name==='manifest.json')return bytes
    if(!/^objects\/[a-f0-9]{24}\.bin$/.test(name))throw Error('Invalid world object '+name)
    return fs.promises.readFile(path.join(directory,name))
  }}
}

// Runs in the compiler page before importing the projection or survey.
async function installWorld(){
  const {files,streets}=await (await fetch('/manifest.json')).json()
  const source=document.getElementById('terrain')
  source.streets=streets
  source.asset=key=>{
    if(!Object.hasOwn(files,key))throw Error('Missing world resource '+key)
    return new URL(files[key],document.baseURI)
  }
  source.payload=async key=>{
    const response=await fetch(source.asset(key))
    if(!response.ok)throw Error('Could not read '+key)
    const data=response.body.pipeThrough(new DecompressionStream('gzip'))
    return new Uint8Array(await new Response(data).arrayBuffer())
  }
  source.href=source.asset('horizon.bin')
  source.horizon=fetch(source.href).then(r=>r.arrayBuffer())
  source.packet=name=>new URL(name,source.href).href
}

module.exports={openWorld,installWorld}
