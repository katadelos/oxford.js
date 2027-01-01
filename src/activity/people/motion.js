import * as T from '../../../lib/three.core.min.js'
import * as rig from './rig.js'
import {cricketPose,wicketPose} from './cricketPose.js'
import {cyclingPose} from './cyclingPose.js'
import {townPose} from './townPose.js'
import {pubPose} from './pubPose.js'
import {cooperPose} from './cooperPose.js'
import {cameraPose} from './cameraPose.js'
import {stableGrip,stepUp} from './stablePose.js'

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
function shoe(t,length,turning,side,spread=0){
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
  const across=turning?0:side*(rig.trackOffset+spread-rig.hipOffset+.011*rise)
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
function barGrip(out,i,spine,bar){
  const {span,height,reach}=bar
  const side=2*i-1
  const pushing=bar===rig.pramGrip
  const grip=new T.Matrix4().set(
    0,0,-side,side*span,
    side,0,0,height+(pushing?.032:.056),
    0,-1,0,reach,
    0,0,0,1
  ).multiply(shift(-side*.22,-.714,-.103))
  const wrist=new T.Vector3(side*.22,.79,.09)
  reachHand(out,i,spine,wrist.clone().applyMatrix4(grip),{palm:wrist,lap:pushing})
  out[rig.fingers+i]=grip
}

// C. Morley Knight, Hints on Driving (1902), figs 2–3. Use the taught
// hold on the cabs: both reins through the left fist, whip in the right.
// The carriers keep a rein in each hand, another common street hold.
function holdReins(out,i,spine,cycle,waiting,coach,cab,clip){
  const side=2*i-1
  if(clip>=rig.cartHold&&clip<=rig.wagonetteStop){
    // Transform the leather grips to the coachman's frame at the box.
    // Victoria uses the high bent rod (coachwork.js). The two open
    // carriages have different lever stations along the same rack.
    let hand
    if(!i&&clip===rig.victoriaStop)hand=new T.Vector3(-.37,.424,.09)
    else if(!i&&(clip===rig.landauStop||clip===rig.wagonetteStop))
      hand=new T.Vector3(-.445,.35,clip===rig.landauStop?-.04:-.084)
    else hand=new T.Vector3(side*(coach?.085:.127),.907+(cab?.112:0),.241+.017*side)
    reachHand(out,i,spine,hand,{curl:1.1,palm:new T.Vector3(...(coach?rig.reinGrip:rig.palm)(side))})
    return
  }
  if(coach){
    const take=smoothstep(sin(cycle-.41),.25,.97)
    const lift=(cab?.112:0)+(waiting?-.027:.012*sin(4*cycle-.27))
    const hand=i?new T.Vector3(.065+.013*sin(cycle),.793+lift+.036*take,.364-.057*take):
      new T.Vector3(-.119+.029*take,.823+lift+.014*cos(cycle),.389-.019*take)
    reachHand(out,i,spine,hand,{curl:1.15,palm:new T.Vector3(...rig.reinGrip(side))})
    return
  }
  const pull=waiting?smoothstep(side*sin(cycle+.6),.57,1):smoothstep(side*cos(cycle-.41),.2,1)
  const bounce=waiting?0:.013*sin(4*cycle-.27)
  const hand=new T.Vector3(side*(.13-.031*pull)+.016*sin(cycle),
    (waiting?.727:.808)+(waiting?.113:.046)*pull+bounce,
    (waiting?.375:.42)-(waiting?.081:.052)*pull+.012*sin(2*cycle+side))
  reachHand(out,i,spine,hand,{curl:1.09})
}

// Counter and conversation keys. Time, palm position, finger curl.
// Keep the wrists above the counter as one hand follows the other.
const gestures={
  [rig.offer]:[
    [[0,-.19,1.06,.27,.52],[.2,-.113,1.18,.351,.56],[.41,-.047,1.135,.505,.2],
      [.64,-.1,1.108,.464,.17],[.8,-.18,1.16,.318,.22]],
    [[0,.164,1.025,.263,.64],[.21,.09,1.149,.377,.72],[.39,.096,1.122,.47,.48],
      [.64,.19,1.073,.415,.29],[.87,.168,1.118,.309,.41]]],
  [rig.enquire]:[
    [[0,-.21,.852,.176,.34],[.21,-.14,1.13,.295,.26],[.34,-.16,1.27,.357,.23],
      [.52,-.174,1.176,.46,.19],[.64,-.158,1.195,.409,.24],[.84,-.196,1.077,.314,.35]],
    [[0,.194,.884,.224,.3],[.22,.129,.945,.242,.38],[.58,.182,1.013,.269,.3],[.8,.217,.902,.2,.26]]],
  [rig.explain]:[
    [[0,-.22,.829,.237,.3],[.21,-.119,1.185,.305,.34],[.39,-.295,1.242,.408,.2],
      [.58,-.25,1.157,.421,.23],[.69,-.269,1.213,.38,.26],[.82,-.174,1.07,.251,.33]],
    [[0,.182,.892,.185,.41],[.21,.084,1.052,.273,.31],[.4,.12,1.106,.338,.18],
      [.64,.217,.96,.291,.25],[.86,.217,.805,.14,.42]]],
  [rig.sorting]:[
    [[0,-.212,1.034,.352,.39],[.22,-.239,1.017,.54,.65],[.39,-.161,1.095,.499,.72],
      [.62,-.05,1.031,.353,.59],[.83,-.128,1.06,.318,.33]],
    [[0,.122,1.078,.348,.64],[.26,.057,1.055,.362,.31],[.49,.18,1.12,.428,.41],
      [.67,.242,1.019,.519,.57],[.76,.224,1.063,.521,.48]]],
  [rig.inspect]:[
    [[0,-.16,.947,.234,.47],[.29,-.087,.987,.301,.37],[.57,-.074,1.041,.321,.25],[.83,-.127,.994,.285,.38]],
    [[0,.15,.952,.251,.39],[.31,.096,.974,.283,.43],[.59,.081,1.022,.298,.53],[.83,.137,.982,.266,.52]]],
  [rig.listen]:[
    [[0,-.21,.778,.149,.32],[.34,-.184,.855,.223,.31],[.65,-.206,.783,.18,.3]],
    [[0,.21,.796,.163,.23],[.28,.126,1.027,.242,.44],[.45,.077,1.12,.219,.39],[.68,.168,.918,.245,.33]]],
  [rig.restless]:[
    [[0,-.228,.766,.143,.27],[.39,-.232,.794,.148,.31],[.69,-.209,.801,.176,.3]],
    [[0,.22,.802,.18,.32],[.17,.177,1.093,.285,.38],[.3,.079,1.273,.181,.68],
      [.43,.06,1.23,.187,.77],[.59,.102,1.049,.219,.55],[.76,.198,.833,.208,.37]]]
}

function gesture(out,i,spine,keys,t){
  const list=keys[i]
  const j=list.findLastIndex(k=>k[0]<=t)
  const a=list[j],b=list[(j+1)%list.length]
  const u=smoothstep(t,a[0],b[0]||1)
  const at=k=>a[k]+u*(b[k]-a[k])
  reachHand(out,i,spine,new T.Vector3(at(1),at(2),at(3)),{curl:at(4)})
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
function station(side,working,driving,sitting,coach,cab){
  const spread=driving?.033:sitting?.014:working?.034:.009
  // Plant both heels on the raised ribs. The curved dashboard takes a
  // little more room at the outside boot than the flat hansom tread.
  const along=driving?(coach&&!cab?.38:.402)+.007*side:sitting?.389+.042*side:side*(working?-.082:.032)
  return shift(side*spread,driving?rig.driverTread+(coach?.006:0):0,along)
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

// The tread stands outside the platform. Keep the loaded foot planted
// until the other sole is clear of the lip. The root uses the same rise.
function tramFoot(i,t){
  const {y,z}=rig.tramRise(t)
  const swing=(a,b)=>smoothstep(t,a,b)
  const h=i?.438*swing(0,.205)+.306*swing(.62,.842):.744*swing(.26,.56)
  const step=i?.28*swing(.11,.26)+.447*swing(.733,.977):.727*swing(.373,.685)
  const approach=1-swing(0,.197)
  const trailing=i?rig.travel(rig.tramArrival+.5,rig.stepLength[rig.walk])*approach:0
  const lift=i?sin(PI*swing(0,.27))+sin(PI*swing(.62,.977)):sin(PI*swing(.26,.685))
  const across=(2*i-1)*(rig.trackOffset-rig.hipOffset)*(1-swing(i?0:.26,i?.205:.56))
  return shift(across,h+.074*lift-y,step+trailing-1.414-z)
}

function platformHand(out,i,spine,cycle,driver,boarding){
  const side=2*i-1
  if(driver){
    // Both leathers and the cane terminate here in the platform frame.
    const hand=i?new T.Vector3(.076,1.043,.388):new T.Vector3(-.11,1.081,.406)
    reachHand(out,i,spine,hand,{curl:1.15,palm:new T.Vector3(...rig.reinGrip(side))})
  }else if(boarding){
    const arm=sin(cycle*.5)
    reachHand(out,i,spine,new T.Vector3(side*(.222+.084*arm),.733+.426*arm,.146+.162*arm),{curl:.4})
  }else{
    // One hand follows the satchel strap while the other offers a fare.
    const give=smoothstep(sin(cycle-.6),-.24,.98)
    const hand=i?new T.Vector3(.061,1.222+.057*cos(cycle),.189):
      new T.Vector3(-.086,.941+.104*give,.221+.147*give)
    reachHand(out,i,spine,hand,{lap:!i,curl:i?.87:.66-.42*give})
  }
}

const morrisGrip={radius:.178,reach:.444,tilt:-Math.atan2(.62,.785)}
export function motoristPose(phase,grip,clip){
  return pose(clip,phase,grip)
}

function pose(clip,phase,grip=morrisGrip){
  const out=[],cycle=phase*PI*2,length=rig.stepLength[clip]
  const barrow=clip===rig.pushBarrow||clip===rig.holdBarrow
  const factory=clip>=rig.stirPan&&clip<=rig.punchClock
  const pram=clip===rig.pushPram||clip===rig.pramWait||clip===rig.pramTurn||barrow
  const dog=clip===rig.walkDog||clip===rig.dogWait||clip===rig.dogTurn
  const keys=gestures[clip],child=clip===rig.hurry||clip===rig.childDress
  const steering=clip===rig.tiller
  const working=clip===rig.tend||clip===rig.feed||clip===rig.liftCloth||clip===rig.observe||
    factory&&!barrow&&clip!==rig.cutFruit&&clip!==rig.carryCrate&&clip!==rig.ledger
  const stable=clip>=rig.leadHorse&&clip<=rig.offerPail
  const hitching=clip>=rig.rubDown&&clip<=rig.offerPail
  const climbing=clip===rig.boardCab||clip===rig.climbBox,ducking=clip===rig.stoop
  const carrying=clip===rig.carry||clip===rig.hold||clip===rig.carryCrate
  const cab=clip===rig.rank||clip===rig.cab||clip===rig.cabHold
  const coach=cab||clip===rig.boxDrive||clip===rig.boxWait||clip>=rig.boxHold&&clip<=rig.wagonetteStop
  const signalling=clip===rig.signalRight||clip===rig.signalLeft
  const motoring=clip===rig.motorist||signalling||clip===rig.changeGear||clip===rig.motorBrace
  const waiting=clip===rig.waiting||clip===rig.rank||clip===rig.boxWait
  const driving=clip===rig.driving||clip===rig.cartHold||coach||waiting||motoring
  const platform=clip===rig.tramDrive||clip===rig.collectFare,boarding=clip===rig.tramStep
  const tram=clip===rig.tramSeat||clip===rig.tramWatch
  const pub=clip>=rig.seatSip&&clip<=rig.barTurn||clip===rig.capePull
  const bench=pub&&clip<=rig.seatListen||clip===rig.cutFruit||clip===rig.ledger
  const afloat=clip===rig.puntSeat,sitting=clip===rig.seated||clip===rig.sitWatch||tram||driving||afloat||bench
  const turning=clip===rig.turn||clip===rig.pramTurn||clip===rig.dogTurn||clip===rig.barTurn
  const effort=turning?.42:length/.68,slow=clip===rig.elder||clip===rig.slowDress
  const ease=clip===rig.amble?.78:carrying?.58:slow?.83:child?1.28:clip===rig.cautious?.71:1
  const sway=sin(cycle-.13)*effort,reach=cos(cycle+.12)*effort*ease
  const rest=clip===rig.idle||clip===rig.talk||clip===rig.pramWait||clip===rig.dogWait||!!keys
  const watch=clip===rig.observe
  // The foot goes out first. The body overshoots and drops onto that knee,
  // the far arm rises, then the shoulders recover before the head comes up.
  const unsteady=clip===rig.sway?.48:clip>=rig.stagger&&clip<=rig.recoverRight?1:0
  const catchSide=clip>=rig.catchLeft&&clip<=rig.recoverRight?(clip<=rig.recoverLeft?-1:1):0
  const at=catchSide?rig.brace(clip,phase):2
  const tip=smoothstep(at,-.29,.049)-smoothstep(at,.083,.41)
  const bend=smoothstep(at,-.09,.093)-smoothstep(at,.13,.49)
  const arms=smoothstep(at,-.25,.074)-smoothstep(at,.21,.71)
  const downcast=smoothstep(at,-.14,.205)-smoothstep(at,.31,.84)
  // Move the centre of mass over the planted leg. During single support
  // the unloaded hip drops while the shoulder above it rises. The lowest
  // point follows heel strike as the knee accepts the weight.
  const weight=rest?.039*sin(cycle)+.012:working||hitching?.032*sin(cycle-.23):steering?.017*sin(cycle):0
  const balance=weight-(turning?.079:.033)*sway-.044*unsteady*sin(cycle-.49)+.084*catchSide*tip
  const drop=max(.013,.105*length*length-.013)+(child?.016:0)
  const load=clip===rig.liftCloth?.052*(1-sin(cycle))*.5:
    clip===rig.hookTrace?.144:clip===rig.bellyBand?.063:clip===rig.liftShaft?.171*max(0,1-6*phase):
    climbing?.109+.045*cos(2*cycle):ducking?.226:0
  const lift=sitting?(driving?rig.seatHeight+.09:tram?.523:bench?.559:.548)-.86:
    boarding?-.115*sin(phase*PI)**2:platform?-.014:
    effort?-.01-drop*cos(cycle+.13)**2-.013*unsteady-.075*bend:
    working||hitching||climbing||ducking?-.021-load-.006*cos(2*cycle):steering?-.049-.011*cos(cycle):-.011+.003*cos(cycle)
  const retreat=working&&!watch||hitching||ducking?-.041-load*.61:carrying?-.017:steering?-.031:.025*tip
  const hip=out[rig.pelvis]=shift(balance,lift,retreat)
    .multiply(pivot(0,.86,0,0,.103*reach+.55*weight,-.042*sway+.83*weight))
  let lean=slow?.128:clip===rig.brisk?.098:.057,twist=-.103*reach,roll=.03*sway
  if(rest){roll=-weight*.52;twist=.052*cos(cycle+.31);lean=.026+.014*sin(cycle-.56)}
  if(clip===rig.amble)lean=.024
  if(pram){
    lean=.108+.013*cos(2*cycle)
    twist*=.4
  }
  let bounce=0,scan=0
  if(unsteady){
    lean+=unsteady*(.044+.047*sin(cycle-.93))+.245*tip
    roll+=unsteady*(.099*sin(cycle-.82)+.022*cos(2*cycle))-.20*catchSide*tip
    twist+=.075*unsteady*sin(cycle-.68)+.105*catchSide*arms
    scan=.31*unsteady*sin(cycle-1.6)+.33*catchSide*downcast
  }else if(keys){
    const reach=smoothstep(sin(cycle-1.17),-.68,.89)
    const looking=clip===rig.sorting||clip===rig.inspect
    lean+=looking?.108+.156*reach:clip===rig.offer?.197*reach:clip===rig.listen?.069:.054*reach
    twist+=clip===rig.sorting?.176*sin(cycle):.116*reach
    roll+=.028*sin(cycle+.08)
    scan=looking?.76*cos(cycle-.14):.27*sin(cycle-.69)
    bounce=-.011*reach
  }else if(child){
    lean=.099+.032*cos(2*cycle-.35)
    twist=-.167*reach
    roll=.069*sway
    scan=.24*sin(cycle-.83)
  }else if(clip===rig.purposeful){
    lean=.104-.018*sin(2*cycle)
    roll=.053*sway
    twist=-.148*reach
  }else if(clip===rig.cautious){
    lean=.141+.018*cos(2*cycle)
    twist=-.056*reach
    scan=.27*sin(cycle)
  }else if(stable){
    // Brace across the pull and lean right down for the trace eye.
    // The leading hand stays clear of the front of the moving shoulder.
    if(hitching){
      lean=clip===rig.hookTrace?.84:clip===rig.bellyBand?.57:clip===rig.gatherReins?.121:
        clip===rig.liftShaft?.097+.73*max(0,1-6*phase):.204+.073*sin(cycle)
      twist=.095*cos(cycle)
      roll=.038*sin(cycle)
    }else scan=-.66+.27*cos(cycle)
  }else if(climbing||ducking){
    lean=ducking?.937+.04*cos(cycle):.36+.065*sin(cycle)
  }else if(clip===rig.punchClock){
    // Shift the weight over the pressing hand only once the card is in.
    const press=smoothstep(phase,.375,.5)-smoothstep(phase,.531,.72)
    lean=.083+.056*(1-cos(cycle))+.038*press
    roll=-.037*press
    twist=.066*sin(cycle)
  }else if(factory&&!barrow&&!carrying){
    const reach=.5-.5*cos(cycle)
    lean=clip===rig.stirPan?.265+.086*cos(cycle):
      clip===rig.passCrate?.18+.279*reach:.257+.089*reach
    twist=.087*sin(cycle)
    roll=-.045*sin(cycle)
    scan=.239*sin(cycle-.32)
  }else if(working){
    lean=watch?.085:clip===rig.tend?.342+.052*cos(cycle):.224-.108*sin(cycle)
    twist=clip===rig.liftCloth?.021*sin(cycle):.126*cos(cycle)
    roll=-.048*sin(cycle)
    scan=(watch?.93:.46)*sin(cycle+.3)
    bounce=.008*sin(2*cycle)
  }else if(carrying){
    lean=.173+.016*cos(2*cycle)
    scan=.24*sin(cycle-.35)
  }else if(pub){
    const talk=clip===rig.seatTalk||clip===rig.standTalk
    const emphasis=talk?smoothstep(sin(cycle-.56),-.23,.78):0
    const reach=clip===rig.serve?phase:clip===rig.receive?1-phase:0
    lean=(bench?.095:.041)+.018*sin(cycle)+.085*emphasis+.139*smoothstep(reach,0,.85)
    twist=.053*sin(cycle)+.096*emphasis
    scan=(talk?.56:.29)*sin(cycle)
    roll=.014*sin(2*cycle)+.029*emphasis
    bounce=.006*sin(2*cycle)
  }else if(platform){
    const driver=clip===rig.tramDrive
    lean=(driver?.076:.042)+.026*sin(2*cycle)
    roll=.017*cos(cycle)
    scan=(driver?.71:1.34)*sin(cycle-.43)
    twist=(driver?.058:.128)*cos(cycle+.24)
    bounce=.005*cos(3*cycle)
  }else if(boarding){
    lean=.084+.252*sin(PI*phase)
    roll=.045*sin(2*cycle)
  }else if(waiting){
    // Shift weight, watch the rank, then bend to gather a rein.
    scan=smoothstep(sin(cycle-.4),.16,.93)-.64*smoothstep(-sin(cycle+.38),.53,.97)
    lean=.052+.064*cos(cycle+.17)+.048*sin(2*cycle)
    twist=.186*scan
    roll=.051*sin(cycle-.22)
    bounce=.009*sin(2*cycle)
  }else if(motoring){
    lean=clip===rig.motorBrace?.211:.106
    scan=-.63*(phase-.5)
    twist=scan*.17
  }else if(clip>=rig.cartHold&&clip<=rig.wagonetteStop){
    lean=-.034
    roll=clip>=rig.victoriaStop?.108:0
    twist=-.066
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
    if(clip===rig.sitWatch||clip===rig.tramWatch){
      const turn=smoothstep(sin(cycle-.6),-.34,.83)
      scan=-1.67*turn
      lean+=.07*turn
      twist-=.24*turn
      roll+=.064*turn
    }
  }else if(steering){
    // Under the bridges the steerer braces on the stern deck, eyes
    // forward. The tiller passes outside the left elbow.
    lean=.262+.029*cos(cycle)
    twist=.112+.03*sin(cycle)
    roll=.033+.024*sin(cycle)
    scan=.51*sin(cycle-.84)-.21
  }else if(clip===rig.pilot){
    lean=.116+.026*sin(cycle)
    twist=.043*sin(cycle+.62)
    roll=.023*cos(cycle)
  }
  if(cab){
    lean+=.027+.026*sin(cycle-.4)
    twist+=.098*sin(cycle+.43)
  }
  const spine=out[rig.chest]=shift(balance,lift+bounce,retreat-.005)
    .multiply(pivot(0,.96,0,lean,twist,roll))
  // The neck takes up part of the vertical travel and shoulder twist.
  const nod=.016*sin(2*cycle-.72)*effort+(rest?.014*sin(2*cycle+.42):0)
  const pitch=hitching?(clip===rig.gatherReins?-.251:clip===rig.liftShaft?.25-1.07*phase:.141-.47*lean):
    working?(clip===rig.liftCloth?-.18*sin(cycle):.139):driving?-.54*lean+.023*sin(2*cycle):
    clip===rig.sorting||clip===rig.inspect?.22+.047*cos(cycle):clip===rig.cautious?.052:-.69*lean
  // At a pause the walker looks into the hood or down at the dog.
  const glance=(pram||dog)&&rest?smoothstep(sin(cycle),.11,.81):0
  out[rig.head]=shift(0,-.17*lift*effort-.38*bounce,0).multiply(spine).multiply(pivot(0,1.475,.012,
    pitch+nod+glance*(pram?.4:.64)+.225*downcast+.023*unsteady,
    .081*cos(cycle-.22)*effort*ease+.31*scan+(dog?.56*glance:0),(-.69+.32*unsteady)*roll))
  for(let i=0;i<2;i++){
    const side=i*2-1
    leg(out,i,hip,boarding?tramFoot(i,phase):platform?shift(side*.051,0,side*.059):
      climbing?stepUp(i,phase,clip):
      motoring?shift(.004*side,.281,.485):afloat?shift(0,.292,.249).multiply(station(side,false,false,true)):
      length||turning?shoe((phase+i*.5)%1,length,turning,side,rig.extraTrack(clip,phase,side)):
      station(side,working||steering||hitching,driving,sitting,coach,cab))
    out[rig.coat+i]=coatTail(hip,out[rig.thigh+i],side,sitting,sway)
    if(pub||factory&&!barrow)continue
    if(platform||boarding){
      platformHand(out,i,spine,cycle,clip===rig.tramDrive,boarding)
      continue
    }
    if(pram){
      barGrip(out,i,spine,rig.pramGrip)
      continue
    }
    if(dog&&i){
      reachHand(out,i,spine,new T.Vector3(...rig.leadGrip),{curl:1.17})
      continue
    }
    if(keys){
      gesture(out,i,spine,keys,phase)
      continue
    }
    if(stable||climbing||ducking){
      stableGrip(out,i,spine,clip,phase,reachHand)
      continue
    }
    if(steering){
      const hand=i?new T.Vector3(.229+.018*sin(cycle),.719,.163+.031*cos(cycle)):
        new T.Vector3(-.299,1.326,.273)
      reachHand(out,i,spine,hand,{curl:i?.21:1.11,lap:!i})
      continue
    }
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
      if(motoring){
        // A right-hand drive signal clears the side of the car. The
        // two gestures and the gear lever reach are illustrative.
        if(!i&&signalling){
          const hand=new T.Vector3(-.18,1.334,0).applyMatrix4(spine)
          hand.add(clip===rig.signalRight?new T.Vector3(-.61,.026,.08):new T.Vector3(-.41,.26,.145))
          reachHand(out,i,spine,hand,{curl:.08})
          continue
        }
        if(i&&clip===rig.changeGear){
          reachHand(out,i,spine,new T.Vector3(.246,.576,.342),{curl:.97})
          continue
        }
        // The patron faces +Z. Tilt both grips into the plane of the
        // wheel and sample the clip by steering angle, not elapsed time.
        const angle=(phase-.5)*2+side*.23
        const h=side*grip.radius*sin(angle)
        const hand=new T.Vector3(side*grip.radius*cos(angle),.881+cos(grip.tilt)*h,grip.reach-sin(grip.tilt)*h)
        reachHand(out,i,spine,hand,{curl:1.1})
      }else if(driving)holdReins(out,i,spine,cycle,waiting,coach,cab,clip)
      else if(sitting)reachHand(out,i,spine,new T.Vector3(side*.102,(afloat?.701:.583)-side*.01,.292+side*.03+.006*sin(cycle+side)),{lap:true})
      else barGrip(out,i,spine,rig.controls)
      continue
    }
    // Lead with the opposite shoulder, then flex and draw the hand
    // inwards on the forward stroke. A conversation has a brief beat
    // of emphasis and a much slower return to the resting position.
    const beat=clip===rig.talk&&!i?smoothstep(sin(cycle-1),-.66,.81):0
    const swing=side*effort*ease*(1+side*.055)*cos(cycle-.09+.047*side)
    const pitch=.114-.231*swing-.214*beat+(rest?.021*sin(cycle+side):0)-.27*arms
    const open=.026+.015*effort+.073*beat+unsteady*(.121+.067*side*sin(cycle-.22))+
      arms*(side===catchSide?.34:.83)
    out[rig.upperArm+i]=spine.clone().multiply(pivot(side*.18,1.334,0,pitch,-side*.11,side*open))
    const bend=(child?.51:clip===rig.purposeful?.282:.179)+.106*side*effort*ease*cos(cycle-.46)+
      beat*(1.16+.17*sin(2*cycle))+.18*arms
    out[rig.forearm+i]=out[rig.upperArm+i].clone().multiply(
      pivot(side*.22,1.035,.006,-bend,-side*(.092*swing+.17*beat),side*.01))
    out[rig.fingers+i]=out[rig.forearm+i].clone().multiply(
      pivot(side*.222,.695,.103,0,0,-side*(.14+.09*swing+.13*beat)))
  }
  // Pull the front and train independently from the waist, keeping
  // the cloth clear of the two moving boot uppers through swing.
  let front=0,back=0
  if(clip===rig.dress||clip===rig.quickDress||clip===rig.childDress||clip===rig.slowDress||pram||dog||unsteady){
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
  const caseGrip=clip===rig.seated?new T.Vector3(.216,.411,.526):
    climbing?new T.Vector3(.076,.97,.424):
    new T.Vector3(shoulder.x+.107,shoulder.y-.638,shoulder.z+.049+.055*cos(cycle-.33)*effort)
  handle(out,spine,caseGrip,false,-.085*effort*cos(cycle-.83))
  const adjust=clip===rig.adjust
  handle(out,spine,new T.Vector3(.27-.013*sway,adjust?1.038:.969+.43*lift,
    adjust?.319:.35+.016*reach),true)
  if(clip===rig.fielding)cricketPose(out,phase,leg,reachHand,pivot)
  if(clip>=rig.batting&&clip<=rig.bowlRun)wicketPose(out,clip,phase,leg,reachHand,pivot)
  if(clip>=rig.knock&&clip<=rig.tea)townPose(out,clip,phase,reachHand,pivot)
  if(pub)pubPose(out,clip,phase,reachHand,pivot)
  if(factory)cooperPose(out,clip,phase,reachHand,pivot)
  if(clip===rig.cycling||clip===rig.balancing)cyclingPose(out,clip,phase,leg,reachHand,pivot)
  if(clip===rig.punt)riverPose(out,phase)
  // The apron clears the knees in front, a gown streams behind.
  // Coat skirts pick up opposing motion from the legs at each vent.
  const liftApron=.055+.17*abs(sweep)+.056*sin(cycle)+(working?.22:0)
  out[rig.apron]=hip.clone().multiply(pivot(0,.92,.11,-liftApron,.051*trail,.057*sweep))
  out[rig.gown]=hip.clone().multiply(pivot(0,.99,-.093,.043+.16*abs(sweep),-.121*trail,.082*sweep))
  let easeHem=0
  for(let i=0;i<2;i++){
    const side=2*i-1
    const flap=sitting?0:side*(.168*sweep+.064*trail)
    out[rig.coatHem+i]=out[rig.coat+i].clone().multiply(pivot(side*.1,.719,-.023,flap,.27*flap,-.53*flap))
    if(effort){
      const leg=new T.Vector3(side*rig.hipOffset,.516,.101).applyMatrix4(out[rig.thigh+i])
      const cloth=new T.Vector3(side*rig.hipOffset,.56,.179).applyMatrix4(out[rig.coatHem+i])
      easeHem=max(easeHem,leg.z-cloth.z)
    }
    const curl=signalling&&!i?.08:driving||carrying||steering&&!i||stable||pram||dog&&i?.73:pub?.55:working?.42:keys?.26:.15+.079*cos(cycle-.15+PI*i)
    out[rig.tips+i]=out[rig.fingers+i].clone().multiply(pivot(.216*side,.671,.103,0,0,-side*curl))
  }
  // A fastening just above the knees lifts both quarters together.
  if(easeHem)for(let i=0;i<2;i++)out[rig.coatHem+i].premultiply(shift(0,.14*easeHem,easeHem))
  out[rig.caseTips]=out[rig.caseFingers].clone().multiply(pivot(.216,.671,.103,0,0,-.72))
  out[rig.rainTips]=out[rig.rainFingers].clone().multiply(pivot(.216,.671,.103,0,0,-.84))
  if(clip>=rig.fieldCamera&&clip<rig.photograph+rig.cameraPitches.length)
    cameraPose(out,clip,phase,reachHand,pivot)
  return out
}

// Three RGBA16F texels per bone, rows stored transposed for dot products.
// Duplicate the first pose at the end to filter across the wrap.
export function motionAtlas(companionPose){
  const data=new Uint16Array(rig.poseClips*(rig.samples+1)*rig.joints*12)
  let at=0
  for(let c=0;c<rig.poseClips;c++)for(let k=0;k<=rig.samples;k++){
    const t=k/rig.samples
    // Keep the animal meshes out of the static builders which also
    // use the arm and leg solvers for figures at work.
    const bones=c>=rig.rolling&&c<rig.fieldCamera?companionPose(c,t,hinge,segment,pivot):pose(c,t)
    for(const matrix of bones)
      for(let i=0;i<3;i++)for(let j=0;j<4;j++)
        data[at++]=T.DataUtils.toHalfFloat(matrix.elements[i+4*j])
  }
  return data
}
