import {terrace} from './beaumont.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {groundLevel,stack} from '../../architecture/range.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {easternGardens} from './beaumontGardens.js'
import {ivy} from '../../landscape/shoots.js'

// Historic England 1185150. The later OS Playhouse footprint replaces
// 8–10 in 1938 (Oxford Estates, 34–36 Beaumont Street). Redistribute its
// frontage among the three houses, using the adjoining two-bay widths.
const line=[[92.8,-4],[97.38,-4.49],[102.63,-4.95],[107.57,-5.45],
  [113.49,-6.02],[119.44,-6.63],[125.51,-7.32],[130.55,-8.03],
  [136.1,-8.95],[141.5,-10.09],[151.99,-12.42],[163.86,-15.16]]
const brick=material('brick','#965844'),stone=material('ashlar','#c8b492'),slate='#59575a'
const source='OA Worcester St fig.10 (OS 1900) with the OS 25-inch north inset. Gloucester Street corner in POX0101219.'
const inferred='Approximate back walls and stair windows. Size of each addition, drainage and materials estimated.'

// Narrow service ranges. The deepest runs beside Gloucester Street,
// with the change from the high house to the low wing in its flank.
function wing(no,from,to,depth,eaves,bays){
  const {front:f,rear:r,ends}=streetRange({id:'beaumont-wing/'+no,period:1907,from,to,
    depth,eaves,wall:brick,source,inferred,gableEnds:[no===5?-1:1],roof:{rise:depth*.31,cover:slate}})
  const g=ends[no===5?-1:1]
  g.door({id:'garden',x:0,width:.962,height:2.143,paint:'#3d5046',trim:'#c9b894',fanlight:'square',fanHeight:.305})
  g.box(0,2.684,.053,1.467,.144,.324,stone)
  g.box(0,.017,.143,1.336,.159,.467,stone)
  for(const a of [f,r,g]){
    const n=a===g?1:bays
    for(let j=0;j<n;j++){
      const x=a.w*((j+.5)/n-.5),w=a===g?.841:1.176
      for(let y=a===g?4.48:a===f?1.728:1.887;y<eaves-.876;y+=2.793){
        if(no===1&&a===r&&j<2&&y<6)continue
        a.opening({id:'window-'+j+'-'+y,x,y,width:w,height:1.532,kind:'sash',lights:2,rows:4})
        a.box(x,y+.879,.048,w+.266,.226,.156,stone)
        a.box(x,y-.807,.046,w+.278,.102,.29,stone)
      }
    }
    if(a!==g){
      eavesGutter(a,a.w,eaves-.051)
      fallPipe(a,a.w/2-.197,eaves-.051,groundLevel(a,a.w/2-.197,.2))
    }
  }
  if(bays>1)stack(f,f.w/2-.592,eaves+depth*.31-.173,-depth/2,2,brick)
  if(no===1||no===3)ivy(f,[[.24,1.731,.071,.561,1.593],[.826,2.96,.049,1.626,.566]])
}

export function beaumontEast(s){
  terrace(s,line,[9.19,9.21,9.3,9.85,10.3,10.2,12.94,6.33,8.91,8.5,12.34],-1)
  wing(1,[93.778,5.138],[95.55,21.89],2.81,8.83,5)
  wing(2,[97.55,13.94],[98.29,21.45],2.2,5.98,2)
  wing(3,[104.19,4.237],[105.77,18.91],4.08,6.14,4)
  wing(4,[134.13,-2.207],[135,2.98],3.38,5.16,2)
  wing(5,[143.08,1.33],[142.522,-1.196],2.49,4.95,1)
  wing(6,[154.766,-.396],[155.609,3.256],4.62,6.31,1)
  easternGardens(s)
}
