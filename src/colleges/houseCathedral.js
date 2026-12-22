import {refectoryBay} from './houseOriel.js'
import {statue} from '../activity/people/statue.js'
import {glazed} from './houseGlass.js'
import {archPath} from '../architecture/profiles.js'
import {site} from '../core/site.js'
import {face,sides,pi} from '../architecture/range.js'
import {ash,leaf,range as shell,trim,weather,surround,shaft,vault} from './houseStone.js'
import {wheel,latinLight,chapelEast,northLight} from './cathedralGlass.js'

// OS XXXIX.3.3, EA profiles E451535, 546, 560. Hold the crossing datum
// through the low lead roofs and the separate steeper chapel gables.
const source='Dearmer, The Cathedral Church of Oxford (1899), pp.28–45, plates 1, 7, 11, 14 and plan. OS XXXIX.3.3'
const R=pi/2
function range(...args){return glazed(shell(...args))}
function pivot(){return face(site(0,0,547,526),.5,-2,.041)}
function choir(s){return range(face(s,15.25,0),'cathedral/choir',21.62,9.2,13.66,source,{rise:1.03})}
function latin(s){return range(face(s,14,-15.75),'cathedral/latin-chapel',19.3,5.73,9.12,source,{rise:3.84,roof:'#706a63'})}
export function cathedralWindow(part){
  const s=pivot()
  if(part==='wheel')wheel(choir(s).right,part)
  else if(part==='great-north')northLight(transept(s).right,part)
  else if(part==='east')chapelEast(latin(s).right,part,true)
  else if(part==='lady-east')chapelEast(ladyChapel(s).right,part,false)
  else latinLight(latin(s).rear,part,-2.33)
  return leaf
}

function light(f,o){
  f.opening(o,item=>{
    const {x,y,width:w,height:h,rise,lights:n}=item,b=y-h/2
    const panel=n===5?'north':n===4?'lady':n===3?'choir':n===2?'pair':b>9?'clerestory':'lancet'
    const cut=[[x-w/2,b],...archPath(x,b+h-rise,w/2,rise,item.kind!=='segmental'),[x+w/2,b]]
    f.paint.add(f,cut,x,b,w,h,panel,undefined,-.141)
    f.box(x,y,0,w,h,.06,{window:{...item,blind:true,rise:rise/h,wall:ash,record:f.describe&&item}})
  })
}
function round(f,id,x,b,w,h,n=1){
  light(f,{id,x,y:b+h/2,width:w,height:h,lights:n,kind:'segmental',rise:w/2,bars:0,rows:Math.ceil(h/.56),trim})
  surround(f,x,b,b+h-w/2,w/2,w/2,false)
}
function gothic(f,id,x,b,w,h,n,rise,pattern='geometric'){
  light(f,{id,x,y:b+h/2,width:w,height:h,lights:n,kind:'tracery',pattern,rise,bars:0,rows:Math.ceil(h/.56),trim})
  surround(f,x,b+h-rise,b+h-rise,w/2+.036,rise+.036)
}
function course(f,...heights){
  for(const y of heights)f.box(0,y,.049,f.w,.153,.34,trim)
}
function buttress(f,x,h,d=.82){
  f.box(x,h/2,d*.44,.65,h,d,ash)
  f.box(x,h*.24,d*.78,.757,h*.48,d,ash)
  for(const [y,z] of [[h,.44],[h*.48,.78]])f.box(x,y,d*z,.794,.19,d+.18,trim,0,0,.41)
}

