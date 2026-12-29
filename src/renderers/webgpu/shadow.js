import * as T from 'three'

// A retiring district can uncover older depth underneath it. Record the
// footprint of its submitted casters in this *fixed* light projection.
// Repaint complete texels, including every overlapping district, without
// disturbing the rest of the map or moving its sampling grid.
export function shadowFootprints(camera,side){
  const drawn=new WeakMap(),point=new T.Vector3()
  const clip=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const half=side/2,scale=half/camera.right
  let damage,region
  function include(rect,l,t,r,b){
    rect.l=Math.min(rect.l,l);rect.r=Math.max(rect.r,r)
    rect.t=Math.min(rect.t,t);rect.b=Math.max(rect.b,b)
  }
  return {
    add(root,sphere){
      let rect=drawn.get(root)
      if(!rect)drawn.set(root,rect={l:side,t:side,r:0,b:0})
      if(!sphere)return include(rect,0,0,side,side)
      point.copy(sphere.center).applyMatrix4(clip)
      const x=half*(1+point.x),y=half*(1-point.y),r=sphere.radius*scale+1
      include(rect,Math.max(0,Math.floor(x-r)),Math.max(0,Math.floor(y-r)),
        Math.min(side,Math.ceil(x+r)),Math.min(side,Math.ceil(y+r)))
    },
    retire(root){
      const rect=drawn.get(root)
      if(!rect)return
      drawn.delete(root)
      region=null
      if(damage)include(damage,rect.l,rect.t,rect.r,rect.b)
      else damage=rect
    },
    // Share the exact texel crop between street selection and submission.
    get region(){
      if(!damage)return
      if(region)return region
      const {l,t,r,b}=damage
      const crop=new T.Matrix4().set(
        side/(r-l),0,0,(side-r-l)/(r-l),
        0,side/(b-t),0,(t+b-side)/(b-t),
        0,0,1,0,
        0,0,0,1)
      return region=new T.Frustum().setFromProjectionMatrix(crop.multiply(clip))
    },
    repair(pass,clear){
      const {l,t,r,b}=damage
      pass.setScissorRect(l,t,r-l,b-t)
      pass.setPipeline(clear)
      pass.draw(3)
      damage=null
    }
  }
}
