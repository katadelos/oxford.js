import * as T from 'three'
import {placed} from '../core/placement.js'
import {wardrobe} from '../activity/people/skin.js'
import {reachHand,leg} from '../activity/people/motion.js'
import * as rig from '../activity/people/rig.js'

// Fix a pair of real grips in each cab rather than applying an idle
// pedestrian clip over the regulator. Bake the hand and elbow solves
// into the packed Oxford portraits, work clothes and boots once per role.
const stations={
  armstrong:{face:1,look:[.032,-.047],hands:[[-.032,.985,.235],[.273,.879,.145]]},
  prairie:{face:2,look:[.043,.072],hands:[[-.153,.938,.356],[.312,.915,.231]]},
  fireman:{face:0,look:[.407,-.38],hands:[[-.098,.822,.368],[.046,1.113,.264]]}
}
const cache=new Map()
let wardrobeMeshes

function pivot(x,y,z,rx,ry){
  return new T.Matrix4().makeTranslation(x,y,z).multiply(
    new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ')))
    .multiply(new T.Matrix4().makeTranslation(-x,-y,-z))
}

function fit(role){
  const {face,look,hands}=stations[role],fire=role==='fireman',older=role==='prairie'
  const blue=older?'#30363e':'#384457',hair=older?'#72665b':'#3b3025'
  const colours={fixed:'#ffffff',skin:'#f7ece3',eye:'#ffffff',hair,
    trousers:'#313743',cap:'#2f3640',top:fire?'#a99a86':blue,sleeve:fire?'#baaf9e':blue,
    metal:'#e9dfbf',leather:'#d8c5b6',linen:'#e2d9c9',waistcoat:'#483e38'}
  if(fire)Object.assign(colours,{neckerchief:'#782e26',breeches:'#303339'})
  else Object.assign(colours,{suit:blue,facing:'#39404b',band:'#553f36',whiskers:hair})
  const hip=new T.Matrix4().makeTranslation(0,fire?-.038:-.013,0)
  const spine=hip.clone().multiply(pivot(0,.901,0,fire?.255:.071,fire?-.201:.082))
  const bones=Array(rig.joints).fill(hip)
  bones[rig.chest]=spine
  bones[rig.head]=spine.clone().multiply(pivot(0,1.493,.023,...look))
  for(const [i,target] of hands.entries()){
    const k=2*i-1
    reachHand(bones,i,spine,new T.Vector3(...target),{curl:.889})
    bones[rig.tips+i]=bones[rig.fingers+i]
    leg(bones,i,hip,new T.Matrix4().makeTranslation(k*.041,0,-k*(fire?.133:.05)))
  }
  return dress(face,colours,0,bones)
}

// The engine crew can be baked. Retain both weights for the men working
// on the ground so their boots can stay planted as the tool comes up.
function dress(face,colours,level,bones){
  const dye=rig.paints.map(name=>colours[name]&&new T.Vector3().fromArray(new T.Color(colours[name]).toArray()))
  const {bodies,heads}=wardrobeMeshes??=wardrobe()
  const positions=[],normals=[],coloursOut=[],indices=[],joint=[],weight=[]
  const v=new T.Vector3(),w=new T.Vector3()
  const parts=[bodies[0][level]]
  if(level<rig.headLevels)parts.push(heads[level][face])
  for(const g of parts){
    const {position,normal,color,binding}=g.attributes
    const index=new Int32Array(position.count).fill(-1)
    for(let i=0;i<position.count;i++){
      const paint=dye[binding.getW(i)]
      if(!paint)continue
      const a=binding.getX(i),b=binding.getY(i),t=binding.getZ(i)/255
      index[i]=positions.length/3
      if(bones){
        v.fromBufferAttribute(position,i)
        w.copy(v).applyMatrix4(bones[b])
        v.applyMatrix4(bones[a]).lerp(w,t).toArray(positions,positions.length)
        v.fromBufferAttribute(normal,i)
        w.copy(v).transformDirection(bones[b])
        v.transformDirection(bones[a]).lerp(w,t).normalize().toArray(normals,normals.length)
      }else{
        v.fromBufferAttribute(position,i).toArray(positions,positions.length)
        v.fromBufferAttribute(normal,i).toArray(normals,normals.length)
        joint.push(a,b,0,0)
        weight.push(1-t,t,0,0)
      }
      v.fromBufferAttribute(color,i).multiply(paint).multiplyScalar(255/128).toArray(coloursOut,coloursOut.length)
    }
    for(const i of g.index.array)if(index[i]>=0)indices.push(index[i])
  }
  const body=new T.BufferGeometry()
  body.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  body.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  body.setAttribute('color',new T.Float32BufferAttribute(coloursOut,3))
  if(!bones){
    const indices=new T.Uint8BufferAttribute(joint,4)
    body.setAttribute('skinIndex',indices)
    body.setAttribute('binding',indices)
    body.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
  }
  body.setIndex(indices)
  return body
}

export function worker(parent,face,colours,stride){
  const shapes=[]
  function detail(level){return shapes[level]??=dress(face,colours,level)}
  const man=new T.SkinnedMesh(detail(2),new T.MeshLambertMaterial({vertexColors:true}))
  man.material.defines={ACTOR:1}
  man.boundingSphere=new T.Sphere(new T.Vector3(0,.94,.124),1.22)
  man.receiveShadow=true
  const joints=Array.from({length:rig.joints},()=>{
    const joint=new T.Bone()
    joint.matrixAutoUpdate=false
    man.add(joint)
    return joint
  })
  man.bind(new T.Skeleton(joints))
  parent.add(man)
  const feet=[-1,1].map(k=>new T.Matrix4().makeTranslation(k*.042,0,k*stride))
  // Measure from the inside of the curled fingers, as on the portmanteau
  // in people/motion.js, so the rim of a shaft stays against the palm.
  const grips=[-1,1].map(k=>new T.Vector3(k*.204,.694,.103))
  function pose(range,hands,crouch,forward,bend,twist,pitch,look,curl=1.03){
    man.geometry=detail(range<22?0:range<45?1:2)
    const hip=new T.Matrix4().makeTranslation(0,-crouch,forward)
    const spine=hip.clone().multiply(pivot(0,.901,0,bend,twist))
    const bones=Array(rig.joints).fill(hip)
    bones[rig.chest]=spine
    bones[rig.head]=spine.clone().multiply(pivot(0,1.493,.023,pitch,look))
    for(let i=0;i<2;i++){
      reachHand(bones,i,spine,hands[i],{curl,palm:grips[i]})
      bones[rig.tips+i]=bones[rig.fingers+i]
      leg(bones,i,hip,feet[i])
    }
    for(let i=0;i<joints.length;i++)joints[i].matrix.copy(bones[i])
  }
  return {pose}
}

function shovel(f){
  // Shaft between the two grips. Blade rests below the firehole lip.
  const iron='#4c4944',wood='#725039'
  f.beam(.075,1.184,.237,-.285,.287,.563,.037,wood)
  f.box(.083,1.177,.237,.15,.033,.036,wood,0,.273)
  f.beam(-.269,.368,.532,-.347,.146,.579,.045,iron)
  f.box(-.359,.157,.583,.251,.296,.025,iron,0,-.318,-.228)
  for(const k of [-1,1])f.box(-.36+.119*k,.149,.561,.017,.281,.077,iron,0,-.318,-.228)
}

export function crew(f,role,x,floor,z){
  if(!cache.has(role))cache.set(role,fit(role))
  const mesh=new T.Mesh(cache.get(role),new T.MeshLambertMaterial({vertexColors:true}))
  mesh.position.set(x,floor,z)
  f.add(mesh)
  if(role==='fireman')shovel(placed(f,x,z,0,floor))
}
