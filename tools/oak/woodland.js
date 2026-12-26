import * as T from 'three'
import {beech,beechLeaf} from '../../src/landscape/v2/beech.js'
import {leafFall} from './fall.js'
import {ground,distance,width} from './path.js'
import {ash} from '../../src/landscape/v2/ash.js'
import {birch} from '../../src/landscape/v2/birch.js'
import {V,random,radial,tau,limb,plant,Batch} from '../../src/landscape/v2/wood.js'
import {leafAtlas,leafShoot} from '../../src/landscape/v2/leaves.js'
import {heights,side} from './chunk.js'

const {sin,cos,exp}=Math
const smooth=T.MathUtils.smoothstep
// Project shoot area onto half-metre cells along nine paths through the sky.
// Smooth the optical depth before applying extinction. Store vertical interception
// separately: litter accumulates even where low-angle light enters a gap.
function habitat(crowns){
  const n=128,cover=new Float32Array(n*n),shade=new Float32Array(n*n)
  const depth=new Float32Array(n*n),blur=new Float32Array(n*n)
  const key=(x,z)=>Math.round(64+2*x)+n*Math.round(64+2*z)
  for(let ray=0;ray<9;ray++){
    const slope=ray===0?0:ray%2?.31:.59
    const dx=cos(ray*tau/8)*slope,dz=sin(ray*tau/8)*slope
    depth.fill(0)
    for(const mesh of crowns){
      const m=mesh.instanceMatrix.array
      // Approximate one-sided blade area per shoot, divided by cell area.
      const area=mesh.geometry.attributes.position.count/9*
        (mesh.name.startsWith('ash')?.0021:mesh.name.startsWith('beech')?.0037:.00145)
      for(let i=0;i<m.length;i+=16){
        const h=m[i+13]-.7
        const x=m[i+12]+h*dx,z=m[i+14]+h*dz
        if(Math.abs(x)<31&&Math.abs(z)<31)depth[key(x,z)]+=4*area
      }
    }
    for(let i=2;i<depth.length-2;i++)
      blur[i]=(depth[i-2]+4*depth[i-1]+6*depth[i]+4*depth[i+1]+depth[i+2])/16
    for(let i=n*2;i<depth.length-n*2;i++){
      const density=(blur[i-2*n]+4*blur[i-n]+6*blur[i]+4*blur[i+n]+blur[i+2*n])/16
      const intercepted=1-exp(-.64*density)
      if(!ray)cover[i]=intercepted
      shade[i]+=intercepted*(ray?.1:.2)
    }
  }
  function sample(field,x,z){
    const u=x*2+64,v=z*2+64,i=Math.floor(u),j=Math.floor(v),k=i+n*j
    return T.MathUtils.lerp(T.MathUtils.lerp(field[k],field[k+1],u-i),
      T.MathUtils.lerp(field[k+n],field[k+n+1],u-i),v-j)
  }
  return (x,z)=>{
    const overhead=sample(cover,x,z),shadow=sample(shade,x,z)
    const patch=.5+.21*sin(1.6*x+z)+.17*cos(2*z-.5*x)+.09*cos(4*x+3*z)
    const damp=1-smooth(.15,1.5,ground(x,z))
    return {overhead,shadow,patch,damp}
  }
}

function hollyLeaf(g,rand,i){
  g.lineTo(0,72)
  g.stroke()
  const veins=[]
  for(const sign of [-1,1]){
    g.beginPath()
    g.moveTo(0,50)
    const count=5+i%2
    let x=0,y=50
    for(let j=1;j<=count;j++){
      const t=j/count,u=sign*(193+rand()*41)*sin(t*Math.PI)**.65,v=50+447*t
      g.quadraticCurveTo(.33*(x+u),(y+v)/2,u,v)
      if(j<count)veins.push([.95*u,v,v-50])
      x=u;y=v
    }
    g.fillStyle=sign<0?'#b344ff':'#d65afa'
    g.fill()
  }
  return veins
}

