import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'

// POX0089619 (1903), POX0102494 (1901), AHC/10019 fig A5.1 (1907).
// Through slots in alternate courses, staggered on the next lift. Span
// is between piers, base is the top of the stone wall. Bond inferred.
const brick=material('brick','#805c49')
export function castleGrille(f,span,base){
  f=retain(f,'pierced-brickwork',380)
  const bays=Math.max(1,Math.round(span/.36)),step=span/bays
  for(let i=0;i<6;i++){
    const y=base+i*.166
    f.box(0,y+.041,0,span,.082,.255,brick)
    for(let j=0;j<bays+(i%2);j++){
      const end=i%2&&(j===0||j===bays)
      const x=end?Math.sign(j-.5)*(span/2-.1375*step):(j+(i%2?0:.5))*step-span/2
      f.box(x,y+.124,0,step*(end?.275:.55),.084,.245,brick)
    }
  }
  f.box(0,base+1.048,0,span,.104,.303,brick)
}
