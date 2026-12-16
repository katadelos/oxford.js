import {tree as plant} from '../landscape/trees.js'
import {placed} from '../core/placement.js'

// St Bernard's, Laud's Canterbury Quad and Scott's first phase.
// Sources: SJC College Buildings and Fenton photograph (TW 2025 p. 6).
// The later OS north court is corrected from Jackson's Oxford Journal,
// 4 May 1878, as transcribed at oxfordhistory.org.uk/stgiles/tour/east/05_08_stjohns_new.html
export function stJohns(s){
  const P=Math.PI,R=P/2,D=[-1,1],face=(b,x,z,a=0)=>placed(b,x,z,a,0)
  const ground=face(s,242,-137,.195),datum=(x,z)=>face(s.level(...ground.point(x,z)),242,-137,.195)
  let p=datum(24,2)
  const ash='#c5af87',trim='#e6d5ad',warm='#b39970',grey='#8b795e',slate='#65645d',glass='#334448',oak='#5f3c2a',metal='#3c5045'
  function roof(b,w,d,e,r,c){
    b.gable(0,e,0,w,r,d,c)
    for(const k of D)b.box(0,e+r/2,k*d/4,w+.15,.17,Math.hypot(r,d/2)+.19,slate,0,0,k*Math.atan2(2*r,d))
    b.box(0,e+r,0,w+.18,.18,.28,grey)
  }
  function range(x,X,z,Z,e,r,ns=false,c=ash){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z
    p.box(u,e/2-.79,v,w,e+1.58,d,c)
    p.block(u,v,w,d)
    if(r)roof(face(p,u,v,ns?R:0),ns?d:w,ns?w:d,e,r,c)
  }
  function parapet(b,w,e){
    b.box(0,e+.11,0,w,.47,.41,ash)
    b.box(0,e-.13,.04,w+.17,.16,.55,trim)
    const n=Math.round(w/1.57)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      b.box(x,e+.58,0,w/n*.54,.57,.42,ash)
      b.box(x,e+.88,0,w/n*.54+.093,.106,.49,trim)
    }
  }
  function light(b,u,y,w,h,n=2,goth=false){
    b.box(u,y,0,w+.32,h+.31,.25,trim)
    b.box(u,y,.141,w,h,.09,glass)
    b.box(u,y-h/2-.163,.09,w+.49,.17,.42,grey)
    b.box(u,y+h/2+.19,.11,w+.62,.135,.39,trim)
    for(let j=1;j<n;j++)b.box(u+w*(j/n-.5),y,.229,.108,h,.148,trim)
    b.box(u,y+.08*h,.228,w,.11,.15,trim)
    if(!goth)return
    for(let j=1;j<h/.55;j++)b.box(u,y+h/2-.55*j,.194,w,.037,.042,grey)
    for(let j=0;j<n;j++)for(const k of D){
      const x=u+w*((j+.5)/n-.5)
      b.beam(x,y+h/2,.24,x+k*w/n/2,y+h/2-.51,.24,.11,trim)
      b.beam(x,y+.08*h,.24,x+k*w/n/2,y+.08*h-.4,.24,.094,trim)
    }
  }
  function arch(b,w,h,open=false){
    if(!open){
      b.box(0,h/2-.39,.073,w,h+.78,.183,oak)
      for(const y of [.54,1.81])b.box(0,y,.18,.88*w,.08,.077,'#302d26')
    }
    for(const k of D){
      b.box(k*(w/2+.154),h/2-.47,.11,.31,h+.94,.44,trim)
      for(const t of [0,.146]){
        b.beam(k*(w/2+t),.71*h,.273,k*(w*.34+t),h*.88,.273,.159,trim)
        b.beam(k*(w*.34+t),h*.88,.273,0,h+t,.273,.159,trim)
      }
      b.box(k*(w/2+.14),.71*h,.21,.44,.14,.5,warm)
    }
    b.box(0,h+.22,.148,w+.85,.16,.57,trim)
  }
  function rooms(b,len,n,e,doors=[],storeys=2,crown=true){
    if(crown)parapet(b,len,e)
    const step=len/n
    b.box(0,.4,0,len,.88,.26,warm)
    for(let j=0;j<n;j++){
      const x=step*(j+.5)-len/2
      for(let i=0;i<storeys;i++){
        if(i===0&&doors.includes(j))arch(face(b,x,0),1.52,2.74)
        else light(b,x,e*(i+.55)/storeys,Math.min(1.66,step-.93),e/storeys*.54)
      }
    }
  }
  function stack(x,z,y){
    p.box(x,y-.63,z,1.91,3.31,.88,warm)
    p.box(x,y+1.03,z,2.1,.23,1.12,trim)
    for(const k of [-1,0,1])p.cyl(x+k*.61,y+1.39,z,.17,.191,.61,grey,8)
  }
  function figure(b,x,y,z,c){
    b.box(x,y,z,.95,.21,.8,grey)
    b.cyl(x,y+.73,z,.28,.44,1.38,c,9)
    b.ball(x,y+1.27,z,.39,.27,.27,c)
    b.ball(x,y+1.69,z,.217,.296,.231,c)
    for(const k of D)b.beam(x+k*.33,y+1.33,z,x+k*.22,y+.76,z+.27,.176,c)
  }
  function gateway(x,X,z,w,h,tower=false){
    const d=X-x,u=(x+X)/2,a=1.68,l=w/2-a
    for(const k of D){
      const v=z+k*(a+l/2)
      p.box(u,h/2-.81,v,d,h+1.62,l,ash)
      p.block(u,v,d,l)
      const b=face(p,k===1?X:x,z,k*R)
      arch(b,a*2,3.94,true)
      if(!tower)continue
      parapet(b,w,h)
      parapet(face(p,u,z+k*w/2,k===1?0:P),d,h)
      for(const y of [4.6,9.25,h-1.21])b.box(0,y,.1,w+.11,.18,.36,trim)
      for(const j of D){
        b.box(j*(w/2-.31),h/2-.31,.11,.61,h+.62,.59,warm)
        for(const y of [4.66,9.26,h-.18])b.box(j*(w/2-.31),y,.19,.83,.23,.78,trim)
        b.box(j*2.55,7.37,.13,.81,2.48,.24,grey)
        b.gable(j*2.55,8.61,.24,.51,.61,.99,trim,R)
        light(b,j*2.36,h-2.44,.52,1.54,1)
      }
      b.box(0,7.05,.54,3.31,3.82,1.11,ash)
      light(face(b,0,1.1),0,7.12,2.76,2.8,3,true)
      for(const j of D){
        light(face(b,j*1.655,.55,j*R),0,7.12,.73,2.81,1)
        b.box(0,7.05+j*1.86,.54,3.57,.23,1.37,trim)
        b.beam(j*1.39,5.13,1.13,j*.63,4.45,.12,.25,warm)
      }
      b.box(0,h-3.12,.126,1.37,2.78,.27,grey)
      b.gable(0,h-1.79,.28,.74,.93,1.63,trim,R)
      if(k<0)figure(b,0,h-4.27,.46,trim)
    }
    p.box(u,(h+3.96)/2,z,d,h-3.96,2*a,ash)
    for(let i=0;i<9;i++)for(const k of D){
      const t=i/8,depth=.07+1.61*t*t
      p.box(u,2.87+i*.132,z+k*(a-depth/2),d,.147,depth,warm)
    }
  }
  range(-4,3,-15,-.3,8.24,2.89,true)
  range(-4,3,8.3,29,8.24,2.89,true)
  gateway(-4.38,3.71,4,8.6,14.69,true)
  for(const k of D){
    const x=k===1?3:-4
    rooms(face(p,x,-7.65,k*R),14.69,4,8.24,k>0?[1]:[])
    rooms(face(p,x,18.65,k*R),20.7,6,8.24,k>0?[1,4]:[])
  }
  range(3,39,20.8,29,8.24,2.96)
  rooms(face(p,21,20.8,P),36,10,8.24,[1,5,8])
  rooms(face(p,21,29),36,10,8.24)
  for(const x of [8,19,32])stack(x,25,11.35)
  for(const z of [-11,13,24])stack(-.45,z,11.31)

  // North side of Front Quad. Open screens passage separates Hall and Chapel.
  range(-4,20,-26,-15,9.07,4.41,false,warm)
  range(22.7,49.4,-26,-15,9.07,4.41)
  p.box(21.35,6.25,-20.5,2.7,5.64,11,ash)
  roof(face(p,21.35,-20.5),2.7,11,9.07,4.41,ash)
  for(const k of D){
    const b=face(p,0,k===1?-15:-26,k===1?0:P)
    arch(face(b,k*21.35,0),2.7,3.47,true)
    light(b,k*21.35,6.39,1.79,3.4,2,true)
    for(const x of [5.84,11.14,16.44,25.21,29.94,34.67,39.4,44.13]){
      if(k===1&&x>38)continue
      light(b,k*x,5.11,2.87,5.47,4,true)
      b.box(k*(x-2.24),4.07,.21,.58,9,.61,warm)
    }
  }
  parapet(face(p,21,-15),36,9.07)
  light(face(p,49.4,-20.5,R),0,5.48,6.45,6.18,7,true)
  p.cyl(21.4,13.39,-20.5,1.24,1.47,2.24,ash,8)
  p.cyl(21.4,15.94,-20.5,.06,1.47,3.01,slate,8)

  // Canterbury Arcade. Free-standing columns leave two covered walks.
  for(const [x,X] of [[39,47.8],[90.3,94.2]]){
    range(x,X,-8,6.21,8.85,0,true)
    range(x,X,11.39,25.8,8.85,0,true)
    gateway(x,X,8.8,5.18,8.85)
  }
  range(39,47.8,-15,-8,8.85,0)
  range(39,47.8,25.8,29,8.85,0)
  roof(face(p,45.35,7,R),44,12.7,8.85,2.49,ash)
  roof(face(p,90.72,8.8,R),33.6,6.95,8.85,3.12,ash)
  rooms(face(p,39,-4.39,-R),21.22,6,8.85,[2])
  rooms(face(p,39,18.61,-R),14.42,4,8.85,[1])
  light(face(p,39,8.8,-R),0,6.44,2.84,3,3,true)
  range(47.8,94.2,-15,-8,8.85,2.76)
  range(47.8,94.2,25.8,35,8.85,3.43)
  range(49.4,59.9,35,50.3,8.76,2.95,true)
  rooms(face(p,54.65,50.3),10.5,3,8.76)
  for(const k of D){
    rooms(face(p,69.5,k===1?-8:25.8,k===1?0:P),37,10,8.85,[1,4,8])
    rooms(face(p,71,k===1?35:-15,k===1?0:P),46.4,12,8.85)
    const b=face(p,k===1?51.4:87.25,8.9,k*R)
    const depth=k===1?3.6:3.05
    b.box(0,6.49,-depth/2,33.8,4.73,depth,ash)
    parapet(b,33.8,8.85)
    b.box(0,4.39,0,33.8,.26,.45,trim)
    const pitch=33.8/9
    for(let i=-4;i<=4;i++){
      const x=i*pitch
      if(i)light(b,x,6.51,2.24,3.18,3,true)
      for(let j=0;j<16;j++){
        const t=P*(j+.5)/16,h=2.38+1.62*Math.sin(t)
        b.box(x+1.74*Math.cos(t),2.38+1.74*Math.sin(t),0,.34,.37,.61,trim,0,t)
        b.box(x+1.62*Math.cos(t),h+(4.17-h)/2,-.03,.36,4.17-h,.43,ash)
      }
      b.box(x,4.04,.19,.42,.51,.39,warm)
    }
    for(let i=-4.5;i<5;i++){
      const x=i*pitch
      b.cyl(x,1.26,0,.201,.274,2.46,trim,12)
      for(const y of [.14,2.32])b.box(x,y,0,.69,.33,.71,warm)
      b.ball(x,3.69,.276,.24,.28,.21,warm)
      b.ball(x,3.65,.472,.066,.078,.088,trim)
      const [a,d]=b.point(x,0)
      p.obstacle(a,d,.55,.55,0)
    }
    for(const j of D)for(const x of [2.01,2.74])for(const y of [2.15,6.75]){
      b.cyl(x*j,y,.49,.23,.3,4.28,trim,12)
      for(const d of D)b.box(x*j,y+d*2.07,.52,.69,.28,.85,warm)
    }
    for(const y of [4.45,9.06,9.4])b.box(0,y,.43,6.52,.229,1.1,trim)
    b.box(0,6.71,.21,2.36,3.81,.57,grey)
    b.box(0,5.08,.65,1.62,1.35,1.04,trim)
    figure(b,0,5.82,.9,metal)
    for(let j=0;j<18;j++){
      const t=P*(j+.5)/18
      b.box(3.04*Math.cos(t),9.55+1.58*Math.sin(t),.55,.6,.24,1.04,trim,0,Math.atan2(-1.58*Math.cos(t),3.04*Math.sin(t)))
    }
    b.ball(0,9.98,.76,.52,.59,.33,warm)
    for(const x of [58,73,87])stack(x,k===1?30.4:-11.5,12)
  }
  rooms(face(p,94.2,.12,R),16.2,4,8.85)
  rooms(face(p,94.2,17.67,R),16.38,4,8.85)
  // Scott gateway of 1880, then the two older houses retained until 1899.
  p=datum(10,-74)
  range(-5.5,4.1,-74.9,-55.43,10.94,3.96,true)
  gateway(-5.54,5.12,-78,6.2,16.1,true)
  for(const k of D)rooms(face(p,k===1?4.1:-5.5,-65.17,k*R),19.46,5,10.94,[],3)
  for(const z of [-71,-59])stack(-.7,z,14.69)
  for(const [z,Z,c] of [[-89.33,-81.1,'#a97457'],[-109.47,-89.33,'#c9b69a']]){
    range(-4.3,7.72,z,Z,9.21,3.71,true,c)
    const b=face(p,-4.3,(Z+z)/2,-R)
    rooms(b,Z-z,Z-z>10?6:3,9.21,[0],3,false)
    b.box(0,9.19,.12,Z-z,.32,.62,trim)
    if(z>-90){
      b.box(1.16,1.67,.36,4.81,2.42,.39,oak)
      for(let i=-2;i<=2;i++)b.box(i*.89+1.16,1.71,.58,.78,1.99,.073,glass)
    }
    stack(1.71,z+2,13.24)
    range(7.72,19.86,z,z+5.91,4.6,2.37,false,c)
  }
  range(34.6,43.5,-107,-94,4.05,2.96,true,warm)
  range(31.84,39.6,-88.43,-67,7.61,3.09,true)
  range(39.6,54.21,-75.5,-68.33,6.36,2.85)
  range(49.12,54.21,-68.33,-56.18,6.36,2.61,true)
  range(32.44,40.12,-54,-26,7.56,3.25,true)
  range(40.12,47,-44.2,-26,6.53,2.57,true)
  range(-4.51,9.52,-37.83,-26,8.17,3.83)
  range(3.15,9.51,-45.25,-37.83,8.17,3.23,true)
  rooms(face(p,32.44,-40,-R),28,7,7.56,[1,5],2,false)
  rooms(face(p,31.84,-77.71,-R),21.4,6,7.61,[0],2,false)
  rooms(face(p,-4.51,-31.91,-R),11.8,3,8.17,[],2,false)
  rooms(face(p,9.52,-35.68,R),19.25,5,8.17,[3],2,false)
  function line(w,pts,isWall=false){
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[X,Z]=pts[i],a=(x+X)/2,d=(z+Z)/2,l=Math.hypot(X-x,Z-z),r=Math.atan2(z-Z,X-x)
      if(isWall){
        ground.box(a,1.19,d,l+.15,3.15,w,warm,r)
        ground.box(a,2.81,d,l+.17,.21,w+.14,trim,r)
        ground.obstacle(a,d,l,w,r)
      }else ground.box(a,.061,d,l+.31,.061,w,'#b7a78c',r)
    }
  }
  for(const pts of [
    [[-5.48,-55.5],[-4.51,-37]],[[6,-109],[45,-105],[49,-98],[54,-74]],
    [[8,-89],[39,-89]],[[8,-81],[32,-81]],[[54,-70],[99,-73],[99,-83],[213,-105],[241,32],[105,42],[94,35]],
    [[99,-73],[102,-23],[93,-15]],[[54,-56],[48,-26]]
  ])line(.48,pts,true)
  for(const [x,z,w,d] of [
    [21,2.9,36,35.8],[69.3,8.9,43,33.8],[18,-57,27,47],[73,-43,47,54]
  ])ground.box(x,.019,z,w,.092,d,'#77864a')
  // The garden tapers towards Parks Road. Keep the turf inside its walls.
  for(let i=0;i<48;i++){
    const x=95.5+i*3
    const north=x<100?-22:x<213?-83-(x-99)*22/114:-105+(x-213)*137/28
    const south=x<105?35+(x-94)*7/11:42-(x-105)*10/136
    ground.box(x,.019,(north+south)/2,3,.092,south-north,'#77864a')
  }
  line(3.12,[[-5,4],[10,4],[33,8.8],[109,8.8]])
  line(3.25,[[6,4],[6,-12],[36,-12],[36,18],[6,18],[6,4]])
  line(2.83,[[21.35,-12],[21.35,-38],[18,-55],[18,-78],[-5,-78]])
  line(2.84,[[50,9],[53,-5],[85,-5],[85,23],[53,23],[53,9]])
  line(3.55,[[99,9],[99,-16],[113,-23],[126,-26],[145,-21],[169,-25],[189,-19],[205,-23],[210,-36],[196,-77],[186,-86],[171,-88],[121,-80],[109,-74],[104,-61],[106,-39],[112,-29],[134,-29],[151,-22]])
  line(3.55,[[99,9],[100,32],[108,36],[166,30],[209,27],[219,18],[220,6],[209,-29]])
  line(1.9,[[127,-80],[135,-63],[148,-60],[159,-69],[161,-82]])
  line(2.17,[[136,-29],[143,-48],[155,-53],[170,-41],[173,-25]])
  function tree(x,z,h){
    plant(s,...ground.point(x,z),h)
    ground.obstacle(x,z,.57,.57,0)
  }
  for(const [x,z] of [[26,-70],[109,-59],[112,-38],[114,-72],[136,-53],[144,-36],[143,-78],[168,-51],[163,-42],[190,-34],[200,-37],[156,-77],[159,-62],[162,-19],[174,-17],[206,21],[211,17]])tree(x,z,8+(x*x%7))
  for(let j=0;j<12;j++)tree(116+j*9.5,38-j*.55,8+j%5)
  for(let j=0;j<14;j++)tree(205+j*2.15,-95+j*8.57,11+j%4)
}
