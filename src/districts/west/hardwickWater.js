import {hardwickStreams} from '../../survey/hardwick.js'
import {ford,fordHeight} from './hardwickLevels.js'
import {Color} from 'three'
import {mitres} from '../../survey/streetProfile.js'
import {run,groundLevel,sides} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {path} from '../../landscape/cover.js'
import {oak,freestone} from './hardwickRanges.js'

const water=new Color('#586b62'),silt=new Color('#504e35'),sod=new Color('#757748')
const bed={colour:'#4e5c52',height:0,priority:24}
const bank={colour:'#767344',height:.16,priority:11}

// Narrow arms missing from the valley water survey. Leave the global
// flood levels alone. Follow the sampled summer ground with a thin
// wetted bed and build up the banks. Run a solid barrier only between
// landings. A fourth number marks the clear part of a bridge.
function stream(rows){
  const normals=mitres(rows)
  for(let j=1;j<rows.length;j++){
    const [a,b,w,clear]=rows[j-1],[x,z,W]=rows[j]
    const f=run(a,b,x,z),draw=mouldings(f,380),n=Math.ceil(f.w/2.6)
    path([[a,b],[x,z]],(w+W)/2+1.82,bank)
    path([[a,b],[x,z]],(w+W)*.44,bed)
    if(!clear)f.obstacle(0,0,f.w,Math.max(.81,Math.min(w,W)-.48))
    const section=i=>{
      const u=(i-j+1)*f.w-f.w/2
      const [dx,dz]=normals[i]
      const l=(dx*(x-a)+dz*(z-b))/f.w
      return (d,h)=>[u+d*l,h,d]
    }
    const start=section(j-1),end=section(j)
    function slice(i){
      const t=i/n,r=(w+(W-w)*t)/2
      function point(d,h){
        const u=start(d,h)[0]*(1-t)+end(d,h)[0]*t
        return [u,groundLevel(f,u,d)+h,d]
      }
      const lip=clear?.04:.156+.032*Math.sin(i+a)
      return [point(-r-1.1,-.13),point(-r-.28,lip),point(-r,.035),
        point(0,.035),point(r,.035),point(r+.28,lip),point(r+1.1,-.13)]
    }
    let left=slice(0)
    for(let i=1;i<=n;i++){
      const right=slice(i)
      for(let k=0;k<6;k++)draw(k===2||k===3?water:k===1||k===4?silt:sod,
        left[k],left[k+1],right[k+1],right[k])
      left=right
    }
  }
}

// Timber footboards on bearers with the end boards bedded into the
// approaches. Only the stone crossing to the east uses valeDeck.
function footbridge(line,width=1.54,deck){
  const f=run(...line),a=f.w/2,n=Math.ceil(f.w/.247)
  path([line.slice(0,2),line.slice(2)],width+.35,{colour:'#a89173',height:0,priority:22})
  const y=x=>deck?deck(x)-f.datum:groundLevel(f,x,0)+.086
  for(let i=0;i<n;i++){
    const x=(i+.5)*f.w/n-a
    const tilt=Math.atan2(y(x+f.w/(2*n))-y(x-f.w/(2*n)),f.w/n)
    f.box(x,y(x)-.033,0,f.w/n-.008,.066,width,i%3?'#967e5d':'#8c795d',0,tilt)
  }
  const count=Math.ceil(f.w/2.04)
  for(const k of sides){
    const z=k*(width/2-.055)
    for(let i=0;i<=count;i++){
      const x=i*f.w/count-a
      f.box(x,y(x)+.339,z,.103,1.36,.119,oak)
      if(i===count)break
      const u=x+f.w/count
      for(const h of [.54,.958])f.beam(x,y(x)+h,z,u,y(u)+h,z,.083,oak)
      f.beam(x,y(x)-.106,z,u,y(u)-.106,z,.146,oak)
      f.obstacle((x+u)/2,z,u-x,.103)
    }
    f.box(k*a,y(k*a)-.134,0,.37,.268,width+.25,freestone)
  }
  // Inferred paired piles under the change of grade and midstream.
  if(deck)for(const x of [-5.85,0,5.85]){
    const top=y(x)-.177
    f.box(x,top-.083,0,.218,.166,width+.08,oak)
    for(const k of sides){
      const z=k*(width/2-.18)
      f.box(x,top-1.22,z,.186,2.16,.186,oak)
      f.beam(x+.139,top-.18,z,x+.139,top-1.41,-z,.088,oak)
    }
  }
}

export function hardwickWater(){
  footbridge(ford,1.72,fordHeight)
  for(const rows of hardwickStreams)stream(rows)
  footbridge([-13678.55,-96.83,-13670.3,-106.7])
  footbridge([-13095,406.42,-13095.71,397.76])
  footbridge([-13113,324,-13100,340])
  footbridge([-13025.9,395.2,-13027.11,410.13])
  footbridge([-13004,400.5,-12988,398.1])
  footbridge([-12545,1052,-12534,1047])
  path([[-13095,407],[-13096,395],[-13090,379],[-13088,361],[-13100,340],
    [-13113,324],[-13129,288],[-13131,234],[-13053,109]],1.28)
  path([[-13062,462.6],[-13062.24,452.15],[-13059.22,444.21],[-13057,435],
    [-13027.24,411.5],[-13025.81,393.95],[-13020,395],[-13004,400.5],
    [-12988,398.1],[-12965,389]],1.16)
  path([[-12559,1059],[-12545,1052],[-12534,1047],[-12526,1043]],1.22)
}
