import * as T from 'three'
import {contactShadows} from './figures.js'
import {grid} from '../survey/southRoads.js'
import {nearbyStreets} from './routes.js'
import {nearestBank} from '../water/valley.js'
import {signedDistance} from '../water/channelLevels.js'
import {heightAt} from '../landscape/terrain.js'

const tau=2*Math.PI
const {sin,cos}=Math
// W. Warde Fowler, A Year with the Birds (1891), pp. 31–33: Oxford
// corvids, a kestrel and heron in Christ Church Meadow, herons at Port
// Meadow. O. V. Aplin, The Birds of Oxfordshire (1889), pp. 38–39,
// 106–107: barn owls at farms and churches, jackdaws in towers and elms,
// magpies in tall trees and hedgerows.
// The routes, numbers and flight timings are illustrative.
const jackdaw={name:'Jackdaw',span:.71,speed:11,beat:5.3,back:0x35373d,head:0x747679,tip:0x22232a}
const rook={name:'Rook',span:.94,speed:12,beat:3.8,back:0x292a34,head:0x282633,tip:0x161725}
const heron={name:'Grey heron',span:1.87,speed:10,beat:2.2,back:0x939ca6,head:0xf1ece2,tip:0x393f49}
const kestrel={name:'Kestrel',span:.76,speed:9,beat:5.9,back:0xac673a,head:0x817c77,tip:0x473933}
export const owl={name:'Barn owl',span:.94,speed:7,beat:3.6,back:0xd7ae79,head:0xfff5df,tip:0xece0cb}

const magpie={name:'Magpie',span:.59,speed:8,beat:5,back:0x162531,head:0x10151b,tip:0x153446}
export const pigeon={name:'Feral pigeon',span:.69,speed:10,beat:6.3,back:0x9ba0ae,head:0x375350,tip:0x343844}
// A deliberate modern visitor. Chilterns National Landscape, Red kites:
// birds from Spain were released in the Chilterns in 1989–94.
const kite={name:'Red kite',span:1.82,speed:10,beat:2.8,back:0xad552b,head:0xd8cebc,tip:0x362e30}

