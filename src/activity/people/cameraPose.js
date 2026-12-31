import * as T from '../../../lib/three.core.min.js'
import * as rig from './rig.js'

// The umbrella, case and their grips are free while the camera is on
// its stand. Share the man's pose rows so the plate and his fingers
// sample exactly the same two instants on every display.
export const tripod=rig.parasol,back=rig.rainArm,front=rig.rainHand,
  plate=rig.caseArm,slide=rig.caseHand,bellows=rig.caseFingers,
  bulb=rig.rainFingers,iris=rig.caseTips

const {sin,PI}=Math
const {smoothstep}=T.MathUtils
const shift=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z)

export function cameraPose(out,clip,phase,reachHand,pivot){
  function grip(i,hand,curl){
    const side=2*i-1
    reachHand(out,i,out[rig.chest],hand,{curl})
    out[rig.tips+i]=out[rig.fingers+i].clone().multiply(pivot(.216*side,.671,.103,0,0,-side*.72))
  }
  if(clip<rig.photograph){
    // The folded legs bear on the shoulder and the other arm takes
    // the weight of the plate case through the ordinary case grip.
    grip(0,new T.Vector3(-.226,1.317,.316).applyMatrix4(out[rig.chest]),1.07)
    return
  }
  // Circa 1905. Extend the bed, inspect the ground glass, seat the
  // holder, draw the slide, squeeze the bulb, cover and unship.
  const t=phase*rig.exposure
  const motion=(a,b,c,d)=>smoothstep(t,a,b)-smoothstep(t,c,d)
  const extend=motion(1,4,24,27),focus=motion(4,6,10,12)
  const load=motion(12,14,21,23),draw=motion(14,15.5,19,20.5)
  const squeeze=motion(16.8,17.1,17.55,17.95)
  const lean=.079+.097*extend+.31*focus+.012*sin(2*PI*8*phase)
  const pitch=rig.cameraPitches[clip-rig.photograph]
  const bed=.12+.134*extend+.006*focus*sin(t*3)
  const spine=out[rig.chest]=out[rig.pelvis].clone().multiply(pivot(0,.96,0,lean))
  out[rig.head]=spine.clone().multiply(pivot(0,1.475,.012,.103-lean-.18*focus,.31*(1-load)*(1-focus)))
  const camera=out[back]=new T.Matrix4().makeRotationX(-pitch).setPosition(0,1.455,.68)
  out[tripod]=new T.Matrix4()
  out[front]=camera.clone().multiply(shift(0,0,bed-.134))
  out[bellows]=camera.clone().multiply(shift(0,0,-.134)).scale(new T.Vector3(1,1,bed))
  out[iris]=out[front].clone().multiply(shift(0,0,.104)).scale(new T.Vector3(1-squeeze*.95,1-squeeze*.95,1))
  out[plate]=camera.clone().multiply(shift(.26*(1-load),-.34*(1-load),-.201))
  out[slide]=out[plate].clone().multiply(shift(draw*.213,0,-.018))
  out[bulb]=shift(-.15,1.234-.025*squeeze,.566).scale(new T.Vector3(1,1-.29*squeeze,1))
  grip(0,new T.Vector3(-.25+.079*extend,1.02+.224*extend-.025*squeeze,.31+.207*extend),.77+.46*squeeze)
  grip(1,new T.Vector3(.139,.005,-.031).applyMatrix4(out[slide]),1.02)
}
