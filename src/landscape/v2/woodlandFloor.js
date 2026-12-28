import {Batch,limb,V,radial,tau} from './wood.js'
import {current,phenology} from './season.js'

// A shared clump in metres. Keep both faces of a folded blade on its
// midrib. Shoots, even those left bare, spring from the supporting cane.
const bark=[.18,.118,.065],stalk=[.087,.166,.033]
const move=(p,a,r,h)=>p.clone().addScaledVector(radial(a),r).add(new V(0,h,0))
function rod(tri,p,q,r,tone=bark){
  const axis=q.clone().sub(p)
  for(const dir of [new V(1,0,0),new V(0,0,1)]){
    const n=dir.cross(axis).setLength(r)
    const l=p.clone().sub(n),u=q.clone().addScaledVector(n,.74)
    tri(l,p.clone().add(n),u,tone)
    tri(l,u,q.clone().addScaledVector(n,-.74),tone)
  }
}
function blade(tri,p,a,len,width,rise,tone,prickly=false){
  const tip=move(p,a,len,rise),mid=move(p,a,.48*len,.66*rise+.008)
  for(const side of [-1,1]){
    const edge=move(mid,a+side*Math.PI/2,width,-.006)
    if(!prickly){
      tri(p,edge,mid,tone)
      tri(mid,edge,tip,tone)
    }
    else{
      const tooth=move(edge,a,-.27*len,.012),end=move(edge,a,.22*len,.007)
      tri(p,tooth,mid,tone)
      tri(mid,tooth,edge,tone)
      tri(mid,edge,end,tone)
      tri(mid,end,tip,tone)
    }
  }
}

// A tight basal fan. Dead lower leaves turn back into the thatch while
// the current year's blades stand up to the light. Keep their roots
// close enough to share a single point on the sloping face of a bank.
function tussock(tri,rand){
  const growth=current.growth
  for(let i=0;i<32;i++){
    const a=i*2.4+rand(),old=i<9||rand()>.19+.81*growth
    const r=.11+.17*rand(),h=old?.064+.11*rand():.21+.26*rand()
    const tone=old?[1.21,.74,.48]:[.86,1,.81],w=.006+rand()*.008
    const p=move(new V(),a,.025,-.091)
    const bend=move(p,a,.29*r,h*.77+.09),tip=move(p,a,r,h*(old?.24:1)+.09)
    const edge=(q,s)=>move(q,a+tau*.25,w*s,0)
    tri(edge(p,-1),edge(p,1),edge(bend,.69),tone)
    tri(edge(p,-1),edge(bend,.69),edge(bend,-.69),tone)
    tri(edge(bend,-.69),edge(bend,.69),tip,tone)
  }
}

// Low rosettes on the disturbed outer lip, larger wavy leaves at the
// foot of a hedge. Open the younger leaves upwards round the seed stalk.
function rosette(tri,rand,tall){
  const root=new V(0,-.032,0),scale=tall?1:.59
  for(let i=0;i<11;i++){
    const a=i*2.4+rand()*.77,l=(.17+.14*rand())*scale,h=(.09+.019*i)*scale
    const tone=i<2?[.246,.173,.044]:[.085+.006*i,.166+.009*i,.036]
    const rib=t=>move(root,a,l*t,.037*t+h*Math.sin(t*(3.04-.11*i)))
    for(const side of [-1,1]){
      const edge=t=>move(rib(t),a+tau*.25,side*l*.23*Math.sin(t*Math.PI),-.014+.01*side*Math.sin(12*t))
      const u=rib(.37),v=rib(.68),s=edge(.37),e=edge(.68)
      tri(root,u,s,tone);tri(u,s,v,tone);tri(s,v,e,tone);tri(v,e,rib(1),tone)
    }
  }
  if(tall&&current.day>132){
    const tip=new V(.07,.67,-.06),colour=current.day<195?[.24,.25,.061]:[.324,.116,.042]
    rod(tri,root,tip,.005,colour)
    for(let i=0;i<13;i++){
      const p=tip.clone().lerp(root,.36*i/13),a=i*2.4
      blade(tri,p,a,.014+.032*i/13,.014,.062,colour)
    }
  }
}

function twig(tri){
  const p=new V(-.24,.006,-.06),q=new V(.025,.012,.025),r=new V(.22,.012,.061)
  rod(tri,p,q,.009)
  rod(tri,q,r,.006)
  rod(tri,q,new V(.11,.021,-.053),.004)
}

