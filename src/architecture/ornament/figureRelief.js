import {Color,Matrix4,Vector3} from 'three'
import {posedBody} from '../../activity/people/posedBody.js'
import {sculpt} from '../../activity/people/wardrobe.js'
import {mouldings} from '../nearby.js'

// As in the glass chamber, pose and dress the pedestrian at full scale,
// rotate around the eyes, then place the figure on the panel. Only compress
// depth after solving the arms, so hand contacts survive the projection.
export function figureRelief(f,{x,y,z,scale,yaw=0,lean=0,look=0,bow=0,hands,
    dress,lady=false,compression=.29,colour='#dcc6a0',range=85}){
  const wardrobe=sculpt(0)
  dress(wardrobe)
  const costume=wardrobe.finish(()=>{})
  const body=posedBody(lady,hands,look).filter(p=>Math.abs(p.joint)!==8)
  const pose=new Matrix4().makeRotationZ(lean).multiply(new Matrix4().makeRotationY(yaw))
  const nod=new Matrix4().makeRotationX(bow)
  const draw=mouldings(f,range),stone=new Color(colour),c=new Color()
  const a=new Vector3(),b=new Vector3()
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
      draw(c,...[u,v,w].map(p=>[x+p.x,y+p.y,z+p.z*compression]))
    }
  }
}
