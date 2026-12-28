import {reliefColour} from '../materials.js'
import {mouldings,patch} from '../nearby.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {sweep,samples,arcSteps,stations,loft} from '../geometry/surfaces.js'

const tau=2*Math.PI
const ashlar=['#d6c29d','#d1bb97','#d9c8ad','#cfb995','#d7c4a4'].map(c=>reliefColour(c,'ashlar'))
const keyStone=reliefColour('#e6d5b0','ashlar'),mortar=reliefColour('#948169','render')
const dressed=c=>c.finishId?c:reliefColour(c,'ashlar')
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]

// Select how much of each block to model. Coarse keeps a continuous
// mass. Medium divides its face, fine also cuts back the arrises.
// Vertices in the bed trace are shared by the stones on either side.
export function stoneBed(f,{scale='fine',joint=.015,arris=.026,range=640,palette=ashlar}={}){
  if(!['coarse','medium','fine'].includes(scale)||joint<0||arris<0)throw Error('Invalid stone joint')
  const trace=stoneTrace(mouldings(f,range))
  let n=0
  function block(path,z,depth,colour=palette[n++%palette.length],bevel=arris){
    if(!(depth>0))throw Error('Expected positive block depth')
    colour=dressed(colour)
    const b=scale==='fine'?Math.min(bevel,depth*.42):0
    const face=b?insetContour(path,b):path
    trace.plane(colour,z,face)
    if(b)trace.bevel(colour,face,z,path,z-b)
    trace.bevel(colour,path,z-b,path,z-depth)
    trace.plane(colour,z-depth,path)
  }
  function bed(path,z,depth,colour){
    if(scale==='coarse')block(path,z,depth,colour??palette[0],0)
    else block(path,z-depth*.12,depth*.76,mortar,0)
  }
  function stone(path,z,depth,colour,bevel){
    if(scale!=='coarse')block(insetContour(path,joint/2),z,depth,colour,bevel)
  }
  return {block,bed,stone}
}

// A segmental arch and a semicircle share one centre for all the
// voussoir joints. Flat arches use a fan of beds cut off at the lintel.
export function jointedArch(f,{width=2.14,spring=1.91,rise=width/2,band=.421,depth=.631,
    count=rise?15:9,rows=5,key=true,base=0,tolerance=.004,...settings}={}){
  if(!(spring>base+.144&&width>0&&band>0&&rise>=0&&rise<=width/2&&Number.isInteger(count)&&count>0&&Number.isInteger(rows)&&rows>0))
    throw Error('Invalid jointed arch')
  if(key&&!(count%2))throw Error('A central key requires an odd number of voussoirs')
  const {bed,block,stone}=stoneBed(f,settings),r=width/2
  const radius=rise?(r*r+rise*rise)/(2*rise):0,angle=rise?Math.atan2(r,radius-rise):0
  const steps=rise?arcSteps(radius+band,2*angle/count,tolerance):1
  function wedge(a,b,extra=0,n=steps){
    function row(d){
      return samples(n,t=>{
        const u=a+t*(b-a)
        return rise?[(radius+d)*Math.sin(angle*u),spring+rise-radius+(radius+d)*Math.cos(angle*u)]:
          [u*(r+.1+(.43*d)),spring+d]
      })
    }
    return [...row(-extra*.55),...row(band+extra).reverse()]
  }
  const height=spring-base-.144,shoulders=[]
  for(const s of [-1,1]){
    const a=s*r,b=s*(r+band)
    bed(rect(a,base,b,base+height),0,depth)
    for(let i=0;i<rows;i++)stone(rect(a,base+i*height/rows,b,base+(i+1)*height/rows),0,depth)
    const cap=rect(a-.058*s,base+height,b+.079*s,spring)
    // The outer end of a segmental springer bears above the intrados.
    if(rise&&rise<r){
      const y=spring+band*Math.cos(angle)
      cap[2][1]=y
      cap.splice(3,0,[a+s*band*Math.sin(angle),y],[a,spring])
    }
    shoulders.push([[b,base],[b,base+height],cap[1],cap[2]])
    block(cap,.07,depth+.14,keyStone)
  }
  const ring=wedge(-1,1,0,steps*count)
  bed(ring,0,depth)
  for(let i=0;i<count;i++){
    const a=2*i/count-1,b=2*(i+1)/count-1
    const centre=key&&i===(count-1)/2
    if(centre)block(insetContour(wedge(a,b,.109),.006),.128,depth+.171,keyStone)
    else stone(wedge(a,b),0,depth)
  }
  // The springer, joints and lining of a passage share chord stations.
  return {intrados:ring.slice(0,steps*count+1),
    courseContour:[...shoulders[1],...ring.slice(steps*count+1),...shoulders[0].reverse()]}
}

