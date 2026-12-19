import * as T from 'three'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// Bridge 240, HE 1046594, c.1790. OS 25-inch: the channel pinches
// under Aristotle Lane at the south end of the wharf. Rise and coping
// profile are estimated. Keep the deck and the walking surface together.
const a=-522,b=-1403.4,yaw=-.199,c=Math.cos(yaw),t=Math.sin(yaw)
const brick='#94503c',blue='#534c4c',crown=-3.21
const ends=[]
export {ends as aristotleEnds}
function profile(x){
  const u=Math.abs(x)
  if(u<6)return crown-.014*u*u
  return T.MathUtils.lerp(crown-.504,ends[x>0?1:0],(u-6)/14)
}
export function aristotleDeck(A,B){
  if(Math.abs(A-a)>21||Math.abs(B-b)>7)return null
  const x=c*(A-a)+t*(B-b),z=c*(B-b)-t*(A-a)
  if(Math.abs(x)>20||Math.abs(z)>2.69)return null
  return Math.max(profile(x),heightAt(...world(A,B)))
}

export function aristotle(){
  const f=site(0,0,a,b,yaw)
  for(const x of [-20,20])ends[Number(x>0)]=heightAt(...world(...f.point(x,0)))+.024
  const y=x=>profile(x)-f.height
  const arch=x=>-6.53+2.53*Math.sqrt(Math.max(0,1-(x/4.65)**2))-f.height
  const wall=new T.Shape()
  wall.moveTo(-20,y(-20))
  for(let x=-19;x<=20;x++)wall.lineTo(x,y(x))
  wall.lineTo(20,-8.6-f.height)
  wall.lineTo(4.65,-8.6-f.height)
  for(let i=0;i<=32;i++){
    const x=4.65*Math.cos(i*Math.PI/32)
    wall.lineTo(x,arch(x))
  }
  wall.lineTo(-4.65,-8.6-f.height)
  wall.lineTo(-20,-8.6-f.height)
  wall.closePath()
  const mesh=new T.Mesh(new T.ExtrudeGeometry(wall,{depth:5.23,bevelEnabled:false}),new T.MeshLambertMaterial({color:brick}))
  mesh.position.z=-2.615
  mesh.receiveShadow=mesh.castShadow=true
  f.add(mesh)
  const coping=x=>y(x)+1.02*Math.min(1,(20-Math.abs(x))/8)
  const parapet=new T.Shape()
  parapet.moveTo(-20,y(-20)-.11)
  for(let x=-19;x<=20;x++)parapet.lineTo(x,y(x)-.11)
  for(let x=20;x>=-20;x--)parapet.lineTo(x,coping(x))
  parapet.closePath()
  const edge=new T.ExtrudeGeometry(parapet,{depth:.47,bevelEnabled:false})
  for(const k of [-1,1]){
    const rail=new T.Mesh(edge,mesh.material)
    rail.position.z=k*2.4-.235
    rail.receiveShadow=rail.castShadow=true
    f.add(rail)
  }
  for(let x=-20;x<20;x+=2){
    const rise=y(x+2)-y(x),turn=Math.atan2(rise,2),mid=y(x)+rise/2
    f.box(x+1,mid-.055,0,Math.hypot(2,rise)+.018,.164,4.72,'#aa997d',0,turn)
    for(const k of [-1,1]){
      f.beam(x,coping(x),k*2.4,x+2,coping(x+2),k*2.4,.376,blue)
      f.obstacle(x+1,k*2.4,2,.48)
    }
  }
  for(const k of [-1,1])for(let j=0;j<28;j++){
    const u=4.65*Math.cos(j*Math.PI/28),v=4.65*Math.cos((j+1)*Math.PI/28)
    f.beam(u,arch(u)+.15,k*2.59,v,arch(v)+.15,k*2.59,.31,blue)
  }
}
