import {parcel,path,clay,pasture} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {run,oak,pitch,sides} from '../central/highSouthStone.js'
import {house,barn,boundary,stoneSlate,rubble,tile} from './wolvercotHouses.js'

// NLS OS 25-inch SP 486 118, Yarnton east, Minnis Farm plots 138–139.
// Cherwell historic environment assessment 166041, ES Appendix 8.1
// part 1 p.50, identifies this as the Minn family's holding west of the
// road, distinct from Frieze Farm in Water Eaton. Use the OS name.
// Interpret the short eastern return as an open cattle shelter. Local
// stone, roof coverings, storeys and individual openings are inferred.
function shelter(){
  const f=run(-2381,-5356,-2367,-5337)
  pitch(f,0,2.81,-2.14,f.w,4.28,1.86,tile,rubble)
  f.box(0,.67,-4.08,f.w,4.28,.4,rubble)
  f.footprint(0,-2.14,f.w,4.28)
  f.obstacle(0,-4.08,f.w,.4)
  f.box(0,2.7,0,f.w,.22,.21,oak)
  for(let i=0;i<=6;i++){
    const x=(i/6-.5)*(f.w-.3)
    f.obstacle(x,0,.21,.21)
    f.box(x,.89,0,.21,3.64,.21,oak)
    f.box(x,2.58,-2,.16,.19,4.2,oak)
    for(const k of sides)if(i+k>=0&&i+k<=6)f.beam(x,1.93,0,x+k*.82,2.65,0,.115,oak)
  }
}

export function minnisFarm(g){
  parcel([[-2418,-5390],[-2407,-5398],[-2398,-5387],[-2393,-5376],
    [-2384,-5373],[-2381,-5356],[-2367,-5337],[-2376,-5336],
    [-2403,-5340],[-2410,-5359],[-2402,-5373]],clay)
  house(-2402,-5374,-2413,-5391,6.24,1,5.34,rubble,stoneSlate)
  barn(-2412,-5390,-2406,-5395,4.65,3.46,stoneSlate)
  barn(-2415,-5406,-2420,-5403,3.6,2.37)
  barn(-2391,-5372,-2388,-5365,4.32,2.59)
  barn(-2413,-5360,-2402,-5360,3,2.38)
  barn(-2399,-5358,-2382,-5356,4.43,3.14)
  barn(-2415,-5345,-2409,-5343,3.21,2.61)
  barn(-2381,-5340,-2403,-5344,5.52,4.09,stoneSlate)
  barn(-2370,-5340,-2381,-5340,5.22,3.37)
  // Inset the roadside range to clear the simplified Woodstock Road.
  shelter()
  path([[-2397,-5379],[-2401,-5378],[-2400,-5371],[-2400.6,-5361],
    [-2400,-5354],[-2393,-5348],[-2378,-5345]],2.4)
  path([[-2443,-5365],[-2445,-5387],[-2439,-5402],[-2426,-5410],
    [-2417,-5415],[-2406,-5398],[-2397,-5398],[-2388,-5390]],2.56)
  boundary([[-2440,-5387],[-2440,-5361],[-2414,-5361]],.89)
  boundary([[-2409,-5358],[-2407,-5346],[-2404,-5342]],.82)

  // Plot 138. Follow the broken rows, leaving the round hollow clear.
  parcel([[-2494,-5503],[-2452,-5468],[-2417,-5417],[-2440,-5404],
    [-2447,-5387],[-2447,-5367],[-2497,-5358]],pasture)
  for(const [a,b,h] of [
    [-2487,-5486,5],[-2486,-5467,4.7],[-2463,-5467,5.3],
    [-2485,-5448,4.5],[-2461,-5450,5.2],[-2441,-5449,4.7],
    [-2485,-5428,5.5],[-2460,-5433,4.8],[-2486,-5406,5.2],
    [-2460,-5408,4.2],[-2438,-5408,4.9],[-2487,-5387,5.4],
    [-2460,-5388,4.6],[-2486,-5368,5.1],[-2459,-5370,4.4]
  ])broadleaf(g,a,b,h,true)
}
