import {lockLevel,canalLevel,osneyPool} from './valley.js'
import {placed} from '../core/placement.js'
import {pound,lower,lockCut,sheepwash} from '../survey/canalSurvey.js'
import {tree} from '../landscape/trees.js'

// OS Osney and Jericho plates. Keep the deck independent of the bed.
// The approach slopes meet the sampled road at each end. Span depths,
// parapets and road crowns are inferred from the adjacent EA levels.
const bridges=[
  [-594,-819,-.16,16,6.1,-2.68,12],
  // Hythe Bridge Street crosses Castle Mill Stream and the Oxford
  // Canal in succession. The short island carries the same roadway.
  [-160,153.7,.196,44,14.6,-4.21,12],
  [-103,206,.84,16,11,-4.81,7],
  [-478,-132,.06,10,2,-5.85,3]
].map(([x,z,yaw,w,d,y,ramp])=>({x,z,yaw,w,d,y,ramp,c:Math.cos(yaw),t:Math.sin(yaw),ends:[]}))
// Steps on the OS Jericho plate from the south-east corner of Walton
// Bridge to the towpath. The landing follows the sloping road surface.
const steps={x:-583.8,z:-814.25,y:-3.23,drop:2.73,length:8.4}
export function canalDeck(a,b){
  if(a< -616||a> -86||b< -829||b>222)return null
  for(const {x,z,c,t,w,d,y,ramp,ends} of bridges){
    const u=(a-x)*c-(b-z)*t,v=(a-x)*t+(b-z)*c
    if(Math.abs(v)>d/2||Math.abs(u)>w/2+ramp)continue
    const end=ends[Number(u>0)]??y
    return y+(end-y)*Math.max(0,Math.abs(u)-w/2)/ramp
  }
  const run=b-steps.z
  if(run>=0&&run<=steps.length&&Math.abs(a-steps.x+run*.21)<1.16)
    return steps.y-steps.drop*run/steps.length
  // Stone island between the full chamber and the continuing pound.
  if(onLockIsland(a,b))return islandTop
  return null
}
const islandTop=canalLevel+.46
const lockAngle=-Math.atan2(25,20)
function onLockIsland(a,b){
  const x=a+478,z=b+136
  const u=x*Math.cos(lockAngle)-z*Math.sin(lockAngle)
  const v=x*Math.sin(lockAngle)+z*Math.cos(lockAngle)
  return u>=-1&&u<=33&&v>=-5.15&&v<=-2.28
}

