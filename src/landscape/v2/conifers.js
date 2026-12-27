import * as T from 'three'
import {Batch,limb,plant,random,radial,tau,up} from './wood.js'
import {leafShoot} from './leaves.js'
import {colonise} from './branching.js'
import {bole} from './bole.js'

// Oxford Botanic Garden, c.1900. The Garden records Bobart's yew (1645)
// and the black pine (early C19, lost 2014). Reconstruct habit, not the
// precise spread of either tree. obga.ox.ac.uk/walled-garden-remake,
// obga.ox.ac.uk/whisky. Foliage follows Woodland Trust, Yew / Black pine.
const barkMaps=new Map(),needles=new Map()
function bark(pine){
  if(barkMaps.has(pine))return barkMaps.get(pine)
  const c=document.createElement('canvas'),g=c.getContext('2d'),rand=random(48)
  c.width=c.height=512
  g.fillStyle=pine?'#372e2b':'#5e362a'
  g.fillRect(0,0,512,512)
  // Scaly grey plates with dark fissures in pine. Vertical ribbons
  // peeling back to the brighter red inner bark in old yew.
  for(let j=0;j<1660;j++){
    const x=rand()*512,y=rand()*512,w=(pine?28:15)*(.25+.75*rand()),h=w*(pine?2:7)
    const tilt=rand()*.7-.35,light=rand(),r=Math.floor((pine?89:115)+light*79)
    const points=[]
    for(let i=0;i<14;i++){
      const a=tau*i/14,t=Math.sin(a)*(.8+.2*rand())
      points.push([(Math.cos(a)*(.8+.2*rand())+t*tilt)*w,t*h])
    }
    const col='rgb('+r+','+Math.floor(r*(pine?.93:.61+light*.07))+','+Math.floor(r*(pine?.84:.44))+')'
    for(const u of [x,x<2*w?x+512:x-512])for(const v of [y,y<h?y+512:y-512]){
      if(u< -2*w||u>512+2*w||v< -h||v>512+h)continue
      g.beginPath()
      for(const [a,b] of points)g.lineTo(u+a,v+b)
      g.closePath()
      g.fillStyle=col;g.fill()
      g.strokeStyle=pine?'#241f1da9':'#642c199c'
      g.lineWidth=pine?2:1;g.stroke()
    }
  }
  for(let i=0;i<19500;i++){
    g.fillStyle=i%2?'#fff3c83c':'#37291f4d'
    g.fillRect(rand()*512,rand()*512,1+2*rand(),1+rand()*(pine?5:22))
  }
  const map=new T.CanvasTexture(c)
  map.userData.triplanar=true
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(.74,pine?-.68:-.38)
  barkMaps.set(pine,map)
  return map
}

// One folded blade carries an entire needle-bearing lateral. Two ranks
// of short flat yew needles, stiff paired needles round a pine candle.
function spray(species){
  if(needles.has(species))return needles.get(species)
  const pine=species==='pine',cedar=species==='cedar',redwood=species==='sequoia'
  const c=document.createElement('canvas'),g=c.getContext('2d'),rand=random(771)
  c.width=c.height=1024
  for(let tile=0;tile<4;tile++){
    g.save()
    g.translate(256+512*(tile%2),512*(1+Math.floor(tile/2))-6)
    g.scale(1,-1)
    const length=pine?299:cedar?386:452
    g.beginPath();g.moveTo(-10,0);g.lineTo(0,length+21);g.lineTo(10,0)
    g.fillStyle='#ba5131';g.fill()
    for(let j=0;j<69;j++){
      const u=(j+.4)/69,y=cedar?Math.floor(j/8)*length/8:u*length
      const side=j%2?1:-1,projection=pine?.25+.74*rand():.88+.11*rand()
      const span=side*219*projection*(1-.77*u**8)*(cedar?.36+.62*rand():redwood?.47:1)
      for(let k=0;k<(pine?2:1);k++){
        const dx=span*(.84+k*.2),dy=(pine?202:cedar?127:45)*(.49+.48*rand())*(1-.43*k)
        const w=pine?3:redwood?9:4.6
        g.beginPath();g.moveTo(0,y-w)
        g.quadraticCurveTo(.65*dx,y+.32*dy-w,dx,y+dy)
        g.quadraticCurveTo(.65*dx,y+.32*dy+w,0,y+w)
        g.fillStyle=rand()<.45?'#d57997':'#a44d72'
        g.fill()
      }
    }
    g.restore()
  }
  const map=new T.CanvasTexture(c)
  map.userData.leafOptics=true
  needles.set(species,map)
  return map
}