function understorey(scene,habitat,bases,rand){
  const shrubs=[],shoots=[],wood=new Batch()
  for(let i=0;i<1280;i++){
    const x=rand()*36-18,z=rand()*36-18
    const {shadow,overhead,patch}=habitat(x,z)
    if(distance(x,z)<2.28||shadow<.26||overhead<.21||patch<.51||rand()>shadow*.39||sin(.49*x-.37*z)+cos(.7*z+.16*x)<.1)continue
    if(bases.some(p=>Math.hypot(x-p.x,z-p.z)<1.5)||shrubs.some(p=>Math.hypot(x-p.x,z-p.z)<1.1))continue
    const foot=new V(x,ground(x,z)-.05,z),height=.57+rand()**1.4*2.64
    shrubs.push(foot)
    for(let j=0;j<10;j++){
      const a=j*2.4+rand(),top=foot.clone().addScaledVector(radial(a),(.23+.67*rand())*Math.min(1,height))
      top.y+=height*(.31+.72*rand())
      const mid=foot.clone().lerp(top,.16+.42*rand()).addScaledVector(radial(a+1),.19)
      limb(wood,[foot,mid,top],[.034,.019,.005],6,0x756955)
      for(let k=0;k<16;k++){
        const p=mid.clone().lerp(top,rand()**.8),v=radial(a+k*2.4,.18+rand()).normalize()
        const len=.21+.25*rand(),end=p.clone().addScaledVector(v,len)
        limb(wood,[p,end],[.005,.002],3,0x6d733e)
        const shade=new T.Color(0x385a27).multiplyScalar(.78+rand()*.86)
        shoots.push({p,v,len,shade})
        for(let s=0;s<2;s++){
          const q=p.clone().lerp(end,.52+.45*rand()),d=radial(k+s*3,rand()).normalize()
          limb(wood,[q,q.clone().addScaledVector(d,.27)],[.003,.001],3,0x536432)
          shoots.push({p:q,v:d,len:.27,shade})
        }
      }
    }
  }
  if(shoots.length){
    wood.finish(scene,'Holly · stools')
    plant(scene,shoots,rand,'holly',leafAtlas(rand,hollyLeaf),
      leafShoot(rand,.34,15,r=>[.065+.03*r(),.041+.018*r()]),.34,false)
  }
  // Hazel stools in the lighter margins. Low arching bramble canes occupy
  // disturbed ground along the path and the sunny outer edge.
  for(const hazel of [true,false]){
    const stems=new Batch(),leaves=[]
    for(let i=0;i<(hazel?940:1680);i++){
      const x=rand()*37-18.5,z=rand()*37-18.5,d=distance(x,z)
      const {shadow,patch}=habitat(x,z)
      if(d<(hazel?2.5:1.62)||shadow>(hazel?.79:.83)||patch<.33)continue
      if(hazel?shadow<.068||rand()>.69:d>3&&rand()>.19)continue
      const p=new V(x,ground(x,z)-.04,z)
      if(bases.some(q=>q.distanceTo(p)<1.2)||shrubs.some(q=>q.distanceTo(p)<(hazel?1.71:.71)))continue
      shrubs.push(p)
      const height=hazel?1.68+rand()*2.73:.29+.59*rand()
      for(let j=0;j<(hazel?8:5);j++){
        const a=j*2.4+rand(),path=[p],extension=hazel?.55+.78*rand():.46+.51*rand()
        const rise=height*(.58+.44*rand())
        for(let k=1;k<=6;k++){
          const t=k/6,q=p.clone().addScaledVector(radial(a+.13*sin(k)),extension*t)
          if(distance(q.x,q.z)<1.14)break
          q.y+=rise*(hazel?t+.12*sin(t*3):sin(t*2.92))
          path.push(q)
          if(hazel&&k<2)continue
          for(let l=0;l<3;l++){
            const v=radial(a+k*2.4+l*2,rand()*.87-.12).normalize()
            const len=hazel?.35+.19*rand():.17+.09*rand()
            limb(stems,[q,q.clone().addScaledVector(v,len)],[.004,.001],3,0x68562e)
            const shade=new T.Color(hazel?0x77933c:0x506e29).multiplyScalar(.68+.52*rand())
            leaves.push({p:q,v,len,shade})
          }
        }
        if(path.length>1)limb(stems,path,path.map((_,k)=>(hazel?.033:.008)*(1-.14*k)),5,0x70533a)
      }
    }
    if(leaves.length){
      const name=hazel?'Hazel':'Bramble'
      stems.finish(scene,name+' · stems')
      plant(scene,leaves,rand,name,leafAtlas(rand,beechLeaf),leafShoot(rand,hazel?.44:.22,hazel?12:7,
        r=>hazel?[.097+.04*r(),.092+.02*r()]:[.06+.033*r(),.05+.019*r()]),hazel?.44:.22,hazel)
    }
  }
  return shrubs
}

// Folded lamina with a ridge along its centre.
function blade(batch,p,d,w,c){
  const k=batch.p.length/3,m=p.clone().addScaledVector(d,.47)
  batch.point(p,c,.62)
  batch.point(m.clone().sub(w),c,.84)
  batch.point(m.clone().add(w),c)
  m.y+=w.length()*.4
  batch.point(m,c,1.14)
  batch.point(p.clone().add(d),c,1.08)
  batch.index.push(k,k+1,k+3,k,k+3,k+2,k+3,k+1,k+4,k+3,k+4,k+2)
}

