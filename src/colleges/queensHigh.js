import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {arcade} from '../architecture/arcade.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {carving} from '../architecture/ornament/relief.js'
import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {pavilionCarving} from './queensSculpture.js'

// Valentine 6125, Oxford History 2018. July 2026 Street View, from
// 792.83/237.64: projecting niche, five blind bays and four stone balls.
// 823.11/242.92 and 760.72/234.07: two tiers of four-by-eight lights.
// Sections estimated from obliques. The regular joints turn up into
// radial joints at the spring, then turn back to level at the next pier.
const pale=new Color('#d8c6a6'),warm=new Color('#c4b295'),stone=material('ashlar','#c6b394')
const trim='#dac8a8',iron='#342f29',sides=[-1,1],pi=Math.PI
function range(f,id,width,depth,eaves){
  return building(f,{id:'queens/high-'+id,width,depth,eaves,wall:stone,base:-1.005,
    period:1910,source:'Oxford History, Valentine 6125 and 2018. Street View July 2026, High Street. OS 25-inch and EA DSM.',
    inferred:'Depth of rebates and rustication, figure poses and heraldic detail.'})
}
function belt(f,w,y,z,back=.22){
  const r=w/2
  course(f,pale,[[-r,y,-back],[-r,y,z],[r,y,z],[r,y,-back]],
    profile(-.055,0,.004).projection(.12).fillet(.042).ovolo(.062,.063)
      .projection(.053).fillet(.09).weather(.177,.044).points)
}
function apron(f,x,y,w,z){
  const g=carving(f,{x,y,z,range:330}),r=w/2
  g.slab([[-r,0],[r,0],[r,-.52],[r-.23,-.52],[r-.23,-.44],
    [.16,-.44],[.094,-.89],[-.094,-.89],[-.16,-.44],[-r+.23,-.44],[-r+.23,-.52],[-r,-.52]],0,.097,.012)
  course(f,pale,[[x-r-.06,y,z],[x+r+.06,y,z]],profile(-.074,0).projection(.18)
    .ovolo(.041,.043).projection(.063).fillet(.061).weather(.193,.034).points)
}
function arch(f,x,bay,blind,id){
  const r=blind?.756:.814,spring=4.28,base=1.95,top=5.965
  f.opening({id,kind:'segmental',x,y:(base+spring+r)/2,width:r*2,height:spring+r-base,
    rise:r,lights:blind?1:4,rows:blind?1:6,bars:blind?0:1,blind,trim:blind?trim:iron})
  const local=placed(f,x,0,0,0)
  const {stone:cut}=stoneBed(local,{joint:.018,arris:.018,range:350})
  const half=bay/2,foot=1.41
  for(const k of sides){
    for(let i=0;i<6;i++){
      const a=foot+(spring-foot)*i/6,b=foot+(spring-foot)*(i+1)/6
      cut([[k*r,a],[k*half,a],[k*half,b],[k*r,b]],.159,.18,warm)
    }
    local.box(k*(r+.091),spring-.049,.141,.31,.109,.203,trim)
  }
  // Five spokes each side of the long keystone. The outer points
  // lie on three horizontal beds and on the underside of the cornice.
  const end=[[r+.252,spring],[r+.233,spring+.42],[r+.165,spring+.84],[r+.043,spring+1.26],[.721,top],[.274,top]]
  for(const k of sides)for(let i=0;i<4;i++){
    const [a,b]=end[i],[c,d]=end[i+1]
    cut([[k*a,b],[k*half,b],[k*half,d],[k*c,d]],.159,.181,warm)
  }
  const point=a=>[r*Math.sin(a*pi/11),spring+r*Math.cos(a*pi/11)]
  for(let i=-5;i<=5;i++){
    const k=Math.sign(i)||1,j=5-Math.abs(i)
    const [a,b]=end[j], [c,d]=end[j+1]??[-a,b]
    const path=[[k*a,b],[k*c,d],point(i-k*.5),point(i),point(i+k*.5)]
    cut(path,i?.159:.247,i?.18:.274,i?warm:pale)
  }
  const g=carving(local,{range:180})
  const arc=(radius,z)=>Array.from({length:25},(_,i)=>[
    radius*Math.cos(i*pi/24),spring+radius*Math.sin(i*pi/24),z])
  g.skin([[r+.009,.139],[r-.034,.168],[r-.058,.142],[r-.062,.088],[r-.11,.071],[r-.12,-.034]].map(([a,z])=>arc(a,z)))
  g.tube(arc(r-.074,.105),.026,{steps:5})
  g.slab([[-.105,spring+r+.028],[.105,spring+r+.028],[.073,spring+r-.195],[-.073,spring+r-.195]],.051,.171,.011)
  apron(f,x,1.812,2*r+.028,.129)
  f.box(x,.899,.025,r*1.65,.58,.083,'#ad997d')
  if(blind){
    local.box(0,3.137,.013,1.486,2.321,.058,stone)
    local.box(0,spring-.099,.027,2*r,.08,.121,trim)
    g.skin([0,.22,.47,.73,.94,.999].map(v=>arc((r-.108)*Math.sqrt(1-v*v),.062-v*.129)))
  }else{
    for(let i=-3;i<=3;i++)local.box(i*.184,2.77,.097,.031,1.62,.04,iron)
    for(const y of [2.14,3.41,4.19])local.box(0,y,.099,1.56,.042,.057,iron)
    for(let i=-2;i<=2;i++){
      const a=i*pi/5
      local.beam(0,spring,.054,.675*Math.sin(a),spring+.675*Math.cos(a),.054,.035,iron)
    }
  }
}
function niche(f,x){
  const g=carving(f,{x,range:360})
  const r=.613,spring=4.285
  f.part('niche',{kind:'niche',x,y:3.373,width:2*r,height:3.05})
  const arch=(radius,z)=>Array.from({length:21},(_,i)=>[radius*Math.cos(pi*i/20),spring+radius*Math.sin(pi*i/20),z])
  const trace=stoneBed(placed(f,x,0,0,0),{range:385})
  for(const k of sides){
    for(let j=0;j<5;j++){
      const a=2.06+j*(spring-2.06)/5
      trace.stone([[k*r,a],[k*1.36,a],[k*1.36,a+.445],[k*r,a+.445]],.371,.39,warm)
    }
  }
  g.skin([0,.3,.59,.83,.966,.999].map(v=>arch(r*Math.sqrt(1-v*v),.369-.354*v)))
  g.skin([2.06,spring].map(y=>Array.from({length:21},(_,i)=>[r*Math.cos(pi*i/20),y,.369-.354*Math.sin(pi*i/20)])))
  for(const k of sides){
    const arc=arch(r,.37).slice(0,10).map(([u,v])=>[k*u,v])
    trace.stone([...arc,[k*.42,5.42],[k*.951,5.42],[k*.951,5.73],[k*1.36,5.73],[k*1.36,spring]],.37,.391,warm)
  }
  f.box(x,1.73,.176,2.72,.66,.39,stone)
  f.box(x,2.057,.21,1.39,.081,.49,trim)
  f.box(x,5.479,.151,1.905,.533,.317,stone)
  f.box(x,6.02,.172,2.72,.58,.396,stone)
  for(let j=-1;j<=1;j++)g.slab([[j*.31-.152,5.55],[j*.31+.152,5.55],
    [j*.211+.105,4.87],[j*.211-.105,4.87]],.018,.443,.018)
  f.box(x,5.597,.288,1.941,.22,.45,trim)
  belt(placed(f,x,0,0,0),2.72,5.68,.339)
}