// The three tiers of the square turrets differ. The intersecting round
// arches downstairs give four pointed recesses. Dearmer pp.42–43.
function blind(f,x,z,y,w,h,n,pointed,slits=false){
  const step=w/n,r=step*.45,rise=pointed?r*1.38:r
  for(let i=0;i<=n;i++){
    const u=x+(i-n/2)*step
    shaft(f,u,y,h-rise,z+.072,Math.min(.086,step*.103))
    if(i===n)break
    surround(f,u+step/2,y+h-rise,y+h-rise,r,rise,pointed,z,.086)
    if(slits&&Math.abs(i+.5-n/2)<1)f.box(u+step/2,y+h*.42,z+.013,.117,h*.42,.055,'#392f26')
  }
}
function eastEnd(f){
  wheel(f,'wheel')
  for(const k of sides){
    const u=k*1.435
    round(f,'norman-'+k,u,.77,1.68,4.31)
    surround(f,u,4.24,4.24,1.035,1.035,false,.052,.15)
    for(const j of sides)shaft(f,u+j*.929,.79,3.45,.181,.097)
    const x=3.91*k
    f.box(x,7.53,.28,2.13,15.06,1.63,ash)
    for(const y of [.56,8.01,11.44,14.66,15.08]){
      f.box(x,y,.29,2.24,.16,1.81,trim)
    }
    const flank=face(f,x+k*1.065,.28,k*R)
    for(const [g,c,z,w] of [[f,x,1.096,1.89],[flank,0,0,1.45]]){
      blind(g,c,z,.72,w,3.82,4,true)
      blind(g,c,z,8.089,w,2.87,2,false)
      blind(g,c,z,11.64,w,2.54,3,true)
    }
  }
  f.box(0,14.04,-.215,5.74,1.01,.43,ash)
  f.box(0,14.57,.05,5.76,.21,.65,trim)
  f.box(0,11.52,.06,5.72,.14,.44,trim)
  blind(f,0,.013,11.69,5.68,2.43,10,true,true)
  f.box(0,.55,.08,5.74,.19,.55,weather)
  for(const x of [-2.54,0,2.54])f.box(x,4.19,.043,x? .48:.87,.128,.36,trim)
}

function clerestory(f,n,choir=false){
  course(f,9.65,13.26)
  const bay=f.w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*bay
    f.box(x-bay/2,11.47,.05,.396,3.59,.29,ash)
    if(choir)gothic(f,'upper-'+i,x,10,2.51,2.92,3,.42,'panel')
    else{
      round(f,'upper-'+i,x,10,1.66,2.72)
      surround(f,x,11.89,11.89,1.019,1.019,false,.06)
      for(const k of sides)shaft(f,x+.936*k,10,1.897,.144)
    }
    for(const k of [-1,0,1])f.box(x+k*.76,9.46,.094,.222,.32,.284,weather)
  }
}
function cross(f,x,y,z){
  f.box(x,y,z,.095,.82,.116,weather)
  f.box(x,y+.153,z,.54,.103,.12,weather)
  for(const k of sides)f.box(x+k*.235,y+.153,z,.074,.239,.158,trim)
}
function ladyChapel(s){return range(face(s,14,-10.75),'cathedral/lady-chapel',19.3,4.56,8.94,source,{rise:3.01,roof:'#73675e'})}
function chapels(s){
  const chapel=latin(s),lady=ladyChapel(s)
  for(let i=0;i<4;i++)latinLight(chapel.rear,'north-'+(i+1),(i-1.5)*4.66)
  for(let i=-2;i<=2;i++)buttress(chapel.rear,i*4.66,8.14,1.05)
  course(chapel.rear,.76,8.89)
  for(const [g,isLatin,ridge] of [[chapel,true,12.96],[lady,false,11.95]]){
    const f=g.right
    chapelEast(f,isLatin?'east':'lady-east',isLatin)
    for(const k of sides){
      buttress(f,k*(f.w/2+.134),7.51)
      f.beam(k*(f.w/2+.5),9.02,.081,0,ridge,.081,.172,weather)
    }
    cross(f,0,ridge+.34,0)
    if(isLatin)f.box(0,10.22,.022,.198,1.16,.061,'#302f29')
    else f.cyl(0,10.09,.044,.267,.267,.13,'#322f2c',14,0,R)
  }
}

function aisles(s){
  for(const k of sides){
    const side=k>0?'south':'north'
    const aisle=range(face(s,-16.51,k*6.97),'cathedral/'+side+'-aisle',23.48,4.76,7.99,source,{rise:1.24})
    const f=k>0?aisle.front:aisle.rear
    const low=k>0?4.79:1.36
    for(let j=k<0?-1:-2;j<=2;j++){
      gothic(f,'aisle-'+(j+3),j*4.48,low,2.38,7.56-low,3,k>0?.85:1.62,'intersecting')
      buttress(f,j*4.48-2.24,7.27,.59)
    }
    const g=range(face(s,14.1,k*6.88),'cathedral/'+side+'-choir-aisle',19.08,4.6,8.15,source,{rise:1.12})
    gothic(g.right,'east',0,1.33,2.81,6.34,k>0?3:2,1.95,'flowing')
    if(k>0){
      for(let j=-2;j<=2;j++){
        const x=j*3.82
        round(g.front,'lower-'+(j+3),x,3.72,1.46,2.59)
        surround(g.front,x,5.58,5.58,.925,.925,false,.09)
        buttress(g.front,x-1.86,7.56)
      }
      course(g.front,.67,3.44,7.75)
    }
  }
}

