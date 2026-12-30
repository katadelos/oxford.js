import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {panel} from '../../architecture/craft/oak.js'
import {arch,depth,trim,bed,stone,openingRing} from './clarendonWindows.js'
import {landing,going,risers,split,stairWidth,southLip,southRise,tread} from './broadLevels.js'

export const throat=1.38,spring=3.77
const flags=['#b7aa95','#bdb09a','#b9ad98','#c4b69e'],joint='#887960'
const head=landing-33.4,south=33.4-southLip
function flagsAt(f,y,l,r,a,b,rows,columns){
  const d=(b-a)/rows,w=(r-l)/columns
  f.box((l+r)/2,y-.262,(a+b)/2,r-l,.514,b-a,joint)
  for(let j=0;j<rows;j++)for(let i=0;i<columns+(j%2);i++){
    const u=Math.max(l,l+w*(i-.5*(j%2))),v=Math.min(r,l+w*(i+1-.5*(j%2)))
    f.box((u+v)/2,y-.048,a+d*(j+.5),v-u-.007,.096,d-.007,flags[(i+3*j)%4])
  }
}

function steps(f,y,from,w){
  const count=Math.ceil(2*w/1.42)
  const nose=[[0,-.206],[going-.019,-.206],[going-.019,-.057],
    [going-.012,-.044],[going+.003,-.044],[going+.013,-.039],
    [going+.018,-.027],[going+.018,-.012],[going+.011,-.004],[going-.002,0],[0,0]]
  f.box(0,y-.525,from+going/2,2*w-.024,1.037,going-.046,joint)
  for(let j=0;j<count;j++){
    const a=w*(2*j/count-1),b=w*((2*j+2)/count-1)
    course(f,reliefColour(flags[j%4],'ashlar'),[[a+.0025,y,from],[b-.0025,y,from]],nose)
  }
}

export function approach(wing,floor,ground){
  flagsAt(wing,0,-throat,throat,-depth,south,19,3)
  flagsAt(wing,0,-stairWidth(0),stairWidth(0),-head,-depth,5,12)
  const front=face(wing,0,0,pi)
  for(let i=0;i<risers;i++){
    const level=tread(i),w=stairWidth(i),station=head+i*going
    steps(front,level-floor,station,w)
    // Return the lower steps around both sides of the plinths.
    if(i>split){
      const lo=stairWidth(i-1)
      for(const k of sides)wing.box(k*(lo+w)/2,level-floor-.371,-(head+station)/2,
        w-lo-.005,.742,station-head,flags[i%4])
    }
    for(const k of sides)if(level-ground(k*w,-33.4-station-going/2)>.22)
      wing.obstacle(k*w,-station-going/2,.012,going)
  }
  steps(wing,-southRise,south,throat)
  steps(wing,-2*southRise,south+going,throat)
}

// From the court the soffit shows groins returning to thin pilasters
// and an impost running uninterrupted through the walk. The cross
// barrels and office doors are set out symmetrically by interpretation.
function office(f){
  const leaf=material('wood','#513826'),brass=material('brass','#a57d40')
  f.box(0,1.454,.027,1.864,2.928,.056,leaf)
  for(const k of sides){
    f.box(k*.886,1.453,.092,.116,2.908,.094,leaf)
    for(const [b,h] of [[.105,.657],[.782,.363],[1.172,1.49]])
      panel(placed(f,k*.402,.09,0,b),{width:.789,height:h,colour:leaf})
    f.box(k*.081,1.044,.162,.062,.175,.013,brass)
    f.ball(k*.081,1.053,.207,.039,.039,.049,brass)
    f.cyl(k*.081,1.016,.179,.011,.008,.028,brass,8,0,pi/2)
  }
  course(f,reliefColour(leaf),[[-.977,2.687,0],[.977,2.687,0]],
    profile(0,0).projection(.145).fillet(.136).ovolo(.038,.036).fillet(.049).points)
}

export function passage(wing){
  const plaster=material('render','#ded3bc'),pale=reliefColour(plaster)
  const path=arch(0,spring,throat,throat,40),bay=4.08
  const quad=mouldings(wing,1600)
  const a=throat,cap=depth-1.5*bay
  for(const k of sides){
    const end=face(wing,0,k*depth,k>0?0:pi)
    openingRing(end,spring,a)
    const f=face(wing,k*a,0,-k*pi/2)
    f.box(0,spring/2,-.16,2*depth,spring,.32,plaster)
    f.box(0,.127,.021,2*depth,.254,.048,'#524538')
    for(const y of [.267,.914])course(f,pale,[[-depth,y,0],[depth,y,0]],
      profile(0,0).projection(.043).fillet(.027).ovolo(.016,.023).fillet(.011).points)
    course(f,stone,[[-depth,spring-.212,0],[depth,spring-.212,0]],
      profile(0,0).projection(.019).fillet(.056).ovolo(.021,.035).fillet(.024)
        .projection(.028).cymaRecta(.034,.053).fillet(.044).points)
    for(const j of [-1.5,-.5,.5,1.5]){
      const x=bay*j
      f.box(x,1.778,.028,.402,3.556,.073,trim)
      f.box(x,.168,.061,.469,.336,.099,bed)
      f.box(x,spring-.209,.073,.467,.105,.118,trim)
    }
    office(f)
    for(const z of [-bay,bay]){
      const x=k*z
      f.box(x,1.951,.028,1.65,1.742,.076,'#493a31')
      f.box(x,1.934,.073,1.515,1.596,.029,'#2b302c')
      for(const d of sides){
        f.box(x+d*.773,1.94,.095,.04,1.619,.049,'#684b33')
        f.box(x,1.94+d*.786,.095,1.531,.04,.049,'#684b33')
      }
    }
    loft(wing,stone,[k*depth,k*(depth-cap)].map(z=>path.map(([u,y])=>[u,y,z])),
      {closed:false,range:1600})
  }
  // Intersect the transverse and longitudinal barrels on the same
  // diagonal. Each of the four sails shares the exact groin stations.
  for(const z of [-bay,0,bay]){
    for(const k of sides){
      const B=bay/2
      for(let i=0;i<path.length-1;i++){
        const [x,y]=path[i],[u,v]=path[i+1]
        const p=(t,h,edge)=>[t,h,z+k*B*(edge?1:Math.abs(t)/a)]
        quad(pale,p(x,y,false),p(x,y,true),p(u,v,true),p(u,v,false))
      }
      const cheek=path.map(([u,y])=>[z+u*B/a,y])
      const side=face(wing,k*a,0,-k*pi/2)
      stoneTrace(mouldings(side,1600)).plane(pale,0,cheek.map(([v,y])=>[k*v,y]))
      for(let i=0;i<path.length-1;i++){
        const [x,y]=path[i],[u,v]=path[i+1]
        const p=(t,h,edge)=>[k*(edge?a:Math.abs(t)),h,z+B*t/a]
        quad(pale,p(x,y,false),p(x,y,true),p(u,v,true),p(u,v,false))
      }
    }
  }
}
