import {riderCount} from '../rail/passengers.js'
import {traffic} from './traffic.js'
import {spatialIndex} from '../core/spatial.js'
import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {crossStreets} from '../survey/stCrossSurvey.js'
import {plainStreets} from '../survey/plainSurvey.js'
import {eastStreets} from '../survey/eastSurvey.js'
import {gilesRoads} from '../survey/gilesSurvey.js'
import {marketRoads,marketAngle,marketGrid,aisles} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway} from '../survey/castleSurvey.js'
import {world,angle,aldatesLine,broad,newWalk} from '../survey/southRoads.js'
import {lane,path,pavement,journey} from './routes.js'
import * as THREE from 'three'

// Figures face +z in local space. Each shape is a single draw across the district.
export function life(s,elevation,free,air) {
  const group=new THREE.Group()
  const batches=[new THREE.SphereGeometry(1,10,7),new THREE.CylinderGeometry(1,1,1,12),
    new THREE.CylinderGeometry(.51,1,1,14),new THREE.BoxGeometry(),new THREE.CylinderGeometry(.23,1,1,10)]
    .map(geometry=>({geometry,count:0}))
  const coats=['#423934','#2c3441','#52423a','#373739','#5d443a','#3c423d']
  const gowns=['#5a3036','#3c5452','#534357','#334357','#6d5033']
  const hair=['#583826','#31231e','#765339','#3e2c21','#918474']
  const skin=['#c69272','#bc8664','#d3a485','#b78260']
  const linen='#e5d9bc', black='#252222'
  const root=new THREE.Matrix4(),head=new THREE.Matrix4(),skirt=new THREE.Matrix4()
  const limbs=[-1,1].map(side=>({side,arm:new THREE.Matrix4(),thigh:new THREE.Matrix4(),shin:new THREE.Matrix4()}))
  const bones={0:root,3:head,4:skirt,5:root,7:root}
  for(const {side,arm,thigh,shin} of limbs){
    bones[side]=arm
    bones[side*2]=thigh
    bones[side*6]=shin
  }
  const people=[]
  function person(x,z,heading,vendor=false,route=null,place=0,market=false,passenger=false){
    const id=people.length, lady=id%3===1||id%7===2
    const scholar=!vendor&&!lady&&id%6===3,casework=!passenger&&!vendor&&!scholar&&id%4===2
    const suit=scholar?'#24232a':vendor?'#60707b':lady?gowns[id%5]:coats[id%6]
    const hat=vendor?linen:lady?gowns[(id+2)%5]:black
    const face=skin[id%4], locks=hair[id%5]
    const parts=[]
    const pace=.94+.057*(id*7%11),wait=1.8+id*13%6
    const offset=route?place*2*((route.length-2)/pace+.8+wait):0
    const umbrella=route&&!market&&!casework&&id%3!==0
    people.push({id,x,z,heading,route,pace,wait,offset,parts,market,umbrella,casework,passenger,delay:0,yielding:false,
      scale:(lady?.91:.97)+(id*7%11)*.009,phase:id*2.39,talking:!route})
    function part(type,c,x,y,z,w,h,d,joint=0){
      if(!joint&&y>1.49)joint=3
      const b=batches[type]
      b.count++
      const matrix=new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
      parts.push({b,color:new THREE.Color(c),matrix,joint,bone:bones[joint],size:Math.max(w,h,d)})
    }
    const oval=(...a)=>part(0,...a), tube=(...a)=>part(1,...a)
    oval(suit,0,1.19,0,.21,.341,.155)
    oval(suit,0,1.34,0,.246,.136,.146)
    if(lady){
      part(2,suit,0,.563,0,.353,.89,.313,4)
      tube(hat,0,.155,0,.351,.044,.314,4)
      tube(black,0,1,0,.188,.064,.153)
      if(passenger){
        oval(suit,0,.82,.135,.28,.139,.307,7)
        part(2,suit,0,.623,.389,.287,.492,.156,7)
        tube(hat,0,.401,.389,.282,.041,.148,7)
      }
    }else part(2,suit,0,.9,0,.235,.302,.184)
    if(vendor){
      part(3,linen,0,.924,.179,.33,.71,.041)
      part(3,linen,0,1.32,.152,.214,.145,.024)
    }else{
      oval(linen,0,1.366,.123,.082,.104,.037)
      oval('#713429',0,1.393,.164,.061,.026,.019)
      for(const y of [1.08,1.16,1.24])oval('#ae9263',0,y,.155,.013,.013,.012)
    }
    if(scholar)part(2,'#222128',0,.948,-.124,.287,.93,.155)
    if(casework){
      part(3,'#6b3e26',.315,.544,.08,.144,.32,.46,-1)
      for(const k of [-1,1])part(3,'#39281c',.315,.544,.08+k*.136,.155,.33,.023,-1)
      part(3,'#30231a',.294,.746,.08,.039,.119,.122,-1)
    }
    if(umbrella){
      tube('#654331',.26,1.444,.17,.012,1.31,.012,5)
      part(4,id%2?'#36343b':'#253a40',.26,2.004,.17,.651,.252,.651,5)
      tube('#473228',.26,2.157,.17,.019,.096,.019,5)
    }
    tube(linen,0,1.457,0,.101,.094,.094)
    oval(face,0,1.594,.02,.114,.151,.124)
    oval(locks,0,1.644,-.024,.123,.123,.118)
    oval(face,0,1.583,.143,.017,.026,.026)
    for(const d of [-1,1]){
      oval(black,d*.046,1.614,.135,.009,.007,.005)
      oval(face,d*.113,1.589,.009,.02,.032,.021)
      const leg=d*2, arm=-d
      if(!lady){
        tube('#393634',d*.104,.628,0,.086,.446,.082,leg)
        tube('#393634',d*.104,.255,0,.079,.412,.079,d*6)
      }
      oval(black,d*.104,.073,.064,.086,.068,.155,d*6)
      oval(suit,d*.243,1.197,0,.081,.233,.092,arm)
      oval(suit,d*.254,.938,.054,.068,.169,.075,arm)
      oval(face,d*.255,.798,.092,.054,.089,.049,arm)
    }
    if(!lady && id%4) oval(locks,0,1.548,.139,.066,.021,.017)
    if(lady)oval(locks,0,1.576,-.131,.085,.089,.079)
    if(scholar){
      tube(black,0,1.747,0,.128,.115,.122)
      part(3,black,0,1.807,0,.329,.017,.329)
      tube('#b79861',-.164,1.741,.025,.009,.149,.009)
      return
    }
    const brim=vendor?.137:lady?.215:.173
    tube(hat,0,1.697,0,brim,.024,brim)
    if(id%4===0&&!vendor&&!lady)tube(hat,0,1.784,0,.132,.174,.136)
    else oval(hat,0,1.72,0,.133,.089,.14)
    tube(lady?'#b7935d':'#514845',0,1.721,0,.135,.033,.143)
    if(lady)oval('#c49a90',.119,1.749,.07,.045,.043,.044)
  }
  function inMarket(x,z,heading,vendor=false,distance=0){
    const at=v=>world(...marketGrid(x,v))
    const route=distance?path([at(z-distance),at(z+distance)]):null
    person(...at(z),heading-marketAngle-angle,vendor,route,(people.length*.381966)%1,true)
  }
  for(const [row,x] of aisles.entries()){
    for(const d of [-1,1]){
      for(const z of [-39,-25,-18,4,15,23]){
        inMarket(x+3.57*d,z,-d*Math.PI/2,true)
        if((row+z)%3===0)inMarket(x+1.31*d,z,d*Math.PI/2)
      }
      inMarket(x+.65*d,7*d,0,false,20)
      inMarket(x+.65*d,-23*d,0,false,7)
    }
  }
  // Follow each surveyed pavement around corners, including short
  // segments. A mix of speeds and wait times breaks up regular spacing.
  function walkers(line,offset,count){
    if(line.length<2)return
    for(const side of [1,-1]){
      const points=lane(line,side*offset),route=pavement(points,free)
      if(route.length<9)continue
      const n=Math.max(1,Math.round(route.length*count/58))
      for(let j=0;j<n;j++){
        const place=(j+.18+.61*(people.length*.618034%1))/n
        person(...points[0],0,false,route,place)
      }
    }
  }
  for(const i of [0,2,4,6,8]){
    const [line,w]=marketRoads[i]
    walkers(line,w/2+.68,i===0||i===2?5:3)
  }
  // Small conversations at opposite sides of Carfax and Broad Street.
  for(const [a,b,h] of [[321.5,308,1.02],[350.6,310.7,.88],[396.6,68.7,1.8],[304,220,.5]]){
    const [x,z]=world(a,b)
    person(x,z,h)
    person(x+1.28*Math.sin(h),z+1.28*Math.cos(h),h+Math.PI)
  }
  walkers(northRoads[3][0],4.59,3)
  walkers(northRoads[13][0],5.96,2)
  walkers(northRoads[14][0],4.81,2)
  for(const [line,w] of gilesRoads.slice(0,5))walkers(line,w/2+.88,2)
  for(const [line,w] of crossStreets)walkers(line,w/2+.82,1)
  for(const [line,w] of eastStreets)walkers(line,w>9?w/2+.97:3.06,2)
  for(const [line,w] of plainStreets)walkers(line,w/2+.91,2)
  walkers([[558.44,129.64],[565.72,157.33],[573.12,184.77]],.52,1)
  walkers([[601.15,122.51],[608.73,151.7],[617.07,179.56]],1.69,1)
  // Along the open strips of both GWR platforms, inside the coping.
  for(const u of [-8.56,8.56]){
    const line=[32,178].map(v=>[-571.6+(u+.196*v)/Math.hypot(1,.196),(v-.196*u)/Math.hypot(1,.196)])
    const route=pavement(lane(line,0),free)
    for(let i=0;i<6;i++)person(...world(...line[0]),0,false,route,(i+.27)/6)
  }
  // The forecourt, Osney pavements, gravel walks and village lanes.
  walkers([[-499,228],[-500,206],[-503,187],[-508.7,157],[-513.9,130],[-520,98]],1.9,2)
  walkers([[-559,258.45],[-535,255.35],[-505,254.2],[-465,254.1]],.44,2)
  walkers([[-980,284],[-1048,285],[-1113,284]],4.04,3)
  walkers([[-1048,253],[-1109,114]],2.15,2)
  walkers([[-771.8,298],[-768.6,337.2],[-763.6,383.7],[-757.5,438],[-752.4,488]],3.35,1)
  walkers([[-692,497],[-687.5,432],[-690.2,383],[-695.7,321]],3.14,1)
  walkers([[-595.1,302.4],[-590.1,338],[-584,365.9]],3.99,1)
  walkers([[334,-575],[376,-596],[414,-623],[463,-650],[509,-676],[554,-701],[592,-720]],.48,1)
  walkers([[556,-974],[569,-940],[591,-900],[615,-860],[638,-818],[662,-778]],.52,1)
  walkers([[1577.3,460.9],[1599,453],[1634,435.7],[1652.1,425.2],[1671,412]],3.63,2)
  walkers([[1755,297],[1761,269],[1778,232],[1798,191],[1814,150]],2.51,1)
  walkers([[1653,-2323],[1705,-2330],[1748,-2332],[1780,-2331]],1.65,1)
  walkers([[1686,-2210],[1721,-2160]],1.98,2)
  walkers([[1835,-509],[1919,-518],[2028,-526]],1.89,2)
  walkers(broadCarriageway[0],8.9,3)
  walkers(aldatesLine.filter(p=>p[1]<=900),3.55,2)
  for(const [line,w] of [...grandpontRoads,...abingdonRoads,...hinkseyRoads.slice(0,6)])walkers(line,w/2+.97,1)
  walkers([[20,2259],[3,2278]],1.2,1)
  walkers([[-65,2382],[-43,2404]],1.46,1)
  walkers([[-31,2497],[-9,2542]],1.12,1)
  walkers([[90,2132],[109,2109]],.24,1)
  walkers([[226,1964],[249,1946]],.28,1)
  walkers([[317,1902.39],[401,1854.01]],.32,1)
  walkers([[587,1107],[650,1156],[718,1207],[774,1248],[849,1315]],.57,1)
  walkers(newWalk,1.06,2)
  walkers(broad,.98,3)
  walkers([[429,510],[433,474],[494,469]],.35,2)
  walkers([[454,478],[451,501]],.65,1)
  walkers([[589,414],[629,412]],.61,2)
  // Market visitors stand in the two passages between the mapped pens.
  for(const [a,b,heading] of [[-14,67,1.4],[-15,76,1.8],[-4,82,2.9],[5,83,.4],
    [29,71,-1.35],[33,79,2.73],[43,79,3.24],[55,81,.12],[70,81,.22],
    [-14.5,66.2,.32],[-5.32,81.4,1.57],[54,80.7,1.65],[69,81.5,1.13]])
    person(...world(a,b),heading-angle)
  const firstRider=people.length
  // Journey uses absolute time. A walker can be skipped for the entire
  // length of a distant route, including two metres of kerb correction.
  const streets=spatialIndex(128)
  for(const p of people){
    const {left=p.x,right=p.x,top=p.z,bottom=p.z}=p.route??{}
    streets.add(p,left-242,top-242,right+242,bottom+242)
  }
  for(let i=0;i<riderCount;i++)person(0,0,0,false,null,0,false,true)
  person(0,0,0,false,null,0,false,true)
  const fare=people.at(-1)
  const passengers=people.slice(firstRider)
  fare.scale=.93
  const carts=traffic(batches,elevation)
  const small={geometry:new THREE.SphereGeometry(1,6,4),count:batches[0].count}
  batches[0].small=small
  batches.push(small)
  function cabPassenger(){
    const {cabs}=carts
    const {x,y,z,heading,grade}=cabs.pose(),[u,,v]=cabs.seat
    const s=Math.sin(heading),c=Math.cos(heading),dx=u-1.17*Math.sin(grade)
    return {x:x+dx*s-v*c,y:y+.75+u*Math.sin(grade),z:z+dx*c+v*s,heading,sit:1,step:0}
  }
  for(const b of batches){
    b.mesh=new THREE.InstancedMesh(b.geometry,new THREE.MeshLambertMaterial(),b.count)
    b.mesh.frustumCulled=false
    b.mesh.userData.level=true
    b.mesh.userData.walkers=true
    b.mesh.receiveShadow=true
    b.mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(b.count*3),3)
    b.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
    b.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    group.add(b.mesh)
  }
  // Ground contact moves with the feet even between cached sun passes.
  const patch=new THREE.RingGeometry(0,1,14,3).rotateX(-Math.PI/2)
  const rgba=[],vertices=patch.attributes.position
  for(let i=0;i<vertices.count;i++){
    const r=Math.hypot(vertices.getX(i),vertices.getZ(i))
    rgba.push(0,0,0,.47*Math.max(0,1-r)**1.35)
  }
  patch.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4))
  const shadows=new THREE.InstancedMesh(patch,new THREE.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false
  }),people.length+48)
  shadows.userData.level=true
  shadows.frustumCulled=false
  shadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  group.add(shadows)
  function shade(x,y,z,w,d,yaw){
    local.makeRotationY(yaw).scale(scale.set(w,1,d)).setPosition(x,y+.029,z)
    shadows.setMatrixAt(shadows.count++,local)
  }
  group.traverse(o=>o.userData.surveyed=true)
  s.add(group)
  const local=new THREE.Matrix4()
  const view=new THREE.Frustum(),projection=new THREE.Matrix4(),bounds=new THREE.Sphere(new THREE.Vector3(),1.35)
  const scale=new THREE.Vector3()
  const {damp,smoothstep,clamp}=THREE.MathUtils
  const hip=new THREE.Matrix4()
  let time=0
  function swing(m,pivot,angle){
    m.makeRotationX(angle)
    m.setPosition(0,pivot*(1-m.elements[5]),-pivot*m.elements[6])
    return m
  }
  function pose(p){
    const {x,y,z,gait,heading,step,distance,sit=0}=p
    const stride=Math.sin(step)*gait,beat=time+p.phase
    const breath=Math.sin(beat*2.08)
    const rain=air.wetness.value&&p.umbrella
    const talk=p.passenger?sit>.9:p.talking||gait<.1
    const gesture=talk?smoothstep(Math.sin(beat*1.39),.37,.99):0
    root.makeRotationY(heading+.045*stride).scale(scale.setScalar(p.scale))
    root.setPosition(x,y-.363*sit-.034*stride*stride+.004*(1+breath),z)
    if(distance<60&&!p.passenger)shade(x,y,z,.49,.65,heading)
    // Every part attached to a joint shares one transform in world space.
    head.makeRotationY(p.look+.19*Math.sin(.92*beat))
    head.multiply(swing(hip,1.46,.042*breath+.087*gesture)).premultiply(root)
    swing(skirt,1,.084*stride).premultiply(root)
    for(const {side,arm,thigh,shin} of limbs){
      const held=side<0&&(p.casework||rain)
      swing(arm,1.34,held?(rain?-.14:.043*stride):
        side*stride*.45-.46*sit+.027*breath-(side>0?.73:.29)*gesture).premultiply(root)
      swing(thigh,.86,side*stride*.18-1.52*sit).premultiply(root)
      swing(shin,.86,side*stride*.36-1.52*sit)
      shin.multiply(swing(hip,.437,1.52*sit+.53*gait*Math.max(0,-side*Math.cos(step)))).premultiply(root)
    }
    for(const part of p.parts){
      const {b,color,matrix,joint,bone,size}=part
      if(size*1000<distance)continue
      if(joint===5&&!rain||joint===4&&sit>.56||joint===7&&sit<=.56)continue
      const mesh=b.small&&size<p.small?b.small.mesh:b.mesh
      const index=mesh.count++
      mesh.setMatrixAt(index,local.multiplyMatrices(bone,matrix))
      mesh.setColorAt(index,color)
    }
  }

  // Look towards passers-by and give them room, even when the approaching
  // person is behind the camera. Only test nearby walkers for avoidance.
  function pass(p,eye,walking,near,dt){
    const c=Math.cos(p.heading),s=Math.sin(p.heading)
    let turn=0,side=0
    function avoid(x,z,r,id=-1){
      const dx=x-p.x,dz=z-p.z,across=dx*c-dz*s,ahead=dx*s+dz*c
      if(ahead<-.7||ahead>2.1||Math.abs(across)>r)return
      const left=Math.abs(across)<.06?p.id>id:across<0
      const room=(left?1:-1)*(r-Math.abs(across))*(1-smoothstep(Math.abs(ahead),.4,2.1))
      if(Math.abs(room)>Math.abs(side))side=room
    }
    if(walking&&Math.abs(eye.y-p.y-1.6)<1.1){
      const dx=eye.x-p.x,dz=eye.z-p.z
      const angle=Math.atan2(dx*c-dz*s,dx*s+dz*c)
      if(Math.abs(angle)<1.85)turn=clamp(angle,-.78,.78)*(1-smoothstep(p.distance,2,5))
      avoid(eye.x,eye.z,.92)
    }
    p.look=damp(p.look??0,turn,6,dt)
    if(!p.route)return
    for(const q of near){
      if(q!==p&&Math.abs(q.y-p.y)<.6)avoid(q.baseX,q.baseZ,q.route?.68:.83,q.id)
    }
    if(side&&!free(p.x+c*side,p.z-s*side))side=0
    p.shift=damp(p.shift??0,side,7,dt)
    p.x+=c*p.shift;p.z-=s*p.shift
  }
  function animate(dt,camera,lamps,street,walking,riders,hidden,pixels){
    const casters=[],visible=[],near=[],localPeople=[]
    const eye=camera.position
    time+=dt
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // Use the coarser smooth sphere only for parts under three pixels
    // across. Include perspective stretch at the sides of a wide view.
    const focal=.5*pixels*camera.projectionMatrix.elements[5]
    const m=camera.matrixWorldInverse.elements
    function smallRadius({center,radius},distance){
      const depth=Math.max(0,-m[2]*center.x-m[6]*center.y-m[10]*center.z-m[14]-radius)
      return 1.5*depth*depth/(focal*(distance+radius))
    }
    shadows.count=0
    for(const {mesh} of batches)mesh.count=0
    const nearby=streets.at(eye.x,eye.z)??[]
    for(let i=0;eye.y<=260&&i<nearby.length+passengers.length;i++){
      const p=i<nearby.length?nearby[i]:passengers[i-nearby.length]
      if(!p.passenger&&air.night.value&&(p.market?p.id%5!==0:p.route&&p.id*17%29<12))continue
      if(p.yielding)p.delay+=dt
      if(p===fare&&!carts.cabs.outside)continue
      const state=p===fare?cabPassenger():p.passenger?riders[p.id-firstRider]:p.route?journey(p,time-p.delay,eye):p
      if(p.passenger&&state.hidden)continue
      if((eye.x-state.x)**2+(eye.z-state.z)**2>240**2)continue
      p.x=state.x;p.z=state.z;p.heading=state.heading
      p.gait=p.yielding?0:state.gait??0;p.step=p.passenger?state.step:state.phase??0
      p.yielding=false
      if(p.passenger){
        p.y=state.y
        p.sit=state.sit
        p.talking=state.sit>.9
      }else if(p.route||p.y===undefined)p.y=elevation(p.x,p.z)
      bounds.center.set(p.x,p.y+.94,p.z)
      p.distance=eye.distanceTo(bounds.center)
      if(p.distance>240)continue
      if(p.distance<16){p.baseX=p.x;p.baseZ=p.z;near.push(p)}
      localPeople.push(p)
    }
    for(const p of localPeople){
      if(!p.passenger&&p.distance<14)pass(p,eye,walking,near,dt)
      else {p.look=0;p.shift=0}
      if(p!==fare&&p.distance<31&&street){
        const beat=Math.floor(p.step/Math.PI+.5)
        street.person(p,p.distance,p.gait>.35&&p.lastBeat!==undefined&&beat!==p.lastBeat)
        p.lastBeat=beat
      }
      bounds.center.set(p.x,p.y+.94,p.z)
      bounds.radius=p.umbrella&&air.wetness.value?1.65:1.35
      const casting=lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<144)
      if(casting)casters.push(bounds.center.clone())
      else if(!view.intersectsSphere(bounds)||hidden&&hidden(bounds))continue
      p.small=casting?0:smallRadius(bounds,p.distance)/p.scale
      if(casting||!lamps.length)pose(p)
      else visible.push(p)
    }
    const unlit=carts.render(dt,eye,view,street,air.night.value,walking,shade,lamps,casters,localPeople,hidden,smallRadius)
    // Depth draws only need the leading instances under active lamps.
    for(const {mesh} of batches)mesh.userData.shadowCount=mesh.count
    for(const draw of unlit)draw()
    for(const p of visible)pose(p)
    for(const {mesh} of batches){
      if(!mesh.count)continue
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
    if(shadows.count){
      shadows.instanceMatrix.clearUpdateRanges()
      shadows.instanceMatrix.addUpdateRange(0,16*shadows.count)
      shadows.instanceMatrix.needsUpdate=true
    }
    return casters
  }
  return {animate,carts}
}