// The transept stops at the north jamb of the slype. Continue only the
// roof and upper wall over the walk, retaining the original clear span.
function transept(s){return range(face(s,0,-1.79,R),'cathedral/transept',34.9,9.1,13.43,source,{rise:.86})}
function transepts(s){
  const tran=transept(s)
  const north=tran.right
  northLight(north,'great-north')
  for(const k of sides){
    const u=k*4.13
    north.box(u,7.68,.18,1.42,15.36,1.46,ash)
    for(const y of [.61,5.28,9.82,14.42,15.38])north.box(u,y,.18,1.67,.25,1.71,trim)
    blind(north,u,.92,10.01,1.21,3.95,3,true)
    blind(north,u,.92,6.22,1.21,3.28,3,false)
    north.cyl(u,16.69,.19,.04,.76,2.63,weather,8)
    const f=k>0?tran.front:tran.rear
    course(f,9.65,13.26)
    for(const [i,v] of [-16.9,-12.1,-7.3,7.05,11.63].entries()){
      const x=-k*(v+1.79)
      round(f,'upper-'+i,x,10,1.66,2.72)
      for(const j of sides)shaft(f,x+.933*j,10,1.89,.165)
      f.box(x-2.13,11.45,.09,.383,3.59,.31,ash)
    }
  }
  // Meet the north nave aisle at z = -9.35. The west turret holds the end at -19.21.
  const aisle=range(face(s,-6.77,-14.28,R),'cathedral/transept-aisle',9.86,4.51,7.86,source,{rise:1.61})
  gothic(aisle.right,'north',0,1.26,2.71,5.89,3,1.95,'flowing')
  const turret=aisle.right
  turret.cyl(2.03,4.12,.18,.65,.74,8.96,ash,8)
  turret.cyl(2.03,9.61,.18,.041,.78,2.32,weather,8)
  for(let i=0;i<4;i++)turret.cyl(2.03,8.72+i*.48,.18,.74-i*.142,.78-i*.142,.115,trim,8)
  // Dearmer p.33, west-facing niche of the smaller aisle turret.
  const niche=face(turret,2.613,.18,R)
  niche.box(0,5.73,.089,.846,1.93,.23,weather)
  for(const k of sides)shaft(niche,k*.421,4.79,1.68,.222,.07)
  surround(niche,0,6.47,6.47,.413,.608,true,.18,.113)
  niche.box(0,4.684,.237,1.023,.196,.836,trim)
  statue(niche,'frideswide',0,4.782,.413,1.49)
  const bridge=range(face(s,0,17.24,R),'cathedral/slype',3.16,9.1,13.43,source,{base:4.57,rise:.86,block:false})
  vault(bridge.front,0,1.73,1.58,1.58,4.57,9.1)
  surround(bridge.rear,0,1.73,1.73,1.58,1.58,false)
  for(const f of [bridge.front,bridge.rear]){
    round(f,'slype',0,5.42,1.65,2.71,2)
    round(f,'upper',0,10,1.66,2.72)
    course(f,9.65,13.26)
  }
}

