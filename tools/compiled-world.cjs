// Local consumers share a pinned catalogue. Asset names never resolve
// against the checkout, an installed website or a remote origin.
const fs=require('node:fs')
const path=require('node:path')
const {promisify}=require('node:util')
const gunzip=promisify(require('node:zlib').gunzip)

function openWorld(directory=path.resolve(__dirname,'../dist/world'),shared){
  // During an incremental bake only changed objects have been staged.
  const additions=shared&&new Set(fs.readdirSync(path.join(directory,'objects')))
  const bytes=fs.readFileSync(path.join(directory,'manifest.json'))
  const {version,files,streets}=JSON.parse(bytes)
  if(version!==1)throw Error('Unsupported Oxford world version '+version)
  return {files,streets,async read(name){
    if(name==='manifest.json')return bytes
    if(!/^objects\/[a-f0-9]{24}\.bin$/.test(name))throw Error('Invalid world object '+name)
    const root=shared&&!additions.has(path.basename(name))?shared:directory
    return fs.promises.readFile(path.join(root,name))
  }}
}

// A private URL namespace lets the existing catalogue resolve tile and
// street names without a server or access to arbitrary local files.
function installWorld({files,streets,read}){
  const base='oxford://world/'
  function readPacket(url){
    if(!url.startsWith(base))throw Error('Unexpected world URL '+url)
    return read(url.slice(base.length))
  }
  globalThis.readPacket=readPacket
  function asset(key){
    if(!Object.hasOwn(files,key))throw Error('Missing world resource '+key)
    return new URL(files[key],base)
  }
  const href=asset('horizon.bin')
  return {
    streets,asset,href,horizon:readPacket(href.href),
    packet:name=>new URL(name,href).href,
    async payload(key){
      const bytes=await gunzip(await readPacket(asset(key).href))
      return Uint8Array.from(bytes)
    }
  }
}

module.exports={openWorld,installWorld}
