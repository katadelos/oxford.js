import * as T from 'three'
import * as rig from '../../src/activity/people/rig.js'
import {motoristPose} from '../../src/activity/people/motion.js'
import {wardrobe} from '../../src/activity/people/skin.js'
import {palette,portraitIndex,photographer,character,boatman} from '../../src/activity/people/palette.js'
import {teamCount,lineup,delivery} from '../../src/activity/cricket.js'
import {Unit} from '../../src/engine/simulation/protocol.js'
import {canalTraffic} from '../../src/water/canalRoutes.js'
import {steerer,driver,moored,stern,pace} from '../../src/water/workingBoats.js'

const outfit=wardrobe(),dyes=palette().image.data
const keys=outfit.poses.image.data
const {lerp,smoothstep}=T.MathUtils
const value=T.DataUtils.fromHalfFloat
const material=new T.MeshLambertMaterial({vertexColors:true})

// The walking shader reads three packed rows per bone. Use the same
// adjacent samples for the body, boots and the driver's hand on the rein.
function jointMatrix(joint,clip,phase){
  const row=(clip*(rig.samples+1)+(phase-Math.floor(phase))*rig.samples)
  const start=(Math.floor(row)*rig.joints+joint)*12,t=row%1
  const m=new T.Matrix4()
  for(let i=0;i<12;i++){
    const a=start+i
    m.elements[(i%4)*4+(i>>2)]=lerp(value(keys[a]),value(keys[a+rig.joints*12]),t)
  }
  return m
}

export function figurePoint(joint,point,clip,phase){
  return new T.Vector3(...point).applyMatrix4(jointMatrix(joint,clip,phase))
}

