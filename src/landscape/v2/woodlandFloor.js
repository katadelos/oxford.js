import {Batch,limb,V,radial,tau} from './wood.js'
import {heading,turf} from './fieldAssets.js'
import {current,phenology} from './season.js'

// A shared clump in metres. Keep both faces of a folded blade on its
// midrib. Shoots, even those left bare, spring from the supporting cane.
const bark=[.18,.118,.065],stalk=[.087,.166,.033]
const move=(p,a,r,h)=>p.clone().addScaledVector(radial(a),r).add(new V(0,h,0))
function rod(tri,p,q,r,tone=bark){
  const axis=q.clone().sub(p).normalize()
  const n=(Math.abs(axis.x)<.8?new V(1,0,0):new V(0,0,1)).cross(axis).setLength(r)
  const tangent=axis.clone().cross(n)
  const rim=i=>n.clone().multiplyScalar(Math.cos(i*tau/3)).addScaledVector(tangent,Math.sin(i*tau/3))
  let l=p.clone().add(n),u=q.clone().addScaledVector(n,.74)
  for(let i=1;i<=3;i++){
    const v=rim(i),next=p.clone().add(v),end=q.clone().addScaledVector(v,.74)
    tri(l,next,end,tone)
    tri(l,end,u,tone)
    l=next;u=end
  }
}
// The first and last edge centres lie on the petiole and tip. In
// between, the rim turns down over the midrib in the leaf's own frame.
function blade(tri,p,a,len,width,rise,tone,cell){
  const twist=.26*Math.sin(a*7+p.x*19)
  const tip=move(p,a,len,rise)
  const mid=move(p,a,len*.48,rise*.48+len*.135)
  const rim=[p,move(p,a+tau*.25,width,width*twist),move(tip,a+tau*.25,width,-width*twist),
    tip,move(tip,a+tau*.25,-width,width*twist),move(p,a+tau*.25,-width,-width*twist)]
  const uv=[[.5,0],[1,0],[1,1],[.5,1],[0,1],[0,0]]
  const index=cell??Math.abs(Math.floor(11*a+13*p.z))%3
  for(let i=0;i<6;i++){
    const j=(i+1)%6
    tri(mid,rim[i],rim[j],tone,[.5,.48,...uv[i],...uv[j]],p,index)
  }
}

// Keep the cupped, tangled blades of the original tufts. All roots
// share the slope at the crown. The pale, spent leaves bend back to
// that level rather than ending in a ring in the air.
function clump(tri,tuft,x,z,a,width,height,bleach){
  const c=Math.cos(a)*width,s=Math.sin(a)*width
  const place=([u,h,v])=>[x+c*u-s*v,h*height-.012,z+s*u+c*v]
  tuft((p,q,r,tone)=>tri(place(p),place(q),place(r),
    [tone[0]*(1+.68*bleach),tone[1]*(1-.14*bleach),tone[2]*(.84-.4*bleach)]))
}

function tussock(tri,rand){
  const growth=current.growth
  for(const [i,tuft] of turf.entries()){
    const a=i*2.4,r=.036+.079*rand()
    clump(tri,tuft,r*Math.cos(a),r*Math.sin(a),a+.4*rand(),
      1.87,1.57+growth*2.18,(1-growth)*.65+(i>3?.14:0))
  }
  for(let i=0;i<11;i++){
    const a=i*2.4+rand(),r=.12+.18*rand(),h=.056+.09*rand()
    const tone=i%3?[.87,.91,.48]:[1.25,.86,.6],w=.004+rand()*.006
    const at=(u,y,s)=>move(move(new V(),a,r*u,y),a+tau*.25,w*s,0)
    const left=at(.36,h,-.7),right=at(.36,h,.7),tip=at(1,.003,0)
    tri(at(0,-.037,-1),at(0,-.037,1),right,tone)
    tri(at(0,-.037,-1),right,left,tone)
    tri(left,right,tip,tone)
  }
}

