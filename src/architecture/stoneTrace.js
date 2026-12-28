import {ShapeUtils,Vector2} from 'three'
import {profiles} from '../core/inspection.js'

// A trace is a closed list of [x,y] points, without a duplicate endpoint.
// Triangulate just the exposed plane. Matched contours at successive
// depths give a straight reveal or a chamfer, including at sharp cusps.
export function stoneTrace(quad){
  function plane(colour,z,outline,holes=[]){
    if(!Number.isFinite(z)||outline.length<3)throw Error('Invalid stone plane')
    quad.profile?.(colour)
    profiles?.checkFace(outline,holes,quad,z)
    const points=[outline,...holes].flat().map(([x,y])=>[x,y,z])
    const loop=path=>path.map(([x,y])=>new Vector2(x,y))
    for(const [a,b,c] of ShapeUtils.triangulateShape(loop(outline),holes.map(loop)))
      quad(colour,points[a],points[b],points[c])
  }
  function bevel(colour,front,z,back,depth){
    quad.profile?.(colour)
    profiles?.checkBevel(front,back,z,depth,quad)
    if(front.length<3||front.length!==back.length||!Number.isFinite(z+depth))
      throw Error('A stone bevel needs matching contours and finite depths')
    for(let i=0;i<front.length;i++){
      const j=(i+1)%front.length
      quad(colour,[...front[i],z],[...front[j],z],[...back[j],depth],[...back[i],depth])
    }
  }
  return {plane,bevel}
}

// Inset the opening along the normals of its edges. A scale about the
// centre would flatten the bevel along a jamb or reverse it inside a
// re-entrant cusp. Clip each mitre before it uses half a short edge.
// Keep one point per vertex for the matching bevel and reveal strips.
export function insetContour(path,width){
  const n=path.length
  let area=0
  const edges=path.map(([x,y],i)=>{
    const [a,b]=path[(i+1)%n],length=Math.hypot(a-x,b-y)
    area+=x*b-y*a
    return [(a-x)/length,(b-y)/length,length]
  })
  const winding=Math.sign(area)
  return path.map(([x,y],i)=>{
    const [a,b,l]=edges[(i+n-1)%n],[u,v,m]=edges[i]
    const turn=Math.abs(a*v-b*u)
    const scale=winding*Math.min(width/Math.max(.32,1+a*u+b*v),
      .45*Math.min(l,m)/Math.max(.001,turn))
    return [x-(b+v)*scale,y+(a+u)*scale]
  })
}
