import * as T from 'three'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {tree} from '../../landscape/trees.js'

// Historic England register, St Sepulchre's Cemetery. The 25-inch
// survey retains the mortuary chapel. Grave positions are indicative.
export function sepulchre(s){
  const stone='#b3a284',dress='#dac9a7',slate='#4b5051',iron='#343631'
  const pair=[-1,1]
  function range(x,z,w,d,h,r,yaw){
    const f=placed(s.level(x,z),x,z,yaw,0)
    masonry(f,0,h/2-.43,0,w,h+.86,d,stone)
    f.block(0,0,w,d)
    f.gable(0,h,0,w,r,d,stone)
    for(const k of pair){
      f.box(0,h+r/2,k*d/4,w+.26,.147,Math.hypot(r,d/2)+.31,slate,0,0,k*Math.atan2(2*r,d))
      for(const j of [-1,0,1]){
        const a=j*w*.308
        f.box(a,h*.57,k*d/2,.91,h*.522,.126,iron)
        f.box(a,h*.57,k*d/2,.091,h*.55,.29,dress)
        f.box(a,h*.294,k*d/2,1.19,.14,.41,dress)
        for(const t of pair)f.beam(a+t*.51,h*.83,k*d/2,a,h*.83+.61,k*d/2,.13,dress)
      }
      for(const j of pair)f.box(j*(w/2-.21),h*.45,k*d/2,.47,h*.97,.85,dress)
    }
    return f
  }
  const chapel=range(-473.6,-696.5,12.1,6.3,5,3.81,.536)
  chapel.box(-6.12,1.55,0,.22,3.26,1.68,'#563929')
  chapel.box(-6.03,9.12,0,.18,1.83,.186,dress)
  chapel.box(-6.03,9.5,0,.18,.18,1.15,dress)
  const g=placed(s.level(-427.7,-685.6),-427.7,-685.6,-1.036,0)
  for(const k of pair){
    masonry(g,k*2.32,1.48,0,1.21,4.56,4.51,stone)
    g.block(k*2.32,0,1.21,4.51)
    for(const t of pair){
      g.box(k*2.38,1.8,t*2.26,.71,4.1,.52,dress)
      g.beam(k*1.75,2.82,t*2.28,0,4.26,t*2.28,.28,dress)
    }
  }
  const soffit=new T.Shape()
  soffit.moveTo(-2.9,3.73)
  for(const [x,y] of [[-1.72,3.73],[-1.72,2.82],[0,4.26],[1.72,2.82],[1.72,3.73],[2.9,3.73],[2.9,5.32],[-2.9,5.32]])soffit.lineTo(x,y)
  soffit.closePath()
  const vault=new T.ExtrudeGeometry(soffit,{depth:4.52,bevelEnabled:false}).translate(0,0,-2.26)
  const arch=new T.Mesh(vault,new T.MeshLambertMaterial({color:stone}))
  arch.castShadow=arch.receiveShadow=true
  g.add(arch)
  g.gable(0,5.32,0,4.52,2.91,5.89,stone,Math.PI/2)
  for(const k of pair){
    g.box(k*1.47,6.77,0,4.78,.16,4.32,slate,Math.PI/2,0,k*.78)
    g.box(0,5.94,k*2.32,.66,1.18,.18,iron)
  }
  const lodge=range(-431,-691.6,7.19,6.42,5.54,3.46,-1.036)
  lodge.box(-2.6,8.19,.18,.91,3.45,1.23,stone)
  function line(w,...points){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],l=Math.hypot(X-x,Z-z)
      const f=placed(s,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
      if(w)f.box(0,.041,0,l+.49,.087,w,'#b6a588')
      else{
        f.box(0,.74,0,l,1.94,.32,stone)
        f.box(0,1.74,0,l,.19,.43,dress)
        f.obstacle(0,0,l,.32)
      }
    }
  }
  line(3.04,[-380,-714],[-427.7,-685.6],[-469,-686],[-476,-688],[-488,-706],[-554,-668],[-533,-638])
  line(1.94,[-476,-688],[-543,-651])
  line(0,[-425,-683],[-420,-677],[-547,-601],[-555,-669],[-556,-691],[-467,-741],[-431,-689])
  for(let j=0;j<6;j++)for(const k of pair)tree(s,...g.point(3.22*k,-6-j*6.46),7+j%4)
  for(let j=0;j<8;j++)tree(s,-486-8.66*j,-690+5.04*j,5+j%3)
  const garden=placed(s,-495,-680,.529,0)
  for(const z of [-21,-17,-13,11,15,19,23,27,31])for(let i=-13;i<=8;i++){
    if((i+z)%7===0||z<0&&i>2||z>0&&i>5&&z<20)continue
    const x=3.27*i,h=.84+.083*((i+30)%6)
    garden.box(x,h/2,z,.69,h,.16,i%3?stone:dress)
    garden.box(x,.108,z,.86,.31,.42,stone)
    if(i%5===0){
      garden.box(x,h+.4,z,.137,.93,.141,dress)
      garden.box(x,h+.53,z,.6,.13,.14,dress)
    }else garden.cyl(x,h,z,.344,.344,.16,stone,10,0,Math.PI/2)
  }
}