export function rusticatedWall(f,{width=4.2,height=3.17,depth=.47,rows=8,columns=4,...settings}={}){
  if(!(width>0&&height>0&&Number.isInteger(rows)&&rows>0&&Number.isInteger(columns)&&columns>0))
    throw Error('Invalid rustication schedule')
  const {bed,stone}=stoneBed(f,settings)
  const left=-width/2,right=width/2,h=height/rows,w=width/columns
  bed(rect(left,0,right,height),0,depth)
  for(let i=0;i<rows;i++){
    const shift=i%2*.5
    for(let j=0;j<columns+shift;j++){
      const a=Math.max(0,j-shift)*w,b=Math.min(columns,j+1-shift)*w
      stone(rect(left+a,i*h,left+b,(i+1)*h),0,depth)
    }
  }
}

// The heel of each quoin alternates between the two walls. Its return
// length is independent of the two lengths of the adjacent wall faces.
export function quoins(f,{x=0,z=0,height=3.5,rows=9,long=.93,short=.463,joint=.014,...settings}={}){
  if(!(rows>0&&Number.isInteger(rows)&&height>joint*rows&&long>=short&&short>.072&&joint>0))
    throw Error('Invalid quoin courses')
  const {block}=stoneBed(f,settings),h=height/rows
  for(let i=0;i<rows;i++){
    const w=i%2?long:short,d=i%2?short:long
    block(rect(x-w,i*h+joint/2,x,(i+1)*h-joint/2),z,d)
    if(i)block(rect(x-short+.036,i*h-joint/2,x-.036,i*h+joint/2),z-.036,short-.072,mortar,0)
  }
}

// Profile in [projection,height] round the nosing, riser and bed.
// Each slab extends back by the going plus the specified bearing.
export function stoneSteps(f,{width=3.12,rise=.174,going=.324,count=9,nose=.042,
    bearing=.09,splay=.047,range=640,palette=ashlar}={}){
  if(!(count>0&&Number.isInteger(count)&&rise>0&&going>0&&nose>=0&&bearing>=0))throw Error('Invalid steps')
  const section=[[-going-bearing,0],[0,0],[0,rise*.57],[nose,rise*.71],
    [nose,rise*.92],[nose*.7,rise],[-going-bearing,rise]]
  for(let i=0;i<count;i++){
    const a=width/2-i*splay
    if(!(a>0))throw Error('Steps narrow to zero')
    sweep(f,dressed(palette[i%palette.length]),[[-a,i*rise,-going*i],[a,i*rise,-going*i]],section,{closed:true,caps:true,range})
  }
}

