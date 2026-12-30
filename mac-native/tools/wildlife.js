import * as T from 'three'
import {birds} from '../../src/activity/birds.js'
import {catRig} from '../../src/activity/catRig.js'
import {bovine,herdCoats} from '../../src/activity/bovine.js'
import {world,angle} from '../../src/survey/southRoads.js'
import {punts} from '../../src/activity/punts.js'
import {puntRoutes} from '../../src/water/puntRoutes.js'
import {level} from '../../src/water/channelLevels.js'
import {heightAt} from '../../src/landscape/terrain.js'
import {figurePoint,figurePose} from './people.js'

const white=new T.MeshLambertMaterial({vertexColors:true})
const tau=Math.PI*2
const {sin,cos,sign,abs}=Math
const {smoothstep}=T.MathUtils

// Bake the two hinges and the folded primaries from birds.js. Web and
// Metal take their per-bird beat, bank and course from the same flock.
function plumage(source,phase,fold){
  const g=source.clone(),{position:p,wing}=g.attributes
  const shoulder=.12+.82*sin(phase),wrist=-.1-.48*cos(phase)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),joint=wing.getX(i)
    if(joint>1&&fold){
      const t=.16
      p.setXYZ(i,x,.012+(y-.012)*cos(t)-(z-.061)*sin(t),.061+(y-.012)*sin(t)+(z-.061)*cos(t))
    }else if(joint===1){
      let u=abs(x),v=y-.013
      if(fold){
        const taper=smoothstep(u,.27,.49)
        p.setXYZ(i,sign(x)*(.057+.018*sin(6*u)-.045*taper+.53*v),(.46-.39*taper)*z,.067-.54*u+.024*taper)
      }else{
        if(u>.32){
          const dx=u-.32
          u=.32+dx*cos(wrist)-v*sin(wrist)
          v=dx*sin(wrist)+v*cos(wrist)
        }
        p.setXYZ(i,sign(x)*(.025+(u-.025)*cos(shoulder)-v*sin(shoulder)),.013+(u-.025)*sin(shoulder)+v*cos(shoulder),z)
      }
    }else if(joint< -1&&fold)p.setY(i,y-.33*z)
    else if(joint===-1&&!fold)p.setXYZ(i,0,0,0)
  }
  g.computeVertexNormals()
  return new T.Mesh(g,white)
}

function flocks(actors){
  const scene=new T.Group()
  birds(scene,{},()=>{},heightAt,()=>true,null,null,[])
  let id=0
  scene.traverse(mesh=>{
    if(!mesh.geometry?.attributes.wing)return
    for(let i=0;i<14;i++)actors.pose('nature-'+id,plumage(mesh.geometry,tau*i/14,false))
    actors.pose('nature-'+(id+1),plumage(mesh.geometry,0,true))
    id+=2
  })
  const group=new T.Group(),model=catRig(group,()=>{})
  const cat={x:0,y:0,z:0,yaw:0,size:1,seed:2,step:0,speed:0,stride:.38,sleep:0,nap:0,stalk:0,
    sit:0,sniff:0,groom:0,alarm:0,look:0,nod:0,friendly:0,iris:0xa0b86b,coat:[0xda965d,0xffebce,0x7c3a19,true]}
  // StreetCats advances each clip by the distance its paws actually
  // cover. Sample the articulated close rig, including toes and coat.
  const eye=new T.Vector3(0,0,2)
  function cycle(id,frames,speed=0){
    const name='cat-'+id+detail
    cat.speed=speed
    cat.stride=.38+.48*smoothstep(speed,1,3)
    cat.sit=Number(id===22||id===28)
    cat.sleep=Number(id===23)
    if(id!==20&&id!==23)actors.cycle(name,'cat-20'+detail)
    for(let i=0;i<frames;i++){
      model.reset()
      const phase=tau*i/frames
      cat.step=speed?i/frames:0
      cat.sniff=id===29?.82+.16*sin(phase):0
      cat.groom=id===28?.84+.16*sin(phase):0
      cat.look=speed?0:.27*sin(phase)
      cat.nod=speed?0:.045*cos(phase)
      model.draw(cat,0,{intersectsSphere:()=>true},eye)
      model.finish()
      for(const mesh of group.children)if(!mesh.userData.animal)mesh.visible=false
      actors.pose(name,group)
    }
  }
  let detail
  for(detail of ['','-close']){
    eye.z=detail?2:9
    cycle(20,12)
    cycle(21,24,1)
    cycle(22,12)
    for(const [j,speed] of [1.65,2,2.35,3].entries())cycle(24+j,24,speed)
    cycle(28,12)
    cycle(29,12)
    cycle(23,1)
  }
}

