import {shelves} from '../../architecture/craft/oak.js'
import {goods} from '../../architecture/shopStock.js'
import {marketLight} from './marketGlazing.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {caseMoulding} from '../../architecture/shopJoinery.js'
import {face,pi,sides,cream,stone,slate} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'
import {marketAngle,marketGrid,portals,edge} from '../../survey/marketSurvey.js'

// Graham, Oxoniensia XLIV (1979), p.83, and Heritage Statement p.23.
// Keep the earlier shop backs flush. The projecting timber cases on
// the south wall are later. Rear joinery and light counts inferred.
const paint='#3e5147',height=3.76,top=7.04
function south(part){
  const hall=site(0,35,...marketGrid(0,35),marketAngle)
  const s=face(hall,0,33,pi)
  const model=building(s,{id:'covered-market/south',width:2*edge,depth:2,eaves:top,
    wall:stone,period:1909,source:'Graham 1979 p.83, Council Heritage Statement p.23.'})
  const upper=model.elevation('front',s,{base:height,skin:true})
  const core=2-facingDepth
  s.box(0,(height+top)/2,-2+core/2,2*edge,top-height,core,stone)
  s.box(0,top+.08,-1,2*edge,.16,2.31,slate)
  let left=-edge
  function pier(right,index){
    const w=right-left,x=(left+right)/2
    const f=model.elevation('pier-'+index,face(s,x,0),{width:w,base:0,top:height,wall:paint,skin:true})
    const n=Math.max(1,Math.round(w/3)),bay=w/n
    if(w>4){
      f.footprint(0,-1,w,2)
      const wall=(u,v,b,d)=>{
        f.box(u,height/2,v,b,height,d,stone)
        f.obstacle(u,v,b,d)
      }
      wall(0,-1.94,w,.12)
      for(const k of sides)wall(k*(w/2-.06),-1,.12,2)
      const jamb=(bay-1.04)/2
      f.obstacle((jamb-w)/2,-.08,jamb,.16)
      f.obstacle((bay-jamb)/2,-.08,w-bay+jamb,.16)
      for(let j=1;j<n;j++){
        const u=(j+.5)*bay-w/2,rack=face(f,u,-1.85)
        shelves(rack,{width:bay-.28,tiers:5,height:2.1})
        f.obstacle(u,-1.66,bay-.28,.38)
        for(let i=0;i<4;i++)for(let k=0;k<4;k++)
          goods(face(rack,0,-.16),(i-1.5)*(bay-.42)/4,.11+k*.385,i,k,{trade:k%2?'jars':'iron'})
      }
    }else{
      f.block(0,-1,w,2)
      f.box(0,height/2,-2+core/2,w,height,core,stone)
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*bay-w/2
      if(j===0&&w>4){
        f.door({id:'service',walkThrough:'left',x:u,width:1.04,height:2.36,sill:.086,kind:'glazed',paint,trim:cream,fanlight:'square',fanHeight:.42})
      }else{
        marketLight(f,{id:'light-'+j,kind:'fixed',x:u,y:1.82,width:bay-.48,height:1.97,lights:3,rows:2,trim:cream})
      }
    }
    caseMoulding(f)(cream,[[-w/2,0],[w/2,0]],[[2.91,0],[2.95,.098],[3,.103],[3.03,.16],[3.1,.16],[3.1,0]])
    if(index===2)upper.part('shop',{kind:'shopfront',x,y:height/2,width:w,height})
  }
  for(const [i,p] of [...portals].reverse().entries()){
    const x=-p
    if(!part||i===2||i===3)pier(x-2,i)
    left=x+2
    if(part&&i!==2)continue
    upper.part(i===2?'passage':'passage-'+i,{kind:'passage',x,y:height/2,width:4,height})
    upper.opening({id:'loft-'+i,kind:'casement',x,y:5.33,width:2.76,height:1.78,lights:3,rows:2,trim:cream})
    const f=face(s,x,0)
    for(const d of sides){
      f.box(d*1.94,height/2,.075,.23,height,.21,stone)
      for(const y of [.24,3.46])f.box(d*1.94,y,.12,.32,.18,.29,cream)
    }
    caseMoulding(f)(stone,[[-2.18,0],[2.18,0]],[[3.54,0],[3.54,.18],[3.72,.18],[3.79,.24],[3.88,.24],[3.88,0]])
  }
  if(!part)pier(edge,4)
}
export function marketSouth(){south()}
export function marketSouthDetail(part){south(part)}
