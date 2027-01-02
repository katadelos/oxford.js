// Taunt POX0103672. Hooded chairs facing out into the court, with the
// back falling considerably below the lip. The form of the caning and
// the seat frame are inferred. Draw the uprights first, bend each weft
// over its odd stakes and under its even ones, then reverse on return.
import {placed} from '../../core/placement.js'
import {sides,pi} from '../../architecture/range.js'
import {reliefColour} from '../../architecture/materials.js'
import {samples,sweep} from '../../architecture/geometry/surfaces.js'
import {repeatRelief} from '../../architecture/nearby.js'
import {old,nut,ebony} from '../north/lambCabinet.js'

const willow=reliefColour('#bc905b','wood'),cane=reliefColour('#997247','wood')
const peel=reliefColour('#c59965','wood'),dark=reliefColour('#745330','wood')
const round=samples(8,t=>[Math.sin(t*2*pi),Math.cos(t*2*pi)],true)
const across=[1,0,0],upright=[0,1,0],depth=[0,0,1]
const strip=[[-.0018,-.004],[.0018,-.004],[.0027,0],[.0018,.004],[-.0018,.004],[-.0027,0]]
function rod(f,col,path,r,up=upright){
  sweep(f,col,path,round,{scale:()=>r,up,range:90,closed:true,smooth:true,caps:true})
}

function panel(f,surface,n,m,up,normal){
  for(let i=0;i<=n;i++)rod(f,cane,samples(10,v=>surface(i/n,v,0)),.0042,normal)
  for(let j=1;j<m;j++){
    const path=samples(3*n,u=>surface(u,j/m,.0071*Math.cos(pi*(n*u+j))))
    sweep(f,j%9===1?cane:j%3?willow:peel,path,strip,
      {up,smooth:true,mitre:false,closed:true,range:90,crease:pi})
  }
  for(const v of [0,1]){
    rod(f,dark,samples(n,u=>surface(u,v,0)),.014,up)
    for(const k of sides)rod(f,willow,samples(n,u=>surface(u,v,k*.014)),.004,up)
  }
}

function basket(f,hood){
  const r=hood?.336:.249,d=hood?.282:.068,base=.432
  const top=(u,v)=>hood?1.513-.157*v+.172*Math.sin(u*pi):.899+.068*Math.sin(u*pi)
  const zBack=(u,v)=>-.259-.042*v-.052*Math.sin(pi*u)
  // Three runs of weaving meet at two thicker corner posts. The back
  // shares its arched top rail with the trailing edge of the hood.
  const back=(u,v,q)=>[(.5-u)*2*r,base+v*(top(u,1)-base),zBack(u,v)-q]
  panel(f,back,18,hood?77:38,upright,depth)
  for(const k of sides){
    const side=(u,v,q)=>[k*(r+q),base+v*(top(0,u)-base),d+(zBack(0,v)-d)*u]
    if(hood)panel(f,side,16,77,upright,across)
    for(const u of hood?[0,1]:[1]){
      rod(f,dark,[side(u,0,0),side(u,1,0)],.018,across)
      for(const h of [.03,.246,.968]){
        const [x,y,z]=side(u,h,0)
        rod(f,peel,samples(40,t=>[x+.019*Math.cos(t*8*pi),y+t*.027-.014,z+.019*Math.sin(t*8*pi)]),.003,across)
      }
    }
    // Steam-bent arm sweeps up from the apron and is whipped to the
    // back standard. The smaller chairs have open sides and a scroll.
    const x=k*(r-.023)
    rod(f,cane,[[x,.399,.216],[x,.551,.273],[x,.637,.282],[x,.674,.271],
      [x,.692,.23],[x,.699,.091],[x,.702,-.198],[k*r,.712,-.281]],.019,across)
    if(!hood){
      rod(f,dark,samples(26,t=>{
        const a=t*pi*1.85,r=.088-.061*t
        return [x,.606+r*Math.cos(a),.134+r*Math.sin(a)]
      }),.01,across)
      rod(f,cane,[[x,.422,-.18],[x,.561,-.015],[x,.683,.074]],.011,across)
    }
    for(const z of [.178,-.199]){
      rod(f,peel,samples(54,t=>[x+.019*Math.cos(12*pi*t),.699+.019*Math.sin(12*pi*t),z+t*.039]),.0031)
    }
  }
  if(hood){
    const arch=(u,v,q)=>[(.5-u)*2*r,top(u,v)+q,d+v*(zBack(u,1)-d)]
    panel(f,arch,18,46,depth,upright)
    rod(f,dark,samples(28,u=>arch(u,0,.017)),.012,depth)
    for(const k of sides)rod(f,cane,samples(16,v=>arch(k>0?0:1,v,.019)),.009,across)
  }
  panel(f,(u,v,q)=>[(.5-u)*2*r,.441+q,.24+v*(zBack(u,0)-.24)],16,37,depth,upright)
}

function frame(p,hood){
  const r=hood?.336:.249
  p.obstacle(0,-.025,r*2+.05,.674)
  for(const k of sides){
    for(const j of sides){
      const x=k*(r-.021)
      p.beam(x,.019,j*.305,x,.417,j*.231,.043,nut)
      p.box(x,.014,j*.305,.048,.028,.049,ebony)
      p.cyl(x,.083,j*.293,.027,.027,.013,old,12,0,j*-.181)
      p.box(x,.394,j*.241,.047,.076,.056,nut)
      p.cyl(x,.389,j*.272,.006,.007,.007,old,10,0,pi/2)
    }
    p.box(k*(r-.019),.391,0,.053,.075,.52,nut)
    p.box(0,.391,k*.244,r*2-.038,.076,.05,nut)
    rod(p,dark,[[k*(r-.02),.169,-.277],[k*(r-.02),.154,0],[k*(r-.02),.169,.277]],.012,across)
  }
  rod(p,cane,[[-r+.02,.154,0],[r-.02,.154,0]],.014)
}
export function wickerChairs(s,seats){
  for(const hood of [false,true]){
    const positions=seats.filter(p=>p.hood===hood)
    for(const {x,y,z,yaw} of positions)frame(placed(s,x,z,yaw,y),hood)
    repeatRelief(s,positions,f=>basket(f,hood))
  }
}
