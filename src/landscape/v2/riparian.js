import * as T from 'three'
import {Batch,limb,snag,plant,random,radial,tau,up} from './wood.js'
import {leafAtlas,leafShoot} from './leaves.js'
import {colonise} from './branching.js'

const {cos,sin,exp,PI}=Math

// Alnus glutinosa: broadest above the middle and notched at the apex.
// Salix: long, finely toothed blades. The mask and the folded surface
// have independent aspect ratios so even the narrow tips catch light.
function outline(alder){
  return (g,rand,i)=>{
    const stalk=alder?92:39,veins=[]
    g.lineTo(0,stalk+12)
    g.stroke()
    for(const sign of [-1,1]){
      g.beginPath()
      g.moveTo(0,stalk)
      const n=alder?32:53,w=201+rand()*24
      for(let j=1;j<=n;j++){
        const t=j/n,y=stalk+(alder?391:456)*t
        const edge=alder?sin(t*PI*.89)**.54*(.73+.41*t):sin(t*PI)**.84*(1.21-.48*t)
        const x=sign*w*edge
        g.lineTo(x*(alder?.949:.971),y-5)
        g.lineTo(x,y)
        if(j%(alder?4:5)===0)veins.push([.97*x,y,y-38-Math.abs(x)*.23])
      }
      if(alder)g.quadraticCurveTo(sign*51,511,0,459-i*3)
      const tone=g.createLinearGradient(0,0,w*sign,0)
      tone.addColorStop(0,alder?'#969268':'#a9b384')
      tone.addColorStop(.69,alder?'#b4ac84':'#ceda99')
      tone.addColorStop(1,alder?'#d7cfa2':'#edf6d7')
      g.fillStyle=tone
      g.fill()
    }
    return veins
  }
}

