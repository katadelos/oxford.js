import * as T from '../../../lib/three.core.min.js'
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

// At the wicket the hand, willow and ball share a single clock.
// The two running rows retain the ordinary leg solver and shoe roll.
export function wicketPose(out,clip,phase,leg,reachHand,pivot){
  const batter=clip===rig.batting||clip===rig.batRun,keeper=clip===rig.keeping
  const running=clip===rig.batRun||clip===rig.bowlRun
  const turn=phase*2*Math.PI,swing=running?.88+.1*Math.cos(turn):phase*2.5-1
  const lift=smoothstep(swing,.45,1.25)
  const toss=smoothstep(phase,.5,.75),gather=smoothstep(phase,0,.5)
  const high=.5-.5*Math.cos(turn)
  if(!running){
    const drop=batter?.081-.04*lift:keeper?.17+.12*gather-.26*toss:.018
    const bend=batter?.25-.09*lift:keeper?.37+.16*gather-.41*toss:.132
    const twist=batter?-.61+.36*swing:keeper?0:-.33*Math.sin(turn)
    const retreat=keeper?-.113*(1-toss):batter?-.033:0
    const shift=batter?-.052:0
    const root=new T.Matrix4().makeTranslation(shift,-drop,retreat)
    const hip=out[rig.pelvis]=root.clone().multiply(pivot(0,.86,0,bend*.3,twist*.49))
    const chest=out[rig.chest]=root.multiply(pivot(0,.88,0,bend,twist,clip===rig.bowling?-.24*high:0))
    out[rig.head]=chest.clone().multiply(pivot(0,1.475,.012,-.71*bend,-.88*twist))
    for(let i=0;i<2;i++){
      const side=2*i-1
      const foot=new T.Matrix4().makeTranslation(side*(keeper?.137:batter?.044:.013),0,
        side*(keeper?.032:batter?.157:.103))
        .multiply(pivot(side*rig.hipOffset,0,0,0,(batter?-.42:0)+side*.17))
      leg(out,i,hip,foot)
      out[rig.coat+i]=hip
    }
  }
  // Rotate about the centre of the two gloves. During a drive the
  // face crosses the line of the ball 50 cm ahead of the batsman.
  if(batter)out[rig.bag]=new T.Matrix4().makeRotationX(-swing)
    .setPosition(-.29,running?.94+.034*Math.sin(turn):.94+.15*lift,.245)
  if(clip===rig.bowling)out[rig.parasol]=new T.Matrix4() // free ball
  for(let i=0;i<2;i++){
    const side=2*i-1
    let hand
    if(batter){
      hand=new T.Vector3(0,side*.054,0).applyMatrix4(out[rig.bag])
    }else if(keeper){
      hand=new T.Vector3(side*(.157-.092*gather),.64-.11*gather+.97*toss,.42+.1*gather)
    }else if(running){
      hand=new T.Vector3(side*.233,.984-.113*side*Math.cos(turn),.19+.21*side*Math.cos(turn))
    }else if(i){
      hand=new T.Vector3(.344,.76+.48*high,.15+.31*high+.11*Math.sin(turn))
    }else{
      hand=new T.Vector3(-.246,1.36-.63*Math.cos(turn),.113-.63*Math.sin(turn))
    }
    reachHand(out,i,out[rig.chest],hand,{curl:batter?1.18:keeper?.47:i?.38:1})
  }
}
