import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {face,opening,pitch,door,stack} from '../districts/central/highSouthStone.js'

// Deane and Woodward's University Museum, with the 1880s Pitt Rivers
// extension. West front and iron roofs measured on the EA ridge profile.
// Museum precinct c.1914. Earth at 500,-438 (plan, 190:33 and 55:27),
// EA 1m DSM minus DTM. Frith 1922 west front for the north turret,
// upper gable lights, tower vents and ridge guard.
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
  // Projecting circular stair behind the north gable.
  m.cyl(-30.35,5.83,-6.3,3.56,3.69,13.9,shadow,20)
  for(const y of [.75,6.94,10.71,12.52])m.cyl(-30.35,y,-6.3,3.77,3.77,.24,cream,20)
  m.cyl(-30.35,17.38,-6.3,.11,3.93,9.53,slate,20)
  m.cyl(-30.35,22.32,-6.3,.061,.133,1.15,lead)
  for(let j=0;j<6;j++){
    const u=face(face(m,-30.35,-6.3,-pi*j/5),0,3.48)
    for(const k of D)lancet(u,k*.61,7.36,.45,2.39,.084)
    arch(u,0,9.06,1.28,1.71,.18,.175,pale)
  }
  for(const k of D){
    const g=face(m,k*25.97,0)
    g.gable(0,12.27,-2.89,5.78,7.34,7.68,ash,pi/2)
    for(const j of D){
      g.beam(j*3.97,12.2,.25,0,19.84,.25,.213,cream)
      g.box(j*1.92,15.94,-2.94,8.43,.17,6.13,slate,0,-j*1.089)
    }
    roundel(g,0,14.81,1.07,.21)
    g.cyl(0,19.96,0,.079,.241,.996,pale,8)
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
  // Paired ranks of projecting vents below the ridge crest.
  for(const k of D){
    for(let j=1;j<=4;j++){
      const d=j*1.98,r=(6.24-6.13*d/11.43)*Math.SQRT1_2
      tower.box(k*r,26.61-11.43/2+d,-5.18+r,.33,.32,.34,pale)
    }
    tower.cyl(k*.7,32.52,-5.18,.059,.088,1.41,lead,8)
  }
  tower.box(0,32.14,-5.18,1.61,.16,.17,lead)
  for(let j=-3;j<=3;j++)tower.box(j*.207,32.42,-5.18,.092,.66,.15,lead)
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
  // JOJ 17 Oct 1885 6a,b, 100 by 67 feet. Oxford Estates, Pitt
  // Rivers Conservation Plan (May 2012) pp.17,27,32,54 and 73.
  // The seven-bay iron roof retained its glass until the 1970s.
  // North arcade and lancet documented; glazing divisions inferred.
  const yellow='#bf9e69',ochre='#a58055'
  const pitt=face(m,-2.33,-76.01,pi/2)
  const w=30.48,d=22.34,e=12.19,rise=6.22
  masonry(pitt,0,e/2-.63,0,w,e+1.26,d,yellow,0,'brick')
  pitt.block(0,0,w,d)
  const slope=Math.atan2(rise,d/2),span=Math.hypot(rise,d/2)
  for(const k of D){
    const end=face(pitt,k*w/2,0,k*pi/2)
    end.gable(0,e,-.16,.32,rise+.24,d,yellow,pi/2)
    for(const j of D)end.beam(j*(d/2+.06),e,.11,0,e+rise+.31,.11,.235,pale)
    for(let j=-3;j<=3;j++)lancet(end,j*1.57,12.45,.615,4.26-Math.abs(j)*.84,.16)
    const roof=face(pitt,0,0,k>0?0:pi)
    function strip(t,a,b,x,width,col,lift=0){
      roof.box(x,e+rise*(1-t)+lift,d*t/2,width,a,b,col,0,0,slope)
    }
    strip(.125,.146,.25*span,0,w,slate)
    strip(.56,.146,.62*span,0,w,'#789299')
    strip(.94,.146,.14*span+.09,0,w,slate)
    for(let j=-21;j<=21;j++)strip(.56,.079,.62*span,w*j/42,.063,lead,.112)
    for(let j=0;j<=4;j++)strip(.25+.155*j,.11,.099,0,w,lead,.117)
    const side=face(roof,0,d/2)
    for(let j=0;j<=7;j++){
      const x=w*(j/7-.5)
      side.box(x,5.63,.1,.58,12.6,.52,yellow)
      if(!j)continue
      const u=x-w/14
      arch(side,u,9.12,1.92,2.14,.178,.31,ochre)
      if(k<0&&j===1){
        lancet(side,u,.11,1.49,4.96,.09,true)
        side.box(u,1.87,.21,2.91,3.81,.11,dark)
        side.box(u,1.88,.29,.083,3.71,.07,lead)
      }
    }
    for(let j=0;j<69;j++)side.box((j-34)*.435,11.66,.22,.215,.4,.38,yellow)
    side.box(0,11.97,.19,w,.24,.54,ochre)
    stack(side,w/2-.38,13.17,-.23,2,yellow)
  }
  pitt.box(0,18.45,0,w+.3,.19,.33,lead)
  // Moore's 1891–93 Anatomy Building. OS north plate, rounded
  // north-east stair and short return. Rebuilt 1954–56. Window
  // rhythm and slate colour on this lost range are interpretive.
  const anatomy=face(m,-2.21,-96.86)
  masonry(anatomy,0,5.57,0,22.4,12.7,11.27,pale,0,'ashlar')
  anatomy.block(0,0,22.4,11.27)
  pitch(anatomy,0,11.89,0,22.4,11.27,3.79,slate,pale)
  anatomy.cyl(-10.91,5.86,-2.33,3.54,3.54,13.21,pale,16)
  anatomy.cyl(-10.91,15.23,-2.33,.071,3.8,5.68,slate,16)
  anatomy.block(-11.93,-2.33,4.91,5.63)
  for(let j=-2;j<=2;j++){
    const turret=face(face(anatomy,-10.91,-2.33,-pi/2+j*.514),0,3.46)
    for(const h of [2.03,6.09,10.08])opening(turret,0,h,.78,1.89,1)
  }
  const g=face(anatomy,0,-5.64,pi)
  for(let j=-3;j<=3;j++){
    for(const y of [2,5.99,9.99]){
      if(!j&&y===2)door(g,0,1.64,3.15)
      else opening(g,j*2.79,y,1.82,2.62,3)
    }
  }
  for(const k of D){
    const side=face(anatomy,k*11.2,0,k*pi/2)
    for(const y of [4,8,11.85]){
      side.box(0,y,.08,11.48,.22,.32,cream)
      if(k>0)for(let j=-1;j<=1;j++)opening(side,j*3.15,y-2,1.86,2.61,3)
      g.box(0,y,.08,22.65,.22,.32,cream)
    }
    for(let j=-3;j<=3;j++)if(j*k>0)g.box(j*2.79+k*1.39,5.96,.123,.26,11.69,.36,ash)
  }
}
