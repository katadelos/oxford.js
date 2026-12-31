import {marketLight} from './marketGlazing.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides,cream} from '../../architecture/range.js'
import {caseMoulding} from '../../architecture/shopJoinery.js'
import {ironBar} from '../../architecture/craft/wrought.js'
import {marketAngle,marketGrid,edge,north} from '../../survey/marketSurvey.js'
import {ranges,trades,stairEntry,splay as cut} from './marketPlan.js'

// Council Heritage Statement (2015), pp.21,24, figs 18,22. Use the
// surviving splay and turn the suspended bars with it. The infill below
// the fascia, the length of each cut and the paint are reconstructed.
// Keep the cut on the shopfront. A longer leg on the cross avenue
// gives a straight approach past the square feet of the Wyatt piers.
const front=2.4,across=1.42
function end(model,s,r,v,id){
  const {x,d,a,plan,splayed,back}=r
  const sign=v===a?-1:1,k=plan[v===a?0:plan.length-1],paint=trades[k][1]
  const start=front+(splayed?across:0),width=back-start
  const turn=face(s,x+d*(start+width/2),v,sign>0?0:pi)
  const wall=model.elevation(id==='front'?'side':id+'-side',turn,{width,top:4.53,skin:true,wall:paint})
  wall.obstacle(0,-.08,width,.16)
  if(width>.96){
    marketLight(wall,{id:'return',kind:'fixed',x:0,y:1.65,width:width-.29,height:1.87,
      lights:Math.max(1,Math.round(width/1.25)),rows:1,trim:paint})
    wall.opening({id:'store',kind:'casement',x:0,y:4.02,width:width-.21,height:.77,
      lights:Math.max(1,Math.round(width/.53)),rows:2,trim:cream})
  }
  const cornice=[[3.14,.01],[3.17,.066],[3.23,.08],[3.29,.156],[3.36,.163],[3.36,0]]
  if(!splayed){
    caseMoulding(wall)(paint,[[-width/2,0],[width/2,0]],cornice)
    return
  }

  const w=Math.hypot(across,cut),c=across/w,t=cut/w
  const plane=face(s,x+d*(front+across/2),v-sign*cut/2,Math.atan2(-d*cut,sign*across))
  const f=model.elevation(id,plane,{width:w,top:4.53,wall:paint,skin:true})
  const clear=1.06
  for(const side of sides)f.obstacle(side*(w+clear)/4,-.08,(w-clear)/2,.16)
  f.door({id:'door',walkThrough:sign*d>0?'right':'left',kind:'clear',width:clear,height:2.28,sill:.064,paint,trim:paint,fanlight:'square',fanHeight:.29})
  f.opening({id:'overlight',kind:'fixed',x:0,y:4.02,width:w-.19,height:.77,lights:2,rows:2,trim:cream})
  const hand=sign*d,half=w/2
  // Offset each run by the same reach. The two mitres advance
  // by reach * tan(half the turn), different now at each arris.
  const reach=.42,left=-half-reach*c/(1+t),right=half+reach*t/(1+c)
  const rail=(u,y,z)=>[hand*u,y,z]
  if(k===2){
    const leg=Math.min(width-.12,1.33)
    for(const y of [3.64,4.18]){
      ironBar(f,[rail(left-.835*t,y,reach-.835*c),rail(left,y,reach),
        rail(right,y,reach),rail(right+leg*c,y,reach-leg*t)],{width:.033,depth:.035,up:[0,1,0]})
    }
    for(const [side,u] of [[-1,left],[1,right]]){
      ironBar(f,[rail(side*half,3.47,0),rail(u,3.64,reach),rail(u,4.18,reach),rail(side*half,4.18,0)])
    }
  }
  const path=[[-half,0],[half,0]],end=[hand*(half+width*c),-width*t]
  if(hand>0)path.push(end)
  else path.unshift(end)
  caseMoulding(f)(paint,path,cornice)
}

function corners(single){
  const s=site(0,35,...marketGrid(0,35),marketAngle)
  const model=building(face(s,0,27.45),{id:'covered-market/corners',width:2*edge,depth:27.45-north(edge),
    eaves:4.53,wall:cream,
    outline:[[-edge,27.45],[-edge,north(-edge)],[edge,north(edge)],[edge,27.45]].map(p=>s.survey(...p)),
    period:1909,source:'Oxford City Council Heritage Statement, figs 18, 22. Back-to-back stalls.'})
  if(!single){
    // Fictional stair. Its interaction point belongs to the same survey
    // plane as the door leaf, between two independent trading bays.
    const door=face(s,...stairEntry,-pi/2)
    const f=model.elevation('private',door,{width:1.64,top:3.53,skin:true,wall:'#254940'})
    f.obstacle(0,-.08,1.64,.16)
    f.door({id:'stair',width:1.22,height:2.58,sill:.08,paint:'#254940',trim:'#805337',paired:true})
    f.sign('P R I V A T E',0,1.65,.048,.95,.21,'#332118','#ffda81')
  }
  let i=0
  for(const r of ranges()){
    for(const v of [r.a,r.b]){
      if(v===r.start)continue
      const specimen=r.row===2&&r.j===2&&r.d>0&&v===r.a
      if(single&&!specimen)continue
      end(model,s,r,v,specimen?'front':'end-'+i++)
    }
  }
}
export function marketCorners(){corners(false)}
export function marketCornerDetail(){corners(true)}