// Interlaced longitudinal furrows on old willow, shorter broken plates
// on alder. Project in metres, continuously through the pollard head.
function bark(alder){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),rand=random(alder?172:364)
  canvas.width=canvas.height=768
  g.fillStyle=alder?'#a29d91':'#c3b8a3'
  g.fillRect(0,0,768,768)
  for(let i=0;i<16000;i++){
    g.fillStyle=rand()<.5?'#f7ebcd39':'#5646353a'
    g.fillRect(rand()*768,rand()*768,rand()*13+1,rand()*(alder?13:42)+1)
  }
  for(let i=0;i<560;i++){
    const x=rand()*768,y=rand()*768,w=1+8*rand(),lean=(rand()-.5)*.22
    const h=(alder?57:115)*(.32+rand())
    for(const phase of y+h>=768?[y,y-768]:[y]){
      g.beginPath()
      g.moveTo(x,phase)
      for(let j=1;j<=19;j++){
        const u=j/19
        g.lineTo(x+lean*u*h+6*sin(u*6+i)+2*sin(u*23+i),phase+h*u)
      }
      g.strokeStyle='#50453550'
      g.lineWidth=w*2
      g.stroke()
      g.strokeStyle='#302b23a0'
      g.lineWidth=.68*w
      g.stroke()
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.userData.triplanar=true
  map.repeat.set(.88,-.58)
  return map
}

export function riparian(scene,base,ground,seed,species){
  const rand=random(seed),alder=species==='alder',cut=species==='pollard'
  const wood=new Batch(scene),twigs=new Batch(scene),sites=[],targets=[],sprays=[]
  // Taunt, Cogges on the Windrush, POX0116189 (1900). Above the gate
  // a sloping stock carries a narrow head, a stub and a few long poles.
  // Recut and lapsed neighbours are deductions, not dated cut cycles.
  const recut=cut&&seed%3===2,lapsed=cut&&seed%3===0
  const bank=species==='willow'&&seed>=2728
  const angle=tau*rand(),size=alder?.36:lapsed?.68:cut?.51:.61
  const drift=lapsed?1.78:recut?.57:bank?1.32:1
  const offset=(p,a,d,h)=>p.clone().addScaledVector(radial(a),d).addScaledVector(up,h)
  const curve=(points,n)=>new T.CatmullRomCurve3(points).getPoints(n)
  const trunk=curve([
    offset(base,angle,0,-.26),offset(base,angle,.13*drift,.68),
    offset(base,angle+.22,.42*drift,1.44),offset(base,angle+.13,.51*drift,2.01),
    offset(base,angle+.034,.64*drift,cut?2.53:2.81)
  ],56)
  const thickness=trunk.map((_,i)=>{
    const t=i/56
    const head=cut?(recut?.78:.54)*exp(-(((t-.93)/.14)**2)):.2*t**4
    return size*(1-.31*t+.76*exp(-13*t)+head)
  })
  // Close the top inside the knuckle, where the last generation was cut.
  trunk.push(offset(trunk[56],angle,.027,.095),offset(trunk[56],angle,.052,.18))
  thickness.push(.71*thickness[56],.009)
  limb(wood,trunk,thickness,52,0xb0a38e,1.17)
  for(let i=0;i<11;i++){
    const a=i*2.4+rand()*.34,path=[trunk[17]],len=size*(2.1+rand()*2.2)
    for(let j=1;j<=9;j++){
      const t=j/9,p=offset(base,a+.16*sin(t*6+i),len*t,0)
      p.y=ground(p.x,p.z)+.74*exp(-4*t)-.11
      path.push(p)
    }
    limb(wood,path,path.map((_,j)=>size*.48*(1-j/10)**1.6+.012),12,0x756d51)
  }
  // Rain-darkened flutes with algae at the waterline.
  for(let i=0;i<wood.c.length;i+=3){
    const y=wood.p[i+1]-base.y
    const stain=1-T.MathUtils.smoothstep(y,.04,.67+.14*sin(12*wood.p[i]))
    wood.c[i]*=1-.56*stain
    wood.c[i+1]*=1-.33*stain
    wood.c[i+2]*=1-.58*stain
  }
  function buds(path,a,first){
    sites.push(path.slice(first))
    for(let k=first+1;k<path.length;k+=3){
      const centre=offset(path[k],a,.27+.44*rand(),.23+rand()*.4)
      for(let i=0;i<27;i++){
        const d=radial(rand()*tau,rand()*2-1).normalize().multiplyScalar((alder?1.27:1.49)*Math.cbrt(rand()))
        d.y*=cut?1.15:.84
        targets.push(d.add(centre))
      }
    }
  }
  // Low forking, far-reaching willow boughs contrast with the steep,
  // uneven group of regrowth rods springing from individual pollard cuts.
  if(cut){
    const a=angle-.91
    snag(wood,[trunk[44],offset(trunk[47],a,size,.04),
      offset(trunk[47],a+.13,size*(lapsed?2.38:1.79),lapsed?.15:.48)],size*.4)
    // A healed ring round a cut face remains between groups of rods.
    for(let j=0;j<(recut?4:2);j++){
      const turn=angle+.61+2.4*j,r=size*(j?.31:.41)
      const p=offset(trunk[51],turn,.91*size,.18)
      const path=[trunk[47],p,offset(p,turn,.16,.19),offset(p,turn,.18,.21)]
      limb(wood,path,[1.27*r,1.42*r,1.07*r,.75*r],16,0x9e9077)
      if(wood.scaffoldOnly)continue
      const centre=wood.p.length/3
      wood.point(path[3].clone().addScaledVector(up,-.04),new T.Color(0x32231c))
      for(let i=0;i<16;i++)wood.index.push(centre,centre-16+i,centre-16+(i+1)%16)
    }
  }else if(bank){
    const a=angle+2.4
    snag(wood,[trunk[32],offset(trunk[32],a,.76,.36),offset(trunk[32],a+.18,1.61,.28),
      offset(trunk[32],a+.21,2.02,.15)],.19)
  }
  const stems=alder?3:recut?12:lapsed?4:cut?5:6
  for(let i=0;i<stems;i++){
    const a=angle+(recut?Math.floor(i/3)*2.4+i%3*.25:i*2.4)+.48*rand()
    const sweeping=bank&&i===2
    const foot=cut?offset(trunk[51-i%4],a,size*.65,0):alder&&i?trunk[8+i*5]:trunk[i?23+6*i:52]
    const reach=alder?(i?2.5+rand():1.1):recut?.61+rand()*1.34:
      lapsed?(i===0?5.29:1.62+rand()*2.37):cut?1.24+rand()*2.42:sweeping?6.68:i?3.7+rand()*1.79:1.16
    const lift=alder?9.6+rand()*1.93:recut?2.04+rand()*1.63:
      lapsed?(i===0?3.49:6.92+rand()*2.48):cut?5.1+rand()*2.55:sweeping?2.32:i?3.4+rand()*3.88:8.42
    const bend=(rand()-.5)*(cut?.53:.98)
    const path=curve([foot,...[.18,.41,.62,.83,1].map((t,j)=>{
      const arc=cut?.051:.12
      const y=lift*(t+arc*sin(6*t+i)*sin(PI*t))-(sweeping?1.33*sin(PI*t):0)
      const d=reach*(t+(cut?-.08:.08)*sin(t*PI))
      return offset(foot,a+t*bend+.103*sin(4*j+i),d,y)
    })],24)
    const r=size*(alder?i?.64:.89:recut?.11+.06*rand():lapsed?.37+.12*rand():
      cut?.24+.12*rand():i?.38+.13*rand():.64)
    if(cut){
      const knuckle=curve([trunk[48],foot,path[2],path[3]],8)
      limb(wood,knuckle,knuckle.map((_,j)=>r*(1.14+.88*sin(PI*j/8)-.31*j/8)),14,0xab9e89)
    }
    limb(wood,path,path.map((_,j)=>r*(1-j/25)**1.22+.014),cut?12:18,0xbaaf9b,.66)
    buds(path,a,recut?13:cut?9:13)
    const count=alder?7:recut?1:lapsed?5:cut?3:4
    for(let j=0;j<count;j++){
      const start=path[5+Math.floor(j*15/count)],turn=a+(j%2?1:-1)*(.61+rand()*1.07)
      const span=(alder?2.7:recut?.75:lapsed?2.37:cut?1.34:2.11)*(.71+.49*rand())
      const rise=(alder?1.32:recut?1.12:cut?1.97:1.18)*(.56+.91*rand())
      const side=curve([start,offset(start,turn-.16,span*.28,rise*.49),
        offset(start,turn+.19,span*.7,rise*.57),offset(start,turn,span,rise)],10)
      limb(wood,side,side.map((_,k)=>r*.31*(1-k/11)+.009),8,0xb7aa91,.48)
      buds(side,turn,3)
    }
  }
  wood.finish(scene,species+' · bole and boughs',base,12,wood.scaffoldOnly?null:bark(alder))
  const tips=colonise(sites,targets,rand,alder?.81:.87)
  for(const {path,radii,tip} of tips){
    limb(twigs,path,radii.map(r=>r*.74),5,0x685638)
    if(tip.light<.1)continue
    const shade=new T.Color().setHSL((alder?.24:.208)+.039*rand(),(alder?.47:.33)+.19*rand(),
      (alder?.32:.44)+rand()*.12,T.SRGBColorSpace).multiplyScalar(.57+.64*tip.light)
    const count=2+Math.round(tip.light*3)
    for(let j=0;j<count;j++){
      const p=j<3?tip.p:path.at(-2)
      const a=j*2.4+rand(),v=radial(a,rand()-.42).addScaledVector(tip.dir,.88).normalize()
      const chain=[p],n=alder?2:2+Math.floor(3*rand())
      const weight=alder?.08:.31+.49*rand()
      for(let k=0;k<n;k++){
        v.addScaledVector(up,-weight).addScaledVector(radial(a+2.1*k),.17).normalize()
        const len=.233+rand()*.096,start=chain.at(-1)
        chain.push(start.clone().addScaledVector(v,len))
        sprays.push({p:start,v:v.clone(),len,shade})
      }
      limb(twigs,chain,chain.map((_,k)=>.005-.0038*k/n),3,alder?0x554434:0x88733f)
    }
  }
  twigs.finish(scene,species+' · terminal shoots',base,12)
  const blade=leafAtlas(rand,outline(alder))
  const geometry=leafShoot(rand,.28,alder?13:17,r=>{
    const len=alder?.067+.035*r():.082+.04*r()
    return [len,len*(alder?.78+.17*r():.18+.08*r())]
  })
  plant(scene,sprays,rand,species,blade,geometry,.28)
}
