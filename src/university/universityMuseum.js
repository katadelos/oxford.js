import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'

// Deane and Woodward's University Museum, with the 1880s Pitt Rivers
// extension. West front and iron roofs measured on the EA ridge profile.
// The 1901–03 library wing on the OS sheet is outside the reconstruction.
export function universityMuseum(s){
  const m=placed(s.level(448,-416),448,-416,-1.208,0)
  const pi=Math.PI,D=[-1,1],ash='#cba874',cream='#e7d1a4',pale='#d9bb86',shadow='#9d7f58'
  const slate='#53535a',red='#944635',dark='#453527',glass='#304047',lead='#605c54'
  function arch(f,x,y,r,h,v,t,c,bands=false){
    for(const k of D){
      for(let j=0;j<9;j++){
        const a=j*pi/18,A=(j+1)*pi/18
        const X=u=>x+k*r*Math.cos(u),Y=u=>y+h*(Math.sin(u)*.58+.42*(1-Math.cos(u)))
        f.beam(X(a),Y(a),v,X(A),Y(A),v,t,bands&&j%2===0?red:c)
      }
    }
  }
  function lancet(f,x,base,r,h,v,door=false){
    const y=base+h-r*1.36,b=f.box
    b(x,(base+y)/2,v,r*2,y-base,.132,door?dark:glass)
    f.gable(x,y,v,.136,r*1.36,2*r,door?dark:glass,pi/2)
    arch(f,x,y,r,r*1.36,v+.09,.098,cream)
    for(const k of D){
      f.cyl(x+k*r,(base+y)/2,v+.101,.062,.083,y-base,shadow,7)
      for(const Y of [base,y])f.cyl(x+k*r,Y,v+.11,.114,.12,.162,cream,8)
    }
    if(!door){
      b(x,base+h*.43,v+.083,r*2,.062,.043,lead)
      b(x,base+h*.39,v+.088,.043,h*.78,.048,lead)
    }
    b(x,base,v+.09,2*r+.34,.134,.33,pale)
  }
  function roundel(f,x,y,r,v){
    f.cyl(x,y,v,r,r,.12,cream,16,0,pi/2)
    f.cyl(x,y,v+.075,r*.77,r*.77,.09,glass,16,0,pi/2)
    for(let j=0;j<6;j++)f.beam(x,y,v+.138,x+r*.8*Math.cos(j*pi/3),y+r*.8*Math.sin(j*pi/3),v+.138,.046,pale)
  }
  function range(f,w,d,h,r,col=ash,c=slate){
    masonry(f,0,h/2-.52,0,w,h+1.04,d,col,0,'ashlar')
    f.block(0,0,w,d)
    for(const k of D){
      f.gable(k*(w/2-.14),h,0,.29,r,d,col)
      f.box(0,h+r/2,k*d/4,w+.22,.179,Math.hypot(d/2,r)+.33,c,0,0,k*Math.atan2(2*r,d))
      f.box(0,h-.16,k*d/2,w+.21,.29,.47,pale)
    }
    f.box(0,h+r,0,w+.44,.197,.21,lead)
  }
  range(placed(m,0,-5.98,0,0),59.62,11.96,12.26,7.36)
  for(const y of [.8,2.03,7.03,12.11])m.box(0,y,.056,59.8,.19,.56,y===7.03?red:pale)
  for(const k of D){
    for(let j=0;j<6;j++){
      const x=k*(6.16+j*4.28)
      for(const t of D){
        if(j!==3||t<0)lancet(m,x+t*.7,2.28,.57,3.24,.097)
        lancet(m,x+t*.54,7.28,.48,2.55,.105)
      }
      arch(m,x,8.86,1.46,2.08,.21,.23,cream)
      arch(m,x,8.86,1.64,2.33,.16,.14,shadow,true)
      roundel(m,x,10,.344,.19)
      roundel(m,x+k*2.05,10.48,.231,.14)
      for(const t of D){
        m.cyl(x+t*1.41,8,.193,.11,.12,1.68,dark,10)
        m.cyl(x+t*1.41,8.92,.188,.218,.136,.33,cream,10)
      }
      // Dormer cheeks meet the main pitch. The lower glazing is
      // recessed behind the bargeboards.
      m.gable(x,12.28,-1.89,2.94,2.89,3.31,lead,pi/2)
      m.gable(x,12.34,-.39,.14,2.48,2.83,glass,pi/2)
      for(const t of D)m.box(x+t*.85,13.72,-1.93,3.57,.149,3.24,slate,0,-t*1.052)
      m.box(x,13.45,-.26,.11,2.23,.12,pale)
      m.box(x,13.13,-.25,1.99,.088,.11,pale)
      m.gable(x,16.85,-4.15,.81,.74,1.02,shadow,pi/2)
    }
    const end=placed(m,k*29.81,-5.98,k*pi/2,0)
    for(const x of [-3.23,0,3.23])for(const y of [2.16,7.09])lancet(end,x,y,.93,3.89,.06)
    roundel(end,0,14.09,1.29,.16)
  }
  const tower=placed(m,0,1.56,0,0)
  masonry(tower,0,10.14,-5.19,8.16,21.55,10.38,pale,0,'ashlar')
  tower.block(0,-5.19,8.16,10.38)
  for(const y of [.75,6.97,13.32,19.53,20.45])tower.box(0,y,-5.19,8.64,.24,10.8,shadow)
  tower.cyl(0,26.61,-5.18,.11,6.24,11.43,slate,4,0,0,pi/4)
  // Lead skirt bridges the rectangular belfry to the pyramidal cap.
  tower.box(0,20.91,-5.19,8.97,.32,10.84,slate)
  tower.cyl(0,32.86,-5.19,.034,.093,1.71,lead)
  for(const k of D){
    tower.box(k*3.61,10.15,.046,.48,20.86,.43,cream)
    for(let j=0;j<4;j++)tower.cyl(k*2.91,2.09,.16+j*.163,.149,.178,4.26,j%2?cream:red)
  }
  lancet(tower,0,.09,2.02,5.95,.062,true)
  for(let j=-8;j<=8;j++)tower.box(j*.221,1.71,.143,.03,3.28,.052,lead)
  for(const y of [1.1,2.51])for(const k of D)tower.box(k*1.17,y,.178,1.42,.083,.068,lead)
  for(let j=0;j<4;j++)arch(tower,0,3.21,2.16+j*.212,2.87+j*.159,.21+j*.159,.217,j%2?shadow:cream)
  for(const j of [-1,0,1])lancet(tower,j*1.21,7.31,.52,2.74,.094)
  for(const y of [9.68,15.98]){
    arch(tower,0,y,2.53,3.08,.22,.25,cream,true)
    roundel(tower,0,y+1.19,.68,.22)
  }
  for(const k of D)lancet(tower,k*.67,13.67,.613,3.05,.139)
  for(let j=-8;j<=8;j++)tower.box(j*.474,20.09,.21,.18,.52,.29,cream)
  // Glazed court, transverse wings and Pitt Rivers galleries.
  for(const k of D){
    const side=placed(m,k*25.97,-34.19,pi/2,0)
    range(side,44.46,8.03,13.24,k<0?6.32:4.08)
    const edge=placed(side,0,k*4.02,k>0?0:pi,0)
    for(let i=-5;i<=5;i++)for(const y of [2.32,7.45])for(const j of D)lancet(edge,i*3.84+j*.62,y,.52,3.28,.087)
  }
  for(const j of [-1,0,1]){
    const f=placed(m,j*14.52,-32.5,pi/2,0)
    range(f,40.91,14.52,11.45,j?4.74:7.41,shadow,'#819095')
    for(let i=-10;i<=10;i++)for(const k of D){
      const r=j?4.74:7.41
      f.box(i*1.99,11.57+r/2,k*3.63,.092,.102,Math.hypot(7.26,r),lead,0,0,k*Math.atan2(r,7.26))
    }
  }
  range(placed(m,0,-56.1,0,0),44.11,9.38,12.67,3.79)
  range(placed(m,-15.22,-79.56,pi/2,0),37.56,25.08,10.44,5.7,shadow)
  for(const [x,z,h] of [[398,-448,11],[403,-435,9],[414,-409,8.86],[425,-385,11.6],[427,-375,9.1],[440,-389,6.8]])tree(s,x,z,h)
}
