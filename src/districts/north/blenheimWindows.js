import {Color,Vector3} from 'three'
import {material} from '../../architecture/materials.js'
import {mouldings,patch} from '../../architecture/nearby.js'
import {section} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {wallInfill} from '../../architecture/gable.js'
import {sill} from '../../architecture/classical/portico.js'
import {arc,line,offset,point,sample,trim,combine} from '../../architecture/geometry/sketch.js'

// Blenheim c.1912. Surviving south front and Water Terraces photographs
// (Wikimedia Commons, October 2016). Four panes across the main sashes,
// a small arch and two rays in the head, plain jambs on the rusticated
// towers. The section depths, joints and oculus bars are interpretations.
const stone=new Color('#d6c197'),key=new Color('#dfcda9'),paint=new Color('#ece5d1')
const pane=new Color('#46565b'),glass=material('glass','#46565b'),trimPaint=material('paint','#ece5d1')
const pi=Math.PI

// Cut the circle or semicircle from the rectangular wall leaf. The four
// tangent points separate the spandrels. Reuse the identical curve samples
// for the inner lining and glass so the thin margin cannot leak daylight.
function roundCut(f,wall,head,depth){
  const {vertices,pose}=wallInfill(f,wall),v=new Vector3()
  const infill=stoneTrace((_,...triangle)=>{
    for(const p of triangle)v.fromArray(p).applyMatrix4(pose).toArray(vertices,vertices.length)
  })
  const {centre:[x,y],radius:r}=head
  const corners=[[x-r,y],[x+r,y],[x+r,y+r],[x-r,y+r]]
  if(head.sweep>pi)corners.splice(0,2,[x-r,y-r],[x+r,y-r])
  const frame=corners.map((p,i)=>line(p,corners[(i+1)%4]))
  const cut=head.sweep>pi?[head]:[head,line(head.b,head.a)]
  for(const path of combine([frame],[cut],'difference'))
    infill.plane(wall,0,sample(path,.006))
  const rim=sample(head.sweep>pi?[0,1,2,3].map(i=>trim(head,i/4,(i+1)/4)):
    [trim(head,0,.5),trim(head,.5,1)],.006)
  stoneTrace(glassFaces(f,1600)).plane(pane,depth,rim)
  return rim
}

// Share every curved station, splitting normals only at the profile's
// corners. One closed strip for the thin painted ring is sufficient.
function turning(f,curve,rim,colour,profile,range=640){
  const [x,y]=curve.centre,draw=patch(f,range)
  const rows=profile.map(([d,z])=>rim.map(([u,v])=>
    [u+(x-u)*d/curve.radius,v+(y-v)*d/curve.radius,z]))
  for(let i=1;i<rows.length;i++)
    draw(colour,[rows[i-1],rows[i]],{wrap:curve.sweep>pi})
}

// Keep the hub and its radial glazing bars in the same batch and detail
// band. On touch the shortest bars would drop out as individual beams.
function bead(f,curve,edge,depth,stations){
  turning(f,curve,sample([curve],.005),paint,[[-.016,-.069],[.016,-.069],[.016,depth]],380)
  const draw=mouldings(f,380)
  for(const t of stations){
    section([point(curve,t),point(edge,t)],[[-.016,depth],[-.016,-.07],[.016,-.07],[.016,depth]],
      (...p)=>draw(paint,...p))
  }
}

function headKey(draw,head,tall){
  const [x,y]=head.centre,r=head.radius,half=tall?.269:.184
  const a=Math.atan2(half,r)*.73
  const lip=arc(head.centre,r,pi/2+a,-2*a)
  const top=y+r+(tall?.69:.316)
  const cut=[...sample([lip],.002),[x+half,top],[x-half,top]]
  const trace=stoneTrace(draw)
  trace.plane(key,.147,cut)
  trace.bevel(stone,cut,.147,cut,-.007)
}

function fan(f,wall,x,y,r,depth,tower){
  const head=arc([x,y],r,0,pi)
  const rim=roundCut(f,wall,head,depth),draw=mouldings(f,640)
  // The masonry reveal ends on the timber lining. Keep the outer face
  // narrow where the rusticated tower courses run into the arch.
  turning(f,head,rim,stone,[[0,-.067],[0,.028],[-.026,.045],[-(tower?.058:.125),.045],
    [-(tower?.058:.125),-.007]])
  turning(f,head,rim,paint,[[.045,depth],[.045,-.041],[0,-.041]])
  bead(f,offset(head,r*.58),offset(head,.038),depth,[.25,.75])
  headKey(draw,head,tower)
}

// y and h describe the sliding leaves. The survey and the masonry cut
// include the fixed semicircular light above the meeting of the jambs.
export function palaceWindow(f,x,y,w,h,round=false,id,style){
  const r=w/2,rise=round?r:0,tower=style==='tower'
  const lights=w>2.3?6:w>1.28?4:3,rows=h<2.2?4:h>4.3?8:6
  f.opening({id,x,y:y+rise/2,width:w,height:h+rise,kind:round?'fan':'sash',
    lights,rows,glass,trim:trimPaint,sill:false},(item,wall)=>{
    f.box(x,y,0,w,h,.06,{window:{...item,y,height:h,kind:'sash',rise:0,record:f.describe&&item}})
    if(round)fan(f,wall,x,y+h/2,r,item.depth,tower)
  })
  const bottom=y-h/2,top=y+h/2,draw=mouldings(f,380)
  if(!tower){
    const path=[[x-r,bottom],[x-r,top]]
    if(!round)path.push([x+r,top],[x+r,bottom])
    const profile=[[0,-.023],[0,.028],[.026,.045],[.125,.045],[.125,-.007]]
    section(path,profile,(...p)=>draw(stone,...p))
    if(round)section([[x+r,top],[x+r,bottom]],profile,(...p)=>draw(stone,...p))
  }
  sill(f,{x,y:bottom,width:w+.36,height:.14,projection:.171,colour:stone,returns:.061})
}

export function palaceOculus(f,x,y,r,id){
  f.opening({id,kind:'fixed',x,y,width:2*r,height:2*r,lights:1,rows:1,
    glass,trim:trimPaint,sill:false,shape:'circle'},({depth},wall)=>{
    const circle=arc([x,y],r,0),rim=roundCut(f,wall,circle,depth)
    turning(f,circle,rim,stone,[[0,depth],[0,.055],[-.022,.087],[-.093,.087],
      [-.121,.06],[-.121,-.012]])
    bead(f,offset(circle,r*.63),circle,depth,[0,1/6,2/6,.5,4/6,5/6])
  })
}
