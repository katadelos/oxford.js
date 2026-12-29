import {drawStreet} from '../survey/streetProfile.js'
import {profile} from '../engine/profile.js'
import {plainApron,churchyard,clements} from '../survey/plainSurvey.js'
import {outlines,roadSurfaces} from '../survey/plan.js'
import {world} from '../survey/southRoads.js'
import {carriagewayHeight} from './terrain.js'

// Fold shallow depressions into the same atlas as the carriageway.
// Use the same road triangles as the viewer, hooves and tram rails.
// Keep three scan lines of elevations rather than a second city raster.
// Missing road cells form the kerb. An open downhill neighbour lets
// water run off, while sunken shoulders collect flow from the crown.
function drainage(data,width,west,north,sx,sz){
  const stride=4*width
  const rows=Array.from({length:3},()=>new Float32Array(width))
  const diagonal=1/Math.hypot(1/sx,1/sz)
  return function drainRow(y){
    const row=rows[y%3],centre=rows[(y+2)%3],above=rows[(y+1)%3]
    const z=north+(y+.5)/sz
    for(let x=0,i=y*stride;x<width;x++,i+=4){
      const red=data[i]
      row[x]=red>14?carriagewayHeight(west+(x+.5)/sx,z):NaN
    }
    if(!y)return
    for(let x=0,i=(y-1)*stride;x<width;x++,i+=4){
      if(data[i]<=14||data[i+3]<191||!x||x===width-1||y===1)continue
      // Reserve a one-texel margin around contact shade. Bilinear
      // filtering should not brighten a wall base beside a wet street.
      if(data[i-1]<191||data[i+7]<191||data[i-stride+3]<191||data[i+stride+3]<191)continue
      const h=centre[x]
      let low=Infinity,rise=0
      for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++){
        if(!k&&!j)continue
        const delta=(k<0?above:k>0?row:centre)[x+j]-h
        if(!Number.isFinite(delta))continue
        low=Math.min(low,delta*(k&&j?diagonal:k?sz:sx))
        rise+=Math.min(.06,Math.max(0,delta))
      }
      if(!Number.isFinite(low))continue
      const basin=Math.max(0,Math.min(1,low/.0095))
      const runoff=Math.max(0,Math.min(1,-low/.032))
      const gutter=1-Math.min(1,data[i]/226)
      const hard=Math.min(1,data[i+1]/128)
      const water=(.24+.20*gutter+.08*hard+.41*basin+Math.min(.32,2.1*rise))*(1-.88*runoff)
      data[i+3]+=Math.round(64*Math.min(1,water))
    }
  }
}

