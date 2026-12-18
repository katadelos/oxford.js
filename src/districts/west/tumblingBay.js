import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {bayHead,bayTail} from '../../water/valley.js'
import {run,face,door,sash,iron,slate,pi,sides} from '../central/highSouthStone.js'
import {range} from './thomasFabric.js'

// Summer 1914. OS 25-inch Osney plots 19, 26, 27, 41 and Botley
// 43–48. The ferry path runs outside the new enclosure to the lasher.
export const bayPaths=[
  [[[-701,-76],[-715,-74.4],[-752,-70.7],[-776,-69],[-779.7,-67.9],[-798,-63.2],[-826,-56.2],[-852,-49.7]],1.9,false],
  [[[-708,-75.2],[-710,-69.7],[-720,-68.7],[-737,-67],[-752,-65.5]],1.42,false],
  [[[-750.8,-65.3],[-736,-62.8],[-718,-57.8]],1.35,false],
  [[[-734,-67],[-734,-62.2]],1.32,false],
  [[[-715.5,-69],[-715.5,-57.6]],1.35,false],
  [[[-668,-82],[-659,-79.2],[-649,-78],[-647.4,-58.4],[-624.3,-59]],1.75,false],
  [[[-1218,281],[-1265,190]],1.78,false],
  [[[-1141,287],[-1175,209],[-1208,141]],1.76,false],
  [[[-1597,237],[-1595,226],[-1609,218],[-1605,182],[-1593,75],[-1571,-89]],2.62,false],
  [[[-1593,75],[-1631,70],[-1608,-127]],2.32,false],
  [[[-1529,243],[-1524,193],[-1502,-6]],2.68,false],
  [[[-1524,193],[-1605,182],[-1646,179],[-1675,136],[-1669,66]],2.24,false],
  [[[-1481,247],[-1460,36]],2.15,false],
  [[[-1394,254],[-1375,102]],1.91,false]
]

// Tracks and river define the blocks. Individual tenancies, planting,
// paths within the beds and the distribution of toolsheds are inferred.
// Split long wedges where the riverside edge changes bearing.
export function meadowPlots(plots){
  plots([-1644,175],[-1608,179],[-1672,135],[-1603,135],5)
  plots([-1672,134],[-1603,134],[-1667,74],[-1597,77],7)
  plots([-1667,72],[-1634,68],[-1648,-140],[-1609,-135],24)
  plots([-1629,68],[-1596,73],[-1606,-128],[-1574,-91],21)
  plots([-1602,180],[-1526,190],[-1582,-1],[-1506,-1],21)
  plots([-1582,-3],[-1512,-3],[-1569,-82],[-1560,-80],9)
  plots([-1520,236],[-1485,239],[-1500,1],[-1464,34],26)
  plots([-1477,241],[-1397,249],[-1457,42],[-1379,101],20)
  plots([-1215,273],[-1149,280],[-1262,185],[-1206,145],13)
}

const footLevel=190.2*.3048-64
const upper=bayHead+.53,lower=bayTail+.59
const timber='#795839',dark='#4f392c',sheet='#838b8a',lime='#ada795'
const clamp=x=>Math.min(1,Math.max(0,x))
export function gradeBay(){
  // Two narrow dry terraces above the pools. Leave the south hedge on
  // the natural bank and grade back into the meadow behind the sheds.
  gradeTerrain(-676,-92,-618,-49,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    const east=clamp((x+667)/16)
    const north=clamp((x+676)/6)*clamp((-638-x)/8)*clamp((z+92)/7)*clamp((-72.4-z)/3.1)
    const south=clamp((x+652)/4)*clamp((-618-x)/5)*clamp((z+63.4)/3.2)*clamp((-49-z)/6)
    const bank=upper+(footLevel-upper)*east
    return h+(bank-h)*north+(footLevel-.22-h)*south
  })
  gradeTerrain(-868,-91,-693,-37,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    const west=x< -777
    const edge=west?-47.2-(x+855)*.25:x< -752?-66.9+(x+775)*.055:
      -65.64+Math.min(38,x+752)*.27
    const mix=clamp((x+865)/9)*clamp((-699-x)/6)*clamp((z+87)/10)*clamp((edge-z+2.48)/2.25)
    const level=lower+(upper-lower)*clamp((x+782)/8)
    return h+(level-h)*mix
  })
}

export function bayDeck(x,z){
  if(x< -860||x> -645||z< -84||z> -39)return null
  if(z>=-78.05&&z<=-58.34&&Math.abs(x+649-(z+78)*1.6/19.6)<1.08)
    return footLevel-.22*clamp((z+63)/4.6)
  if(Math.abs(x+752)<.94&&z>=-67&&z<=-43.5)return upper+.09
  if(x>=-754&&x<=-714&&Math.abs(z+65.64-(x+752)*.27)<1.07)return upper
  if(x>=-855.05&&x<=-777.95&&Math.abs(z+47.2+(x+855)*.25)<.96)return lower
  if(x>=-705&&x<=-697&&Math.abs(z+76)<1.22)return upper
  if(x>=-680&&x<=-668&&Math.abs(z+82)<1.22)return upper
  return null
}

