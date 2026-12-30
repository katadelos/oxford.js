import {grid,height,layers,slotsPerStrip,strips,width} from '../../src/lighting/transportLayout.js'
import {unpackLights} from '../../src/lighting/lightArchive.js'
import {texturePages,slices} from './textures.js'

// Lay out every occupied strip in its original atlas slot. The native
// viewer has the whole field locally, so promotion can happen at export.
export async function lighting(write){
  const source=document.getElementById('terrain')
  // Expand the per-cell lists once at export. All Apple targets use the
  // complete survey, including lights in narrower upstairs windows.
  const lamps=await source.payload('full/lamps.bin')
  await write('lamps.bin',unpackLights(new Uint32Array(lamps.buffer,lamps.byteOffset,lamps.byteLength/4)))
  const bytes=await source.payload('transport.bin')
  if(bytes.byteLength!==grid*grid*4)throw Error('Invalid light directory')
  const directory=new Uint32Array(bytes.buffer,bytes.byteOffset,grid*grid)
  const ids=new Set()
  for(const entry of directory)if(entry){
    const slot=entry&0xffffff,scale=entry>>>24
    const strip=Math.floor(slot/slotsPerStrip)
    if(!scale||strip!==Math.floor((slot+scale*scale-1)/slotsPerStrip))
      throw Error('Invalid light strip '+strip)
    ids.add(strip)
  }
  const packets=[...ids].sort((a,b)=>a-b)
  if(!packets.length)throw Error('Empty light directory')
  const plane=width*width*4,span=width*height*4
  const field=new Uint8Array((1+Math.floor(packets.at(-1)/strips))*layers*plane)
  for(let i=0;i<packets.length;i+=8){
    await Promise.all(packets.slice(i,i+8).map(async id=>{
      const block=await source.payload('light-'+id+'.bin')
      if(block.byteLength!==span*layers)throw Error('Invalid light packet '+id)
      const offset=Math.floor(id/strips)*layers*plane+(id%strips)*span
      for(let j=0;j<layers;j++)
        field.set(block.subarray(j*span,(j+1)*span),offset+j*plane)
    }))
  }
  await write('lighting.bin',directory)
  await texturePages(write,'lighting.bin',slices(field,layers*plane))
  console.log(packets.length,'light strips,',field.length/plane,'slices')
}