// Cut a barrel in axial courses, or a dome in concentric rings from
// springing to oculus. Each block has two curved faces and four beds.
// Keep the mortar core back from both faces, even at the crown.
export function shellCourses(f,{dome=false,radius=1.64,thickness=.246,length=3.18,
    spring=1.5,oculus=.28,rows=dome?7:13,bond=.683,joint=.022,tolerance=.007,
    range=640,palette=ashlar}={}){
  if(!((!dome||radius>oculus&&oculus>0)&&radius>0&&length>0&&Number.isInteger(rows)&&rows>0&&bond>joint&&joint>=0&&thickness>2*joint))
    throw Error('Invalid shell course')
  const grid=patch(f,range),R=radius+thickness
  const turn=dome?Math.acos(oculus/radius):Math.PI,span=turn/rows
  function stone(a,b,u,v,r,s,c){
    const nu=arcSteps(s,b-a,tolerance),nv=dome?arcSteps(s*Math.cos(a),v-u,tolerance):1,wrap=dome&&v-u===tau
    const face=d=>samples(nu,t=>{
      const y=a+t*(b-a),x=d*Math.cos(y),h=spring+d*Math.sin(y)
      return samples(nv,q=>{
        const z=u+q*(v-u)
        return dome?[x*Math.sin(z),h,x*Math.cos(z)-R]:[x,h,-z]
      },wrap)
    })
    const inner=face(r),outer=face(s)
    grid(c,inner,{wrap})
    grid(c,outer,{wrap})
    for(const j of [0,-1]){
      grid(c,[inner.at(j),outer.at(j)],{wrap})
      if(!wrap)grid(c,[inner.map(row=>row.at(j)),outer.map(row=>row.at(j))])
    }
  }
  const gap=Math.min(.029,thickness*.23)
  stone(0,turn,0,dome?tau:length,radius+gap,R-gap,mortar)
  for(let i=0;i<rows;i++){
    const a=i*span+joint/(2*radius),b=(i+1)*span-joint/(2*radius)
    const extent=dome?tau:length,scale=dome?radius*Math.cos((a+b)/2):1
    const n=Math.max(dome?6:1,Math.round(extent*scale/bond)),offset=(i%2)*.5
    const d=joint/(2*scale)
    for(let j=0;j<n+(dome?0:offset);j++){
      const u=(dome?j-offset:Math.max(0,j-offset))*extent/n+d
      const v=Math.min(n,j+1-offset)*extent/n-d
      if(b<=a||v<=u)throw Error('Joint exceeds stone size')
      stone(a,b,u,v,radius,R,dressed(palette[(i+j)%palette.length]))
    }
  }
}

export function segmentedCoping(f,{path,span=.79,joint=.018,range=640,palette=ashlar,
    section=[[-.38,0],[.38,0],[.38,.086],[.354,.122],[.354,.176],[0,.273],[-.354,.176],[-.354,.122],[-.38,.086]]}){
  const {distances,length}=stations(path)
  const n=Math.max(1,Math.round(length/span)),run=length/n
  if(!(run>joint&&joint>=0))throw Error('Invalid coping length')
  // Keep one set of mitres through the entire run. A joint exactly
  // on a corner still follows the two sides of the bisector.
  const k=.87
  const rail=path.map(([x,y,z])=>[x,y+.009,z])
  const core=sweep(f,mortar,rail,section,{closed:true,scale:()=>k,range})
  const rings=core.map((ring,i)=>ring.map(p=>p.map((v,j)=>path[i][j]+(v-rail[i][j])/k)))
  function cut(d){
    let i=1
    while(distances[i]<d&&i<distances.length-1)i++
    const t=(d-distances[i-1])/(distances[i]-distances[i-1])
    return rings[i-1].map((p,j)=>p.map((v,l)=>v+t*(rings[i][j][l]-v)))
  }
  for(let i=0;i<n;i++){
    const a=i*run+(i?joint/2:0),b=(i+1)*run-(i+1<n?joint/2:0)
    const rows=[cut(a),...rings.filter((_,j)=>distances[j]>a&&distances[j]<b),cut(b)]
    loft(f,dressed(palette[i%palette.length]),rows,{smooth:false,caps:true,range})
  }
}

export function masonry(f,{style='arch',...spec}={}){
  switch(style){
    case 'arch':return jointedArch(f,spec)
    case 'lintel':return jointedArch(f,{rise:0,spring:2.54,...spec})
    case 'rustication':return rusticatedWall(f,{arris:.058,...spec})
    case 'quoins':
      f.box(-.23,1.75,-.321,2.61,3.5,.51,'#af9876')
      f.box(.82,1.75,-1.378,.51,3.5,1.605,'#af9876')
      return quoins(f,{x:1.15,...spec})
    case 'steps':return stoneSteps(f,spec)
    case 'vault':case 'dome':return shellCourses(f,{dome:style==='dome',...spec})
    case 'coping':
      f.box(0,1.125,-.35,4.18,2.25,.53,'#c8b390')
      return segmentedCoping(f,{path:[[-2.14,2.25,-.35],[2.14,2.25,-.35]],...spec})
    case 'coarse':case 'medium':case 'fine':return rusticatedWall(f,{scale:style,...spec})
    default:throw Error('Unknown masonry style '+style)
  }
}