// Keep structural levels independent of the channel bed under the decks.
function beamLine(a,b,A,B,y){
  const f=run(a,b,A,B)
  f.base=y-f.height
  return f
}
function screen(a,b,A,B,y,metal=false){
  const f=beamLine(a,b,A,B,y),n=Math.ceil(f.w/2.42)
  f.box(0,f.base+.91,0,f.w,2.46,.093,metal?sheet:timber)
  for(let i=0;i<=n;i++)f.box((i/n-.5)*f.w,f.base+.94,0,.13,2.61,.17,dark)
  f.box(0,f.base+2.16,0,f.w,.1,.18,dark)
  f.block(0,0,f.w,.13,false)
}

function shelter(a,b,A,B,y,bays,closed=false){
  const f=beamLine(a,b,A,B,y),w=f.w/bays,h=f.base
  f.box(0,h-.22,-1.05,f.w,.51,2.16,dark)
  f.box(0,h+1.1,-2.03,f.w,2.35,.11,timber)
  f.block(0,-2.03,f.w,.12,false)
  f.box(0,h+2.42,-1.04,f.w+.28,.12,2.51,slate,0,0,.16)
  f.box(0,h+2.44,.05,f.w,.18,.15,dark)
  f.box(0,h+.45,-1.72,f.w,.105,.49,'#a67d50')
  f.block(0,-1.72,f.w,.49,false)
  for(let i=0;i<=bays;i++){
    const x=(i-bays/2)*w
    f.box(x,h+1.26,0,.125,2.55,.125,dark)
    if(closed||!i||i===bays){
      f.box(x,h+1.15,-1,.105,2.27,2,timber)
      f.block(x,-1,.11,2,false)
    }else f.block(x,0,.125,.125,false)
    if(i===bays)break
    if(closed){
      f.box(x+w/2,h+1.07,.015,w-.11,2.08,.083,'#53645a')
      for(const t of [.3,1.87])f.box(x+w/2,h+t,.077,w-.15,.11,.065,dark)
      f.box(x+w-.25,h+1.07,.116,.15,.07,.09,iron)
      f.block(x+w/2,0,w,.12,false)
    }else for(const k of sides)f.beam(x+w/2,h+2.44,0,x+(k+1)*w/2,h+1.95,0,.085,dark)
  }
  f.footprint(0,-1,f.w,2.12)
}

