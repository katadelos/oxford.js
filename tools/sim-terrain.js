import {stream} from '../src/core/stream.js'
import {extent} from '../src/data/heights.js'
import {tileSize} from '../src/landscape/terrainTiles.js'
export {tileSize,tiledSamples} from '../src/landscape/terrainTiles.js'

// Away from a measured carriageway or kerb, use a compact sample of the
// same graded surface under the wheels. The wharf has a closer survey
// for footsteps across open yards, where the nearest walking graph node
// may be up on a bridge. The stacked warehouse floors have their own decks.
export function drivingTerrain(sample){
  function sheet(a,b,e,s,pitch){
    const cols=1+Math.ceil((e-a)/pitch),rows=1+Math.ceil((s-b)/pitch)
    const data=new Array(cols*rows)
    for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++){
      const h=sample(a+i*pitch,b+j*pitch)
      data[k++]=h===null?-32768:Math.round(h*20)
    }
    return {x:a*1000,z:b*1000,cols,step:pitch*1000,data}
  }
  // The gravel in Merton Front Quad is one open walking surface. The
  // street graph stops at the gate, too far away to board the aircraft.
  // Sample the St Giles pubs and Roebuck to the back of the parlours.
  // Walking graph nodes out by the kerb don't give the floor at a pump.
  return [sheet(-144,142,68,306,.25),sheet(705,380,794,436,.5),
    sheet(137,-265,155,-250,.25),sheet(204,-290,230,-275,.25),
    sheet(313,240,327,258,.25),
    sheet(-1500,-1500,1750,1250,4),sheet(9000,16500,10500,18000,8),
    sheet(-27000,-12500,9500,10600,24)]
}

// A bake visits independent regions in survey order and needs every sample.
export function terrainTiles(asset,valley){
  const [,,,width,height]=extent
  const field=new Uint16Array(width*height)
  async function tile(x,z){
    const url=asset('terrain/'+x+'-'+z+'.bin').href
    const samples=new Uint16Array(await stream({op:'survey',url}))
    if(samples.length!==tileSize*tileSize)throw Error('Invalid terrain tile '+url)
    for(let i=0;i<tileSize&&i+z<height;i++){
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
