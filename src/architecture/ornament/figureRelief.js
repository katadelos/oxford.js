import {Color,Matrix4,Vector3} from 'three'
import {posedBody} from '../../activity/people/posedBody.js'
import {sculpt} from '../../activity/people/wardrobe.js'
import {mouldings} from '../nearby.js'

// As in the glass chamber, pose and dress the pedestrian at full scale,
// rotate around the eyes, then place the figure on the panel. Only compress
// depth after solving the arms, so hand contacts survive the projection.
export function figureRelief(f,{x,y,z,scale,yaw=0,lean=0,look=0,bow=0,hands,
    dress,lady=false,detail=1,compression=.29,colour='#dcc6a0',range=85,bed,depthCurve}){
  const wardrobe=sculpt(0)
  dress(wardrobe)
  const costume=wardrobe.finish(()=>{})
  const body=posedBody(lady,hands,look,detail).filter(p=>Math.abs(p.joint)!==8)
  const pose=new Matrix4().makeRotationZ(lean).multiply(new Matrix4().makeRotationY(yaw))
  const nod=new Matrix4().makeRotationX(bow)
  const draw=mouldings(f,range),stone=new Color(colour),c=new Color()
  const a=new Vector3(),b=new Vector3()
  // A shallow carving may preserve facial volume while squeezing the
  // back into the wall. Apply the same depth map to attached props.
  const project=p=>[x+p.x,y+p.y,z+(depthCurve?depthCurve(p.z):p.z*compression)]
  function onPanel(point){
    const p=new Vector3().fromArray(point)
    p.y-=1.58
    return project(p.applyMatrix4(pose).multiplyScalar(scale))
  }
  function clip(points){
    if(bed===undefined)return points
    const panel=[]
    for(let i=0;i<3;i++){
      const a=points[i],b=points[(i+1)%3]
      if(a[2]>=bed)panel.push(a)
      if((a[2]-bed)*(b[2]-bed)<0){
        const t=(bed-a[2])/(b[2]-a[2])
        panel.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),bed])
      }
    }
    return panel
  }
  for(const {geometry,dye,joint} of body.concat(costume)){
    const pos=geometry.attributes.position,indices=geometry.index.array
    const shade=typeof dye==='number'?dye:dye==='hair'?.59:dye==='fixed'?.42:dye==='skin'?1.04:.91
    const points=Array.from({length:pos.count},(_,i)=>{
      const v=new Vector3().fromBufferAttribute(pos,i)
      v.y-=1.58
      if(joint===3)v.applyMatrix4(nod)
      return v.applyMatrix4(pose).multiplyScalar(scale)
    })
    for(let i=0;i<indices.length;i+=3){
      const u=points[indices[i]],v=points[indices[i+1]],w=points[indices[i+2]]
      const normal=a.subVectors(v,u).cross(b.subVectors(w,u)).normalize()
      // Retain the original fold shading on the flattened carving.
      const light=.687+.341*normal.y+.175*normal.z-.212*normal.x
      c.copy(stone).multiplyScalar(shade*light)
      const panel=clip([u,v,w].map(project))
      if(panel.length>=3)draw(c,...panel)
    }
  }
  return {onPanel,hands:hands.map(onPanel)}
}


// The eye anchor, head turn and nod are the same as for a complete
// figure. Terminate the shoulders at a closed circular bearing on the
// socle. A costume can dress this surface without needing dummy arms.
export function portraitBust(f,{dress,...pose}){
  return figureRelief(f,{compression:1,...pose,hands:[],dress(wardrobe){
    const {joint,loft}=wardrobe
    joint(0,1)
    loft([[1.012,0,0],[1.012,.092,.092],[1.047,.125,.098],
      [1.141,.206,.134],[1.206,.248,.146],[1.31,.253,.14],
      [1.368,.21,.116],[1.407,.117,.091],[1.455,.066,.068,.012]],'white',44)
    dress?.(wardrobe)
  }})
}
