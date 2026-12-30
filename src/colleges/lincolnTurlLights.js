import {face,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {cap} from '../architecture/geometry/surfaces.js'
import {section} from '../architecture/profiles.js'

const pale=reliefColour('#dcc8a4','ashlar'),honey=reliefColour('#c8b392','ashlar')
const shadow=reliefColour('#ae9877','ashlar'),paint=material('paint','#c9bca4')
const hood=[[-.051,-.012],[-.051,.036],[-.048,.043],[-.046,.043],[-.038,.057],
  [-.035,.067],[-.035,.083],[-.028,.092],[-.024,.092],[-.024,.088],[-.018,.088],
  [-.018,.098],[-.027,.107],[-.027,.119],[-.019,.124],[.006,.124],[.052,.02],[.052,-.012]]
const cill=profile(-.21,-.086,.0007).projection(.237).drip(.013,.007)
  .projection(.014).ovolo(.007,.007).fillet(.034).weather(.271,.086).points

export function turlLabel(f,x,top,w,drop=.464){
  const g=face(f,x,0),draw=mouldings(g,640),a=w/2+.076,y=top+.085
  section([[-a-.134,y-drop],[-a,y-drop],[-a,y],[a,y],[a,y-drop],[a+.134,y-drop]],
    hood,(...p)=>draw(pale,...p),points=>cap(draw,honey,points))
  for(const k of sides){
    const u=k*(a+.048)
    course(g,honey,[[u-.097,y-drop,0],[u+.097,y-drop,0]],
      [[-.004,-.019],[.128,-.019],[.157,.003],[.157,.027],[.061,.087],[-.004,.087]])
  }
}

// POX0064486, POX0119089, June 2022 GCafqEUlpSSAxH1_KqNtVg and
// VzobYxjOmm4hRnD3PUgk5Q. Two separate sliding frames behind the
// cinquefoils. Cut the central tongue down in front of the glazing bar.
// The outer arris is almost square at the sill. Depth and paint inferred.
const half=cubicPath([-1,0],[
  [[-.98,.295],[-.828,.437],[-.646,.332]],
  [[-.76,.632],[-.472,.865],[-.303,.674]],
  [[-.382,.91],[-.147,1],[0,.957]]
],.004)
const cinquefoil=[...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
const reveal=[[0,0],[.011,-.014],[.014,-.038],[.021,-.045],[.047,-.045],
  [.047,-.049],[.054,-.049],[.054,-.046],[.08,-.046],[.094,-.074],
  [.106,-.081],[.108,-.091],[.121,-.091],[.121,-.136]]

function jambs(g,width,height,n,cusp){
  const {plane,bevel}=stoneTrace(mouldings(g,1050)),r=width/2,t=height
  const rect=d=>[[-r+d,.24*d],[-r+d,t-d],[r-d,t-d],[r-d,.24*d]]
  let outer=rect(0),z=0
  for(const [d,u] of reveal.slice(1)){
    const inner=rect(d)
    bevel(d===.094?shadow:honey,outer,z,inner,u)
    outer=inner;z=u
  }
  const step=(width-.242)/n
  function cut(i,d){
    const x=(i-(n-1)/2)*step,w=step/2-.019-d
    const b=.038+d*.53,top=t-.152-d,spring=top-w*.8
    return [[x-w,b],...(cusp?cinquefoil.map(([a,h])=>[x+w*a,spring+w*.8*h]):
      [[x-w,top],[x+w,top]]),[x+w,b]]
  }
  const holes=Array.from({length:n},(_,i)=>cut(i,0))
  plane(pale,z,outer,holes)
  for(const [i,mouth] of holes.entries()){
    let start=mouth,b=z
    for(const [d,v,c] of [[.007,-.145,honey],[.012,-.145,pale],[.012,-.151,shadow],
      [.039,-.186,honey],[.047,-.191,pale],[.048,-.229,honey],[.048,-.271,shadow]]){
      const end=cut(i,d)
      bevel(c,start,b,end,v)
      start=end;b=v
    }
  }
  course(g,honey,[[-r-.032,0,0],[r+.032,0,0]],cill)
  turlLabel(g,0,height,width,Math.min(.525,height*.228))
}

// Mill one stone pattern for each size on the same measured elevation.
// Independent sashes retain their own frames, parting slips and putty.
export function turlLights(f,rows){
  const cuts=new Map()
  for(const [id,x,y,n,h=1.98,w=n*.755+.14,cusp=true] of rows){
    const key=[n,w,h,cusp].join('/')
    if(!cuts.has(key))cuts.set(key,{w,h,n,cusp,at:[]})
    f.opening({id,x,y,width:w,height:h,kind:'sash',lights:n,rows:4,sill:false,
      trim:paint,pattern:cusp?'cinquefoil':'square'},item=>{
      const pitch=(w-.242)/n
      const sash={...item,width:pitch-.107,height:h-.186,lights:2,record:f.describe&&item}
      for(let i=0;i<n;i++){
        const u=x+(i-(n-1)/2)*pitch
        f.box(u,y-.047,-.244,sash.width,sash.height,.06,{window:sash})
      }
      cuts.get(key).at.push({x,y:y-h/2})
    })
  }
  for(const {w,h,n,cusp,at} of cuts.values())
    repeatRelief(f,at,g=>jambs(g,w,h,n,cusp))
}