function fern(batch,base,rand){
  const scale=.6+.61*rand()
  for(let j=0;j<9;j++){
    const a=j*2.4+rand(),reach=scale*(.26+.34*rand()),h=scale*(.22+.39*rand())
    const along=radial(a),across=radial(a+Math.PI/2)
    const c=new T.Color(0x799939).multiplyScalar(.63+rand()*.7)
    let prev=base
    for(let i=1;i<=14;i++){
      const t=i/14,p=base.clone().addScaledVector(along,reach*t**1.48)
      p.y+=h*(1.9*t-1.3*t*t)
      const d=p.clone().sub(prev)
      const k=batch.p.length/3
      for(const q of [prev,p])for(const sign of [-1,1])batch.point(q.clone().addScaledVector(across,sign*.003),c)
      batch.index.push(k,k+1,k+2,k+1,k+3,k+2)
      if(i>=3)for(const sign of [-1,1]){
        const len=.12*scale*sin(Math.PI*(t-.12))**.8
        blade(batch,p,across.clone().multiplyScalar(sign*len).addScaledVector(d.normalize(),.05),
          along.clone().multiplyScalar(.013*scale),c)
      }
      prev=p
    }
  }
}

function floor(scene,habitat,bases,shrubs,deposits,rand){
  const earth=new Batch(),plants=new Batch(),litter=new Batch(),grass=new Batch()
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
    const k=j*side+i,x=i/10-20,z=j/10-20,y=ground(x,z)
    heights[k]=Math.round((y+32)*256)
    const {shadow,overhead,patch,damp}=habitat(x,z)
    const c=new T.Color(0x939347).lerp(new T.Color(0x57632b),.64*patch+.34*damp)
    c.lerp(new T.Color(0x533921),smooth(.03,.47,.43*shadow+.57*overhead+.16*(patch-.5)))
    const wear=1-smooth(width(z)-.24,width(z)+.14,distance(x,z)+.064*sin(8*z+x*3)+rand()*.08)
    c.lerp(new T.Color(0xb89a71).lerp(new T.Color(0x79593c),.41*damp+.34*patch),wear)
    earth.point(new V(x,heights[k]/256-32,z),c,(.74+.48*rand())*(1-.36*shadow))
    if(i&&j)earth.index.push(k-side-1,k-1,k-side,k-side,k-1,k)
  }
  earth.finish(scene,'Woodland · soil and sward')
  for(let i=0;i<97000;i++){
    const x=39.8*(rand()-.5),z=39.8*(rand()-.5),y=ground(x,z)
    const {shadow,overhead,patch,damp}=habitat(x,z)
    const p=new V(x,y,z)
    const root=bases.some(q=>Math.hypot(q.x-x,q.z-z)<.69)
    const trail=distance(x,z),edge=trail-width(z)
    const load=deposits[Math.round(200+x*10)+side*Math.round(200+z*10)]
    const count=Math.floor(rand()+Math.min(9,1.51*load+2.15*overhead*smooth(-.22,.04,edge)))
    for(let n=0;n<count;n++){
      p.x=x+.12*rand()-.06;p.z=z+.12*rand()-.06
      const a=rand()*tau
      const d=radial(a).multiplyScalar(.052+.067*rand())
      d.y=ground(x+d.x,z+d.z)-y+.01
      p.y=ground(p.x,p.z)+.011+rand()*.016
      blade(litter,p,d,radial(a+1.57).multiplyScalar(.017+.023*rand()),
        new T.Color(0x542811).lerp(new T.Color(0xd88632),rand()**1.5))
    }
    p.set(x,y,z)
    if(edge<0&&rand()<.56){
      const a=rand()*tau,s=.011+rand()**2*.032
      p.y+=.006
      blade(litter,p,radial(a).multiplyScalar(s),radial(a+1.57).multiplyScalar(s*.44),
        new T.Color(0x887361).multiplyScalar(.32+rand()*1.2))
    }
    if(root||edge<rand()*.3-.1)continue
    // Only sparse herbs persist beneath interlocking crowns and evergreen shrubs.
    const sheltered=shadow*.65+overhead*.35
    if(rand()<smooth(.39,.78,sheltered+.11*cos(x+2*z))*.98)continue
    if(shadow>.17&&shrubs.some(q=>q.distanceToSquared(p)<.22+.59*patch)&&rand()<.83)continue
    if(edge>.56&&shadow>.17&&patch>.42&&rand()<.043*shadow*(.46+damp)&&!shrubs.some(q=>q.distanceTo(p)<.79))
      fern(plants,p,rand)
    // Opposite leaves in colonies of dog's mercury on sheltered ground.
    if(shadow>.18&&patch<.49&&rand()<.47*shadow){
      const h=.13+.21*rand(),a=rand()*tau,c=new T.Color(0x648332).multiplyScalar(.55+rand()*.79)
      limb(plants,[p,p.clone().add(new V(0,h,0))],[.003,.001],3,0x64772e)
      for(let j=0;j<6;j++){
        const angle=a+j*Math.PI+Math.floor(j/2)*1.57
        const q=p.clone();q.y+=h*(.54+.2*Math.floor(j/2))
        blade(plants,q,radial(angle,.27).multiplyScalar(.073+.049*rand()),radial(angle+1.57).multiplyScalar(.029),c)
      }
    }
    if(rand()<smooth(.06,.49,shadow*.58+overhead*.42))continue
    const c=new T.Color().setHSL(.18+.046*rand()+.025*damp,.47,.3+.18*rand(),T.SRGBColorSpace)
    for(let j=0;j<5;j++){
      const a=rand()*tau,h=(.09+.19*rand())*(.55+.86*patch)*(1-.7*shadow)
      const q=p.clone().addScaledVector(radial(a),.08),k=grass.p.length/3
      q.y-=.026
      for(const sign of [-1,1])grass.point(q.clone().addScaledVector(radial(a+1.57),sign*.012),c,.64)
      grass.point(q.addScaledVector(radial(a,1),h),c,1.19)
      for(let l=0;l<3;l++)grass.n.push(.42*cos(a),.9,.42*sin(a))
      grass.index.push(k,k+1,k+2)
    }
  }
  grass.finish(scene,'Woodland · grasses')
  plants.finish(scene,'Woodland · ferns and dog’s mercury')
  litter.finish(scene,'Woodland · fallen leaves')
}

