// Imported directly by the development viewer. The packager evaluates
// this module once in Node and embeds only the resulting typed arrays.
import {model,prop} from './wardrobe.js'
import {head} from './heads.js'
import {motionAtlas} from './motion.js'
import {companions,companionPose} from './companions.js'
import {cameraParts} from './camera.js'
import {townKit} from './townKit.js'
import {cricketKit} from './cricketKit.js'
import * as rig from './rig.js'

function blend(y,lo,hi){
  const t=Math.max(0,Math.min(1,(y-lo)/(hi-lo)))
  return t*t*(3-2*t)
}

// Bind adjacent segments through their common seam. Rigid accessories
// use one bone and skip the second sample entirely.
function weights(joint,x,y,z,dye){
  const side=+(joint>0)
  switch(Math.abs(joint)){
    case 0:
      if(dye==='academic'&&y<1.04)return [rig.pelvis,rig.gown,1-blend(y,.62,1.04)]
      // The knot and rear ties hang from the belt. Only the front
      // panel swings forward to clear a knee or the operator's bench.
      if(dye==='apron'&&z<0&&y<.96)return [rig.pelvis]
      if(dye==='apron'&&y<.94)return [rig.pelvis,rig.apron,1-blend(y,.55,.94)]
      // Let each skirt of the coat ride over its thigh. Ease both
      // sides back to the same seam at the vent and button stand.
      if(y<.96&&dye!=='academic'&&dye!=='trousers'&&dye!=='breeches'){
        if(y<.714)return [rig.coatHem,rig.coatHem+1,blend(x,-.053,.053)]
        if(y<=.82)return [rig.coat,rig.coat+1,blend(x,-.064,.064)]
        return [rig.pelvis,rig.coat+(x>0?1:0),1-blend(y,.82,.96)]
      }
      return [rig.pelvis,rig.chest,blend(y,.88,1.24)]
    case 1:{
      const arm=rig.upperArm+1-side
      return y>1.2?[arm,rig.chest,blend(y,1.29,1.38)]:
        [arm,rig.forearm+1-side,1-blend(y,.984,1.086)]
    }
    case 2:case 6:
      if(y<.2)return [rig.boot+side,rig.shin+side,blend(y,.076,.177)]
      return [rig.shin+side,rig.thigh+side,blend(y,.383,.49)]
    case 3:
      // Anchor the same skin under the collar while the jaw turns.
      if(dye==='skin'&&y<1.51&&z<.102)
        return [rig.head,rig.chest,(1-blend(y,1.441,1.51))*(1-blend(z,.067,.102))]
      return [rig.head]
    case 4:return y>.76?[rig.skirt,rig.pelvis,blend(y,.76,.95)]:
      [rig.skirt,rig.frontHem,blend(z,-.16,.1)]
    case 8:return [rig.boot+side,rig.shin+side,blend(y,.09,.18)]
    case 9:return y<.684?[rig.fingers+1-side,rig.tips+1-side,1-blend(y,.659,.684)]:
      [rig.forearm+1-side,rig.fingers+1-side,1-blend(y,.684,.714)]
    case 10:return [rig.parasol]
    case 11:return [rig.bag]
    case 12:return [rig.fingers+1-side]
    default:throw Error('Unknown joint '+joint)
  }
}

// Unroll a half breadth from the centre line to the back seam. Mirrored
// cuts meet at the centre front. Each sleeve has its own fabric axis.
function breadth(joint,x,y,z){
  x=Math.abs(x)
  switch(Math.abs(joint)){
    case 1:{
      // Follow the arm inwards from the elbow. Lay the rounded sleeve
      // cap flat across the grain so checks do not converge on the shoulder.
      const axis=.218-.055*blend(y,1.07,1.34)
      const angle=Math.atan2(Math.abs(x-axis)*(1+.21*blend(y,1.06,1.21)),z-.081*blend(1.04-y,0,.23))
      const arc=.068*angle
      return arc+(.034*Math.PI-z-arc)*blend(y,1.27,1.384)
    }
    case 2:return .074*Math.atan2(Math.abs(x-.092),z)
    case 3:return x+.31*z
    case 4:return .255*Math.atan2(x,z+.067)
    default:return .172*Math.atan2(x,z)
  }
}

