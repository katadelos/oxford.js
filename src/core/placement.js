import * as T from 'three'
import {world} from '../survey/southRoads.js'
import {surveyPoint} from '../landscape/terrain.js'

// A building gets one origin, yaw and sill datum. All parts, including signs,
// glazing, footprints and collision boxes, share this rigid transform.
export function placed(builder,X,Z,yaw,height,x=0,z=0){
  const matrix=new T.Matrix4().makeRotationY(yaw)
  const c=Math.cos(yaw),t=Math.sin(yaw),dx=X-c*x-t*z,dz=Z+t*x-c*z
  matrix.setPosition(dx,height,dz)
  const point=(a,b)=>[dx+c*a+t*b,dz-t*a+c*b]
  const shape=method=>(a,y,b,w,h,d,color,ry=0,...args)=>{
    const [u,v]=point(a,b)
    builder[method](u,y+height,v,w,h,d,color,ry+yaw,...args)
  }
  return {
    beforeBatch:builder.beforeBatch,
    matrix,point,height,box:shape('box'),gable:shape('gable'),
    cyl(a,y,b,r,R,h,color,n,rz,rx,ry=0){
      const [u,v]=point(a,b)
      builder.cyl(u,y+height,v,r,R,h,color,n,rz,rx,ry+yaw)
    },
    ball(a,y,b,w,h,d,color){
      const [u,v]=point(a,b)
      builder.ball(u,y+height,v,w,h,d,color,yaw)
    },
    beam(a,y,b,A,Y,B,w,color){
      const [u,v]=point(a,b),[U,V]=point(A,B)
      builder.beam(u,y+height,v,U,Y+height,V,w,color)
    },
    sign(label,a,y,b,w,h,bg,fg,ry=0){
      const [u,v]=point(a,b)
      builder.sign(label,u,y+height,v,w,h,bg,fg,ry+yaw)
    },
    footprint(a,b,w,d,ry=0){builder.footprint(...point(a,b),w,d,ry+yaw)},
    obstacle(a,b,w,d,ry=0){builder.obstacle(...point(a,b),w,d,ry+yaw)},
    block(a,b,w,d,trace=true){
      if(trace)builder.footprint(...point(a,b),w,d,yaw)
      builder.obstacle(...point(a,b),w,d,yaw)
    },
    add(o){o.applyMatrix4(matrix);builder.add(o)}
  }
}

export function level(builder,a,b){
  return placed(builder,0,0,0,surveyPoint(...world(a,b))[2])
}