// Dearmer plate 7. Paired belfry openings with recessed lancets,
// blind crown arcade, round angle turrets and gabled spire lights.
function tower(s){
  const t=range(s,'cathedral/crossing',9.39,9.39,25.16,source,{base:12.72,block:false})
  for(const f of [t.front,t.right,t.rear,t.left]){
    course(f,18.84,24.32,25.13)
    for(const k of sides){
      round(f,'slit-'+k,3.05*k,16,.57,1.91)
      const m=1.59*k
      for(const j of sides){
        gothic(f,'bell-'+k+'-'+j,m+.51*j,19.22,.798,3.56,1,.734)
        shaft(f,m+j*1.182,19.18,2.99,.149,.112)
      }
      for(const d of [0,.173])surround(f,m,19.18,22.17,1.21+d,1.83+d,true,d,.159)
      f.cyl(m,23.07,.038,.269,.269,.112,'#44392e',12,0,R)
      f.beam(4.22*k,13.84,.068,0,18.43,.068,.105,weather)
    }
    blind(f,0,.012,24.405,7.54,.648,11,true)
    const corner=face(f,4.09,-.605)
    corner.cyl(0,16.12,0,1.03,1.03,5.58,weather,16)
    corner.cyl(0,22.03,0,.87,.87,6.36,ash,16)
    for(const y of [18.69,19.1,24.89,25.18])corner.cyl(0,y,0,1.02,1.02,.21,trim,16)
    for(let j=0;j<=6;j++){
      const a=j*pi/12
      corner.cyl(.89*Math.cos(a),21.89,.89*Math.sin(a),.074,.083,5.28,trim,8)
    }
    corner.cyl(0,26.8,0,.26,.31,3.13,ash,8)
    corner.cyl(0,29.19,0,.018,.56,1.78,weather,8)
    const lucarne=face(f,0,-.131)
    lucarne.box(0,27.14,-.834,2.78,4,1.67,ash)
    lucarne.gable(0,29.14,-.17,.34,1.98,2.83,ash,R)
    for(const k of sides){
      lucarne.beam(1.42*k,29.14,.047,0,31.12,.047,.171,trim)
      const x=.48*k
      lucarne.box(x,26.91,.018,.676,3.31,.077,'#38332e')
      for(let j=0;j<10;j++)lucarne.box(x,25.44+j*.302,.062,.677,.094,.119,weather,0,0,.46)
      surround(lucarne,x,25.22,28.33,.343,.67,true,.066,.108)
    }
    surround(lucarne,0,25.22,28.14,1.014,1.92)
    lucarne.cyl(0,29.46,.041,.22,.22,.12,'#40332b',8,0,R)
  }
  s.cyl(0,33.77,0,.089,5.22,17.3,'#938777',8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    s.beam(5.22*Math.sin(a),25.12,5.22*Math.cos(a),0,42.61,0,.116,trim)
  }
  s.cyl(0,42.55,0,.072,.112,.4,weather,8)
  cross(s,0,43,0)
}

function chapterHouse(s){
  const g=range(face(s,5,23.93),'cathedral/chapter-house',21.03,10.11,9.12,source,{rise:5.91,roof:'#796d5d'})
  for(let j=-2;j<=2;j++){
    const x=j*1.68
    if(Math.abs(j)<2)gothic(g.right,'lancet-'+(j+2),x,1.24,1.395,7.15-.47*Math.abs(j),1,1.26)
    else surround(g.right,x,1.24,6.19,.686,1.26)
    for(const k of sides)shaft(g.right,x+k*.746,1.24,5.91-.47*Math.abs(j),.134)
  }
  for(const f of [g.front,g.rear]){
    for(const x of f===g.front?[3.9,8.36]:[-7.54])gothic(f,'pair-'+x,x,2.22,2.06,5.67,2,1.62)
    for(const x of [1.8,6.1,10.07])buttress(f,x*(f===g.front?1:-1),7.92)
  }
  for(const k of sides){
    buttress(g.right,k*4.62,9.89)
    round(g.left,'side-'+k,k*3.13,1,1.55,2.61,2)
  }
  const f=g.left
  f.part('norman-door',{x:0,y:1.79,width:2.06,height:3.63})
  for(let j=-5;j<=5;j++){
    const x=j*.18,h=2.6+Math.sqrt(1.03**2-x*x)
    f.box(x,h/2-.08,.053,.178,h+.16,.097,j%2?'#38261a':'#463329')
  }
  for(const k of sides)for(const y of [.49,1.99])f.box(.57*k,y,.122,.84,.122,.084,'#211d19')
  for(let i=0;i<4;i++){
    const r=1.013+i*.181,z=.117+i*.117
    surround(f,0,-.13,2.6,r,r,false,z,.18)
    for(const k of sides)shaft(f,k*(r+.075),0,2.6,z+.113,.092)
    if(i<2)for(let j=0;j<36;j++){
      const a=j*pi/36,b=a+pi/36,u=r+(j%2?.142:.019),v=r+(j%2?.019:.142)
      f.beam(u*Math.cos(a),2.6+u*Math.sin(a),z+.15,v*Math.cos(b),2.6+v*Math.sin(b),z+.15,.063,weather)
    }
  }
}

export function cathedralChurch(s){
  const nave=range(face(s,-16.4,0),'cathedral/nave',23.7,9.2,13.44,source,{rise:.84})
  const chancel=choir(s)
  for(const f of [nave.front,nave.rear])clerestory(f,5)
  for(const f of [chancel.front,chancel.rear])clerestory(f,5,true)
  eastEnd(chancel.right)
  chapels(s)
  aisles(s)
  transepts(s)
  tower(s)
  chapterHouse(s)
  cloister(s)
}
export function cathedralRanges(){
  cathedralChurch(pivot())
  southLodgings(face(site(0,0,546,567),0,.68,.041+R))
}

