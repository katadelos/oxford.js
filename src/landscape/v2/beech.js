import {specimenBark} from './treeMaterials.js'
import * as T from 'three'
import {V,radial,random,tau,limb,snag,Batch,plant} from './wood.js'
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

export function beech(scene,base,ground,seed){
  const rand=random(seed),wood=new Batch(scene),twigs=new Batch(scene),shoots=[],sites=[],targets=[]
  const garden=seed===1897||seed===2174,copse=!garden&&seed%2===0
  const h=17+rand()*4,angle=rand()*tau
  const trunk=[],radius=t=>(.05+.45*(1-t)**.8+.33*Math.exp(-t*30))*(garden?1:copse?.86:1.16)
  for(let i=0;i<=100;i++){
    const t=i/100
    const p=base.clone().addScaledVector(radial((copse?.21:angle)+.42*Math.sin(t*9)),t*(1.2+.28*Math.sin(t*15)))
    p.y+=t*h-.18
    trunk.push(p)
  }
  limb(wood,trunk,trunk.map((_,i)=>radius(i/100)),44,0xb3b1a9,.31)
  // Low, snaking surface roots with a high narrow ridge in the fork.
  const roots=random(seed+23)
  for(let i=0;i<9;i++){
    const a=angle+i*2.4+.28*roots(),root=[trunk[7+Math.floor(4*roots())]]
    const reach=1.61+1.23*roots(),phase=tau*roots(),r=radius(.03)
    for(const [d,h] of [[.33,.72],[.53,.33],[.77,.114],[1.1,.046],[1.47,.013],[reach,-.15]]){
      const p=base.clone().addScaledVector(radial(a+.16*Math.sin(phase+d*5)),d)
      p.y=ground(p.x,p.z)+h
      root.push(p)
    }
    limb(wood,root,[.26,.38,.43,.31,.21,.15,.033].map(f=>f*r),14,0xa29e90,.46)
    if(i%2)continue
    const side=[root[4]],turn=a+(i%4?.95:-.82)
    for(const [d,h] of [[.32,.062],[.68,-.018],[1.14,-.14]]){
      const p=root[4].clone().addScaledVector(radial(turn+.32*d),d)
      p.y=ground(p.x,p.z)+h
      side.push(p)
    }
    limb(wood,side,[.097,.081,.06,.017],9,0x978e78,.37)
  }
  // Broad shelves of foliage, long low boughs turning up towards the light.
  for(let j=0;j<22;j++){
    const i=(copse?24:18)+Math.floor(j*(copse?3.37:3.65)),t=i/100
    const a=(copse?-.38:angle)+j*2.4+.46*rand(),open=Math.cos(a)
    if(copse&&j<6&&open<0){
      if(j===1){
        const p=trunk[i],elbow=p.clone().addScaledVector(radial(a,.21),1.27)
        snag(twigs,[p,elbow,elbow.clone().addScaledVector(radial(a-.38,-.22),1.02)],.116)
      }
      continue
    }
    const reach=(4.2+rand()*2.2)*(1-t**4)*(garden?1:copse?.86+.19*open:1.13)
    const lift=(j%6===3?7:1.2+rand()*2.6)*(1-t**6)
    const path=[],bend=.55*(rand()-.5)
    for(let k=0;k<=16;k++){
      const f=k/16,p=trunk[i].clone().addScaledVector(radial(a+f*bend+.045*Math.sin(f*10)),reach*f)
      p.y+=lift*f+.37*Math.sin(7*f)
      if(!garden)p.y-=reach*.23*(1-t)*Math.sin(Math.PI*f)*f*2
      path.push(p)
      if(k<6||k%2)continue
      const q=p.clone().addScaledVector(radial(a,.38),.69)
      for(let l=0;l<(garden?42:34);l++){
        const d=radial(rand()*tau,rand()*2-1).normalize().multiplyScalar(1.85*Math.cbrt(rand()))
        d.y*=garden?.61:.46
        targets.push(d.add(q))
      }
    }
    sites.push(path.slice(4))
    limb(wood,path,path.map((_,k)=>radius(t)*(.42-.39*k/16)),14,0xb3aea4,.35)
    // Long fans under the upper canopy. From the path these read as
    // separate shallow tiers, with the lifted edge lit from above.
    if(!garden&&t<.78)for(const k of [7,11]){
      const foot=path[k],side=a+(k===7?1:-1)*1.03
      const lateral=[foot]
      for(const u of [.32,.68,1]){
        const p=foot.clone().addScaledVector(radial(side+u*.3),reach*.39*u)
        p.y+=reach*(.082*u**3-.049*Math.sin(Math.PI*u))
        lateral.push(p)
      }
      limb(wood,lateral,[.16,.12,.064,.019].map(s=>s*radius(t)),9,0xaaa69e,.25)
      sites.push(lateral)
      for(let l=0;l<29;l++){
        const d=radial(rand()*tau,rand()*.56-.28).multiplyScalar(1.45*Math.sqrt(rand()))
        targets.push(d.add(lateral.at(-1)))
      }
    }
  }
  wood.finish(scene,'Beech · smooth bole and boughs',base,h,wood.scaffoldOnly?null:specimenBark('beech'))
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