// Face along +Z. Model at unit span and scale the complete bird at once.
export function birdGeometry(kind){
  const xyz=[],rgb=[],wing=[],indices=[],colour=new T.Color()
  const {back,head,tip}=kind
  function vertex(x,y,z,tint,moving=0,shade=1){
    xyz.push(x,y,z)
    colour.setHex(tint)
    rgb.push(colour.r*shade,colour.g*shade,colour.b*shade)
    wing.push(moving)
  }
  // Cross sections from tail to bill. A heron folds its neck back over
  // the breast in flight, with both legs well beyond its short tail.
  function loft(rows,x=0){
    const start=wing.length,n=kind===pigeon?24:10
    for(const [z,y,w,h,tint] of rows){
      const first=wing.length
      for(let j=0;j<n;j++){
        vertex(x+w*cos(j*tau/n),y+h*sin(j*tau/n),z,tint)
        if(first===start)continue
        const a=first+j,b=first+(j+1)%n
        indices.push(a-n,b-n,a,b-n,b,a)
      }
    }
  }
  if(kind===heron){
    loft([[-.145,0,0,0,tip],[-.04,0,.053,.056,back],[.07,0,.054,.054,back],
      [.127,-.012,.038,.036,head],[.14,0,0,0,head]])
    loft([[.045,.041,0,0,tip],[.09,.069,.028,.028,head],[.136,.062,.023,.021,head],
      [.144,.059,.014,.013,0xd49633],[.246,.048,0,0,0xe9b246]])
    for(const x of [-.012,.012])loft([[-.33,-.034,0,0,tip],[-.27,-.036,.005,.005,tip],[-.071,-.023,.006,.009,tip]],x)
  }else if(kind===pigeon){
    // A blue-grey saddle, full breast, green neck and a shorter bill
    // with a pale cere. Keep a step between the crown and the forehead.
    loft([[-.158,.015,0,0,tip],[-.111,.012,.034,.029,0x616779],
      [-.058,.006,.059,.05,0x8990a1],[.011,-.005,.071,.068,back],
      [.039,-.009,.072,.073,0x908c9e],[.057,-.011,.069,.073,0x858296],
      [.072,-.012,.065,.071,0x786d88],[.092,-.01,.057,.066,0x695d78],
      [.109,-.005,.048,.057,0x5e596e],[.123,.004,.039,.044,0x535567],
      [.132,.009,.025,.026,0x4e5964],[.134,.015,0,0,0x4e5964]])
    const neck=wing.length
    loft([[.052,.031,.027,.029,0x696778],[.083,.034,.049,.052,0x4c4565],
      [.097,.04,.048,.05,0x305457],[.108,.047,.043,.046,head],
      [.117,.052,.04,.044,0x525067],[.131,.052,.039,.041,0x4d5263],
      [.153,.05,.03,.031,0x444955],[.165,.044,.013,.01,0xd0c9be],
      [.172,.043,.011,.009,tip],[.196,.033,0,0,0x201d23]])
    for(const side of [-1,1]){
      loft([[.127,.059,0,0,tip],[.13,.059,.004,.006,0xba8a5f],[.135,.059,.005,.008,0xd88433],
        [.14,.059,.004,.006,0xba8a5f],[.142,.059,0,0,tip]],side*.037)
      loft([[.132,.059,0,0,tip],[.135,.059,.002,.003,0x110e0c],
        [.138,.059,0,0,tip]],side*.041)
    }
    wing.fill(2,neck)
  }else{
    const face=kind===owl?.065:.041,bill=kind===rook?0xbab39d:tip
    loft([[-.144,.012,0,0,back],[-.057,.009,.05,.047,back],[.04,0,.065,.07,back],
      [.099,.012,.054,.057,head],[.126,.039,face,face,kind===jackdaw?tip:head],
      [.16,.032,.017,.014,bill],[kind===owl?.174:.209,.022,0,0,bill]])
    if(kind===owl)for(const x of [-.026,.026])
      loft([[.143,.045,.01,.012,0x211a13],[.166,.045,0,0,0x211a13]],x)
  }
  // Cambered vanes overlap at the base. Carry the darker edge and
  // raised shaft through the outer band of the tail, tapering both
  // into the tip. A kite has the longest feathers on the outside.
  function feather(x,z,u,v,height,radius,root,end,move,drop){
    const length=Math.hypot(u-x,v-z),a=(z-v)/length,b=(u-x)/length
    const start=wing.length
    for(const [t,width] of [[0,.73],[.53,1],[.82,.85],[.965,.45]]){
      const i=wing.length,y=height+.003*sin(Math.PI*t)-drop*t*t
      for(const j of [-1,0,1]){
        const r=j*width*radius
        vertex(x+(u-x)*t+r*a,y-j*j*.002,z+(v-z)*t+r*b,t<.82?root:end,move,j===0?1.06:j<0?.82:.94)
      }
      if(i!==start)for(const k of [i,i+1])indices.push(k-3,k,k+1,k-3,k+1,k-2)
    }
    const i=wing.length
    vertex(u,height-drop-.002,v,end,move,.88)
    indices.push(i-3,i,i-2,i-2,i,i-1)
  }
  const tail=kind===magpie?.48:kind===kestrel?.29:kind===heron?.149:kind===kite?.195:.211
  for(let j=-5.5;j<=5.5;j++){
    const t=j/5.5,d=kind===kite?-.099:kind===magpie?.179:.021
    feather(t*.024,-.054,t*(kind===kite?.098:.074),-tail+d*t*t,.02-.006*t*t,.011,
      kind===pigeon?0x777e8f:back,tip,kind===magpie?-2:0,.008)
  }
  for(const side of [-1,1]){
    if(kind===jackdaw||kind===magpie||kind===owl||kind===pigeon){
      const first=wing.length
      const toes=kind===pigeon?0x9b4546:tip
      loft([[-.043,-.129,.003,.003,toes],[-.018,-.124,.007,.007,toes],
        [-.012,-.103,.005,.007,toes],[.004,-.048,.011,.011,tip]],side*.032)
      for(const spread of [-1,0,1]){
        const i=wing.length
        vertex(side*.032-.004,-.13,-.019,toes)
        vertex(side*.032+.004,-.13,-.019,toes)
        vertex(side*.032+spread*.021,-.132,.022-.011*Math.abs(spread),toes)
        indices.push(i,i+1,i+2)
      }
      wing.fill(-1,first)
    }
    const cover=kind===magpie||kind===kite?0xf5eee1:back
    const bars=kind===pigeon?[[.192,.099,-.067,back],[.206,.101,-.066,tip],
      [.224,.104,-.065,tip],[.234,.106,-.064,back],[.251,.107,-.062,back],
      [.263,.11,-.061,tip],[.28,.113,-.06,tip],[.29,.116,-.059,back]]:[]
    const start=wing.length,wide=kind===heron||kind===owl||kind===kite
    for(const [x,front,rear,tint] of [[.025,.074,-.053,back],[.109,.083,wide?-.069:-.064,back],
      [.19,.098,wide?-.074:-.067,kind===magpie?cover:back],...bars,
      [.32,.12,wide?-.07:-.054,cover],[.362,.116,wide?-.056:-.026,cover],
      [.39,.106,wide?-.045:.001,kind===kite?cover:tip],[.423,.099,wide?-.031:.028,tip]]){
      const i=wing.length
      vertex(side*x,.014,front,tint,1,.84)
      vertex(side*x,.027,.65*front+.35*rear,tint,1,1.11)
      vertex(side*x,.018,rear,tint,1)
      if(i!==start)for(const k of [i,i+1])indices.push(k-3,k-2,k,k-2,k+1,k)
    }
    // Short secondaries on the forearm, long primaries turning
    // outwards from the wrist into the leading edge.
    for(let j=0;j<12;j++){
      const t=j/11,rear=-.096-.014*sin(t*Math.PI)+(wide?-.023:.019*t)
      feather(side*(.064+t*.225),.027,side*(.044+t*.271),rear,.013+t*.002,.018,
        kind===pigeon?0x777f91:back,kind===pigeon?0x646a78:back,1,.011)
    }
    for(let j=0;j<10;j++){
      const t=j/9
      const reach=.5-(kind===kestrel?.197:.159)*t*t-.012*(1-t)**9
      feather(side*(.39-t*.109),.081-.1*t,side*reach,.082-(wide?.196:.161)*t,
        .014-.004*t,wide?.023:.019,kind===kite?cover:tip,tip,1,.016-.007*t)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setAttribute('wing',new T.Int8BufferAttribute(wing,1))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// Two angles per instance. Bend the hand about the wrist before folding
// the whole wing about the shoulder. Flat shading follows the bent surface.
function plumage(){
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,specular:0x080808})
  material.onBeforeCompile=shader=>{
    shader.vertexShader=`
      attribute float wing;
      attribute vec3 stroke;
      mat2 hinge(float a){
        return mat2(cos(a),sin(a),-sin(a),cos(a));
      }
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      if(wing>1.){
        // Peck from the base of the neck. The bill reaches the grain
        // before the breast compresses against the ground.
        float pitch=-instanceMatrix[2].y/length(instanceMatrix[2].xyz);
        float dip=stroke.z*(.16+.84*smoothstep(-.39,.296,pitch));
        vec2 pivot=vec2(.012,.061);
        transformed.yz=pivot+hinge(dip)*(position.yz-pivot);
      }else if(wing>0.){
        vec2 p=vec2(abs(position.x),position.y);
        vec2 wrist=vec2(.32,.013),shoulder=vec2(.025,.013);
        if(p.x>wrist.x)p=wrist+hinge(stroke.y)*(p-wrist);
        p=shoulder+hinge(stroke.x)*(p-shoulder);
        transformed.xy=vec2(sign(position.x)*p.x,p.y);
        // Fold the primaries back along the flank as the feet drop.
        float reach=abs(position.x);
        float taper=smoothstep(.27,.49,reach);
        vec3 folded=vec3(sign(position.x)*(.057+.018*sin(6.*reach)-.045*taper+.53*(position.y-.013)),
          (.46-.39*taper)*position.z,.067-.54*reach+.024*taper);
        transformed=mix(transformed,folded,stroke.z);
      }else if(wing< -1.){
        transformed.y-=.33*position.z*stroke.z;
      }else if(wing<0.){
        // Undo the breast's pitch below the hock. All three toes stay
        // on the paving while the bill dips to it.
        vec2 cs=normalize(vec2(instanceMatrix[1].y,instanceMatrix[2].y));
        vec2 heel=vec2(-.132,-.018);
        vec2 toe=heel+mat2(cs,-cs.y,cs.x)*(position.yz-heel);
        transformed.yz=mix(position.yz,toe,stroke.z*(1.-smoothstep(-.124,-.06,position.y)));
        transformed*=stroke.z;
      }
    `)
  }
  return material
}

