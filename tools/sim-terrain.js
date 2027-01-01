import {stream} from '../src/core/stream.js'
import {extent} from '../src/data/heights.js'
import {tileSize} from '../src/landscape/terrainTiles.js'
import {publicHouses} from '../src/survey/publicHouses.js'
export {tileSize,tiledSamples} from '../src/landscape/terrainTiles.js'

// Away from a measured carriageway or kerb, use a compact sample of the
// same graded surface under the wheels. The wharf has a closer survey
// for footsteps across open yards, where the nearest walking graph node
// may be up on a bridge. The stacked warehouse floors have their own decks.
export function drivingTerrain(sample,openings,surfaces){
  const empty=-32768
  function sheet(a,b,e,s,pitch,bridge=false){
    const cols=1+Math.ceil((e-a)/pitch),rows=1+Math.ceil((s-b)/pitch)
    const data=new Array(cols*rows)
    let datum
    for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++){
      const h=sample(a+i*pitch,b+j*pitch)
      if(h===null)data[k++]=empty
      else if(bridge){
        // A 50 mm contour is a substantial change in roll across a
        // metre-wide axle. Store millimetres relative to this tile.
        datum??=Math.round(h*1000)
        data[k++]=Math.round(h*1000)-datum
      }else data[k++]=Math.round(h*20)
    }
    return {x:a*1000,z:b*1000,cols,step:pitch*1000,data,datum}
  }
  // Probe the actual spans. A single registration can cover a kilometre
  // of river with just two narrow bridges. Include the axle on the
  // approach while its partner is already on the deck. The final survey
  // uses the same ordered floors, flags and voids as the walking graph.
  const spans=new Map()
  // Two successive rises distinguish a flight of steps from a single
  // kerb. The 260 mm treads on Osney Lane need at least two samples each.
  function flight(a,h,b){
    return Number.isFinite(a)&&Number.isFinite(b)&&
      Math.abs(h-a)>.11&&Math.abs(b-h)>.11&&(h-a)*(b-h)>0
  }
  for(const p of surfaces){
    if(!p.water&&!p.bridge)continue
    for(let b=Math.ceil(p.north);b<=p.south;b++)for(let a=Math.ceil(p.west);a<=p.east;a++){
      const h=p.sample(a,b)
      if(!Number.isFinite(h))continue
      const steps=flight(p.sample(a-.5,b),h,p.sample(a+.5,b))||
        flight(p.sample(a,b-.5),h,p.sample(a,b+.5))
      for(let x=8*Math.floor((a-3)/8);x<=a+3;x+=8){
        for(let z=8*Math.floor((b-3)/8);z<=b+3;z+=8){
          const key=x+65536*z,near=Math.max(Math.abs(a-x-4),Math.abs(b-z-4))<=5
          const pitch=near?(steps?.1:.25):.5,prior=spans.get(key)
          if(!prior||prior.pitch>pitch)spans.set(key,{x,z,pitch})
        }
      }
    }
  }
  const bridges=[]
  for(const {x,z,pitch} of spans.values()){
    const tile=sheet(x,z,x+8,z+8,pitch,true)
    if(tile.datum!==undefined)bridges.push(tile)
  }
  // The gravel in Merton Front Quad is one open walking surface. The
  // street graph stops at the gate, too far away to board the aircraft.
  // Sample the pubs to the back of the parlours.
  // Walking graph nodes out by the kerb don't give the floor at a pump.
  const fine=[sheet(-144,142,68,306,.25),sheet(705,380,794,436,.5),
    sheet(137,-265,155,-250,.25),sheet(204,-290,230,-275,.25),
    sheet(432,348,448,376,.25),sheet(313,240,327,258,.25),sheet(1286,555,1312,579,.25),
    ...publicHouses.map(({bounds:[a,b,e,s]})=>
      sheet(Math.floor(a)-1,Math.floor(b)-1,Math.ceil(e)+1,Math.ceil(s)+1,.25)),
    // Randolph. Take two or more samples per 315 mm tread round all
    // three turns. The writing desk is beyond the entrance tile.
    sheet(190,-27,209,-11,.125),
    // Cooper's cartway runs well beyond the last Park End footway node.
    // Carry its level from the pavement to the receiving bench and stores.
    sheet(-373,256,-350,291,.25)]
  // A walkable room may have no pavement graph at all. Carry the
  // surveyed floor, yard and approach over the same quarter-metre grid.
  // Share tile boundaries, including between adjacent market stalls.
  const tiles=new Set(),size=16,reach=8
  const first=m=>size*Math.floor((m-reach)/size)
  for(const {x,z} of openings){
    const east=x/1000,south=z/1000
    for(let a=first(east);a<east+reach;a+=size){
      for(let b=first(south);b<south+reach;b+=size){
        const key=a+','+b
        if(tiles.has(key))continue
        tiles.add(key)
        fine.push(sheet(a,b,a+size,b+size,.25))
      }
    }
  }
  return [...bridges,...fine,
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
