import {facade,facingDepth} from '../core/facade.js'
import {placed} from '../core/placement.js'
import {doorway} from '../architecture/door.js'
import {material} from '../architecture/materials.js'
import {brickHead,face,pi,pitch,sides,stack} from '../architecture/range.js'
import {sashDressings} from '../architecture/masonry/terraceMasonry.js'
import {eavesBoards} from '../architecture/roofs/cover.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {heightAt} from '../landscape/terrain.js'
import {angle,world} from './southRoads.js'

const walls=[material('render','#b4a384'),material('brick','#a2644f'),
  material('render','#bcac91'),material('render','#c7b692'),material('brick','#91523e')]
const clay=material('brick','#87523f'),stone=material('ashlar','#baa887')
const glass=material('glass','#354344'),trim=material('paint','#ddd1b9')

// NLS 25-inch outlines and estimated ridge heights in data/plots.js.
// The map gives no use, principal face or opening schedule. These plain
// elevations, a single boarded entrance and the colour seed are provisional.
// The occupancy pass owns all footprints and clearance cells. This frame
// is already in world space, so sample the ground without rotating again.
export function drawPlot(s,[a,b,bearing,w,d,ridge]){
  const seed=Math.round(Math.abs(a*13+b*23)),wall=walls[seed%walls.length]
  const f=placed(s.level(a,b),...world(a,b),-bearing*pi/180-angle,0)
  const rise=Math.min(d*.28,ridge*.29),eaves=ridge-rise,cover=seed%4?'#514f4e':'#824d38'
  const base=-.9,skin=facingDepth
  f.box(0,(base+eaves)/2,0,w,eaves-base,d-2*skin,wall)
  pitch(f,0,eaves,0,w,d,rise,cover,wall,sides,sides)

  // Divide the full height first. Stepping down from the roof at a fixed
  // pitch used to leave the entire lower floor blank on a 7.5 m ridge.
  const floors=Math.max(1,Math.min(Math.round(eaves/2.95),Math.floor(eaves/2.5)))
  const step=eaves/floors,count=Math.floor(w/3),brick=wall.role==='brick'
  const faces=[face(f,0,d/2),face(f,0,-d/2,pi)]
  for(const g of faces){
    const ground=x=>heightAt(...g.survey(x,.11))-g.datum
    g.cut=facade(g,w,eaves,base,wall,skin)
    for(let j=0;j<count;j++){
      const x=w*((j+.5)/count-.5)
      for(let i=0;i<floors;i++){
        const top=i*step+Math.min(2.44,step-.48)
        if(!i&&!j&&g===faces[0]){
          const sill=ground(x)+.105,height=Math.max(1.92,Math.min(2.13,top-sill))
          doorway(g,{id:'entrance',x,width:1.015,sill,height,kind:'boarded',paint:'#4d4137'})
          brickHead(g,x,sill+height,1.015,clay)
          continue
        }
        const h=Math.min(1.59,top-i*step-.74),width=Math.min(1.08,.76*h),y=top-h/2
        const depth=g.cut(x,y,width,h)
        g.box(x,y,0,width,h,.06,{window:{kind:'sash',width,height:h,depth,wall,glass,trim,
          sill:brick?stone:false,lights:seed%3?2:1,rows:2}})
        if(brick)brickHead(g,x,top,width,clay)
        else sashDressings(g,{x,base:top-h,top,width,stone})
      }
    }
    const lip=eaves-.033
    eavesGutter(g,w,lip)
    for(const k of w>12?sides:[-1]){
      const x=k*(w/2-.212)
      fallPipe(g,x,lip,ground(x))
    }
  }
  f.w=w
  eavesBoards(f,d,eaves,rise,cover,wall,faces)
  for(let i=3;i<w;i+=9)stack(f,i-w/2,ridge-.594,0,2,clay)
}