export function conifer(scene,species,seed){
  const upright=species!=='yew',cedar=species==='cedar',redwood=species==='sequoia',rand=random(seed)
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  const wood=new Batch(scene),twig=new Batch(scene),core=upright?null:bole(v(0,0,0),3.25)
  const h=redwood?26:upright?18:10,r=redwood?1:cedar?.68:upright?.53:.67,tint=upright?0xc6b8a1:0xd2b28a
  const foliage=cedar?0x476451:redwood?0x4b7252:upright?0x547546:0x44633a
  const sites=[],targets=[],shoots=[],bearing=rand()*tau
  const spine=new T.CatmullRomCurve3(redwood?
    [v(0,-.36,0),v(.06,2,0),v(-.1,9,.06),v(.12,18,.12),v(.02,25.6,.28)]:upright?
    [v(0,-.28,0),v(.08,1.2,0),v(.21,5,.12),v(-.16,8,.04),v(-.62,12,.58),v(-.47,16,1.04)]:
    [v(0,-.3,0),v(-.08,.72,0),v(.24,1.4,.11),v(.47,2.3,.34),v(.05,4,.18),v(.54,7.9,.42)]).getPoints(60)
  const radii=spine.map((p,i)=>r*(1+.64*Math.exp(-.49*i)-.93*(i/60)**1.3))
  if(core)core.add(spine,radii)
  else limb(wood,spine,radii,44,tint,1.18)
  for(let i=0;i<12;i++){
    const a=bearing+i*2.4,len=r*(2.2+rand()*2),path=[spine[upright?4:9]]
    for(let j=1;j<=6;j++)path.push(radial(a+.12*Math.sin(i+j*.6)).multiplyScalar(j*len/6).addScaledVector(up,.89*Math.exp(-.64*j)-.13))
    const sizes=path.map((_,j)=>.56*r*(1-j/7)**1.6+.022)
    if(core)core.add(path,sizes)
    else limb(wood,path,sizes,9,tint)
  }
  function lightSites(path,a){
    sites.push(path.slice(2))
    for(const j of [4,7,10]){
      const centre=path[j].clone().addScaledVector(radial(a),rand()*.47)
      for(let k=0;k<27;k++){
        const d=radial(rand()*tau,rand()*2-1).normalize().multiplyScalar((upright?1.54:1.06)*Math.cbrt(rand()))
        d.y*=cedar?.26:upright?.46:.66
        targets.push(d.add(centre))
      }
    }
  }
  // The open-grown pine carries one long competing leader, rising
  // outside the stem's own shadow. Its exact fork height is inferred.
  let fork
  if(upright&&!redwood){
    const start=spine[19],f=(x,y,z)=>start.clone().add(v(x,y,z))
    fork=new T.CatmullRomCurve3([start,f(1.37,1.77,-.5),f(2.04,4.32,-.39),
      f(2.84,6.11,-.3),f(3.07,9.05,.06),f(3.8,10.9,.56)]).getPoints(34)
    limb(wood,fork,fork.map((_,i)=>r*.59*(1-.86*i/34)),24,tint,1.16)
  }
  // Whorls begin well up the pine. In the yew, old branches sweep
  // out of a low fluted fork, bend down and rise again towards the sky.
  // Wadham, POX0064477. Long level tables and a second leader above
  // the lawn. The Wellingtonias instead taper to a single high point.
  const arms=redwood?42:cedar?19:upright?23:29
  for(let j=0;j<arms;j++){
    const t=j/(arms-1),a=bearing+j*2.4+rand()*.4
    const k=redwood?9+Math.round(51*t):cedar?18+Math.round(j/4)*10:
      upright?27+Math.round(33*t):8+Math.round(52*t**1.58)
    const secondary=fork&&k>20&&Math.cos(a)>.36
    const start=secondary?fork[Math.round(11+23*t)]:spine[k]
    const span=redwood?(4.3+rand())*(1-.95*t):
      (secondary?3.54:cedar?8.2:upright?5.54:4.3)*(.68+.44*rand())*(1-.68*t**3)
    const bend=rand()-.5,rise=cedar?.37+.91*rand():redwood?.35+rand():
      (h-start.y)*(upright?.19+.37*rand():.08+.51*rand())
    const points=[start]
    for(const u of [.18,.38,.64,.83,1]){
      const y=rise*u+.36*Math.sin(4*u+j)-(cedar?.064:.16)*span*Math.sin(Math.PI*u)
      points.push(start.clone().addScaledVector(radial(a+bend*u+.055*Math.sin(11*u)),span*u).addScaledVector(up,y))
    }
    const path=new T.CatmullRomCurve3(points).getPoints(18)
    const size=path.map((_,i)=>radii[k]*(upright?.39:.45)*(1-.94*i/18))
    if(core)core.add(path.slice(0,7),size.slice(0,7))
    limb(wood,path.slice(core?5:0),size.slice(core?5:0),11,tint)
    lightSites(path.slice(8),a)
    for(let l=0;l<4;l++){
      const start=path[l*3+6],angle=a+(l%2?1:-1)*(.6+.56*rand())
      const step=radial(angle,cedar?.06+.18*rand():.25+.72*rand()).multiplyScalar(span*(.28+.24*rand()))
      const lateral=new T.CatmullRomCurve3([start,start.clone().addScaledVector(step,.55).addScaledVector(up,-.27),start.clone().add(step)]).getPoints(10)
      limb(wood,lateral,lateral.map((_,i)=>.5*size[l*3+6]*(1-.92*i/10)),6,tint)
      lightSites(lateral,angle)
    }
  }
  const map=wood.scaffoldOnly?null:bark(upright)
  if(core)core.finish(scene,map,'Yew')
  wood.finish(scene,species+' · boughs',v(0,0,0),h,map)
  const branches=colonise(sites,targets,rand,upright?1.02:.72)
  const budget=upright?6100:7200
  for(const {path,radii,tip} of branches){
    limb(twig,path,radii,5,0x796142)
    const shade=new T.Color(foliage).multiplyScalar((.57+.78*tip.light)*(.79+.46*rand()))
    const count=Math.floor(budget/branches.length*(.6+.63*tip.light)+rand())
    for(let j=0;j<count&&shoots.length<budget;j++){
      const p=j%3===1?path.at(-2):tip.p
      const direction=radial(2.4*j+rand(),upright?.06+rand():rand()*.9-.54)
      direction.addScaledVector(tip.dir,.78).addScaledVector(tip.sky,.28).normalize()
      const len=(upright?.51:.44)*(.71+.51*rand())
      limb(twig,[p,p.clone().addScaledVector(direction,len)],[.006,.001],3,0x654428)
      shoots.push({p,v:direction,len,shade})
    }
  }
  twig.finish(scene,species+' · lateral shoots',v(0,0,0),h)
  const geometry=leafShoot(rand,upright?.51:.44,upright?8:15,r=>{
    const size=(.84+.37*r())*(upright?.33:.207)
    return [size,size*(upright?.67:.32)]
  })
  plant(scene,shoots,rand,species,spray(species),geometry,upright?.51:.44,false)
  scene.children.at(-1).material.alphaTest=upright?.14:.18
}
