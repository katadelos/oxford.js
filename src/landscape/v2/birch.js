import * as T from 'three'
import {V,Batch,random,radial,tau,limb,plant,up} from './wood.js'
import {leafAtlas,leafShoot} from './leaves.js'
import {colonise} from './branching.js'

// Betula pendula. Long petiole, triangular blade, two ranks of teeth.
// https://www.arboretum.purdue.edu/explorer/plants/96/
function outline(g,rand,i){
  g.lineTo(0,126)
  g.stroke()
  const veins=[]
  for(const sign of [-1,1]){
    g.save()
    g.scale(sign,1)
    g.beginPath()
    g.moveTo(-1,115)
    const w=207+rand()*28
    g.quadraticCurveTo(w*.45,125+11*i,w,201)
    const count=6+i%2
    let x=w,y=201
    for(let k=1;k<=count;k++){
      const t=k/count
      const u=w*(1-t)**1.25*(1+.28*Math.sin(5*t)),v=201+294*t
      veins.push([sign*(x-10),y+4,128+239*(k-1)/count])
      for(let j=1;j<=3;j++){
        const s=j/3
        g.lineTo(x+(u-x)*(s-.17)-13,y+(v-y)*(s-.17))
        g.lineTo(x+(u-x)*s-(j===3?0:5),y+(v-y)*s)
      }
      x=u;y=v
    }
    g.lineTo(-1,495)
    const tone=g.createLinearGradient(0,0,w,0)
    tone.addColorStop(0,'#acc08c')
    tone.addColorStop(1,'#e3f6bd')
    g.fillStyle=tone
    g.fill()
    g.restore()
  }
  return veins
}

