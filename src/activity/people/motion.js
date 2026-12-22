import * as T from '../../../lib/three.module.min.js'
import * as rig from './rig.js'

const {sin,cos,PI,min,max,sqrt}=Math
const {smoothstep}=T.MathUtils
const shift=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z)
function pivot(x,y,z,rx,ry=0,rz=0){
  return shift(x,y,z).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
    .multiply(shift(-x,-y,-z))
}

// Original keyed motion. Phase reference: AAPM&R, Biomechanics of Normal
// Gait, "Phases of the gait cycle". The ground contact migrates from
// heel to sole to toe. During support the pivot retreats exactly as far
// as the root advances. Swing returns it with continuous velocity.
function shoe(t,length,turning,side){
  const swing=rig.swingTime(t)
  const rise=sin(PI*swing)**2
  const reach=rig.travel(t,length)
  const heel=-.215*(1-smoothstep(t,0,.105)+smoothstep(swing,.74,1))
  const toe=(.775+.132*smoothstep(length,.6,.75))*smoothstep(t,.365,.61)*(1-smoothstep(swing,.06,.74))
  const angle=turning?0:heel+toe
  const rocker=angle<0?-.084:.19
  const lift=rise*(turning?.058:.034+length*.04)
  const across=turning?0:side*(rig.trackOffset-rig.hipOffset)
  return shift(across,lift,reach).multiply(pivot(side*rig.hipOffset,0,rocker,angle,side*.067))
}

// Solve a two-link limb in 3D. Project the preferred bend direction
// onto the circle shared by both segments about the actual endpoints.
function hinge(start,end,a,b,bend){
  const axis=end.clone().sub(start)
  const length=min(axis.length(),a+b-.0004)
  axis.normalize()
  const along=(a*a-b*b+length*length)/(2*length)
  bend.projectOnPlane(axis).normalize()
  return start.clone().addScaledVector(axis,along).addScaledVector(bend,sqrt(max(0,a*a-along*along)))
}

const down=new T.Vector3(0,-1,0)
function segment(origin,end,x,y,z=0,rest=down){
  const axis=end.clone().sub(origin).normalize()
  const rotation=new T.Quaternion().setFromUnitVectors(rest,axis)
  return new T.Matrix4().makeRotationFromQuaternion(rotation).setPosition(origin)
    .multiply(shift(-x,-y,-z))
}
function leg(out,i,hip,foot){
  const side=2*i-1,x=side*rig.hipOffset
  const start=new T.Vector3(x,.86,0).applyMatrix4(hip)
  const ankle=new T.Vector3(x,.091,0).applyMatrix4(foot)
  const knee=hinge(start,ankle,.423,.346,new T.Vector3(side*.055,0,1))
  out[rig.thigh+i]=segment(start,knee,x,.86)
  out[rig.shin+i]=segment(knee,ankle,x,.437)
  out[rig.boot+i]=foot
}

export function reachHand(out,i,spine,hand,{curl=0,palm=new T.Vector3(...rig.palm(2*i-1)),lap=false}){
  const side=2*i-1
  const upper=new T.Vector3(side*.18,1.334,0),lower=new T.Vector3(side*.22,1.035,.006)
  const start=upper.clone().applyMatrix4(spine)
  const elbow=hinge(start,hand,upper.distanceTo(lower),lower.distanceTo(palm),new T.Vector3(.27*side,-1,0))
  out[rig.upperArm+i]=segment(start,elbow,...upper,lower.clone().sub(upper).normalize())
  const forearm=out[rig.forearm+i]=segment(elbow,hand,...lower,palm.sub(lower).normalize())
  if(lap){
    // Turn the back of the hand upwards about the forearm axis. Neither
    // the sleeve at the elbow nor the contact at the knee should move.
    const axis=hand.clone().sub(elbow).normalize()
    const back=new T.Vector3(side,0,0).transformDirection(forearm).projectOnPlane(axis).normalize()
    const up=new T.Vector3(0,1,0).projectOnPlane(axis).normalize()
    const roll=new T.Quaternion().setFromUnitVectors(back,up)
    forearm.premultiply(shift(...elbow).multiply(new T.Matrix4().makeRotationFromQuaternion(roll))
      .multiply(shift(-elbow.x,-elbow.y,-elbow.z)))
  }
  out[rig.fingers+i]=out[rig.forearm+i].clone().multiply(pivot(side*.217,.698,.103,0,0,-side*curl))
}

