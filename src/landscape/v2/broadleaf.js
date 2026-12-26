import * as T from 'three'
import {Batch,limb,plant,random,radial,tau,up} from './wood.js'
import {leafAtlas,leafShoot} from './leaves.js'
import {colonise} from './branching.js'

// Crown and shoot dimensions in metres. The standard fruit trees are a
// reading of the orchard symbols, not an identification of the cultivar.
const habit={
  orchard:    {h:5.6, r:.18, reach:2.39, bole:.34, arms:6,  leaf:.082, wide:.63, count:16, length:.31, tint:0x829643, bark:0x948575, budget:3450},
  plane:      {h:19,  r:.58, reach:6.7,  bole:.87, arms:16, leaf:.165, wide:.91, count:13, length:.55, tint:0x83a047, bark:0xe0d9b3, budget:6500},
  elm:        {h:17,  r:.45, reach:5.4,  bole:.84, arms:17, leaf:.096, wide:.61, count:23, length:.53, tint:0x789345, bark:0x857565, budget:4950},
  maple:      {h:12,  r:.31, reach:4.52, bole:.72, arms:14, leaf:.097, wide:.94, count:18, length:.47, tint:0x95a849, bark:0x91816c, budget:4600},
  lime:       {h:16,  r:.43, reach:5.25, bole:.91, arms:19, leaf:.106, wide:.84, count:21, length:.49, tint:0x91a847, bark:0x938574, budget:4900},
  hazel:      {h:4.8, r:.15, reach:1.88, bole:.07, arms:9,  leaf:.11,  wide:.81, count:14, length:.36, tint:0x8ca644, bark:0xac9a7d, budget:1200},
  holly:      {h:4.2, r:.12, reach:1.33, bole:.9,  arms:16, leaf:.078, wide:.57, count:16, length:.27, tint:0x456732, bark:0xaba698, budget:1340},
  blackthorn: {h:3,   r:.08, reach:1.18, bole:.08, arms:7,  leaf:.047, wide:.57, count:19, length:.23, tint:0x6b823e, bark:0x67564b, budget:1060}
}

function blade(species){
  return (g,rand,i)=>{
    const stalk=species==='plane'?117:species==='maple'?124:species==='lime'?103:species==='orchard'?80:47
    g.lineTo(0,stalk+3)
    g.stroke()
    const veins=[]
    for(const sign of [-1,1]){
      g.beginPath()
      g.moveTo(0,stalk)
      const w=sign*(198+rand()*24)
      if(species==='plane'){
        // Platanus x hispanica. Long stalk, five angular lobes and
        // sparse large teeth. Woodland Trust, London plane.
        for(const [x,y] of [[.24,113],[.51,131],[.61,121],[.68,145],
          [.98,173],[.77,182],[.76,205],[.59,216],[.93,250],[.89,259],
          [1.04,320],[.79,308],[.82,331],[.4,309],[.26,311],
          [.36,396],[.23,380],[.17,420],[.14,406],[0,495]])g.lineTo(w*x,y)
        veins.push([.91*w,173,stalk],[w,315,stalk],[.31*w,387,251])
      }else if(species==='maple'){
        // Three large lobes and two smaller basal lobes with a palmate fan.
        for(const [x,y] of [[.36,104],[.74,121],[.91,190],[.55,197],[.65,250],
          [1.08,306],[.91,319],[1,369],[.44,323],[.36,346],[.49,401],[.25,389],[0,495]]){
          g.lineTo(w*x,y)
        }
        veins.push([w*.85,184,stalk],[w*.94,353,stalk],[w*.4,393,282])
      }else if(species==='holly'){
        let x=0,y=stalk
        for(let j=1;j<=6;j++){
          const u=w*Math.sin(Math.PI*j/6)**.58,v=stalk+74*j
          g.quadraticCurveTo(.34*(x+u),.5*(y+v),u,v)
          if(j<6)veins.push([u*.91,v,v-47])
          x=u;y=v
        }
      }else{
        const cordate=species==='lime'||species==='hazel'
        const skew=species==='elm'?sign*25:sign*5
        const teeth=species==='orchard'?31:species==='elm'?38:25+i
        for(let j=1;j<=teeth;j++){
          const t=j/teeth,edge=Math.sin(Math.PI*t)
          const reach=cordate?Math.pow(edge,.54)*(1.21-.61*t):
            Math.pow(edge,.78)*(species==='blackthorn'?.71+.53*t:1.08-.19*t)
          const x=w*reach,y=stalk+(495-stalk)*t+skew*(1-t)-
            (cordate?71*Math.sin(Math.PI*Math.min(1,t*2.6)):0)
          if(j>1)g.lineTo(.942*x,y-7)
          g.lineTo(x,y)
          if(j%4===0&&t<.96)veins.push([x*.96,y,Math.max(stalk,y-38-Math.abs(x)*.24)])
        }
      }
      g.closePath()
      const pigment=g.createLinearGradient(0,stalk,w,390)
      pigment.addColorStop(0,species==='holly'?'#9838cf':'#ac9759')
      pigment.addColorStop(1,species==='holly'?'#ba54ff':'#e0d68b')
      g.fillStyle=pigment
      g.fill()
    }
    return veins
  }
}

