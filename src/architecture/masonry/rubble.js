import {Color} from 'three'
import {stockLoft} from '../geometry/stock.js'
import {material} from '../materials.js'
import {retain} from '../../core/placement.js'

// Elford's Swinbrook school, POX0579986 (1906). The stones at the
// turn span several courses of the adjoining rubble, almost flush at
// their tails. The hand, gauge and projection here are inferred. A
// single stone turns both faces. Ease the top edge back into its bed.
const quoin=stockLoft('rubble-corner',[
  [-.5,.018,.045],[-.465,.002,.022],[.268,0,.035],[.461,.008,.043],[.5,.029,.065]
].map(([y,h,arris])=>[[-.5,.28],[-.22,.464-h],[.5-arris,.5-h],
  [.5-h,.5-arris],[.47-h,-.13],[.29,-.5]].map(([x,z])=>[x,y,z])))
// The dressed inner arris stands square against the lining. Return
// the outside edge into the wall at the split, leaving a splayed face.
const jamb=[-1,1].map(k=>stockLoft('rubble-jamb/'+k,[
  [-.5,.009,.052],[-.461,0,.072],[.382,.002,.039],[.448,0,.068],[.5,.014,.12]
].map(([y,h,arris])=>[[-.5,-.5],[-.5+h,.33-7*h],[-.5+arris,.5-8*h],[-.014,.352-5*h],[.5-3*h,-.16]]
  .map(([x,z])=>[k*x,y,z]))))

// Start and finish on a bearing. The intermediate beds take up the
// remainder of each lift. A deeper binder has a shorter face.
function courses(bottom,top,gauge,lay){
  const count=Math.max(1,Math.round((top-bottom)/gauge))
  const bed=i=>i===0?1.26:i===count-1?1.09:i%2?.72:1
  let sum=0
  for(let i=0;i<count;i++)sum+=bed(i)
  let low=bottom
  for(let i=0;i<count;i++){
    const high=low+bed(i)*(top-bottom)/sum
    lay((low+high)/2,high-low-.009,i,bed(i))
    low=high
  }
}

function tone(stone,y,bed){
  const dry=Math.min(1,Math.max(0,y/1.1))
  return stone.clone().multiplyScalar((.58+.27*dry)*(1.22-.21*bed)).getHex()
}

// The lowest courses step back to the wall in two lifts under the
// lowest sill. Leave the threshold and inner face where set out.
// The projecting stones break joint at the ledge. Recess both exposed
// ends of each lift but keep a continuous bed against the backing.
const foot=[[[.5,-.5],[.41,.452],[.35,.5]],[[.255,-.5],[.207,.404],[.04,.5]]]
  .map((front,i)=>stockLoft('rubble-foot/'+i,[-.5,-.487,.487,.5].map(x=>{
    const d=Math.abs(x)===.5?.053:0
    return [[x,-.5,-.5],...front.map(([z,y])=>[x,y,z-d]),[x,.5,-.5]]
  })))
function footing(f,face){
  if(face.base>=0||face.top<1.8)return
  const low=Math.max(face.base,-.32)
  let high=.64
  for(const o of face.openings){
    const bed=o.y-o.height/2-.113
    if(bed>.23)high=Math.min(high,bed)
  }
  const left=(f.facing?.left??0)-f.w/2,right=f.w/2-(f.facing?.right??0)
  const cuts=[]
  for(const p of f.courseStops(low,high)){
    if(p.y+p.height/2<=low||p.y-p.height/2>=high)continue
    cuts.push([p.x-p.width/2,p.x+p.width/2])
  }
  const rise=high-low,ledge=low+.583*rise,stone=new Color(face.wall.tint)
  const plinth=retain(f,'rubble-foot',1600)
  const lifts=foot.map((shape,i)=>shape(material('rubble',stone.clone().multiplyScalar(i?.79:.66).getHex())))
  const spans=[]
  let start=left
  for(const [a,b] of [...cuts.sort((p,q)=>p[0]-q[0]),[right,right]]){
    const end=Math.min(right,a)
    if(end-start>.28){
      spans.push([start+.006,end-.006])
      const span=end-start-.012,count=Math.max(1,Math.round(span/.59))
      for(const [i,a,b] of [[0,low,ledge],[1,ledge,high]]){
        const offset=i&&count>1?.5:0
        let x=start+.006
        for(let j=1;j<=count+Math.ceil(offset);j++){
          const next=start+.006+span*Math.min(1,(j-offset)/count)
          plinth.box((x+next)/2,(a+b)/2,0,next-x,b-a,.124,lifts[i])
          x=next
        }
      }
    }
    start=Math.max(start,b)
  }
  const batter=y=>y<low||y>high?0:y<ledge?.054:.028
  return x=>spans.some(([a,b])=>x>=a&&x<=b)?batter:undefined
}

// At a timber opening bring the split edge just round the arris. Keep
// the original square seat behind it for the frame. The returns stop
// short of the paint and never narrow a doorway.
export function rubbleJambs(f,face,openings){
  const footingAt=footing(f,face)
  f.footingAt=footingAt
  const stones=retain(f,'rubble-jamb'),stone=new Color(face.wall.tint)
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
      const batter=footingAt?.(x+k*.12)
      const dress=jamb[k>0?1:0]
      courses(bottom,top,door?.292:.258,(y,height,i,bed)=>{
        const w=Math.min(run-.018,(i%2?.33:.216)+.43*(.249-height))
        const out=(batter?.(y)??0)+.008+.056*height
        stones.box(x+k*(w/2+(door?.002:-.004)),y,(out-.033)/2,
          w,height,out+.033,dress(material('rubble',tone(stone,y,bed))))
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
        const ties=[]
        const clear=(g,sign)=>{
          let run=g.w/2
          for(const cut of g.courseStops(-.42,eaves)){
            const bottom=cut.y-cut.height/2,head=cut.y+cut.height/2
            if(bottom>=eaves||head<-.42)continue
            const gap=g.w/2-sign*cut.x-cut.width/2
            run=Math.min(run,gap)
            if(gap<3.2)ties.push(bottom,head)
          }
          return run
        }
        const width=clear(f,side),depth=clear(end,-side)
        if(Math.min(width,depth)<.71)return
        // Bring both exposed faces forward with the sloping foot. Allow
        // for the strip of the end already owned by the long wall.
        const stones=retain(f,'rubble-corner'),stone=new Color(wall.tint),x=side*f.w/2
        const frontSlope=f.footingAt?.(x-side*.12)
        const seat=end.facing?.[side>0?'left':'right']??0
        const endSlope=end.footingAt?.(-side*(end.w/2-seat-.12))
        // Bring the beds to the nearest sills and lintels on either
        // side of the corner. Avoid thin slivers between close levels.
        const top=eaves-.19
        let low=-.32,header=side>0
        for(const high of [...ties.sort((a,b)=>a-b),top]){
          if(high-low<.24||high!==top&&high>top-.24)continue
          courses(low,high,.348,(y,h,i,bed)=>{
            const long=.64-.49*h,short=.331-.27*h
            const w=Math.min(width-.36,header?short:long)
            const d=Math.min(depth-.36,header?long:short)
            const out=.01+.041*h,u=out+(endSlope?.(y)??0),v=out+(frontSlope?.(y)??0)
            stones.box(x+side*(u-w/2),y,v-d/2,side>0?w:d,h,side>0?d:w,
              quoin(material('weatheredAshlar',tone(stone,y,bed))),side>0?0:-Math.PI/2)
            header=!header
          })
          low=high
        }
      })
    }
  }
}
