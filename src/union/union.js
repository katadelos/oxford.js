import {innNorth} from '../districts/central/innNorth.js'
import {innEast} from '../districts/central/innEast.js'
import {innBacks} from '../districts/central/innBacks.js'
import {frewinGate} from '../colleges/frewinGate.js'
import {frewinSouth} from '../colleges/frewinSouth.js'
import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'
import {unionLibrary} from './unionLibrary.js'
import {unionChamber} from './unionChamber.js'
import {writingRoom} from './writingRoom.js'
import {unionStreet} from './unionStreet.js'
import {unionWest} from './unionWest.js'
import {frewin} from '../colleges/frewin.js'

export function union(s){
  unionStreet(s)
  unionWest(s)
  innNorth(s)
  innEast(s)
  innBacks(s)
  unionLibrary(s)
  unionChamber(s)
  writingRoom(s)
  frewin(s)
  frewinGate(s)
  frewinSouth(s)
  const ash='#cab591',stone='#e2d2af',iron='#293632',wood='#73472e',slate='#514f50'
  // Street-facing elevations on independent OS baselines. Tenants from
  // Kelly's 1899 Frewin Court entry, individual shop divisions inferred.
  function range(x,z,X,Z,d,h,n,col,label){
    const w=Math.hypot(X-x,Z-z),p=placed(s.level((x+X)/2,(z+Z)/2),x,z,Math.atan2(z-Z,X-x),0)
    const b=p.box,r=d*.31
    masonry(p,w/2,h/2-.28,-d/2,w,h+.56,d,col,0,'brick')
    p.block(w/2,-d/2,w,d)
    for(const k of [-1,1]){
      b(w/2,h+r/2,-d/2+k*d/4,w+.16,.16,Math.hypot(d/2,r)+.26,slate,0,0,k*Math.atan2(r,d/2))
      p.gable(w/2+k*(w/2-.1),h,-d/2,.21,r,d,col)
      b(w/2,h-.15,-d/2+k*d/2,w+.14,.31,.37,ash)
    }
    b(w/2,h+r,-d/2,w+.23,.17,.24,wood)
    b(w/2,.36,0,w,.48,.28,ash)
    const u=w*.78
    masonry(p,u,h+r-.24,-d*.36,.78,3.6,1.23,col,0,'brick')
    b(u,h+r+1.49,-d*.36,.95,.18,1.38,ash)
    for(const k of [-1,1])p.cyl(u,h+r+1.84,-d*.36+k*.29,.155,.205,.58,'#98543b')
    for(let i=0;i<n;i++){
      const a=(i+.5)*w/n
      for(let j=0;j<(h>9?3:2);j++){
        if(!j&&i===0&&label){
          b(a,1.44,.11,1.72,2.92,.25,stone)
          b(a,1.38,.26,1.36,2.71,.08,iron)
          for(const k of [-1,1])for(const y of [.62,1.74])b(a+.31*k,y,.32,.5,.94,.06,'#41453c')
          b(a,2.98,.22,2,.17,.56,ash)
          continue
        }
        const y=1.91+j*3.19
        b(a,y,.02,1.62,2.31,.24,ash)
        b(a,y,.155,1.31,2,.05,'#384345')
        b(a,y-1.12,.18,1.88,.16,.37,stone)
        for(const k of [-1,1])b(a+.218*k,y,.2,.044,2,.066,stone)
        for(let k=-2;k<=2;k++)b(a,y+k*.34,.21,1.33,k?.032:.072,.067,stone)
        for(let k=-2;k<=2;k++)b(a+k*.307,y+1.16,.16,.281,.29,.18,k?ash:stone,0,0,-k*.09)
      }
    }
    if(label)p.sign(label,w/2,3.48,.24,w-.38,.61,iron,'#edce90')
  }
  range(244.57,221.8,255.93,217.29,14,9.61,4,'#90503b','FRANKLIN & JONES  •  AUCTIONEERS')
  range(255.93,217.29,265.58,213.49,9,7.19,3,'#ae7354','W. T. & T. FRANKLIN  •  LAND AGENTS')
  range(239.86,208.33,252,203.5,9.2,9.7,4,'#915541')
  range(223.35,175.46,230.24,193.66,9.6,9.88,6,'#984f38')
  range(239.5,186.7,253.7,181.51,15,7.72,5,'#b07c59')
  range(233.6,198,259.6,188.47,7.35,6.74,8,'#a75539')
  // Enclose the north side of the Frewin grounds along the plot line.
  for(const [x,z,X,Z] of [[168.5,190,176,214],[176,214,185,210.7],[176,214,179.2,226.6],[179.2,226.6,211,215.3],[211,215.3,214,223]]){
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
