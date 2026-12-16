import {tree} from '../landscape/trees.js'
import {placed} from '../core/placement.js'

// 25-inch plan on the axis of Broad Street. Ridge and tower heights
// from EA surface minus terrain. Waterhouse frontage after the 1905
// postcard at oxfordhistory.org.uk/broad/buildings/north/balliol_college.html.
export function balliol(s){
  const P=Math.PI,R=P/2,D=[-1,1],face=(b,x,z,a=0)=>placed(b,x,z,a,0)
  const ground=face(s,364,46,.216)
  function frame(x,z){
    return face(s.level(...ground.point(x,z)),364,46,.216)
  }
  let p=frame(0,0)
  const ash='#c6af88',warm='#b89c74',light='#e4d2aa',dark='#967858',iron='#444643',slate='#54585a',glass='#344041',oak='#573727'
  function roof(b,w,d,e,h,c=ash){
    b.gable(0,e,0,w,h,d,c)
    for(const k of D){
      b.box(0,e+h/2,k*d/4,w+.16,.16,Math.hypot(h,d/2)+.17,slate,0,0,k*Math.atan2(2*h,d))
      b.box(0,e,k*d/2,w+.1,.21,.34,iron)
    }
    b.box(0,e+h,0,w+.13,.19,.24,dark)
  }
  function range(x,X,z,Z,e,h,ns=false,c=ash){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z
    p.box(u,e/2-.86,v,w,e+1.72,d,c)
    p.block(u,v,w,d)
    if(h)roof(face(p,u,v,ns?R:0),ns?d:w,ns?w:d,e,h,c)
  }
  function window(b,x,y,w,h,n=2,point=false){
    const t=y+h/2
    b.box(x,y,0,w+.27,h+.26,.21,light)
    b.box(x,y,.13,w,h,.081,glass)
    for(let i=1;i<n;i++)b.box(x+w*(i/n-.5),y,.18,.097,h,.146,light)
    b.box(x,y+.11*h,.183,w,.093,.143,light)
    b.box(x,y-h/2-.116,.12,w+.47,.17,.4,warm)
    if(!point)return
    const r=w*.48
    b.gable(x,t,.04,.28,r+.23,w+.38,light,R)
    b.gable(x,t,.168,.093,r,w,glass,R)
    for(let i=1;i<h/.59;i++)b.box(x,t-i*.59,.166,w,.04,.041,iron)
    for(const k of D){
      b.beam(x,t+r+.25,.22,x+k*(w/2+.23),t,.22,.12,dark)
      b.beam(x,t+r,.24,x+k*w*.26,t-.05,.24,.107,light)
    }
    for(let i=0;i<n;i++)for(const k of D){
      const u=x+w*((i+.5)/n-.5)
      b.beam(u,t,.23,u+k*w/n/2,t-.47,.23,.079,light)
    }
  }
  function portal(b,w,h,open=false){
    const spring=.61*h
    if(!open){
      b.box(0,spring/2-.44,.05,w,spring+.88,.18,oak)
      b.gable(0,spring,.06,.2,h-spring,w,oak,R)
      for(const y of [.5,1.53])b.box(0,y,.18,w*.89,.081,.09,iron)
    }
    for(const k of D)for(let j=0;j<3;j++){
      const a=w/2+.086+j*.19,z=.36-j*.096,c=j===1?warm:light
      b.box(k*a,spring/2-.47,z,.17,spring+1,.24,c)
      b.box(k*a,spring,z,.22,.19,.39,light)
      b.beam(k*a,spring,z,k*a*.69,h*.87+j*.12,z,.18,c)
      b.beam(k*a*.69,h*.87+j*.12,z,0,h+j*.19,z,.18,c)
    }
  }
  function passage(b,w,d,h){
    for(let i=0;i<10;i++){
      const t=(i+.5)/10,a=w/2*(t<.67?.46*t:.31+(t-.67)*2.09)
      for(const k of D)b.box(k*(w-a)/2,h*(.61+.39*t),0,a,h*.041,d,warm)
    }
    for(const k of D)portal(face(b,0,k*d/2,k===1?0:P),w,h,true)
  }
  function bay(b,x,y,w,h){
    const f=face(b,x,0)
    f.box(0,y,.49,w,h,1.04,ash)
    window(face(f,0,1.02),0,y,w-.4,h-.45,3)
    for(const k of D){
      window(face(f,k*w/2,.51,k*R),0,y,.68,h-.46,1)
      f.box(0,y+k*h/2,.55,w+.24,.22,1.33,light)
      f.beam(k*w*.4,y-h/2,1,k*w*.23,y-h/2-1.19,0,.28,warm)
    }
    for(let i=0;i<5;i++)f.box(0,y-h/2-.21-i*.21,.46-i*.09,w*(1-i*.15),.215,1-i*.17,warm)
  }
  function dormer(b,x,w,e,r){
    b.box(x,e+.68,-1.34,w,1.78,2.83,ash)
    b.gable(x,e+1.53,-1.31,2.89,r,w,ash,R)
    for(const k of D){
      b.box(x+k*w/4,e+1.53+r/2,-1.28,3,.128,Math.hypot(w/2,r)+.16,slate,R,0,k*Math.atan2(r,w/2))
      b.beam(x,e+1.54+r,.24,x+k*(w/2+.17),e+1.42,.24,.169,light)
    }
    window(b,x,e+.62,w*.58,1.94,w>3?2:1,true)
    b.ball(x,e+1.5+r+.16,.23,.145,.29,.145,warm)
  }
  function stack(x,z,y,a=0){
    const b=face(p,x,z,a)
    b.box(0,y-1.36,0,2.11,5.93,.94,warm)
    for(const h of [1.1,1.69])b.box(0,y+h,0,2.39,.24,1.15,ash)
    for(const i of [-1,0,1])b.cyl(i*.62,y+2.04,0,.186,.22,.67,dark,8)
  }
  function belt(b,w,y,c=light){b.box(0,y,.075,w,.184,.356,c)}
  function turret(x,z,y,h,r){
    p.cyl(x,y,z,r,r,h,ash,8)
    p.cyl(x,y+h/2+.14,z,r+.16,r+.11,.31,light,8)
    p.cyl(x,y+h/2+r*1.64+.33,z,.05,r+.12,r*3.28,slate,8)
    p.ball(x,y+h/2+r*3.28+.36,z,.136,.23,.135,dark)
  }

  // Brackenbury Buildings and the Master's Lodgings. The arch is
  // traversable under the tower, with no ground-level collision slab.
  range(-23,-3.27,-5.76,4.27,11.05,5.7)
  range(3.27,15,-5.76,4.27,11.05,5.7)
  range(15,24.15,-29.1,4.27,11.05,5.84,true)
  for(const k of D){
    const a=k*2.49
    p.box(a,9.65,-.78,1.56,22.3,10.8,ash)
    p.block(a,-.78,1.56,10.8)
    p.box(0,20.69+k*.36,-.78,7.04,.31,11.27,light)
  }
  p.box(0,12.76,-.78,3.42,16.12,10.8,ash)
  passage(face(p,0,-.78),3.42,10.8,4.7)
  turret(-2.71,-5.34,17.45,8.23,1.39)
  for(const k of D){
    const b=face(p,0,-.78+k*5.4,k===1?0:P)
    for(const h of [9.99,14.12,18.43,19.4])belt(b,6.59,h)
    for(let i=-5;i<=5;i++){
      b.box(i*.566,19.99,.104,.294,.48,.122,glass)
      b.box(i*.566,18.98,.15,.24,.4,.41,warm)
    }
    window(b,0,16.32,2.36,3.09,3)
    for(const i of D){
      window(b,i*1.69,11.98,.61,2.2,1,true)
      b.beam(i*1.45,7.32,.23,0,4.86,.23,.243,light)
      b.beam(i*1.02,13.22,.25,0,14.33,.25,.187,light)
    }
    bay(b,0,8.37,3.41,2.85)
    b.box(0,12.31,.29,1.24,1.79,.49,warm)
    b.ball(0,12.74,.62,.28,.31,.26,light)
    b.cyl(0,12.04,.64,.21,.39,1.06,light,8)
    b.box(0,5.91,.41,.99,.98,.42,light)
    b.gable(0,6.4,.41,.43,.39,1.01,light,R)
    b.ball(0,5.97,.66,.34,.38,.1,dark)
  }
  const front=face(p,0,4.27)
  for(const [x,w] of [[-13.14,19.72],[13.71,20.9]]){
    const b=face(front,x,0)
    for(const y of [.5,4.14,7.99,10.88])belt(b,w,y)
    for(let i=0;i<Math.floor(w/.44);i++)b.box(-w/2+.25+i*.44,10.66,.121,.24,.35,.35,dark)
  }
  for(const x of [-20.86,-16.78,-12.74,-8.64,-4.92,4.92,8.42,12.81]){
    const tall=x< -10
    window(front,x,tall?2.69:2.25,tall?2.48:1.72,tall?3.19:1.96,tall?3:2,true)
    if(x===8.42)bay(front,x,6.1,2.53,3.17)
    else window(front,x,6.14,2.03,2.49,2,true)
    dormer(front,x,Math.abs(x)<6?2.35:3.44,10.08,2.78)
  }
  const end=face(front,19.575,0)
  for(const k of D){
    end.beam(k*4.68,10.88,.16,0,17.04,.16,.22,light)
    window(end,k*2.98,2.14,1.57,2.02)
    window(end,k*2.67,9.53,.9,1.97,1,true)
    window(end,k*2.07,6.13,1.17,2.48,1)
  }
  bay(end,0,6.03,2.92,3.59)
  window(end,0,12.71,1.69,2.24,2,true)
  turret(23.61,3.74,10.1,8.8,.73)
  for(const x of [-18.72,-6.59,10.55])stack(x,-.82,17.7)
  for(const z of [-6.85,-19])stack(19.6,z,17.38,R)
  function rooms(b,len,n,floors,doors=[],attic=false){
    const pitch=len/n
    for(let j=0;j<floors;j++)belt(b,len,j*3.47+.42,warm)
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5)-len/2
      for(let j=0;j<floors;j++){
        if(!j&&doors.includes(i))portal(face(b,x,0),1.53,2.84)
        else window(b,x,2+j*3.47,Math.min(2.06,pitch-.91),2.09,3)
      }
      if(attic)dormer(b,x,Math.min(2.78,pitch-.31),floors*3.47+.12,1.98)
    }
  }
  rooms(face(p,15,-17.43,-R),23.34,6,3,[1,4],true)
  rooms(face(p,24.15,-12.52,R),33.4,8,3,[],true)
  rooms(face(p,-13.13,-5.76,P),19.7,5,3,[1],true)
  rooms(face(p,9.14,-5.76,P),11.72,3,3,[0],true)
  // Old Hall, library and Butterfield's chapel
  range(-34,-23,-22.8,-5.76,8.63,2.68,true,warm)
  range(-34,-23,-38.43,-25.8,10.03,4.2,true,warm)
  p.box(-28.5,6.38,-24.3,11,5.24,3,warm)
  passage(face(p,-28.5,-24.3,R),3,11,3.76)
  range(-23,-.4,-35.2,-27.2,8.36,2.79,false,warm)
  for(const k of D){
    const b=face(p,k===1?-23:-34,-14.28,k*R)
    for(let j=-2;j<=2;j++){
      window(b,j*3.32,5.76,1.96,3.34,3,true)
      if(j)window(b,j*3.32,1.89,1.61,1.91)
      else portal(b,1.61,2.69)
    }
    rooms(face(p,-11.7,k===1?-27.2:-35.2,k===1?0:P),22.6,6,2,[2])
    window(face(p,k===1?-23:-34,-32,k*R),0,6.01,4.46,4.62,5,true)
  }
  range(-.4,23.5,-39.1,-29.1,10.51,7.46,false,'#caad86')
  for(const k of D){
    const b=face(p,11.55,k===1?-29.1:-39.1,k===1?0:P)
    for(const y of [1.2,2.8,8.76,9.01,10.23])belt(b,23.9,y,dark)
    for(let i=-2;i<=2;i++)window(b,i*4.68,5.84,2.69,4.63,3,true)
    for(let i=-2.5;i<3;i++){
      b.box(i*4.68,4.68,.31,.66,10.49,.81,ash)
      b.box(i*4.68,2,.72,.78,4.99,.61,warm)
      b.box(i*4.68,9.94,.33,.81,.23,1.12,light)
    }
  }
  const east=face(p,23.5,-34.1,R)
  window(east,0,7.04,5.53,6.9,5,true)
  for(const k of D)east.beam(0,18,.1,k*5,10.56,.1,.25,light)
  turret(1.27,-38.12,13.41,8.89,2.01)
  for(const k of D)window(face(p,1.27,-38.12+1.89*k,k===1?0:P),0,16.07,.82,1.69,1,true)

  // South-west return and Salvin's ranges along St Giles
  p=frame(-51,-17)
  range(-79.65,-30,-5.05,4.75,10.55,3.19)
  range(-49.5,-34,-12.32,-5.05,9.39,3.84)
  range(-34,-23,-5.76,-1.22,8.49,2.91)
  range(-30,-27,-1.22,4.75,9,2.86,true)
  rooms(face(p,-53.32,4.75),52.64,14,3,[],false)
  rooms(face(p,-59.8,-5.05,P),20.6,5,3,[2])
  rooms(face(p,-41.75,-12.32,P),15.49,4,2,[0],true)
  for(const x of [-75,-64,-55,-42,-32])stack(x,-.51,13.57)
  function western(A,B,w,n,h){
    const [x,z]=A,[X,Z]=B,l=Math.hypot(X-x,Z-z),a=Math.atan2(x-X,z-Z)
    p=frame((x+X)/2,(z+Z)/2)
    const b=face(p,(x+X)/2,(z+Z)/2,a)
    b.box(0,h/2-.97,0,w,h+1.94,l,ash)
    p.obstacle((x+X)/2,(z+Z)/2,w,l,a)
    p.footprint((x+X)/2,(z+Z)/2,w,l,a)
    roof(face(b,0,0,R),l,w,h,3.67)
    for(const k of D){
      const f=face(b,k*w/2,0,k*R)
      rooms(f,l,n,3,k===1?[1,n-2]:[])
      for(let i=0;i<=n;i+=3){
        const u=(i+.5)*l/n-l/2
        if(i<n)dormer(f,u,3.21,h-.52,2.11)
        if(i<n&&k===1){
          const [a,d]=b.point(0,-u)
          stack(a,d,h+3.95,R+Math.atan2(x-X,z-Z))
        }
      }
    }
  }
  western([-74.86,-5],[-74.47,-47],9.54,11,10.27)
  western([-74.47,-47],[-82.46,-100],9.67,14,10.02)
  western([-82.46,-100],[-81.04,-135],9.78,9,10.55)
  // Dining hall, stairs and older service buildings
  p=frame(-42,-123)
  range(-76.3,-48.5,-134.7,-126.55,9.23,4.03)
  range(-78.31,-60,-118.64,-110.36,8.28,4.19)
  range(-60,-54.16,-146,-134.7,9.66,3.14,true)
  range(-85,-60,-148,-142,7.91,3.27)
  range(-74,-62,-141.99,-134.7,6.51,3.23)
  rooms(face(p,-69.11,-110.36),18.24,5,2,[0],true)
  rooms(face(p,-62.4,-126.55),27.8,7,2,[4],true)
  range(-48.5,-12.61,-134.7,-119.31,12.71,6.57)
  range(-44.2,-15.77,-142,-134.7,7.95,3.56)
  range(-17,-11.23,-119.31,-106.38,8.81,3.87,true)
  range(-11.23,-6.29,-112.72,-94.35,8.11,3.19,true)
  rooms(face(p,-17,-112.85,-R),12.92,3,2,[0])
  const hall=face(p,-30.555,-119.31)
  for(const y of [1,3.9,4.47,12.28])belt(hall,35.89,y)
  for(let i=-3;i<=3;i++){
    const x=i*5
    if(i===-3)portal(face(hall,x,0),2.59,3.61)
    else window(hall,x,2.21,2.13,1.88,3)
    window(hall,x,7.73,3.19,5.37,4,true)
  }
  for(let j=-3.5;j<4;j++){
    hall.box(j*5,5.89,.25,.64,13.14,.82,ash)
    hall.box(j*5,3.39,.61,.78,7.76,.49,warm)
    hall.box(j*5,7.35,.47,.86,.21,.9,light)
  }
  for(const k of D)window(face(p,k===1?-12.61:-48.5,-127,k*R),0,9,6.03,6.39,6,true)
  turret(-47.8,-120,12.71,6.3,1.34)
  // Eastern garden boundary turns at the west end of the chapel.
  function wall(x,z,X,Z){
    const u=(x+X)/2,v=(z+Z)/2,w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    ground.box(u,1.36,v,w,3.2,.48,warm,a)
    ground.box(u,2.97,v,w+.16,.19,.68,light,a)
    ground.obstacle(u,v,w,.48,a)
  }
  wall(-6.63,-94.4,3.92,-59.8)
  wall(3.92,-59.8,6.43,-39)
  wall(-12.65,-134.6,-10.89,-111.27)
  wall(-76.28,-126.7,-77.35,-119)
  // Dashed gravel paths and lawns on the survey
  const gravel='#c2ae8f',grass='#74844b'
  function lawn(x,z,w,d){ground.box(x,.016,z,w,.09,d,grass)}
  function path(w,...points){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i]
      ground.box((x+X)/2,.062,(z+Z)/2,Math.hypot(X-x,Z-z)+.59,.052,w,gravel,Math.atan2(z-Z,X-x))
    }
  }
  lawn(-4,-16.47,38,21.73)
  for(const z of [-8.53,-24.29])path(4,[-22.97,z],[14.9,z])
  for(const x of [-20.51,0,12.93])path(3.7,[x,-25.47],[x,-7.36])
  path(1.74,[-19,-24.44],[0,-8.73],[13,-24.44])
  path(3.4,[0,-9],[0,5])
  lawn(-51.6,-60.8,36,94.78)
  lawn(-20,-77.21,28.3,75.84)
  lawn(-38.67,-109.39,41.4,19.6)
  path(3.15,[-23,-24.3],[-38,-24.3],[-44,-29],[-43,-105],[-46,-110],[-46,-119])
  path(3.34,[-66,-8],[-66,-83],[-70,-103],[-52,-110],[-45,-109],[-22,-109],[-11,-98],[-10,-54],[-14,-46],[-43,-46],[-63,-51],[-66,-62],[-10,-62])
  path(2.74,[-68,-81],[-45,-81],[-45,-107])
  for(const [x,z,h] of [[-58,-27,10],[-64,-24,6],[-55,-29,7],[-53,-76,11],[-14,-50,5],[-68,-101,6],[-37,-41,6]]){
    tree(s,...ground.point(x,z),h)
  }
}
