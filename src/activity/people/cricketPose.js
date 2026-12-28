import * as T from '../../../lib/three.module.min.js'
import * as rig from './rig.js'

const {smoothstep}=T.MathUtils

// A single grounded action. Set before the delivery, take the moving ball
// in both hands at frame 12, transfer to the right and release at frame 22.
// The small backward movement of the hips lets the knees come forwards
// without the heels rising out of the turf.
export function cricketPose(out,phase,leg,reachHand,pivot){
  const frame=phase*rig.samples
  const pulse=(a,b,c,d)=>smoothstep(frame,a,b)-smoothstep(frame,c,d)
  const ready=pulse(0,5,12,18),low=pulse(6,12,12,18)
  const draw=pulse(12,18,18,23),throwing=pulse(18,22,22,26),follow=pulse(21,26,26,32)
  const gather=pulse(12,15,15,18),arc=pulse(18,20,20,22),extend=pulse(22,23,23,26)
  const shift=.079*(draw-follow),drop=.054*ready+.288*low+.06*follow
  const lean=.056+.262*ready+1.07*low-.13*draw+.28*follow
  const twist=.56*draw-.33*throwing-.5*follow
  const hip=out[rig.pelvis]=new T.Matrix4().makeTranslation(shift,-drop,-.141*low)
    .multiply(pivot(0,.86,0,.33*lean,.32*twist))
  const spine=out[rig.chest]=new T.Matrix4().makeTranslation(shift,-drop,-.139*low)
    .multiply(pivot(0,.88,0,lean,twist))
  out[rig.head]=spine.clone().multiply(pivot(0,1.475,.012,-.69*lean+.64*low,-.84*twist))
  for(let i=0;i<2;i++){
    const side=2*i-1
    const step=i?pulse(12,15,15,19):pulse(15,18,18,21)
    const foot=new T.Matrix4().makeTranslation(side*(.009+.065*ready+.058*draw),.052*step,
      side*(.032-.074*ready-.145*(draw+throwing)))
      .multiply(pivot(side*rig.hipOffset,0,0,0,.17*side))
    leg(out,i,hip,foot)
    out[rig.coat+i]=hip
    const hand=new T.Vector3(.245*side,.712,.109)
    const reach=(x,y,z,w)=>hand.lerp(new T.Vector3(x,y,z),w)
    reach(.141*side,.624,.342,ready)
    reach(.052*side,.101,.56,low)
    if(i){
      reach(.478,1.59,-.295,draw)
      reach(.195,1.691,.498,throwing)
      reach(-.126,.95,.449,follow)
      // Carry the ball outside the rising knee and shoulder, then lead
      // with the elbow. The fingers pass the ear on the forward arc.
      hand.x+=.17*gather+.13*arc
      hand.z+=.36*gather+.13*extend
      hand.y+=.23*arc
    }else{
      reach(-.171,1.267,.586,draw)
      reach(-.347,1.04,.323,throwing)
      reach(-.424,1.013,-.08,follow)
    }
    reachHand(out,i,spine,hand,{curl:.15+.72*(low+draw)+.34*throwing})
  }
}