// Dactylis glomerata, Plantlife and Woodland Trust Nature's Calendar.
// The kink below each heavy, one-sided panicle gives the verges a
// different silhouette from the upright ears in the next field.
function cocksfoot(tri,rand){
  const {growth,day}=current,flower=day>=126&&day<210
  for(const [i,tuft] of heading.entries()){
    const a=i*2.4
    clump(tri,tuft,.067*Math.cos(a),.067*Math.sin(a),a,
      1.32,.73+growth*(.68+.33*i),1-growth)
    if(day<121||day>263)continue
    const stalk=[.94,1,.69]
    const root=new V(0,-.055,0)
    const knee=move(root,a,.039,.39+.09*rand())
    const tip=move(knee,a,.045+.089*rand(),.31+.13*rand())
    rod(tri,root,knee,.0038,stalk)
    rod(tri,knee,tip,.003,stalk)
    const turn=a+1.37
    for(let j=0;j<5;j++){
      const start=tip.clone().lerp(knee,j*.067)
      const b=turn+(j%2?-.7:.78),end=move(start,b,.009+.011*j,.026)
      rod(tri,start,end,.002,stalk)
      const tone=flower?[2.54,1.16,1.93]:[1.79,.94,.89]
      for(const side of [-1,1]){
        const p=move(end,b+side*.74,.008,.021),q=move(p,b,.005,.016)
        const lip=move(p,b+side*1.5,.009,.001)
        tri(end,p,lip,tone)
        tri(p,lip,q,tone)
      }
    }
  }
}

// Anthriscus sylvestris. A compound umbel is almost level on top.
// The outer rays rise less steeply. Keep the spaces open between the
// little umbels and leave the dark fruit after the April–June flower.
function cowParsley(tri,rand){
  const {day,growth}=current
  const green=[.087,.181,.028],seed=[.235,.141,.049]
  const spent=day>181
  const root=new V(0,-.038,0),node=new V(.021,.34*growth,-.031)
  const tip=new V(.098,.83*growth,.012)
  rod(tri,root,node,.008,green);rod(tri,node,tip,.005,spent?seed:green)
  for(let i=0;i<6;i++){
    const base=root.clone().lerp(node,i*.19),a=i*2.4,r=.32-.021*i
    const end=move(base,a,r,.115+rand()*.09)
    rod(tri,base,end,.0032,green)
    for(let j=1;j<=5;j++)for(const side of [-1,1]){
      const p=base.clone().lerp(end,j*.164)
      const u=a+side*(1.33-.08*j),size=.14-.016*j
      const q=move(p,u,size,.027),k=p.clone().lerp(q,.43)
      const tone=spent&&i<2?seed:green
      tri(p,move(k,u+1.5,.012,0),q,tone)
      for(const sign of [-1,1]){
        const mid=move(k,u+sign*.74,.57*size,.009)
        tri(p.clone().lerp(k,.6),k,mid,tone)
      }
    }
  }
  if(day<111)return
  function umbel(base,r){
    const tone=spent?seed:[.92,.87,.64]
    for(let j=0;j<11;j++){
      const a=j*2.4,w=r*Math.sqrt(j/11)
      const end=move(base,a,w,r*(.76-.15*j/11))
      tri(base,move(base,a+1.57,.0027,.001),end,spent?seed:green)
      const top=move(end,a,0,.013)
      for(let k=0;k<5;k++){
        const b=k*tau/5,h=(spent?.008:.017)*(.7+.45*rand())
        tri(top,move(end,b,h,.009),move(end,b+1.17,h,.008),tone)
      }
    }
  }
  umbel(tip,.073)
  for(const sign of [-1,1]){
    const fork=node.clone().lerp(tip,.23)
    const ray=move(fork,sign*1.56,.158,.19*growth)
    const end=move(ray,.3,.033,.074*growth)
    rod(tri,fork,ray,.004,green);rod(tri,ray,end,.003,spent?seed:green)
    umbel(end,.053)
  }
}

