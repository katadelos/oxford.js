import * as T from 'three'
import {stepHorse,jointCount,carriage,witherJoint} from '../activity/horse.js'
import {bay} from '../activity/coats.js'
import {horseSkin,horseMaterial} from '../activity/horseSkin.js'

// Local +X forward, +Z to the horse's right. Take the load through
// the collar, paired traces and swingletree. Pontcysyllte World Heritage
// Site, Horses, and the Saturn Fly-Boat Horse Boating Factsheet, pp.1–2.
// The bay coat, brass fittings and spreader dimensions are illustrative.
const centre=2.91,hemp='#a5895d',brass='#cc9e53',iron='#292a26'
const shared=new Map()
let material

// The swingletree belongs to the boat horse alone. On the dray the
// traces run down to the forecarriage, beside the two wooden shafts.
function swingletree({surface,beam},joint){
  const bar=centre-1.739
  beam(bar,.875,-.519,bar,.875,.519,.076,'#8b623d')
  beam(bar,.875,0,bar-.048,.875,0,.097,iron)
  surface(new T.TorusGeometry(.052,.014,6,16).translate(centre-1.85,.875,0),iron)
  surface(new T.TorusGeometry(.025,.008,6,16).rotateX(Math.PI/2).translate(centre-1.902,.875,0),hemp)
  for(const k of [-1,1]){
    const z=k*.464
    beam(bar,.875,k*.435,bar,.875,k*.502,.098,iron)
    beam(3.218,1.192,z,bar,.875,z,.029,hemp,0,witherJoint)
    // Turned bobbins keep the angled trace rope from rubbing the flank.
    // Weight every stave to the same two endpoints as the rope.
    const slope=(1.192-.875)/(3.218-bar)
    for(let i=0;i<12;i++){
      const x=2.317+.071*i
      const profile=[[.021,-.033],[.031,-.029],[.034,-.021],[.034,.021],[.031,.029],[.021,.033]]
      const spool=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),10)
      spool.rotateZ(Math.atan(slope)-Math.PI/2).translate(x,.875+slope*(x-bar),z)
      const p=spool.attributes.position,id=[],w=[]
      for(let j=0;j<p.count;j++){
        const t=(p.getX(j)-bar)/(3.218-bar)
        id.push(witherJoint,0,0,0)
        w.push(t,1-t,0,0)
      }
      spool.setAttribute('skinIndex',new T.Uint8BufferAttribute(id,4))
      spool.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4))
      surface(spool,i%2?'#92613b':'#ac7c4e')
    }
    joint(witherJoint)
    for(let i=0;i<9;i++){
      const link=new T.TorusGeometry(.016,.0045,5,12).scale(1.5,1,1)
      if(i%2)link.rotateX(Math.PI/2)
      surface(link.translate(3.491-.033*i,1.242-.0055*i,z),i===8?brass:iron)
    }
    joint(0)
  }
}

// The towpath and street use the same shoe contacts and leg bends.
export function towHorse(dray=false){
  const group=new T.Group(),eye=new T.Vector3(-1.927,.875,0)
  if(!shared.has(dray))shared.set(dray,horseSkin(bay,centre,dray?null:swingletree))
  const horse=new T.SkinnedMesh(shared.get(dray),material??=horseMaterial())
  horse.receiveShadow=true
  horse.userData.animal=true
  horse.userData.level=true
  horse.boundingSphere=new T.Sphere(new T.Vector3(0,1.22,0),2.36)
  const bones=Array.from({length:jointCount},()=>{
    const bone=new T.Bone()
    bone.matrixAutoUpdate=false
    horse.add(bone)
    return bone
  })
  horse.bind(new T.Skeleton(bones))
  group.add(horse)
  const matrices=bones.map(b=>b.matrix)
  let time=0,travel=0
  function step(dt,speed,elevation){
    time+=dt
    travel+=dt*Math.abs(speed)
    pose(time,travel,Math.abs(speed),elevation)
  }
  // Road teams can enter view halfway through a round. Their shoe
  // positions and audible impacts share one absolute distance.
  function pose(time,travel,pace,elevation,team){
    group.updateMatrix()
    stepHorse(matrices,travel,pace,centre,elevation,group.matrix,team)
    carriage(matrices,time,travel,pace,centre)
    for(const bone of bones)bone.matrixWorldNeedsUpdate=true
  }
  step(0,0)
  return {group,mesh:horse,step,pose,eye,head:matrices[10],collar:matrices[witherJoint],axle:matrices[1]}
}