function deadwood(scene,bases,rand){
  const wood=new Batch()
  for(let i=0;i<420;i++){
    const x=rand()*36-18,z=rand()*36-18,a=rand()*tau
    const r=.008+.145*rand()**7,length=.38+16*r+rand()*.8
    const path=[]
    for(let j=0;j<8;j++){
      const p=new V(x,0,z).addScaledVector(radial(a+.05*sin(j)),length*j/7)
      if(distance(p.x,p.z)<width(p.z)+.25||bases.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<.54))break
      p.y=ground(p.x,p.z)+r*(.72-.05*j)
      path.push(p)
    }
    if(path.length<5)continue
    const bark=rand()<.25?0x736245:0x574332
    limb(wood,path,path.map((_,k)=>r*(1-.073*k)),9,bark)
    for(const j of [0,path.length-1]){
      const end=path[j],p=end.clone().lerp(path[j===0?1:j-1],-.04)
      limb(wood,[end,p],[r*(.92-.073*j),.001],9,0xa88455)
    }
    const p=path[3],q=p.clone().addScaledVector(radial(a+.73,.68),r*2.4)
    limb(wood,[p,q,q.clone().addScaledVector(radial(a+.42,.16),r*1.8)],[r*.42,r*.27,.005],6,bark)
  }
  wood.finish(scene,'Deadwood and snapped branches')
}

export function woodland(scene){
  const stand=[
    [ash,-4,1,12],[birch,6.5,3,83],[birch,-11,-5,415],[ash,8,-8,23],[birch,-3,-11,50],
    [beech,-6.7,9,685],[beech,3.6,10,611],[beech,1.7,-5,810],[beech,-10,-13,92],
    [beech,12.5,-1,910],[ash,-13,4,783],[birch,11.2,12,431],[birch,-13,13,312],
    [birch,12,-14,691],[birch,4,-15,164],[birch,-6,16,74]
  ]
  const bases=stand.map(([,x,z])=>new V(x,ground(x,z),z))
  stand.forEach(([tree,,,seed],i)=>tree(scene,bases[i],ground,seed,1.11))
  const trees=scene.children.slice()
  const crowns=trees.filter(m=>m.isInstancedMesh&&m.material.defines.DECIDUOUS)
  const field=habitat(crowns)
  const fall=leafFall(scene,crowns)
  const shrubs=understorey(scene,field,bases,random(74))
  floor(scene,field,bases,shrubs,fall.deposits,random(912))
  deadwood(scene,bases,random(35))
  return {trees,shrubs,fall}
}
