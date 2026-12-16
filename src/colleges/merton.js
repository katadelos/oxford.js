import {tree} from '../landscape/trees.js'
// Merton on the OS 25-inch plan. Building heights from the EA surface model.
// The east lawn follows the period boundary before the twentieth-century additions.
export function merton(ground){
  let s=ground.level(703,431)
  const ash='#bda884',trim='#dfceac',grey='#696966',pane='#394342',pi=Math.PI
  function view(x,z,a){
    const X=(u,v)=>x+u*Math.cos(a)+v*Math.sin(a),Z=(u,v)=>z+v*Math.cos(a)-u*Math.sin(a)
    function b(u,y,v,w,h,d,c=ash,p=0){s.box(X(u,v),y,Z(u,v),w,h,d,c,a,0,p)}
    function line(u,y,i,j,v,w=.13,c=trim){s.beam(X(u,v),y,Z(u,v),X(i,v),j,Z(i,v),w,c)}
    function solid(w,d,h){
      b(0,h/2-.65,0,w,h+1.3,d)
      s.footprint(x,z,w,d,a)
      s.obstacle(x,z,w,d,a)
    }
    function pointed(u,y,w,h,n){
      const foot=y+h-w*.62
      b(u,(foot+y)/2,.09,w,foot-y,.18,pane)
      for(let i=0;i<13;i++){
        const t=(i+.5)/13
        b(u,foot+t*w*.62,.09,w*(1-t*t*.5-t*.5),w*.62/13+.01,.18,pane)
      }
      for(let i=0;i<=n;i++){
        const r=i/n-.5,l=foot-y+w*.45*(1-Math.abs(r)*2)
        b(u+r*w,y+l/2,.24,.12,l,.15,trim)
      }
      for(let j=y+.6;j<foot;j+=.89)b(u,j,.19,w,.047,.08,ash)
      for(const k of [-1,1]){
        const U=t=>u+k*w*.5*(1-t*t*.5-t*.5)
        for(let j=0;j<7;j++)line(U(j/7),foot+j*w*.62/7,U((j+1)/7),foot+(j+1)*w*.62/7,.24,.19)
      }
      for(let i=0;i<12;i++){
        const t=i*pi/6,r=t+pi/6
        line(u+.14*w*Math.cos(t),foot+w*(.26+.14*Math.sin(t)),u+.14*w*Math.cos(r),foot+w*(.26+.14*Math.sin(r)),.29,.11)
      }
      b(u,y,.16,w+.44,.18,.45,trim)
    }
    return {b,line,X,Z,solid,pointed}
  }
  function range(x,z,X,Z,d,h,rise,n,style){
    s=ground.level((x+X)/2,(z+Z)/2)
    const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z),f=view((x+X)/2,(z+Z)/2,a)
    f.solid(w,d,h)
    const church=style==='chapel'||style==='hall',late=style==='fellows'
    for(const k of [-1,1]){
      f.b(0,h+rise/2,k*d/4,w+.24,.24,Math.hypot(d/2,rise)+.28,church?'#76807e':grey,k*Math.atan2(rise,d/2))
      const end=view(f.X(k*w/2,0),f.Z(k*w/2,0),a+k*pi/2)
      s.gable(end.X(0,0),h,end.Z(0,0),.28,rise,d,ash,a)
      for(const l of [-1,1])end.line(l*d/2,h,0,h+rise,.22,.23)
      if(church)end.pointed(0,2.15,d*.64,h-1,6)
      const g=view(f.X(0,d*k/2),f.Z(0,d*k/2),a+(k<0?pi:0))
      for(const y of [.44,h-.3])g.b(0,y,0,w,.22,.63,trim)
      if(late)for(const y of [3.47,6.59])g.b(0,y,.09,w,.17,.47,trim)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        if(church){
          g.pointed(u,style==='hall'?3.71:2.01,w/n*.63,h-(style==='hall'?4.62:3),3)
          const p=u-w/n/2
          for(let l=0;l<3;l++){
            const H=h*(.94-l*.31)
            g.b(p,H/2,.25+l*.29,.81,H,.63)
            g.b(p,H,.29+l*.29,.93,.23,.74,trim,.39)
          }
        }else{
          for(const y of late?[1.92,5.05,8.15]:h<7?[h*.26,h*.73]:[1.97,5.44]){
            const count=j%4===1?3:2
            g.b(u,y,.09,count*.55+.24,1.89,.22,trim)
            for(let i=0;i<count;i++)g.b(u+(i-(count-1)/2)*.55,y,.218,.43,1.62,.065,pane)
            g.b(u,y+.33,.26,count*.55,.081,.089,trim)
            g.b(u,y+1,.14,count*.55+.51,.16,.45,trim)
          }
          if(j%2===0&&style!=='mob'&&rise>2.1){
            g.b(u,h+.76,-.85,1.92,1.79,1.76,ash)
            g.b(u,h+.73,.09,1.18,1.29,.14,pane)
            g.b(u,h+.73,.18,.12,1.29,.11,trim)
            for(const l of [-1,1])g.line(u+l*1.06,h+1.59,u,h+2.81,.13,.2)
            s.gable(g.X(u,-.85),h+1.59,g.Z(u,-.85),1.82,1.22,1.92,ash,a+pi/2)
          }
          if(k===1&&j%3===1){
            f.b(u,h+rise,0,1.33,4.12,.91)
            f.b(u,h+rise+2,0,1.62,.24,1.11,trim)
          }
        }
      }
    }
  }
  // Chapel choir, transepts and square crossing with paired belfry openings.
  // Each pair is a ridge baseline in sheet metres. The choir and transepts
  // meet at the EA belfry centroid, rather than sharing the court bearings.
  range(679.65,419.65,714.4,411.15,10.6,13.9,4.1,7,'chapel')
  range(675.17,405.35,683.76,438.16,12.8,13.48,4.04,5,'chapel')
  s=ground.level(679.65,419.65)
  const tower=view(679.65,419.65,.248)
  tower.b(0,20,0,10.8,21,10.8)
  for(const y of [18.51,20.3,28.9,30.38])tower.b(0,y,0,11.5,.38,11.5,trim)
  for(let j=0;j<4;j++){
    const t=view(679.65,419.65,.248+j*pi/2),g=view(t.X(0,5.41),t.Z(0,5.41),.248+j*pi/2)
    for(const k of [-1,1]){
      g.pointed(k*2.09,21.24,3.31,6.96,3)
      for(let l=0;l<13;l++)g.b(k*2.09,21.55+l*.34,.22,3.14,.102,.09,'#726654')
    }
    for(let l=-4;l<=4;l++)g.b(l*1.23,30.94,0,.72,1.15,.61,trim)
    g.b(5,24,0,1.13,16,1.13)
    s.cyl(g.X(5,0),32.85,g.Z(5,0),.069,.94,4.02,trim,8)
  }

  // The OS convention marks roofed passages with diagonals. Keep a real
  // opening in the walk mesh while recording the whole covered footprint.
  function passage(a,b,A,B,d,h,rise,clear){
    const x=(a+A)/2,z=(b+B)/2,w=Math.hypot(A-a,B-b),yaw=Math.atan2(b-B,A-a)
    s=ground.level(x,z)
    const f=view(x,z,yaw),half=(w-clear)/2
    s.footprint(x,z,w,d,yaw)
    for(const k of [-1,1]){
      const u=k*(w+clear)/4
      f.b(u,h/2-.58,0,half,h+1.16,d)
      s.obstacle(f.X(u,0),f.Z(u,0),half,d,yaw)
      f.b(k*clear/2,1.27,0,.11,2.66,d,'#605040')
    }
    const spring=2.29,r=clear/2
    f.b(0,(h+spring+r)/2,0,clear,h-spring-r,d)
    for(let j=0;j<16;j++){
      const t=j*pi/16,v=t+pi/16
      const u=r*(Math.cos(t)+Math.cos(v))/2,y=spring+r*Math.sin((t+v)/2)
      f.b(u,(y+spring+r)/2,0,r*(Math.cos(t)-Math.cos(v))+.01,spring+r-y+.02,d)
      for(const k of [-1,1])f.line(r*Math.cos(t),spring+r*Math.sin(t),r*Math.cos(v),spring+r*Math.sin(v),k*(d/2+.09),.21)
    }
    for(const k of [-1,1]){
      f.b(0,h+rise/2,k*d/4,w+.16,.19,Math.hypot(rise,d/2)+.14,grey,k*Math.atan2(rise,d/2))
      f.b(0,h-.14,k*d/2,w+.21,.22,.45,trim)
      f.b(0,5.49,k*(d/2+.038),2.21,1.98,.19,pane)
      for(let i=-1;i<=1;i++)f.b(i*.67,5.49,k*(d/2+.16),.097,2,.16,trim)
      f.b(0,5.66,k*(d/2+.16),2.25,.114,.171,trim)
    }
    s.gable(x,h,z,w,rise,d,ash,yaw)
  }

  // Mob Quad: the sacristy abuts the choir. The old library returns on
  // the south and west, broken at the covered passage to the Grove.
  range(688.7,431.53,706.08,428.02,6.28,7.98,3.29,5,'mob')
  passage(685.73,438.09,686.65,441.38,8.58,7.94,3.33,2.18)
  range(686.65,441.38,692.97,463.96,8.58,7.94,3.33,7,'mob')
  range(692.09,462.13,706.03,458.46,8.65,8.05,3.31,4,'mob')
  passage(706.03,458.46,710.04,457.41,8.65,8.05,3.31,2.42)
  range(710.04,457.41,715.63,455.91,8.65,8.05,3.31,2,'mob')
  range(709.72,418.18,712.04,432.03,7.88,8.59,3.5,3,'mob')
  passage(712.04,432.03,713.05,435.59,7.86,8.49,3.54,2.35)
  range(713.05,435.59,718.22,456.11,7.71,8.17,3.4,5,'mob')
  // Treasury and the narrow service court east of the library.
  range(714.12,426.71,721.42,424.8,3.09,6.75,1.65,2,'mob')
  range(718.25,442.03,723.16,455.22,7.31,7.31,2.75,3,'mob')
  range(718.8,463.18,726.19,461.29,4.72,5.94,1.78,2,'mob')

  // Butterfield's detached Grove Building (1864), with its two returns.
  range(679.59,468.28,686.51,495.19,10.11,10.18,3.19,7,'fellows')
  range(671.25,474.19,679.72,471.98,7.8,9.84,3.55,2,'fellows')
  range(676.1,494.14,686.01,491.3,5.65,9.76,3.15,3,'fellows')

  // Front Quad south: buttery, hall, screens passage, eastern stair.
  range(723.31,419.51,725.07,430.18,8.17,9.07,3.26,3,'mob')
  range(726.19,425.01,747.74,419.28,10.76,12.06,4.6,5,'hall')
  passage(747.74,419.28,755.14,417.29,8.18,8.64,3.19,3.43)
  range(754.02,416.82,761.33,414.94,10.51,9.48,3.47,2,'fellows')

  // Fellows' Quad narrows towards the hall. Its eastern range turns at
  // the stair and again at the north court, independently of the library.
  range(727.29,434.37,736.81,465.41,9.38,9.74,3.51,8,'fellows')
  passage(725.72,429.28,727.29,434.37,9.38,9.74,3.51,2.63)
  range(734.08,466.14,754.97,460.24,9.67,9.78,3.47,6,'fellows')
  passage(754.97,460.24,759.08,459.05,9.67,9.78,3.47,2.45)
  range(759.08,459.05,780.38,452.78,9.67,9.78,3.47,6,'fellows')
  range(764.05,419.01,776.99,453.19,9.51,9.75,3.48,9,'fellows')
  range(760.22,395.74,764.13,419.3,13.27,9.33,3.61,6,'fellows')
  range(756.35,391.2,757.39,397.52,7.08,8.92,3.35,2,'gate')

  // Street gate, then the pre-Champneys two-storey St Alban Hall frontage.
  // The 1904–07 top storey and new warden's lodgings are excluded.
  range(709.44,398.17,716.88,396.19,7.26,8.13,2.64,2,'gate')
  passage(716.88,396.19,720.33,395.27,7.26,10.67,2.52,2.66)
  range(720.33,395.27,743.14,389.15,7.55,8.21,2.76,7,'gate')
  range(743.14,389.15,762.62,385.74,9.34,8.43,3.11,5,'gate')
  range(762.62,385.74,788.09,381.12,8.64,8.26,3.02,7,'gate')
  range(787.33,377.14,792.82,407.92,9.73,8.87,3.48,7,'gate')
  range(792.72,393.61,797.42,392.69,5.81,8.42,2.2,1,'gate')
  s=ground.level(718.6,395.73)
  const gate=view(718.6,395.73,.26)
  for(let j=-2;j<=2;j++)gate.b(j*.733,11.15,-3.68,.411,.91,.59,trim)
  for(const k of [-1,1])gate.b(k*1.655,5.25,-3.73,.356,10.51,.6,trim)

  // Kybald Street and the houses across Merton Street. Each street end
  // stays fixed while the back ranges follow their own party walls.
  function dwelling(x,z,X,Z,depth,h,rise,n,finish,door=0){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const offset=Math.min(n-1,door),doorU=w*((offset+.5)/n-.5)
    s=ground.level((x+X)/2+doorU*Math.cos(a),(z+Z)/2-doorU*Math.sin(a))
    const face=view((x+X)/2,(z+Z)/2,a)
    const u=face.X(0,-depth/2),v=face.Z(0,-depth/2)
    face.b(0,h/2-.53,-depth/2,w,h+1.06,depth,finish)
    s.footprint(u,v,w,depth,a)
    s.obstacle(u,v,w,depth,a)
    s.gable(u,h,v,w,rise,depth,finish,a)
    for(const k of [-1,1])face.b(0,h+rise/2,-depth/2+k*depth/4,w+.12,.19,Math.hypot(rise,depth/2)+.22,grey,k*Math.atan2(2*rise,depth))
    face.b(0,h,-.018,w+.11,.224,.427,trim)
    face.b(0,.39,.056,w,.74,.216,ash)
    const levels=h>7.8?3:2
    for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
      const p=w*((i+.5)/n-.5),y=h*(j+.553)/levels
      if(!j&&i===offset){
        face.b(p,1.229,.071,1.321,2.51,.191,'#514032')
        face.b(p,2.192,.185,1.05,.364,.071,pane)
        face.b(p,.054,.196,1.678,.272,.633,trim)
        face.b(p,2.597,.132,1.832,.161,.479,trim)
        for(const k of [-1,1])face.b(p+k*.742,1.279,.105,.163,2.573,.241,trim)
        continue
      }
      const width=Math.min(w/n-.83,1.227),height=j===levels-1?1.292:1.715
      face.b(p,y,.039,width+.23,height+.23,.18,trim)
      face.b(p,y,.156,width,height,.071,pane)
      for(const k of [-1,1])face.b(p+k*width/6,y,.208,.047,height,.056,trim)
      for(const t of [-.25,0,.25])face.b(p,y+t*height,.209,width,.057,.056,trim)
      face.b(p,y-height/2-.129,.133,width+.376,.14,.354,trim)
      face.b(p,y,-depth-.035,width,height,.14,pane)
    }
    const chimney=w/2-.71
    face.b(chimney,h+rise-.34,-depth/2,.824,3.259,1.306,'#934d3e')
    face.b(chimney,h+rise+1.243,-depth/2,.977,.212,1.561,'#a7705d')
    for(const k of [-1,1]){
      const q=-depth/2+k*.31
      s.cyl(face.X(chimney,q),h+rise+1.643,face.Z(chimney,q),.137,.171,.606,'#a86241')
    }
  }
  const brick='#975741',plaster='#d3c5ac'
  // The north lip of Kybald Street steps back at the alley mouth.
  dwelling(654.52,350.99,661.87,348.95,11.14,7.93,2.76,3,ash,1)
  dwelling(663.91,348.29,672.09,345.63,7.69,6.27,2.14,3,brick)
  dwelling(672.09,345.63,682.56,342.49,7.11,6.47,2.64,4,plaster,2)
  range(648.94,331.53,680.42,327.28,5.04,6.44,2.27,8,'gate')
  range(653.81,333.94,655.24,340.42,5.41,7.11,2.32,2,'gate')
  dwelling(667.16,395.51,681.33,391.64,10.84,8.56,2.91,5,ash,3)
  dwelling(681.33,391.64,700.19,386.65,9.85,7.56,2.49,6,plaster,1)
  dwelling(700.19,386.65,707.87,384.66,10.16,6.39,2.11,3,trim,2)
  dwelling(707.87,384.66,718.75,381.84,6.39,6.36,2.38,4,brick,1)
  passage(718,378.77,720.10,378.26,6.35,6.67,2.41,1.86)
  dwelling(720.83,381.35,734.82,378.42,8.92,7.01,2.74,4,ash,2)
  dwelling(741.57,376.47,746.84,375.16,5.29,5.34,1.85,2,brick,1)
  dwelling(766.78,370.4,771.62,369.35,5.66,5.51,1.91,2,trim)
  dwelling(786.97,366.46,793.09,365.14,13.82,8.83,3.04,2,plaster)
  dwelling(793.09,365.14,798.79,363.95,10.29,8.03,2.61,2,brick,1)
  dwelling(798.79,363.95,804.25,362.72,12.04,8.17,2.43,2,trim)
  dwelling(804.25,362.72,811.63,361.07,13.66,8.37,2.61,3,plaster,2)
  dwelling(811.63,361.07,818.02,359.64,13.51,7.81,2.82,2,brick)
  dwelling(824.13,358.64,835.73,356.47,13.34,8.93,3.37,4,ash,2)
  dwelling(835.73,356.47,841.26,355.92,14.76,8.79,3.14,2,plaster)
  dwelling(841.26,355.92,851.64,355.58,12.67,8.95,3.03,3,brick,1)
  dwelling(851.64,355.58,860.66,354.96,11.41,8.43,2.99,3,ash,2)
  dwelling(860.66,354.96,870.26,354.51,10.93,7.95,2.68,3,plaster)
  dwelling(870.26,354.51,875.18,353.82,9.84,8.25,3.61,2,brick,1)
  dwelling(875.18,353.82,884.94,351.93,7.92,8.79,3.07,4,ash,2)
  // Rear and service ranges. The breaks onto the street remain walled
  // forecourts and lanes, including the livery yard.
  range(662.77,362.47,669.26,385.29,8.39,7.19,2.58,6,'gate')
  range(658.81,360.84,682.34,353.98,7.44,7.06,2.94,6,'gate')
  range(678.16,354.97,680.12,362.37,7.09,6.14,2.05,2,'gate')
  range(693.92,349.35,712.96,344.55,5.49,6.53,2.21,5,'gate')
  range(696.48,351.19,699.02,359.52,6.78,6.08,2.46,2,'gate')
  range(703.97,373.51,706.11,382.59,4.53,5.57,1.86,2,'gate')
  range(703.24,356.22,707.33,374.18,8.69,6.56,2.46,4,'gate')
  range(716.84,351.55,747.74,344.28,13.24,8.06,3.23,7,'gate')
  range(748.14,351.13,750.18,362.04,5.53,7.31,2.44,3,'gate')
  range(717.82,356.91,720.57,370.17,2.16,5.24,1.25,3,'mob')
  range(721.66,370.67,738.25,366.77,5.63,5.96,2.03,4,'gate')
  range(760.18,357.6,777.84,354.76,12.49,7.44,3.04,5,'gate')
  range(772.42,367.59,782.29,365.51,3.94,5.41,1.61,3,'gate')
  range(789.67,334.46,813.39,333.65,7.15,8.51,2.72,6,'gate')
  range(800.37,339.05,801.38,352.51,9.41,8.23,2.97,4,'gate')
  range(789.68,347.89,791.12,354.67,4.84,5.85,1.59,2,'gate')
  range(812.68,325.41,814.49,348.07,7.06,8.11,2.63,5,'gate')

  function boundary(x,z,X,Z,height,width=.73){
    const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z)
    const f=view((x+X)/2,(z+Z)/2,a)
    f.solid(w,width,height)
    f.b(0,height+.076,0,w+.065,.152,width+.16,trim)
  }
  s=ground
  for(const [x,z,X,Z] of [
    [661.87,348.95,663.91,348.29],[682.17,357.16,685.05,369.84],
    [685.05,369.84,675.49,372.11],[675.49,372.11,678.32,382.42],
    [737.27,364.63,735.03,353.02],[735.03,353.02,719.63,357.01],
    [750.16,361.33,757.42,359.84],[757.42,359.84,759.84,371.76],
    [734.82,378.42,741.57,376.47],[746.84,375.16,766.78,370.4],
    [771.62,369.35,782.63,366.97],[818.02,359.64,824.13,358.64],
    [768.07,410.62,776.93,408.97],[776.93,408.97,776.66,406.75],
    [776.66,406.75,780.62,405.96],[780.62,405.96,780.97,407.32],
    [780.97,407.32,788.91,405.93],[795.44,407.21,800.56,406.78],
    [800.56,406.78,807.41,449.25],[794.42,376.43,846.33,366.96],
    [846.33,366.96,890.06,360.53]
  ])boundary(x,z,X,Z,2.42)
  // Old city wall, bastion and the return along the eastern garden.
  for(const [x,z,X,Z] of [
    [690.22,493.19,732.23,477.52],[732.23,477.52,762.12,467.15],
    [762.12,467.15,812.51,451.39],[812.51,451.39,852.92,441.08],
    [852.92,441.08,881.24,434.13],[881.24,434.13,890.06,360.53]
  ])boundary(x,z,X,Z,2.74,.91)
  s.cyl(813.73,1.34,451.42,3.53,3.84,3.37,ash,18)
  s.cyl(813.73,3.078,451.42,3.694,3.694,.181,trim,18)
  s.footprint(813.73,451.42,6.91,6.91,.26)
  s.obstacle(813.73,451.42,6.91,6.91,.26)

  // Surveyed central turf and gravel margin of Fellows' Quad. The older
  // Mob Quad and Front Quad retain hard paving without clipping the portals.
  const lawn=view(751.13,441.39,.301)
  lawn.b(0,.024,0,22.74,.093,25.21,'#73824b')
  for(const k of [-1,1]){
    lawn.b(k*11.93,.026,0,1.09,.082,27.41,'#b0a087')
    lawn.b(0,.026,k*13.17,22.74,.082,1.09,'#b0a087')
  }
  const garden=view(843.94,404.49,.172)
  garden.b(0,.014,0,69,.064,44,'#7b8754')
  for(const [x,z] of [[810,380],[821,378],[833,376],[844,374],[854,372],[868,370],[880,369],
    [844,386],[854,384],[869,382],[878,396],[874,410],[865,419],[834,427]]){
    tree(s,x,z,8.84+Math.abs(Math.sin(x*1.65))*4.17)
  }
}
