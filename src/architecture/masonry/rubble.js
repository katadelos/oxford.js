import {Color} from 'three'
import {mouldings} from '../nearby.js'

// Squared stones turn the corner of a rubble wall in Elford's Swinbrook
// school views (POX0165967, POX0579987). Sizes and projections are inferred.
// Keep each stone slightly proud at the worked edge, running back into
// the rubble at its tail. Only the exposed fold is needed over a solid leaf.
function fold(draw,colour,low,high,plan,batter,corner=0,returnBatter){
  // Leave a narrow weathering on the head. Run the split back into
  // the wall at a different angle on each side of the worked corner.
  // On the jamb the first point is buried beside the upright. Keep
  // that seat plumb while the outer face follows the foot of the wall.
  function ring(y,weather){
    const out=batter?batter(y):0,side=returnBatter?corner*returnBatter(y):0
    return plan.map(([x,z,u,v],i)=>[
      x+weather*u+(i>=2?side:0),y,z+weather*v+((corner?i<4:i>0)?out:0)])
  }
  const foot=ring(low,0),shoulder=ring(high-.012,0),head=ring(high,1)
  for(let i=1;i<plan.length;i++){
    draw(colour,foot[i-1],foot[i],shoulder[i],shoulder[i-1])
    draw(colour,shoulder[i-1],shoulder[i],head[i],head[i-1])
    if(i>1){
      draw(colour,foot[0],foot[i],foot[i-1])
      draw(colour,head[0],head[i-1],head[i])
    }
  }
}

// A longer tail goes with a thinner bed. Set the stones out from both
// bearings, taking up the odd height in the intermediate courses.
function courses(wall,bottom,top,lay){
  if(top-bottom<.18)return
  const count=Math.max(2,Math.round((top-bottom)/.237))
  // A deep binder at the start of a lift, then the thinner split beds.
  const beds=[1.38,.88,1.09,.94,1.16,.79]
  let units=0
  for(let i=0;i<count;i++)units+=beds[i%beds.length]
  const unit=(top-bottom)/units
  const stone=new Color(wall.tint)
  let low=bottom
  for(let i=0;i<count;i++){
    const bed=beds[i%beds.length],high=low+unit*bed
    const dry=Math.min(1,Math.max(0,high/.87))
    const colour=stone.clone().multiplyScalar((.66+.28*dry)*(1.26-.23*bed))
    lay(low+.005,high-.005,i%2===0,high-low,colour)
    low=high
  }
}

// Give the lower courses a slight batter up to the bed under the lowest
// sill. The slope is inferred.
// Leave the threshold and the inner face of the leaf exactly where set out.
function footing(f,face){
  if(face.base>=0||face.top<1.8)return
  const low=Math.max(face.base,-.45)
  let high=.64
  for(const o of face.openings){
    const bed=o.y-o.height/2-.089
    if(bed>.23)high=Math.min(high,bed)
  }
  const left=(f.facing?.left??0)-f.w/2,right=f.w/2-(f.facing?.right??0)
  const cuts=[]
  for(const p of f.courseStops(low,high)){
    if(p.y+p.height/2<=low||p.y-p.height/2>=high)continue
    cuts.push([p.x-p.width/2,p.x+p.width/2])
  }
  // The outer face runs from 58 mm out at the foot to just behind
  // the standing wall. The two surfaces intersect along a single line.
  const rise=high-low,angle=Math.atan2(.063,rise)
  const y=(high+low)/2-.04*Math.sin(angle),z=.0265-.04*Math.cos(angle)
  const spans=[]
  let start=left
  for(const [a,b] of [...cuts.sort((p,q)=>p[0]-q[0]),[right,right]]){
    const end=Math.min(right,a)
    if(end-start>.28){
      spans.push([start+.006,end-.006])
      f.box((start+end)/2,y,z,end-start-.012,Math.hypot(rise,.063),.08,face.wall,0,0,-angle)
    }
    start=Math.max(start,b)
  }
  const batter=y=>y<low?0:Math.max(0,.058-(y-low)*.063/rise)
  return x=>spans.some(([a,b])=>x>=a&&x<=b)?batter:undefined
}

