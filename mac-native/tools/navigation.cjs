const path=require('node:path')

// Keep the compiler's survey packets in row order, followed by the town
// and horizon. Compression.framework consumes each raw DEFLATE payload.
exports.terrain=async (world,{grids,tileSize})=>{
  const [,,,columns,rows]=grids[0],names=[]
  for(let z=0;z<rows;z+=tileSize)for(let x=0;x<columns;x+=tileSize)names.push('terrain/'+x+'-'+z+'.bin')
  names.push('wallingford.bin','horizon.bin')
  const table=Buffer.alloc(4*(names.length+1)),pages=[table]
  let offset=table.length
  table.writeUInt32LE(offset,0)
  for(let i=0;i<names.length;i+=32){
    const group=await Promise.all(names.slice(i,i+32).map(name=>world.read(world.files[name])))
    for(const packet of group){
      if(packet.length<=18||packet.readUInt32LE(0)!==0x00088b1f)throw Error('Invalid survey packet')
      const data=packet.subarray(10,-8)
      offset+=data.length
      table.writeUInt32LE(offset,pages.length*4)
      pages.push(data)
    }
  }
  return Buffer.concat(pages,offset)
}

exports.converter=async (esbuild,modules)=>esbuild.build({
  absWorkingDir:path.resolve(__dirname,'../..'),
  bundle:true,platform:'node',target:'node22',
  define:{'import.meta.profile':JSON.stringify({capacity:'full',crowdRadius:240,interactionRange:90}),'import.meta.prebuilt':'true',
    'import.meta.nodeCompiler':'true','import.meta.worldCompiler':'false','import.meta.surveyCompiler':'false','import.meta.webgpu':'false'},
  entryPoints:[path.join(__dirname,'world.js')],nodePaths:[modules],
  alias:{three:'./lib/three.module.min.js'},format:'esm',write:false,
  plugins:[{name:'apple-terrain',setup(build){
    build.onResolve({filter:/^\.\/terrainTiles\.js$/},()=>({path:path.resolve(__dirname,'../../tools/sim-terrain.js')}))
  }}]
})
