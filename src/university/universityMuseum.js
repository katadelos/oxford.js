import * as T from 'three'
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
  function range(f,w,d,h,r,col=ash,c=slate,towerWidth=0,towerDepth=0){
    function wall(x,z,width,depth){
      masonry(f,x,h/2-.52,z,width,h+1.04,depth,col,0,'ashlar')
      f.block(x,z,width,depth)
    }
    if(towerWidth){
      // OS museum plan. The entrance tower occupies the central bay
      // under the continuous ridge, leaving a shallow bay behind it.
      for(const k of D)wall(k*(w+towerWidth)/4,0,(w-towerWidth)/2,d)
      wall(0,-towerDepth/2,towerWidth,d-towerDepth)
    }else wall(0,0,w,d)
    for(const k of D){
      f.gable(k*(w/2-.14),h,0,.29,r,d,col)
      f.box(0,h+r/2,k*d/4,w+.22,.179,Math.hypot(d/2,r)+.33,c,0,0,k*Math.atan2(2*r,d))
      f.box(0,h-.16,k*d/2,w+.21,.29,.47,pale)
    }
    f.box(0,h+r,0,w+.44,.197,.21,lead)
  }
  // University Parks, "Gardeners restore Museum lawn", photograph labelled
  // c.1909 (SW), and Francis Frith 1922 (NW). The two large gables face
  // across the ends of the building. Six triangular dormers run each way
  // from the porch. Earth 448,-416, 69:4 / 119:17 and EA DTM and DSM
  // give a 20–21 m ridge. The O'Sheas' individual carvings are suggested.
  const stone='#d3bd92',iron='#3f4141',green='#455962'
  function capital(f,x,y,z,r){
    f.cyl(x,y-.128,z,r*1.42,r,.26,stone,8)
    f.box(x,y+.03,z,r*3.29,.108,r*3.18,cream)
    for(const k of D)f.ball(x+k*r*.84,y-.089,z+r*.92,r*.65,.12,r*.58,pale)
  }
  function foil(f,x,y,z,r){
    f.cyl(x,y,z,r,r,.108,shadow,16,0,pi/2)
    f.cyl(x,y,z+.06,r*.89,r*.89,.102,cream,16,0,pi/2)
    for(let i=0;i<4;i++){
      const a=i*pi/2
      f.cyl(x+r*.34*Math.cos(a),y+r*.34*Math.sin(a),z+.139,r*.34,r*.34,.07,iron,9,0,pi/2)
    }
  }
  function light(f,x,base,r,h){
    const spring=base+h-r*1.36
    lancet(f,x,base,r,h,.105)
    arch(f,x,spring,r+.095,r*1.36+.12,.168,.108,shadow)
    for(const k of D)capital(f,x+k*r,spring,.223,.091)
    // Narrow leaded lights within the recessed pair.
    for(let i=1;i<(spring-base)/.6;i++)f.box(x,base+.6*i,.205,2*r,.036,.041,iron)
  }
  function tracery(f,x,spring,r,rise){
    arch(f,x,spring,r,rise,.24,.247,stone)
    arch(f,x,spring,r+.157,rise+.188,.201,.139,shadow)
    arch(f,x,spring,r-.143,rise-.174,.258,.065,cream)
    for(const k of D){
      const u=x+k*r
      f.cyl(u,spring-.89,.217,.098,.115,1.78,dark,9)
      capital(f,u,spring,.213,.145)
      f.box(u,spring-1.78,.18,.31,.216,.341,stone)
    }
    foil(f,x,spring+rise*.43,.165,.249*rise)
  }
  range(face(m,0,-5.98),59.62,11.96,12.26,8.22,stone,slate,8.16,10.38-1.56)
  for(const y of [.78,1.91,6.42,6.69,8.63,12.1])m.box(0,y,.068,59.8,.145,.41,y===6.42?shadow:pale)
  for(const k of D){
    for(let j=0;j<6;j++){
      const x=k*(6.22+j*4.26)
      if(k===1&&j>=4)light(m,x,2.04,.664,3.84)
      else for(const t of D)light(m,x+t*.781,2.04,.567,3.52)
      for(const t of D)light(m,x+t*.701,6.86,.601,2.69)
      tracery(m,x,8.67,1.47,2.58)
      const u=x+k*2.09
      foil(m,u,10.39,.125,.271)
      for(const t of D)m.ball(u+t*.41,10.39,.192,.133,.122,.126,pale)
      for(const t of D)m.ball(u+t*.29,5.48,.115,.105,.137,.121,cream)
      // Dark, flush triangular lights and tapered slate cheeks. The
      // smaller rear row sits just below the ridge on the same pitch.
      m.gable(x,13.38,-1.91,2.11,2.94,3.05,iron,pi/2)
      m.gable(x,13.46,-.842,.065,2.67,2.85,green,pi/2)
      for(const t of D){
        m.box(x+t*.772,14.846,-1.899,3.39,.121,2.224,slate,0,-t*1.088)
        m.beam(x,16.35,-.71,x+t*1.589,13.32,-.71,.121,lead)
      }
      m.box(x,14.82,-.73,.117,2.91,.122,lead)
      for(let i=0;i<5;i++)m.box(x,13.58+i*.483,-.761,2.78-.519*i,.058,.092,lead)
      for(const t of D){
        const u=x+t*1.047
        m.gable(u,17.11,-3.94,1.08,1.06,.921,lead,pi/2)
        m.gable(u,17.12,-3.39,.062,.83,.674,iron,pi/2)
      }
    }
    for(const x of [4.28,29.51]){
      m.cyl(k*x,6.08,.248,.083,.083,12.32,lead,8)
      for(const y of [1.91,6.67,10.74])m.cyl(k*x,y,.248,.122,.13,.159,iron,8)
    }
    const end=face(m,k*29.81,-5.98,k*pi/2)
    for(const y of [1.91,6.42,6.69,8.63])end.box(0,y,.077,12.08,.16,.41,pale)
    for(const t of D){
      end.beam(t*6.126,12.15,.13,0,20.79,.13,.253,cream)
      for(const v of D)light(end,t*2.32+v*.749,6.83,.635,5.12)
      tracery(end,t*2.32,11.07,1.79,2.18)
      for(const v of D)light(end,t*3.77+v*.666,1.32,.531,2.78)
    }
    roundel(end,0,14.95,1.47,.172)
    for(let i=0;i<6;i++)foil(end,.91*Math.cos(i*pi/3),14.95+.91*Math.sin(i*pi/3),.334,.374)
    foil(end,0,14.95,.342,.502)
    foil(end,0,18.52,.19,.426)
    end.cyl(0,20.72,0,.218,.292,.841,pale,8)
    // Both stair caps appear in the opposing photographs. The lower
    // storeys are partly obscured by later extensions in aerial views.
    const stair=face(m,k*30.36,-11.93,k*pi/2)
    const r=3.57
    stair.cyl(0,5.74,0,r,r,13.89,stone,8,0,0,pi/8)
    stair.block(0,0,6.38,6.38)
    for(const y of [.78,6.42,12.57])stair.cyl(0,y,0,r+.18,r+.18,.242,cream,8,0,0,pi/8)
    stair.cyl(0,17.53,0,.083,r+.34,9.74,slate,8,0,0,pi/8)
    stair.cyl(0,22.54,0,.032,.11,1.19,lead,8)
    for(const j of [-1,0,1]){
      const f=face(face(stair,0,0,j*pi/4),0,r*Math.cos(pi/8))
      light(f,0,6.72,.924,5.26)
      for(const t of D)light(f,t*.536,2.11,.418,2.84)
    }
  }

  // The entrance projects from the west range. Set the oak leaves back
  // inside the portal, with successive orders springing on paired shafts.
  const tower=face(m,0,1.56)
  masonry(tower,0,10.34,-5.19,8.16,22.44,10.38,pale,0,'ashlar')
  tower.block(0,-5.19,8.16,10.38)
  for(const y of [6.63,13.55,20.84,21.47])tower.box(0,y,-5.19,8.64,.214,10.8,shadow)
  for(const k of D){
    tower.box(k*3.728,10.66,.091,.613,21.42,.427,stone)
    tower.box(k*3.579,3.04,.28,1.024,7.01,.798,cream)
    tower.obstacle(k*3.57,.31,1.1,.69)
  }
  lancet(tower,0,.22,2.03,5.93,.072,true)
  for(let j=-8;j<=8;j++)tower.box(j*.221,1.77,.178,.026,3.07,.045,'#32281f')
  for(const y of [1.1,2.51])for(const k of D){
    tower.box(k*1.13,y,.211,1.71,.078,.069,iron)
    tower.ball(k*.402,y,.269,.107,.103,.055,lead)
  }
  tower.box(0,1.74,.202,.077,3.11,.068,iron)
  for(let j=0;j<4;j++){
    const r=2.065+j*.267,v=.251+j*.188
    arch(tower,0,3.412,r,2.676+j*.234,v,.284,j%2?cream:stone)
    for(const k of D){
      tower.cyl(k*r,1.72,v,.147,.159,3.48,j%2?cream:shadow,9)
      tower.box(k*r,.43,v,.432,.83,.448,stone)
      capital(tower,k*r,3.41,v,.156)
    }
  }
  for(let i=0;i<3;i++)tower.box(0,.137-i*.074,.69+i*.398,6.69+.29*i,.194,.893,stone)
  for(const j of [-1,0,1])light(tower,j*1.461,6.98,.647,3.15)
  tracery(tower,0,9.05,2.53,3.83)
  for(const k of D)light(tower,k*.939,13.93,.794,4.27)
  tracery(tower,0,16.69,2.321,3.49)
  for(const k of D)for(const y of [11.59,19.72])foil(tower,k*2.477,y,.22,.348)
  for(let j=-9;j<=9;j++)tower.box(j*.447,21.19,.261,.181,.362,.36,stone)

  // The steep cap has a short fore-and-aft ridge. Draw four slate
  // faces to the measured rectangular eaves instead of a square cone.
  const cap=face(tower,0,-5.19)
  cap.box(0,21.73,0,8.87,.31,10.96,lead)
  function hip(f,w,d,y,r,ridge,c){
    const vertices=[],h=y+r
    for(const k of D){
      vertices.push(-w,y,k*d,w,y,k*d,0,h,k*ridge)
      vertices.push(k*w,y,-d,k*w,y,d,0,h,ridge,k*w,y,-d,0,h,ridge,0,h,-ridge)
    }
    const roof=new T.BufferGeometry()
    roof.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    roof.computeVertexNormals()
    const cover=new T.Mesh(roof,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
    cover.castShadow=cover.receiveShadow=true
    f.add(cover)
  }
  const base=21.88,spireRise=12.67
  hip(cap,4.42,5.46,base,spireRise,1.14,slate)
  for(const k of D){
    for(const t of D){
      cap.beam(k*4.42,base,t*5.46,0,base+spireRise,t*1.14,.102,lead)
      for(let i=1;i<=4;i++){
        const f=i/5
        cap.box(k*1.72*(1-f),base+f*spireRise,t*(5.46-4.32*f),.187,.173,.284,pale)
        cap.box(k*4.42*(1-f),base+f*spireRise,t*(2.43-1.41*f),.264,.173,.187,pale)
      }
    }
    cap.cyl(0,34.82,k*1.12,.041,.078,1.47,lead,8)
    cap.ball(0,35.57,k*1.12,.107,.136,.107,lead)
  }
  cap.box(0,34.61,0,.171,.221,2.38,lead)
  cap.box(0,35.04,0,.066,.084,2.27,iron)
  for(let j=-4;j<=4;j++)cap.box(0,34.83,j*.217,.062,.521,.065,iron)
  cap.cyl(-2.13,24.39,-4.38,.338,.456,6.66,stone,10)
  for(const y of [25.25,27.46])cap.cyl(-2.13,y,-4.38,.47,.5,.242,pale,10)
  // Glazed court, transverse wings and Pitt Rivers galleries.
  for(const k of D){
    const side=placed(m,k*25.97,-34.19,pi/2,0)
    range(side,44.46,8.03,13.24,k<0?6.32:4.08)
    const edge=placed(side,0,k*4.02,k>0?0:pi,0)
    for(let i=-5;i<=5;i++)for(const y of [2.32,7.45])for(const j of D)lancet(edge,i*3.84+j*.62,y,.52,3.28,.087)
  }
  // Earth plan: all three iron-and-glass spans return in hips against
  // the two cross ranges. Glazing bars die into the diagonal hip irons.
  for(const j of [-1,0,1]){
    const f=face(m,j*14.52,-32.5),r=j?4.74:7.41
    const y=11.45,w=7.26,d=20.46,ridge=d-w
    f.box(0,y/2-.5,0,w*2,y+1,d*2,shadow)
    f.block(0,0,w*2,d*2)
    hip(f,w,d,y,r,ridge,j?'#798c93':'#87969c')
    f.box(0,y+r,0,.24,.23,ridge*2+.18,lead)
    for(const k of D){
      for(const t of D)f.beam(k*w,y,t*d,0,y+r,t*ridge,.179,lead)
      for(let i=-18;i<=18;i++){
        const z=d*i/19,q=Math.min(1,(d-Math.abs(z))/w)
        f.beam(k*w,y,z,k*w*(1-q),y+r*q,z,.068,iron)
      }
      for(let i=-6;i<=6;i++){
        const x=w*i/7,q=1-Math.abs(x)/w
        f.beam(x,y,k*d,x,y+r*q,k*(d-w*q),.07,iron)
      }
      for(let i=0;i<5;i++){
        const t=i/5,x=w*(1-t),z=d-w*t
        f.box(k*x,y+r*t,0,.105,.15,2*z,lead)
        f.box(0,y+r*t,k*z,2*x,.15,.105,lead)
      }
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
