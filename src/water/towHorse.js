import * as T from 'three'
import {tradeCart} from '../activity/cart.js'

// Local +X forward, +Z to the horse's right. Take the load through
// the collar, paired traces and swingletree. Pontcysyllte World Heritage
// Site, Horses, and the Saturn Fly-Boat Horse Boating Factsheet, pp.1–2.
// The bay coat, brass fittings and spreader dimensions are illustrative.
const centre=2.91,leather='#39271d',hemp='#a5895d',brass='#cc9e53',iron='#292a26'
const material=new T.MeshLambertMaterial({vertexColors:true})
material.defines={ACTOR:1}
let shared

// Reuse the cart horse's lofted hide, joints, bridle and collar. The
// axle has its own joint. Omit the wagon, shafts, long reins and driver.
// A single skin shares the same mesh across the moving horses.
function horseSkin(){
  const vertices=[],indices=[],colours=[],joints=[],weights=[]
  const colour=new T.Color(),up=new T.Vector3(0,1,0)
  let joint=0
  function surface(shape,tint){
    if(joint===1||joint===11)return
    const start=vertices.length/3,p=shape.attributes.position
    // cart.js lofts the dark hoof separately at the end of each shin.
    const bone=joint>=3&&joint<=9&&joint%2&&tint==='#242824'?13+(joint-3)/2:joint
    colour.set(tint)
    for(let i=0;i<p.count;i++){
      vertices.push(p.getX(i)-centre,p.getY(i),p.getZ(i))
      colours.push(colour.r,colour.g,colour.b)
      joints.push(bone,0,0,0)
      weights.push(1,0,0,0)
    }
    for(const i of shape.index.array)indices.push(start+i)
  }
  function ball(x,y,z,a,b,c,tint){
    surface(new T.SphereGeometry(1,9,6).scale(a,b,c).translate(x,y,z),tint)
  }
  function link(x,y,z,X,Y,Z,width,tint){
    const axis=new T.Vector3(X-x,Y-y,Z-z)
    const rod=new T.CylinderGeometry(width/2,width/2,axis.length(),7)
    rod.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
    surface(rod.translate((x+X)/2,(y+Y)/2,(z+Z)/2),tint)
  }
  // Horse parts lie forward of the gap between the axle and rump.
  tradeCart({
    surface,box(){},cyl(){},
    ball(x,...args){if(x>1.8)ball(x,...args)},
    beam(x,y,z,X,...args){if(x>1.8&&X>1.8)link(x,y,z,X,...args)}
  },i=>joint=i,undefined,'#71432d',false)

  joint=0
  const bar=centre-1.739
  link(bar,.875,-.519,bar,.875,.519,.076,'#8b623d')
  link(bar,.875,0,bar-.048,.875,0,.097,iron)
  surface(new T.TorusGeometry(.052,.014,6,12).translate(centre-1.85,.875,0),iron)
  for(const k of [-1,1]){
    const z=k*.464
    // Chain links at the hames, trace carriers and iron-bound bar ends.
    link(3.47,1.29,z,3.218,1.245,z,.043,iron)
    link(3.218,1.245,z,bar,.875,z,.037,hemp)
    link(2.218,1.31,k*.39,2.218,1.066,z,.04,leather)
    link(bar,.875,k*.435,bar,.875,k*.502,.098,iron)
    link(3.46,1.293,z,3.325,1.676,k*.214,.045,brass)
    ball(3.325,1.676,k*.214,.048,.054,.048,brass)
    ball(3.098,1.356,k*.436,.063,.073,.021,'#963529')
    ball(3.098,1.356,k*.457,.039,.041,.013,brass)
    joint=10
    ball(4.014,2.035,k*.197,.083,.076,.026,leather)
    link(3.99,2.122,k*.161,4.171,2.086,k*.143,.035,'#925239')
    joint=0
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function pivot(matrix,x,y,angle){
  matrix.makeRotationZ(angle)
  const c=Math.cos(angle),s=Math.sin(angle)
  matrix.setPosition(x*(1-c)+y*s,y*(1-c)-x*s,0)
}

// Four beats per walking stride, as in activity/traffic.js. Translate the
// planted shoe back at the speed of the towpath. The knee and hock fold
// in opposite directions during the swing. Speed is in metres per second.
export function towHorse(){
  const group=new T.Group(),eye=new T.Vector3(-1.85,.875,0)
  const horse=new T.SkinnedMesh(shared??=horseSkin(),material)
  horse.castShadow=horse.receiveShadow=true
  horse.userData.level=true
  horse.boundingSphere=new T.Sphere(new T.Vector3(0,1.22,0),2.36)
  const bones=Array.from({length:17},()=>{
    const bone=new T.Bone()
    bone.matrixAutoUpdate=false
    horse.add(bone)
    return bone
  })
  horse.bind(new T.Skeleton(bones))
  group.add(horse)
  let time=0,phase=0
  function step(dt,speed){
    const pace=Math.abs(speed),weight=T.MathUtils.smoothstep(pace,0,.38)
    time+=dt
    phase=(phase+dt*pace*2*Math.PI/2.14)%(2*Math.PI)
    for(let i=2;i<=8;i+=2){
      const hind=i===2||i===6,hip=(hind?2.29:3.45)-centre
      const t=phase+(i>=6?Math.PI:0)+(hind?0:Math.PI/2)
      const lift=Math.max(0,Math.cos(t))*weight
      const reach=.535*(Math.cos(t)>0?Math.sin(t):Math.asin(Math.sin(t))*2/Math.PI)
      const knee=hip+(hind?-.19:.04),ankle=hip+(i>=6?1:-1)*(hind?.13:-.14)+.026
      const lower=bones[i+1].matrix,upper=bones[i].matrix
      const bend=(hind?.69:-.84)*lift
      pivot(lower,knee,.58,bend)
      const m=lower.elements,dx=m[0]*ankle+m[4]*.105+m[12]-hip
      const down=1.24-(m[1]*ankle+m[5]*.105+m[13])
      const stride=Math.asin((weight*reach+(1-weight)*(ankle-hip))/Math.hypot(dx,down))-Math.atan2(dx,down)
      pivot(upper,hip,1.24,stride)
      const sole=1.24+dx*Math.sin(stride)-down*Math.cos(stride)-.093
      upper.elements[13]+=.185*lift-sole
      lower.premultiply(upper)
      // Keep the shoe level in stance. Roll through the toe in swing.
      const shoe=bones[13+(i-2)/2].matrix
      pivot(shoe,ankle,.105,-stride-bend-.39*lift*Math.sin(t))
      shoe.premultiply(lower)
    }
    const nod=-.133+weight*.066*Math.sin(2*phase)+(1-weight)*.033*Math.sin(1.74*time)
    pivot(bones[10].matrix,3.8-centre,1.95,nod)
    const swish=.079*Math.sin(2*phase)*weight+.32*Math.max(0,Math.cos(.83*time))**6*Math.sin(5*time)
    bones[12].matrix.makeRotationX(swish).setPosition(0,1.51*(1-Math.cos(swish)),-1.51*Math.sin(swish))
    for(const bone of bones)bone.matrixWorldNeedsUpdate=true
  }
  step(0,0)
  return {group,step,eye}
}