// The GPU wardrobe hides layers with zero dye alpha. Drop those triangles
// before skinning so the same compact vertex order survives every frame.
function garment(source,style,bones,length=source.index.count,start=0,seated=false){
  const {position,normal,color,binding}=source.attributes
  const keep=new Int32Array(position.count).fill(-1)
  const faces=source.index.array
  // A head and its body can be drawn on independent clocks. Leave
  // unused vertices out of each frame as well as the index buffer.
  if(start||length<source.index.count){
    keep.fill(-2)
    for(let i=start;i<length;i++)keep[faces[i]]=-1
  }
  const positions=[],normals=[],colours=[],indices=[],cloth=[],uv=[]
  const p=new T.Vector3(),n=new T.Vector3(),tmp=new T.Vector3()
  const base=style*rig.paints.length*4
  const build=base+4*rig.paints.indexOf('build')
  for(let i=0;i<position.count;i++){
    const dye=base+4*binding.getW(i)
    if(keep[i]===-2||!dyes[dye+3])continue
    const a=bones[binding.getX(i)],b=bones[binding.getY(i)],w=binding.getZ(i)/255
    keep[i]=positions.length/3
    p.fromBufferAttribute(position,i)
    n.fromBufferAttribute(normal,i)
    // Keep the same weave across poses. The signed spare bytes in the
    // normal and pigment are the high and low parts of the cloth width.
    const pattern=Math.max(0,dyes[dye+3]-1)
    const low=color.data.array[i*4+3]<<24>>24
    const span=normal.data.array[i*4+3]*256+low
    cloth.push(binding.getW(i),pattern)
    uv.push(pattern ? span/32768 : p.x+.63*p.z,p.y)
    if(binding.getX(i)===rig.head){
      if(dyes[build+3]){
        p.x*=1.068;p.z*=1.068;p.y+=.01*smoothstep(p.y,1.585,1.665)
      }
    }else if(p.y>.7){
      const waist=smoothstep(p.y,.71,.96)*(1-smoothstep(p.y,1.01,1.28))
      const chest=smoothstep(p.y,1.03,1.27)*(1-smoothstep(p.y,1.33,1.43))
      p.x*=1+.108*dyes[build]*waist+.082*dyes[build+1]*chest-.09*dyes[build+3]*chest
      p.z*=1+.23*dyes[build]*waist+.126*dyes[build+1]*chest
    }
    if(seated&&binding.getX(i)===rig.skirt){
      // Match the seated cloth in skin.js. The skirt spans both knees,
      // then hangs from them, clear of the bench and the seat below.
      const fall=1-smoothstep(p.y,.38,.588),waist=smoothstep(p.y,.54,.945)
      const seat=smoothstep(p.z,-.17,.145)
      const lapY=.46+.084*seat+.094*waist**2,lapZ=.337+.76*p.z-.35*waist
      p.set(p.x*lerp(.91,1,waist),lerp(lapY,p.y+.018,fall),lerp(lapZ,.424+.6*p.z,fall))
      const angle=1.35*(1-fall)*(1-waist),c=Math.cos(angle),s=Math.sin(angle)
      n.set(n.x,c*n.y+s*n.z,c*n.z-s*n.y)
    }else{
      if(w)tmp.copy(p).applyMatrix4(b)
      p.applyMatrix4(a)
      if(w)p.lerp(tmp,w)
      if(w)tmp.copy(n).transformDirection(b)
      n.transformDirection(a)
      if(w)n.lerp(tmp,w).normalize()
    }
    positions.push(p.x,p.y,p.z)
    normals.push(n.x,n.y,n.z)
    colours.push(color.getX(i)*dyes[dye]*255/128,color.getY(i)*dyes[dye+1]*255/128,color.getZ(i)*dyes[dye+2]*255/128)
  }
  for(let i=start;i<length;i+=3){
    const a=keep[faces[i]],b=keep[faces[i+1]],c=keep[faces[i+2]]
    if(a>=0&&b>=0&&c>=0)indices.push(a,b,c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  g.setAttribute('cloth',new T.Uint8BufferAttribute(cloth,2))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  return new T.Mesh(g,material)
}

export function figurePose(actor,clip,phase=0,grip){
  const {style,lady,scale,build}=actor
  const group=new T.Group()
  const bones=grip?motoristPose(phase,grip,clip):Array.from({length:rig.joints},(_,i)=>jointMatrix(i,clip,phase))
  if(actor.patron){
    group.add(garment(outfit.patron,style,bones,actor.inside?outfit.bodyCount:undefined,actor.headOnly?outfit.bodyCount:0))
    return group
  }
  const parts=[outfit.bodies[+lady][1],outfit.heads[1][portraitIndex(style)]]
  if(actor.casework){
    bones[rig.upperArm+1]=bones[rig.caseArm]
    bones[rig.forearm+1]=bones[rig.caseHand]
    bones[rig.fingers+1]=bones[rig.caseFingers]
    bones[rig.tips+1]=bones[rig.caseTips]
    parts.push(outfit.bag)
  }
  for(const part of parts)group.add(garment(part,style,bones,part.index.count,0,actor.sit))
  group.scale.set(scale*build,scale,scale)
  return group
}

function crews(){
  const count=canalTraffic().routes.reduce((n,r)=>n+r.boats.length,0)
  const moving=Array.from({length:count},(_,i)=>[steerer(i).style,driver(i).style])
  const fixed=moored().map(({x,y,z,yaw,id})=>({x,y,z,yaw,id,style:character(id,boatman).style}))
  return {moving,fixed,stern,pace,clip:rig.tiller,stride:2*rig.stepLength[rig.walk]}
}

// Four deliveries complete a change of ends and a return to the
// opening pair. Store joint cursors rather than duplicating posed meshes.
function cricket(store){
  const teams=Array.from({length:teamCount},(_,i)=>lineup(i).map(p=>p.style))
  const ticks=20*Unit.HZ,frames=new Float32Array(4*ticks*16*7)
  const key=(clip,phase)=>clip*(rig.samples+1)+(phase-Math.floor(phase))*rig.samples
  let base
  function player(slot,x,z,yaw,clip,phase,weight,rest,quiet,look=0){
    frames.set([x,z,yaw,key(clip,phase),key(rest,quiet),weight,look],base+7*slot)
  }
  function ball(x,z,y){frames.set([x,z,y],base+7*15)}
  function held(slot,hand){
    const at=base+7*slot
    const sample=k=>figurePoint(rig.forearm+hand,hand?[.192,.696,.103]:rig.palm(-1),
      Math.floor(k/(rig.samples+1)),k%(rig.samples+1)/rig.samples)
    const p=sample(frames[at+4]).lerp(sample(frames[at+3]),frames[at+5])
    const c=Math.cos(frames[at+2]),s=Math.sin(frames[at+2])
    ball(frames[at]+c*p.x+s*p.z,frames[at+1]+c*p.z-s*p.x,p.y)
  }
  for(let i=0;i<4;i++)for(let t=0;t<ticks;t++){
    base=(i*ticks+t)*16*7
    delivery(t/Unit.HZ-3,!(i&1),i<2?1:-1,player,ball,held)
  }
  return {teams,ticks,frames:store(frames),piece:32+rig.companionPieces+rig.cameraPieces,ball:rig.bowling}
}

export async function people(write){
  // Keep the full wardrobe in bind pose. Every passer-by can use the
  // fitted body, head, dye row, props and all 33 samples of each action.
  let offset=0
  const chunks=[]
  function store(data){
    const at=offset
    chunks.push(data)
    offset+=data.byteLength
    if(offset%4){chunks.push(new Uint8Array(4-offset%4));offset+=4-offset%4}
    return at
  }
  const poses=store(keys),palette=store(dyes)
  const pieces=[...outfit.bodies.flat(),...outfit.heads.flat(),outfit.bag,outfit.umbrella,
    ...outfit.companions,...outfit.camera,...outfit.cricket,...outfit.town].map(g=>{
    const {position,normal,color,binding}=g.attributes
    const bytes=new Uint8Array(position.count*24),points=new Float32Array(bytes.buffer)
    for(let i=0;i<position.count;i++){
      points.set(position.array.subarray(i*3,i*3+3),i*6)
      for(const [j,attr] of [normal.data,color.data,binding].entries())
        bytes.set(attr.array.subarray(i*4,i*4+4),i*24+12+4*j)
    }
    return {vertices:store(bytes),faces:store(g.index.array),count:g.index.count}
  })
  const heads=Array.from({length:dyes.length/(rig.paints.length*4)-1},(_,i)=>portraitIndex(i))
  const match=cricket(store)
  const town={clips:rig.townClips,piece:match.piece+rig.cricketPieces,count:rig.townPieces,
    carry:rig.barWait,walk:rig.barWalk,turn:rig.barTurn,seated:rig.seated,seatHeight:rig.seatHeight,
    driving:rig.driving,waiting:rig.waiting,cartHold:rig.cartHold,
    crateStride:2*rig.stepLength[rig.carryCrate]}
  for(const chunk of chunks)await write('wardrobe.bin',chunk)
  const camera={style:photographer,clip:rig.fieldCamera,period:rig.exposure,stride:2*rig.stepLength[rig.fieldCamera],
    pitches:rig.cameraPitches.map(r=>Math.round(1000*r)),piece:32+rig.companionPieces}
  await write('wardrobe.json',JSON.stringify({poses,palette,pieces,heads,camera,paints:rig.paints.length,clips:rig.poseClips,
    match,town,crews:crews(),pramRun:Math.PI*2*rig.tyre,dogs:rig.dogs,axles:rig.axles}))
}