// Sample one complete stroke about the real hull axis, with the pole
// passing through both hands. Only the boat's rigid course runs on tvOS.
function boating(actors){
  const group=new T.Group(),centre=new T.Vector3(),pose={center:centre}
  const batches=[null,new T.CylinderGeometry(1,1,1,12),null,new T.BoxGeometry()].map(geometry=>
    geometry&&{mesh:new T.InstancedMesh(geometry,white,128)})
  group.add(batches[1].mesh,batches[3].mesh)
  const afloat=punts(new T.Group(),batches)
  function mount(actor,root,seat,hands){
    const clip=actor.clip??actor.rest,t=actor.cycle??actor.restCycle
    const matrix=new T.Matrix4().multiplyMatrices(root,seat)
    for(const h of hands??[])h.point=figurePoint(h.joint,h.source,clip,t).applyMatrix4(matrix)
    const person=figurePose(actor,clip,t)
    person.applyMatrix4(matrix)
    group.add(person)
  }
  const crew={attachment:(joint,source)=>({joint,source}),seated:mount,mounted:mount}
  const view={intersectsSphere:bounds=>bounds.center.distanceToSquared(centre)<.01}
  for(const route of puntRoutes(level).routes)for(let i=0;i<route.count;i++){
    route.sample(i,0,pose)
    const id=pose.id,period=3.8+.17*(id%5)
    for(let j=0;j<16;j++){
      const time=period*(10+j/16)-id*1.73
      route.sample(i,time,pose)
      for(const mesh of group.children.slice(2))group.remove(mesh)
      group.children[0].count=group.children[1].count=0
      afloat(time,centre,view,crew)
      group.rotation.y=-route.heading(pose.u)
      group.position.copy(centre).negate().applyQuaternion(group.quaternion)
      actors.pose('nature-'+(32+id),group)
    }
  }
}

// Cattle use negative nature IDs. The three clips per coat share skin
// and index buffers. Each end of a pause meets the passing half-stride
// of the walk, with one beat to gather the feet or step out again.
async function cattle(actors,rows,write){
  if(!rows.length)throw Error('No cattle in the street survey')
  await herdCoats.acquire()
  const samples=new Map()
  const herd=rows.map(([,,,seed,phase,route])=>{
    const {mesh,coat}=bovine(seed,phase??undefined,()=>0)
    if(!route.market)samples.set(coat,seed)
    const [x,z]=world(route.x,route.z)
    return {...route,x,z,yaw:route.yaw+angle,model:-1-3*coat,size:mesh.scale.x}
  })
  for(const [coat,seed] of samples){
    const {mesh,plant,pose}=bovine(seed,0,()=>0)
    mesh.scale.setScalar(1)
    plant()
    const model=-1-3*coat,walk='nature-'+model
    for(let i=0;i<20;i++){
      const phase=i/20
      pose(3+.36*sin(tau*phase),true,{weight:1,phase})
      actors.pose(walk,mesh)
    }
    for(const grazing of [false,true]){
      const name='nature-'+(model-(grazing?2:1))
      actors.cycle(name,walk)
      for(let i=0;i<32;i++){
        const u=T.MathUtils.clamp((i-4)/24,0,1)
        const weight=Math.max(0,1-Math.min(i,32-i)/4)
        const phase=(i<4?1:0)+(i<4?-.5:.5)*weight**2
        const time=grazing?3-5*sin(Math.PI*u)**2:3+1.42*sin(tau*u)
        pose(time,true,{weight,phase})
        actors.pose(name,mesh)
      }
    }
  }
  await write('herd.json',JSON.stringify(herd))
  herdCoats.dispose()
  console.log('Cattle:',herd.length,'animals,',samples.size,'coats')
}

export async function wildlife(actors,herd,write){
  flocks(actors)
  boating(actors)
  await cattle(actors,herd,write)
}
