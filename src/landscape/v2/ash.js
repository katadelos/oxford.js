import * as T from 'three'
import {V,radial,random,tau,limb,snag,Batch,plant} from './wood.js'
import {leafAtlas,leafShoot} from './leaves.js'
import {colonise} from './branching.js'

// Fraxinus excelsior. Opposite pairs on a shared rachis, one terminal leaflet.
// https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/british-trees/a-z-of-british-trees/ash/
function leaflet(g,rand,i){
  g.lineTo(0,46)
  g.stroke()
  const veins=[]
  for(const sign of [-1,1]){
    g.beginPath()
    g.moveTo(0,28)
    for(let j=1;j<=38;j++){
      const t=j/38,y=28+468*t
      const x=sign*(189+11*i)*Math.sin(Math.PI*t)**.88*(1.15-.38*t)
      g.lineTo(x*.94,y-9)
      g.lineTo(x,y)
      if(j%4===0)veins.push([x*.96,y,y-35-26*Math.sin(t*Math.PI)])
    }
    g.fillStyle=sign<0?'#bcb876':'#cdd889'
    g.fill()
  }
  return veins
}

// Grey ash bark fissures in long, interlocking diamonds.
function bark(){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),rand=random(47)
  canvas.width=canvas.height=1024
  g.fillStyle='#ccc6ba'
  g.fillRect(0,0,1024,1024)
  for(let i=0;i<23000;i++){
    const x=1024*rand(),y=1024*rand()
    g.fillStyle=rand()<.5?'#f4eddc38':'#665b4c2e'
    g.fillRect(x,y,1+8*rand(),2+rand()*43)
  }
  for(let i=0;i<460;i++){
    let x=1024*rand(),y=1024*rand(),drift=rand()-.5
    const width=1+rand()*6
    g.beginPath()
    g.moveTo(x,y)
    for(let j=0;j<17;j++){
      if(j===9)drift*=-1
      x+=drift*4+rand()*6-3
      y+=rand()*10
      g.lineTo(x,y)
    }
    g.lineWidth=width*2
    g.strokeStyle='#6d604d55'
    g.stroke()
    g.lineWidth=width
    g.strokeStyle='#362f2588'
    g.stroke()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.userData.triplanar=true
  map.repeat.set(.89,-.62)
  return map
}

