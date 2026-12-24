import {placed} from '../../core/placement.js'
import {line,intersect} from './settingOut.js'

const eps=1e-7
function member(item){
  const {face,from=-face.w/2,to=face.w/2,...options}=item.face?item:{face:item}
  const axis=line(face.survey(0,0),face.survey(1,0))
  const station=([x,z])=>(x-axis.origin[0])*axis.direction[0]+(z-axis.origin[1])*axis.direction[1]
  return {face,axis,station,options,from,to,mitres:[0,0],
    at(t,z=0){
      const a=this.from-this.mitres[0]*z,b=this.to+this.mitres[1]*z
      if(!(a<b))throw Error('Folded perimeter offset')
      return a+t*(b-a)
    }}
}

// Walk measured elevations left to right, as seen from outside. Intersect
// the wall planes, not their finite skins. The same face may occur twice
// if a projecting wing interrupts it. A positive turn is an outside arris.
export function perimeter(faces,{closed=true}={}){
  if(faces.length<(closed?3:1))throw Error('Incomplete perimeter')
  const members=faces.map(member),corners=[],joins=[]
  for(let i=0;i<members.length-(closed?0:1);i++){
    const before=members[i],after=members[(i+1)%members.length]
    const yaw=after.face.yaw-before.face.yaw
    const turn=Math.atan2(Math.sin(yaw),Math.cos(yaw)),ratio=Math.tan(turn/2)
    if(Math.abs(ratio)>8)throw Error('Reversing perimeter corner')
    joins.push({before,after,turn})
    if(Math.abs(turn)<eps){
      const a=before.face.survey(before.to,0),b=after.face.survey(after.from,0)
      if(Math.hypot(a[0]-b[0],a[1]-b[1])>eps)throw Error('Disjoint parallel perimeter faces')
      continue
    }
    const point=intersect(before.axis,after.axis)
    before.to=before.station(point)
    after.from=after.station(point)
    before.mitres[1]=after.mitres[0]=ratio
    // Local +x bisects the outward normals. Each corner has one owner.
    const frame=placed(before.face,before.to,0,turn/2-Math.PI/2,0)
    corners.push({before,after,turn,point,frame})
  }
  for(const {from,to} of members)if(!(from+eps<to))throw Error('Reversed perimeter face')
  function moulding(spec){
    const pending=new Map()
    for(const entry of members){
      const {face,from,to,mitres,options}=entry
      const join=resolve=>pending.set(entry,resolve)
      face.moulding({...spec,...options,from,to,mitres,join,
        y:spec.y+(members[0].face.datum-face.datum)})
    }
    members[0].face.beforeBatch(()=>{
      for(const [entry,resolve] of pending)pending.set(entry,resolve())
      for(const {before,after,turn} of joins){
        const a=pending.get(before).runs.at(-1)?.at(-1)
        const b=pending.get(after).runs[0]?.[0]
        if(!a||!b||a.b!==before.to||b.a!==after.from){
          // A door cutting through the corner exposes the other end.
          if(a?.b===before.to)a.end=0
          if(b?.a===after.from)b.start=0
          continue
        }
        // A respond on just one wall moves its neighbour's stop.
        // Intersect the two offset lines at the base of the section.
        // All subsequent ordinates share the original half-angle.
        if(Math.abs(turn)<eps){
          if(Math.abs(a.depth-b.depth)>eps)throw Error('Unequal projections at straight joint')
          a.joinedEnd=b.joinedStart=true
        }else{
          const c=Math.cos(turn),s=Math.sin(turn)
          a.b+=(b.depth-c*a.depth)/s
          b.a-=(a.depth-c*b.depth)/s
        }
      }
      for(const {runs,emit} of pending.values()){
        for(const run of runs)for(const s of run){
          if(spec.profile.some(([d])=>s.a+s.start*d>=s.b+s.end*d))
            throw Error('Folded perimeter moulding')
        }
        emit(runs)
      }
    })
  }
  return {members,corners,moulding}
}
