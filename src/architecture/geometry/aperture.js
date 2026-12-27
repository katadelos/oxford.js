import {ShapeUtils,Vector2} from 'three'
import {arc,combine,line,regions} from './sketch.js'

// Cut a round opening through adjoining straight-sided panels in one plane.
// Keep the analytic cuts until *all* the joints are known. Marks, in rising
// radians from +x towards the second coordinate, reserve seats for other work
// such as the starts of treads. Neither input repeats the closing station.
export function roundAperture(panels,{centre,radius,marks=[0],tolerance=.003}){
  if(!Array.isArray(centre)||centre.length!==2||!centre.every(Number.isFinite)||
    !Number.isFinite(radius)||!Number.isFinite(tolerance)||!(radius>0&&tolerance>0))
    throw Error('Expected a finite aperture centre and positive radius and tolerance')
  const start=marks[0],end=start+2*Math.PI,eps=1e-8/radius
  if(!marks.length||marks.some((a,i)=>!Number.isFinite(a)||end-a<=eps||i&&a-marks[i-1]<=eps))
    throw Error('Expected ordered aperture marks within one turn')
  const opening=[[arc(centre,radius,start)]],cuts=[...marks,end]
  const pieces=panels.map(panel=>{
    if(panel.length<3)throw Error('Aperture panel needs at least three corners')
    const edges=panel.map((p,i)=>line(p,panel[(i+1)%panel.length]))
    const loops=combine([edges],opening,'difference')
    for(const path of loops)for(const e of path)if(!e.d)cuts.push(e.start,e.start+e.sweep)
    return regions(loops)
  })

  // Both flanks of a joint can report the same angle to within a few ulps.
  // Retain their addresses even when they resolve to the same rim vertex.
  const step=Math.min(Math.PI/2,4*Math.asin(Math.sqrt(Math.min(1,tolerance/(2*radius)))))
  const angles=[],index=new Map()
  cuts.sort((a,b)=>a-b)
  for(let i=0;i<cuts.length-1;i++){
    const a=cuts[i],span=cuts[i+1]-a
    index.set(a,angles.length)
    if(span<=eps)continue
    const n=Math.ceil(span/step)
    if(!Number.isSafeInteger(n))throw Error('Aperture tolerance too small')
    for(let j=0;j<n;j++)angles.push(a+span*j/n)
  }
  index.set(cuts.at(-1),angles.length)
  const rim=angles.map(a=>[centre[0]+radius*Math.cos(a),centre[1]+radius*Math.sin(a)])
  const spans=marks.map((a,i)=>{
    const last=index.get(marks[i+1]??end)
    return [...angles.slice(index.get(a),last),angles[last%angles.length]]
  })
  // The remaining material lies to the left, so each cut edge runs
  // clockwise. The following straight edge starts on its last station.
  function contour(path){
    const points=[]
    for(const [i,e] of path.entries()){
      const prev=path.at(i-1)
      if(e.d)points.push(prev.d?e.a:rim[index.get(prev.start+prev.sweep)%rim.length])
      else for(let j=index.get(e.start);j>index.get(e.start+e.sweep);j--)points.push(rim[j%rim.length])
    }
    return points
  }
  function triangles({outline,holes}){
    const outer=contour(outline),inner=holes.map(contour),points=[outer,...inner].flat()
    const loop=row=>row.map(p=>new Vector2(...p))
    return ShapeUtils.triangulateShape(loop(outer),inner.map(loop)).map(ids=>ids.map(i=>points[i]))
  }
  return {panels:pieces.map(parts=>parts.flatMap(triangles)),rim,spans}
}
