import * as T from 'three'
import {fabric} from './materials.js'
import {mouldings} from './nearby.js'
import {sides} from './range.js'

// Section across the stream. Each arch uses two circular segments,
// with a common centre for a plain segmental arch. A small positive
// crownSlope gives the two halves separate centres and a pointed head.
function intrados({x,span,spring,rise,crownSlope=0,stones}){
  const half=span/2,drop=(half*half+rise*rise)/(2*(rise-crownSlope*half))
  const offset=drop*crownSlope,radius=Math.hypot(drop,offset)
  const top=Math.atan(crownSlope),bottom=Math.atan2(half+offset,drop-rise)
  const points=[]
  for(let i=0;i<=stones;i++){
    const u=2*i/stones-1,angle=top+Math.abs(u)*(bottom-top)
    const dx=Math.sin(angle)*Math.sign(u),dy=Math.cos(angle)
    points.push([x+radius*dx-Math.sign(u)*offset,spring+rise-drop+radius*dy,
      dx,u?dy:1])
  }
  return points
}

// Sweep individual voussoirs on both faces from the same points as
// the barrel. Leave a narrow joint between adjacent stones.
function ring(quad,points,z,thickness,paint){
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i]
    const shade=paint[i%paint.length],gap=.006/Math.hypot(q[0]-p[0],q[1]-p[1])
    const front=z+Math.sign(z)*.088
    const edge=(a,b,d)=>[a[0]+(b[0]-a[0])*gap+d*a[2],a[1]+(b[1]-a[1])*gap+d*a[3]]
    const corners=[edge(p,q,0),edge(q,p,0),edge(q,p,thickness),edge(p,q,thickness)]
    quad(shade,...corners.map(c=>[...c,front]))
    for(let j=0;j<4;j++){
      const a=corners[j],b=corners[(j+1)%4]
      quad(shade,[...a,z],[...b,z],[...b,front],[...a,front])
    }
  }
}

// All heights relative to the site. One extruded masonry profile
// includes the open soffits, piers and abutments up to the road bed.
export function stoneBridge(f,{length,width,base,bed,wall,arches,ringWidth,dress}){
  const section=new T.Shape(),quad=mouldings(f),paint=dress.map(c=>new T.Color(c))
  section.moveTo(-length/2,base)
  for(const arch of arches){
    const points=intrados(arch)
    section.lineTo(points[0][0],base)
    for(const [x,y] of points)section.lineTo(x,y)
    section.lineTo(points.at(-1)[0],base)
    for(const k of sides)ring(quad,points,k*width/2,ringWidth,paint)
  }
  section.lineTo(length/2,base)
  const steps=Math.ceil(length)
  for(let i=steps;i>=0;i--){
    const x=length*(i/steps-.5)
    section.lineTo(x,bed(x))
  }
  section.closePath()
  const body=new T.ExtrudeGeometry(section,{depth:width,bevelEnabled:false})
  body.translate(0,0,-width/2)
  // The barrel receives little skylight even with shadows disabled.
  // Leave the spandrels and upper bed at the full limestone tint.
  const normals=body.attributes.normal
  const shade=new Float32Array(normals.count*3)
  for(let i=0;i<normals.count;i++){
    const light=normals.getY(i)<-.01?.34:1
    shade.fill(light,3*i,3*i+3)
  }
  body.setAttribute('color',new T.BufferAttribute(shade,3))
  const stone=fabric(wall.role,true),finish=stone.clone()
  finish.defines={...stone.defines}
  finish.vertexColors=true
  const mesh=new T.InstancedMesh(body,finish,1)
  mesh.setColorAt(0,new T.Color(wall.tint))
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}