// Low rosettes on the disturbed outer lip, larger wavy leaves at the
// foot of a hedge. Open the younger leaves upwards round the seed stalk.
function rosette(tri,rand,tall){
  const root=new V(0,-.032,0),scale=tall?1:.59
  for(let i=0;i<11;i++){
    const a=i*2.4+rand()*.77,l=(.17+.14*rand())*scale,h=(.09+.019*i)*scale
    const tone=i<2?[.186,.143,.046]:[.06+.004*i,.132+.006*i,.034]
    const rib=t=>move(root,a,l*t,.037*t+h*Math.sin(t*(3.04-.11*i)))
    const rim=(t,s)=>move(rib(t),a+tau*.25,s*l*.27,.013*Math.sin(17*t+s+3*i)-.014)
    for(const side of [-1,1]){
      const u=side<0?0:1
      let mid=root,edge=rim(0,side)
      for(let j=1;j<=5;j++){
        const t=j/5,q=(j-1)/5,v=rib(t),e=rim(t,side)
        if(side>0){
          tri(mid,edge,v,tone,[.5,q,u,q,.5,t],root,i%3)
          tri(edge,e,v,tone,[u,q,u,t,.5,t],root,i%3)
        }else{
          tri(edge,mid,e,tone,[u,q,.5,q,u,t],root,i%3)
          tri(mid,v,e,tone,[.5,q,.5,t,u,t],root,i%3)
        }
        mid=v;edge=e
      }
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
  const green=[.071,.159,.039],pale=[.112,.211,.054]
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
        blade(tri,p,a+j*Math.PI/2+side,len,.025+.004*j,.031-.012*j-.04*laid+.024*(rand()-.5),j?green:pale)
      }
    }
    if(current.day>63&&current.day<143)rod(tri,tip,move(tip,a+.9,.039,.052),.003,pale)
  }
}

function bramble(tri,rand){
  // A long arch touches down and roots again. Retain spent canes through
  // winter and let a fraction of the tougher leaflets persist.
  for(let k=0;k<3;k++){
    const a=2.12*k,h=.27+rand()*.34,r=.52+rand()*.24
    const wood=k===0?bark:[.126,.094,.037]
    const at=t=>move(move(new V(),a,t*r,h*4*t*(1-t)-.032),a+1.57,.081*Math.sin(2*tau*t),0)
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
      if(i===2||i===5){
        // A second pair hugs the petiole on the vigorous five-leaf
        // shoot. New growth sits higher than the weathered outer pair.
        const joint=p.clone().lerp(tip,.63)
        for(const side of [-1,1])blade(tri,joint,b+side*1.84,.073,.028,-.026,[.062,.099,.02])
      }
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
  const count=holly?13:9
  for(let i=0;i<count;i++){
    const u=i/count,a=i*2.4+.52*rand(),h=.63+.37*rand()
    const root=holly?foot.clone().lerp(head,.095+.78*u):move(foot,a,.032,0)
    const knee=move(root,a,holly?.082*(1-u):.061+.13*rand(),holly?.044+.087*rand():h*.43)
    const tip=move(knee,a-.46+rand(),holly?(.22+.23*rand())*(1-.82*u):.09+.17*rand(),holly?.024+.16*rand():h*.55)
    rod(tri,root,knee,holly?.011:.014)
    const elbow=move(knee.clone().lerp(tip,.51),a+.93,.031,.033)
    rod(tri,knee,elbow,.01)
    rod(tri,elbow,tip,.007)
    for(let j=0;j<5;j++){
      const p=j<=2?knee.clone().lerp(elbow,j*.5):elbow.clone().lerp(tip,(j-2)*.5)
      const b=a+(j%2?1.32:-1.32)+rand()-.5
      const q=move(p,b,.081+.093*rand(),holly?.012+.086*rand():.074+.12*rand())
      rod(tri,p,q,.005)
      for(let k=0;k<8;k++){
        const leafAt=p.clone().lerp(q,k/7),rise=-.068+rand()*.138
        const turn=b+(k%2?.8:-.91)+rand()*.6
        if(rand()>leaf)continue
        const cell=holly?u>.64&&(k+j)%2?2:k%2:k%3
        blade(tri,leafAt,turn,holly?.098:.089,holly?.034:.045,rise,k>2?light:dark,cell)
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
  if(kind==='cowParsley')cowParsley(tri,rand)
  if(kind==='cocksfoot')cocksfoot(tri,rand)
  if(kind==='tussock')tussock(tri,rand)
  if(kind==='dock'||kind==='rosette')rosette(tri,rand,kind==='dock')
  if(kind==='twig')twig(tri)
  if(kind==='mercury')mercury(tri,rand)
  if(kind==='bramble')bramble(tri,rand)
  if(kind==='holly'||kind==='hazel')shrub(tri,rand,kind==='holly')
  if(kind==='bough')bough(tri)
}