function mesh(parts,rigid=false){
  const n=parts.reduce((sum,p)=>sum+p.geometry.attributes.position.count,0)
  const count=parts.reduce((sum,p)=>sum+p.geometry.index.count,0)
  const positions=new Float32Array(n*3),normals=new Int8Array(n*4)
  const colours=new Uint8Array(n*4),binding=new Uint8Array(n*4)
  const indices=new Uint16Array(count)
  let base=0,index=0
  for(const {joint,dye,geometry,expression,bind} of parts){
    const {position,normal,color}=geometry.attributes
    const paint=rig.paints.indexOf(dye)
    if(paint<0||n>65535)throw Error('Invalid pedestrian mesh '+dye)
    positions.set(position.array,base*3)
    for(let i=0;i<position.count;i++){
      const j=4*(base+i)
      let [a,b=a,w=0]=bind?bind(i):rigid?[joint]:weights(joint,position.getX(i),position.getY(i),position.getZ(i),dye)
      if(w===1&&a!==rig.skirt){a=b;w=0}
      // The fourth normal and colour bytes carry lid or mouth travel.
      // Other surfaces have zero travel in both directions.
      if(expression){
        normals[j+3]=expression[2*i]
        colours[j+3]=expression[2*i+1]
      }else if(['top','sleeve','suit','trousers','cap','waistcoat','apron','fichu','edging'].includes(dye)){
        const span=Math.round(32768*breadth(joint,position.getX(i),position.getY(i),position.getZ(i)))
        normals[j+3]=(span+128)>>8
        colours[j+3]=span
      }
      binding.set([a,b,Math.round(255*w),paint],j)
      for(let k=0;k<3;k++){
        normals[j+k]=Math.round(normal.array[3*i+k]*127)
        colours[j+k]=Math.min(255,Math.round(color.array[3*i+k]*128))
      }
    }
    for(const i of geometry.index.array)indices[index++]=base+i
    base+=position.count
  }
  return {n,count,positions,normals,colours,binding,indices}
}

function pack(){
  const meshes=[]
  for(const lady of [false,true])for(let i=0;i<rig.levels.length;i++)
    meshes.push(mesh(model(lady,i)))
  // Keep the same sitter at both distances, independently of the outfit.
  for(let level=0;level<rig.headLevels;level++)for(let i=0;i<rig.portraits;i++)
    meshes.push(mesh(head(i,level===1)))
  for(const rain of [false,true])meshes.push(mesh(prop(rain)))
  for(const parts of companions())meshes.push(mesh(parts,true))
  for(const parts of cameraParts())meshes.push(mesh(parts,true))
  for(const parts of cricketKit())meshes.push(mesh(parts,true))
  for(const parts of townKit())meshes.push(mesh(parts,true))
  // Keep the whole head at the end of the index buffer so a first-person
  // view can omit it without a second model or a second draw.
  const patron=model(false,0,true).filter(part=>part.dye!=='beard')
  const body=patron.filter(part=>part.joint!==3)
  const cap=patron.filter(part=>part.joint===3)
  meshes.push(mesh([...body,...head(0).filter(p=>p.dye!=='beard'),...cap]))
  const bodyCount=body.reduce((n,p)=>n+p.geometry.index.count,0)
  const header=new Uint32Array([bodyCount,...meshes.flatMap(({n,count})=>[n,count])])
  const poses=motionAtlas(companionPose)
  const length=meshes.reduce((size,m)=>size+24*m.n+2*m.count,header.byteLength+poses.byteLength)
  const data=new Uint8Array(length)
  data.set(new Uint8Array(header.buffer))
  let at=header.byteLength
  // Keep matching bytes of consecutive keys and vertices together across
  // outfits. Encode byte differences modulo 256, including float bit patterns.
  function planes(arrays,stride){
    const views=arrays.map(a=>new Uint8Array(a.buffer))
    for(let i=0;i<stride;i++){
      let previous=0
      for(const view of views)for(let j=i;j<view.length;j+=stride){
        data[at++]=view[j]-previous
        previous=view[j]
      }
    }
  }
  planes([poses],rig.joints*12*2)
  planes(meshes.map(m=>m.positions),12)
  for(const name of ['normals','colours','binding'])planes(meshes.map(m=>m[name]),4)
  // Surface grids repeat the same few index steps at every row.
  const steps=new Uint16Array(data.buffer,at)
  let index=0,previous=0
  for(const m of meshes)for(const vertex of m.indices){
    steps[index++]=vertex-previous
    previous=vertex
  }
  return data
}

export default pack()
