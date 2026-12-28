import * as T from '../../../lib/three.module.min.js'
import * as rig from './rig.js'
import {cricketPose} from './cricketPose.js'

const {sin,cos,PI,min,max,sqrt,abs}=Math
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
  const heel=-.209*(1-smoothstep(t,0,.096)+smoothstep(swing,.685,.957))
  const roll=.19*smoothstep(t,.31,.478)+.81*smoothstep(t,.398,.66)
  const toe=(.728+.352*smoothstep(length,.46,.75))*roll*(1-smoothstep(swing,.166,.677))
  const angle=turning?0:heel+toe
  const rocker=angle<0?-.082:.19
  // The toe springs upwards in bootLast. Follow the lowest of the
  // four sole stations from the ball to the tip as the heel comes up.
  const s=sin(angle),c=cos(angle)
  const sole=angle>0?min(.048*s,.019*s+.002*c,.005*s+.004*c,.006*c):0
  const lift=rise*(turning?.052:.019+length*.026+.03*(1-rise))-sole
  const across=turning?0:side*(rig.trackOffset-rig.hipOffset+.011*rise)
  // Toe-out belongs to the whole footprint. Yawing about the changing
  // rocker would slide the sole sideways when it comes down flat.
  return shift(across,lift,reach)
    .multiply(pivot(side*rig.hipOffset,0,0,0,side*.079))
    .multiply(pivot(0,0,rocker,angle))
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
export function leg(out,i,hip,foot){
  const side=2*i-1,x=side*rig.hipOffset
  const start=new T.Vector3(x,.86,0).applyMatrix4(hip)
  const ankle=new T.Vector3(x,.091,0).applyMatrix4(foot)
  const knee=hinge(start,ankle,.423,.346,new T.Vector3(side*.055,0,1))
  out[rig.thigh+i]=segment(start,knee,x,.86)
  out[rig.shin+i]=segment(knee,ankle,x,.437)
  out[rig.boot+i]=foot
}

function arm(side,spine,hand,palm,bend){
  const upper=new T.Vector3(side*.18,1.334,0),lower=new T.Vector3(side*.22,1.035,.006)
  const start=upper.clone().applyMatrix4(spine)
  const elbow=hinge(start,hand,upper.distanceTo(lower),lower.distanceTo(palm),bend)
  const sleeve=segment(start,elbow,...upper,lower.clone().sub(upper).normalize())
  const forearm=segment(elbow,hand,...lower,palm.clone().sub(lower).normalize())
  return {sleeve,forearm,elbow}
}

