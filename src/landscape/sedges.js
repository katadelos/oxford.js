import * as T from 'three'
import {mouldings} from '../architecture/nearby.js'

const blades=['#747d3e','#95934b','#686d36','#888d3e'].map(c=>new T.Color(c))

// Irregular clumps just inside the waterline. Batch the tapered
// leaves in the same local cells as other double-sided relief.
export function sedgeBank(f,water,offset,start,end){
  const leaf=mouldings(f,110),y=water-f.datum
  const seed=f.datum*5.31+f.w*3.71+offset
  for(let u=start;u<end;u+=.69){
    const phase=u*4.13+seed
    if(Math.sin(u*.85+seed)+.42*Math.sin(phase)<-.38)continue
    const h=.72+.19*Math.cos(phase),z=offset+.11*Math.sin(u*2.78)
    for(let i=0;i<15;i++){
      const a=i*2.4+phase,s=Math.sin(a),c=Math.cos(a)
      const x=u+.31*c,b=z+.17*s,d=.21+.23*Math.sin(3*a)
      leaf(blades[i%4],[x-.056*s,y-.27,b+.056*c],[x+.056*s,y-.27,b-.056*c],
        [x+d*c,y+h*(.72+.33*Math.cos(7*a)),b+d*s])
    }
  }
}
