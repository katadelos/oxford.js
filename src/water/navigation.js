import {narrowboat,moor,boatman} from './narrowboat.js'
import {thruppLevel} from '../survey/thruppCanal.js'
import {upperCanal} from '../survey/godstow.js'
import {canalLevel,osneyPool} from './valley.js'
import {placed} from '../core/placement.js'
import {path} from '../landscape/cover.js'
import {pound,lower,sheepwash,isisPaths,lockBridge} from '../survey/canalSurvey.js'
import {isisApproach,millWalkDeck} from './isis.js'
import {tree} from '../landscape/trees.js'

// OS Osney and Jericho plates. Keep the deck independent of the bed.
// The approach slopes meet the sampled road at each end. Span depths,
// parapets and road crowns are inferred from the adjacent EA levels.
const bridges=[
  [-594,-819,-.16,16,6.1,-2.68,12],
  // Hythe Bridge Street crosses Castle Mill Stream and the Oxford
  // Canal in succession. The short island carries the same roadway.
  [-160,153.7,.196,44,14.6,-4.21,12],
  [-103,206,.84,16,11,-4.08,10],
  [...lockBridge,.675,4.6,1.66,-4.04,2.7]
].map(([x,z,yaw,w,d,y,ramp])=>({x,z,yaw,w,d,y,ramp,c:Math.cos(yaw),t:Math.sin(yaw),ends:[]}))
// Steps on the OS Jericho plate from the south-east corner of Walton
// Bridge to the towpath. The landing follows the sloping road surface.
const steps={x:-583.8,z:-814.25,y:-3.23,drop:2.73,length:8.4}
export function canalDeck(a,b){
  if(a< -616||a> -86||b< -829||b>222)return null
  for(const {x,z,c,t,w,d,y,ramp,ends} of bridges){
    const u=(a-x)*c-(b-z)*t,v=(a-x)*t+(b-z)*c
    if(Math.abs(v)>d/2||Math.abs(u)>w/2+ramp)continue
    const end=x===lockBridge[0]?canalLevel+.48:ends[Number(u>0)]??y
    return y+(end-y)*Math.max(0,Math.abs(u)-w/2)/ramp
  }
  if(a> -490&&a< -478)return millWalkDeck(a,b)
  const run=b-steps.z
  if(run>=0&&run<=steps.length&&Math.abs(a-steps.x+run*.21)<1.16)
    return steps.y-steps.drop*run/steps.length
  return null
}

