// +X is the line of draught. The same distance clock drives road teams,
// canal horses and the four individual shoe impacts.
import {Bits,horseStride as stride,horseBackStride as backStride} from '../engine/simulation/protocol.js'
export {stride,backStride}
const {sin,cos,PI}=Math
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const legs=[-1,1].flatMap(side=>[true,false].map(hind=>({
  side,hind,z:side*(hind?.205:.184),
  hip:hind?2.267:3.448,knee:hind?2.106:3.441,ankle:hind?2.197:3.465
})))
export const shoeJoint=13,neckJoint=shoeJoint+legs.length
export const croupJoint=18,witherJoint=19,stifleJoint=20,earJoint=22,lidJoint=24,brushJoint=26,jointCount=27
export const trunkWeight=x=>ease((x-2.45)/.89)
// The pair share a draught bar. Keep the feet, shoe sounds and
// head movement on the same distance clock for each horse.
export const single=[{offset:0,phase:0}]
export const pair=[{offset:-.535,phase:0},{offset:.535,phase:.203}]
export const trot=pace=>ease((pace-1.84)/.79)
export const draught=motion=>motion?Bits.effort(motion.power)/(Bits.holding(motion.power)?-127:127):0
export function contact(leg,run){
  // Hind, then fore on each side at a walk. The forefoot moves towards
  // the opposite hind at a trot, leaving a slight separation of impacts.
  return (leg.side>0?.5:0)+(leg.hind?0:.241+.244*run)
}
// A short rein-back alternates diagonal pairs without suspension (FEI
// Dressage Rules, art. 406). In the half turn the near fore moves out
// before the off fore comes across. Both the skin and sound count these
// contacts forwards, even as the distance to the cab decreases.
const turnStep=PI/4
const turnOffset=leg=>leg.side<0?(leg.hind?.075:.5):(leg.hind?.54:.12)
export function hoofPhase(leg,travel,run,backing,turn){
  if(turn)return turn/turnStep+turnOffset(leg)
  if(backing)return -travel/backStride-contact(leg,1)
  return travel/stride-contact(leg,run)
}
export function landing(leg,run,weight,backing=false){
  const rest=leg.side*(leg.hind?.062:-.044)
  return leg.ankle+rest*(1-weight)+weight*(backing?-backStride:stride)*(.29-.076*run)
}

// Fit a model-space limb segment to its two moving endpoints. Preserve
// its cross-section and let only the long axis take up the extension.
function fit(m,x,y,u,v,X,Y,U,V){
  const a=u-x,b=v-y,r=Math.hypot(a,b),dx=U-X,dy=V-Y,h=Math.hypot(dx,dy)
  const c=(a*dx+b*dy)/(h*r),s=(a*dy-b*dx)/(h*r),k=(h/r-1)/(r*r)
  const xx=1+k*a*a,xy=k*a*b,yy=1+k*b*b
  const A=c*xx-s*xy,B=c*xy-s*yy,C=s*xx+c*xy,D=s*xy+c*yy
  m.set(A,B,0,X-A*x-B*y,C,D,0,Y-C*x-D*y,0,0,1,0,0,0,0,1)
}

// Solve at the planted shoe, after the carriage has taken up the
// crossfall. Keep the swing height above the local ground through a bend.
function footLevel(floor,frame,x,z){
  const m=frame.elements
  const y=m[1]*x+m[9]*z+m[13]
  const h=floor(m[0]*x+m[8]*z+m[12],m[2]*x+m[10]*z+m[14])
  return Math.max(-.18,Math.min(.18,(h-y)/m[5]))
}