function meadow(a,b){
  return a< -900||b< -1900||b>2150||a>2260||
    a>584&&a<1050&&b>650&&b<1030||a>444&&a<1090&&b< -495||
    a>1260&&b< -820||a< -390&&b>960
}

// Leave room for a full circuit without crossing a built-up street.
// This also excludes village streets inside the wider pasture districts.
function clearOfStreets(x,z){
  for(const {x:a,z:b,dx,dz,width} of nearbyStreets(x,z)){
    const r=38+width/2
    const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
    if((x-a-dx*t)**2+(z-b-dz*t)**2<r*r)return false
  }
  return true
}

export const flyingKinds=[jackdaw,rook,heron,kestrel,magpie,kite]
export function flockSite(i,j,cell={}){
  const size=34
  cell.i=i;cell.j=j
  let state=Math.imul(i,1597334677)^Math.imul(j,3812015801)^1937
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  cell.x=(i+rand()*.55-.275)*size
  cell.z=(j+rand()*.55-.275)*size
  const [a,b]=grid(cell.x,cell.z)
  const water=nearestBank(a,b)!==null||signedDistance(a,b)<9
  const open=meadow(a,b)
  cell.seed=rand()*tau
  cell.ground=heightAt(cell.x,cell.z)
  cell.open=open
  cell.water=water
  cell.radius=15+rand()*14
  const r=rand()
  cell.kind=water?heron:r<.115?kite:r<.27&&open?kestrel:r<.48?magpie:open?rook:jackdaw
  // Reserve one in sixteen cells for a potential flock. Elsewhere
  // corvids fly singly or in pairs, including above the colleges.
  const flock=open&&!water&&j%4===0&&i%4===0&&clearOfStreets(cell.x,cell.z)
  if(flock){
    cell.kind=rook
    cell.count=7+Math.floor(7*rand())
  }else{
    const corvid=cell.kind===rook||cell.kind===jackdaw||cell.kind===magpie
    cell.count=corvid&&rand()<.32?2:1
  }
  return cell
}

