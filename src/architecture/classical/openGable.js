import {reliefColour} from '../materials.js'
import {divide,intersect,line,plane} from '../geometry/settingOut.js'
import {mouldings} from '../nearby.js'
import {stoneTrace} from '../stoneTrace.js'
import {sides} from '../range.js'

// A split classical gable. Cut the two end pieces from the same pitched
// planes. The cornice returns horizontally on both the inside and outside
// of each rake. Project the mitred arrises onto the pitch before sweeping
// so the two sides of each corner share the same height.
export function openGable(f,{width,gap,base,eave,rise,depth,section,colour,dress=colour,dentils}){
  if(!(width>gap&&gap>0&&rise>0&&eave>=base&&depth>0&&section.length>=3))
    throw Error('Invalid open gable')
  const draw=mouldings(f,1200),trace=stoneTrace(draw)
  const body=reliefColour(colour,'ashlar'),cap=reliefColour(dress,'ashlar')
  const half=width/2,stop=gap/2
  for(const k of sides){
    const [a,b]=k<0?[-half,-stop]:[stop,half]
    const pitch=plane([k*half,eave,0],[k*rise/half,1,0])
    const at=x=>intersect(line([x,0,0],[x,1,0]),pitch)[1]
    const cut=[[a,base],[a,at(a)],[b,at(b)],[b,base]]
    trace.plane(body,0,cut)
    trace.plane(body,-depth,cut)
    trace.bevel(body,cut,0,cut,-depth)
    const ring=(x,sign,end)=>section.map(([d,h])=>{
      const u=x+sign*d
      return [u,at(u)+h,end?-depth:d]
    })
    const rails=[ring(a,-1,true),ring(a,-1,false),ring(b,1,false),ring(b,1,true)]
    for(let j=1;j<rails.length;j++){
      const p=rails[j-1],q=rails[j]
      for(let i=0;i<p.length;i++){
        const n=(i+1)%p.length
        draw(cap,p[i],p[n],q[n],q[i])
      }
    }
    for(const end of [rails[0],rails[3]])trace.plane(cap,-depth,end.map(([x,y])=>[x,y]))
    if(dentils){
      const stations=divide(a,b,Math.max(2,Math.round((b-a)/dentils)))
      for(const x of stations.slice(1,-1))
        f.box(x,at(x)-dentils*.21,dentils*.24,dentils*.53,dentils*.48,dentils*.58,
          dress,0,-k*Math.atan2(rise,half))
    }
  }
}
