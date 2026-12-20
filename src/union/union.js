import {innNorth} from '../districts/central/innNorth.js'
import {innEast} from '../districts/central/innEast.js'
import {innBacks} from '../districts/central/innBacks.js'
import {frewinGate} from '../colleges/frewinGate.js'
import {frewinSouth} from '../colleges/frewinSouth.js'
import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'
import {tree} from '../landscape/trees.js'
import {unionLibrary} from './unionLibrary.js'
import {unionChamber} from './unionChamber.js'
import {writingRoom} from './writingRoom.js'
import {unionCourts} from './unionCourts.js'
import {unionStreet} from './unionStreet.js'
import {unionWest} from './unionWest.js'
import {frewin} from '../colleges/frewin.js'

export function* union(s){
  unionStreet(s)
  yield
  unionWest(s)
  yield
  innNorth(s)
  innEast(s)
  yield
  innBacks(s)
  yield
  unionLibrary(s)
  yield
  unionChamber(s)
  yield
  writingRoom(s)
  yield
  frewin(s)
  yield
  frewinGate()
  frewinSouth(s)
  yield
  unionCourts(s)
  const ash='#cab591',iron='#293632',wood='#73472e'
  // Enclose the north side of the Frewin grounds along the plot line.
  for(const [x,z,X,Z] of [[179.19,221.52,179.2,226.6],[179.2,226.6,211,215.3],[211,215.3,214,223]]){
    const w=Math.hypot(X-x,Z-z)
    const p=placed(s.level((x+X)/2,(z+Z)/2),x,z,Math.atan2(z-Z,X-x),0)
    masonry(p,w/2,.87,0,w,2.62,.41,'#b7a587')
    p.box(w/2,2.21,0,w+.15,.16,.56,ash)
    p.block(w/2,0,w,.41,false)
    for(let i=0;i<w;i+=4.5)p.box(i,1,0,.52,2.52,.58,ash)
  }
  for(const [x,z,h] of [[186,181.6,7.7],[203.4,177,9],[216.1,186.9,7.45],[211,206,5.2],[218,198,4.8]]){
    tree(s,x,z,h)
    for(let i=0;i<11;i++){
      const a=i*2.4,r=.75+.34*Math.sin(i)
      s.ball(x+r*Math.cos(a),.33,z+r*Math.sin(a),.51,.29+i%3*.093,.53,i%2?'#606834':'#455435')
    }
  }
  for(const [x,z,a] of [[207,180,.24],[214,193,-1.47],[217,201,-1.42],[189,184,.12]]){
    const p=placed(s.level(x,z),x,z,a,0)
    for(const k of [-1,1]){
      for(const j of [-1,1])p.beam(k*.79,.02,j*.32,k*.79,.5,j*.18,.073,iron)
      p.beam(k*.79,.44,-.22,k*.79,1,-.34,.071,iron)
      p.box(k*.79,.43,0,.1,.083,.61,iron)
    }
    for(let i=0;i<4;i++)p.box(0,.49,.21-.14*i,2.11,.058,.124,wood)
    for(let i=0;i<3;i++)p.box(0,.66+i*.13,-.29-i*.025,2.11,.105,.063,wood)
    p.block(0,0,2.11,.63,false)
  }
  for(const [x,z] of [[217,175],[200,188],[220,193],[215,211],[244,220]]){
    s.cyl(x,.39,z,.112,.2,.76,iron)
    s.cyl(x,1.73,z,.05,.086,2.16,iron)
    s.cyl(x,2.87,z,.21,.09,.15,iron,4)
    s.cyl(x,3.18,z,.28,.2,.51,{gas:'#f3d8a3'},4)
    s.cyl(x,3.54,z,.06,.35,.24,iron,4)
    for(const k of [-1,1])for(const j of [-1,1])s.beam(x+k*.14,2.92,z+j*.14,x+k*.194,3.44,z+j*.194,.028,iron)
  }
}