// Muybridge, Animal Locomotion, plate 585 (Katydid in a sulky) and
// Wellcome V0048729 (cart horse). Match the heel roll, folded foreleg
// and lag of the hock. Timing and the change into road trot are inferred.
export function stepHorse(bones,travel,pace,centre=0,floor,frame=bones[0],inHand,motion){
  const turn=inHand?.turn,backing=!turn&&inHand?.backing
  const run=trot(pace),weight=ease(pace/(backing?.46:.76)),support=.58-.152*run
  const length=backing?-backStride:stride
  const cycle=turn?turn/turnStep:travel/length,beat=cycle*2*PI
  // In a long stand let one hind heel come up, weight passing over
  // the opposite hip. Keep the toe on the same spot on the bedding.
  const shift=inHand?.tie&&inHand.rest>35?sin(inHand.rest*.034+inHand.phase*6):0
  const rest=shift?ease((Math.abs(shift)-.68)/.045)*ease((inHand.rest-35)/3)
    *(1-ease(inHand.harness/.15))*(1-ease(pace/.23)):0
  // Pelvis and withers rise almost alternately in walk. At trot the
  // diagonal pair loads both ends of the back together.
  // Lean into the collar or brace against the breeching before solving
  // the joints. The shoes and the trace eyes on the axle stay planted.
  const pull=draught(motion)
  for(let i=0;i<2;i++){
    const phase=beat-(i?.241+.244*run:0)*2*PI
    const sink=weight*((.016+.017*run)*cos(2*phase-.27)-.005)
    const sway=weight*(.024-.018*run)*sin(phase-.11)
    const lean=pull*(i?.06:.036),brace=.026*Math.max(0,i?pull:-pull)
    bones[croupJoint+i].makeTranslation(weight*.012*sin(2*phase)+lean,sink-brace,sway-(i?0:.034*rest*Math.sign(shift)))
  }
  for(let i=0;i<4;i++){
    const leg=legs[i],{hind}=leg
    const t=hoofPhase(leg,travel,run,backing,turn),phase=t-Math.floor(t)
    const swing=Math.max(0,(phase-support)/(1-support))
    const lift=sin(PI*swing)**2*(turn?.83:backing?.76*weight:weight)
    const load=weight*sin(PI*Math.min(1,phase/support))**2
    let foot=landing(leg,run,weight,backing)-centre+length*weight*(ease(swing)-phase)
    const prop=hind&&leg.side*shift>0?rest:0,tip=.49*prop
    if(prop)foot+=.134*(1-cos(tip))+.135*sin(tip)
    let angle=0,across=0
    if(turn){
      // Hold the foot on its own circle about the saddle until lift.
      // Both the first and last placements are the standing stance.
      const n=Math.floor(t),mid=n-turnOffset(leg)+support/2
      const from=n===0?0:n===4?4:mid,to=n>=3?4:mid+1
      angle=turnStep*(from+(to-from)*ease(swing))-turn
      const radius=landing(leg,0,0)-2.91
      foot=2.91+radius*cos(angle)+leg.z*sin(angle)
      across=leg.z*(cos(angle)-1)-radius*sin(angle)
    }
    const rise=floor?footLevel(floor,frame,foot+.034,leg.z+across):0
    const roll=lift*(turn?-.12:backing?-.18+.44*cos(PI*swing):-.24-.85*cos(PI*swing))-tip
    const clearance=prop?.134*sin(tip)+.135*(cos(tip)-1):(roll<0?.124:.062)*Math.abs(sin(roll))
    const y=.136+rise+lift*(hind?.109:.144)*(1+.36*run)+clearance
    const hip=leg.hip-centre,knee=leg.knee-centre,ankle=leg.ankle-centre
    const j=2+i*2,delta=foot-ankle
    const m=bones[hind?croupJoint:witherJoint].elements
    const u=knee+delta*.544+lift*(hind?.064:.223)+m[12]-.076*prop
    const v=.58+.53*rise+lift*(hind?.127:.101)-delta*delta*.074-.026*load+.037*prop
    if(hind){
      const stifle=2.306-centre
      const k=stifle+delta*.285+.119*lift+m[12],h=.959+.102*lift-.052*delta+.38*rise+m[13]
      fit(bones[stifleJoint+(i>>1)],hip,1.408,stifle,.959,hip+m[12],1.408+m[13],k,h)
      fit(bones[j],stifle,.959,knee,.58,k,h,u,v)
    }else{
      fit(bones[j],hip,1.187,knee,.58,hip+delta*.227+m[12],1.187+m[13]+.043*lift,u,v)
    }
    fit(bones[j+1],knee,.58,ankle,.136,u,v,foot,y)
    const shoe=bones[shoeJoint+i],heel=ankle*cos(roll)-.136*sin(roll)
    const height=y-ankle*sin(roll)-.136*cos(roll)
    if(turn){
      // Let the knee take some lateral movement, the fetlock the rest.
      const a=bones[j].elements,b=bones[j+1].elements,top=hind?.959:1.187
      a[6]=.41*across/(.58-top);a[14]=-a[6]*top
      b[6]=.59*across/(.136-.58);b[14]=across-b[6]*.136
      const c=cos(angle),s=sin(angle),r=cos(roll),q=sin(roll)
      shoe.set(c*r,-c*q,s,foot-c*heel-s*leg.z, q,r,0,height,
        -s*r,s*q,c,across+s*heel+(1-c)*leg.z, 0,0,0,1)
    }else shoe.makeRotationZ(roll).setPosition(foot-heel,height,0)
  }
}

