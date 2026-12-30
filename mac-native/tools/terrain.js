// The web viewer recycles terrain slots around the player. Export visits
// streets in archive order, so reserve the entire graded survey once.
import {stream} from '../../src/core/stream.js'
import {extent} from '../../src/data/heights.js'
import {tileSize} from '../../src/landscape/terrainTiles.js'
export {tileSize,tiledSamples} from '../../src/landscape/terrainTiles.js'

export function terrainTiles(asset,valley){
  const [,,,width,height]=extent
  const field=new Uint16Array(width*height)
  async function tile(x,z){
    const url=asset('terrain/'+x+'-'+z+'.bin').href
    const samples=new Uint16Array(await stream({op:'survey',url}))
    if(samples.length!==tileSize*tileSize)throw Error('Invalid terrain tile '+url)
    for(let i=0;i<tileSize&&z+i<height;i++){
      const start=i*tileSize
      field.set(samples.subarray(start,start+Math.min(tileSize,width-x)),(z+i)*width+x)
    }
  }
  async function reserve(){
    for(let z=0;z<height;z+=tileSize){
      const row=[]
      for(let x=0;x<width;x+=tileSize)row.push(tile(x,z))
      await Promise.all(row)
    }
  }
  return {field,valley,offset:(i,j)=>j*width+i,reserve}
}
