import {Color} from 'three'
import {face} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {world} from '../../survey/southRoads.js'
import {carriagewayHeight,heightAt} from '../../landscape/terrain.js'
import {flags,layPaving} from '../../survey/flagstones.js'
import {pitchedCobbles} from '../../survey/pitchedCobbles.js'
import {stepPoint,stepHeight,tread,risers,riser,runUp} from '../../survey/bulwarks.js'

// Hoare POX0012694. Two short rows pitched along the foot of the wall
// inside the bend. On the school front the fall pipes empty into them.
// Use the finished street bed for each stone, including the crossfall.
export function channels(s){
  const lines=[
    [[42.488,227.13],[43.064,233.91],[42.884,239.12],[42.861,241.29],[43.021,243.20],[44.31,244.249],
      [61.502,251.236],[63.483,251.932]],
    [[65.221,253.277],[72.131,256.719],[80.611,262.303],[86.248,266.756],
      [93.584,274.091],[98.108,280.328],[102.916,287.519],[107.252,296.047],[109.874,302.498]],
    [[110.272,321.018],[108.39,312.531],[107.165,304.12]],
    [[111.775,329.091],[111.133,330.609],[109.471,331.7]]
  ]
  for(const line of lines)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[x,z]=line[i],length=Math.hypot(x-a,z-b)
    const f=face(s.level(a,b),a,b,Math.atan2(x-a,z-b))
    pitchedCobbles(f,-.143,.143,0,length,(u,v)=>
      carriagewayHeight(...world(...f.survey(u,v)))-f.datum+.011+.057*Math.abs(u),i*79)
  }
}

// The joints in successive courses break over one another. Turn the
// front of the stone down past the next step, including the return
// below its projecting nose. Use the same stations for footsteps.
export function newRoadSteps(s){
  const f=face(s.level(113.33,329.05),113.33,329.05),data=[]
  const draw=mouldings(f,380),palette=flags.map(c=>new Color(c))
  function point(u,v,rise){
    const [a,b]=stepPoint(u,v)
    return [a-113.33,heightAt(...world(a,b))-f.datum+rise,b-329.05]
  }
  const head=(risers-1)*tread
  function row(i,v,w,lo,hi){
    const n=i%2?5:4
    const edge=j=>j===0?-1.902:j===n?1.902:(j-n/2)*.951
    for(let j=0;j<n;j++){
      const a=edge(j),b=edge(j+1),tint=(5*j+3*i)%8
      data.push(...point(a,w,hi),...point(b,w,hi),...point(b,v,lo),...point(a,v,lo),tint)
      if(i>=risers)continue
      const p=(u,d,h)=>point(u,v+d,lo-h)
      const side=[[.021,riser+.036],[.021,.044],[0,.041],[0,.008],[.008,0]]
      for(let k=1;k<side.length;k++)draw(palette[tint],p(a,...side[k-1]),p(b,...side[k-1]),
        p(b,...side[k]),p(a,...side[k]))
    }
  }
  for(let i=0;i<risers-1;i++)row(i,i*tread,(i+1)*tread,(i+1)*riser,(i+1)*riser)
  const course=(runUp-head)/12
  for(let i=0;i<12;i++){
    const v=head+i*course,w=v+course
    row(risers-1+i,v,w,stepHeight(v),stepHeight(w))
  }
  layPaving(f,data)
}
