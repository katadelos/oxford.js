// The moving parts of the 1900 dial, in the plane of the east wall.
// Place the pivot of each bent iron in the quarter-boy's upper glove.
// The return stroke and link between the hands are reconstructed.
import * as T from 'three'

export const towerSite=[306.25,322.05], towerYaw=.316, towerRadius=3.19
export const dialHeight=11.82
const iron=new T.MeshStandardMaterial({color:'#23252a',roughness:.6})
const gilt=new T.MeshStandardMaterial({color:'#efc263',roughness:.38})
function rod(group,a,b,r,material){
  const start=new T.Vector3(...a),end=new T.Vector3(...b)
  const shaft=new T.Mesh(new T.CylinderGeometry(r,r,start.distanceTo(end),12),material)
  shaft.position.lerpVectors(start,end,.5)
  shaft.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
  group.add(shaft)
}

function pointer(name,length,z){
  const hand=new T.Group()
  hand.name=name
  hand.position.set(0,dialHeight,z)
  const L=length
  const outline=new T.Shape([[-.034,-.112],[-.018,L-.132],[-.058,L-.14],[0,L],
    [.058,L-.14],[.018,L-.132],[.034,-.112]].map(([x,y])=>new T.Vector2(x,y)))
  hand.add(new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.022,bevelThickness:.003,
    bevelSize:.003,bevelSegments:1}),iron))
  const weight=new T.Mesh(new T.SphereGeometry(1,16,10),iron)
  weight.position.set(0,-.106,.011)
  weight.scale.set(.043,.049,.016)
  hand.add(weight)
  rod(hand,[0,0,.027],[0,L-.027,.027],.004,gilt)
  return hand
}

function striker(k){
  const arm=new T.Group()
  arm.name=k<0?'jack-small':'jack-large'
  arm.position.set(k*.577,9.717,.566)
  const x=k<0?.256:-.339,y=k<0?.293:.252,z=k<0?.044:.115
  const path=[[0,0,0],[-.129*k,.009,.018],[x+.059*k,.083,z],[x,y,z],[x-.04*k,y-.054,z]]
  for(let i=1;i<path.length;i++)rod(arm,path[i-1],path[i],i===4?.022:.012,iron)
  return arm
}

export function clockParts(){
  return [pointer('hour-hand',.444,.693),pointer('minute-hand',.636,.728),striker(-1),striker(1)]
}

// Release the hammers one second apart. Wind up just before each strike,
// recoil from the lip, then leave a little daylight under the head.
function recoil(t){
  if(t<.32)return .21*Math.sin(t*Math.PI/.64)
  if(t<.54)return .16+.05*Math.cos((t-.32)*Math.PI/.44)
  if(t<899.3)return .16
  if(t<899.87)return .16+.22*(t-899.3)/.57
  return .38*(900-t)/.13
}
export function setHands([hour,minute,small,large],seconds){
  hour.rotation.z=-(seconds%43200)*Math.PI/21600
  minute.rotation.z=-(seconds%3600)*Math.PI/1800
  small.rotation.z=recoil(seconds%900)
  large.rotation.z=-recoil((seconds+899)%900)
}
