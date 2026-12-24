import {Color} from 'three'
import {stairs} from './stairs.js'
import {loft} from '../geometry/surfaces.js'
import {bearing} from '../geometry/bearings.js'

// All exposed stone, rail paths, end fittings and collision strips use
// the stations of the same stair. The host supplies the upper landing.
export function monumentalStair(f,plan,{id,stone,trim,foundation=-.36,
    cheek=.71,guard=.94,coping=.8,pedestal,finial,rail}){
  const {point,section,stages,rise,width,run,bend}=plan
  if(!id||!(cheek>0&&width>cheek&&coping>=cheek&&guard>0&&foundation<=0))
    throw Error('Invalid monumental stair section')
  const tint=c=>new Color(c.tint??c)
  const paths=[[],[]],seats=[]
  function station(z,h){
    for(const [i,k] of [-1,1].entries()){
      const [x,v]=point(k*width/2,z)
      paths[i].push([x,h+guard,v,z])
    }
  }
  station(0,rise)
  for(const s of stages){
    stairs(f,{sections:s.sections,y:s.foot,rise:s.level-s.foot,foundation,
      guards:[],colour:trim,nosing:plan.nosing})
    if(bend){
      for(let i=1;i<s.sections.length;i++){
        const [a,b]=s.sections[i-1],[c,d]=s.sections[i]
        f.footprintPolygon([a,b,d,c])
        station(s.start+i*s.tread,s.level-i*plan.step)
      }
    }else station(s.end,s.foot)
    if(s.terrace){
      const count=Math.max(1,Math.ceil(Math.abs(bend)*s.terrace/run/.05))
      const rings=[]
      for(let j=0;j<=count;j++){
        const z=s.end+s.terrace*j/count,[a,b]=section(z)
        rings.push([a,b,b,a].map(([x,v],i)=>[x,i<2?foundation:s.foot,v]))
        if(j)station(z,s.foot)
        if(j&&bend)f.footprintPolygon([...section(z-s.terrace/count),b,a])
      }
      loft(f,tint(stone),rings,{caps:true,smooth:false,range:1600})
    }
  }
  if(!bend)f.footprint(0,run/2,width,run)
  for(const [i,path] of paths.entries()){
    const k=i?1:-1
    const ring=([,,,z],lo,hi,w)=>[[-1,lo],[1,lo],[1,hi],[-1,hi]].map(([j,y])=>{
      const [a,b]=point((k*width+j*w)/2,z)
      return [a,y,b]
    })
    const wall=path.map(p=>ring(p,foundation,p[1],cheek))
    loft(f,tint(stone),wall,{caps:true,smooth:false,range:1600})
    const cap=path.map(p=>ring(p,p[1],p[1]+.18,coping))
    loft(f,tint(trim),cap,{caps:true,smooth:false,range:1600})
    for(let j=1;j<path.length;j++){
      const [x,,z]=path[j-1],[u,,v]=path[j]
      f.obstacle((x+u)/2,(z+v)/2,cheek,Math.hypot(x-u,z-v),Math.atan2(u-x,v-z))
    }
    if(plan.landing)f.obstacle(k*width/2,-plan.landing/2,cheek,plan.landing)
    rail?.(f,path.map(([x,y,z])=>[x,y+.18,z]),k)
    if(!pedestal)continue
    const [x,,z]=path.at(-1),{width:w,depth,height}=pedestal
    const top=bearing({id:id+'-die-'+i,x,y:height,z,yaw:bend,width:w,depth})
    f.box(x,(height+foundation)/2,z,w,height-foundation,depth,stone,bend)
    f.obstacle(x,z,w,depth,bend)
    seats.push(top)
    finial?.(f,top,k)
  }
  return {paths,seats}
}