export function reachHand(out,i,spine,hand,{curl=0,palm=new T.Vector3(...rig.palm(2*i-1)),lap=false}){
  const side=2*i-1
  const {sleeve,forearm,elbow}=arm(side,spine,hand,palm,new T.Vector3(.27*side,-1,0))
  out[rig.upperArm+i]=sleeve
  out[rig.forearm+i]=forearm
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

// Both handles go through the same curled grip. Their centres follow
// the actual hand even at the limit of reach. The case hangs below
// the knuckles and swings a little behind the movement of the wrist.
function handle(out,spine,hand,rain,swing=0){
  const grip=new T.Vector3(.204,.694,.103)
  const {sleeve,forearm}=arm(1,spine,hand,grip,new T.Vector3(.24,-.6,-1))
  out[rain?rig.rainArm:rig.caseArm]=sleeve
  out[rain?rig.rainHand:rig.caseHand]=forearm
  out[rain?rig.rainFingers:rig.caseFingers]=forearm.clone().multiply(pivot(.222,.695,.103,0,0,-.97))
  const delta=grip.clone().applyMatrix4(forearm).sub(grip)
  out[rain?rig.parasol:rig.bag]=shift(...delta).multiply(pivot(...grip,swing))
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

// Keep a small separation between heel and toe lines even while
// standing. Workers brace one foot further back to take the pull.
function station(side,working,driving,sitting){
  const spread=driving?.033:sitting?.014:working?.034:.009
  const along=driving?.402+.007*side:sitting?.389+.042*side:side*(working?-.082:.032)
  return shift(side*spread,driving?rig.driverTread:0,along)
    .multiply(pivot(side*rig.hipOffset,0,0,0,side*(sitting?.086:.139)+.021))
}

// Carry both fronts and the vent with the cloth at the top of each
// moving thigh. Seated tails flatten on the cushion while the fronts
// turn up and lie forward on the lap.
function coatTail(hip,thigh,side,sitting,swing){
  if(sitting)return hip.clone().multiply(new T.Matrix4().set(
    1,0,0,0,
    0,.232,.393,.684,
    0,-.426,1.076,.37,
    0,0,0,1))
  const hem=new T.Vector3(side*rig.hipOffset,.731,0)
  const depth=hem.clone().applyMatrix4(thigh).z-hem.applyMatrix4(hip).z
  // The opening quarter is carried by the thigh. The free edge
  // continues outwards briefly after the leg starts to travel back.
  return shift(.012*swing,.26*abs(depth),.87*depth-.021*side*swing).multiply(hip)
}

// Stand across the sloping punt floor. Local +Z faces the pole, -X
// points towards the bow. The pole itself is set out from both moving
// hands in punts.js. Reach, stroke length and hand spacing are inferred.
function riverPose(out,t){
  const lift=smoothstep(t,.5,.69),recover=smoothstep(t,.59,.91)
  const pull=smoothstep(t,0,.5)-recover
  const x=-.302+.466*pull,y=1.38-.375*pull+.16*(lift-recover)
  const angle=Math.atan2(-.102+4.28*t*(1-recover)-.466*pull,
    y+1.305-1.28*(lift-smoothstep(t,.89,1)))
  const shiftX=-.068+.118*pull
  const hip=out[rig.pelvis]=shift(shiftX,-.045-.048*pull,0).multiply(pivot(0,.86,0,0,.096*pull-.09,.024))
  const spine=out[rig.chest]=hip.clone().multiply(pivot(0,.92,0,.166+.146*pull,-.32+.55*pull,.23-.41*pull))
  out[rig.head]=spine.clone().multiply(pivot(0,1.475,.012,-.07,-.65+.25*pull))
  for(let i=0;i<2;i++){
    const side=2*i-1
    const foot=shift(side*.103,side*.0255,side*.039)
      .multiply(pivot(side*rig.hipOffset,0,0,0,side*.26,.13))
    leg(out,i,hip,foot)
    out[rig.coat+i]=hip
    const hand=new T.Vector3(x+.154*side*sin(angle),y-.154*side*cos(angle),.45)
    reachHand(out,i,spine,hand,{palm:new T.Vector3(.204*side,.694,.103),curl:1.13})
  }
}

function pose(clip,phase){
  const out=[],cycle=phase*PI*2,length=rig.stepLength[clip]
  const working=clip===rig.tend||clip===rig.feed||clip===rig.liftCloth||clip===rig.observe
  const carrying=clip===rig.carry||clip===rig.hold
  const waiting=clip===rig.waiting,driving=clip===rig.driving||waiting
  const afloat=clip===rig.puntSeat,sitting=clip===rig.seated||driving||afloat,turning=clip===rig.turn
  const effort=turning?.42:length/.68,slow=clip===rig.elder
  const ease=clip===rig.amble?.78:carrying?.58:slow?.83:1
  const sway=sin(cycle-.13)*effort,reach=cos(cycle+.12)*effort*ease
  const rest=clip===rig.idle||clip===rig.talk
  const watch=clip===rig.observe
  // Move the centre of mass over the planted leg. During single support
  // the unloaded hip drops while the shoulder above it rises. The lowest
  // point follows heel strike as the knee accepts the weight.
  const weight=rest?.039*sin(cycle)+.012:working?.032*sin(cycle-.23):0
  const balance=weight-(turning?.079:.033)*sway
  const drop=max(.013,.105*length*length-.013)
  const load=clip===rig.liftCloth?.052*(1-sin(cycle))*.5:0
  const lift=sitting?(driving?rig.seatHeight+.09:.548)-.86:
    effort?-.01-drop*cos(cycle+.13)**2:
    working?-.021-load-.006*cos(2*cycle):-.011+.003*cos(cycle)
  const retreat=working&&!watch?-.041-load*.61:carrying?-.017:0
  const hip=out[rig.pelvis]=shift(balance,lift,retreat)
    .multiply(pivot(0,.86,0,0,.103*reach+.55*weight,-.042*sway+.83*weight))
  let lean=slow?.128:clip===rig.brisk?.098:.057,twist=-.103*reach,roll=.03*sway
  if(rest){roll=-weight*.52;twist=.052*cos(cycle+.31);lean=.026+.014*sin(cycle-.56)}
  if(clip===rig.amble)lean=.024
  let bounce=0,scan=0
  if(working){
    lean=watch?.085:clip===rig.tend?.342+.052*cos(cycle):.224-.108*sin(cycle)
    twist=clip===rig.liftCloth?.021*sin(cycle):.126*cos(cycle)
    roll=-.048*sin(cycle)
    scan=(watch?.93:.46)*sin(cycle+.3)
    bounce=.008*sin(2*cycle)
  }else if(carrying){
    lean=.173+.016*cos(2*cycle)
    scan=.24*sin(cycle-.35)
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
  }else if(sitting){
    lean=.075+.043*sin(cycle-.69)
    twist=.069*sin(cycle+.62)
    roll=.041*cos(cycle)
    scan=.71*smoothstep(sin(cycle+.96),-.11,.87)-.21
    bounce=.004*sin(cycle*2)
  }else if(clip===rig.pilot){
    lean=.116+.026*sin(cycle)
    twist=.043*sin(cycle+.62)
    roll=.023*cos(cycle)
  }
  const spine=out[rig.chest]=shift(balance,lift+bounce,retreat-.005)
    .multiply(pivot(0,.96,0,lean,twist,roll))
  // The neck takes up part of the vertical travel and shoulder twist.
  const nod=.016*sin(2*cycle-.72)*effort+(rest?.014*sin(2*cycle+.42):0)
  const pitch=working?(clip===rig.liftCloth?-.18*sin(cycle):.139):driving?-.54*lean+.023*sin(2*cycle):-.69*lean
  out[rig.head]=shift(0,-.17*lift*effort-.38*bounce,0).multiply(spine).multiply(pivot(0,1.475,.012,
    pitch+nod,.081*cos(cycle-.22)*effort*ease+.31*scan,-.69*roll))
  for(let i=0;i<2;i++){
    const side=i*2-1
    leg(out,i,hip,afloat?shift(0,.292,.249).multiply(station(side,false,false,true)):length||turning?shoe((phase+i*.5)%1,length,turning,side):station(side,working,driving,sitting))
    out[rig.coat+i]=coatTail(hip,out[rig.thigh+i],side,sitting,sway)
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
      else if(sitting)reachHand(out,i,spine,new T.Vector3(side*.102,(afloat?.701:.583)-side*.01,.292+side*.03+.006*sin(cycle+side)),{lap:true})
      else pilotGrip(out,i,spine)
      continue
    }
    // Lead with the opposite shoulder, then flex and draw the hand
    // inwards on the forward stroke. A conversation has a brief beat
    // of emphasis and a much slower return to the resting position.
    const beat=clip===rig.talk&&!i?smoothstep(sin(cycle-1),-.66,.81):0
    const swing=side*effort*ease*(1+side*.055)*cos(cycle-.09+.047*side)
    const pitch=.114-.231*swing-.214*beat+(rest?.021*sin(cycle+side):0)
    const open=.026+.015*effort+.073*beat
    out[rig.upperArm+i]=spine.clone().multiply(pivot(side*.18,1.334,0,pitch,-side*.11,side*open))
    const bend=.179+.106*side*effort*ease*cos(cycle-.46)+beat*(1.16+.17*sin(2*cycle))
    out[rig.forearm+i]=out[rig.upperArm+i].clone().multiply(
      pivot(side*.22,1.035,.006,-bend,-side*(.092*swing+.17*beat),side*.01))
    out[rig.fingers+i]=out[rig.forearm+i].clone().multiply(
      pivot(side*.222,.695,.103,0,0,-side*(.14+.09*swing+.13*beat)))
  }
  // Pull the front and train independently from the waist, keeping
  // the cloth clear of the two moving boot uppers through swing.
  let front=0,back=0
  if(clip===rig.dress||clip===rig.quickDress){
    for(let i=0;i<2;i++){
      const foot=out[rig.boot+i]
      const x=(2*i-1)*rig.hipOffset
      const toe=new T.Vector3(x,.06,.18).applyMatrix4(foot)
      const heel=new T.Vector3(x,0,-.082).applyMatrix4(foot)
      const knee=new T.Vector3(x,.437,0).applyMatrix4(out[rig.shin+i])
      front=max(front,toe.z-.255,1.45*(knee.z-.096))
      back=max(back,-heel.z-.336)
    }
  }
  const sweep=effort*cos(cycle-.38),trail=effort*sin(cycle-.65)
  // The skinning pass bends the skirt all the way round the seated
  // knees. Keep the standing hem here so it only folds once on rising.
  const waist=sitting?new T.Matrix4():hip
  out[rig.skirt]=waist.clone().multiply(pivot(0,.895,0,1.39*back+.012*abs(trail),-.115*sweep+.043*trail,.039*sweep+.014*trail))
  out[rig.frontHem]=waist.clone().multiply(pivot(0,.895,0,-1.14*front,-.066*sweep,-.052*sweep+.011*trail))
  const shoulder=new T.Vector3(.18,1.334,0).applyMatrix4(spine)
  handle(out,spine,new T.Vector3(shoulder.x+.107,shoulder.y-.638,
    shoulder.z+.049+.055*cos(cycle-.33)*effort),false,-.085*effort*cos(cycle-.83))
  const adjust=clip===rig.adjust
  handle(out,spine,new T.Vector3(.27-.013*sway,adjust?1.038:.969+.43*lift,
    adjust?.319:.35+.016*reach),true)
  if(clip===rig.fielding)cricketPose(out,phase,leg,reachHand,pivot)
  if(clip===rig.punt)riverPose(out,phase)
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
