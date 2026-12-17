import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {crossStreets} from '../survey/stCrossSurvey.js'
import {plainStreets} from '../survey/plainSurvey.js'
import {eastStreets} from '../survey/eastSurvey.js'
import {gilesRoads} from '../survey/gilesSurvey.js'
import {marketRoads} from '../survey/marketSurvey.js'
import {northRoads,broadCarriageway} from '../survey/castleSurvey.js'
import {marketAngle,marketGrid} from '../core/site.js'
import {world,angle,aldatesLine,broad,newWalk} from '../survey/southRoads.js'
import * as THREE from 'three'

// Figures face +z in local space. Each shape is a single draw across the district.
export function life(s,elevation) {
  const group=new THREE.Group()
  const batches=[new THREE.SphereGeometry(1,10,7),new THREE.CylinderGeometry(1,1,1,12),
    new THREE.CylinderGeometry(.51,1,1,14),new THREE.BoxGeometry()]
    .map(geometry=>({geometry,count:0}))
  const coats=['#423934','#2c3441','#52423a','#373739','#5d443a','#3c423d']
  const gowns=['#5a3036','#3c5452','#534357','#334357','#6d5033']
  const hair=['#583826','#31231e','#765339','#3e2c21','#918474']
  const skin=['#c69272','#bc8664','#d3a485','#b78260']
  const linen='#e5d9bc', black='#252222'
  const people=[]
  function person(x,z,heading,vendor=false,distance=0){
    const id=people.length, lady=id%3===1||id%7===2
    const suit=vendor?'#60707b':lady?gowns[id%5]:coats[id%6]
    const hat=vendor?linen:lady?gowns[(id+2)%5]:black
    const face=skin[id%4], locks=hair[id%5]
    const parts=[]
    people.push({x,z,heading,distance,parts,scale:(lady?.93:.99)+(id*7%11)*.007,phase:id*2.39})
    function part(type,c,x,y,z,w,h,d,joint=0){
      const b=batches[type]
      b.count++
      const matrix=new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
      parts.push({b,color:new THREE.Color(c),matrix,joint,size:Math.max(w,h,d)})
    }
    const oval=(...a)=>part(0,...a), tube=(...a)=>part(1,...a)
    oval(suit,0,1.19,0,.21,.341,.155)
    oval(suit,0,1.34,0,.246,.136,.146)
    if(lady){
      part(2,suit,0,.563,0,.353,.89,.313)
      tube(black,0,1,0,.188,.064,.153)
    }else part(2,suit,0,.9,0,.235,.302,.184)
    if(vendor){
      part(3,linen,0,.924,.179,.33,.71,.041)
      part(3,linen,0,1.32,.152,.214,.145,.024)
    }else{
      oval(linen,0,1.366,.123,.082,.104,.037)
      oval('#713429',0,1.393,.164,.061,.026,.019)
      for(const y of [1.08,1.16,1.24])oval('#ae9263',0,y,.155,.013,.013,.012)
    }
    tube(linen,0,1.457,0,.101,.094,.094)
    oval(face,0,1.594,.02,.114,.151,.124)
    oval(locks,0,1.644,-.024,.123,.123,.118)
    oval(face,0,1.583,.143,.017,.026,.026)
    for(const d of [-1,1]){
      oval(black,d*.046,1.614,.135,.009,.007,.005)
      oval(face,d*.113,1.589,.009,.02,.032,.021)
      const leg=d*2, arm=-d
      if(!lady) tube('#393634',d*.104,.445,0,.086,.769,.082,leg)
      oval(black,d*.104,.073,.064,.086,.068,.155,leg)
      oval(suit,d*.243,1.197,0,.081,.233,.092,arm)
      oval(suit,d*.254,.938,.054,.068,.169,.075,arm)
      oval(face,d*.255,.798,.092,.054,.089,.049,arm)
    }
    if(!lady && id%4) oval(locks,0,1.548,.139,.066,.021,.017)
    if(lady)oval(locks,0,1.576,-.131,.085,.089,.079)
    const brim=vendor?.137:lady?.215:.173
    tube(hat,0,1.697,0,brim,.024,brim)
    if(id%4===0&&!vendor&&!lady)tube(hat,0,1.784,0,.132,.174,.136)
    else oval(hat,0,1.72,0,.133,.089,.14)
    tube(lady?'#b7935d':'#514845',0,1.721,0,.135,.033,.143)
    if(lady)oval('#c49a90',.119,1.749,.07,.045,.043,.044)
  }
  function inMarket(x,z,heading,vendor=false,distance=0){
    person(...world(...marketGrid(x,z)),heading-marketAngle-angle,vendor,distance)
  }
  for(let x of [-21,-7,7,21]){
    for(const d of [-1,1]){
      for(const z of [-36,-22,-15,2,15,28]){
        if(x===21&&z< -33)continue
        inMarket(x+2.86*d,z,-d*Math.PI/2,true)
        if((x+z)%3===0)inMarket(x+1.31*d,z,d*Math.PI/2)
      }
      inMarket(x+.65*d,7*d,0,false,20)
      inMarket(x+.65*d,-23*d,0,false,7)
    }
  }
  // Walkers keep to one straight section of each kerb or avenue.
  function walkers(route,offset,count){
    for(let i=1;i<route.length;i++){
      const [a,b]=route[i-1],[c,d]=route[i]
      const u=c-a,v=d-b,L=Math.hypot(u,v)
      if(L<20)continue
      for(let j=0;j<count;j++){
        const side=(j+i)%2?1:-1,t=(j+.5)/count
        const [x,z]=world(a+u*t+v/L*offset*side,b+v*t-u/L*offset*side)
        person(x,z,Math.atan2(u,v)-angle,false,L*.38/count)
      }
    }
  }
  for(const i of [0,2,4,6,8]){
    const [line,w]=marketRoads[i]
    walkers(line,w/2-.76,2)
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
  group.traverse(o=>o.userData.surveyed=true)
  s.add(group)
  const root=new THREE.Matrix4(), local=new THREE.Matrix4(), rotation=new THREE.Matrix4()
  const view=new THREE.Frustum(),projection=new THREE.Matrix4(),bounds=new THREE.Sphere(new THREE.Vector3(),1.35)
  const scale=new THREE.Vector3()
  function pose(p,x,y,z,phase,travel,distance){
    const walking=p.distance>0
    const yaw=p.heading+(walking?Math.PI/2*(1-Math.tanh(12*Math.cos(phase))):0)
    const stride=walking?Math.sin(travel*5.3)*Math.min(1,Math.abs(Math.cos(phase))*4):0
    root.makeRotationY(yaw).scale(scale.setScalar(p.scale))
    root.setPosition(x,y+.018*stride*stride,z)
    for(const part of p.parts){
      const {b,color,matrix,joint,size}=part
      if(size*1000<distance)continue
      if(joint && walking){
        const pivot=Math.abs(joint)===2?.86:1.34
        rotation.makeRotationX(joint*stride*(pivot<1?.164:.36))
        rotation.setPosition(0,pivot*(1-rotation.elements[5]),-pivot*rotation.elements[6])
        local.multiplyMatrices(rotation,matrix).premultiply(root)
      }else local.multiplyMatrices(root,matrix)
      const index=b.mesh.count++
      b.mesh.setMatrixAt(index,local)
      b.mesh.setColorAt(index,color)
    }
  }
  return (t,camera,lamps)=>{
    const casters=[],visible=[]
    // Keep each walk on its absolute timeline, but only pose and upload the
    // people visible directly or casting into a visible pool of light.
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {mesh} of batches)mesh.count=0
    for(const p of people){
      const walking=p.distance>0
      const range=Math.hypot(camera.position.x-p.x,camera.position.z-p.z)
      if(range>240+p.distance||camera.position.y>260)continue
      const phase=walking?t*1.08/p.distance+p.phase:0
      const travel=p.distance*Math.sin(phase)
      const x=p.x+Math.sin(p.heading)*travel,z=p.z+Math.cos(p.heading)*travel
      const y=elevation(x,z)
      bounds.center.set(x,y+.94,z)
      const casting=lamps.length>0&&lamps.some(lamp=>lamp.distanceToSquared(bounds.center)<144)
      if(casting)casters.push(bounds.center.clone())
      else if(!view.intersectsSphere(bounds))continue
      const distance=camera.position.distanceTo(bounds.center)
      if(distance>240)continue
      if(casting||!lamps.length)pose(p,x,y,z,phase,travel,distance)
      else visible.push({p,x,y,z,phase,travel,distance})
    }
    // Depth draws only need the leading instances under active lamps.
    for(const {mesh} of batches)mesh.userData.shadowCount=mesh.count
    for(const v of visible)pose(v.p,v.x,v.y,v.z,v.phase,v.travel,v.distance)
    for(const {mesh} of batches){
      if(!mesh.count)continue
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
        attribute.needsUpdate=true
      }
    }
    return casters
  }
}
