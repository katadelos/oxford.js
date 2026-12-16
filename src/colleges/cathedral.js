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
    function b(u,y,v,w,h,l,col=limestone,pitch=0){s.box(X(u,v),y,Z(u,v),w,h,l,col,a,0,pitch)}
    function rod(u,y,v,r,t,h,col=pale,n=10){s.cyl(X(u,v),y,Z(u,v),r,t,h,col,n)}
    function line(u,y,i,j,v,w=.13,col=pale){s.beam(X(u,v),y,Z(u,v),X(i,v),j,Z(i,v),w,col)}
    function solid(u,v,w,l,h,color=limestone){
      b(u,h/2-1,v,w,h+2,l,color)
      const n=Math.ceil(w/2)
      for(let k=0;k<n;k++){
        const i=u-w/2+(k+.5)*w/n
        s.block(X(i,v),Z(i,v),Math.abs(c)*w/n+Math.abs(d)*l,Math.abs(d)*w/n+Math.abs(c)*l)
      }
    }
    function pediment(u,y,v,w,h,col=limestone){
      s.gable(X(u,v),y,Z(u,v),.29,h,w,col,a+pi/2)
      b(u,y,v,w+.35,.19,.53,pale)
      for(const k of signs)line(u+k*w/2,y,u,y+h,v+.17,.21)
    }
    function sash(u,y,v,w,h){
      b(u,y,v,w+.29,h+.3,.24,shade)
      b(u,y,v+.13,w,h,.11,glass)
      b(u,y-h/2-.12,v+.16,w+.51,.16,.4,pale)
      for(const k of [-1,0,1])b(u,y+k*h/4,v+.21,w,.05,.048,pale)
      for(const k of signs)b(u+k*w/6,y,v+.21,.044,h,.042,pale)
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
  // Peckwater: three ranges turning around one court, a tall fourth side for the library.
  function peck(x,z,a,w,n){
    const {b,solid,rod,sash,pediment}=frame(x,z,a)
    solid(0,0,w,8.6,11.15,'#bda884')
    roof(x,z,a,w,8.6,11.15,2.77,slate)
    for(const y of [.42,3.42,10.36,10.78,11.14])b(0,y,4.42,w,.22,.59,pale)
    for(let k=0;k<n;k++){
      const u=(k-(n-1)/2)*w/n
      if(k===Math.floor(n/2)){
        b(u,1.56,4.46,1.75,3.1,.22,door)
        pediment(u,3.1,4.59,2.95,.68)
      }else sash(u,1.92,4.35,1.28,1.87)
      sash(u,5.46,4.35,1.56,2.52)
      sash(u,8.74,4.35,1.49,1.98)
      b(u,11.99,2.89,1.47,1.71,1.66,slate)
      sash(u,12.01,3.76,.88,1.06)
      pediment(u,12.72,3.69,1.61,.59,slate)
      if(k%3===1){
        b(u,13.6,-.7,1.68,3.32,.79,shade)
        b(u,15.16,-.7,1.93,.28,.96,pale)
        for(const j of [-1,0,1])rod(u+j*.51,15.68,-.7,.17,.2,.87,shade)
      }
      for(const y of [2,5.4,8.7])b(u,y,-4.36,1.35,1.91,.18,glass)
    }
    for(let k=0;k<=n;k++){
      const u=(k-n/2)*w/n
      b(u,6.9,4.49,.49,6.85,.41,limestone)
      for(const y of [3.7,9.98,10.2])b(u,y,4.59,.8,.22,.63,pale)
    }
    pediment(0,11.18,4.59,w/n*5.14,3.45)
  }
  peck(522.5,363,.112,58,17)
  peck(496.5,389,pi/2+.112,43,13)
  peck(552,382,-pi/2+.112,43,13)
  const court=frame(525,388,.112)
  court.b(0,.025,0,49,.05,51,'#beaa85')
  for(const i of signs)for(const j of signs){
    court.b(i*11,.076,j*11,16,.065,16,'#728449')
    for(const k of signs){
      court.b(i*11,.076,j*11+k*8,11,.06,4,'#728449')
      court.b(i*11+k*8,.076,j*11,4,.06,11,'#728449')
    }
  }
  court.rod(0,.09,0,3.4,3.4,.08,'#6c8043',32)
  const library=frame(531,425,.112)
  library.solid(0,0,46,13.6,17.9)
  library.b(0,18.17,0,45,.55,13,lead)
  for(const k of signs){
    const face=frame(library.X(0,k*6.8),library.Z(0,k*6.8),.112+(k<0?pi:0))
    for(const y of [.53,5.08,5.57,16.55,17,17.96])face.b(0,y,.17,46.6,.27,.73,pale)
    for(let j=-5;j<=5;j++){
      const u=j*4.06
      face.arch(u,.68,.12,2.23,3.78,2,true)
      face.sash(u,10.82,.13,2.31,6.16)
      face.pediment(u,14.26,.33,3.13,.96)
      if(j===-5||j===5||Math.abs(j)<=2){
        for(const d of signs){
          if(d<0&&[-1,0,1,2].includes(j))continue
          const p=u+d*1.99
          face.rod(p,10.91,.64,.41,.52,10.66)
          for(const y of [5.89,15.67,16.29])face.rod(p,y,.64,.71,.66,.38)
          face.b(p,16.42,.64,1.54,.31,1.53,pale)
        }
      }
    }
    face.pediment(0,17.04,.63,20.8,2.9)
    const end=frame(library.X(k*23,0),library.Z(k*23,0),.112+k*pi/2)
    for(const d of [-1,0,1]){
      end.arch(d*3,.59,.1,2.1,3.86,2,true)
      end.arch(d*3,7,.1,2.36,d?6.57:8,3,true)
    }
    end.pediment(0,17.63,0,13.78,2.04)
  }
  // Canterbury Gate and the smaller court beyond the library.
  function canterbury(x,z,a,w,n,gate=false){
    const f=frame(x,z,a)
    if(gate){
      for(const k of signs)f.solid(k*(w+4)/4,0,(w-4)/2,6.3,10.7)
      f.b(0,7.9,0,4,5.6,6.3)
    }else f.solid(0,0,w,6.3,10.7)
    roof(x,z,a,w,6.3,10.7,1.71,lead)
    for(const k of signs){
      const g=frame(f.X(0,k*3.15),f.Z(0,k*3.15),a+(k<0?pi:0))
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*w/n
        if(!gate||Math.abs(u)>2.4){
          g.sash(u,2,.07,1.41,2.08)
          g.sash(u,5.58,.07,1.5,2.32)
        }
        g.sash(u,8.83,.07,1.36,1.72)
      }
      g.b(0,10.57,.09,w,.32,.66,pale)
      if(gate){
        g.arch(0,0,.09,4,5.5,1,true,true)
        g.pediment(0,10.67,.39,10.9,2.2)
        for(const i of [-4,-2.65,2.65,4]){
          g.rod(i,5.3,.45,.31,.43,10.6)
          for(const y of [.45,10.1])g.b(i,y,.48,1,.38,.94,pale)
        }
      }
    }
  }
  canterbury(566,399, .112,25,7)
  canterbury(580,414,-pi/2+.112,36,11,true)
  canterbury(569,436,pi+.112,27,7)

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
  function church(x,z,a,w,l,eaves,ridge,bays,lights,cap=lead){
    const f=frame(x,z,a)
    f.solid(0,0,w,l,eaves)
    roof(x,z,a,w,l,eaves,ridge-eaves,cap)
    for(const side of signs){
      const g=frame(f.X(0,l*side/2),f.Z(0,l*side/2),a+(side<0?pi:0))
      g.b(0,eaves-.22,0,w,.24,.52,pale)
      for(let i=0;i<bays;i++){
        const u=(i-(bays-1)/2)*w/bays
        if(eaves>11)g.arch(u,9.17,.13,1.94,eaves-9.77,2,true)
        else tracery(g,u,1.6,w/bays*.58,eaves-2.33,lights)
      }
      if(eaves<12)for(let i=0;i<=bays;i++){
        const u=(i-bays/2)*w/bays
        g.b(u,1.37,.44,.93,2.74,1.12,shade)
        g.b(u,eaves/2,.32,.78,eaves-.51,.73,limestone)
        g.b(u,eaves-.56,.37,.91,.24,.96,pale)
      }
    }
  }
  church(546.5,524,axis,54,9.2,13.52,15.58,13,2)
  church(547.5,524,axis+pi/2,40,9.1,13.69,15.68,10,2)
  for(const side of signs){
    church(531,524.7+side*6.63,axis,22,4.87,7.55,9.32,5,3)
    church(562.1,523.41+side*6.65,axis,19.51,4.69,8.66,10.65,4,3)
  }
  church(561.22,510.05,axis,20.4,7.9,8.9,11.73,5,3,slate)
  church(560.48,548,axis,18.25,9.7,10.55,15.17,4,4,slate)
  function eastEnd(x,z,w,h,rose){
    const f=frame(x,z,pi/2+axis)
    // Scott's reconstruction: twin Norman openings, triforium arcade and wheel.
    for(const y of [.53,1.19,h-.39])f.b(0,y,.14,w,.23,.71,pale)
    if(rose){
      for(const side of signs){
        const u=side*1.51
        f.arch(u,1.68,.13,2.06,4.76,1,true)
        for(const d of signs){
          f.rod(u+d*1.19,3.53,.38,.138,.15,3.82,pale)
          f.rod(u+d*1.19,5.4,.38,.24,.18,.32,shade)
          for(let y=1.95;y<5.29;y+=.45)f.b(u+d*.47,y,.24,.91,.031,.046,shade)
          f.b(u+d*.5,3.53,.25,.046,3.61,.047,'#887b66')
        }
        f.b(u,3.93,.24,.085,4.48,.084,shade)
        for(let i=0;i<16;i++){
          const a=i*pi/16,b=a+pi/16
          f.line(u+1.21*Math.cos(a),5.41+1.21*Math.sin(a),u+1.21*Math.cos(b),5.41+1.21*Math.sin(b),.4,.21,i%2?pale:shade)
        }
      }
      for(const y of [6.86,8.44])f.b(0,y,.21,7.71,.22,.71,shade)
      for(let j=-3;j<=3;j++)f.arch(j*.96,7,.21,.77,1.21,1,true)
      s.cyl(f.X(0,.23),10.96,f.Z(0,.23),2.05,2.05,.2,'#414f52',24,pi/2)
      for(let i=0;i<12;i++){
        const t=i*pi/6
        f.line(.34*Math.sin(t),10.96+.34*Math.cos(t),1.52*Math.sin(t),10.96+1.52*Math.cos(t),.44,.132)
        roselet(f,1.55*Math.sin(t+pi/12),10.96+1.55*Math.cos(t+pi/12),.42,.363,10,.11)
      }
      for(const r of [.39,1.96,2.15])roselet(f,0,10.96,.41,r,32,.15,r===2.15?shade:pale)
    }else tracery(f,0,1.56,w*.648,h-2.4,w>6?5:2,.18)
    for(const k of signs){
      const u=k*(w/2-.24)
      for(let j=0;j<4;j++){
        const height=h*(.97-j*.233),depth=.78+j*.39
        f.b(u,height/2,depth/2,.81,height,depth,limestone)
        f.b(u,height-.03,depth-.17,.93,.21,.58,pale,.48)
        f.b(u,height-.25,depth,.86,.11,.12,shade)
      }
      f.rod(u,h-.05,.39,.08,.61,1.98)
      s.block(f.X(u,1),f.Z(u,1),1.91,.91)
    }
  }
  eastEnd(573.5,522.89,9.2,13.52,true)
  eastEnd(571.85,516.4,4.69,8.66)
  eastEnd(571.85,529.67,4.69,8.66)
  eastEnd(571.41,509.63,7.9,8.9)
  eastEnd(569.6,547.6,9.7,10.55)
  crossing.b(0,18,0,9.48,12.2,9.48)
  for(const y of [16,17.2,22.61,23.88])crossing.b(0,y,0,10,.27,10,pale)
  for(let i=0;i<4;i++){
    const f=frame(547.5,524,axis+i*pi/2)
    for(const j of [-1,0,1]){
      f.arch(j*2.48,17.81,4.79,1.46,4.28,1)
      for(let y=18;y<20.89;y+=.31)f.b(j*2.48,y,4.95,1.29,.107,.12,shade)
    }
    for(const j of [-1.5,-.5,.5,1.5])f.rod(j*2.48,19.87,4.94,.19,.2,5.28)
    f.pediment(0,24,4.52,5.61,3.57)
    f.arch(0,24.23,4.8,1.03,2.14,1)
    for(let j=-7;j<=7;j++)f.b(j*.644,23.54,4.8,.29,.77,.25,shade)
    f.rod(4.06,22.09,4.06,.88,.88,8.29,limestone,8)
    f.rod(4.06,26.1,4.06,1.09,1.09,.34,pale,8)
    f.rod(4.06,28.3,4.06,.04,.98,4.27,shade,8)
    f.rod(4.06,30.58,4.06,.08,.16,.51,pale)
  }
  crossing.rod(0,33.3,0,.11,5.11,19.1,'#ad9f85',8)
  for(let j=0;j<8;j++){
    const t=j*pi/4
    s.beam(crossing.X(5.1*Math.sin(t),5.1*Math.cos(t)),23.84,crossing.Z(5.1*Math.sin(t),5.1*Math.cos(t)),547.5,42.94,524,.105,pale)
  }
  crossing.rod(0,43.51,0,.047,.09,1.74,door)
  crossing.b(0,43.82,0,.88,.081,.081,door)

  // Chapter-house range and open cloister walks. Keep the west return open to Tom Quad.
  church(548.2,560,axis+pi/2,32,9.4,9.62,13.4,7,3,slate)
  church(532,570,axis,23,10.6,10.96,14.41,5,3,slate)
  const yard=frame(532,548,axis)
  yard.b(0,.039,0,24,.065,32,'#ad9c81')
  yard.b(0,.089,0,16,.071,23,'#71874a')
  function gallery(x,z,a,w,n){
    const f=frame(x,z,a)
    f.b(0,4.38,0,w,.37,3.69,lead)
    f.b(0,4.09,1.52,w,.46,.51,pale)
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*w
      f.rod(u,1.99,1.58,.204,.23,3.91,limestone,8)
      f.rod(u,.25,1.58,.32,.35,.49,shade,8)
      f.rod(u,2.62,1.58,.36,.31,.24,pale,8)
      s.block(f.X(u,1.58),f.Z(u,1.58),.45,.45)
      if(i<n)f.arch(u+w/(2*n),.22,1.48,w/n-.38,3.81,1,true,true)
    }
  }
  gallery(531.6,534.86,axis,22.2,8)
  gallery(541.37,548.73,axis-pi/2,28,10)
  gallery(532.7,562.36,axis+pi,22.2,8)
  gallery(521.38,549.4,axis+pi/2,28,10)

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
  // Trees against the precinct and the low wall between the gardens.
  const green=['#526136','#677444','#78854b']
  for(const [x,z,h] of [[578,504,14],[597,530,11],[570,562,9],[606,508,16],[533,453,11],[569,470,8]])tree(s,x,z,h)
  const garden=frame(548,480,.09)
  garden.solid(0,0,62,.58,1.74,shade)
  garden.b(0,1.79,0,62,.19,.76,pale)
  for(const d of signs)garden.b(d*30.76,1.04,0,.83,2.1,.85)
  for(const [x,z,len] of [[577,518,17],[575,548,11],[583,487,16],[561,499,23]]){
    for(let j=0;j<len;j++){
      const u=x+.56*Math.sin(j),v=z+j-len*.5
      s.ball(u,.53,v,.97,.54+.22*Math.cos(j),.96,green[j%3])
      for(let t=0;t<4;t++)s.ball(u+.56*Math.sin(t+j),.94+.21*Math.cos(j+t),v+.55*Math.cos(t),.115,.107,.115,['#bd7b5b','#913c32','#dfcd9a'][j%3])
    }
  }
  s=ground.level(527,396)
  // Surviving north-west return of Peckwater, with open passage at its east corner.
  tudor(491,409,.115,19,11.2,4,13.63,true)
  tudor(488,420,.115,12,9,3,12.67)
}