function swish(m,parent,h,angle){
  m.makeRotationX(angle).setPosition(0,h*(1-cos(angle)),-h*sin(angle)).premultiply(parent)
}

// Lower the crest under draught, then flex the poll a fraction of a beat
// later. Blend the root of the neck into the near shoulder at the collar.
export function carriage(bones,time,travel,pace,centre=0,turn=0,feed=0,drink=0,motion){
  const weight=ease(pace/1.24),phase=4*PI*travel/stride,t=time+.23*travel
  const rest=1-weight,dip=Math.max(0,sin(.73*t))**6
  const load=centre?.12:.07
  // Reach over the manger by lowering the neck while opening the angle
  // at the poll. The lower lip then works at about .95 m above the bed.
  const water=rest*drink,down=(rest-water)*feed
  const pull=draught(motion),alert=motion?Bits.alert(motion.controls)/127:0
  const tired=motion?Bits.wear(motion.controls)/100:0
  const reach=weight*((.078-.041*trot(pace))*sin(phase)-load)+(rest-down-water)*(.017*sin(1.64*t)-.246*dip)
    +down*(-.889+.019*sin(2.17*t)+.053*dip)+water*(-1.145+.005*sin(3.3*t))
    -.115*pull+.186*alert-.064*tired
  const nod=weight*.045*sin(phase-.61)+(rest-down-water)*(.028*sin(1.95*t)-.107*dip)
    +down*(.46+.022*sin(5.62*t)-.059*dip)+water*(1+.009*sin(3.3*t-.4))
    +.04*pull-.082*alert
  const look=rest*.173*sin(.84*t)+.23*turn
  const neck=bones[neckJoint].makeRotationZ(reach),head=bones[10]
  const x=3.43-centre,y=1.58
  neck.setPosition(x*(1-cos(reach))+y*sin(reach),y*(1-cos(reach))-x*sin(reach),0).premultiply(bones[witherJoint])
  const u=3.993-centre,v=2.117,a=cos(look),b=sin(look),c=cos(nod),s=sin(nod)
  const dx=u*c-v*s
  head.set(a*c,-a*s,b,u-a*dx, s,c,0,v-u*s-v*c, -b*c,b*s,a,b*dx, 0,0,0,1).premultiply(neck)
  for(let i=0;i<2;i++){
    const side=i?1:-1
    const swivel=Math.max(alert,Math.max(0,sin(1.72*t+side))**12)
    const earAngle=.035*sin(2*t)-.062*weight+.347*swivel
    const yaw=side*(.09+.66*swivel),r=cos(earAngle),q=sin(earAngle)
    const k=4.035-centre,h=2.21,w=.089*side
    const A=cos(yaw),B=sin(yaw),p=k*r-h*q
    bones[earJoint+i].set(A*r,-A*q,B,k-A*p-B*w,q,r,0,h-k*q-h*r,-B*r,B*q,A,w+B*p-A*w,0,0,0,1).premultiply(head)
    // Close both margins to a line just below the pupil. The fixed
    // brow and lower cheek keep their shape as the aperture narrows.
    const blink=Math.max(0,sin(1.5*t+.07*sin(4*t)+i*.016))**164
    const eyeX=4.114-centre,eyeY=i?2.029:2.035
    bones[lidJoint+i].set(1,0,0,0,
      -.148*blink,1-.986*blink,0,blink*(.148*eyeX+.986*eyeY-.003),
      0,0,1,-side*.005*blink,0,0,0,1).premultiply(head)
  }
  const fly=Math.max(0,sin(1.13*t))**8
  swish(bones[12],bones[croupJoint],1.52,.037*weight*sin(phase)+(.016+.307*fly)*sin(6*t))
  swish(bones[brushJoint],bones[12],1.066,.047*weight*sin(phase-.82)+(.037+.235*fly)*sin(6*t-.98))
}
