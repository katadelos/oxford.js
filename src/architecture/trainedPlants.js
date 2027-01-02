// The gardener lays out the principal wood and the places to tie it.
// Stations on each shoot carry the actual attachment points. Keep the
// leaf, its stalk and its vein together when repeating a blade.
import {repeatRelief,patch} from './nearby.js'
import {reliefColour} from './materials.js'
import {sweep,samples,stations} from './geometry/surfaces.js'

const tau=2*Math.PI
const foliage=tint=>Object.assign(reliefColour(tint),{finishId:27})
const bark=['#594230','#705136','#7c6536','#556228'].map(t=>reliefColour(t))
const blades=['#445d28','#6b7e39','#395324','#728f48','#525f22','#486636'].map(foliage)
const vein=foliage('#829549'),stem=foliage('#637539'),calyx=foliage('#62803e')
const pollen=foliage('#efb34c')
const round=n=>samples(n,t=>[Math.sin(t*tau),Math.cos(t*tau)],true)
const fine=round(4),twig=round(6),limb=round(11)
function shoot(f,path,r,tip,tint){
  const section=r>.02?limb:r>.005?twig:fine
  const dx=path[1][0]-path[0][0],dz=path[1][2]-path[0][2]
  sweep(f,tint,path,section,{closed:true,smooth:true,mitre:false,caps:tip>.004,
    scale:t=>r+(tip-r)*t,up:Math.abs(dx)>Math.abs(dz)?[0,0,1]:[1,0,0],range:90})
}

function leaf(p,n){
  const l=[.094,.067,.112,.084,.093,.069][n],lift=[.37,-.27,.04,.68,.13,.44][n]
  const foot=[0,l*lift*.33,l*.31]
  shoot(p,[[0,0,0],[0,foot[1]*.44+.004,l*.159],foot],.0015,.0011,stem)
  // Fold either half to its midrib and cup the margins of the lobes.
  const outline=[[0,.022],[.054,.24],[.175,.394],[.278,.296],[.435,.463],
    [.49,.355],[.596,.39],[.658,.227],[.83,.205],[1,.009]]
  const blade=(u,k,r)=>[l*(r*k+.068*u*u),
    foot[1]+l*(lift*u-.51*u*u+r*k*(n%2?.22:-.14)-.262*r*Math.abs(k)),foot[2]+l*u]
  const draw=patch(p,90)
  for(const k of [-1,1])draw(blades[n],outline.map(([u,r])=>[blade(u,0,r),blade(u,k*.71,r),blade(u,k,r)]))
  shoot(p,outline.slice(0,9).map(([u,r])=>blade(u,0,r)),.0011,.00035,vein)
}

function bloom(p,paint){
  const draw=patch(p,90),petal=foliage(paint)
  for(let i=0;i<5;i++){
    const angle=tau*i/5,s=Math.sin(angle),c=Math.cos(angle)
    const point=(l,h,d)=>[s*l+c*d,h,c*l-s*d]
    draw(calyx,[[point(0,-.012,-.002),point(0,-.012,.002)],[point(.012,0,-.006),point(.012,0,.006)],
      [point(.022,.004,-.0006),point(.022,.004,.0006)]])
    draw(petal,[[.002,-.007,.003],[.019,.009,.013],[.029,.014,.017],[.037,.017,.011],[.04,.013,.003]]
      .map(([l,h,d])=>[-1,0,1].map(k=>point(l,h+(k*k+k*.5)*.004,d*k))))
    shoot(p,[point(0,-.003,0),point(.004,.012,0)],.0019,.0027,pollen)
  }
}

// Share the botanical patterns across neighbouring pots and beds.
// Place each in the first frame of its cell, including the local rise.
const gardens=new WeakMap()
function nursery(f){
  if(!gardens.has(f.beforeBatch))gardens.set(f.beforeBatch,new Map())
  const map=gardens.get(f.beforeBatch)
  const [a,b]=f.survey(0,0),key=Math.floor(a/18)+','+Math.floor(b/18)
  if(map.has(key))return map.get(key)
  const leaves=blades.map(()=>[]),flowers=new Map()
  const c=Math.cos(f.yaw),s=Math.sin(f.yaw)
  const plant={leaves,flowers,pose(frame,[x,y,z],yaw){
    const [u,v]=frame.survey(x,z)
    return {x:c*(u-a)-s*(v-b),y:y+frame.datum-f.datum,z:s*(u-a)+c*(v-b),yaw:yaw+frame.yaw-f.yaw}
  }}
  f.beforeBatch(()=>{
    for(const [n,g] of leaves.entries())repeatRelief(f,g,p=>leaf(p,n))
    for(const [tint,g] of flowers)repeatRelief(f,g,p=>bloom(p,tint))
    map.delete(key)
  })
  map.set(key,plant)
  return plant
}

// All distances are local metres. A returned point(t) always lies on
// the actual woody path even where successive internodes vary in length.
export function trainedPlant(f){
  const {leaves,flowers,pose}=nursery(f)
  function branch(path,r,tip=.001){
    shoot(f,path,r,tip,bark[r>.035?0:r>.012?1:r>.004?2:3])
    const line=stations(path)
    return t=>line.at(t*line.length).point
  }
  function blade(point,yaw,n){leaves[n%blades.length].push(pose(f,point,yaw))}
  function flower([x,y,z],yaw,tint){
    if(!flowers.has(tint))flowers.set(tint,[])
    flowers.get(tint).push(pose(f,[x,y+.011,z],yaw))
  }
  return {branch,blade,flower}
}
