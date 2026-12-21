// The source viewer can collect finished flag rectangles for pavement review.
// Leave the collector unset during normal construction.
export let recordFlag
export function collectFlags(callback){recordFlag=callback}

// Hand-laid strips enter the same spatial index as generated flags.
// Collect them while the districts are built, before plotscape runs.
export const laidFlags=[]
export function layFlag(x,z,yaw,length,width,side,line){
  laidFlags.push([x,z,Math.cos(yaw),Math.sin(yaw),length/2+.01,width/2,side])
  recordFlag?.(x,z,yaw,length,width,side,line)
}

// Easting, southing, carriageway width and clear footways (including kerb)
// on the left and right looking along the line. Keep the enclosing width
// for spatial indexing. Each cross-section is perpendicular to the street.
export function profiledStreet(rows,stone){
  const line=rows.map(([a,b])=>[a,b])
  const sections=rows.map(([, ,width,left,right])=>({width,left,right}))
  return [line,Math.max(...sections.map(s=>s.width)),stone,sections]
}

// Intersect the two parallel offsets at each bend. Limit the mitre on
// acute turns so a pavement cannot extend through the opposite frontage.
export function mitres(line){
  const normals=line.slice(1).map(([x,z],i)=>{
    const dx=x-line[i][0],dz=z-line[i][1],length=Math.hypot(dx,dz)
    return [-dz/length,dx/length]
  })
  return line.map((p,i)=>{
    const [a,b]=normals[i-1]??normals[0],[c,d]=normals[i]??normals.at(-1)
    const scale=1/Math.max(.85,1+a*c+b*d)
    return [(a+c)*scale,(b+d)*scale]
  })
}

// Use the same offset polygon for the terrain paint and the infill mask.
// Ordinary streets need only one canvas stroke.
export function drawStreet(g,[line,width,,sections],scale,margin){
  g.beginPath()
  if(!sections){
    g.lineWidth=width*scale+margin*2
    for(const [x,z] of line)g.lineTo(x,z)
    g.stroke()
    return
  }
  const offsets=mitres(line)
  for(const side of [-1,1])for(let j=0;j<line.length;j++){
    const i=side<0?j:line.length-1-j
    const [x,z]=line[i],[dx,dz]=offsets[i]
    const r=side*(sections[i].width*scale/2+margin)
    g.lineTo(x+r*dx,z+r*dz)
  }
  g.closePath()
  g.fillStyle=g.strokeStyle
  g.fill()
}
