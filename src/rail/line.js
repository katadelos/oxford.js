import {world} from '../survey/southRoads.js'

// OS 25-inch mosaic (Jericho, Osney, Grandpont and wide plates). The
// platform straight is the datum for both the track and the buildings.
// Easting, southing, formation height relative to 64 m. EA composite DTM
// cross-sections at 50 m intervals, 1 m grid from -1000 through 2200,
// 5 m beyond. Interpolate across bridges, station rebuilds and the modern
// Hinksey yard. Historic gradients and the ends beyond the plate are inferred.
export const centre=b=>-571.6+.196*b
export const railLevel=-4.54,railHead=.256
const haltSlope=Math.tan(.526),halt=b=>336.6+haltSlope*(b-1949)
const axis=[
  [-1090,-2460,-5.36],[-1016,-2300,-5.39],[-934,-2100,-5.41],
  [-877,-1900,-5.48],[-840,-1750,-5.51],[-794,-1500,-5.57],
  [-768,-1340,-5.61],[-741,-1130,-5.66],[-720,-950,-5.71],
  [-713,-840,-5.69],[-706,-700,-5.66],[-695,-575,-5.63],
  [-678,-455,-5.6],[-654,-350,-5.46],[-627,-250,-5.14],
  [-606,-160,-4.73],[centre(-100),-100,railLevel,.196],
  [centre(270),270,railLevel,.196],[-497,360,-4.98],[-473,460,-5.56],
  [-448,570,-5.85],[-424,650,-5.8],[-382,750,-5.47],
  [-334.2,832,-5.24,.7],[-302,878,-5.23,.7],[-269.8,924,-5.28,.7],
  [-211,1021,-5.79],[-148,1139,-6.35],[-82,1245,-6.83],
  [2,1385,-7.12],[42,1450,-7.25],[118,1589,-7.4],[226,1777,-7.47],
  [halt(1890),1890,-7.52,haltSlope],[halt(2000),2000,-7.52,haltSlope],
  [439,2130,-7.67],[505,2250,-7.68],[581,2420,-7.29],
  [650,2600,-7.69],[713,2740,-7.94],[797,2900,-8.07],[890,3050,-8.13]
]

// Cubic Hermite between survey sections, with common tangents through
// each knot. Zero vertical slope at crests and at either end of a level.
function alignment(points){
  const slopes=points.map(([,,h,tangent],i)=>{
    const p=points[Math.max(i-1,0)],q=points[Math.min(i+1,points.length-1)]
    const dx=tangent??(q[0]-p[0])/(q[1]-p[1])
    return [dx,(h-p[2])*(q[2]-h)>0?(q[2]-p[2])/(q[1]-p[1]):0]
  })
  return b=>{
    let i=0
    while(i<points.length-2&&b>points[i+1][1])i++
    const [x,z,y]=points[i],[X,Z,Y]=points[i+1],d=Z-z,t=(b-z)/d
    const [dx,dy]=slopes[i],[DX,DY]=slopes[i+1]
    const blend=t*t*(3-2*t),p=d*t*(1-t)**2,q=d*t*t*(t-1)
    const slope=(X-x)*6*t*(1-t)/d+dx*(1-t)*(1-3*t)+DX*t*(3*t-2)
    return {x:x+(X-x)*blend+p*dx+q*DX,y:y+(Y-y)*blend+p*dy+q*DY,slope}
  }
}
export const formation=alignment(axis)
const north=axis[0][1],south=axis.at(-1)[1]
export const branch=alignment([
  [-1056,north,-5.36],[-996,-2300,-5.39],[-916,-2100,-5.41],
  [-860,-1900,-5.48],[-823,-1750,-5.51],[-777,-1500,-5.57],
  [-750,-1340,-5.61],[-723,-1130,-5.66],[-698,-948,-5.71]
])

// Keep field boundaries and randomly placed trees outside the cuttings.
export function onRailway(a,b){
  if(b<north||b>south||a< -1110||a>920)return false
  const {x,slope}=formation(b)
  return Math.abs(a-x)<(b<950?13:10)*Math.hypot(1,slope)||
    b< -948&&Math.abs(a-branch(b).x-1.85)<10
}

// Four roads through Oxford, three across the Isis, two by Hinksey.
// Ease the running lines onto the centres of the surviving pair.
function ease(b,start,end){
  const t=Math.max(0,Math.min(1,(b-start)/(end-start)))
  return t*t*(3-2*t)
}
function road(offset,start,end,path=formation){
  const points=[]
  for(let b=start;b<=end;b+=2){
    const {x,y,slope}=path(b),u=offset(b)/Math.hypot(1,slope)
    points.push([x+u,b-u*slope,y])
  }
  return points
}
const west=b=>-5.55+1.85*(ease(b,670,824)+ease(b,945,1110))
const down=road(west,north,south)
export const mainLines=[
  down,road(b=>west(b)+3.7,north,south),road(b=>west(b)+7.4,north,940),
  road(b=>west(b)+11.1-3.7*ease(b,690,788),north,788),
  road(()=>0,north,-948,branch),road(b=>3.7*(1-ease(b,-1040,-948)),north,-948,branch)
]

// Signed chainage in metres along the very same chords used for the
// running rails. Zero is opposite the middle of the Down platform.
const route=down.map(([a,b,h])=>{
  const [x,z]=world(a,b)
  return {x,z,y:h+railHead}
})
const lengths=[0]
for(let i=1;i<route.length;i++){
  const p=route[i-1],q=route[i]
  lengths.push(lengths[i-1]+Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y))
}
const origin=lengths[-north/2]+103
export const northEnd=-origin,southEnd=lengths.at(-1)-origin
export function sample(distance){
  const s=Math.max(0,Math.min(lengths.at(-1),origin+distance))
  let i=0,j=lengths.length-1
  while(j-i>1){
    const mid=(i+j)>>1
    if(s<lengths[mid])j=mid
    else i=mid
  }
  const p=route[i],q=route[j],t=(s-lengths[i])/(lengths[j]-lengths[i])
  return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t}
}