// A dog’s mercury colony runs along a rhizome. The lowest internodes are
// long and bare, with the leaf pairs gathered above, each turned a quarter.
function mercury(tri,rand){
  const green=[.128,.241,.052],pale=[.18,.299,.082]
  const laid=Math.min(1,Math.max(0,(current.day-257)/61))
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.091,z=.12*Math.sin(8*x)+.23*(rand()-.5)
    const root=new V(x,-.056,z),a=rand()*tau,h=.23+rand()*.16
    const tip=move(root,a,.06+laid*.154,h*(1-.66*laid))
    rod(tri,root,tip,.0033,stalk)
    for(let j=0;j<4;j++){
      const p=tip.clone().lerp(root,j*.11)
      for(const side of [0,Math.PI]){
        const len=.075+.022*Math.sin(j)
        blade(tri,p,a+j*Math.PI/2+side,len,.025+.004*j,.04-.012*j-.04*laid,j?green:pale)
      }
    }
    if(current.day>63&&current.day<143)rod(tri,tip,move(tip,a+.9,.039,.052),.003,pale)
  }
}

function fern(tri,rand){
  // Last year's outer fronds lie flat round the live croziers. Keep the
  // broken tips in place after the summer blades have gone over.
  const leaf=current.growth,dead=[.237,.156,.047]
  for(let i=0;i<10;i++){
    const a=i*2.4,h=.34+.24*rand(),r=.29+.26*rand()
    const spent=i<2||leaf<.35+rand()*.42,colour=spent?dead:[.155,.305,.044]
    const at=(t,s=0)=>{
      const d=.028+r*(spent?t:t*t)
      const y=t===0?-.05:spent?.092*Math.sin(t*2.86):h*Math.sin(2.4*t)
      return move(move(new V(),a,d,y),a+Math.PI/2,s,-.15*Math.abs(s))
    }
    const n=spent?6:13
    for(let j=0;j<n;j++){
      const t=j/n,p=at(t),q=at(t+1/n)
      const edge=u=>at(u,.005-.003*u)
      tri(p,edge(t),q,colour)
      tri(edge(t),q,edge(t+1/n),colour)
      if(j<1)continue
      // Alternate along the rachis. Each pinna rolls up out of the
      // plane of the frond before the pointed end turns down again.
      for(const side of [-1,1]){
        if(spent&&j%3===1&&side===1)continue
        const u=(j+(side<0?.13:.57))/n
        const w=(spent?.059:.111)*Math.sin(3.04*u)
        const root=p.clone().lerp(q,u*n-j)
        const axis=a+side*(1.31-.44*u)
        const mid=move(root,axis,w*.53,.12*w),tip=move(root,axis,w,-.23*w)
        for(const sign of [-1,1]){
          const lobe=move(mid,axis+sign*Math.PI/2,w*.16,-.056*w)
          tri(root,lobe,mid,colour)
          tri(mid,lobe,tip,colour)
          if(!spent&&j<10)tri(root.clone().lerp(lobe,.48),move(lobe,axis,-.19*w,.034*w),lobe,colour)
        }
      }
    }
  }
}

function bramble(tri,rand){
  // A long arch touches down and roots again. Retain spent canes through
  // winter and let a fraction of the tougher leaflets persist.
  for(let k=0;k<3;k++){
    const a=2.12*k,h=.27+rand()*.34,r=.52+rand()*.24
    const wood=k===0?bark:[.126,.094,.037]
    const at=t=>move(new V(),a,t*r,h*4*t*(1-t)-.032)
    for(let i=0;i<8;i++){
      const p=at(i/8),q=at((i+1)/8)
      rod(tri,p,q,.007,wood)
      const b=a+(i%2?1.28:-1.28)
      tri(p,p.clone().lerp(q,.11),move(p,b,.021,-.007),wood)
      if(k===0||i===0)continue
      const tip=move(p,b,.07,.042)
      const show=rand()<.26+.74*current.growth,rise=.012-rand()*.04
      if(!show)continue
      rod(tri,p,tip,.0035,stalk)
      for(const side of [-1,0,1])
        blade(tri,tip,b+side*1.04,.127-.017*Math.abs(side),.047,rise,[.072,.136,.026])
    }
  }
}