function pavilion(s,k,end){
  const plane=placed(s,k*26.26,0,0,0)
  const model=range(plane,'pavilion-'+end,12.64,.16,14.505)
  const f=model.elevation('front',plane,{skin:true,top:14.505})
  // The return faces form the outer step of the tall recesses.
  for(const side of sides){
    f.box(side*1.875,10.32,.122,1.51,8.12,.244,stone)
    f.box(side*5.595,10.32,.122,1.45,8.12,.244,stone)
    f.box(side*5.972,3.694,.078,.696,4.56,.156,stone)
  }
  f.box(0,14.205,.122,12.64,.6,.244,stone)
  f.box(0,6.642,.122,12.64,.796,.244,stone)
  for(let j=-1;j<=1;j++){
    const x=j*3.75
    arch(f,x,3.75,false,'round-'+(j+2))
    for(const [i,y] of [8.61,12.39].entries()){
      f.opening({id:'sash-'+i+'-'+(j+2),x,y,width:1.62,height:2.84,kind:'sash',
        lights:4,rows:8,trim:iron})
      const h=y+1.42,b=y-1.42
      const path=[[x-.816,b,.016],[x-.816,h,.016],[x+.816,h,.016],[x+.816,b,.016]]
      course(f,pale,path,profile(-.04,0).projection(.091).fillet(.04).ovolo(.037,.042)
        .fillet(.077).projection(.038).fillet(.042).points,{up:[-1,0,0]})
      if(i)apron(f,x,b-.135,2.069,.053)
      else f.box(x,b-.087,.092,2.23,.181,.196,stone)
    }
  }
  f.box(0,6.116,.079,12.64,.323,.357,stone)
  for(const y of [1.287,5.94,14.364])belt(f,12.65,y,.205)
  f.box(0,14.743,-.12,12.66,.474,.782,stone)
  course(f,pale,[[-6.32,14.844,-.78],[-6.32,14.844,.265],[6.32,14.844,.265],[6.32,14.844,-.78]],
    profile(-.032,0).ovolo(.074,.063).fillet(.038).projection(.146).fillet(.105)
      .cymaRecta(.067,.093).fillet(.038).points)
  f.part('tympanum',{kind:'relief',x:0,y:16.32,width:9.32,height:2.15})
  pavilionCarving(f,{side:k})
}

