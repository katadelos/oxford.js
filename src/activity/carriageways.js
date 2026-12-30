import {mitres} from '../survey/streetProfile.js'
import {atRank} from './vehicleSpacing.js'
import {broadShelter} from '../survey/castleSurvey.js'

const {min,max,hypot}=Math
const fraction=x=>x-Math.floor(x)

// Work out the drivable strips once for the whole service. A tree, rank
// or island may have usable carriageway on BOTH sides. Keep the ends of
// the round and the inside of tight turns close to the centre.
function corridor(line,clear){
  const normals=mitres(line),sections=[]
  let distance=0
  for(let i=1;i<line.length;i++){
    const [a,b,w]=line[i-1],[x,z,width]=line[i]
    const [p,q]=normals[i-1],[r1,r2]=normals[i]
    const length=hypot(x-a,z-b)
    const widest=max(w,width)
    const n=max(1,Math.ceil(length/(widest>12?.68:widest>7.5?3:12)))
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,X=a+t*(x-a),Z=b+t*(z-b)
      // Follow both mitres all the way around a bend. Switching back
      // to a segment normal mid-curve can fold a wide inside line back.
      const u=p+t*(r1-p),v=q+t*(r2-q)
      const r=(w+t*(width-w))/2
      // A snapped junction can be a metre off the measured crown.
      // Leave breathing room for through traffic where the width allows.
      // The chauffeur also uses single-track country lanes. Ease
      // towards the crown when there isn't room for two full lanes.
      const outer=r<2.4?max(0,r-1.08):max(1.32,r-1.55)
      const inner=atRank(X,Z)?broadShelter.lane:min(2,max(1.4,r*.42))
      const spaces=[]
      // A fitted kerb can cut inside the nominal section (notably
      // outside H. Samuel). Keep the outside wheel on the road before
      // a driver even considers whether there's room to pull out.
      if(r>6){
        let start=clear(X,Z)?inner:1.5
        for(let d=.5;d<=outer+1.3;d+=.5){
          if(clear(X-u*d,Z-v*d))continue
          if(d-1.5>=start)spaces.push([start,d-1.5])
          start=d+1.5
        }
        if(start<=outer)spaces.push([start,outer])
      }else if(outer>inner){
        let hi=outer
        while(hi>inner&&!clear(X-u*(hi+1.2),Z-v*(hi+1.2)))hi-=.25
        if(hi<outer)spaces.push([inner,max(inner,hi)])
      }
      sections.push({x:X,z:Z,u,v,at:distance+t*length,inner,outer,spaces})
    }
    distance+=length
  }
  // Work back from the exit. An apparently clear gap beside a tree
  // may close before there is room to steer out on the other side.
  for(let i=sections.length-2;i>=0;i--){
    const a=sections[i],b=sections[i+1],reach=.31*(b.at-a.at)
    if(!a.spaces.length)continue
    const gaps=[]
    const next=b.spaces.length?b.spaces:[[min(b.inner,b.outer),b.outer]]
    for(const [lo,hi] of a.spaces)for(const [l,h] of next){
      const x=max(lo,l-reach),y=min(hi,h+reach)
      if(x>y)continue
      if(gaps.length&&gaps.at(-1)[1]>=x)gaps.at(-1)[1]=y
      else gaps.push([x,y])
    }
    if(gaps.length)a.spaces=gaps
  }
  return sections
}

export function drivingLine(line,clear,seed){
  const sections=corridor(line,clear),points=[]
  const last=sections.at(-1).at
  const preference=fraction(seed*.61803399-.21)
  // Drivers choose a side of each obstruction and start easing over
  // before a narrowing. A faster cab can still pass on the open side.
  const n=sections.length,offsets=new Float64Array(n),low=new Float64Array(n),high=new Float64Array(n)
  let shift=1.85,previous=0
  for(let i=0;i<n;i++){
    const {at,inner,outer,spaces}=sections[i]
    const spread=min(.96,max(.035,preference+.13*Math.sin(at/45+seed)))
    const target=inner+spread*(outer-inner)
    const span=.26*min(at,last-at)
    const aim=max(1.85-span,min(target,1.85+span))
    const reach=.31*(at-previous)
    previous=at
    let best=Infinity,left=min(inner,outer),right=outer,d=max(left,min(outer,aim))
    for(const [lo,hi] of spaces){
      const q=max(lo,min(hi,aim)),cost=Math.abs(q-aim)+10*max(0,Math.abs(q-shift)-reach)
      if(cost<best){best=cost;d=q;left=lo;right=hi}
    }
    offsets[i]=shift=d
    low[i]=left;high[i]=right
  }
  // Propagate a pinch in both directions, limiting the steering angle.
  for(const step of [1,-1]){
    for(let i=step>0?1:offsets.length-2;i>=0&&i<offsets.length;i+=step){
      const j=i-step,reach=.31*Math.abs(sections[i].at-sections[j].at)
      low[i]=min(high[i],max(low[i],low[j]-reach))
      high[i]=max(low[i],min(high[i],high[j]+reach))
      offsets[i]=max(low[i],min(high[i],offsets[i]))
    }
  }
  // Soften the entry and exit without smoothing back through the tree.
  for(let pass=0;pass<5;pass++)for(let i=1;i<offsets.length-1;i++){
    const d=(offsets[i-1]+2*offsets[i]+offsets[i+1])/4
    offsets[i]=max(low[i],min(high[i],d))
  }
  for(let i=0;i<n;i++){
    const {x,z,u,v}=sections[i]
    points.push([x-offsets[i]*u,z-offsets[i]*v])
  }
  return points
}
