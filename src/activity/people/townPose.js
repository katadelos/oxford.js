import {Matrix4,Vector3} from '../../../lib/three.core.min.js'
import * as rig from './rig.js'

// Town tools rotate about the grip. The broom is the exception. Start
// from the paving and solve both hands up the moving shaft.
export function townPose(out,clip,phase,reachHand,pivot){
  const wave=Math.sin(2*Math.PI*phase),rise=(1+Math.cos(2*Math.PI*phase))*.5
  const spine=out[rig.chest],look=out[rig.head]
  const hand=(i,x,y,z)=>reachHand(out,i,spine,new Vector3(x,y,z),{curl:1.16})
  function tool(x,y,z,tilt=0,roll=0){
    return out[rig.bag]=new Matrix4().makeRotationX(tilt).multiply(new Matrix4().makeRotationZ(roll))
      .setPosition(x,y,z)
  }
  if(clip===rig.sweep){
    const shaft=tool(.44*wave,.016+.076*Math.max(0,2*rise-1),.595,-.246,.47*wave+.097)
    for(let i=0;i<2;i++){
      const grip=new Vector3(0,i?.819:1.175,0).applyMatrix4(shaft)
      reachHand(out,i,spine,grip,{curl:1.23})
    }
    look.multiply(pivot(0,1.475,.012,.33,.34*wave))
  }else if(clip===rig.tea){
    // The cup reaches the lip first, then tilts, and settles lower.
    const sip=(1-rise)**2
    const y=1.087+.42*sip,z=.305-.104*sip,x=.143-.114*sip
    tool(x,y,z,-.48*sip)
    hand(1,x+.076,y,z)
    hand(0,x-.041,y-.051,z)
    look.multiply(pivot(0,1.475,.012,.18-.235*sip,.09*wave))
  }else if(clip===rig.read){
    const y=1.169+.018*wave
    tool(0,y,.362,1.02).multiply(new Matrix4().makeTranslation(-.204,-.694,-.103))
    hand(0,-.106,y-.03,.352)
    hand(1,.106,y-.03,.352)
    look.multiply(pivot(0,1.475,.012,.485,.101*wave))
  }else if(clip===rig.hawk){
    const y=1.231+.294*rise
    tool(.31,y,.395,-.32).multiply(new Matrix4().makeTranslation(-.204,-.694,-.103))
    hand(1,.31,y,.395)
    hand(0,-.139,1.375+.055*wave,.221)
    look.multiply(pivot(0,1.475,.012,-.115,.35*wave))
  }else{
    // One impact at phase 1/2. Spend more time lifting than striking.
    const hit=(1-rise)**4
    if(clip===rig.knock){
      hand(0,-.129,1.419+.09*wave,.333+.23*hit)
    }else{
      const y=1.311-.283*hit,z=.311+.101*hit
      hand(1,.192,y,z)
      tool(.192,y,z,hit-1)
      hand(0,-.169,1.008,.481)
      look.multiply(pivot(0,1.475,.012,.24+.095*hit))
    }
  }
}
