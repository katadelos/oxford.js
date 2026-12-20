import * as T from 'three'
import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'

// Waterhouse's debating chamber, HE 1047115. Ridge, porch and clipped corners
// from the OS plan, EA surface profile and Google Earth. Gallery arrangement
// follows surviving joinery; colours, movable furnishings and lights inferred.
export function unionChamber(s){
  const m=placed(s.level(196.5,200.5),196.5,200.5,.296,.16)
  const pi=Math.PI, D=[-1,1]
  const brick='#984a39',clay='#d6b88e',tile='#694741',pale='#e8c89c',glass='#303333'
  const plaster='#9e382c',oak='#653922',walnut='#43291b',leather='#79372d',brass='#bb8942'
  const perimeter=[[-9,6.5],[9,6.5],[11.5,4],[11.5,-4],[9,-6.5],[-9,-6.5],[-11.5,-4],[-11.5,4]]
  const luminous=new T.MeshBasicMaterial({color:'#f6deac'})
  function glow(f,x,y,z,r){
    const lamp=new T.Mesh(new T.SphereGeometry(r,8,6),luminous)
    lamp.position.set(x,y,z)
    f.add(lamp)
  }
  // Model both skins of each wall. Front is +z in the local wall frame.
  function window(f,u,y,w,h,n,inside){
    const face=inside?-.51:.018,d=inside?-1:1,trim=inside?walnut:clay
    f.box(u,y,face,w+.35,h+.31,.18,inside?pale:trim)
    f.box(u,y,face+d*.112,w,h,.1,inside?'#bac1bd':glass)
    for(let j=1;j<n;j++)f.box(u+w*(j/n-.5),y,face+d*.196,.109,h,.15,trim)
    f.box(u,y+h*.129,face+d*.203,w,.13,.164,trim)
    f.box(u,y-h/2-.13,face+d*.103,w+.54,.16,.36,trim)
    if(inside){
      for(let i=0;i<n;i++){
        const p=u+w*((i+.5)/n-.5)
        f.box(p,y,face-.175,.034,h,.027,'#676960')
        for(let k=-2;k<=2;k++)f.box(p,y+k*h*.155,face-.171,w/n,.033,.03,'#676960')
      }
      for(let k=0;k<=8;k++){
        const t=(k/8-.5)*2
        f.box(u+t*w*.49,y+h/2+.08+.19*(1-t*t),face-.108,w/8+.03,.19,.21,walnut,0,-t*.38/w)
      }
    }else{
      for(const d of D)f.box(u+d*w*.5,y,face+.14,.13,h+.27,.27,clay)
      f.box(u,y+h/2+.12,face+.13,w+.4,.18,.24,pale)
    }
  }
  function wall(A,B,style){
    const [x,z]=A,[X,Z]=B,w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const f=placed(m,(x+X)/2,(z+Z)/2,a,0)
    const porch=style==='entrance',height=10.3
    function panel(u,width,bottom,top){
      masonry(f,u,(bottom+top)/2,-.22,width,top-bottom,.44,brick,0,'brick')
      const low=Math.max(0,bottom)
      f.box(u,(low+top)/2,-.455,width,top-low,.06,plaster)
      if(bottom<=0){
        f.block(u,-.22,width,.44,false)
        f.box(u,.73,-.51,width,1.46,.127,oak)
        f.box(u,.1,-.06,width,.38,.35,'#8b6653')
        for(const y of [.15,1.43])f.box(u,y,-.591,width,.124,.155,walnut)
        for(let j=.26;j<width;j+=.56)f.box(u-width/2+j,.79,-.586,.067,1.24,.089,walnut)
      }
    }
    if(porch){
      const gap=2.46
      for(const k of D)panel(k*(w+gap)/4,(w-gap)/2,-.71,height)
      panel(0,gap,3.29,height)
      for(const k of D)f.box(k*1.23,1.64,-.34,.16,3.28,.74,walnut)
      f.box(0,3.27,-.34,2.64,.18,.74,walnut)
    }else panel(0,w,-.71,height)
    for(const [y,d,c] of [[5.19,.13,clay],[6.23,.18,clay],[9.91,.34,clay],[10.09,.53,pale],[10.26,.74,walnut]])
      f.box(0,y,.018,w+d*.35,.151,d,c)
    const bays=style==='south'?[-4.02,0,4.02]:style==='end'?[-1.87,1.87]:porch?[-6.31,6.37]:[0]
    for(const u of bays){
      const n=style==='end'?3:style==='corner'?1:2
      for(const inside of [true,false]){
        window(f,u,8.07,n*.706,2.91,n,inside)
        if(style!=='south')window(f,u,3.25,n*.706,2.99,n,inside)
      }
      const count=n*3
      for(let j=0;j<count;j++){
        const p=u+(j+.5-count/2)*.275
        f.box(p,5.69,.063,.254,.74,.102,clay)
        f.box(p,5.69,.126,.162,.168,.086,'#a57655',0,pi/4)
      }
    }
    // Timber gallery with closely spaced turned balusters and curved brackets.
    const l=w-1.35
    f.box(0,5.04,-1.09,w-.84,.31,1.49,walnut)
    f.box(0,5.02,-1.83,l,.44,.18,oak)
    for(const y of [4.83,5.26,6.14])f.box(0,y,-1.87,l+.06,.079,.174,walnut)
    f.box(0,6.23,-1.87,l,.055,.079,brass)
    for(let i=0;i<Math.floor(l/.28);i++){
      const u=-l/2+.14+i*.28
      f.box(u,5.7,-1.86,.064,.91,.067,oak)
    }
    for(const u of D.map(d=>d*w*.27)){
      f.beam(u,3.73,-.56,u,4.83,-1.75,.16,walnut)
      f.box(u,4.34,-.71,.24,1.08,.32,walnut)
      f.box(u,3.7,-.67,.26,.24,.38,pale)
      f.box(u,8.1,-.68,.071,.42,.39,brass)
      glow(f,u,8.36,-.87,.126)
    }
    return f
  }
  const styles=['south','corner','end','corner','entrance','corner','end','corner']
  for(let i=0;i<8;i++)wall(perimeter[i],perimeter[(i+1)%8],styles[i])
  m.footprint(0,0,22.8,12.85)
  // Floors stop at the bevelled wall faces.
  for(let i=-18;i<=18;i++){
    const z=i*.345
    m.box(0,-.098,z,22.78-2*Math.max(0,Math.abs(z)-3.85),.196,.345,['#ae855e','#b88b61','#ba9169'][(i+18)%3])
  }

  // Hipped roof with a short ridge. The lining follows the outer tiles.
  const facets=[]
  for(let i=0;i<8;i++){
    const [x,z]=perimeter[i],[X,Z]=perimeter[(i+1)%8]
    const p=[x*1.035,10.32,z*1.057],q=[X*1.035,10.32,Z*1.057]
    const t=[Math.sign(x)*6.34,17.88,0],u=[Math.sign(X)*6.34,17.88,0]
    facets.push(...p,...q,...t)
    if(x*X<0)facets.push(...q,...u,...t)
    m.beam(...p,...t,.154,tile)
    m.beam(x,10.02,z,...t,.21,walnut)
  }
  function skin(col,offset){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(facets,3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}))
    mesh.position.y=offset;mesh.castShadow=mesh.receiveShadow=true
    m.add(mesh)
  }
  skin(tile,0)
  skin('#d5b182',-.26)
  m.box(0,17.91,0,12.94,.224,.276,'#a66e47')
  for(const u of [-6,-3,0,3,6]){
    m.box(u,10.13,0,.27,.29,12.8,walnut)
    for(const k of D){
      m.beam(u,10,k*6.23,u,17.37,0,.29,walnut)
      m.beam(u,8.94,k*5.98,u,10.19,k*4.43,.22,walnut)
      m.beam(u,10.19,k*4.43,u,12.73,k*3.89,.18,oak)
    }
  }

  // Opposing banks leave a broad central floor and a transverse entry aisle.
  for(const d of D)for(const side of D)for(let row=0;row<4;row++){
    const x=side*4.21,z=d*(2.12+.991*row),len=5.86
    m.block(x,z,len,.63,false)
    m.box(x,.423,z,len,.116,.52,oak)
    m.box(x,.524,z,len-.13,.115,.49,leather)
    m.box(x,.834,z+d*.263,len,.536,.119,leather,0,0,d*.12)
    m.box(x,1.115,z+d*.295,len,.081,.15,walnut)
    for(const u of [-2.87,-1.01,1.01,2.87]){
      m.box(x+u,.53,z+d*.233,.084,1.06,.14,oak)
      m.box(x+u,.198,z-d*.187,.125,.41,.134,oak)
      m.box(x+u,.08,z,.165,.15,.71,oak)
    }
  }
  // Raised president's chair and the central desk with paired dispatch boxes.
  m.box(-9.36,.132,0,3.42,.264,6.21,oak)
  m.box(-9.69,.98,0,.73,.13,1.03,leather)
  m.box(-10,1.59,0,.15,1.5,1.13,leather)
  for(const d of D){
    m.box(-10,1.48,d*.569,.13,2.36,.139,oak)
    m.ball(-10,2.71,d*.569,.105,.13,.105,walnut)
    m.box(-9.65,1.31,d*.559,.78,.096,.123,walnut)
  }
  m.block(-9.69,0,1.1,1.33,false)
  m.box(-5.21,.907,0,3.57,.143,1.47,oak)
  m.block(-5.21,0,3.57,1.47,false)
  for(const d of D){
    for(const k of D){
      const x=-5.21+d*1.55,z=k*.561
      m.cyl(x,.43,z,.071,.055,.86,walnut)
      m.ball(x,.61,z,.115,.128,.115,oak)
    }
    m.box(-5.39,1.11,d*.43,1.08,.31,.49,walnut)
    m.box(-5.39,1.281,d*.43,1.12,.057,.526,oak)
    m.box(-4.83,1.124,d*.43,.038,.132,.127,brass)
  }

  // Projecting entrance, cross-gabled over the side doorway. The western
  // stair turret has a lower, faceted cap and paired chimney shafts.
  const porch=placed(m,0,-10.67,pi,0)
  masonry(porch,0,4.81,0,7.2,10.58,.42,brick,0,'brick')
  porch.block(0,0,7.2,.42)
  m.box(0,-.096,-8.42,7.24,.192,4.73,'#aa9476')
  m.box(0,4.59,-8.4,7.1,.21,4.27,oak)
  m.gable(0,10,-8.45,4.73,4.33,7.13,brick,pi/2)
  for(const k of D){
    m.box(k*1.78,12.19,-8.46,5.91,.22,5.04,tile,0,-k*.884)
    porch.beam(k*3.61,10.03,.36,0,14.42,.36,.199,clay)
  }
  window(porch,0,7.64,2.51,2.91,3,false)
  window(porch,0,2.83,2.51,2.75,3,false)
  porch.box(0,5.16,.24,7.24,.41,.23,clay)
  porch.box(0,10.85,.25,1.97,.46,.19,clay)
  const gate=placed(m,3.48,-8.59,pi/2,0)
  masonry(gate,0,6.75,0,4.25,6.62,.41,brick,0,'brick')
  window(gate,0,7.72,1.41,2.78,2,false)
  for(const k of D){
    masonry(gate,k*1.62,1.38,0,1.01,4.12,.41,brick,0,'brick')
    gate.block(k*1.62,0,1.01,.41)
    gate.box(k*1.16,1.27,.198,.235,2.54,.38,clay)
    gate.box(k*1.16,2.48,.214,.398,.23,.49,pale)
    gate.box(k*1.06,1.24,-1.19,.106,2.47,1.84,oak)
    for(const y of [.64,1.83])gate.box(k*1.001,y,-1.19,.043,.89,1.44,walnut)
  }
  for(let i=0;i<16;i++){
    const t=pi*i/16,r=t+pi/16
    gate.beam(1.15*Math.cos(t),2.49+1.15*Math.sin(t),.24,1.15*Math.cos(r),2.49+1.15*Math.sin(r),.24,.22,clay)
  }
  m.box(3.84,.049,-8.59,.68,.094,2.51,clay)
  glow(m,0,3.86,-8.45,.21)
  masonry(m,-3.47,4.71,-8.66,.43,10.53,4.46,brick,0,'brick')
  m.block(-3.47,-8.66,.43,4.46)
  const turret=[[-8,-6.23],[-8,-9.54],[-6.82,-10.98],[-4.66,-10.98],[-3.49,-9.54],[-3.49,-6.23]]
  for(let i=0;i<4;i++){
    const [x,z]=turret[i+1],[X,Z]=turret[i]
    const w=Math.hypot(X-x,Z-z),f=placed(m,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),0)
    masonry(f,0,3.93,0,w+.07,8.77,.38,brick,0,'brick')
    f.block(0,0,w,.38)
    for(const y of [5.39,8.12])f.box(0,y,.19,w+.29,.21,.25,clay)
    window(f,0,6.69,w*.63,1.31,w>2?2:1,false)
  }
  m.cyl(-5.68,10.09,-8.38,.04,3.56,3.87,tile,8)
  m.box(-5.68,12.18,-8.38,.091,1.11,.092,brass)
  for(const d of D){
    m.box(-6.81+d*.36,12.09,-5.4,.65,6.44,.84,brick)
    m.box(-6.81+d*.36,15.21,-5.4,.75,.31,1.03,clay)
    m.cyl(-6.81+d*.36,15.6,-5.4,.236,.284,.68,'#a05e43',8)
  }
}