function silverBark(rand){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=c.height=1024
  g.fillStyle='#dedbd1'
  g.fillRect(0,0,1024,1024)
  // Thin papery flakes and short corky horizontal lenticels.
  for(let i=0;i<9700;i++){
    const x=rand()*1024,y=rand()*1024,w=3+90*rand()**3
    const mark=i>8630
    g.fillStyle=mark?'#45342e':rand()<.5?'#fffcef':'#997763'
    g.globalAlpha=mark?.3+.65*rand():.13*rand()
    const h=mark?1+3*rand():1+23*rand()
    for(const start of x+w>1024?[x,x-1024]:[x]){
      g.beginPath()
      g.moveTo(start,y)
      for(let j=0;j<=10;j++)g.lineTo(start+j*w/10,y+h*(.38+rand()*.7)*Math.sin(j*.3))
      g.fill()
    }
  }
  for(let i=0;i<88;i++){
    const x=rand()*1024,y=rand()*1024,w=4+rand()**3*47
    g.globalAlpha=.45+.55*rand()
    g.fillStyle='#302721'
    g.beginPath()
    g.moveTo(x-w,y)
    const tilt=rand()-.5
    for(let j=0;j<=10;j++)g.lineTo(x-w+2*w*j/10,y+w*(tilt*j/10+.18*rand()))
    for(let j=10;j>=0;j--)g.lineTo(x-w+2*w*j/10,y+w*(tilt*j/10+(.23+rand()*.48)*Math.sin(j*.31)))
    g.fill()
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.userData.triplanar=true
  map.repeat.set(.66,-.66)
  return map
}

export function birch(scene,base,ground,seed=1910,spacing=.68){
  const rand=random(seed),bark=new Batch(),wood=new Batch(),sites=[],targets=[]
  const at=(x,y,z)=>base.clone().add(new V(x,y,z))
  const line=new T.CatmullRomCurve3([[0,-.22,0],[.08,2,.04],[.46,5,-.18],[.42,7,.02],
    [.09,9,.15],[.33,11,.51],[.12,13,.39],[-.43,15,.6],[-.58,16.7,.33]].map(p=>at(...p)))
  const trunk=line.getPoints(250),sides=100
  const radius=t=>.025+.305*(1-t)**.88+.18*Math.exp(-t*23)
  limb(bark,trunk,trunk.map((_,i)=>radius(i/250)),sides,0xffffff,.16)
  // Old bark breaks up from the foot in longitudinal plates.
  for(let i=0;i<trunk.length;i++)for(let j=0;j<sides;j++){
    const h=trunk[i].y-base.y,k=3*(i*sides+j),a=tau*j/sides
    const phase=a+.023*Math.sin(h*6+a*7)+.016*Math.cos(h*13-a*11)
    const crack=.8*Math.sin(17*phase+.66*h)+.7*Math.cos(29*phase-1.1*h)+.42*Math.sin(6*h+13*a)+.52*Math.cos(19*h-4*a)
    const depth=T.MathUtils.clamp((1.7+.64*Math.sin(a*5)+crack-h)*3.2,0,1)
    const value=(1-depth*(.86+.13*rand()))*(.91+.09*rand())
    for(let l=0;l<3;l++)bark.c[k+l]*=value
  }
  for(let i=0;i<8;i++){
    const v=radial(i*2.4),p=base.clone().addScaledVector(v,.93+rand()*.6)
    p.y=ground(p.x,p.z)-.12
    limb(wood,[at(0,.71,0),at(0,.14,0).addScaledVector(v,.39),p],[.17,.14,.035],10,0x493e34)
  }
  // Dominant stem, one secondary crown and a spiral of ascending laterals.
  // Each branch carries its own patch of growing space, leaving sky between tiers.
  for(let i=0;i<34;i++){
    const t=.184+i*.0234+rand()*.014,fork=i===5
    const a=fork?.28:i*2.4+.64*rand()
    const p=line.getPoint(t),reach=(fork?3.15:5.27*(1-t**3))*(.64+.42*rand())
    const lift=fork?8.6:(1.32+2*rand())*(1-t**5)
    const path=[],r=fork?.158:radius(t)*(.22+.19*rand())
    const bend=rand()-.5
    for(let j=0;j<=16;j++){
      const s=j/16
      const q=p.clone().addScaledVector(radial(a+bend*s+.047*Math.sin(11*s)),reach*s)
      q.y+=lift*(s+(fork?.04:.2)*Math.sin(s*Math.PI))+.085*Math.sin(15*s)
      path.push(q)
      if(j<6||j%2)continue
      const centre=q.clone().addScaledVector(radial(a,.45),.33+rand()*.6)
      for(let k=0;k<54;k++){
        const d=radial(tau*rand(),rand()*2-1).normalize().multiplyScalar(1.26*Math.cbrt(rand()))
        targets.push(d.add(centre))
      }
    }
    limb(bark,path,path.map((_,j)=>r*(1-.91*j/16)),14,0xfbf9f4,.34)
    const collar=path[1]
    limb(wood,[p,collar,path[2]],[r*1.38,r*1.1,r*.68],14,0x46352c)
    sites.push(path.slice(4))
  }
  bark.finish(scene,'Silver birch · bole and boughs',base,18,silverBark(random(233)))
  const groups=[[],[],[]]
  for(const {path,radii,tip} of colonise(sites,targets,rand,spacing)){
    limb(wood,path,radii.map(r=>r*.59),6,0x766050)
    if(tip.light<.12)continue
    const n=3+Math.round(tip.light*5)
    for(let j=0;j<n;j++){
      const p=j<3?tip.p:path.at(-2)
      const a=rand()*tau
      const v=radial(a,rand()*.97-.23).addScaledVector(tip.dir,.78).normalize()
      const shade=new T.Color().setHSL(.198+rand()*.038,.5+.22*rand(),.39+rand()*.11,T.SRGBColorSpace)
      shade.multiplyScalar(.44+.79*tip.light)
      // Flexible shoots turn down progressively under their own weight.
      const chain=[p],segments=2+Math.floor(rand()*6),weight=.29+rand()*.5
      for(let k=0;k<segments;k++){
        v.addScaledVector(up,-weight).addScaledVector(radial(a+k*1.8),.18).normalize()
        const bin=Math.floor(rand()*3),len=.18+.05*bin
        const start=chain.at(-1)
        chain.push(start.clone().addScaledVector(v,len))
        groups[bin].push({p:start,v:v.clone(),len,shade})
        if(k>0&&rand()<.52){
          const side=radial(a+k*2.4,-rand()).normalize()
          const end=start.clone().addScaledVector(side,.18)
          limb(wood,[start,end],[.002,.001],3,0x604131)
          groups[0].push({p:start,v:side,len:.18,shade})
        }
      }
      limb(wood,chain,chain.map((_,k)=>.0038-.0026*k/segments),3,0x56382a)
    }
  }
  wood.finish(scene,'Silver birch · twigs',base,18)
  const blade=leafAtlas(rand,outline)
  groups.forEach((group,i)=>{
    const len=.18+.05*i
    const shoot=leafShoot(rand,len,10+i*2,r=>{
      const length=.052+.031*r()
      return [length,length*(.68+.17*r())]
    })
    plant(scene,group,rand,'birch',blade,shoot,len)
  })
  return groups[1]
}