const skins=new Map(),blades=new Map()
function bark(species){
  if(skins.has(species))return skins.get(species)
  const c=document.createElement('canvas'),g=c.getContext('2d'),rand=random(57+species.length)
  c.width=c.height=512
  const smooth=species==='holly'||species==='hazel'
  g.fillStyle='#dfdcd5'
  g.fillRect(0,0,512,512)
  for(let k=0;k<8000;k++){
    g.fillStyle=k%2?'#71625133':'#fffef449'
    g.fillRect(rand()*512,rand()*512,1+rand()*4,2+rand()*14)
  }
  // Broken scales on old fruit wood; fine horizontal lenticels on young rods.
  for(let k=0;k<485;k++){
    let x=512*rand(),y=512*rand()
    g.beginPath()
    g.moveTo(x,y)
    if(smooth)g.lineTo(x+2+rand()*15,y+rand()*2)
    else{
      const step=species==='orchard'?2:6
      for(let j=1;j<=11;j++){
        x+=5*rand()-2.5
        y+=step*rand()
        g.lineTo(x,y)
      }
    }
    g.lineWidth=1+rand()*(smooth?.8:3)
    g.strokeStyle=smooth?'#866f5399':'#423529a0'
    g.stroke()
  }
  if(species==='plane'){
    // Cream inner plates break through the olive-grey skin. Repeat
    // the contours straddling each texture edge in the adjoining tile.
    for(let i=0;i<186;i++){
      const a=rand()*512,b=rand()*512,r=7+35*rand()
      const edge=[]
      for(let j=0;j<19;j++){
        const t=tau*j/19,w=(.59+.56*rand())*r
        edge.push([w*Math.cos(t),w*Math.sin(t)*1.19])
      }
      g.fillStyle=['#a5a484','#918d71','#efe8ce','#d4cda3','#b8bb98'][i%5]
      for(const x of [a,a<60?a+512:a-512])for(const y of [b,b<60?b+512:b-512]){
        if(x< -60||x>572||y< -60||y>572)continue
        g.beginPath()
        for(const [u,v] of edge)g.lineTo(x+u,y+v)
        g.closePath()
        g.fill()
        g.strokeStyle='#635f4f4d';g.stroke()
      }
    }
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.userData.triplanar=true
  if(species==='plane')map.repeat.set(.57,-.51)
  else map.repeat.set(1.36,-1.16)
  skins.set(species,map)
  return map
}

// A short dead spur left by the pruning saw. Raised roll of live bark,
// then a hollow of dark end grain. Also closes the cut head of the tree.
function pruningCut(wood,p,axis,r,bark){
  const path=[0,1.2,1.39,1.43].map(x=>p.clone().addScaledVector(axis,x*r))
  const sides=14
  limb(wood,path,[r,1.03*r,.85*r,.69*r],sides,bark,.65)
  const center=wood.p.length/3
  wood.point(path.at(-1).addScaledVector(axis,-.09*r),new T.Color(0x493422))
  for(let j=0;j<sides;j++)wood.index.push(center,center-sides+j,center-sides+(j+1)%sides)
}

function scaffold(wood,base,ground,rand,species){
  const {h,r,reach,bole,arms,bark}=habit[species]
  const fruit=species==='orchard',stool=bole<.1,sites=[],targets=[]
  const start=rand()*tau,lean=radial(start).multiplyScalar(h*(.025+.042*rand()))
  const point=(t,s)=>base.clone().addScaledVector(lean,t).addScaledVector(radial(start+1.57),s*r)
    .addScaledVector(up,t*bole*h)
  const spine=new T.CatmullRomCurve3([point(-.04,0),point(.2,-.15),point(.45,.11),
    point(.76,fruit?-.42:-.12),point(1,.25)]).getPoints(48)
  const radius=t=>r*(1+.49*Math.exp(-21*t)-(fruit?.32:.87)*t**1.5)
  limb(wood,spine,spine.map((p,i)=>radius(i/48)),32,bark,fruit?.87:.59)
  if(fruit)pruningCut(wood,spine[46],spine[48].clone().sub(spine[46]).normalize(),radius(1)*1.1,bark)
  for(let i=0;i<7;i++){
    const a=start+i*2.4,path=[spine[6]]
    for(const t of [.74,1.22,1.92,3.7+rand()]){
      const p=base.clone().addScaledVector(radial(a+.07*t),t*r)
      p.y=ground(p.x,p.z)+r*((stool?.66:1.48)*Math.exp(-t)-.12)
      path.push(p)
    }
    limb(wood,path,[.55*r,.48*r,.36*r,.21*r,.02*r],8,bark,.67)
  }
  for(let i=0;i<arms;i++){
    const t=i/(arms-1),a=start+i*2.4+.46*rand()
    const k=stool?6:fruit?Math.round(32+16*t):Math.round(48*((species==='holly'?.09:.26)*(1-t)+t))
    const foot=spine[k],bend=rand()-.5
    const spread=species==='elm'?.72+.34*Math.sin(3.6*t):species==='lime'||species==='holly'?1-.72*t:1-.48*t
    const span=reach*spread*(.85+.29*rand())
    const rise=fruit?h*(.28+.26*t):stool?h*(.6+.29*rand()):
      (h+base.y-foot.y)*(species==='elm'?.39+.31*t+.26*rand():species==='plane'?.37+.4*rand():.19+.37*rand())
    // Older scaffold bends out of the cup and turns up again. The split
    // above a crook supports two patches of leaves with daylight between.
    function joint(u,d,v){
      return foot.clone().addScaledVector(radial(a+bend*u+d),span*u).addScaledVector(up,v*rise)
    }
    const crook=.7+.6*rand(),sag=fruit?.15*rand():.06*rand()
    const path=new T.CatmullRomCurve3([foot,joint(.26,.05,fruit?.37:.22),
      joint(.43,-.12*crook,.54),joint(.71,.048,(fruit?.61:.71)-sag),
      joint(.86,.11*crook,.8-sag),joint(1,0,1)]).getPoints(15)
    const thick=radius(k/48)*(stool?.26:fruit?.56:.43)
    limb(wood,path,path.map((p,j)=>thick*(1-.93*j/15)),14,bark,.57)
    if(fruit&&i%2===0)pruningCut(wood,path[6],radial(a+1.3,1.6).normalize(),thick*.56,bark)
    sites.push(path.slice(5))
    for(let j=0;j<3;j++){
      const p=path[6+3*j]
      const side=radial(a+(j%2?1:-1)*(1.04+.4*rand()),.31+.86*rand()).multiplyScalar(.31*span)
      const mid=p.clone().addScaledVector(side,.56)
      const end=p.clone().add(side)
      mid.y-=.09*span
      const lateral=[p,mid,end]
      limb(wood,lateral,[.37*thick,.21*thick,.04*thick],8,bark)
      sites.push(lateral)
      for(const centre of [end,path[9+3*j]]){
        for(let n=0;n<(stool?29:fruit?80:54);n++){
          const d=radial(tau*rand(),2*rand()-1).normalize().multiplyScalar(reach*.39*Math.cbrt(rand()))
          targets.push(d.add(centre))
        }
      }
    }
  }
  return {sites,targets}
}

export function broadleaf(scene,base,ground,seed,species){
  const form=habit[species],rand=random(seed),wood=new Batch(),twigs=new Batch()
  const {sites,targets}=scaffold(wood,base,ground,rand,species)
  wood.finish(scene,species+' · scaffold',base,form.h,bark(species))
  const spacing=form.h<5?.31:form.h<6?.44:.93
  const branches=colonise(sites,targets,rand,spacing)
  const shoots=[],perTip=form.budget/branches.length
  for(const {path,radii,tip} of branches){
    limb(twigs,path,radii.map(r=>r*spacing*.72),5,form.bark)
    const n=Math.floor(perTip*(.57+.6*tip.light)+rand())
    const shade=new T.Color(form.tint).multiplyScalar((.45+.75*tip.light)*(.74+.46*rand()))
    for(let j=0;j<n&&shoots.length<form.budget;j++){
      const p=j<n*.63?tip.p:path.at(-2)
      const v=radial(2.4*j+rand(),rand()*1.55-.54).addScaledVector(tip.dir,.93)
      v.addScaledVector(tip.sky,.33).normalize()
      const len=form.length*(.76+.43*rand())
      limb(twigs,[p,p.clone().addScaledVector(v,len)],[.012*len,.003*len],3,0x685336)
      shoots.push({p,v,len,shade})
    }
  }
  twigs.finish(scene,species+' · spurs and twigs',base,form.h)
  if(!blades.has(species))blades.set(species,leafAtlas(random(5651),blade(species)))
  const spray=leafShoot(rand,form.length,form.count,r=>{
    const length=form.leaf*(.77+.46*r())
    return [length,length*form.wide*(.86+.27*r())]
  })
  plant(scene,shoots,rand,species,blades.get(species),spray,form.length,species!=='holly')
}
