import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {clock} from '../../architecture/clock.js'
import {face,pi,sides,cream} from '../../architecture/range.js'
import {collar} from '../../architecture/craft/wrought.js'
import {marketAngle,marketGrid} from '../../survey/marketSurvey.js'

// Council Heritage Statement p.20 locates the clock under the iron
// roof in Central Avenue. Dial, hanger and readings are interpretations.
export function marketClock(){
  const hall=site(0,35,...marketGrid(0,35),marketAngle)
  const s=face(hall,-11,-4,-pi/2),iron='#273d39',brass='#b89856'
  const model=building(s,{id:'covered-market/clock',width:6.2,depth:.42,base:3.26,eaves:5.27,
    wall:iron,period:1909,source:'Council Heritage Statement p.20, Central Avenue clock.'})
  const metal={ornament:iron}
  s.box(0,5.19,0,6.2,.16,.17,metal)
  s.cyl(0,4.89,0,.038,.038,.6,metal)
  for(const y of [4.68,5.08])collar(s,{y,r:.063,colour:brass})
  for(const d of sides){
    const f=model.elevation(d>0?'front':'back',face(s,0,0,d>0?0:pi))
    f.part('dial',{kind:'clock',x:0,y:3.97,z:.246,width:1.42,height:1.42})
    clock(f,3.97,.09,.57,{rim:iron,face:cream,marks:iron})
    f.cyl(0,3.97,.287,.047,.047,.04,{ornament:brass},12,0,pi/2)
  }
}
export {marketClock as marketClockDetail}
