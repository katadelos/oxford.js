import * as T from 'three'
import {costs} from './inspection.js'
import {world} from '../survey/southRoads.js'
import {surveyPoint} from '../landscape/terrain.js'

// A building gets one origin, yaw and sill datum. All parts, including signs,
// glazing, footprints and collision boxes, share this rigid transform.
export function placed(builder,X,Z,yaw,height,x=0,z=0){
  const matrix=new T.Matrix4().makeRotationY(yaw)
  const c=Math.cos(yaw),t=Math.sin(yaw),dx=X-c*x-t*z,dz=Z+t*x-c*z
  matrix.setPosition(dx,height,dz)
  const east=(a,b)=>dx+c*a+t*b,south=(a,b)=>dz-t*a+c*b
  const point=(a,b)=>[east(a,b),south(a,b)]
  // Place the repeated workshop parts without allocating a coordinate
  // pair and a rest-argument array for every brick and glazing bar.
  const frame={
    // Nested elevations inherit their parent building's compiler identity.
    building:import.meta.worldCompiler?(builder.building??matrix):undefined,
    beforeBatch:builder.beforeBatch,
    matrix,point,height,describe:builder.describe,
    yaw:yaw+(builder.yaw??0),datum:height+(builder.datum??0),
    survey:builder.survey?(a,b)=>builder.survey(...point(a,b)):point,
    flue(a,y,b){builder.flue(east(a,b),y+height,south(a,b))},
    box(a,y,b,w,h,d,color,ry=0,rz,rx){
      builder.box(east(a,b),y+height,south(a,b),w,h,d,color,ry+yaw,rz,rx)
    },
    gable(a,y,b,w,h,d,color,ry=0){
      builder.gable(east(a,b),y+height,south(a,b),w,h,d,color,ry+yaw)
    },
    cyl(a,y,b,r,R,h,color,n,rz,rx,ry=0){
      builder.cyl(east(a,b),y+height,south(a,b),r,R,h,color,n,rz,rx,ry+yaw)
    },
    ball(a,y,b,w,h,d,color){
      builder.ball(east(a,b),y+height,south(a,b),w,h,d,color,yaw)
    },
    beam(a,y,b,A,Y,B,w,color){
      builder.beam(east(a,b),y+height,south(a,b),east(A,B),Y+height,south(A,B),w,color)
    },
    sign(label,a,y,b,w,h,bg,fg,ry=0,style){
      builder.sign(label,east(a,b),y+height,south(a,b),w,h,bg,fg,ry+yaw,style)
    },
    footprint(a,b,w,d,ry=0){builder.footprint(...point(a,b),w,d,ry+yaw)},
    footprintPolygon(points){builder.footprintPolygon(points.map(([a,b])=>point(a,b)))},
    obstacle(a,b,w,d,ry=0){builder.obstacle(...point(a,b),w,d,ry+yaw)},
    block(a,b,w,d,trace=true){
      if(trace)builder.footprint(...point(a,b),w,d,yaw)
      builder.obstacle(...point(a,b),w,d,yaw)
    },
    add(o){o.applyMatrix4(matrix);builder.add(o)}
  }
  return costs?costs.child(builder,frame):frame
}

export function level(builder,a,b){
  return placed(builder,0,0,0,surveyPoint(...world(a,b))[2])
}

// Longest to shortest. A smaller index keeps the instance for longer.
export const detailRanges=[Infinity,6400,3200,1600,800,380,185,90,48,26]

// Structural fittings share a minimum draw distance with their host.
// Wrap only the solid primitives. Explicit joinery and mesh recipes
// have their own visibility rules and should use the original frame.
export function retain(frame,id,minimum=185){
  const band=detailRanges.indexOf(minimum)
  if(!id||band<1||minimum<185)throw Error('Expected assembly name and detail band of at least 185 m')
  const result={...frame},finishes=new Map()
  for(const method of ['box','beam','ball','cyl','gable']){
    const at=method==='beam'?7:6
    result[method]=(...args)=>{
      const paint=args[at]
      if(!finishes.has(paint)){
        if(paint?.door||paint?.doorcase||paint?.window||paint?.inset||paint?.glass)
          throw Error('Use the joinery frame for openings in '+id)
        finishes.set(paint,{memberBand:Math.min(band,paint?.memberBand??band),finish:paint?.finish??paint})
      }
      args[at]=finishes.get(paint)
      frame[method](...args)
    }
  }
  return costs?costs.assembly(frame,result,id,minimum):result
}
