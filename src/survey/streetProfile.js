import {recorder} from '../core/inspection.js'

// The source viewer can collect finished flag rectangles for pavement review.
// Leave the collector unset during normal construction.
export let recordFlag
export function collectFlags(callback){recordFlag=callback}

// Hand-laid strips enter the same spatial index as generated flags.
// Collect them while the districts are built, before plotscape runs.
export const laidFlags=[]
export function layFlag(x,z,yaw,length,width,side,line,rise=.09,back=rise,raised=false){
  laidFlags.push([x,z,Math.cos(yaw),Math.sin(yaw),length/2+.01,width/2,side,rise,back])
  recordFlag?.(x,z,yaw,length,width,side,line,raised,rise,back)
}

// Easting, southing, carriageway width and clear footways (including kerb)
// on the left and right looking along the line. Keep the enclosing width
// for spatial indexing. Where the sheet distinguishes public flags from
// a private setback, specify the boundary on that side of the street.
export function profiledStreet(rows,stone,boundary){
  const line=rows.map(([a,b])=>[a,b])
  const sections=rows.map(([a,b,width,left,right])=>({width,left,right,
    boundary:typeof boundary==='function'?boundary(a,b):boundary}))
  recorder?.mark(line)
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

// Replace one side between two survey stations with paired [threshold,
// kerb] points in street order. An omitted end meets the street profile.
// Two streets can share the same end pair at a corner. Listed carriage
// entries lower a traced kerb without interrupting the pavement.
export function frontagePavement([line,,,sections],side,from,to,pairs,entries){
  const first=line.findIndex(([x,z])=>x===from[0]&&z===from[1])
  const last=line.findIndex(([x,z])=>x===to[0]&&z===to[1])
  if(!sections||pairs.length<2||first<0||last<=first||!['left','right'].includes(side))throw Error('Invalid pavement run')
  const offsets=mitres(line),sign=side==='left'?-1:1
  function join(i){
    const r=sections[i].width/2
    return [r+sections[i][side],r].map(d=>line[i].map((v,j)=>v+sign*d*offsets[i][j]))
  }
  const points=pairs.slice()
  if(!points[0])points[0]=join(first)
  if(!points.at(-1))points[points.length-1]=join(last)
  // A kerb may turn between two straight shop jambs, or vice versa.
  // Interpolate the unmarked edge by distance along the traced one.
  for(const side of [0,1]){
    let start=0
    for(let end=1;end<points.length;end++){
      if(!points[end][side])continue
      if(end>start+1){
        const at=[0]
        for(let i=start+1;i<=end;i++){
          const [x,z]=points[i-1][1-side],[a,b]=points[i][1-side]
          at.push(at.at(-1)+Math.hypot(x-a,z-b))
        }
        for(let i=start+1;i<end;i++){
          points[i]=points[i].slice()
          points[i][side]=points[start][side].map((v,j)=>v+(points[end][side][j]-v)*at[i-start]/at.at(-1))
        }
      }
      start=end
    }
  }
  const run={points,first,last,crossings:entries?.map(([path])=>path)}
  for(let i=first;i<last;i++){
    const walks=sections[i].pavements??={}
    if(walks[side])throw Error('Overlapping pavement runs')
    walks[side]=run
  }
}
