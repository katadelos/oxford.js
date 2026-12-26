import * as T from 'three'
import {heights,side} from './chunk.js'
import {V,Batch,random,radial,tau,limb,foliage} from '../../src/landscape/v2/wood.js'

const {sin,cos,abs}=Math
const smooth=T.MathUtils.smoothstep
const centre=z=>1.5+2.35*sin(.31*z-.48)+.74*sin(.56*z+1)
const width=z=>1.52+.35*cos(z*.46)+.1*sin(2*z)
const offset=(x,z)=>abs(x-centre(z))-width(z)+.09*sin(5*z+x)+.06*cos(7*x-3*z)
const hedge=x=>-11.2+.18*x+.34*cos(x*.55)
function ground(x,z){
  const d=offset(x,z),bend=.53*sin(z*.31-.48)*Math.sign(x-centre(z))
  const top=.86+.08*sin(.7*x+z*.32)+.18*cos(.44*z-.25*x)+.07*sin(2*x+z)
  const bank=smooth(d,-.08,1.33+bend)
  const mound=.32*Math.exp(-(((z-hedge(x))/1.5)**2))*smooth(d,0,1.6)
  const bed=-.43*smooth(-d,0,1.65+bend)
  return bank*top+bed+mound+.032*sin(4*x+3*z)*sin(3*z)+.015*cos(11*x-7*z)
}

function land(scene,rand){
  const earth=new Batch(),water=new Batch()
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
    const k=j*side+i,x=i/10-20,z=j/10-20,y=ground(x,z)
    heights[k]=Math.round((y+32)*256)
    const c=new T.Color(0x584638).lerp(new T.Color(0x93805c),smooth(y,-.15,.48))
    const sward=new T.Color(0x687539).lerp(new T.Color(0x95924c),.38+.17*cos(.9*x+z)+.17*sin(.65*z)+.08*sin(x*4-z))
    c.lerp(sward,smooth(y,.34,.68))
    c.multiplyScalar(.75+rand()*.43)
    earth.point(new V(x,heights[k]/256-32,z),c)
    if(i&&j)earth.index.push(k-side-1,k-1,k-side,k-side,k-1,k)
  }
  earth.finish(scene,'Meadow and stream bed')
  for(let i=0;i<side;i++){
    const z=i/10-20,x=centre(z),w=width(z)+.65
    water.p.push(x-w,0,z,x+w,0,z)
    const k=i*2
    if(i)water.index.push(k-2,k,k-1,k-1,k,k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(water.p,3))
  g.setIndex(water.index)
  g.computeVertexNormals()
  const brook=new T.Mesh(g,new T.ShaderMaterial({uniforms:{clock:{value:0},terrain:{value:null}}}))
  brook.name='Brook'
  scene.add(brook)
}

function thorn(scene,rand){
  const wood=new Batch(),shoots=[]
  function stool(x,z){
    if(offset(x,z)<.92)return
    const foot=new V(x,ground(x,z)-.1,z)
    const h=1.67+.53*rand()+.39*cos(x*1.3)+.34*sin(.69*x)
    const shade=new T.Color().setHSL(.19+.085*rand(),.52,.31+.14*rand(),T.SRGBColorSpace)
    for(let i=0;i<14;i++){
      const a=i*2.4+rand(),end=foot.clone().addScaledVector(radial(a),.42+.53*rand())
      end.y+=h*(.47+.55*rand())
      const p=foot.clone().lerp(end,.4).addScaledVector(radial(a+1),.21)
      limb(wood,[foot,p,end],[.057,.031,.012],5)
      for(let j=0;j<24;j++){
        const q=p.clone().lerp(end,rand())
        const v=radial(a+rand()*4-2,rand()*2-.6).normalize(),len=.3+.34*rand()
        limb(wood,[q,q.clone().addScaledVector(v,len)],[.007,.002],3)
        shoots.push({p:q,v,len,shade})
      }
    }
  }
  for(let x=-19.8;x<20;x+=.38+rand()*.43)stool(x,hedge(x)+.43*(rand()-.5))
  for(let z=-19;z<-9;z+=.46)stool(centre(z)+width(z)+1.4,z)
  wood.finish(scene,'Thorn stools')
  foliage(scene,shoots,rand,'hawthorn')
}

function grasses(scene,rand){
  const batch=new Batch(),v=new V(),c=new T.Color()
  for(let i=0;i<74000;i++){
    const x=rand()*40-20,z=rand()*40-20,y=ground(x,z),d=offset(x,z)
    if(d<.04+.55*sin(1.2*z)*cos(x*2)||Math.hypot(x+4,z+2)<1.28)continue
    const reed=d<.85
    const height=(reed?.24+.43*rand():.14+.21*rand())*(.8+.2*sin(x*4+z)+.18*sin(z*5))
    c.setHSL((reed?.216:.19)+.035*rand()+.027*sin(x+z),.42+.21*rand(),.31+.19*rand(),T.SRGBColorSpace)
    for(let j=0;j<(reed?14:5);j++){
      const a=rand()*tau,dx=cos(a),dz=sin(a),h=height*(.6+.5*rand())
      const u=x+.12*dx,w=z+.12*dz,t=reed?.012:.015,k=batch.p.length/3
      batch.point(v.set(u-dz*t,y-.042,w+dx*t),c,.75)
      batch.point(v.set(u+dz*t,y-.042,w-dx*t),c,.66)
      batch.point(v.set(u+dx*h*.56+.045,y+h,w+dz*h*.56),c,1.22)
      for(let q=0;q<3;q++)batch.n.push(dx*.5,.86,dz*.5)
      batch.index.push(k,k+1,k+2)
    }
  }
  batch.finish(scene,'Pasture and sedges')
  // Meadow buttercups and pale umbels in loose groups on the upper banks.
  const bloom=new Batch()
  for(let i=0;i<105;i++){
    const x=rand()*36-18,z=rand()*36-18
    const pale=rand()<.43
    const tint=new T.Color(pale?0xfff9dd:0xffcb1c)
    for(let j=0;j<25;j++){
      const u=x+rand()*3-1.5,w=z+rand()*3-1.5
      if(offset(u,w)<.8||Math.hypot(u+4,w+2)<1.9)continue
      const foot=new V(u,ground(u,w)-.01,w)
      const top=foot.clone().add(new V(.09*rand(),(pale?.39:.22)+.22*rand(),0))
      limb(bloom,[foot,top],[.004,.002],3,0x859440)
      for(let k=0;k<5;k++){
        const a=tau*k/5,d=pale?.042:.021,b=bloom.p.length/3
        bloom.point(top,tint)
        bloom.point(top.clone().addScaledVector(radial(a,.29),d),tint)
        bloom.point(top.clone().addScaledVector(radial(a-1.17,.27),d),tint)
        bloom.index.push(b,b+1,b+2)
      }
    }
  }
  bloom.finish(scene,'Meadow flowers')
}

export function meadow(scene,tree){
  land(scene,random(219))
  tree(scene,new V(-4,ground(-4,-2),-2),ground)
  thorn(scene,random(284))
  grasses(scene,random(81))
}