export function navigation(s){
  for(const [line,width] of isisPaths)path(line,width)
  isisApproach(s)
  const oak='#624831',tar='#353331',stone='#a99578',iron='#343b38'
  const crossings=[[-646,-827,7],[-548,-80,7],[-147,151,8],[-594,-819,7],[...lockBridge,4]]
  for(const [line,radius] of [[pound,5],[lower,8.5],[sheepwash,7]]){
    for(let i=1;i<line.length;i++){
      const [x,z,W=radius*2]=line[i-1],[X,Z,D=radius*2]=line[i],w=Math.hypot(X-x,Z-z)
      const f=placed(s,x,z,Math.atan2(z-Z,X-x),0)
      const n=Math.ceil(w/3),d=w/n
      for(let j=0;j<n;j++){
        const u=d*(j+.5),r=(W+(D-W)*u/w)/2,[a,b]=f.point(u,0)
        if(crossings.some(([h,k,v])=>Math.hypot(a-h,b-k)<v))continue
        // The footbridge crosses the mill stream diagonally. Its
        // deck takes precedence over water in the valley collision map.
        if(line!==lower||b< -141||b> -89)f.obstacle(u,0,d,2*r-.25)
        if(line===lower||line===sheepwash){
          if(j%6===1&&b< -160)tree(s,...f.point(u,r+3),6+i%6)
          continue
        }
        const quay=b< -282&&b> -752||b>75
        const wall=s.level(a,b)
        const top=canalLevel
        const edge=placed(wall,a,b,Math.atan2(z-Z,X-x),top-wall.height)
        for(const k of [-1,1]){
          if(line===pound&&b> -170&&b< -135&&k>0)continue
          edge.box(0,-.23,k*r,d+.07,1.19,.32,quay?'#876850':oak)
          if(quay)edge.box(0,.414,k*r,d-.025,.096,.47,stone)
          if(j%3===1)edge.cyl(0,.31,k*(r-.24),.12,.14,.86,tar,8)
        }
      }
    }
  }
  for(const {x,z,yaw,w,d,y,ramp,ends} of bridges){
    const base=s.level(x,z),f=placed(base,x,z,yaw,y-base.height)
    const masonry=x===-103||x===-160
    if(x===-160)f.box(0,-1.9,0,6,3.48,d,stone)
    f.box(0,-.135,0,w,.27,d,'#95866e')
    for(const k of [-1,1]){
      const u=k*(w/2+ramp)
      const h=x===lockBridge[0]?canalLevel+.48:s.level(...f.point(u,0)).height
      ends[Number(k>0)]=h
      if(x===lockBridge[0]){
        // Stepped bridge at the fork. One stair lands on the narrow
        // tongue between the wharf pound and the head of the lock.
        for(let j=0;j<11;j++){
          const run=(j+.5)/11,top=(h-y)*run
          f.box(k*(w/2+run*ramp),(top-4)/2,0,ramp/11+.005,4+top,d,'#85543f')
          f.box(k*(w/2+run*ramp),top-.052,0,ramp/11+.025,.106,d+.1,stone)
        }
        for(const side of [-1,1]){
          const v=side*d/2
          for(const t of [.5,1])f.box(k*(w/2+t*ramp),t*(h-y)+.52,v,.089,1.24,.092,iron)
          for(const t of [.54,1.12])f.beam(k*w/2,t,v,u,h-y+t,v,.082,iron)
        }
      }else{
        const slope=Math.atan2(k*(h-y),ramp)
        f.box(k*(w+ramp)/2,(h-y)/2-.16,0,Math.hypot(ramp,h-y)+.04,.32,d,'#95866e',0,slope)
        // Retaining cheeks beneath the approaches, kept outside the water.
        for(let j=0;j<ramp;j++){
          const top=(h-y)*(j+.5)/ramp-.18
          f.box(k*(w/2+j+.5),(top-4.4)/2,0,1.01,4.4+top,d-.08,'#86735e')
        }
      }
      f.box(k*(w/2-.6),-2.22,0,1.24,4.25,d+.14,'#827365')
      if(masonry){
        f.box(0,.53,k*(d/2-.23),w,1.1,.57,stone)
        f.box(0,1.12,k*(d/2-.23),w,.19,.71,'#decbab')
        for(let j=1-w/2;j<w/2;j++)f.box(j,-.18,k*(d/2+.09),.87,.28,.12,'#decbab',0,-.055*j)
        f.obstacle(0,k*(d/2-.23),w,.57)
        continue
      }
      for(let j=0;j<=10;j++)f.box(w*(j/10-.5),.61,k*d/2,.145,1.26,.137,iron)
      for(const y of [.49,1.15])f.box(0,y,k*d/2,w,.11,.12,iron)
      f.obstacle(0,k*d/2,w,.12)
    }
  }
  const landing=s.level(steps.x,steps.z)
  const stairs=placed(landing,steps.x,steps.z,-.207,steps.y-landing.height)
  for(let i=0;i<16;i++){
    const rise=steps.drop*(i+.5)/16
    stairs.box(0,-rise/2-1.8,(i+.5)*steps.length/15.65,2.32,3.6-rise,.55,stone)
  }
  function boat(x,z,a,side,col,load,water=canalLevel){
    const base=s.level(x,z),f=placed(base,x,z,a,water-base.height)
    narrowboat(f,col,load,water===osneyPool)
    if(side)moor(f,side*1.58)
    else boatman(f,true)
  }
  // Illustrative moorings parallel to the surveyed bank. Even on the
  // 9 m reach at Thrupp, keep a full beam clear down the centre.
  boat(-2856.69,-9322.3,.769,-1,'#214c46',true,thruppLevel)
  boat(-2789.95,-9386.15,.7854,-1,'#863b2e',false,thruppLevel)
  // Either side of the narrowed approach and bridge at Wolvercot.
  // The east bank of summertownCut leaves the west towpath free.
  boat(-1731.91,-3473.03,-.9064,-1,'#4a644a',false,upperCanal)
  boat(-1586.93,-3274.10,-.91795,-1,'#813c34',true)
  // The loaded boat passing under the navigable arch has no bank lines.
  boat(-688,270,-1.45,0,'#7a3430',true,osneyPool)
  boat(-589.4,-681.89,-1.5627,-1,'#7b3029',true)
  boat(-578.06,-420.75,-1.4914,-1,'#305342',false)
  boat(-564.4,-322.58,-1.3361,-1,'#8a4032',true)
  boat(-526.09,-223.71,-1.0621,-1,'#29544e',false)
  boat(-362.58,-34.87,-.7198,1,'#81382b',true)
  boat(-230.95,53.51,-.5435,-1,'#364960',false)
}
