import * as T from 'three'
import {V,radial,random,tau,limb,Batch,plant} from './wood.js'
import {leafAtlas,leafShoot} from './leaves.js'
import {colonise} from './branching.js'

// Fagus sylvatica. Undulating margins, each side vein ending at a crest.
export function beechLeaf(g,rand,i){
  g.lineTo(0,56)
  g.stroke()
  const veins=[]
  for(const sign of [-1,1]){
    g.beginPath()
    g.moveTo(0,49)
    const n=8+i%2
    let x=0,y=49
    for(let j=1;j<=n;j++){
      const t=j/n,u=sign*(198+10*i)*Math.sin(t*Math.PI)**.76*(1.12-.24*t),v=49+448*t
      g.quadraticCurveTo((x+u)*.477,(y+v)/2,u,v)
      if(j<n)veins.push([.99*u,v,v-38-Math.abs(u)*.22])
      x=u;y=v
    }
    g.fillStyle=sign<0?'#b7a58e':'#ced7ad'
    g.fill()
  }
  return veins
}

function skin(){
  const c=document.createElement('canvas'),g=c.getContext('2d'),rand=random(193)
  c.width=c.height=512
  g.fillStyle='#d5d2ce'
  g.fillRect(0,0,512,512)
  for(let j=0;j<14000;j++){
    const r=1+rand()**6*23
    g.fillStyle=rand()<.5?'#76786b11':'#ffffef18'
    g.beginPath()
    g.arc(512*rand(),512*rand(),r,0,tau)
    g.fill()
    if(j%29===0){
      g.fillStyle='#463c333d'
      g.fillRect(512*rand(),512*rand(),rand()*19,1)
    }
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.userData.triplanar=true
  map.colorSpace=T.SRGBColorSpace
  map.repeat.set(.64,-.73)
  return map
}

export function beech(scene,base,ground,seed){
  const rand=random(seed),wood=new Batch(),twigs=new Batch(),shoots=[],sites=[],targets=[]
  const h=17+rand()*4,angle=rand()*tau
  const trunk=[],radius=t=>.05+.45*(1-t)**.8+.33*Math.exp(-t*30)
  for(let i=0;i<=100;i++){
    const t=i/100
    const p=base.clone().addScaledVector(radial(angle+.42*Math.sin(t*9)),t*(1.2+.28*Math.sin(t*15)))
    p.y+=t*h-.18
    trunk.push(p)
  }
  limb(wood,trunk,trunk.map((_,i)=>radius(i/100)),44,0xb3b1a9,.31)
  for(let i=0;i<9;i++){
    const a=i*2.4,root=[trunk[8]]
    for(const r of [.44,.74,1.15,1.78]){
      const p=base.clone().addScaledVector(radial(a+.14*r),r)
      p.y=ground(p.x,p.z)+.81*Math.exp(-2.2*r)-.072
      root.push(p)
    }
    limb(wood,root,[.19,.26,.17,.095,.012],14,0xa29e90,.46)
  }
  // Broad shelves of foliage, long low boughs turning up towards the light.
  for(let j=0;j<22;j++){
    const i=18+Math.floor(j*3.65),t=i/100,a=angle+j*2.4+.46*rand()
    const reach=(4.2+rand()*2.2)*(1-t**4),lift=(j%6===3?7:1.2+rand()*2.6)*(1-t**6)
    const path=[],bend=.55*(rand()-.5)
    for(let k=0;k<=16;k++){
      const f=k/16,p=trunk[i].clone().addScaledVector(radial(a+f*bend+.045*Math.sin(f*10)),reach*f)
      p.y+=lift*f+.37*Math.sin(7*f)
      path.push(p)
      if(k<6||k%2)continue
      const q=p.clone().addScaledVector(radial(a,.38),.69)
      for(let l=0;l<42;l++){
        const d=radial(rand()*tau,rand()*2-1).normalize().multiplyScalar(1.85*Math.cbrt(rand()))
        d.y*=.61
        targets.push(d.add(q))
      }
    }
    sites.push(path.slice(4))
    limb(wood,path,path.map((_,k)=>radius(t)*(.42-.39*k/16)),14,0xb3aea4,.35)
  }
  wood.finish(scene,'Beech · smooth bole and boughs',base,h,skin())
  for(const {path,radii,tip} of colonise(sites,targets,rand,.91)){
    limb(twigs,path,radii,5,0x827561)
    const shade=new T.Color().setHSL(.207+rand()*.036,.53,.32+.15*tip.light,T.SRGBColorSpace)
    for(let j=0;j<5+5*tip.light;j++){
      const p=j<5?tip.p:path.at(-2)
      const v=radial(j*2.4+rand(),rand()*.72-.31).addScaledVector(tip.dir,.72).normalize()
      const len=.32+.19*rand()
      limb(twigs,[p,p.clone().addScaledVector(v,len)],[.005,.001],3,0x674931)
      shoots.push({p,v,len,shade})
    }
  }
  twigs.finish(scene,'Beech · sprays',base,h)
  plant(scene,shoots,rand,'beech',leafAtlas(rand,beechLeaf),
    leafShoot(rand,.42,20,r=>[.073+.035*r(),.055+.024*r()]),.42)
}
