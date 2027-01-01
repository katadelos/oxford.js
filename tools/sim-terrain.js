import {stream} from '../src/core/stream.js'
import {extent} from '../src/data/heights.js'
import {tileSize} from '../src/landscape/terrainTiles.js'
import {publicHouses} from '../src/survey/publicHouses.js'
import {plotGrid} from '../src/survey/plotIndex.js'
import {streets} from '../src/survey/plan.js'
import {nearestBank} from '../src/water/valley.js'
import {signedDistance} from '../src/water/channelLevels.js'
export {tileSize,tiledSamples} from '../src/landscape/terrainTiles.js'

// Survey the ground independently of the routes chosen for street life.
// More detailed sheets precede the general terrain, including their voids.
export function physicalTerrain(sample,openings,surfaces){
  const empty=-32768
  function sheet(a,b,e,s,pitch,bridge=false){
    const cols=1+Math.ceil((e-a)/pitch),rows=1+Math.ceil((s-b)/pitch)
    const data=new Int16Array(cols*rows)
    let datum
    for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++){
      const h=sample(a+i*pitch,b+j*pitch)
      if(h===null){data[k++]=empty;continue}
      // A 50 mm contour is a substantial change in roll across a
      // metre-wide axle. Store bridge millimetres relative to this tile.
      const level=Math.round(h*(bridge?1000:20))
      if(bridge)datum??=level
      const offset=level-(datum??0)
      // Check before narrowing. The minimum i16 is reserved for a void.
      if(!Number.isFinite(h)||offset<=empty||offset>32767||
          (bridge&&(datum< -2147483648||datum>2147483647))){
        throw Error(`Invalid ${bridge?'bridge':'ground'} sample at (${a+i*pitch}, ${b+j*pitch}) m: ${h} m, `+
          `tile (${a}, ${b}) pitch ${pitch} m, datum ${datum??0} mm, encoded ${offset} (expected -32767..32767)`)
      }
      data[k++]=offset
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
  // Keep the wharf and pub floors at quarter-metre spacing.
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
  // Use the plot survey's resolution through the city, including open
  // courts and the full width of the pavement between shop and kerb.
  const {west,north,east,south,scale}=plotGrid
  const centre=[west,north,east,south]
  fine.push(sheet(...centre,1/scale))
  // Becket Street crosses the west edge of the plot survey. Keep both
  // footways distinct from the higher goods sidings all the way from
  // the station forecourt to the Osney Lane approach.
  fine.push(sheet(-452,240,west,488,1/scale))
  const oxford=[-1500,-1500,1752,1252],wallingford=[9000,16500,10500,18000]
  const valley=[-27000,-12504,9500,10600]
  const inside=([w,n,e,s],x,z,size)=>x>=w&&x+size<=e&&z>=n&&z+size<=s

  // The 24 m valley grid can miss an entire lane. Keep the original
  // 4 m terrain spacing along surveyed roads and paths, including those
  // too narrow for a vehicle. Split at the survey grid, not at a bend.
  const patches=new Map()
  function mark(x,z){
    if(!inside(oxford,x,z,24)&&!inside(wallingford,x,z,24))patches.set(x+','+z,[x,z])
  }
  for(const [line,width] of streets)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(u-x,v-z)/8)
    const r=width/2+4
    for(let j=0;j<n;j++){
      const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
      for(let l=Math.floor((a-r)/24)*24;l<=a+r;l+=24)
        for(let t=Math.floor((b-r)/24)*24;t<=b+r;t+=24)mark(l,t)
    }
  }
  // Check each 8 m square within reach of the bank (6 m from its
  // centre covers all four corners). Keep the finer sheet only where
  // land meets a void. Aligned 4 m samples suffice on either side.
  for(const [w,n,e,s] of [valley,wallingford]){
    for(let x=w;x<e;x+=8)for(let z=Math.floor(n/8)*8;z<s;z+=8){
      if(inside(centre,x,z,8)||spans.has(x+65536*z))continue
      const bank=nearestBank(x+4,z+4,false,true)
      if(!bank&&signedDistance(x+4,z+4)>8)continue
      mark(Math.floor(x/24)*24,Math.floor(z/24)*24)
      const tile=sheet(x,z,x+8,z+8,inside(oxford,x,z,8)?1/scale:1)
      if(tile.data.includes(empty)&&tile.data.some(h=>h!==empty))fine.push(tile)
    }
  }
  for(const [x,z] of patches.values()){
    const tile=sheet(x,z,x+24,z+24,4)
    if(tile.data.some(h=>h!==empty))fine.push(tile)
  }
  return [...bridges,...fine,sheet(...oxford,4),sheet(...wallingford,4),sheet(...valley,24)]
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
