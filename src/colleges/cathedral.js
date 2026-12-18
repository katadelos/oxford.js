import {tree} from '../landscape/trees.js'
// British National Grid, (451000,206500). EA DSM ridges, Google Earth east/south obliques.
// Profiles and traceries interpret the surviving buildings at pedestrian scale.
export function cathedral(ground){
  let s=ground.level(527,396)
  const limestone='#c5b38e', pale='#dfcfab', shade='#a79476', lead='#777b7b', slate='#525962', glass='#414642', door='#50392b'
  const pi=Math.PI, signs=[-1,1]
  function frame(x,z,a=0){
    const c=Math.cos(a),d=Math.sin(a)
    const X=(u,v)=>x+c*u+d*v,Z=(u,v)=>z-d*u+c*v
    function b(u,y,v,w,h,l,col=limestone,pitch=0,roll=0){s.box(X(u,v),y,Z(u,v),w,h,l,col,a,roll,pitch)}
    function rod(u,y,v,r,t,h,col=pale,n=10){s.cyl(X(u,v),y,Z(u,v),r,t,h,col,n)}
    function line(u,y,i,j,v,w=.13,col=pale){s.beam(X(u,v),y,Z(u,v),X(i,v),j,Z(i,v),w,col)}
    function solid(u,v,w,l,h,color=limestone){
      b(u,h/2-1,v,w,h+2,l,color)
      s.obstacle(X(u,v),Z(u,v),w,l,a)
      s.footprint(X(u,v),Z(u,v),w,l,a)
    }
    function pediment(u,y,v,w,h,col=limestone){
      s.gable(X(u,v),y,Z(u,v),.29,h,w,col,a+pi/2)
      b(u,y,v,w+.35,.19,.53,pale)
      for(const k of signs)line(u+k*w/2,y,u,y+h,v+.17,.21)
    }
    function sash(u,y,v,w,h){
      b(u,y,v,w+.29,h+.3,.24,shade)
      b(u,y,v+.13,w,h,.11,{glass})
      b(u,y-h/2-.12,v+.16,w+.51,.16,.4,pale)
      for(const k of [-1,0,1])b(u,y+k*h/4,v+.244,w,.058,.078,pale)
      for(const k of signs)b(u+k*w/6,y,v+.244,.057,h,.078,pale)
    }
    function arch(u,y,v,w,h,n,round=false,open=false){
      const rise=w*(round?.5:.77), spring=y+h-rise
      if(!open){
        b(u,(spring+y)/2,v,w,spring-y,.13,glass)
        for(let k=0;k<10;k++){
          const t=(k+.5)/10
          b(u,spring+t*rise,v,w*Math.sqrt(1-t*t)*(round?1:1-t*.63),rise/10+.01,.13,glass)
        }
        for(let k=1;k<n;k++){
          const r=(k/n-.5)*2,l=spring-y+rise*(1-Math.abs(r))*.8
          b(u+r*w/2,y+l/2,v+.11,.095,l,.13,pale)
        }
        b(u,y,v+.1,w+.36,.15,.38,pale)
        if(n>2)b(u,(y+spring)/2,v+.1,w,.1,.13,pale)
      }
      for(const k of signs){
        b(u+k*w/2,(spring+y)/2,v+.1,.16,spring-y,.24,pale)
        const dx=t=>u+k*w*.5*Math.cos(t)*(round?1:1-.63*Math.sin(t))
        for(let i=0;i<7;i++){
          const t=i*pi/14,r=t+pi/14
          line(dx(t),spring+rise*Math.sin(t),dx(r),spring+rise*Math.sin(r),v+.11,.18)
        }
      }
    }
    return {X,Z,b,rod,line,solid,pediment,sash,arch}
  }
  function roof(x,z,a,w,l,y,h,col){
    const f=frame(x,z,a)
    for(const k of signs){
      f.b(0,y+h/2,k*l/4,w+.32,.18,Math.hypot(l/2,h)+.26,col,k*Math.atan2(h,l/2))
      const end=frame(f.X(k*w/2,0),f.Z(k*w/2,0),a+k*pi/2)
      end.pediment(0,y,0,l,h)
    }
    f.b(0,y+h,0,w+.48,.23,.24,col)
  }
  // Christ Church, A Brief History, p.11. The 15 bays face inwards,
  // with a five-bay portico on a rusticated ground storey. OS 25-inch
  // city sheet (1876 index XXXIII.15.23), EA DSM and Earth 350° / 135°.
  const turn=.126
  function gridBars(f,u,y,v,w,h,n,m){
    for(let i=1;i<n;i++)f.b(u+w*(i/n-.5),y,v,.038,h,.056,pale)
    for(let j=1;j<m;j++)f.b(u,y+h*(j/m-.5),v,w,.042,.06,pale)
  }
  function label(f,u,y,v,w,round){
    if(!round)f.pediment(u,y,v,w,.26*w)
    else{
      for(let j=-4;j<4;j++){
        const y0=i=>y+w*(.21-.013*i*i)
        f.line(u+j*w/8,y0(j),u+(j+1)*w/8,y0(j+1),v+.14,.16)
      }
      f.b(u,y,v,w,.14,.41,pale)
    }
  }
  function peck(x,z,a,w,side=0){
    const f=frame(x,z,a),bay=w/15
    const {b,solid,rod,sash,pediment}=f
    solid(0,0,w,9.2,10.97,'#beab8e')
    roof(x,z,a,w,9.2,10.97,2.8,slate)
    // Outer return and chimney groups run through to the ridge.
    for(let j=-1;j<=1;j++){
      const u=j*5*bay
      b(u,13.45,0,1.04,3.67,5.3,shade)
      for(const h of [14.69,15.21])b(u,h,0,1.27,.22,5.55,pale)
      for(let i=-3;i<=3;i++)rod(u,15.6,i*.72,.17,.21,.74,shade)
    }
    for(const y of [.42,3.42,10.08,10.5,10.92])b(0,y,4.75,w,.22,.73,pale)
    for(let j=0;j<8;j++)b(0,.3+j*.43,4.64,w,.4,.21,j%2?'#af9876':'#b69d7c')
    b(0,1.69,4.87,5*bay,3.37,.44,shade)
    for(let j=-7;j<=7;j++){
      const u=j*bay,v=Math.abs(j)<=2?5.12:4.78
      if(j%5===0){
        b(u,1.42,v,1.7,2.95,.22,door)
        for(const k of signs){
          b(u+k*.88,1.4,v+.17,.21,2.87,.28,pale)
          for(let l=0;l<3;l++)b(u+k*.38,.54+l*.88,v+.132,.58,.69,.094,'#402e22')
        }
        b(u,2.94,v+.15,2.22,.31,.62,pale)
      }else sash(u,1.87,v,1.29,1.79)
      sash(u,5.76,4.68,1.3,2.42)
      label(f,u,7.17,4.98,2.12,j%2)
      sash(u,8.96,4.68,1.3,1.05)
      const g=frame(f.X(u,-4.6),f.Z(u,-4.6),a+pi)
      for(const y of [2,5.58,8.98])g.sash(0,y,.1,1.31,y===5.58?2.4:1.75)
      if(Math.abs(j)>2){
        b(u,11.91,2.82,1.32,1.67,1.56,slate)
        sash(u,11.87,3.66,.89,1.03)
        pediment(u,12.64,3.7,1.49,.49,slate)
      }
    }
    for(let k=0;k<=15;k++){
      const u=(k-7.5)*bay
      if(Math.abs(k-7.5)<=2.5){
        rod(u,6.92,5.02,.32,.4,6.63,limestone,12)
        for(const i of signs)rod(u+.34*i,9.94,5.16,.12,.14,.35)
      }else b(u,6.9,4.69,.59,6.8,.4)
      for(const y of [3.67,9.9,10.18])b(u,y,4.95,.93,.21,.89,pale)
    }
    for(const y of [3.42,10.59,10.97])b(0,y,5.09,bay*5+.96,.26,1.12,pale)
    pediment(0,11.18,5.27,5*bay+1.13,3.17)
    // Short returns above the Killcanon walk and along Bear Lane.
    if(side)for(const k of signs){
      const end=frame(f.X(k*side*w/2,0),f.Z(k*side*w/2,0),turn+(k<0?pi:0))
      for(const y of [.51,3.58,10.28,10.91])end.b(0,y,.09,9.49,.24,.71,pale)
      for(const j of [-1,0,1]){
        end.sash(j*2.78,1.96,.11,1.29,1.94)
        end.sash(j*2.78,5.82,.11,1.36,2.64)
        label(end,j*2.78,7.4,.34,2.21,j===0)
        end.sash(j*2.78,9.05,.11,1.33,1.11)
      }
      for(const j of [-1.5,-.5,.5,1.5])end.b(j*2.78,6.92,.17,.52,6.42,.49)
    }
  }
  // The north wall follows Bear Lane, 3.3m south of the lane axis.
  peck(523.24,365.98,turn,47.17)
  peck(498.19,391.5,pi/2+turn,51.35,-1)
  peck(552.15,384.69,-pi/2+turn,51.35,1)
  // Christ Church, Gardens: the lawns date from 1936. Both Archive
  // plans (1881 & 1893) show an open court. Use gravel with flagged walks.
  s=ground
  const court=frame(526.33,389.2,turn)
  court.b(0,.025,3,46.03,.05,51.86,'#c7b593')
  for(const k of signs){
    court.b(k*21.26,.061,3,2.8,.043,50.67,'#b2a58f')
    court.b(0,.062,3+24.5*k,39.81,.044,2.81,'#b2a58f')
    for(let i=-14;i<=14;i++){
      court.b(k*21.26,.084,3+i*1.71,2.8,.011,.021,shade)
      court.b(i*1.36,.089,3+24.5*k,.024,.012,2.81,shade)
    }
  }
  frame(565,419,turn).b(0,.026,0,23.6,.05,27,'#c0ac89')
  s=ground.level(530,424)
  // Earth 174° and 354° obliques. The two elevations are quite
  // different: a seven-bay Corinthian front and a projecting rear stair.
  const library=frame(530,424.7,turn)
  library.solid(0,0,46,13.6,16.27,'#af9673')
  roof(530,424.7,turn,45.3,13.1,16.36,3.27,'#6b6768')
  const front=frame(library.X(0,-6.8),library.Z(0,-6.8),turn+pi)
  front.b(0,11.2,.03,45.96,7.84,.18,'#dbceb6')
  for(const y of [6.91,7.47,15,15.52,16.12,17.9]){
    front.b(0,y,.42,46.43,.31,y>14?2.32:1.01,pale)
  }
  for(const k of signs)front.b(k*12.42,.47,.23,20.62,.24,.81,pale)
  for(let j=-3;j<=3;j++){
    const u=j*5.94
    front.arch(u,j?1.37:0,.17,j?2.25:2.93,j?3.97:5.45,1,true)
    if(j)gridBars(front,u,3.09,.344,2.19,3.38,5,7)
    else{
      front.b(0,2,.36,2.82,4.19,.19,door)
      for(const k of signs)for(let i=0;i<4;i++)front.b(k*.68,.52+i,.49,1.16,.82,.15,'#37291f')
    }
    front.sash(u,10.84,.25,1.76,3.91)
    gridBars(front,u,10.84,.51,1.74,3.91,6,8)
    label(front,u,13.08,.57,3.09,j%2===0)
    for(let i=-3;i<=3;i++)front.b(u+i*.77,17.03,.52,.24,1.64,.28,pale)
  }
  for(let i=-3.5;i<=3.5;i++){
    const u=i*5.94
    front.b(u,.76,.84,1.85,1.45,1.86,shade)
    front.rod(u,8.11,.84,.48,.64,12.45,pale,16)
    for(const y of [1.43,1.7,13.81,14.61])front.rod(u,y,.84,.81,.77,.32,pale,16)
    front.b(u,14.87,.84,1.84,.23,1.8,pale)
    for(let j=-3;j<=3;j++){
      const t=j*pi/6
      front.rod(u+.61*Math.sin(t),14.16,.84+.61*Math.cos(t),.212,.084,.72,limestone,6)
    }
    front.b(u,17.04,.57,1.01,1.76,.96,pale)
  }
  const rear=frame(library.X(0,8.48),library.Z(0,8.48),turn)
  rear.solid(0,-.83,28,1.71,16.42)
  rear.solid(0,.51,12.91,1.21,16.56)
  for(const y of [6.79,7.34,15.7,16.41])rear.b(0,y,.19,28,.33,.78,pale)
  for(const k of signs){
    for(const x of [8.92,12.11]){
      rear.arch(k*x,.94,.15,2.09,4.22,2,true)
      gridBars(rear,k*x,2.69,.34,2.01,3.44,5,7)
      rear.arch(k*x,14.58,.19,.73,.77,1,true)
      for(const y of [9.11,12.91])rear.sash(k*x,y,.13,1.6,2.4)
    }
    rear.b(k*4.29,11.42,1.24,1.8,7.68,.48,pale)
    const returnWall=frame(library.X(k*18.55,6.8),library.Z(k*18.55,6.8),turn)
    returnWall.arch(0,.82,.17,2.63,4.57,2,true)
    gridBars(returnWall,0,2.69,.34,2.58,3.43,5,6)
    returnWall.b(0,10.83,.05,8.61,7.66,.23,'#d9ccb1')
    for(const j of signs)returnWall.b(j*3.22,8,.16,1.07,16,.74,pale)
    for(const y of [.51,6.9,7.33,14.9,16.18])returnWall.b(0,y,.32,8.93,.24,.89,pale)
    const end=frame(library.X(k*23,0),library.Z(k*23,0),turn+k*pi/2)
    for(const x of [-3,0,3]){
      end.arch(x,1.07,.1,2.11,4.16,2,true)
      end.arch(x,8.01,.1,2.36,x?5:6.29,3,true)
    }
    for(const u of [-5.72,-1.72,1.72,5.72])end.b(u,8.32,.31,.86,15.7,.69,pale)
    for(const y of [7,15.66,16.25,17.9])end.b(0,y,.24,14,.3,1.12,pale)
    end.b(0,17.04,.2,13.62,1.7,.49,limestone)
  }
  rear.arch(0,8.18,1.24,2.48,6.14,3,true)
  gridBars(rear,0,10.77,1.41,2.39,5.03,6,11)
  for(const y of [.59,4.29,6.81,7.34,14.82,15.67,16.36]){
    if(y===.59)for(const k of signs)rear.b(k*3.98,y,1.25,5.06,.25,.54,pale)
    else rear.b(0,y,1.25,13.07,.26,.56,pale)
  }
  for(const j of [-1,0,1]){
    rear.arch(4.23*j,.58,1.22,2.84,5.34,1,true,true)
    rear.b(4.23*j,5.89,1.43,.42,.47,.36,pale)
  }
  rear.b(0,1.99,1.38,1.99,4.03,.31,door)
  for(const k of signs){
    rear.b(k*1.09,1.99,1.39,.21,4.03,.37,pale)
    for(let j=0;j<3;j++)rear.b(k*.45,.75+j*1.24,1.58,.76,1.06,.09,'#3e3027')
  }
  rear.b(0,4.06,1.48,2.76,.21,.57,pale)
  rear.pediment(0,16.48,1.42,13.18,2.99)
  roselet(rear,0,17.62,1.64,.49,16,.16,shade)
  // Canterbury Quad (NHLE 1369651). The gateway is a full-height
  // barrel arch under a level attic, with a smaller room each side.
  function canterbury(x,z,a,w,n,d){
    s=ground.level(x,z)
    const f=frame(x,z,a)
    f.solid(0,0,w,d,10.74)
    roof(x,z,a,w,d,10.74,1.65,lead)
    if(a===pi+turn){
      const end=frame(f.X(w/2,0),f.Z(w/2,0),a+pi/2)
      for(const j of [-1,0,1])for(const y of [2.01,5.53,8.78])end.sash(j*3.14,y,.13,1.34,y===5.53?2.31:1.91)
      for(const y of [.4,3.59,10.23,10.71])end.b(0,y,.09,d,.28,.64,pale)
    }
    for(const k of signs){
      const g=frame(f.X(0,k*d/2),f.Z(0,k*d/2),a+(k<0?pi:0))
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*w/n
        if(k>0&&i===Math.floor(n/2)){
          g.b(u,1.38,.14,1.57,2.89,.22,door)
          g.pediment(u,2.88,.39,2.3,.61)
        }else g.sash(u,2,.07,1.27,1.95)
        g.sash(u,5.58,.07,1.4,2.32)
        g.sash(u,8.83,.07,1.36,1.72)
      }
      for(const y of [.4,3.59,10.23,10.71])g.b(0,y,.09,w,.28,.64,pale)
    }
  }
  canterbury(565.9,401.9,turn,21.8,7,10.84)
  canterbury(568.3,438.24,pi+turn,27.76,9,10.67)
  canterbury(576.68,403.54,turn+pi/2,17.61,5,5.76)
  canterbury(579.82,427.83,turn+pi/2,12.84,4,5.28)
  s=ground.level(578.31,416.78)
  const gate=frame(578.31,416.78,turn+pi/2)
  for(const k of signs)gate.solid(3.92*k,0,2.34,6.4,11.37)
  for(let j=0;j<24;j++){
    const a=j*pi/24,b=(j+1)*pi/24
    const u=2.75*Math.cos(a),v=2.75*Math.cos(b)
    const y=5.15+2.75*Math.max(Math.sin(a),Math.sin(b))
    gate.b((u+v)/2,(y+11.37)/2,0,u-v+.01,11.37-y,6.4)
    gate.b(3.02*Math.cos((a+b)/2),5.15+3.02*Math.sin((a+b)/2),0,
      .41,.56,6.41,j%2?limestone:'#beac8b',0,(a+b)/2-pi/2)
  }
  for(const k of signs){
    const g=frame(gate.X(0,3.2*k),gate.Z(0,3.2*k),turn+k*pi/2)
    for(const y of [.69,5.16,8.82,9.25,11.33]){
      if(y<8)for(const i of signs)g.b(i*3.93,y,.24,2.34,.32,1.24,pale)
      else g.b(0,y,.21,10.87,.29,1.04,pale)
    }
    for(const i of signs){
      g.b(4.16*i,4.73,.39,1.05,8.4,.99)
      g.b(4.16*i,8.42,.4,1.45,.3,1.34,pale)
    }
    for(let i=0;i<2;i++)g.arch(0,0,.29+i*.16,5.51+i*.44,7.91+i*.22,1,true,true)
    g.b(0,8.14,.48,.79,1,.51,pale)
  }
  // Enclosed yard facing Oriel Square. OS 25-inch and Fig.31.
  s=ground
  function boundary(x,z,X,Z,h){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const f=frame((x+X)/2,(z+Z)/2,a)
    f.b(0,h*.5-.16,0,w,h+.32,.5,shade)
    f.b(0,h,0,w,.18,.68,pale)
    s.footprint((x+X)/2,(z+Z)/2,w,.5,a)
    s.obstacle((x+X)/2,(z+Z)/2,w,.5,a)
  }
  boundary(556,373.17,570,371.24,2.58)
  boundary(570,371.24,574.49,396,2.58)
  boundary(565.94,365.91,566.9,371.55,2.51)
  boundary(561.29,367.54,566.36,366.81,2.51)
  service(556.6,366.21,turn,6.84,2.46,3.23,2)
  service(560.79,371.13,turn,10.31,3.04,3.49,3)
  service(568.97,369.29,turn+pi/2,3.85,1.81,3.13,1)
  // Gate piers at the Library return, leaving the way into the garden.
  boundary(554.76,433.89,554.5,431.79,2.47)
  for(const [x,z] of [[553.81,428.49],[554.47,431.91]]){
    s.box(x,1.51,z,1.18,3.19,1.19,limestone,turn)
    for(const y of [.32,2.82,3.06])s.box(x,y,z,1.43,.19,1.42,pale,turn)
    s.cyl(x,3.35,z,.3,.61,.44,shade,4,0,0,turn+pi/4)
    s.block(x,z,1.19,1.19)
  }

  s=ground.level(547,526)
  // The crossing rises directly over the highest LiDAR return at 451547,205976.
  const axis=.041, crossing=frame(547.5,524,axis)
  function roselet(f,u,y,v,r,n=12,thickness=.07,color=pale){
    for(let j=0;j<n;j++){
      const a=j*pi*2/n,t=a+pi*2/n
      f.line(u+r*Math.cos(a),y+r*Math.sin(a),u+r*Math.cos(t),y+r*Math.sin(t),v,thickness,color)
    }
  }
  function tracery(f,u,y,w,h,count,depth=.16){
    f.arch(u,y,depth,w,h,count)
    const spring=y+h-w*.77, width=w/count,head=spring+.31*width
    for(let j=0;j<count;j++){
      const p=u+(j+.5-count/2)*width
      f.b(p,(y+spring)/2,depth+.073,width-.1,spring-y,.047,['#53605f','#394d53','#5c5d52'][j%3])
      for(let a=y+.54;a<spring;a+=.63)f.b(p,a,depth+.119,width-.12,.034,.039,'#282c29')
      f.b(p,(y+spring)/2,depth+.111,.032,spring-y,.033,'#242623')
      for(const d of signs){
        f.line(p+d*(width*.5-.046),spring-.15,p+d*.27*width,head,depth+.15,.11)
        f.line(p+d*.27*width,head,p,head+.22*width,depth+.15,.11)
      }
    }
    if(count>2)for(const d of signs)roselet(f,u+d*.205*w,spring+.234*w,depth+.17,.099*w,10,.087)
    roselet(f,u,spring+.396*w,depth+.16,.138*w,12,.106)
    if(w>4)for(const d of signs)for(const k of signs)roselet(f,u+d*.053*w,spring+.396*w+k*.053*w,depth+.19,.05*w,8,.071)
    for(const d of signs){
      f.rod(u+d*(w/2+.11),.5*(spring+y),depth+.17,.109,.132,spring-y,shade)
      f.b(u+d*(w/2+.1),spring,depth+.2,.41,.22,.46,pale)
    }
    f.b(u,y-.12,.2,w+.78,.19,.58,shade)
  }
  // Percy Dearmer, The Cathedral Church of Oxford (1899 ed.), pp.28–43,
  // plates 7 & 14. The medieval roof line survives only on the tower.
  // EA profiles E451535, E451546 and E451560 put the lead ridges near
  // 14.3m, with separate steeper roofs over the chapels. Heights here
  // share the crossing datum. Eastern bays follow the 25-inch College
  // sheet (1876 index XXXIX.3.3) and Earth plan/obliques 230° & 315°.
  function wing(u,v,a,w,d,h,rise,col=lead,passage=0){
    const x=crossing.X(u,v),z=crossing.Z(u,v)
    const f=frame(x,z,axis+a)
    if(passage){
      f.solid(passage/2,0,w-passage,d,h)
      f.b(-w/2+passage/2,(h+4.57)/2,0,passage,h-4.57,d)
    }else f.solid(0,0,w,d,h)
    roof(x,z,axis+a,w,d,h,rise,col)
    return f
  }
  function elevation(u,v,a=0){
    return frame(crossing.X(u,v),crossing.Z(u,v),axis+a)
  }
  function clerestory(g,w,n,round){
    for(const y of [9.61,13.26,13.91])g.b(0,y,.02,w,.19,.48,pale)
    g.b(0,13.62,0,w,.62,.3)
    const bay=w/n
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*bay
      g.b(u-bay/2,11.52,.08,.49,3.69,.34)
      if(round){
        g.arch(u,10,.14,1.66,2.72,1,true)
        g.arch(u,9.91,.19,1.97,3.02,1,true,true)
        g.b(u,10.81,.36,1.57,.079,.087,shade)
      }else{
        g.b(u,11.47,.11,2.57,2.87,.26,pale)
        for(const k of [-1,0,1]){
          g.b(u+.79*k,11.45,.27,.68,2.57,.14,glass)
          g.arch(u+.79*k,10.13,.29,.74,2.82,1,false,true)
          for(let i=-1;i<=1;i++)g.b(u+.79*k,11.31+i*.65,.36,.68,.046,.07,door)
        }
      }
    }
  }
  wing(-11.7,0,0,33.1,9.2,13.44,.84)
  wing(15.25,0,0,21.62,9.2,13.66,1.03)
  wing(0,-.21,pi/2,38.06,9.1,13.43,.86,lead,3.16)
  // The slype under the south transept is left open in the masonry
  // below. The transept extends from -19.24 to +18.82 in local z.
  for(const side of signs){
    const a=side===1?0:pi
    clerestory(elevation(-16.96,side*4.6,a),23.24,5,true)
    clerestory(elevation(15.32,side*4.6,a),21.52,5,false)
    clerestory(elevation(4.55*side,11.82,side*pi/2),14.01,3,true)
    clerestory(elevation(4.55*side,-11.95,side*pi/2),14.4,3,true)
    wing(-16.51,side*6.97,0,23.48,4.76,7.99,1.24)
    const aisle=elevation(-16.51,side*9.35,a)
    for(let j=-2;j<=2;j++)tracery(aisle,j*4.48,side>0?5.05:1.43,2.38,side>0?2.84:5.86,3)
    wing(14.1,side*6.88,0,19.08,4.6,8.15,1.12)
  }
  const south=elevation(14.1,9.18)
  for(let j=-2;j<=2;j++){
    const u=j*3.82
    south.arch(u,3.72,.09,1.46,2.59,1,true)
    south.arch(u,3.53,.29,1.82,3.01,1,true,true)
    south.b(u,4.83,.28,.071,2.19,.08,shade)
    south.b(u-1.86,3.68,.28,.76,7.6,.83)
    south.b(u-1.86,7.56,.31,.94,.24,.98,pale,.53)
  }
  for(const y of [.67,3.44,7.75])south.b(0,y,.19,19,.21,.63,pale)
  // Separate gables of the Lady and Latin chapels, with the projecting
  // aisle along the west of the north transept.
  wing(14,-10.75,0,19.3,4.56,8.94,3.01,slate)
  wing(14,-15.75,0,19.3,5.73,9.12,3.84,'#706a63')
  wing(-6.77,-11.93,pi/2,14.56,4.51,7.86,1.61,slate)
  const latin=elevation(14,-18.615,pi)
  for(let j=-2;j<=2;j++){
    const u=j*4.66
    if(j<2)tracery(latin,u+2.33,1.2,2.77,7.07,3)
    latin.b(u,4,.46,.76,8,.9)
    latin.b(u,1.86,.87,.91,3.72,.66,shade)
    for(const [y,v] of [[8,.46],[3.72,.87]])latin.b(u,y,v,.95,.32,.96,pale,.55)
  }
  const north=elevation(0,-19.24,pi)
  tracery(north,0,2,5.18,10.89,5)
  for(const k of signs){
    north.b(k*4.13,7.68,.18,1.42,15.36,1.46)
    for(const y of [.61,5.28,9.82,14.42,15.38])north.b(k*4.13,y,.18,1.67,.25,1.71,pale)
    north.rod(k*4.13,16.69,.19,.04,.76,2.63,shade,8)
  }
  tracery(north,6.66,1.26,2.71,5.89,3)
  // Paired west portals through the east range of Tom Quad.
  // Door fittings are interpretive. The passage bearing is that of Tom.
  for(const [x,z] of [[518.72,519.16],[518.99,522.03]]){
    const west=frame(x,z,.092-pi/2)
    west.b(0,2.18,-.09,2.08,4.91,.23,'#2a1c13')
    for(let j=-4;j<=4;j++){
      const h=4.67-.044*j*j
      west.b(j*.212,h/2-.09,.08,.201,h,.095,j%2?'#4c3120':'#573b26')
    }
    for(const y of [.71,2.73,3.66])for(const k of signs){
      west.b(k*.53,y,.15,.79,.113,.068,'#2e2b22')
      west.b(k*.21,y,.19,.17,.17,.05,'#282417')
    }
    for(const k of signs)roselet(west,k*.2,1.41,.21,.099,10,.038,'#b99251')
    west.arch(0,.03,.16,1.98,4.68,1,false,true)
    s.obstacle(x,z,2.06,.21,.092-pi/2)
  }
  // Scott's 1871 east wall. The wheel sits below the blind arcade.
  const east=elevation(26.06,0,pi/2)
  for(const y of [.58,1.17,6.14,11.47,13.69,14.44])east.b(0,y,.19,9.39,.23,.68,pale)
  east.b(0,14.06,.13,9.32,.72,.4)
  for(const k of signs){
    const u=k*1.57
    east.arch(u,1.35,.16,1.9,4.28,1,true)
    east.arch(u,1.28,.31,2.29,4.62,1,true,true)
    gridBars(east,u,3.03,.39,1.88,3.37,2,6)
    // Three registers of blind arcading on the square turrets.
    const x=4.18*k
    east.b(x,7.61,.21,1.84,15.22,1.97)
    for(const y of [.6,1.19,6.14,11.47,14.44,15.24])east.b(x,y,.21,2.09,.23,2.14,pale)
    const side=elevation(26.27,-5.1*k,k<0?0:pi)
    for(const g of [east,side]){
      const m=g===east?x:0,v=g===east?1.23:.07
      for(const i of [-1,0,1])g.arch(m+i*.42,1.56,v,.84,4.26,1,true,true)
      for(const i of signs){
        g.arch(m+i*.43,6.36,v,.74,4.73,1,true,true)
        g.arch(m+i*.43,11.63,v,.74,2.42,1,false,true)
      }
    }
  }
  for(let j=-3;j<=3;j++)east.arch(j*.9,11.66,.27,.81,1.73,1,false,true)
  s.cyl(east.X(0,.19),8.84,east.Z(0,.19),2.33,2.33,.25,'#344346',32,0,pi/2,axis+pi/2)
  for(let i=0;i<12;i++){
    const t=i*pi/6
    east.line(.36*Math.sin(t),8.84+.36*Math.cos(t),1.95*Math.sin(t),8.84+1.95*Math.cos(t),.46,.14)
    roselet(east,1.84*Math.sin(t+pi/12),8.84+1.84*Math.cos(t+pi/12),.46,.434,10,.1)
  }
  for(const r of [.46,2.31,2.55])roselet(east,0,8.84,.41,r,32,.17,r>2.4?shade:pale)
  for(const [v,w,h,n] of [[6.88,4.6,8.15,3],[-6.88,4.6,8.15,2],[-10.8,4.5,9.12,2],[-15.75,5.73,9.12,3]]){
    const g=elevation(23.65,v,pi/2)
    tracery(g,0,1.33,w*.61,h-1.81,n)
    g.b(0,.92,.17,w,.29,.72,shade)
    g.b(w/2-.14,h/2,.13,.54,h,.96)
  }
  // Plate 7, looking NE across the garth. Two paired openings per
  // face, circular turrets diminishing at the belfry, four gabled
  // lucarnes at the base of the octagonal broach spire.
  crossing.b(0,18.94,0,9.39,12.44,9.39)
  for(const y of [18.84,24.32,25.13])crossing.b(0,y,0,9.74,.24,9.74,pale)
  for(let i=0;i<4;i++){
    const f=elevation(0,0,i*pi/2)
    for(const k of signs){
      f.arch(k*3.05,16,4.75,.67,1.91,1,true)
      f.line(k*4.22,13.84,0,18.43,4.78,.094,shade)
      const m=1.59*k
      for(let j=0;j<2;j++)f.arch(m,19.18,4.75+j*.17,2.57+.34*j,4.89+j*.32,1,false,true)
      for(const d of signs){
        f.arch(m+.49*d,19.22,4.77,.71,3.45,1)
        f.rod(m+1.31*d,20.74,4.98,.11,.163,3.61,pale)
      }
      roselet(f,m,22.99,4.93,.35,12,.119,shade)
    }
    for(let j=-5;j<=5;j++)f.arch(j*.734,24.31,4.84,.69,.72,1,false,true)
    f.rod(4.09,16.12,4.09,1.03,1.03,5.58,shade,16)
    f.rod(4.09,22.03,4.09,.87,.87,6.36,limestone,16)
    for(const y of [18.69,19.1,24.89,25.18])f.rod(4.09,y,4.09,1.02,1.02,.21,pale,16)
    for(let j=0;j<=6;j++){
      const a=j*pi/12
      f.rod(4.09+.89*Math.cos(a),21.89,4.09+.89*Math.sin(a),.074,.083,5.28,pale,8)
    }
    f.rod(4.09,26.8,4.09,.26,.31,3.13,limestone,8)
    f.rod(4.09,29.19,4.09,.018,.56,1.78,shade,8)
    f.b(0,27.14,3.73,2.78,4,1.67)
    f.pediment(0,29.14,4.46,2.83,1.98)
    for(const d of signs)f.arch(d*.54,25.14,4.64,.74,3.84,1)
    roselet(f,0,29.49,4.67,.32,10,.14,shade)
  }
  s.cyl(547.5,33.77,524,.089,5.22,17.3,'#938777',8,0,0,axis+pi/8)
  for(let j=0;j<8;j++){
    const t=(j+.5)*pi/4,u=5.22*Math.sin(t),v=5.22*Math.cos(t)
    s.beam(crossing.X(u,v),25.12,crossing.Z(u,v),547.5,42.61,524,.116,limestone)
  }
  crossing.rod(0,43,0,.044,.1,1.69,door)
  crossing.b(0,43.28,0,.88,.081,.081,door)

  // Dearmer, pp.38–42, plates 7 and 11. There is no west walk.
  // The north side is low and battlemented. The two others carry
  // upper rooms, and the Norman chapter-house doorway faces west.
  const chapter=wing(5,23.93,0,21.03,10.11,9.12,5.91,'#796d5d')
  const chapterEast=elevation(15.52,23.93,pi/2)
  for(let j=-2;j<=2;j++){
    const u=j*1.68
    chapterEast.arch(u,1.24,.17,1.45,7.15-.47*Math.abs(j),1,false,Math.abs(j)===2)
    if(Math.abs(j)<2){
      gridBars(chapterEast,u,4.26,.29,1.41,5.98,3,9)
      chapterEast.b(u,3.81,.36,1.49,.17,.27,pale)
    }
    for(const k of signs)chapterEast.rod(u+k*.74,4.09,.48,.088,.106,5.92)
  }
  for(const k of signs){
    const g=elevation(5,23.93+k*5.055,k>0?0:pi)
    for(const u of k===1?[3.9,8.36]:[-7.54])g.arch(u,2.22,.13,2.06,5.67,2)
    for(const x of [1.8,6.1,10.07]){
      g.b(x*k,3.91,.28,.7,7.93,.98)
      g.b(x*k,7.92,.32,.88,.26,1.13,pale,.52)
    }
    chapterEast.b(4.62*k,4.92,.31,.81,9.97,1.07)
  }
  chapter.b(0,15.08,0,21.65,.23,.32,pale)
  const doorway=elevation(-5.52,23.93,-pi/2)
  doorway.b(0,1.21,.14,2.29,2.78,.22,door)
  for(let j=-5;j<=5;j++){
    const u=j*.18,h=2.64+Math.sqrt(1.03**2-u*u)
    doorway.b(u,h/2-.08,.253,.169,h+.16,.081,j%2?'#38261a':'#463329')
  }
  for(const i of signs){
    for(const y of [.49,1.99])doorway.b(.57*i,y,.34,.84,.122,.084,'#211d19')
    roselet(doorway,.24*i,1.31,.39,.11,10,.038,'#b4904f')
  }
  for(let i=0;i<4;i++){
    const r=1.03+i*.18,v=.19+i*.14
    doorway.arch(0,-.13,v,r*2,2.73+r,1,true,true)
    for(const k of signs)doorway.rod(k*r,2.57,v+.11,.21,.13,.28)
    if(i<2)for(let j=0;j<32;j++){
      const t=j*pi/32,h=t+pi/32,b=r+(j%2?.087:-.087)
      doorway.line(b*Math.cos(t),2.6+b*Math.sin(t),(2*r-b)*Math.cos(h),2.6+(2*r-b)*Math.sin(h),v+.24,.094,shade)
    }
  }
  for(const k of signs)doorway.arch(3.13*k,1,.18,1.55,2.61,2,true)
  // Slype between the transept and chapter house, out to the cemetery.
  for(let i=0;i<16;i++){
    const v=17.26+(i-7.5)*.2,y=1.72+Math.sqrt(1.6**2-(v-17.26)**2)
    crossing.b(0,(y+4.57)/2,v,9.3,4.57-y,.206,shade)
  }
  for(const k of signs){
    const f=elevation(k*4.55,17.26,k*pi/2)
    f.arch(0,-.21,.16,3.18,3.52,1,true,true)
    f.arch(0,5.42,.16,1.65,2.71,2,true)
  }
  // Refectory and buildings returning towards the meadow. The little
  // oriel on the south facade was already blocked (Dearmer p.39).
  wing(-19.84,44.26,0,26.71,9.54,12.54,1.51)
  const oldLibrary=elevation(-19.84,39.49,pi)
  for(let j=-2;j<=2;j++)tracery(oldLibrary,j*4.74,8.14,2.58,4.22,3)

  const outer=elevation(-19.84,49.03)
  for(let j=-3;j<=3;j++)for(const y of [3.01,7.02,10.79])outer.sash(j*3.61,y,.12,1.44,2.02)
  outer.rod(-5.65,6.89,.09,1.44,.31,2.32,shade,8)
  outer.rod(-5.65,9.86,.09,1.41,1.41,3.72,limestone,8)
  outer.rod(-5.65,12.41,.09,.04,1.59,1.61,slate,8)
  s=ground.level(546,567)
  tudor(546,567.68,axis+pi/2,28.82,9.21,6,9.24,true)
  s=ground
  const yard=elevation(-18,25.19)
  yard.b(0,.029,0,24,.058,29.52,'#b9ac92')
  yard.b(0,.072,0,15.29,.04,18.58,'#6c8044')
  for(const k of signs){
    yard.b(k*6.84,.116,0,1.28,.1,17.38,'#614f36')
    for(let j=-15;j<=15;j++)for(const d of signs){
      const u=k*6.84+d*.24,v=j*.56
      s.ball(yard.X(u,v),.21,yard.Z(u,v),.32,.2,.31,'#506034')
      s.ball(yard.X(u,v),.42,yard.Z(u,v),.1,.088,.12,['#e9dcb4','#b96755','#d9b349'][(j+15)%3])
    }
  }
  s=ground.level(547,526)
  function gallery(u,v,a,w,n,upper){
    const f=elevation(u,v,a),bay=w/n
    f.b(0,4.49,-2,w,.39,4.05,shade)
    f.b(0,4.01,0,w,.67,.52)
    f.b(0,4.47,.12,w,.21,.73,pale)
    if(upper){
      f.b(0,6.09,-2,w,2.98,4)
      f.b(0,7.72,-2,w+.11,.19,4.26,lead,.083)
      f.b(0,7.33,.11,w,.22,.47,pale)
    }else{
      for(let j=0;j<n*3;j++)f.b((j+.5-n*1.5)*bay/3,4.92,0,.61,.79,.49,pale)
    }
    for(let i=0;i<=n;i++){
      const m=(i-n/2)*bay
      f.rod(m,1.91,0,.288,.34,4.21,limestone,8)
      f.rod(m,.19,0,.43,.49,.51,shade,8)
      f.rod(m,2.63,0,.42,.38,.24,pale,8)
      s.obstacle(f.X(m,0),f.Z(m,0),.59,.59,axis+a)
      if(i===n)continue
      const p=m+bay/2
      f.arch(p,0,.019,bay-.53,4.18,1,true,true)
      // Stone spandrels cap the open arches.
      const r=bay/2-.265
      for(const k of signs)for(let j=0;j<4;j++){
        const u=r*Math.cos(j*pi/16),v=r*Math.cos((j+1)*pi/16)
        const h=r*(1-Math.sin((j+.5)*pi/16))
        f.b(p+k*(u+v)/2,4.18-h/2,-.05,u-v+.014,h,.33)
      }
      if(upper){
        f.b(p,5.97,.04,1.67,1.34,.17,pale)
        f.b(p,5.97,.16,1.46,1.15,.09,glass)
        gridBars(f,p,5.97,.26,1.48,1.15,4,3)
      }
      // Ribbed vaults and carved bosses over the walk.
      for(const d of signs)for(const k of signs){
        const U=p+d*bay/2,V=-2+k*1.89
        const pt=(x,y,z)=>[f.X(x,z),y,f.Z(x,z)]
        const mid=pt(p+d*bay*.34,3.87,-2+k*1.29)
        s.beam(...pt(U,2.63,V),...mid,.16,pale)
        s.beam(...mid,...pt(p,4.28,-2),.16,pale)
      }
      f.rod(p,4.18,-2,.29,.15,.29,limestone,8)
    }
  }
  gallery(-18.61,13.35,0,22.18,6,false)
  gallery(-9.54,24.45,-pi/2,22.24,5,true)
  gallery(-18.62,35.5,pi,22.22,6,true)
  // Ivy recorded on the north walk and the south aisle in plates 7
  // and 14. Individual clumps and the flower beds are interpretive.
  function ivy(f,u,h,v){
    for(let j=0;j<h*5;j++){
      const x=u+.058*Math.sin(.56*j),y=.19*j
      const spread=.14+.072*Math.cos(j*1.6)+.21*(j/(h*5))**4
      for(const k of signs){
        const a=x+k*spread*(.61+.23*Math.sin(j)),b=v+.09*Math.cos(j+k)
        s.ball(f.X(a,b),y+.13*k,f.Z(a,b),spread,.18,.15,
          ['#34442a','#526033','#47532d'][j%3])
      }
    }
  }
  const arcade=elevation(-18.61,13.35)
  for(const i of [-2,0,1])ivy(arcade,i*22.18/6,4.33,.23)
  for(const i of [-.5,1.5])ivy(south,i*3.82,7.64,.76)
  // The old cemetery (Dearmer p.42). Stone locations are approximate.
  s=ground
  for(const [x,z] of [[561.1,539.87],[566.2,545.11],[568.2,548.8],[557.1,536.24]]){
    const grave=frame(x,z,axis)
    grave.b(0,.16,0,2.07,.34,.92,shade)
    grave.b(0,.38,0,2.16,.14,1.04,pale)
    s.obstacle(x,z,2.15,1,axis)
  }
  s=ground.level(547,526)

  // Corpus Christi. Ridge endpoints are independently read from the
  // 25-inch sheet. A range has one level and one oriented footprint.
  function corpusFrame(x,z,X,Z,d){
    const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z)
    x=(x+X)/2
    z=(z+Z)/2
    s=ground.level(x,z)
    const f=frame(x,z,a)
    s.footprint(x,z,w,d,a)
    function body(h,opening=0,spring=0){
      const width=(w-opening)/2
      if(!opening){
        f.b(0,h/2-.68,0,w,h+1.36,d)
        s.obstacle(x,z,w,d,a)
        return
      }
      for(const k of signs){
        const u=k*(w+opening)/4
        f.b(u,h/2-.68,0,width,h+1.36,d)
        s.obstacle(f.X(u,0),f.Z(u,0),width,d,a)
      }
      const r=opening/2
      for(let j=0;j<18;j++){
        const t=j*pi/18,U=r*Math.cos(t),V=r*Math.cos(t+pi/18)
        const y=spring+r*Math.sin(t+pi/36)
        f.b((U+V)/2,(h+y)/2,0,U-V+.012,h-y,d)
      }
    }
    const side=k=>frame(f.X(0,k*d/2),f.Z(0,k*d/2),a+(k<0?pi:0))
    return {f,x,z,a,w,body,side}
  }

  // Main court and its gatehouse, centred on the crossed passage mark.
  s=ground
  const main=frame(611.32,440.91,.024)
  main.b(0,.025,0,24.63,.05,30.13,'#b79d7c')
  for(const d of signs){
    main.b(d*10.61,.06,0,.19,.04,26.82,pale)
    main.b(0,.06,d*13.41,21.41,.04,.19,pale)
  }
  const entry=corpusFrame(608.86,422.64,616.52,422.38,7.31)
  entry.body(13.57,3.62,3.38)
  for(const d of signs){
    const f=entry.side(d)
    f.arch(0,0,.07,3.62,5.19,1,true,true)
    for(const j of [-1,0,1])f.arch(j*.99,6.06,.08,.79,2.16,1)
    for(const j of signs){
      f.rod(3.31*j,7,.07,.59,.67,14,limestone,8)
      f.rod(3.31*j,14,.07,.84,.84,.55,pale,8)
      f.rod(3.31*j,14.91,.07,0,.63,1.31,shade,8)
    }
    for(let j=-3;j<=3;j++)f.b(j,13.94,.02,.57,.92,.48,pale)
    f.b(0,9.25,0,7.77,.31,.77,pale)
    f.b(0,11.2,.17,1.72,1.94,.21,shade)
    f.arch(0,10.4,.32,1.27,1.62,2)
  }
  function tudor(x,z,a,w,l,n,h,attic=false,filled=false){
    const range=frame(x,z,a)
    if(!filled)range.solid(0,0,w,l,h)
    roof(x,z,a,w,l,h,2.58,'#766e60')
    for(const k of signs){
      const g=frame(range.X(0,k*l/2),range.Z(0,k*l/2),a+(k<0?pi:0))
      for(const y of [.47,h/2,h-.22])g.b(0,y,0,w,.17,.36,pale)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        for(const y of [h*.268,h*.72]){
          g.b(u,y,.08,2.2,2.2,.21,pale)
          for(const j of [-1,0,1])g.b(u+j*.685,y,.21,.55,1.88,.09,glass)
          g.b(u,y+.27,.29,2.17,.084,.14,pale)
          g.b(u,y+1.12,.19,2.44,.13,.36,shade)
        }
        if(attic&&k>0){
          g.b(u,h+.85,-.87,1.46,1.72,1.33,limestone)
          g.sash(u,h+.83,-.16,.89,1.02)
          g.pediment(u,h+1.54,-.19,1.71,.68)
        }
      }
    }
  }
  function corpusWing(x,z,X,Z,d,n,h,attic=false){
    const wing=corpusFrame(x,z,X,Z,d)
    wing.body(h)
    tudor(wing.x,wing.z,wing.a,wing.w,d,n,h,attic,true)
  }
  corpusWing(590.97,423.31,608.86,422.64,6.82,5,8.38)
  corpusWing(616.52,422.38,631.87,421.93,6.93,4,8.38)
  corpusWing(595.97,465.09,594.74,426.33,7.66,9,8.37)
  corpusWing(627.61,425.26,628.46,455.58,9.18,7,8.46,true)
  corpusWing(599.68,460.61,620.88,460.41,8.96,5,7.87)
  // Narrow south-east passage through to the cloister and Fellows' Building.
  const link=corpusFrame(620.88,460.41,624.56,460.31,9.28)
  link.body(7.96,2.51,2.17)
  roof(link.x,link.z,link.a,link.w,9.28,7.96,2.58,'#766e60')
  for(const k of signs){
    link.side(k).arch(0,0,.09,2.51,3.425,1,true,true)
    link.side(k).sash(0,5.61,.08,1.61,1.98)
  }
  // Eastern service court. The outer range turns twice towards Merton Street.
  corpusWing(632.24,435.43,649.45,435.37,10.08,4,6.92)
  corpusWing(644.82,417.56,653.77,414.46,6.38,2,7.69)
  corpusWing(651.95,418.29,653.07,430.39,6.12,3,7.89)
  corpusWing(651.66,430.16,651.89,451.34,8.74,5,11.15)
  corpusWing(652.47,466.77,652.87,451.32,6.46,4,7.19)
  corpusWing(636.72,441.83,642.03,441.76,2.72,1,5.26)
  corpusWing(634.81,453.49,644.53,453.24,3.59,2,5.74)
  const chapel=corpusFrame(624.56,460.31,649.42,460.13,9.64)
  chapel.body(8.53)
  roof(chapel.x,chapel.z,chapel.a,chapel.w,9.64,8.53,2.43,slate)
  for(const k of signs){
    const g=chapel.side(k)
    g.b(0,8.31,0,chapel.w,.24,.52,pale)
    for(let j=-2;j<=2;j++)tracery(g,j*4.91,1.6,2.76,6.19,4)
    for(let j=-2.5;j<=2.5;j++){
      g.b(j*4.91,4,.32,.73,7.95,.79,limestone)
      g.b(j*4.91,8.01,.36,.89,.23,.92,pale)
    }
  }
  // The roofed walk beneath the chapel looks onto the long, narrow court.
  const walk=frame(636.87,466.14,.007)
  walk.b(0,3.54,0,24.33,.31,2.36,lead)
  for(let j=-4;j<=4;j++){
    walk.rod(j*2.95,1.72,.91,.19,.23,3.49,limestone,8)
    s.obstacle(walk.X(j*2.95,.91),walk.Z(j*2.95,.91),.42,.42,.007)
    if(j<4)walk.arch((j+.5)*2.95,.1,.88,2.56,3.31,1,true,true)
  }
  const fellows=corpusFrame(618.93,478.83,655.71,478.24,9.28)
  fellows.body(13.07,2.39,2.11)
  fellows.f.b(0,13.2,0,fellows.w+.16,.55,9.59,lead)
  for(const k of signs){
    const g=fellows.side(k)
    for(const y of [4.46,12.08,12.7])g.b(0,y,.09,fellows.w+.21,.22,.53,pale)
    g.arch(0,0,.12,2.39,3.305,1,true,true)
    for(let j=-5;j<=5;j++){
      for(const y of [2.41,6.51,10.02])if(j||y>3)g.sash(j*3.27,y,.08,1.52,2.18)
      if(j%3===0)g.b(j*3.27,13.95,-2.6,1.36,2,.87,shade)
    }
    g.pediment(0,12.66,.19,10.19,1.82)
  }
  corpusWing(652.68,473.68,652.75,466.67,6.05,2,7.19)
  corpusWing(620.88,474.38,620.62,465.02,4.63,2,6.79)
  // West lodgings and Garden Quad, leaving the north lawn clear.
  corpusWing(589.53,465.17,589.88,480.76,12.36,4,7.52)
  corpusWing(600.82,481.75,618.99,481.12,4.65,4,6.14)
  corpusWing(590.77,480.62,591.16,496.28,9.72,4,8.29)
  corpusWing(595.56,482.12,599.46,481.97,4.18,1,6.51)
  s=ground
  frame(607.93,473.25,.027).b(0,.033,0,16.55,.074,11.23,'#71874a')
  s=ground.level(611.32,440.91)
  // Turnbull's pelican dial. Gnomons and gilded bird above the stone shaft.
  const dial=frame(611.32,440.91)
  s.footprint(611.32,440.91,1.39,1.39,0)
  s.obstacle(611.32,440.91,1.39,1.39,0)
  for(let i=0;i<3;i++)dial.rod(0,.14+i*.17,0,1.32-i*.23,1.32-i*.23,.17,pale,8)
  dial.rod(0,1.84,0,.27,.41,2.72,shade,8)
  dial.b(0,3.57,0,.97,.97,.97)
  for(let j=0;j<4;j++){
    const g=frame(611.32,440.91,j*pi/2)
    for(let i=-4;i<=4;i++)g.line(0,3.94,i*.103,3.2,.5,.017,door)
    g.b(0,3.77,.76,.038,.038,.56,door,.53)
  }
  dial.rod(0,4.08,0,.71,.61,.16,pale,8)
  s.ball(611.32,4.51,440.91,.29,.35,.35,'#bc9346')
  s.ball(611.32,4.87,441.11,.135,.141,.15,'#c29e59')
  for(const k of signs)s.beam(611.32,4.37,440.91,611.32+k*.48,4.91,440.91,.15,'#b99557')
  s.beam(611.32,4.84,441.17,611.32,4.54,441.29,.071,'#c29e59')

  s=ground
  // Deanery garden. Christ Church Archive drainage plans, 1881 and
  // 1893, in Ptolemy Dean Architects' Library, Picture Gallery and
  // Canterbury Buildings statement (2024), p.25 figs.30–31. The old
  // northern service ranges were gone. The library had orangeries,
  // a small boiler house, and a garden running right up to the stairs.
  // Garden structures use the OS footprints. Elevations are inferred.
  function service(x,z,a,w,d,h,n,brick=false){
    s=ground.level(x,z)
    const f=frame(x,z,a)
    f.solid(0,0,w,d,h,brick?'#9e6e53':limestone)
    roof(x,z,a,w,d,h,d*.32,brick?'#6c5850':slate)
    for(const side of signs){
      const g=frame(f.X(0,d/2*side),f.Z(0,d/2*side),side===1?a:a+pi)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        if(j===0&&side===1){
          g.b(u,1.17,.04,1.31,2.61,.19,door)
          for(let i=-2;i<=2;i++)g.b(u+i*.239,1.19,.16,.214,2.42,.06,'#554230')
          for(const y of [.61,1.94])g.b(u,y,.21,1.09,.093,.05,glass)
          g.b(u,2.6,.19,1.63,.22,.47,pale)
        }else g.sash(u,1.81,.13,1.23,1.57)
        if(h>5)g.sash(u,4.71,.13,1.22,1.74)
      }
      g.b(0,h-.19,.14,w,.23,.48,pale)
      if(side<0)g.b(0,.41,.14,w,.23,.48,pale)
      const end=frame(f.X(side*w/2,0),f.Z(side*w/2,0),a+side*pi/2)
      end.sash(0,1.93,.08,1.21,1.56)
      if(h>5)end.sash(0,4.67,.08,1.21,1.7)
    }
    s=ground
  }
  // Boiler room at the south-east corner, before Wyatt's south range.
  service(548.82,430.02,turn,5.86,3.28,3.91,2,true)
  s=ground.level(548,430)
  for(const [y,w,h] of [[6.14,.79,5.08],[8.56,1.13,.26],[8.94,.88,.58]]){
    s.box(547.49,y,429.17,w,h,w,'#99654e',turn)
  }
  s=ground
  // Narrow court between the Killcanon walk and the Deanery. The
  // south-east corner provides the garden entry on the drainage plans.
  boundary(499.7,453.61,499.14,440.12,2.78)
  boundary(499.14,440.12,504.4,439.55,2.78)
  boundary(507.22,439.25,508.8,439.08,2.78)
  for(const [x,z] of [[504.4,439.55],[507.22,439.25]]){
    s.box(x,1.57,z,.68,3.29,.69,limestone,.107)
    s.box(x,3.22,z,.89,.21,.86,pale,.107)
    s.block(x,z,.69,.69)
  }
  boundary(508.8,439.08,508.23,434.39,2.78)
  boundary(509.87,455.2,509.43,450.5,2.48)
  service(502.81,448.91,.096,5.28,3.94,5.99,2)
  service(503.17,453.09,pi/2+.096,5.52,3.76,6.1,2)
  // Angle returns and bays on the east side of Tom, joined to its
  // rear wall. Sashes and panelled door sizes are approximate.
  const dean=frame(514.07,468.43,pi/2+.092)
  s=ground.level(513,468)
  for(let j=-3;j<=3;j++){
    const u=j*3.47
    if(j===1){
      dean.b(u,1.6,.29,1.56,3.21,.19,door)
      for(const k of signs)for(const y of [.87,2.34])dean.b(u+k*.37,y,.4,.58,1.21,.1,'#3b2e24')
      dean.pediment(u,3.34,.54,2.34,.67)
    }else dean.sash(u,1.94,.34,1.3,2.01)
    dean.sash(u,5.62,.34,1.49,2.29)
    dean.sash(u,8.72,.34,1.33,1.56)
  }
  for(const y of [.4,3.79,7.39,9.99])dean.b(0,y,.26,24.41,.2,.5,pale)
  s=ground
  service(518.94,493.27,turn,5.34,3.97,4.15,2)
  service(520.21,489.73,turn+pi/2,4.68,2.47,3.39,2)
  // The gate in the dividing wall leads into the canon's garden.
  boundary(515.16,484,518.52,483.63,2.72)
  boundary(520.36,483.43,583.23,476.51,2.72)
  for(const k of signs){
    const x=519.44+k*1.04,z=483.53-k*.114
    s.box(x,1.43,z,.57,2.99,.71,limestone,.11)
    s.box(x,2.96,z,.76,.22,.86,pale,.11)
    s.block(x,z,.58,.71)
  }
  s.box(519.44,2.69,483.53,1.77,.57,.59,limestone,.11)
  boundary(583.4,464,582.3,440.5,2.63)
  boundary(582.3,440.5,582.68,431.26,2.63)
  boundary(583.4,464,583.23,476.51,2.36)
  boundary(584,496,584,517,2.66)
  boundary(582,530,576,553,1.83)
  boundary(571.2,553.44,564,554,1.83)
  service(571.75,461.49,turn,7.89,5.55,4.46,2)
  service(579.05,460.58,turn,7.11,5.76,4.93,2,true)
  service(580.41,466.35,turn+pi/2,6.47,4.28,3.63,2,true)
  service(569.69,469.41,turn-pi/2,11.54,2.73,3.33,3)
  // Lighting and planting are conjectural. Leave the open central
  // lawn and its irregular eastern edge unobstructed, as on Fig.31.
  const green=['#526136','#677444','#78854b']
  for(const [x,z,h] of [
    [578,504,14],[597,530,11],[570,562,9],[606,508,16],
    [523,479,7.2],[575.8,451.42,8.91],[551.34,456.2,6.7],
    [568.6,382.5,8.52],[531.94,490.21,6.4]
  ])tree(s,x,z,h)
  function border(x,z,X,Z){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.82)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,a=x+(X-x)*t,b=z+(Z-z)*t
      const h=.44+.22*Math.sin(j*1.56)
      s.ball(a,h*.61,b,.72,h,.68,green[j%3])
      for(let k=0;k<3;k++)s.ball(a+.37*Math.sin(j+k),h*1.49,b+.38*Math.cos(j+k),.117,.116,.11,['#e6ce98','#af6556','#986d8a'][k])
    }
  }
  border(519,438,527,437)
  border(534,436,544,435)
  border(526,481.22,550.39,478.43)
  border(556.27,476.92,564.92,475.84)
  border(555.21,450.2,565.4,456.23)
  border(567.84,446.88,579.69,445.52)
  border(571,454.16,580.52,452)
  border(564.1,379,566.42,393.12)
  border(548.72,484.62,574.5,481.71)
  for(const [x,z,len] of [[577,518,17],[577,544,7],[583,487,16],[561,494,14]]){
    for(let j=0;j<len;j++){
      const u=x+.56*Math.sin(j),v=z+j-len*.5
      s.ball(u,.53,v,.97,.54+.22*Math.cos(j),.96,green[j%3])
      for(let t=0;t<4;t++)s.ball(u+.56*Math.sin(t+j),.94+.21*Math.cos(j+t),v+.55*Math.cos(t),.115,.107,.115,['#bd7b5b','#913c32','#dfcd9a'][j%3])
    }
  }
  s=ground.level(491,414)
  // Surviving south-west return of Peckwater, with open passage at its east corner.
  tudor(489.43,410.87,.115,13.47,11.2,4,13.63,true)
  tudor(488,420,.115,12,9,3,12.67)
  const returnEnd=frame(493.97,419.31,pi/2+.115)
  for(const k of signs){
    for(const y of [2.38,6.42,10.39])returnEnd.sash(2.01*k,y,.15,1.69,2.12)
    returnEnd.b(4.29*k,6.34,.2,.48,12.72,.58,pale)
  }
  for(const y of [.39,4.31,8.57,12.59])returnEnd.b(0,y,.25,9.21,.19,.66,pale)
  returnEnd.sash(0,13.77,.25,1.15,1.41)
}
