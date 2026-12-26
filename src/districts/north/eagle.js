import {placed,retain} from '../../core/placement.js'
import {stairs} from '../../architecture/circulation/stairs.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi} from '../../architecture/range.js'
import {origin,width,yaw,entry,depth,north,south,barEnd,floorHeight,step} from './eagleLevels.js'
import {paintedBoard} from './eagleSign.js'
import {passage,stairWall,approach} from './eaglePassage.js'
import {casement,entryDoor,rearLight} from './eagleJoinery.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {eagleRoof,eaves,rearEaves,top} from './eagleRoof.js'
import {eagleInterior} from './eagleInterior.js'
import {eagleYard} from './eagleYard.js'

const lime=material('render','#eee7d6'),lower=material('render','#615047')
const centre=-width/2

// Donald Insall Associates, 49–51 St Giles (2024), pls 2.20–25,
// pp.49–51,62,66–67. July 1911, Kate Kempson's beerhouse (Oxford
// History, St Giles west tour 49, directories and census). The 1849
// lease gives 18 ft 9 in to the passage. Only the upper storeys run
// across both the lane and the narrow ground-floor extension of No 50.
export function eagleAndChild(s){
  const base=s.level(...origin)
  const f=placed(base,...origin,yaw,floorHeight()-base.datum)
  const model=building(face(f,centre,0),{
    id:'st-giles/49',period:1911,width,depth,eaves,roof:{rise:top-eaves},base:-.42,wall:lime,
    source:'Insall, 49–51 St Giles (2024), 2.20–25, 3.3–8, 3.13, GF p.62. Minn, July 1911.',
    inferred:'Heights, paint, board, lamp positions, furniture and counter. Partition lines from lease and surviving fabric.',
    outline:[[-width,0],[0,0],[north(-depth),-depth],[-width,-depth]].map(p=>f.survey(...p))
  })
  const front=model.elevation('front',face(f,centre,0))
  const panels=retain(front,'st-giles/49/reveals')
  front.cut=facade(front,width,eaves,-.42,(x,y,z,w,h,d)=>{
    const low=y-h/2,high=y+h/2,stop=Math.min(high,2.54)
    if(stop>low){
      panels.box(x,(low+stop)/2,-.025,w,stop-low,.05,lower)
      panels.box(x,(low+stop)/2,-.185,w,stop-low,d-.05,lime)
    }
    if(high>2.54)panels.box(x,(Math.max(low,2.54)+high)/2,z,w,high-Math.max(low,2.54),d,lime)
  },.32)
  casement(front,'south-parlour',-4.51-centre,.91,1.51)
  casement(front,'north-parlour',-1.69-centre,.91,1.51)
  entryDoor(front,entry-centre)
  paintedBoard(front,-3.075-centre)
  passage(f,front)
  approach(f)
  front.sign('ST GILES STREET',-1.6-centre,.689,.014,1.05,.18,'#f0e6cc','#2b3030')
  f.footprintPolygon([[-5.71,0],[0,0],[north(-depth),-depth],[-5.71,-depth]])
  f.obstacle((-5.71+entry-.545)/2,-.16,entry-.545+5.71,.32)
  f.obstacle((entry+.545)/2,-.16,-entry-.545,.32)
  f.box(entry,-step-.115,.17,1.24,.23,.34,'#c4b59c')
  f.box(entry,-.14,-.16,1.09,.28,.32,'#cdbfa6')
  floor(f)
  walls(model,f)
  eagleRoof(model,f,front,lime)
  model.part('servery',{x:-2.81-centre,y:1.11,z:-7.21,width:1.98,height:2.22,depth:1.7})
  eagleInterior(f,(x,y,z)=>f.ball(x,y,z,.085,.106,.085,{gas:'#ffe6bb',burner:3}))
  eagleYard(s,f)
}

function floor(f){
  const boards=['#896348','#89654d','#936f51','#825c43','#997458']
  for(const [start,end,count] of [[.32,depth,34],[depth,8.35,11],[8.35,10.16,10]]){
    const d=(end-start)/count
    const right=barEnd(-(start+end)/2)+.16*d/2-.12
    masonryAssembly(f).add('subfloor',f,prism([
      [south(-start)+.13,-start],[right,-start],[right-.16*d,-end],[south(-end)+.13,-end]
    ],-.19,-.038),material('wood','#4d382b')).finish()
    for(let i=0;i<count;i++){
      const z=-start-(i+.5)*d,a=south(z)+.13,b=barEnd(z)-.12
      f.box((a+b)/2,-.019,z,b-a,.038,d-.003,boards[i%boards.length])
    }
  }
}

function walls(model,f){
  const n=north(-depth),angle=Math.atan(.16)
  masonryAssembly(f).add('gable',f,prism([
    [north(-.32),-.32],[n,-depth],[n-.29,-depth],[north(-.32)-.29,-.32]
  ],-.42,eaves),lime).finish()
  f.obstacle((n-.29)/2,-depth/2,.29,depth/Math.cos(angle),angle)
  stairWall(model,f)
  const back=(n-.29-width)/2,w=width+n-.29
  const r=model.elevation('rear',face(f,back,-depth,pi),{width:w,base:2.76,top:rearEaves})
  r.cut=facade(r,w,rearEaves,2.76,lime,.24)
  rearLight(r,'stair',back+4.722,3.463,1.943,1.144,true)
  rearLight(r,'room',back+2.124,4.028,1.241,.756)
  rearLight(r,'attic',back+2.124,6.325,1.274,.756)
  // Upper rooms over the passage. The landing and stair light have
  // their own well, clear of the attic deck (Insall pp.62–63, 76).
  f.box((-width-6.81)/2,2.83,-depth/2,width-6.81,.14,depth,lime)
  f.box(-5.57,2.83,-depth/2,.28,.14,depth,lime)
  f.box(-width+.113,4.61,-depth/2,.226,3.7,depth,lime)
  f.box(-5.782,4.307,-3.22,.132,2.814,5.8,lime)
  f.box(-3.212,4.307,-3.865,5.03,2.814,.145,lime)
  f.box(-3.774,4.307,-4.976,.132,2.814,2.29,lime)
  masonryAssembly(f).add('attic',f,prism([
    [-width+.2,-.32],[north(-.32)-.29,-.32],[n-.29,-6.11],[-3.78,-6.11],
    [-3.78,-3.934],[-5.72,-3.934],[-5.72,-6.11],[-width+.2,-6.11]
  ],5.714,5.91),lime).finish()
  stairs(retain(face(f,-4.75,-4.617),'st-giles/49/stair'),{style:'dogleg',y:2.9,rise:3.01,count:14,
    width:.77,run:1.366,colour:'#79553d',nosing:.018,guards:[1],railStyle:'iron'})
  const posts=[[-5.43,-3.86],[-2.84,-2.71],[-1.43,n-.29]]
  for(const [l,u] of posts){
    f.box((l+u)/2,1.17,-depth+.12,u-l,3.18,.24,lime)
    f.obstacle((l+u)/2,-depth+.12,u-l,.24)
  }
  f.box(-3.35,2.43,-depth+.12,1.02,.66,.24,lime)
  f.box(-2.07,2.74,-depth+.12,1.28,.04,.24,lime)
}