// Atlas in projected survey coordinates. Red is carriageway profile,
// green selects road metal, pitched pebbles or granite. Blue encodes
// one of four course directions, or yard coverage off the carriageway.
export function* roadSheet(bounds){
  const canvas=document.createElement('canvas')
  const {x:west,y:north,z:spanX,w:spanZ}=bounds
  const density=.5
  // Keep square samples and cap compact road paint at 32 MiB of RGBA.
  const budget=32*1024*1024
  const scale=profile.compact?Math.min(density,Math.sqrt(budget/(4*spanX*spanZ))):density
  canvas.width=Math.min(Math.floor(scale*spanX),profile.compact?4096:7936)
  canvas.height=Math.min(Math.floor(scale*spanZ),profile.compact?4096:6532)
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.fillStyle='black'
  g.fillRect(0,0,canvas.width,canvas.height)
  const sx=canvas.width/spanX,sz=canvas.height/spanZ
  g.setTransform(sx,0,0,sz,-west*sx,-north*sz)
  function yard(x,z,w,d){
    g.fillStyle='#000064'
    g.fillRect(x,z,w,d)
  }
  yard(-285,-38,180,195)
  yard(-110,-164,223,266)
  yard(-82,-123,153,92)
  yard(-171,56,85,34)
  g.fillStyle='black'
  for(const [x,z,w,d] of [[-60,-107,42,51],[-3,-108,43,58],[-284,15,40,35]])g.fillRect(x,z,w,d)
  g.beginPath()
  for(const p of [[180,184],[217,168],[228,197],[217,212],[187,216]])g.lineTo(...world(...p))
  g.fill()
  function* paint(ctx,margin){
    let count=0
    ctx.lineWidth=margin
    ctx.lineJoin='round'
    for(const poly of outlines){
      if(++count%512===0)yield
      ctx.beginPath()
      for(const [x,z] of poly)ctx.lineTo(x,z)
      ctx.closePath()
      ctx.fill()
      if(margin)ctx.stroke()
    }
  }
  g.fillStyle=g.strokeStyle='#000064'
  yield* paint(g,5)
  // Gravel and setts between kerbs and irregular plot edges.
  for(const points of [
    // Museum service courts and the Dyson Perrins building site, 1914.
    [[425,-441],[410,-474],[486,-514],[537,-526],[554,-471],[462,-432]],
    [[456,-395],[547,-431],[563,-403],[546,-381],[515,-363],[490,-353],[480,-381]],
    [[567,-391],[618,-420],[630,-408],[577,-380]],
    // Coal delivery and maintenance yards, either side of the Isis.
    [[-221,944],[-195,919],[-168,913],[-153,957],[-115,994],[-149,1013],[-201,992]],
    [[-218,1025],[-153,1038],[-72,1018],[-7,1036],[9,1087],[-116,1114],[-185,1110]],
    [[-11,918],[72,875],[98,862],[142,863],[76,898],[33,927],[9,948]],
    [[380,965],[430,961],[432,981],[398,977],[377,976]],
    [[442,962],[472,965],[476,982],[443,983]],
    [[447,1010],[480,1010],[524,1032],[512,1045],[448,1045]],
    // Boat hauling aprons and the waterworks, outside the filter beds.
    [[897,1384],[907,1378],[922,1397],[912,1406]],
    [[389,1773],[411,1744],[453,1742],[446,1766],[406,1792]],
    // Brewery courts, baking and preserving works, school and railway yards.
    [[-218,417],[-208,360],[-183,365],[-162,366],[-142,362],[-124,429],[-191,429]],
    [[-219,429],[-124,429],[-119,454],[-177,466],[-215,450]],
    [[-309,259],[-189,246],[-178,300],[-241,303],[-243,339],[-309,338]],
    [[-425,268],[-351,260],[-347,293],[-422,296]],
    [[-262,434],[-225,427],[-218,463],[-253,469]],
    [[-422,406],[-378,405],[-374,444],[-419,453]],
    [[-474,269],[-443,265],[-435,454],[-484,463]],
    [[-477,83],[-411,52],[-350,60],[-295,86],[-241,134],[-316,155],[-426,116]],
    // West Oxford Council Schools, asphalt playgrounds on OS plot 34.
    [[-932,406],[-882,422],[-898,482],[-952,465]],
    // Osney Mill loading court, station cab road and timber yards.
    [[-595,565],[-619,567],[-630,578],[-623,600],[-609,594],[-588,587]],
    [[-581,249],[-550,241],[-550,172],[-576,172]],
    [[-673,314],[-624,305],[-613,347],[-669,356]],
    [[-673,382],[-645,380],[-643,447],[-659,453]],
    [[-681,177],[-662,171],[-652,235],[-677,238]],
    // Rewley station forecourt, coal sidings and the Fisher Row yards
    [[-472,244],[-486,150],[-512,28],[-493,22],[-422,83],[-320,115],[-270,136],[-289,151],[-348,165],[-339,244]],
    [[-338,205],[-343,163],[-270,146],[-293,99],[-263,105],[-198,159],[-181,174],[-210,199],[-284,211],[-316,222]],
    [[-557,-338],[-536,-359],[-505,-314],[-534,-297],[-548,-307]],
    [[-532,-254],[-504,-260],[-475,-229],[-514,-216]],
    [[-585,-744],[-521,-771],[-508,-731],[-551,-706],[-572,-673],[-582,-680]],
    [[-575,-488],[-555,-500],[-534,-432],[-569,-418]],
    [[205,-87],[245,-98],[216,-245],[201,-308],[186,-372],[177,-412],[125,-412],[144,-310],[158,-228],[191,-120]],
    [[262,84],[284,67],[386,43],[457,32],[508,15],[542,-1],[571,10],[506,46],[460,62],[405,78],[350,80],[295,83],[269,91]],
    // Old Schools and the forecourts between the Sheldonian and Clarendon.
    [[541,69],[580,59],[590,101],[551,111]],
    [[498,53],[533,34],[567,25],[583,57],[511,75]],
    [[500,72],[544,61],[550,90],[507,101]],
    [[-57,47],[19,46],[90,53],[88,115],[34,125],[-30,123],[-55,119]],
    [[86,83],[103,80],[115,84],[129,84],[159,69],[164,79],[121,99],[138,125],[126,134],[106,98],[98,89]],
    // Hard standing behind Red Lion Square, including the passage to
    // the scenery doors. Keep the enclosed rear courts off the street graph.
    [[110,65],[152,58],[183,60],[185,90],[148,109],[122,104],[113,91]],
    [[84,114],[123,104],[132,125],[157,120],[189,113],[195,129],[95,151]],
    [[195,110],[245,89],[253,97],[195,124]],
    [[-61,134],[10,146],[37,144],[75,137],[86,152],[28,166],[-62,153]],
    [[-49,-12],[9,-16],[74,-20],[85,-16],[94,-4],[18,2],[-45,4]],
    [[87,-19],[206,-44],[222,-31],[214,-23],[146,-9],[89,-2]]
  ]){
    g.beginPath()
    for(const p of points)g.lineTo(...world(...p))
    g.fill()
  }
  function fillParcel(points,color){
    g.fillStyle=color
    g.beginPath()
    for(const p of points)g.lineTo(...world(...p))
    g.fill()
  }
  g.lineWidth=18
  g.beginPath()
  for(const p of clements[0])g.lineTo(...world(...p))
  g.stroke()
  g.lineCap=g.lineJoin='round'
  const finishes=roadSurfaces.map(street=>{
    const [points,,stone]=street
    const [x,z]=points[0],[u,v]=points.at(-1)
    // Quantise along a whole run. Interpolating a bearing per fragment
    // would stretch the joints around every turn of the carriageway.
    const course=(4+Math.round(Math.atan2(u-x,v-z)*4/Math.PI))%4
    return {street,stone,blue:course*85}
  })
  for(let band=0;band<14;band++){
    yield
    let count=0
    for(const {street,stone,blue} of finishes){
      if(++count%256===0)yield
      const hard=stone&&stone!=='macadam'&&(stone!=='tram-setts'||band>=12)
      const rounded=stone==='cobbles'||(stone==='centre-setts'&&band<10)
      g.strokeStyle='rgb('+(band?48+band*15:15)+','+(hard?rounded?128:255:0)+','+(hard?blue:0)+')'
      drawStreet(g,street,band?1-(band-1)/14:1,band?0:1.35)
    }
  }
  // The open head of St Giles between the two Magdalen Street arms.
  // Taunt POX0104924, 1908. The metalling meets the island on both sides.
  fillParcel([[222,-37],[249,-42],[257,-18],[252,-16.1],[240,-13.2],[235,-1],
    [229,-2],[226.8,-19]],'#9affaa')
  fillParcel(plainApron,'#9affaa')
  fillParcel(churchyard,'black')
  // Share alpha between shade (0–191) and ponding (191–255) so the
  // lamp map and survey plates fit within sixteen fragment texture units.
  g.globalCompositeOperation='destination-out'
  g.fillStyle='rgba(0,0,0,.57)'
  yield* paint(g,0)
  // Keep a compact occupancy sample from the actual surveyed paint.
  // Hard yards suppress natural cover, streets also exclude sown grass.
  const {width,height}=canvas
  const data=new Uint8Array(width*height*4)
  const mask=new Uint8Array(Math.ceil(width*height/4))
  const drainRow=drainage(data,width,west,north,sx,sz)
  for(let y=0;y<height;y+=128){
    yield
    const pixels=g.getImageData(0,y,width,Math.min(128,height-y)).data
    data.set(pixels,y*width*4)
    for(let i=0,k=y*width;i<pixels.length;i+=4,k++){
      const code=pixels[i]>14?2:Number(pixels[i+2]>34||pixels[i+3]<190)
      mask[k>>2]|=code<<((k&3)*2)
      data[k*4+3]=Math.round(pixels[i+3]*(191/255))
    }
    for(let row=y;row<Math.min(height,y+128);row++)drainRow(row)
  }
  canvas.width=0
  return {data,width,height,mask}
}