// At a timber opening bring the split edge just round the arris. Keep
// the original square seat behind it for the frame. The returns stop
// short of the paint and never narrow a doorway.
export function rubbleJambs(f,face,openings){
  const footingAt=footing(f,face)
  f.footingAt=footingAt
  let draw
  for(const o of openings){
    const door=o.kind==='entrance'
    const bottom=o.y-o.height/2,top=o.y+o.height/2
    const edge=o.width/2+(door?.093*o.width/(o.width>1.35?2.33:1.2):0)
    const stops=[...f.courseStops(bottom,top)]
    for(const k of [-1,1]){
      const x=o.x+k*edge
      let run=f.w/2-k*x-(f.facing?.[k<0?'left':'right']??0)
      for(const p of stops){
        if(p.y+p.height/2<=bottom||p.y-p.height/2>=top||k*(p.x-o.x)<=0)continue
        run=Math.min(run,(k*(p.x-x)-p.width/2)/2)
      }
      if(run<.165)continue
      const batter=bottom<.64&&footingAt?.(x+k*.12)
      courses(face.wall,bottom,top,(low,high,header,gauge,colour)=>{
        const w=Math.min(run-.018,(header?.176:.26)+.34*(.25-gauge))
        const out=Math.min(.036,.012+gauge*.081)
        const u=door?.002:-.005
        draw??=mouldings(f,185)
        fold(draw,colour,low,high,[[x+k*u,-.016,k*.004,0],[x+k*u,out-.009,k*.004,-.007],
          [x+k*.011,out,0,-.009],[x+k*(w-.043),out*.46,-k*.011,-.006],[x+k*w,-.004,-k*.017,0]],batter)
      })
    }
  }
}

// The wall facing, including its two narrow returns, meets a single
// stone at each corner. Work from each long wall in its own frame.
export function rubbleCorners({front,rear,ends},wall,eaves){
  if(wall.role!=='rubble'||!ends)return
  for(const k of [-1,1]){
    const end=ends[k]
    if(!end)continue
    for(const f of [front,rear]){
      const side=f===front?k:-k
      f.beforeBatch(()=>{
        // Do not wrap a quoin into an adjacent light or loading hatch.
        const clear=(g,sign)=>{
          let run=g.w/2
          for(const cut of g.courseStops(-.42,eaves))
            if(cut.y-cut.height/2<eaves)run=Math.min(run,g.w/2-sign*cut.x-cut.width/2)
          return run
        }
        const width=clear(f,side),depth=clear(end,-side)
        if(Math.min(width,depth)<.71)return
        // Bring both exposed faces forward with the sloping foot. Allow
        // for the strip of the end already owned by the long wall.
        const draw=mouldings(f,185),x=side*f.w/2
        const frontSlope=f.footingAt?.(x-side*.12)
        const seat=end.facing?.[side>0?'left':'right']??0
        const endSlope=end.footingAt?.(-side*(end.w/2-seat-.12))
        courses(wall,-.42,eaves-.19,(low,high,header,gauge,colour)=>{
          const long=.53-gauge*.61,short=.32-gauge*.42
          const out=.009+gauge*.104,w=header?short:long,d=header?long:short
          fold(draw,colour,low,high,[[x-side*w,-.006,side*.023,0],[x-side*(w-.034),out*.45,side*.012,-.009],
            [x+side*(out-.012),out,-side*.006,-.009],[x+side*out,out-.012,-side*.008,-.007],
            [x+side*out*.45,.034-d,-side*.006,.013],[x-side*.006,-d,0,.017]],frontSlope,side,endSlope)
        })
      })
    }
  }
}
