import {Color} from 'three'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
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

// Plot 24. The F.B. immediately below the ford is set across the
// existing eight-metre channel. The two timber landings climb to
// 0.94 m over the interpolated summer level at SP 36992 06849.
const ford=[-14016,-345.23,-13999,-353.59],span=Math.hypot(17,8.36)
const c=17/span,s=-8.36/span
function fordHeight(x){
  const t=Math.max(0,(Math.abs(x)-5.85)/(span/2-5.85))
  if(!t)return 11.2
  const end=Math.sign(x)*span/2
  const y=heightAt(...world(-14007.5+c*end,-349.41+s*end))
  return 11.2+(y+.056-11.2)*t
}
export function hardwickDeck(a,b){
  if(a< -14017||a> -13998||b< -355||b> -344)return null
  const u=a+14007.5,v=b+349.41,x=c*u+s*v
  return Math.abs(x)<=span/2&&Math.abs(c*v-s*u)<.86?fordHeight(x):null
}

export function hardwickWater(){
  footbridge(ford,1.72,fordHeight)
  // OS 22, F.B. and split at the Fish House. Main river already
  // represented at the ford. The angle at Berryham carries the drain
  // between 61 and 62. OS flow arrow NE below the South Lodge well.
  stream([[-13471,323,1.32],[-13467,318,1.67],[-13465.6,312,1.72],[-13451,298,1.66],
    [-13444,290,1.76],[-13425,263,1.91],[-13410,245,1.82],[-13385,218,1.83],
    [-13363,195,1.91],[-13334,165,2.01],[-13330,163,2.26]])
  stream([[-13995,-385,6],[-13972,-382,7],[-13943,-370,7],[-13941,-359,7],
    [-13888,-356,9],[-13877,-345,10],[-13876,-332,11],[-13889,-298,9],
    [-13886,-265,8],[-13874,-252,9],[-13838,-262,10],[-13825,-254,11],
    [-13787,-192,9],[-13787,-167,9],[-13781,-158,10],[-13705,-121,11],
    [-13687,-111,10],[-13677,-104,9,1],[-13671,-100,9],[-13660,-87,10],
    [-13626,-74,12]])
  stream([[-13705,-121,5],[-13686,-118,6],[-13669,-131,5],[-13661,-131,4],
    [-13658,-121,3.7],[-13656.25,-110,3.7],[-13650,-93,5],[-13626,-74,12],
    [-13594,-61,10],[-13561,-38,10],[-13522,-24,10],[-13479,18,10],
    [-13451,24,9],[-13416,28,9],[-13404,44,10],[-13393,80,9],
    [-13352,82,10],[-13337,114,9],[-13310,129,7],[-13303,144,9],[-13330,164,11],
    [-13317,174,9],[-13283,166,6],[-13258,164,6],[-13230,175,7],[-13208,135,6],
    // SP3706. Separate head and tail west of the orchard. Set the
    // narrow part of the race from the axle and two inner mill walls.
    [-13198,145,6],[-13194,185,6.2],[-13181,217,6.4],[-13211,248,7],
    [-13202,267,7],[-13217,286,6],[-13205,306,7],[-13169,329,9],
    [-13143,352,12],[-13138,369,13],[-13121,385,10],[-13112,395,7],
    [-13103.25,399.5,3.02],[-13098.1,400.62,3.02,1],[-13092.3,403.72,5.69],[-13088,406,12],
    [-13076,407,15],[-13061,401,9],[-13029,403,8,1],[-13024,403.5,8],[-12997,407,7.7]])
  stream([[-13202,267,5],[-13183,262,5],[-13169,281,6],[-13146,305,5],
    [-13128,334,5],[-13116,335,5,1],[-13105,333,6],[-13082,311,7],
    [-13063,329,7],[-13059,359,7],[-13034,381,8],[-13006,389,9],
    [-13000,396,8,1],[-12993,406,8],[-12959,419,10],[-12932,430,10],
    [-12886,461,10],[-12858,477,9],[-12813,452,9],[-12781,457,8],[-12765,427,7],
    [-12736,450,7],[-12713,506,6],[-12712,579,5],[-12710,591,4]])
  stream([[-12709,606,4],[-12674,718,5],[-12606,889,5],[-12542,1045,5,1],
    [-12538,1054,5],[-12499,1154,5],[-12474,1227,4],[-12467,1234,4]])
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
