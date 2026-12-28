import {material,reliefColour} from '../materials.js'
import {facingDepth,panels} from '../../core/facade.js'
import {mouldings,repeatRelief} from '../nearby.js'

// Inset the joint bed into the cut leaf. The brick arrises lie exactly
// on z=0, including at the ends of the skewbacks. Never lay a second
// brick shader across the gauged joints.
const gauge=.076,halfBrick=.114
function insert(f,positions,width,height,mortar,draw){
  if(!positions.length)return
  for(const {x,y} of positions){
    if(f.cut(x,y+height/2,width,height)>=0)throw Error('Brickwork outside the cut wall')
    f.box(x,y+height/2,-(facingDepth+.005)/2,width,height,facingDepth-.005,material('render',mortar))
  }
  if(positions.length>1)repeatRelief(f,positions,g=>draw(mouldings(g,1600)))
  else{
    const {x,y}=positions[0],quad=mouldings(f,1600)
    draw((colour,...points)=>quad(colour,...points.map(([u,v])=>[u+x,v+y,0])))
  }
}

// Patterns read upwards from the bottom bed. Uppercase letters stand
// for stretchers, lowercase for headers. Repeat to the clipped end of
// the panel. Mirror the bond at the opposite jamb, not the host frame.
export function brickPanel(f,{width,rows,pattern,palette,positions,mirror=false,joint=.009,surface=false}){
  const colours=new Map(Object.entries(palette).map(([key,tint])=>[key,reliefColour(tint,'brick')]))
  if(!pattern.length||pattern.some(row=>!row.length||[...row].some(c=>!colours.has(c.toLowerCase()))))
    throw Error('Unknown or empty brick pattern')
  const d=joint/2,sign=mirror?-1:1
  function draw(quad){
    for(let j=0;j<rows;j++){
      const row=pattern[j%pattern.length],bottom=j*gauge+d,top=(j+1)*gauge-d
      let start=0
      for(let i=0;start<width;i++){
        const token=row[i%row.length],key=token.toLowerCase()
        const end=Math.min(width,start+(key===token?1:2)*halfBrick)
        if(end-start>joint){
          const a=sign*(start+d-width/2),b=sign*(end-d-width/2)
          quad(colours.get(key),[a,bottom,0],[b,bottom,0],[b,top,0],[a,top,0])
        }
        start=end
      }
    }
  }
  // A faceted bay already supplies its own continuous mortar bed.
  if(surface){
    const quad=mouldings(f)
    for(const {x,y} of positions)draw((c,...points)=>quad(c,...points.map(([u,v])=>[x+u,y+v,.004])))
  }else insert(f,positions,width,rows*gauge,'#978673',draw)
}

// Flat arch in rubbed brick. The width is the clear opening. Equal
// divisions on both beds give every joint the same vanishing point
// below the soffit. An odd count leaves one vertical central key.
export function flatArch(f,{width,positions,field,brick,bearing=.046,splay=.115,rows=3,joint=.008,camber=0}){
  const foot=width/2+bearing,head=foot+splay,height=rows*gauge
  const count=2*Math.round(foot/gauge)+1
  const clay=reliefColour(brick,'brick'),shade=reliefColour(clay).multiplyScalar(.83),wall=reliefColour(field,'brick')
  insert(f,positions,2*head,height+camber,'#ac967d',quad=>{
    const point=(u,h)=>[u*(foot+splay*h/height),h+camber*(1-u*u),0]
    // Leave the sash square. The bed and the crown follow the same
    // shallow camber, with cut field bricks against the next course.
    if(camber)for(let i=0;i<count;i++){
      const a=2*i/count-1,b=2*(i+1)/count-1
      quad(wall,[a*foot,0,0],[b*foot,0,0],point(b,0),point(a,0))
      quad(wall,point(a,height),point(b,height),[b*head,height+camber,0],[a*head,height+camber,0])
    }
    const gap=joint/(2*foot)
    for(let i=0;i<count;i++){
      const a=2*i/count-1+gap,b=2*(i+1)/count-1-gap
      quad(i%3===1?shade:clay,point(a,0),point(b,0),point(b,height-joint),point(a,height-joint))
    }
    for(const k of [-1,1])for(let j=0;j<rows;j++){
      const low=j*gauge,high=low+gauge-joint
      quad(wall,[k*head,low,0],point(k,low),point(k,high),[k*head,high,0])
    }
  })
}

