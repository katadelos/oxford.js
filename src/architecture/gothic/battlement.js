import {reliefColour} from '../materials.js'
import {mouldings,repeatRelief} from '../nearby.js'
import {section} from '../profiles.js'
import {stoneTrace} from '../stoneTrace.js'

// A tall blind light runs through the merlon down to the string. Two
// shorter lights share the intervening sill. Cut before folding the coping
// up the sides so there is no horizontal seam across the tall recess.
export function panelledBattlement(f,{width=f.w,count,y,low=.64,high=1.24,depth=.27,
    fraction=.48,colour='#cfbc9b',trim='#dfcdac',recess='#aa977a',range=310}){
  if(!Number.isInteger(count)||count<1||low<=0||high<=low||depth<=0||fraction<=0||fraction>=1)
    throw Error('Invalid battlement proportions')
  const pitch=width/count,a=pitch/2,r=a*fraction
  const stone=reliefColour(colour,'ashlar'),edge=reliefColour(trim,'ashlar'),back=reliefColour(recess,'ashlar')
  const stations=Array.from({length:count},(_,i)=>({x:(i+.5)*pitch-width/2,y}))
  // Split at the low mullion. The coping is mitred around all four turns.
  const rim=[[-a,low],[-r,low],[-r,high],[r,high],[r,low],[a,low]]
  const outline=[[-a,0],...rim,[a,0]]
  function block(g,detail){
    const draw=mouldings(g,range),trace=stoneTrace(draw)
    const field=.057
    function recessAt(x,w,h){
      const half=[[0,0],[.39,.105],[.65,.39],[.68,.63],[.45,.87],
        [.69,.816],[.9,.99],[1,1.32]]
      function path(inset){
        const b=w-inset,top=h-inset
        const left=half.map(([u,v])=>[x-u*b,top-v*b])
        left.push([x-b,.047+inset])
        return [...left.slice(1).reverse(),...left.map(([u,v])=>[2*x-u,v])]
      }
      const mouth=path(0),throat=path(w*.14)
      trace.bevel(edge,mouth,field,throat,.017)
      trace.bevel(stone,throat,.017,throat,-.054)
      trace.plane(back,-.054,throat)
      return mouth
    }
    const holes=detail?[recessAt(0,r*.76,high-.063),
      ...[-1,1].map(k=>recessAt(k*(a+r)/2,(a-r)*.401,low-.057))]:[]
    trace.plane(stone,field,outline,holes)
    trace.plane(stone,-depth,outline)
    // The end faces meet the next repeat. Close only the bed and skyline.
    section(rim,detail?[[0,-depth],[.032,-depth-.022],[.053,-.064],[.04,.102],
      [.002,.102],[-.021,.077],[-.021,field]]:[[0,-depth],[0,field]],(...p)=>draw(edge,...p))
    draw(stone,[-a,0,field],[a,0,field],[a,0,-depth],[-a,0,-depth])
  }
  repeatRelief(f,stations,g=>block(g,true),g=>block(g,false))
  const draw=mouldings(f,1000)
  for(const x of [-width/2,width/2])
    draw(stone,[x,y,-depth],[x,y+low,-depth],[x,y+low,.057],[x,y,.057])
  return stations
}
