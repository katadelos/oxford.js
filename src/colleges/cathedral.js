import {bed,gravel} from '../landscape/cover.js'
import {buildPeckwater,buildLibrary,buildCanterbury} from './houseCourts.js'
import {face} from '../architecture/range.js'
import {cathedralChurch,southLodgings} from './houseCathedral.js'
import {framedSash} from '../core/sash.js'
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
      framedSash(b,u,y,v,w,h,glass,pale,shade,3,4)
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
  buildPeckwater(s)
  // Christ Church, Gardens: the lawns date from 1936. Both Archive
  // plans (1881 & 1893) show an open court. Use gravel with flagged walks.
  s=ground
  const court=frame(526.33,389.2,turn)
  bed(face(ground,526.33,389.2,turn),0,3,46.03,51.86,gravel)
  for(const k of signs){
    court.b(k*21.26,.061,3,2.8,.043,50.67,'#b2a58f')
    court.b(0,.062,3+24.5*k,39.81,.044,2.81,'#b2a58f')
    for(let i=-14;i<=14;i++){
      court.b(k*21.26,.084,3+i*1.71,2.8,.011,.021,shade)
      court.b(i*1.36,.089,3+24.5*k,.024,.012,2.81,shade)
    }
  }
  bed(face(ground,565,419,turn),0,0,23.6,27,gravel)
  s=ground.level(530,424)
  // Earth 174° and 354° obliques. The two elevations are quite
  // different: a seven-bay Corinthian front and a projecting rear stair.
  const library=frame(530,424.7,turn)
  buildLibrary(face(s,530,424.7,turn+pi))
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
  buildCanterbury((x,z,a)=>face(ground.level(x,z),x,z,a))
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
  cathedralChurch(face(s,547.5,524,axis))
  function elevation(u,v,a=0){
    return frame(crossing.X(u,v),crossing.Z(u,v),axis+a)
  }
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
  // The south range continues the Chapter House walk down the slope.
  southLodgings(face(ground.level(546,567),546,567.68,axis+pi/2))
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
  for(const i of [-.5,1.5])ivy(elevation(14.1,9.18),i*3.82,7.64,.76)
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
  service(503.05,451.74,pi/2+.096,2.13,3.76,6.1,1)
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