// Solve to the wrist with the knuckles over the crossbar. Its axis
// fixes the glove orientation while the elbow and shoulders can move.
function pilotGrip(out,i,spine){
  const side=2*i-1,{span,height,reach}=rig.controls
  const grip=new T.Matrix4().set(
    0,0,-side,side*span,
    side,0,0,height+.056,
    0,-1,0,reach,
    0,0,0,1
  ).multiply(shift(-side*.22,-.714,-.103))
  const wrist=new T.Vector3(side*.22,.79,.09)
  reachHand(out,i,spine,wrist.clone().applyMatrix4(grip),{palm:wrist})
  out[rig.fingers+i]=grip
}

// Reins take up alternately. While waiting, let them fall lower and
// periodically collect the slack in one hand.
function holdReins(out,i,spine,cycle,waiting){
  const side=2*i-1
  const pull=waiting?smoothstep(side*sin(cycle+.6),.57,1):smoothstep(side*cos(cycle-.41),.2,1)
  const bounce=waiting?0:.013*sin(4*cycle-.27)
  const hand=new T.Vector3(side*(.13-.031*pull)+.016*sin(cycle),
    (waiting?.727:.808)+(waiting?.113:.046)*pull+bounce,
    (waiting?.375:.42)-(waiting?.081:.052)*pull+.012*sin(2*cycle+side))
  reachHand(out,i,spine,hand,{curl:1.31})
}

// Targets are local to a planted worker, +Z towards the workpiece.
// The lower hand holds the near edge while the other draws it back.
// For a bundle the two contacts stay fixed relative to one another.
function workHand(out,i,spine,cycle,clip){
  const side=2*i-1,a=cycle+i*PI
  let x=.223*side,y=1.015,z=.386,curl=.78
  if(clip===rig.tend){
    x+=.077*sin(cycle)
    y=.992+.06*sin(a)
    z=.461+.092*cos(a)
  }else if(clip===rig.feed){
    x+=.042*cos(a)
    y=1.203+.109*sin(a)
    z=.469+.111*cos(a)
  }else if(clip===rig.liftCloth){
    y=1.252+.303*sin(cycle)
    z=.419+.071*cos(cycle)
    curl=1.08
  }else if(clip===rig.observe){
    y=.959+.024*sin(a)
    z=.269+.036*cos(a)
    x*=.73
  }else{
    x=.24*side
    curl=1.14
  }
  reachHand(out,i,spine,new T.Vector3(x,y,z),{curl})
}