export function ash(scene,base,ground,seed){
  const rand=random(seed),wood=new Batch(scene),sites=[],targets=[],shoots=[]
  const twigs=new Batch(scene),stalks=new Batch(scene)
  // Keep the two surveyed garden forms. In a copse the lower opposite
  // bough facing into the shade has failed, leaving its twin in the gap.
  const garden=seed===1897||seed===2174,copse=!garden&&seed%2===0
  const a=rand()*tau
  const stem=new T.CatmullRomCurve3([-.35,2.3,4.9,7,10,13.6,16.4,18.7].map((y,i)=>
    base.clone().addScaledVector(radial(copse?-.45+.12*i:a+.42*i),.024*i*i).add(new V(0,y,0)))).getPoints(100)
  const radius=t=>(copse?.81:garden?1:1.08)*(.058+.415*(1-t)**.82+.29*Math.exp(-32*t))
  limb(wood,stem,stem.map((_,j)=>radius(j/100)),56,0xb6afa0,.48)
  for(let j=0;j<10;j++){
    const d=radial(j*2.4),path=[stem[9]]
    for(const r of [.5,1,1.45+rand()]){
      const p=base.clone().addScaledVector(d,r)
      p.y=ground(p.x,p.z)+.64*Math.exp(-2*r)-.084
      path.push(p)
    }
    limb(wood,path,[.27,.23,.13,.04],10,0xa09985)
  }
  // Opposite nodes alternate planes. One diverging fork per well-lit
  // leader gives a few separated heads in place of a solid dome.
  const phase=.51*(a/tau-.5)
  for(let i=0;i<18;i++){
    const pair=Math.floor(i/2)
    const start=garden?24+4*i:(copse?31:21)+pair*(copse?8:9)
    const turn=garden?a+i*2.4+.5*rand():phase+pair*1.68+(i%2)*Math.PI+.32*(rand()-.5)
    const s=start/100,open=Math.cos(turn)
    if(copse&&(i===1||i===2)){
      const p=stem[start],elbow=p.clone().addScaledVector(radial(turn,.78),.95)
      snag(twigs,[p,elbow,elbow.clone().addScaledVector(radial(turn+.24,.34),i===1?.51:1.07)],.124)
      snag(twigs,[elbow,elbow.clone().addScaledVector(radial(turn-.75,1.08),.59)],.051)
      continue
    }
    const lift=(5.1+rand()*5)*(1-s**3)*(!garden&&i===1?.68:1)
    const reach=(4.9+rand()*2.6)*(1-s**3)*(copse?.81+.24*open:1)
    const branch=[],bend=rand()-.5
    for(let j=0;j<=14;j++){
      const t=j/14,p=stem[start].clone().addScaledVector(radial(turn+bend*t+.064*Math.sin(10*t)),reach*t)
      p.y+=lift*(t+.052*Math.sin(t*7))+.14*Math.sin(t*12)
      if(!garden)p.y-=.12*lift*Math.sin(Math.PI*t)*(.72+open*.37)
      branch.push(p)
      if(j<5||j%2)continue
      const centre=p.clone().addScaledVector(radial(turn,.95),.88)
      for(let k=0;k<(garden?72:46);k++){
        targets.push(radial(rand()*tau,rand()*2-1).normalize().multiplyScalar(2.28*Math.cbrt(rand())).add(centre))
      }
    }
    limb(wood,branch,branch.map((_,j)=>radius(s)*(.52-.48*j/14)),16,0xb3aa99,.58)
    sites.push(branch.slice(3))
    if(!garden&&s<.74&&(open>0||!copse)){
      const side=turn+(i%2?1:-1)*(.74+rand()*.39),foot=branch[5]
      const fork=[foot]
      for(const u of [.24,.49,.7,1]){
        const q=foot.clone().addScaledVector(radial(side+.22*u),reach*.49*u)
        q.y+=lift*.53*u*(.81+.32*u)
        fork.push(q)
        if(u<.7)continue
        for(let k=0;k<50;k++)targets.push(radial(rand()*tau,rand()*2-1).normalize().multiplyScalar(1.58*Math.cbrt(rand())).add(q))
      }
      limb(wood,fork,[.19,.15,.11,.067,.024].map(r=>r*radius(s)),10,0xb3aa99,.49)
      sites.push(fork)
    }
  }
  wood.finish(scene,'Common ash · bole and limbs',base,21,wood.scaffoldOnly?null:bark())
  for(const {path,radii,tip} of colonise(sites,targets,rand,.93)){
    limb(twigs,path,radii,6,0x827968)
    if(tip.light<(garden?.1:.24))continue
    const shade=new T.Color().setHSL(.203+.049*rand(),.44+.24*rand(),.35+rand()*.115,T.SRGBColorSpace)
    shade.multiplyScalar(.47+.8*tip.light)
    const count=garden?3+3*tip.light:1.7+2.2*tip.light
    for(let j=0;j<count;j++){
      const p=j<3?tip.p:path.at(-2),a=j*2.4+rand()
      const axis=radial(a,rand()*.9).addScaledVector(tip.dir,.81).normalize()
      const end=p.clone().addScaledVector(axis,.31+.2*rand())
      limb(twigs,[p,end],[.006,.003],4,0x695d41)
      for(let k=0;k<6;k++){
        const root=p.clone().lerp(end,.32+.34*Math.floor(k/2))
        const v=radial(a+k*Math.PI+Math.floor(k/2)*1.57,.32*rand()-.29).addScaledVector(axis,.64).normalize()
        const len=.21+.06*rand()
        limb(stalks,[root,root.clone().addScaledVector(v,len)],[.0019,.0009],3,0x8a9740)
        shoots.push({p:root,v,len,shade})
      }
    }
  }
  twigs.finish(scene,'Common ash · branches',base,21)
  const rachis=stalks.finish(scene,'Common ash · leaf stalks',base,21)
  rachis.userData.deciduous=true
  const blade=leafAtlas(rand,leaflet)
  const spray=leafShoot(rand,.24,11,r=>[.069+.035*r(),.032+.013*r()],true)
  plant(scene,shoots,rand,'ash',blade,spray,.24)
}
