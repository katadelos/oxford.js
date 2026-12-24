import {Matrix4} from 'three'
import {wallInfill} from '../gable.js'
import {union,subtract,intersection,boundary} from './solids.js'

function surveyPose(f){
  const [a,b]=f.survey(0,0)
  return new Matrix4().makeRotationY(f.yaw).setPosition(a,f.datum,b)
}

// The first declared participant owns coincident exterior faces. Register
// complete cores in their respective range frames, before emitting skins.
// Cuts supply the reveal material. Walking and survey outlines stay explicit.
export function masonryAssembly(host){
  const origin=surveyPose(host).invert(),parts=new Map()
  let shell=[]
  function add(id,frame,faces,wall,operation=union){
    if(parts.has(id))throw Error('Duplicate masonry owner '+id)
    const pose=origin.clone().multiply(surveyPose(frame))
    const solid=faces.map(({row})=>({row:row.map(p=>p.clone().applyMatrix4(pose)),owner:id}))
    parts.set(id,{frame,wall,inverse:pose.invert(),solid})
    shell=operation(shell,solid)
    return api
  }
  function finish(){
    const {faults,triangles}=boundary(shell)
    if(faults.length)throw Error('Non-manifold masonry '+[...parts.keys()].join('/')+' '+JSON.stringify(faults[0]))
    const batches=new Map()
    for(const {row,owner} of triangles){
      if(!batches.has(owner)){
        const {frame,wall,inverse}=parts.get(owner)
        const {vertices,pose}=wallInfill(frame,wall)
        batches.set(owner,{vertices,transform:pose.clone().multiply(inverse)})
      }
      const {vertices,transform}=batches.get(owner)
      for(const p of row)p.clone().applyMatrix4(transform).toArray(vertices,vertices.length)
    }
    return shell
  }
  const api={add,finish,
    cut:(...args)=>add(...args,subtract),
    trim:(...args)=>add(...args,intersection),
    overlap:(a,b)=>intersection(parts.get(a).solid,parts.get(b).solid)}
  return api
}