export function birdRig(scene,flocks){
  // A fixed pool shared across the whole view. Upload just the visible
  // prefix of each species. Each pose adds three joint controls.
  const material=plumage(),batches=new Map(),group=new T.Group()
  scene.add(group)
  const shadows=contactShadows(88),patch=new T.Matrix4(),scale=new T.Vector3()
  group.add(shadows)
  for(const [kind,capacity] of flocks){
    const geometry=birdGeometry(kind)
    const stroke=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3)
    geometry.setAttribute('stroke',stroke.setUsage(T.DynamicDrawUsage))
    const mesh=new T.InstancedMesh(geometry,material,capacity)
    mesh.name=kind.name
    mesh.userData.animal=true
    mesh.userData.level=true
    mesh.sunDeform=material.onBeforeCompile
    mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    mesh.count=0
    mesh.visible=false
    group.add(mesh)
    batches.set(kind,{mesh,stroke,capacity})
  }

  const view=new T.Frustum(),projection=new T.Matrix4(),pose=new T.Object3D()
  const position=pose.position,body=new T.Sphere(position,1)
  const viewer=new T.Vector3()
  let time=0,metresPerPixel
  function begin(seconds,camera,pixels){
    time=seconds
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {mesh} of batches.values())mesh.count=0
    shadows.count=0
    viewer.copy(camera.position)
    metresPerPixel=2/(pixels*camera.projectionMatrix.elements[5])
  }
  function draw(kind,phase,yaw,pitch,roll,strength,fold=0,perch){
    if(!view.intersectsSphere(body))return
    const {mesh,stroke,capacity}=batches.get(kind)
    if(mesh.count===capacity)return
    // Keep a legible silhouette as adaptive resolution falls. Cap the
    // adjustment so distant birds still recede and near birds stay life-size.
    const span=kind.span*(1+.047*cos(phase))
    const pixel=metresPerPixel*position.distanceTo(viewer)
    const size=T.MathUtils.clamp(pixel*(6+5*fold),span,span*1.55)
    pose.scale.setScalar(size)
    // Pitch to peck around the planted heel, including the scale change
    // used to preserve small silhouettes on distant cornices.
    if(fold){
      const reach=fold*size*(.132*sin(pitch)-.018*(1-cos(pitch)))
      if(kind===pigeon&&pixel<.052&&fold>.6){
        const radius=size*(fold-.6)*2.5
        patch.makeRotationY(yaw).scale(scale.set(.153*radius,1,.242*radius))
          .setPosition(perch.x,perch.y+.012,perch.z)
        shadows.setMatrixAt(shadows.count++,patch)
      }
      position.x+=sin(yaw)*reach
      position.z+=cos(yaw)*reach
      position.y+=fold*(size*(.132*cos(pitch)-.018*sin(pitch))-.133*kind.span)
    }
    pose.rotation.set(pitch,yaw,roll,'YXZ')
    pose.updateMatrix()
    const beat=tau*kind.beat*time*(1+.044*sin(phase))+phase
    stroke.setXYZ(mesh.count,.12+.82*strength*sin(beat),-.1-.48*strength*cos(beat),fold)
    mesh.setMatrixAt(mesh.count++,pose.matrix)
  }
  function finish(){
    shadows.visible=shadows.count>0
    if(shadows.visible)shadows.instanceMatrix.needsUpdate=true
    for(const {mesh,stroke} of batches.values()){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      for(const attribute of [mesh.instanceMatrix,stroke]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
  }
  return {position,view,begin,draw,finish}
}
