import * as T from '../../../lib/three.core.min.js'
import * as rig from './rig.js'

// In the road frame the chain runs to the rear (-X), a forward turn is
// clockwise about Z, and the rider's outstretched hands face +X.
export const crank={x:-.08,y:.303,r:.163,ratio:4.55}
export const bar={x:.34,y:1.057,z:.219}
export function cyclingPose(out,clip,phase,leg,reachHand,pivot){
  const balancing=clip===rig.balancing,a=2*Math.PI*phase
  const lean=balancing?.27:.39,roll=balancing?-.044:.009*Math.cos(a)
  const root=new T.Matrix4().makeTranslation(roll,balancing?-.027:.08,balancing?.005:-.19)
  const hip=out[rig.pelvis]=root.clone().multiply(pivot(0,.86,0,lean*.22))
  const chest=out[rig.chest]=root.multiply(pivot(0,.88,0,lean))
  out[rig.head]=chest.clone().multiply(pivot(0,1.475,.012,-.72*lean))
  for(let i=0;i<2;i++){
    const side=i*2-1,r=side*crank.r
    const foot=balancing&&!i
      ?new T.Matrix4().makeTranslation(-.233+rig.hipOffset,0,.017)
      :new T.Matrix4().makeTranslation(side*(.14-rig.hipOffset),
          crank.y-r*Math.sin(a)+.012,crank.x+r*Math.cos(a)-.10)
    leg(out,i,hip,foot)
    out[rig.coat+i]=hip
    reachHand(out,i,chest,new T.Vector3(side*bar.z,bar.y,bar.x),{curl:1.2})
  }
  out[rig.skirt]=out[rig.frontHem]=hip
}