function pose(clip,phase){
  const out=[],cycle=phase*PI*2,length=rig.stepLength[clip]
  const working=clip===rig.tend||clip===rig.feed||clip===rig.liftCloth||clip===rig.observe
  const carrying=clip===rig.carry||clip===rig.hold
  const waiting=clip===rig.waiting,driving=clip===rig.driving||waiting
  const sitting=clip===rig.seated||driving,turning=clip===rig.turn
  const effort=turning?.42:length/.68,slow=clip===rig.elder
  const ease=clip===rig.amble?.78:1
  const sway=sin(cycle)*effort,reach=cos(cycle)*effort*ease
  const rest=clip===rig.idle||clip===rig.talk
  const weight=rest?.025*sin(cycle):0
  // Leave a little flexion in the supporting knee even at mid-stance.
  // Longer strides need more vertical travel to reach the next heel.
  const drop=max(.012,.123*length*length-.018)
  const lift=sitting?-.363:effort?-.009-drop*cos(cycle+.15)**2:.003*sin(cycle)
  const hip=out[rig.pelvis]=shift(weight-.024*sway,lift,0)
    .multiply(pivot(0,.86,0,0,.096*reach,-.025*sway))
  let lean=slow?.134:clip===rig.brisk?.097:.062,twist=-.095*reach,roll=-.022*sway
  if(rest){roll+=weight*.83;twist+=.045*cos(cycle)}
  if(clip===rig.amble)lean=.024
  let bounce=0,scan=0
  if(working){
    const tending=clip===rig.tend,watch=clip===rig.observe
    lean=watch?.085:tending?.302+.06*cos(cycle):.157-.096*sin(cycle)
    twist=.088*cos(cycle)
    roll=.044*sin(cycle)
    scan=(watch?.93:.46)*sin(cycle-.49)
    bounce=.011*sin(2*cycle)
  }else if(waiting){
    // Shift weight, watch the rank, then bend to gather a rein.
    scan=smoothstep(sin(cycle-.4),.16,.93)-.64*smoothstep(-sin(cycle+.38),.53,.97)
    lean=.052+.064*cos(cycle+.17)+.048*sin(2*cycle)
    twist=.186*scan
    roll=.051*sin(cycle-.22)
    bounce=.009*sin(2*cycle)
  }else if(driving){
    // Four strides per clip. The seat stays on the box as the torso
    // absorbs road movement and the hands respond to the horse.
    lean=.126+.032*sin(4*cycle)+.037*cos(cycle)
    twist=.064*sin(cycle+.42)
    roll=.023*sin(2*cycle+.78)
    bounce=.011*sin(4*cycle+.92)
  }else if(clip===rig.pilot||sitting){
    lean=(sitting?.037:.116)+.026*sin(cycle)
    twist=.043*sin(cycle+.62)
    roll=.023*cos(cycle)
    bounce=.004*sin(cycle*2)
  }
  const spine=out[rig.chest]=shift(weight-.026*sway,lift+bounce,-.005)
    .multiply(pivot(0,.96,0,lean,twist,roll))
  // The neck takes up part of the vertical travel and shoulder twist.
  const nod=.021*sin(2*cycle-.72)*effort
  const pitch=working?(clip===rig.liftCloth?-.151*sin(cycle):.172):driving?-.54*lean+.023*sin(2*cycle):slow?-.056:-.042
  out[rig.head]=shift(0,-.18*lift*effort-.38*bounce,0).multiply(spine).multiply(pivot(0,1.475,.012,
    pitch+nod,.073*cos(cycle-.31)*effort+.31*scan,.019*sway-(driving?.51*roll:0)))
  for(let i=0;i<2;i++){
    const side=i*2-1
    if(driving){
      leg(out,i,hip,shift(side*.035,-.028,.345).multiply(pivot(side*rig.hipOffset,0,0,0,side*.075)))
    }else if(sitting){
      out[rig.thigh+i]=hip.clone().multiply(pivot(0,.86,0,-1.5))
      out[rig.shin+i]=out[rig.thigh+i].clone().multiply(pivot(0,.437,0,1.5))
      out[rig.boot+i]=out[rig.shin+i]
    }else if(length||turning){
      leg(out,i,hip,shoe((phase+i*.5)%1,length,turning,side))
    }else{
      out[rig.thigh+i]=hip
      out[rig.shin+i]=out[rig.boot+i]=new T.Matrix4()
    }
    // Slide the hem over a rising thigh. The fabric hanging off the
    // other side stays vertical when its leg passes behind the hips.
    const point=new T.Vector3(side*rig.hipOffset,.734,.074)
    const depth=point.clone().applyMatrix4(out[rig.thigh+i]).z-point.applyMatrix4(hip).z
    out[rig.coat+i]=sitting?hip.clone().multiply(pivot(0,.92,.145,-1.25)):
      shift(0,.12*max(0,depth),max(0,depth)).multiply(hip)
    if(!i&&(clip===rig.salute||clip===rig.gather)){
      // Reach the left hand to the brim or gather the folds by the knee.
      // Keep the other hand available for a bag or umbrella.
      const hand=clip===rig.salute?new T.Vector3(-.116,1.64+.043*sin(phase*PI)**2,.114):
        new T.Vector3(-.205,.747,.16)
      reachHand(out,i,spine,hand.applyMatrix4(spine),{curl:.43})
      continue
    }
    if(working||carrying){
      workHand(out,i,spine,cycle,clip)
      continue
    }
    if(sitting||clip===rig.pilot){
      if(driving)holdReins(out,i,spine,cycle,waiting)
      else if(sitting)reachHand(out,i,spine,new T.Vector3(side*.079,.61,.291+.014*sin(cycle+side)),{lap:true})
      else pilotGrip(out,i,spine)
      continue
    }
    // The forward leg is accompanied by the opposite arm. Flex the
    // elbow independently and let the forearm lag the shoulder.
    const gesture=clip===rig.talk&&i===0?.5-.45*cos(cycle):0
    const arm=.089+.046*effort-side*.337*cos(cycle-.24)*effort*ease-.072*gesture
    out[rig.upperArm+i]=spine.clone().multiply(pivot(side*.18,1.334,0,arm,0,side*(.008+.023*effort)))
    out[rig.forearm+i]=out[rig.upperArm+i].clone().multiply(
      pivot(side*.23,1.035,0,-.144+.108*side*cos(cycle-.56)*effort-.84*gesture))
    out[rig.fingers+i]=out[rig.forearm+i]
  }
  // Pull the front and train independently from the waist, keeping
  // the cloth clear of the two moving boot uppers through swing.
  let front=0,back=0
  if(clip===rig.dress||clip===rig.quickDress){
    for(let i=0;i<2;i++){
      const foot=out[rig.boot+i]
      const toe=new T.Vector3(0,.06,.18).applyMatrix4(foot)
      const heel=new T.Vector3(0,.105,-.075).applyMatrix4(foot)
      front=max(front,toe.z-.255)
      back=max(back,-heel.z-.295)
    }
  }
  out[rig.skirt]=hip.clone().multiply(pivot(0,.895,0,sitting?-1.54:1.45*back,-.064*reach))
  out[rig.frontHem]=hip.clone().multiply(pivot(0,.895,0,sitting?-1.54:-1.18*front,-.064*reach))
  out[rig.caseArm]=spine.clone().multiply(pivot(.19,1.334,0,-.045*reach,0,.064))
  out[rig.caseHand]=out[rig.caseArm]
  const grip=new T.Vector3(.229,.677,.1).applyMatrix4(out[rig.caseHand])
  out[rig.bag]=shift(grip.x-.229,grip.y-.677,grip.z-.1)
  out[rig.rainArm]=spine.clone().multiply(pivot(.19,1.334,0,clip===rig.adjust?-.36:-.18))
  out[rig.rainHand]=out[rig.rainArm].clone().multiply(pivot(.23,1.035,0,-.87))
  const hand=new T.Vector3(.23,.704,.11).applyMatrix4(out[rig.rainHand])
  out[rig.parasol]=shift(hand.x-.23,hand.y-.704,hand.z-.11)
  return out
}

// Three RGBA16F texels per bone, rows stored transposed for dot products.
// Duplicate the first pose at the end to filter across the wrap.
export function motionAtlas(){
  const data=new Uint16Array(rig.stepLength.length*(rig.samples+1)*rig.joints*12)
  let at=0
  for(let c=0;c<rig.stepLength.length;c++)for(let k=0;k<=rig.samples;k++)
    for(const matrix of pose(c,k/rig.samples))
      for(let i=0;i<3;i++)for(let j=0;j<4;j++)
        data[at++]=T.DataUtils.toHalfFloat(matrix.elements[i+4*j])
  return data
}