export function navigation(s){
  const oak='#624831',tar='#353331',stone='#a99578',iron='#343b38',white='#decfaf'
  const crossings=[[-646,-827,7],[-548,-80,7],[-147,151,8],[-594,-819,7],[-475,-132,4]]
  for(const [line,radius] of [[pound,5],[lower,8.5],[lockCut,2.3],[sheepwash,7]]){
    for(let i=1;i<line.length;i++){
      const [x,z,W=radius*2]=line[i-1],[X,Z,D=radius*2]=line[i],w=Math.hypot(X-x,Z-z)
      const f=placed(s,x,z,Math.atan2(z-Z,X-x),0)
      const n=Math.ceil(w/3),d=w/n
      for(let j=0;j<n;j++){
        const u=d*(j+.5),r=(W+(D-W)*u/w)/2,[a,b]=f.point(u,0)
        if(crossings.some(([h,k,v])=>Math.hypot(a-h,b-k)<v))continue
        f.obstacle(u,0,d,2*r-.25)
        if(line===lower||line===sheepwash){
          if(j%6===1&&b< -160)tree(s,...f.point(u,r+3),6+i%6)
          continue
        }
        const quay=b< -282&&b> -752||b>75||line===lockCut
        const wall=s.level(a,b)
        const top=line===pound?canalLevel:lockLevel(b)
        const edge=placed(wall,a,b,Math.atan2(z-Z,X-x),top-wall.height)
        for(const k of [-1,1]){
          if(line===pound&&b> -156&&b< -133&&k>0)continue
          if(line===lockCut&&b< -138&&k<0)continue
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
      const h=onLockIsland(...f.point(u,0))?islandTop:s.level(...f.point(u,0)).height
      ends[Number(k>0)]=h
      const slope=Math.atan2(k*(h-y),ramp)
      f.box(k*(w+ramp)/2,(h-y)/2-.16,0,Math.hypot(ramp,h-y)+.04,.32,d,'#95866e',0,slope)
      if(x!==-478){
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
  const sill=s.level(-478,-136)
  const island=placed(sill,-478,-136,lockAngle,islandTop-sill.height)
  island.box(16,-.88,-3.72,34,1.71,2.86,'#887259')
  island.box(16,-.06,-3.72,34,.12,2.86,stone)
  // Gates, balance beams and mooring gear at Isis Lock.
  for(const [x,z] of [lockCut[1],lockCut[2]]){
    const base=s.level(x,z),f=placed(base,x,z,lockAngle,canalLevel-base.height)
    for(const k of [-1,1]){
      const g=placed(f,0,2.3*k,k*.267,0)
      g.box(0,-.16,-k*1.2,.34,1.93,2.4,oak)
      g.box(0,.94,k*.72,.26,.27,5.81,tar)
      g.box(0,.94,k*3.41,.28,.29,.74,white)
      for(const y of [.13,.64])g.box(.18,y,-k*1.2,.08,.08,2.41,iron)
      f.cyl(0,.52,2.42*k,.22,.23,1.27,iron,10)
      f.box(0,.19,k*2.88,3.45,.62,1.24,stone)
    }
  }
  function boat(x,z,a,col,load,water=canalLevel){
    const base=s.level(x,z),f=placed(base,x,z,a,water-base.height)
    f.box(0,.3,0,16.8,.79,2.04,tar)
    for(const k of [-1,1]){
      f.box(0,.73,k,16.91,.19,.108,col)
      for(let i=0;i<5;i++)f.box(k*(8.56+.32*i),.34,0,.34,.77,1.98-i*.36,tar)
      f.box(-5.8,1.22,k*.92,4.62,1.19,.14,col)
      for(const p of [-7,-5.92,-4.86])f.cyl(p,1.28,k*.993,.212,.212,.07,'#d9ae57',12,Math.PI/2)
      f.box(-5.8,1.68,k,4.62,.063,.055,white)
    }
    f.box(-5.8,1.19,0,4.61,1.24,1.78,oak)
    f.box(-5.8,1.87,0,4.93,.17,2.09,white)
    if(water===osneyPool){
      // Chimney unshipped and laid on the cabin roof for the low arch.
      f.cyl(-5.4,2.07,.47,.104,.121,.83,tar,9,Math.PI/2)
      f.box(-8.92,.93,0,1.62,.09,.093,oak)
    }else{
      f.cyl(-4.37,2.31,.47,.104,.121,.83,tar,9)
      f.cyl(-4.37,2.66,.47,.121,.121,.085,'#ddac61',9)
    }
    if(load)for(let j=0;j<27;j++)f.ball(-3+j*.42,.79,.15*Math.sin(j),.78,.36+.13*Math.cos(j),.83,'#343333')
    else for(let j=0;j<11;j++)f.box(2.34,1+.11*(j%3),.49*(Math.floor(j/3)-1.5),10,.105,.41,'#b88b56')
  }
  // Illustrative loaded working boat, centred on the navigable arch.
  boat(-688,270,-1.45,'#7a3430',true,osneyPool)
  boat(-590,-690,-Math.PI/2,'#7b3029',true)
  boat(-578,-406,-1.46,'#305342',false)
  boat(-564,-319,-1.32,'#8a4032',true)
  boat(-532,-222,-1.06,'#29544e',false)
  boat(-349,-24,-.71,'#81382b',true)
  boat(-234,53,-.58,'#364960',false)
}