export function highRanges(s){
  for(const k of sides){
    const end=k<0?'west':'east',line=placed(s,k*11.78,0,0,0)
    const model=range(line,'screen-'+end,16.32,5.23,6.19)
    const f=model.elevation('front',line,{skin:true})
    f.box(0,2.61,-(.92+facingDepth)/2,16.32,7.16,.92-facingDepth,stone)
    f.block(0,-.46,16.32,.92)
    f.footprint(0,-3.075,16.32,4.31)
    f.box(0,6.07,-2.62,16.32,.32,5.23,'#62656a')
    f.box(0,6.218,-.269,16.32,.498,.916,stone)
    for(const y of [1.286,5.937,6.353])belt(f,16.32,y,.162)
    niche(f,-k*6.8)
    // The open return faces into the court, with a solid respond against
    // the gate. Leave the covered walk unobstructed between the two faces.
    const rear=model.elevation('court',placed(line,0,-5.23,pi,0))
    niche(rear,k*6.8)
    rear.box(k*6.8,2.563,-.35,2.72,7.12,.7,stone)
    rear.block(k*6.8,-.35,2.72,.7)
    rear.box(0,6.061,-.33,16.32,.236,.736,stone)
    belt(rear,16.32,5.946,.073)
    for(let j=1;j<6;j++){
      const x=k*(j-2.5)*2.72
      arch(f,x,2.72,true,'arch-'+j)
      const bay=rear.elevation('bay-'+j,placed(rear,-x,0,0,0),{width:2.72})
      arcade(bay,{id:'walk',count:1,span:1.88,spring:3.86,rise:.94,top:6.12,depth:.68,wall:stone,trim})
      for(const side of sides){
        const u=-x+side*1.15
        rear.box(u,2.56,-.34,.42,7.12,.68,stone)
        rear.obstacle(u,-.34,.42,.68)
      }
      if(j<5){
        const u=x+k*1.36
        f.box(u,6.642,-.27,.679,.21,.716,trim)
        f.cyl(u,6.814,-.27,.213,.278,.149,trim,12)
        f.ball(u,7.156,-.27,.342,.342,.342,stone)
        rear.box(-u,3.786,-.33,1.02,.16,.882,trim)
        rear.box(-u,.413,-.33,.951,.826,.821,stone)
      }
    }
    pavilion(s,k,end)
  }
}