// M. Graham, Simple Pleasures pp 53–57, figs 1–2. OHC OCA3/1/Y12/6/5,
// 1912 plan, opened July 1913. Open sheds flank large and small boxes.
// Oxford Archaeology, Tumbling Bay watching brief §§4.2.2–4, fig 3.
// Exclude the 1924 extension and later concrete lining downstream.
export function tumblingBay(){
  shelter(-855,-55.9,-846.9,-57.93,lower,4)
  shelter(-836.9,-60.4,-832,-61.63,lower,3,true)
  shelter(-793,-71.23,-779.6,-74.58,lower,7)
  shelter(-779.6,-74.58,-778.45,-69.98,lower,3,true)
  screen(-856.6,-57.8,-777.6,-77.55,lower)
  screen(-856.6,-57.8,-855.8,-47.2,lower)
  const walk=beamLine(-855,-47.2,-778,-66.45,lower)
  walk.box(0,walk.base-.13,0,walk.w,.26,1.93,timber)
  for(let i=0;i<32;i++)walk.box((i/31-.5)*walk.w,walk.base-.87,.83,.17,1.83,.17,dark)
  for(const x of [-34,-12,13,33]){
    for(const k of sides)walk.cyl(x+k*.37,walk.base-.36,1.17,.045,.045,2.16,iron,8)
    for(let j=0;j<6;j++)walk.box(x,walk.base-.27*j,1.17,.75,.065,.12,timber)
  }
  walk.box(-29,walk.base+.28,2.35,1.55,.19,4.75,timber)
  for(const k of sides)walk.box(-29+k*.58,walk.base-.59,4,.13,1.66,.13,dark)

  const weir=beamLine(-777.7,-67.3,-772.4,-46.1,upper)
  weir.box(0,weir.base-1.36,0,weir.w,1.56,1.8,'#827661')
  // A narrow inspection walk above the sloping timber apron.
  weir.box(0,weir.base-.09,0,weir.w,.18,1.27,timber)
  weir.box(0,weir.base-.94,1.42,weir.w,.16,1.63,'#677c77',0,0,.48)
  weir.box(0,weir.base-1.16,2.17,weir.w,.07,.27,'#afbeb0')
  weir.block(0,0,weir.w,1.8,false)
  for(let i=0;i<=9;i++){
    const x=(i/9-.5)*weir.w
    weir.box(x,weir.base-.31,0,.23,2.64,.32,dark)
    if(i<9)weir.box(x+weir.w/18,weir.base-.58,.95,weir.w/9,.14,.24,timber)
  }
  for(const h of [.47,.91])weir.box(0,weir.base+h,0,weir.w,.09,.11,timber)
  for(const k of sides)weir.box(8+k*1.61,weir.base+.67,0,.28,2.86,.31,dark)
  weir.box(8,weir.base+2,0,3.7,.24,.33,dark)
  weir.cyl(8,weir.base+1.36,0,.067,.067,2.01,iron,8)
  weir.box(8,weir.base+.39,0,3.21,.98,.21,timber)

  // North enclosure, three sets of steps and the dividing footbridge.
  const edge=beamLine(-752,-65.64,-714,-55.38,upper)
  edge.box(0,edge.base-1,0,edge.w,2,2.14,lime)
  for(const x of [-13.5,-.6,14.1])for(let j=0;j<6;j++)
    edge.box(x,edge.base-.64-.095*j,1.22+j*.32,3.31,1.23-.19*j,.34,lime)
  const bridge=beamLine(-752,-67,-752,-43.5,upper)
  bridge.box(0,bridge.base-.028,0,bridge.w,.236,1.88,timber)
  for(const k of sides){
    for(let j=-3;j<=3;j++)bridge.box(j*3,bridge.base-.23,k*.87,.13,2.95,.13,dark)
    for(const h of [.64,1.1])bridge.box(0,bridge.base+h,k*.87,18.1,.091,.11,timber)
    bridge.block(0,k*.87,18.1,.12,false)
  }
  screen(-753,-68.9,-714,-72.8,upper,true)
  screen(-714,-72.8,-713.7,-70.7,upper,true)
  screen(-713.6,-68.7,-713.7,-55.3,upper,true)
  screen(-713.7,-55.4,-715,-39.8,upper,true)
  screen(-753,-68.9,-753,-66,upper,true)
  shelter(-751.2,-66.98,-742.2,-67.88,upper,4)
  shelter(-742.2,-67.88,-724.1,-69.69,upper,11,true)
  shelter(-724.1,-69.69,-714.4,-70.66,upper,4)
  const hut=run(-714.1,-66.7,-713.8,-63.5)
  range(hut,3.3,2.44,.84,'#805737',slate)
  door(hut,-.72,.92,2.08,'#364c44')
  sash(hut,.71,1.47,.81,.96,2)
  sash(face(hut,hut.w/2,-1.64,pi/2),0,1.42,1.38,.98,2)

  // F.B. across Sheepwash, north of the Abbey Road end walls.
  // Timber construction inferred. Carry the survey mark down to the lane.
  const fb=beamLine(-649,-78,-647.4,-58.4,footLevel)
  for(let i=0;i<40;i++){
    const t=(i+.5)/40
    fb.box((t-.5)*fb.w,fb.base-.11-.22*clamp((19.6*t-15)/4.6),0,fb.w/40,.22,2.16,timber)
  }
  for(const k of sides){
    for(let i=-4;i<=4;i++)fb.box(i*2.15,fb.base-.34,k,.14,2.88,.14,dark)
    for(const h of [.56,1.04])fb.box(0,fb.base+h,k,17.5,.11,.105,timber)
    fb.block(0,k,17.5,.11,false)
  }
  // Ferry punt and the two landing stages. Dimensions inferred.
  for(const [x,z,w] of [[-701,-76,8],[-674,-82,12]]){
    const f=beamLine(x-w/2,z,x+w/2,z,upper)
    f.box(0,f.base-.12,0,w,.24,2.44,timber)
    for(const k of sides)for(const u of [-.43,0,.43])f.box(w*u,f.base-.46,k*1.13,.17,1.9,.17,dark)
  }
  const punt=beamLine(-697.3,-74.9,-696.5,-82.2,bayHead)
  punt.box(0,punt.base+.055,0,punt.w,.24,2.04,timber)
  for(const k of sides){
    punt.box(0,punt.base+.28,k,7.3,.46,.1,dark)
    punt.box(k*3.6,punt.base+.28,0,.11,.46,2.08,timber)
    punt.box(k*2.87,punt.base+.43,0,1.32,.13,1.96,timber)
  }
  punt.beam(-3.4,punt.base+.57,-.83,3.5,punt.base+.57,-.78,.084,'#c1a575')
}