// A continuous ridge carries the six dormers down towards the Meadow.
// The lower lights step with the ground, leaving the upper floor level.
export function southLodgings(s){
  const g=shell(s,'cathedral/south-lodgings',28.82,9.21,9.24,source,
    {base:-3.32,rise:2.58,roof:'#766e60',inferred:'Chamber and dormer divisions, exposed basement height'})
  for(const f of [g.front,g.rear]){
    course(f,4.62,9.03)
    for(let i=0;i<6;i++){
      const u=(i-2.5)*28.82/6,x=f===g.front?u:-u
      const y=i<2?1.42:i<4?2.47:3.17
      for(const [id,v] of [['lower',y],['upper',6.65]]){
        f.opening({id:id+'-'+i,x,y:v,width:2.2,height:2.12,kind:'square',lights:3,bars:1,rows:4})
        f.box(x,v+1.159,.083,2.51,.14,.37,weather)
      }
      f.box(x,y-1.49,.021,28.82/6,.21,.37,trim)
      if(f!==g.front)continue
      const d=g.model.elevation('dormer-'+i,face(f,x,-.162),{width:1.64,base:9.24,top:10.96,skin:true})
      d.box(0,10.03,-.93,1.64,1.77,1.54,ash)
      d.gable(0,10.96,-.86,1.76,.69,1.64,ash,R)
      for(const k of sides)d.box(k*.41,11.305,-.86,1.2,.123,2.14,'#766e60',0,-k*.7)
      d.opening({id:'sash',x:0,y:10.1,width:.89,height:1.014,kind:'sash',lights:2,rows:3})
    }
  }
}

// Dearmer pp.38–42. The west walk is gone. The north walk has a
// battlement in place of the rooms over the east and south walks.
function cloister(s){
  for(const [name,x,z,a,w,n] of [['north',-18.61,13.35,0,22.18,6],['east',-9.54,24.45,-R,22.24,5],['south',-18.62,35.5,pi,22.22,6]]){
    const upper=name!=='north',bay=w/n
    const room=shell(face(face(s,x,z,a),0,-2),'cathedral/cloister-'+name,w,4,upper?7.58:4.72,source,{base:4.28,block:false})
    const f=room.model.elevation('arcade',face(s,x,z,a),{base:0,top:4.28})
    f.box(0,4.47,.12,w,.21,.73,trim)
    if(upper){
      f.box(0,7.71,-2,w+.11,.19,4.26,'#777b7b',0,0,.083)
      course(room.front,7.33)
    }else for(let j=0;j<n*3;j++)f.box((j+.5-n*1.5)*bay/3,4.92,0,.61,.79,.49,trim)
    for(let i=0;i<=n;i++){
      const m=(i-n/2)*bay
      f.cyl(m,1.91,0,.288,.34,4.21,ash,8)
      f.cyl(m,.19,0,.43,.49,.51,weather,8)
      f.cyl(m,2.63,0,.42,.38,.24,trim,8)
      f.obstacle(m,0,.59,.59)
      if(i===n)continue
      const p=m+bay/2,r=bay/2-.265
      vault(face(f,0,.14),p,2.63,r,1.55,4.29,.41,true)
      f.part('walk-'+(i+1),{x:p,y:2.09,width:2*r,height:4.18,kind:'passage'})
      if(upper)room.front.opening({id:'chamber-'+(i+1),kind:'square',x:p,y:5.97,width:1.56,height:1.24,lights:2,rows:3,bars:0})
      for(const d of sides)for(const k of sides){
        let last=[p,4.28,-2]
        for(let j=1;j<=5;j++){
          const t=j/5,u=t*(1.61-.61*t),pt=[p+d*bay*.5*u,4.28-1.65*t*t,-2+k*1.89*u]
          f.beam(...last,...pt,.135,trim)
          last=pt
        }
      }
      f.cyl(p,4.18,-2,.29,.15,.29,weather,8)
    }
  }
  const ref=range(face(s,-19.84,44.26),'cathedral/refectory',26.71,9.54,12.54,source,{rise:1.51})
  for(let j=-2;j<=2;j++)gothic(ref.rear,'library-'+(j+3),j*4.74,8.14,2.58,4.22,3,1.54,'panel')
  const f=ref.front
  for(let j=-3;j<=3;j++)for(const [i,y] of [3.01,7.02,10.79].entries()){
    if(i&&j===-2)continue
    f.opening({id:'room-'+(j+4)+'-'+i,x:j*3.61,y,width:1.44,height:2.02,kind:'sash',lights:3,rows:4})
  }
  refectoryBay(face(f,-5.65,0),ref.model)
}