function shrub(tri,rand,holly){
  const {leaf,bronze}=phenology(holly?'holly':'hazel')
  const light=holly?[.047,.107,.03]:[.196+.185*bronze,.299-.138*bronze,.045]
  const dark=holly?[.021,.063,.016]:[.099+.122*bronze,.176-.077*bronze,.021]
  // Hazel stools fork from one cut head. On holly, tier the sprays on a
  // single leader instead, carrying glossy, prickly lower leaves all year.
  const foot=new V(0,-.066,0),head=new V(.019,1.02,.016)
  if(holly)rod(tri,foot,head,.024)
  const count=holly?15:9
  for(let i=0;i<count;i++){
    const u=i/count,a=i*2.4+.52*rand(),h=.63+.37*rand()
    const root=holly?foot.clone().lerp(head,.095+.78*u):move(foot,a,.032,0)
    const knee=move(root,a,holly?.062*(1-u):.061+.13*rand(),holly?.071:h*.43)
    const tip=move(knee,a-.46+rand(),holly?.21*(1-.68*u):.09+.17*rand(),holly?.096:h*.55)
    rod(tri,root,knee,holly?.011:.014)
    rod(tri,knee,tip,.008)
    for(let j=0;j<5;j++){
      const p=knee.clone().lerp(tip,j*.24),b=a+(j%2?1.32:-1.32)+rand()-.5
      const q=move(p,b,.081+.093*rand(),holly?.012+.086*rand():.074+.12*rand())
      rod(tri,p,q,.005)
      for(let k=0;k<8;k++){
        const leafAt=p.clone().lerp(q,k/7),rise=-.068+rand()*.138
        const turn=b+(k%2?.8:-.91)+rand()*.6
        if(rand()>leaf)continue
        blade(tri,leafAt,turn,holly?.098:.089,holly?.034:.039,
          rise,k>2?light:dark,holly&&j===0&&k<3)
      }
    }
  }
}

// A low mat of joining cushions. Bury each skirt in the soil, leaving
// just a ragged lip in the light at the sheltered foot of a trunk.
function moss(tri,rand){
  for(let i=0;i<18;i++){
    const p=move(new V(),i*2.4,.043*Math.sqrt(i),.011+.022*rand())
    const r=.037+.06*rand(),tone=[.09,.106+.052*rand(),.021]
    const rim=j=>move(p,j*tau/5,r,-p.y-.009)
    for(let j=0;j<5;j++)tri(rim(j),rim(j+1),p,tone)
  }
}

function bough(tri){
  const batch=new Batch()
  const path=[[-.89,.044,-.04],[-.48,.055,.01],[-.19,.039,-.01],[.25,.083,.06],
    [.59,.045,.02],[.92,.013,-.11]].map(p=>new V(...p))
  const run=(start,points,radii,sides)=>limb(batch,[start,...points.map(p=>new V(...p))],radii,sides,0x83684f)
  limb(batch,path,[.071,.058,.055,.044,.03,.008],7,0x826b53)
  run(path[2],[[.03,.16,-.18],[.19,.195,-.25]],[.031,.021,.013],5)
  run(path[3],[[.43,.09,.27],[.68,.035,.39],[.87,.026,.54]],[.029,.023,.013,.003],5)
  run(new V(.43,.09,.27),[[.52,.11,.46],[.64,.113,.59]],[.011,.007,.001],4)
  run(path[4],[[.77,.12,.04],[.86,.17,.12]],[.016,.009,.003],4)
  const point=i=>batch.p.slice(3*i,3*i+3)
  for(let i=0;i<batch.index.length;i+=3){
    const j=batch.index[i]
    const [x,y]=point(j),moss=y>.083&&x<.18
    tri(point(j),point(batch.index[i+1]),point(batch.index[i+2]),moss?[.108,.109,.041]:batch.c.slice(j*3,j*3+3))
  }
  // Split end grain, recessed between the long splinters at the break.
  const heart=new V(-.872,.045,-.04)
  for(let i=0;i<7;i++){
    const l=point(i),r=point((i+1)%7)
    tri(l,r,heart,[.41,.255,.121])
    if(i%2)tri(l,r,[-.94-.013*i,l[1],l[2]],[.263,.153,.068])
  }
}

export function woodlandForm(kind,tri,rand){
  if(kind==='moss')moss(tri,rand)
  if(kind==='tussock')tussock(tri,rand)
  if(kind==='dock'||kind==='rosette')rosette(tri,rand,kind==='dock')
  if(kind==='twig')twig(tri)
  if(kind==='mercury')mercury(tri,rand)
  if(kind==='fern')fern(tri,rand)
  if(kind==='bramble')bramble(tri,rand)
  if(kind==='holly'||kind==='hazel')shrub(tri,rand,kind==='holly')
  if(kind==='bough')bough(tri)
}