// Read one continuous tape of headers along measured faces. A corner,
// opening or rake cuts the actual brick, never restarts the repeat.
// Each row must occupy the same number of half bricks. A whole repeat
// can then be instanced anywhere on the run, even across a datum change.
export function bondRun(faces,{pattern,palette,beds,header=halfBrick,course=gauge,joint=.009,
    phase=0,reveal=0,mortar='#978673',rake}){
  const eps=1e-7,d=joint/2,h=pattern.length*course
  const colours=new Map(Object.entries(palette).map(([key,c])=>[key,reliefColour(c,'brick')]))
  if(!faces.length||!beds.length||!(h>0&&header>joint&&course>joint&&joint>=0))
    throw Error('Invalid masonry run')
  const source=[]
  let span
  for(const [j,row] of pattern.entries()){
    let u=0
    for(const token of row){
      const key=token.toLowerCase(),c=colours.get(key),width=header*(key===token?1:2)
      if(!c)throw Error('Unknown brick '+token)
      source.push({c,l:u+d,r:u+width-d,b:j*course+d,t:(j+1)*course-d})
      u+=width
    }
    if(!u||span&&Math.abs(span-u)>eps)throw Error('Unequal masonry repeat widths')
    span=u
  }
  // Begin the reusable tile at the first arris, even if it bisects
  // a header. Wrap both fragments without introducing a mortar joint.
  const shift=((phase%span)+span)%span,bricks=[]
  for(const brick of source){
    for(const offset of [-shift,span-shift]){
      const l=Math.max(0,brick.l+offset),r=Math.min(span,brick.r+offset)
      if(r>l+eps)bricks.push({...brick,l,r})
    }
  }
  // Rake coordinates are the two springers and apex in elevation.
  // Clip each stretcher against both pitches, retaining the slant cut.
  function clip(points,[a,b],[x,y]){
    const side=([u,v])=>(u-a)*(y-b)-(v-b)*(x-a)
    const result=[]
    for(const [i,p] of points.entries()){
      const q=points[(i+1)%points.length],l=side(p),r=side(q)
      if(l>=-eps)result.push(p)
      if(l*r<0&&Math.min(Math.abs(l),Math.abs(r))>eps)
        result.push(p.map((v,k)=>v+(q[k]-v)*l/(l-r)))
    }
    return result
  }
  const host=faces[0].f,[a,b]=host.survey(0,0),s=Math.sin(host.yaw),c=Math.cos(host.yaw)
  const positions=[]
  let station=0
  // A square-ended mortar bed would show through the bricks on
  // the adjoining face. Mitre the bed only at actual shared vertices.
  function mitre(index,k){
    const here=faces[index],next=faces[(index+k+faces.length)%faces.length]
    if(here===next)return 0
    const end=(p,d)=>d<0?p.left??-p.f.w/2:p.right??p.f.w/2
    const [x,z]=here.f.survey(end(here,k),0),[u,v]=next.f.survey(end(next,-k),0)
    return Math.hypot(u-x,v-z)<eps?Math.tan(k*(next.f.yaw-here.f.yaw)/2):0
  }
  for(const [index,{f,left=-f.w/2,right=f.w/2}] of faces.entries()){
    const width=right-left,zero=left-station,z=rake ? .004 : 0
    if(!(width>0))throw Error('Reversed bond run')
    const draw=mouldings(f,1600),bed=reliefColour(mortar,'render')
    const m=mitre(index,-1),n=mitre(index,1)
    function backing(x,v,w,H){
      const l=x-w/2,r=x+w/2
      const L=l<=left+eps?m:0,R=r>=right-eps?n:0
      if(!L&&!R)return f.box(x,v,-(facingDepth+.005)/2,w,H,facingDepth-.005,mortar.role?mortar:material('render',mortar))
      const row=h=>[[l+.005*L,h,-.005],[r-.005*R,h,-.005],
        [r-facingDepth*R,h,-facingDepth],[l+facingDepth*L,h,-facingDepth]]
      const low=row(v-H/2),high=row(v+H/2)
      draw(bed,...high)
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        if(i===1&&R||i===3&&L)continue
        draw(bed,low[i],low[j],high[j],high[i])
      }
      draw(bed,...low.reverse())
    }
    for(const level of beds){
      const y=level+host.datum-f.datum,top=y+h
      const openings=[]
      for(const o of f.courseStops(y,top)){
        const bottom=Math.max(y,o.y-o.height/2),head=Math.min(top,o.y+o.height/2)
        const l=Math.max(left,o.x-o.width/2),r=Math.min(right,o.x+o.width/2)
        if(head>bottom&&r>l)openings.push({left:l,right:r,bottom,head})
      }
      // A rectangular run replaces the facing. The gable already owns
      // its triangular bed and cuts. Only the exposed pattern goes on it.
      if(!rake&&f.cut((left+right)/2,y+h/2,width,h)>=0)throw Error('Bond outside cut leaf')
      function fill(l,r,bottom,head,turn){
        for(let k=Math.floor((l-zero+eps)/span);zero+k*span<r-eps;k++){
          const u=zero+k*span
          if(!turn&&!rake&&u>=l-eps&&u+span<=r+eps&&bottom<=y+eps&&head>=top-eps){
            const [x,v]=f.survey(u,0)
            positions.push({x:(x-a)*c-(v-b)*s,z:(x-a)*s+(v-b)*c,y:level,yaw:f.yaw-host.yaw})
            continue
          }
          for(const brick of bricks){
            const L=Math.max(l,u+brick.l),R=Math.min(r,u+brick.r)
            const B=Math.max(bottom,y+brick.b),T=Math.min(head,y+brick.t)
            if(L>=R-eps||B>=T-eps)continue
            let points=[[L,B],[R,B],[R,T],[L,T]]
            if(rake){
              points=clip(clip(points,rake[0],rake[1]),rake[1],rake[2])
              if(points.length<3)continue
            }
            const vertices=points.map(([x,v])=>turn?turn(x,v):[x,v,z])
            if(vertices.length===4)draw(brick.c,...vertices)
            else for(let j=2;j<vertices.length;j++)draw(brick.c,vertices[0],vertices[j-1],vertices[j])
          }
        }
      }
      const mid=(left+right)/2
      const holes=openings.map(o=>({...o,left:o.left-mid,right:o.right-mid}))
      panels(width,y,top,holes,(x,v,w,H)=>{
        x+=mid
        if(!rake)backing(x,v,w,H)
        fill(x-w/2,x+w/2,v-H/2,v+H/2)
      })
      // Fold the cut header into the jamb. Keep the bed behind the
      // face and stop before the joinery, independently of skin depth.
      if(reveal)for(const {left:l,right:r,bottom,head} of openings){
        if(l>left+eps)fill(l,l+reveal,bottom,head,(x,v)=>[l+.001,v,l-x])
        if(r<right-eps)fill(r-reveal,r,bottom,head,(x,v)=>[r-.001,v,x-r])
      }
    }
    station+=width
  }
  if(positions.length)repeatRelief(host,positions,g=>{
    const draw=mouldings(g,1600)
    for(const {l,r,b,t,c} of bricks)draw(c,[l,b,0],[r,b,0],[r,t,0],[l,t,0])
  })
  return station+phase
}
