import * as T from 'three'
import {world} from '../survey/southRoads.js'
import {bankSurface,bankHeight,shoreAt} from '../water/bankSurface.js'
import {heightAt,carriagewayHeight} from './terrain.js'
import {wetBed} from './v2/wetBed.js'
import {random,treeSeed} from './v2/random.js'

const blades=['#657838','#898944','#5f713a','#7d8545','#a08a5c'].map(c=>new T.Color(c))
const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
green.defines={GROWTH:1}

// A pond-sedge leaf tapers and rolls towards the light. The two
// wings part along a raised keel. Bend the last span over gradually,
// keeping the same sweep when only the outline is still visible.
function blade(near){
  const p=[],c=[],indices=[]
  const sections=near?9:4,edges=near?[-1,0,1]:[-1,1]
  for(let j=0;j<=sections;j++){
    const t=j/sections
    const reach=t*(.21+.79*t*t),rise=t*(1.54-.54*t)
    const width=(1-.76*t*t)*(1-.17*t)
    const start=p.length/3
    if(j===sections){
      p.push(1,1,0)
      c.push(1.38,1.24,1.05)
      for(let k=start-edges.length;k<start-1;k++)indices.push(k,k+1,start)
      break
    }
    for(const [k,q] of edges.entries()){
      const fold=near?width*(q?.022*t*q:-.018):0
      p.push(reach+fold,rise,q*width)
      const light=(.74+.45*t)*(q===0?1.33:q>0?1:.87)
      c.push(light,light,light*(1.1-.26*t))
      if(j&&k){
        const b=start+k,a=b-edges.length
        indices.push(a-1,a,b-1,a,b,b-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// A channel segment can carry several short pockets. Batch all the
// leaves in its local frame before the district places that frame.
const frames=new WeakMap()
let close,distant
function leaves(f){
  if(frames.has(f))return frames.get(f)
  const shoots=[]
  frames.set(f,shoots)
  f.beforeBatch(()=>{
    frames.delete(f)
    const count=shoots.length
    const mesh=new T.InstancedMesh(distant??=blade(false),green,count)
    shoots.forEach(({pose,colour},i)=>{
      mesh.setMatrixAt(i,pose)
      mesh.setColorAt(i,colour)
    })
    mesh.userData={level:true,field:true,nearShape:close??=blade(true),nearRange:26,levels:[{range:110,count}]}
    mesh.computeBoundingSphere()
    mesh.boundingSphere.radius+=.21
    mesh.receiveShadow=mesh.castShadow=true
    f.add(mesh)
  })
  return shoots
}

// Hand-placed pockets can extend up a steep pitched bank. Place the
// stool on the triangle the eye sees, including the cut at a crossing.
export function wetRoot(a,b){
  const [x,z]=world(a,b),h=heightAt(x,z)
  const shore=shoreAt(a,b)
  if(!shore)return
  const bank=bankSurface(a,b,h,shore)
  if(!bank||carriagewayHeight(x,z,h)!==h)return
  bank.height=shore.depth===undefined?bankHeight(x,z,h,a,b,heightAt,carriagewayHeight):Math.max(h,bank.height)
  return bank
}

// Retain the surveyed breaks for cattle, boats and bridges. In a given
// bed the low fans spread across the lip, with taller culms on the wet
// side. Long-lived leaves persist into winter. The flowering shoots
// and the season's new fans are instanced locally in wetMargin.
export function sedgeBank(f,water,offset,start,end){
  const rand=random(treeSeed(...f.survey(start,offset)))
  let shoots
  for(let x=start+.14;x<end-.1;x+=.24+.88*rand()){
    // On the Cherwell and the tapering mill reaches, the drawn centre
    // line is only a guide. Carry the bed sideways with the actual lip,
    // keeping the measured start and stop clear at each crossing.
    const side=z=>shoreAt(...f.survey(x,z))
    const shore=side(offset)
    if(!shore||Math.abs(shore.distance)>1.7)continue
    const slope=((side(offset+.22)?.distance??shore.distance)-shore.distance)/.22
    let z=offset+.48*(rand()-.5)
    if(Math.abs(slope)>.55)z+=Math.max(-1.38,Math.min(1.38,(.12-shore.distance)/slope))
    const [a,b]=f.survey(x,z)
    const bank=wetRoot(a,b)
    if(!bank||bank.firm||bank.tread>.08||Math.abs(bank.water-water)>.45||
      bank.height<bank.water-.13||bank.distance<-.36||bank.distance>.81||bank.moisture<.14)continue
    const {hold}=wetBed(a,b,bank)
    if(hold<.25||rand()>hold*1.22)continue
    shoots??=leaves(f)
    const y=bank.height-f.datum,h=(.37+.24*rand()+.45*hold)*(.58+.44*bank.moisture)
    const phase=rand()*Math.PI*2
    for(let i=0;i<8;i++){
      const turn=i*2.4+phase,s=Math.sin(turn),c=Math.cos(turn)
      const old=i%4===3,H=h*(.56+.53*rand()),d=old?.32+.19*rand():.12+.34*rand()
      const w=.006+.006*rand(),colour=blades[old?4:i%4]
      // Gravity pulls the longer tips down. Last year's straw hangs
      // low underneath the live blades, its base still in the tuft.
      const rise=H*(old?.51:1.06)+.078
      const drop=H*(old?.39:.054+1.04*d)
      const pose=new T.Matrix4().set(
        c*(d-.038),0,-s*w,x+c*.038,
        -drop,rise,0,y-.078,
        s*(d-.038),0,c*w,z+s*.038,
        0,0,0,1)
      shoots.push({pose,colour})
    }
  }
}
