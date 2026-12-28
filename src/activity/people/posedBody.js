import * as T from 'three'
import {figure} from './figure.js'
import {reachHand} from './motion.js'
import * as rig from './rig.js'

const bodies=new Map()

export function headPose(yaw){
  return new T.Matrix4().makeTranslation(0,1.493,.023)
    .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(.128,yaw,0)))
    .multiply(new T.Matrix4().makeTranslation(0,-1.493,-.023))
}


// Spare the modern hats, cuffs and everyday tailoring. Retain the same
// elbow blend as the walking sleeve and bend each hand round its prop.
export function posedBody(lady,hands,yaw,level=1){
  const bones=[],spine=new T.Matrix4()
  for(const [i,p] of hands.entries())reachHand(bones,i,spine,new T.Vector3(...p),{curl:.45})
  bones[rig.head]=headPose(yaw)

  const key=2*level+Number(lady)
  if(!bodies.has(key))bodies.set(key,figure(lady,level).filter(({joint,dye})=>
    joint===3?['skin','hair','fixed'].includes(dye):
      [1,8,9].includes(Math.abs(joint))||!joint&&dye==='skin'))
  // A bust needs the neck and posed head only. Skip the limb skinning
  // entirely when no hand targets are supplied.
  const parts=bodies.get(key)
  const selected=hands.length?parts:parts.filter(p=>!p.joint||p.joint===3)
  return selected.map(({joint,dye,geometry})=>{
    const p=geometry.attributes.position.clone()
    const side=+(joint<0),part=Math.abs(joint)
    const v=new T.Vector3(),w=new T.Vector3()
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j)
      if(part===3)v.applyMatrix4(bones[rig.head])
      else if(part===1||part===9){
        const y=v.y
        if(dye==='top')v.x*=1.064
        w.copy(v).applyMatrix4(bones[rig.forearm+side])
        if(part===9){
          v.applyMatrix4(bones[rig.fingers+side]).lerp(w,T.MathUtils.smoothstep(y,.684,.714))
        }else{
          v.applyMatrix4(bones[rig.upperArm+side]).lerp(w,1-T.MathUtils.smoothstep(y,.984,1.086))
        }
      }
      p.setXYZ(j,...v)
    }
    return {geometry:{attributes:{position:p,color:geometry.attributes.color},index:geometry.index},dye,joint,rest:geometry.attributes.position}
  })
}
