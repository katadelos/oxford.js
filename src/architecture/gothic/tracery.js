import {reliefColour} from '../materials.js'
import {archPath,section} from '../profiles.js'
import {traceryLayout} from './traceryLayout.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {glassFaces} from '../masonry/deepOpening.js'
import {mouldings} from '../nearby.js'
import {diamondQuarries} from '../craft/leaded.js'
import {placed} from '../../core/placement.js'

export {traceryLayout,cuspedHead,roundel} from './traceryLayout.js'

const colour=c=>reliefColour(c,'ashlar')
const mould=[[-.018,-.015],[-.018,.045],[.012,.077],[.047,.077],[.077,.043],[.109,.043],[.109,-.036]]
// The same traced void drives the plate cut, splay, rebate and glass.
// No backing sheet of glass behind the mullions or blind panels.
export function piercedTracery(f,layout,{stone='#d2bf9a',trim=stone,glass='#42505a',
    wall=stone,depth=.126,bevel=.022,pitch=.2,range=1150}={}){
  if(!(depth>.038&&bevel>=0&&pitch>=0&&range>0))throw Error('Invalid tracery rebate or lead spacing')
  const {holes,width,height,spring,rise}=layout
  const r=width/2,arch=archPath(0,spring,r,rise,true,22)
  const draw=mouldings(f,range),trace=stoneTrace(draw)
  // Keep the glass in its own daylight material when one cutwork
  // pattern supplies many instances through repeatRelief.
  const glaze=holes.some(h=>!h.blind)&&stoneTrace(glassFaces(f,range+1))
  const paint=colour(stone),edge=colour(trim),outer=colour(wall)
  const outline=[[-r,0],...arch,[r,0]]
  trace.plane(paint,.016,outline,holes.map(h=>h.mouth))
  for(const side of [-1,1]){
    const cheek=arch.filter(([x])=>side*x>=0)
    trace.plane(outer,0,[...cheek,[side*r,height]])
  }
  section(outline,mould,(...pts)=>draw(edge,...pts))
  for(const hole of holes){
    const {mouth,blind}=hole
    const throat=insetContour(mouth,Math.min(bevel,hole.maxBevel))
    trace.bevel(edge,mouth,.016,throat,-.038)
    trace.bevel(paint,throat,-.038,throat,-depth)
    if(blind)trace.plane(outer,-depth,throat)
    else{
      glaze.plane(colour(hole.glass??glass),-depth,throat)
      if(pitch)diamondQuarries(f,throat,{z:.012-depth,pitch,range:135})
    }
  }
}

// Optional place callback batches identical cutwork across elevations.
// Every occurrence still owns its measured cut on the host elevation.
export function traceryWindow(f,{id,x=0,sill,width,height,rise,design,place,...spec}){
  const layout=traceryLayout({width,height,rise,design,...spec})
  const lights=design.lights??[design]
  const bars=spec.bars??Math.max(...lights.map(l=>l.tiers?.filter(t=>t.head&&!t.arch).length??0))
  f.opening({id,x,y:sill+height/2,width,height,rise,kind:'tracery',lights:lights.length,bars,
    pattern:design,glass:spec.glass,trim:spec.trim},(_,wall)=>{
    const recipe=g=>piercedTracery(g,layout,{wall,...spec})
    if(place)place(f,x,sill,recipe,wall)
    else recipe(placed(f,x,0,0,sill))
  })
  return layout
}
