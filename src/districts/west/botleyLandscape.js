import {clearSites} from '../../core/site.js'
import {spatialIndex} from '../../core/spatial.js'
import {boundaries} from '../../data/fields.js'
import {westFields} from '../../survey/oxfordWestFields.js'
import {streets} from '../../survey/plan.js'
import {nearestBank} from '../../water/valley.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {run} from '../central/highSouthStone.js'
import {bulstakeBanks} from './bulstakeBanks.js'
import {botleyMeadows} from './botleyMeadows.js'
import {botleyOutskirts} from './botleyOutskirts.js'

// Keep paths clear and let the valley planting supply parallel stretches
// of the same boundary. Perpendicular returns can meet the existing hedge.
function margins(){
  const edges=spatialIndex(24)
  function add(x,z,X,Z,r,field=false){
    const l=Math.min(x,X)-r,t=Math.min(z,Z)-r,h=Math.max(x,X)+r,b=Math.max(z,Z)+r
    if(l> -915||h< -3260||t>1010||b<135)return
    const dx=X-x,dz=Z-z
    edges.add({x,z,dx,dz,r,field},l,t,h,b)
  }
  const reach=section=>section.width/2+Math.max(section.left,section.right)+.6
  for(const [line,width,,sections] of streets)for(let i=1;i<line.length;i++){
    const r=sections?Math.max(reach(sections[i-1]),reach(sections[i])):width/2+2
    add(...line[i-1],...line[i],r)
  }
  for(const sheet of [boundaries,westFields])for(const line of sheet)
    for(let i=2;i<line.length;i+=2)add(line[i-2],line[i-1],line[i],line[i+1],3.5,true)
  return (a,b,u=0,v=0)=>edges.at(a,b)?.some(({x,z,dx,dz,r,field})=>{
    const len=dx*dx+dz*dz
    if(field&&(u*dz-v*dx)**2>=.25*len*(u*u+v*v))return false
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(len||1)))
    return (a-x-t*dx)**2+(b-z-t*dz)**2<r*r
  })
}

export function* botleyLandscape(s){
  const near=margins(),wood='#695342'
  const dry=(a,b)=>(nearestBank(a,b)?.distance??6)>.45
  const open=(a,b)=>dry(a,b)&&s.free(a,b)&&clearSites(a,b)
  // Trunks obstruct movement but do not count as building footprints.
  const grove={add:s.add,block:(x,z,w,d)=>s.block(x,z,w,d,false)}
  const posts=new Set()
  function plant(tree,a,b,h){
    if(open(a,b)&&!near(a,b))tree(grove,a,b,h)
  }
  function span(a,b,A,B,h,gate=false){
    const x=(a+A)/2,z=(b+B)/2
    if(!open(x,z)||near(x,z,A-a,B-b)||near(a,b)||near(A,B)||!dry(a,b)||!dry(A,B))return
    const f=run(a,b,A,B),w=f.w
    if(h){
      const size=h*(1+.11*Math.sin(x+2*z))
      f.box(0,.31*size,0,w,.75*size,.76,'#38422b')
      for(const k of [-1,1])f.ball(k*w*.24,size*.6,k*.07,w*.36,size*(.5+k*.04),.65,
        Math.sin(x*k+z)>0?'#535e33':'#465631')
    }else{
      for(const k of [-1,1]){
        const key=Math.round(100*(k<0?a:A))+','+Math.round(100*(k<0?b:B))
        if(!posts.has(key))f.box(k*w/2,.51,0,.12,1.2,.12,wood)
        posts.add(key)
      }
      for(const y of [.35,.68,1])f.box(0,y,0,w,.095,.075,wood)
      if(gate)f.beam(-w/2,.29,.07,w/2,1,.07,.09,wood)
    }
    f.obstacle(0,0,w,h ? .95 : .14)
  }
  function boundary(line,h){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[A,B]=line[i]
      const n=Math.ceil(Math.hypot(A-a,B-b)/(h?4:2.8)),u=(A-a)/n,v=(B-b)/n
      for(let j=0;j<n;j++)span(a+j*u,b+j*v,a+(j+1)*u,b+(j+1)*v,h)
    }
  }
  const tools={
    standard:(a,b,h)=>plant(broadleaf,a,b,h),
    pollard:(a,b,h)=>plant(willow,a,b,h),
    hedge:(line,h=1.25)=>boundary(line,h),
    rail:line=>boundary(line,0),
    gate:(a,b,A,B)=>span(a,b,A,B,0,true)
  }
  for(const build of [bulstakeBanks,botleyMeadows,botleyOutskirts]){
    build(tools)
    yield
  }
}
