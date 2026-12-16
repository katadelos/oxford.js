import {tree} from '../landscape/trees.js'
import {placed} from '../core/placement.js'

// East ends and party walls follow the 25-inch map. Surface minus terrain
// supplies the roof levels. Slender spires are lost in the one-metre DSM.
export function unionWest(s){
  const pi=Math.PI,D=[-1,1],cream='#e3d4b6',stone='#c5af8a',ash='#b49e7c',marl='#968369'
  const brick='#9f5741',dark='#312d29',oak='#60402c',glass='#354047',slate='#515357',iron='#344039'
  function origin(x,z,yaw){return placed(s.level(x,z),x,z,yaw,0)}
  function length(A,B){return Math.hypot(B[0]-A[0],B[1]-A[1])}
  function line([x,z],[X,Z]){return origin((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))}
  function wall(A,B,h,col,d=.47){
    const f=line(A,B),w=length(A,B)
    f.box(0,h/2-.47,0,w,h+.94,d,col)
    f.block(0,0,w,d)
    f.box(0,h,0,w+.09,.17,d+.15,cream)
  }
  function roof(p,w,d,h,r,col=slate){
    for(const k of D){
      p.box(k*w/4,h+r/2,d/2,Math.hypot(w/2,r)+.35,.17,d+.33,col,0,-k*Math.atan2(2*r,w))
      p.gable(0,h,k===1?d-.16:.16,.34,r,w,stone,pi/2)
      p.box(k*w/2,h,d/2,.21,.25,d+.43,slate)
      p.beam(k*w/2,h,-.11,0,h+r,-.11,.24,cream)
    }
    p.box(0,h+r,d/2,.24,.16,d+.45,marl)
  }
  function aisleEnds(p,d,inner,outer,h,r){
    for(const k of D)for(const z of [.12,d-.12]){
      const w=outer-inner
      // A half gable sharing its inner edge with the nave wall.
      p.gable(k*inner,h,z,.25,r,w*2,stone,pi/2)
      p.beam(k*inner,h+r,z,k*outer,h,z,.21,cream)
    }
  }
  function pointed(p,x,y,z,r,h,color,w){
    for(const k of D){
      let u=x+k*r,v=y
      for(let j=1;j<=9;j++){
        const a=j*pi/18,X=x+k*r*Math.cos(a),Y=y+h*(Math.sin(a)*.62+.38*(1-Math.cos(a)))
        p.beam(u,v,z,X,Y,z,w,color)
        u=X;v=Y
      }
    }
  }
  function gothic(p,x,base,w,h,n=1,door=false){
    const rise=Math.min(w*.71,h*.39),y=base+h-rise
    const fill=door?oak:glass
    p.box(x,(y+base)/2,-.06,w,y-base,.16,fill)
    for(let j=0;j<16;j++){
      const a=(j+.5)*pi/32
      p.box(x,y+rise*(Math.sin(a)*.62+.38*(1-Math.cos(a))),-.063,w*Math.cos(a),rise*.082,.16,fill)
    }
    for(const k of D)p.box(x+k*w/2,(y+base)/2,-.174,.147,y-base,.22,cream)
    pointed(p,x,y,-.175,w/2,rise,cream,.163)
    pointed(p,x,y,-.147,w/2+.18,rise+.21,marl,.131)
    p.box(x,base,-.16,w+.53,.15,.34,ash)
    if(door){
      for(const k of D)for(let j=0;j<5;j++)p.box(x+k*w*(j+.5)/10,y*.46,-.161,.021,y*.92,.048,dark)
      for(const k of D)for(const a of [.43,1.83])p.box(x+k*w*.31,a,-.194,w*.32,.064,.073,iron)
      p.box(x,y*.55,-.19,.089,y*1.09,.091,dark)
    }else{
      for(let i=1;i<n;i++)p.box(x+w*(i/n-.5),(y+base)/2,-.187,.116,y-base,.17,stone)
      for(let j=0;j<n;j++)pointed(p,x+w*((j+.5)/n-.5),y-.67,-.184,w/(2*n),.85,stone,.1)
      for(let v=base+.69;v<y-.33;v+=.68)p.box(x,v,-.163,w,.036,.045,iron)
    }
  }
  function wheel(p,x,y,r,n){
    for(let j=0;j<24;j++){
      const a=j*pi/12,b=a+pi/12
      p.beam(x+r*Math.cos(a),y+r*Math.sin(a),-.23,x+r*Math.cos(b),y+r*Math.sin(b),-.23,.14,cream)
    }
    for(let j=0;j<n;j++){
      const a=j*2*pi/n
      p.beam(x,y,-.24,x+r*Math.sin(a),y+r*Math.cos(a),-.24,.076,ash)
      p.cyl(x+.59*r*Math.sin(a),y+.59*r*Math.cos(a),-.251,r*.236,r*.236,.102,'#75473a',8,0,pi/2)
    }
    p.cyl(x,y,-.27,.125,.125,.1,cream,10,0,pi/2)
  }
  function buttress(p,x,h){
    for(const [k,a] of [[.43,1.04],[.72,.8],[1,.6]]){
      p.box(x,k*h/2-.33,-a*.42,a,k*h+.66,a,stone)
      p.box(x,k*h,-a*.53,a+.15,.33,a+.43,cream,0,0,-.27)
    }
  }
  function cross(p,x,y,z){
    p.box(x,y+.69,z,.172,1.67,.18,cream)
    p.box(x,y+.98,z,.96,.149,.19,cream)
  }
  // Charles Bell's Wesley Memorial Church, 1878. Bell's published
  // drawing specifies 130 ft including the octagonal spire.
  {
    const p=origin(127.15,203.46,-1.171),w=16.42,d=30.61
    p.box(0,3.68,d/2,w,9.2,d,stone)
    p.box(0,8.89,d/2,10.26,1.36,d,stone)
    p.block(0,d/2,w,d)
    aisleEnds(p,d,5.13,8.21,8.27,1.3)
    roof(p,10.26,d,9.55,6.03)
    for(const k of D){
      p.box(k*6.67,8.92,d/2,3.65,.18,d,slate,0,-k*.4)
      const side=placed(p,k*w/2,d/2,-k*pi/2,0)
      for(let i=-2;i<=2;i++){
        gothic(side,i*4.93,2.64,2.43,5.42,2)
        buttress(side,i*4.93-2.37,7.77)
      }
    }
    p.block(0,-.64,4.14,1.28)
    gothic(p,0,4.19,6.02,9.18,4)
    for(const k of D){
      buttress(p,k*4.39,10.73)
      pointed(p,k*1.47,8.4,-.22,1.47,2.31,cream,.14)
      wheel(p,k*1.49,9.39,.67,5)
    }
    wheel(p,0,11.52,1.04,6)
    cross(p,0,15.58,0)
    const porch=placed(p,0,-1.27,0,0)
    porch.box(0,1.41,.63,4.14,3.31,1.37,ash)
    roof(porch,4.14,1.4,3.1,2.07)
    gothic(porch,0,.02,2.82,4.23,1,true)
    for(const r of [1.56,1.72])pointed(porch,0,2.65,-.244,r,1.87,cream,.129)
    const aisle=placed(p,6.19,-.32,0,0)
    aisle.box(0,3.35,.71,3.83,6.94,1.5,stone)
    roof(aisle,3.96,1.45,6.83,2.1)
    gothic(aisle,0,.01,1.85,3.18,1,true)
    for(const k of D)gothic(aisle,k*.57,4.01,.8,2.53)
    const tower=placed(p,-6.04,1.4,0,0)
    tower.box(0,10.26,0,5.41,22.56,5.41,stone)
    tower.block(0,0,5.41,5.41)
    for(const y of [1.06,5.94,10.86,14.44,20.61,21.59])tower.box(0,y,0,5.76,.28,5.76,cream)
    for(let i=0;i<4;i++){
      const b=i*pi/2,f=placed(tower,-2.71*Math.sin(b),-2.71*Math.cos(b),b,0)
      if(!i){
        gothic(f,0,.01,2.71,4.55,2,true)
        for(const r of [1.66,1.89,2.14])pointed(f,0,2.71,-.25,r,2.47,cream,.157)
        for(const k of D)gothic(f,k*.81,6.47,1.05,2.72)
      }
      for(const k of D){
        buttress(f,k*2.36,15.5)
        gothic(f,k*.79,15.37,1.24,4.49)
        for(let j=0;j<11;j++)f.box(k*.79,15.68+j*.26,-.19,1.14,.156,.13,slate,0,0,.37)
      }
      f.cyl(2.4,22.51,0,.044,.51,2.81,ash,8)
    }
    tower.cyl(0,22.17,0,2.68,3.73,1.22,slate,8,0,0,pi/8)
    tower.cyl(0,30.94,0,.067,2.68,16.42,slate,8,0,0,pi/8)
    for(let j=0;j<8;j++){
      const a=(j+.5)*pi/4
      tower.beam(2.68*Math.cos(a),22.75,2.68*Math.sin(a),0,39.11,0,.088,marl)
    }
    cross(tower,0,38.82,0)
  }
  // Champneys, 1874. The later public opening through the east face
  // of the south tower is omitted. Entry is represented at the south porch.
  {
    const p=origin(143.6,253.45,-1.136),d=29.95
    p.box(0,4.93,d/2,8.85,11.41,d,ash)
    p.block(0,d/2,14.61,d)
    aisleEnds(p,d,4.42,7.4,6.93,2.26)
    roof(p,9,d,10.54,5.4)
    gothic(p,0,3.1,5.84,9.17,5)
    wheel(p,0,10.22,1.23,7)
    cross(p,0,15.94,0)
    for(const k of D){
      buttress(p,k*3.99,10.63)
      p.box(k*5.84,3.23,d/2,3.11,7.43,d,stone)
      p.box(k*5.92,8.04,d/2,4.05,.17,d,slate,0,-k*.648)
      const side=placed(p,k*7.37,d/2,-k*pi/2,0)
      for(let i=-2;i<=2;i++){
        gothic(side,i*5.66,2.09,2.43,4.36,2)
        buttress(side,i*5.66-2.78,6.57)
        side.box(i*5.66,9.83,2.91,2.31,1.14,.191,glass)
      }
    }
    const porch=placed(p,9.68,23,-pi/2,0)
    porch.box(0,1.88,1.23,4.47,4.01,2.5,stone)
    porch.block(0,1.23,4.47,2.5)
    roof(porch,4.65,2.65,3.82,2.31)
    gothic(porch,0,.03,2.58,4.12,1,true)
    const tower=placed(p,6.43,3.42,0,0)
    tower.box(0,9.92,0,5.87,21.46,5.87,ash)
    tower.block(0,0,5.87,5.87)
    for(const y of [1.19,7.35,13.59,19.93,20.61])tower.box(0,y,0,6.17,.25,6.17,cream)
    for(let i=0;i<4;i++){
      const b=i*pi/2,f=placed(tower,-2.95*Math.sin(b),-2.95*Math.cos(b),b,0)
      if(i===0)gothic(f,0,3.06,1.63,3.78,2)
      for(const k of D){
        gothic(f,k*.74,14.53,1.17,4.09,2)
        buttress(f,k*2.61,12.95)
      }
      for(let j=-2;j<=2;j++)f.box(j*1.24,21.05,0,.72,.93,.4,stone)
    }
    tower.cyl(-2.64,11.2,-2.54,1,1,22.87,stone,8)
    tower.cyl(-2.64,22.49,-2.54,1.14,1.14,.35,cream,8)
    tower.cyl(-2.64,23.17,-2.54,.04,1.1,1.12,slate,8)
  }
  function sash(f,x,y,w,h,z=0){
    const v=z===0?-1:1
    f.box(x,y,z,w+.24,h+.25,.14,cream)
    f.box(x,y,z+.09*v,w,h,.092,glass)
    f.box(x,y-h/2-.14,z+.13*v,w+.44,.19,.32,stone)
    for(const k of D)f.box(x+k*w/6,y,z+.163*v,.043,h,.049,cream)
    for(const k of [-1,0,1])f.box(x,y+h*k/4,z+.164*v,w,k?.036:.087,.061,cream)
  }
  function building(A,B,d,h,r,mat,windows,door,hip=false){
    const f=line(A,B),w=length(A,B)
    f.box(0,h/2-.52,d/2,w,h+1.04,d,mat)
    f.block(0,d/2,w,d)
    f.box(0,.38,-.09,w,.57,.27,marl)
    for(const y of [3.23,h-.24])f.box(0,y,0,w,.18,.42,cream)
    for(const k of D){
      if(!hip)f.gable(k*(w-.2)/2,h,d/2,.27,r,d,mat)
      f.box(0,h+r/2,d/2+k*d/4,w,.173,Math.hypot(d/2,r)+.3,slate,0,0,k*Math.atan2(r,d/2))
      f.box(0,h,d/2+k*d/2,w,.18,.31,lead)
    }
    f.box(0,h+r,d/2,w,.19,.22,marl)
    const stack=w*.5-.76
    f.box(stack,h+r-.66,d/2,1.43,3.16,.91,brick)
    f.box(stack,h+r+.91,d/2,1.61,.21,1.08,stone)
    for(let k=-1;k<=1;k++)f.cyl(stack+k*.45,h+r+1.4,d/2,.144,.17,.84,'#a46341',8)
    for(const x of windows){
      for(const y of [1.84,4.97,7.91,10.69]){
        if(y>h-.86)continue
        if(y!==1.84||x!==door)sash(f,x,y,Math.min(1.35,w/windows.length*.57),y>h-1.96?1.38:1.91)
        else{
          f.box(x,1.45,-.12,1.52,2.94,.33,cream)
          f.box(x,1.33,-.31,1.21,2.61,.14,iron)
          for(const k of D)for(const v of [.79,1.81])f.box(x+k*.256,v,-.414,.43,.81,.111,dark)
          f.box(x,2.73,-.302,1.17,.3,.17,glass)
          f.box(x,3.01,-.24,1.8,.18,.69,cream)
          f.ball(x-.26,1.34,-.5,.054,.056,.064,'#c09f59')
        }
        if(y<h-1.22)sash(f,x,y,1.16,1.58,d)
      }
    }
    return f
  }
  const lead='#444641'
  // Linton House (Wyaston House) and the railed forecourt on the west.
  const wyaston=building([125.6,227.58],[134.57,244.05],10.47,10.15,3.42,'#d7c7aa',[-7.03,-3.54,0,3.54,7.03],0)
  for(const k of D){
    wyaston.cyl(k*1.09,1.65,-.71,.148,.2,3.29,cream)
    for(const y of [.22,3.15])wyaston.cyl(k*1.09,y,-.71,.268,.268,.24,stone)
  }
  wyaston.box(0,3.36,-.63,2.93,.28,1.31,cream)
  wyaston.gable(0,3.51,-.63,1.31,.47,2.9,cream,pi/2)
  function railing(A,B){
    const f=line(A,B),w=length(A,B),n=Math.ceil(w/.185)
    f.box(0,-.14,0,w,1.04,.46,ash)
    f.block(0,0,w,.44)
    for(const y of [.52,1.51])f.box(0,y,0,w,.056,.061,iron)
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      f.cyl(x,.99,0,.021,.023,1.4,iron,5)
      f.cyl(x,1.72,0,.001,.048,.155,iron,5)
    }
  }
  railing([136.01,223.44],[139.44,232.19])
  railing([140.77,235.95],[144.05,244.5])
  wall([134.58,244.13],[144.05,244.5],.74,ash)
  // Two open plots beside St Peter's. Retain the perimeter walks
  // shown on the town plan and keep the porch approach open.
  for(const edge of [
    [[95,235],[115.7,226.1]],[[115.7,226.1],[125.6,247.7]],
    [[97.6,253.9],[106,249.6]],[[106,249.6],[111.6,260.9]],
    [[119.8,297.4],[145.5,287.35]],[[145.5,287.35],[139.3,271.6]],
    [[139.3,271.6],[149,267.5]]
  ])wall(...edge,1.73,stone,.38)
  for(const [x,z,h] of [[102,241,8.3],[113,231,7.45],[119.6,244,5.63],[125.6,290.8,6.83],[135.9,279,5.27],[139.6,285.7,7.5]]){
    tree(s,x,z,h)
    for(let j=0;j<9;j++){
      const t=j*2.4
      s.ball(x+1.1*Math.cos(t),.37,z+1.1*Math.sin(t),.71,.38+.14*(j%3),.64,j%2?'#566032':'#515933')
    }
  }
  for(const [a,b] of [[[126,225],[134,221]],[[134,221],[136,223.44]],[[145,246],[149.1,257.4]],[[149.8,260],[151.7,265.6]]])railing(a,b)
  for(const [x,z] of [[136.2,223.5],[139.4,232.2],[140.8,236],[144,244.5],[149.1,257.4],[149.8,260]]){
    s.box(x,.8,z,.52,1.98,.52,stone,.38)
    s.box(x,1.8,z,.67,.16,.67,cream,.38)
    s.ball(x,2.05,z,.22,.23,.22,ash)
  }
  // Stone-built New Inn Hall range between the church and Queen Street.
  const inn=building([153.16,266.15],[158.14,282.26],11.41,10.94,3.56,stone,[-6.32,-3.09,0,3.09,6.32],0)
  for(const k of D){
    const bay=placed(inn,k*5.14,-.88,0,0)
    bay.box(0,3.78,.49,3.44,6.32,1.02,ash)
    for(const y of [2.49,5.51])sash(bay,0,y,2.56,2.28)
    for(const y of [.81,3.92,6.91])bay.box(0,y,.34,3.71,.17,1.14,cream)
    for(let j=-2;j<=2;j++)bay.box(j*.71,7.19,-.12,.42,.47,.25,ash)
  }
  gothic(inn,0,0,2.59,3.91,1,true)
  inn.box(0,11.11,0,16.85,.84,.5,ash)
  for(let i=-10;i<=10;i++)inn.box(i*.8,11.72,0,.46,.54,.51,stone)
  // School hall and service wing. The large hall faces the yard,
  // with the small entrance range returning to New Inn Hall Street.
  const school=line([135.7,307.55],[153.6,300.55])
  const sw=19.2
  school.box(0,3.54,0,sw,8.58,15.43,brick)
  school.block(0,0,sw,15.43)
  const hall=placed(school,0,0,pi/2,0)
  roof(placed(hall,0,-sw/2,0,0),15.43,sw,7.8,4.68)
  for(const k of D){
    const face=placed(school,0,k*7.72,k>0?pi:0,0)
    for(let i=-2;i<=2;i++)gothic(face,i*3.67,1.4,2.38,5.49,3)
    for(let i=-2;i<=3;i++)buttress(face,(i-.5)*3.66,6.88)
    face.box(0,7.47,0,sw,.31,.34,cream)
    const end=placed(school,k*sw/2,0,-k*pi/2,0)
    wheel(end,0,9.02,1.34,8)
    for(const j of [-1,0,1])gothic(end,j*3.7,1.51,2.46,5.35,3)
  }
  building([158.14,282.26],[160.05,287.69],17.92,6.68,2.91,brick,[-1.34,1.34],1.34)
  building([161.3,291.4],[165.3,304.68],3.16,4.06,1.14,stone,[-5,-2.5,0,2.5,5],0)
  wall([160.05,287.69],[161.3,291.4],1.96,brick)
  // South from the auction rooms. The broad centre carriage opening
  // links the back courts without cutting through Frewin's garden walls.
  const q=[141.43,207.76],r=[144.05,214.29],u=[146.48,220.5],v=[148.72,226.06]
  const w=[150.41,230.52],x=[153.02,237.05],z=[156.49,245.54]
  building(r,q,10.37,10.62,3.28,brick,[-2.32,0,2.32],2.32)
  building(u,r,11.61,11.92,3.16,'#c8b08a',[-1.71,1.71],-1.71)
  building(v,u,10.03,10.76,3.48,ash,[-1.49,1.49],1.49)
  building(x,w,10.71,10.2,2.72,stone,[-2.28,0,2.28],0)
  building(z,x,11.75,9.88,3.19,'#aa6247',[-3,0,3],-3)
  const port=line(w,v)
  port.box(0,6.66,5.19,length(w,v),6.14,10.38,stone)
  port.box(0,9.83,5.19,length(w,v),.26,10.38,slate)
  for(const y of [5.04,8.04])sash(port,0,y,1.58,1.92)
  for(const k of D){
    port.box(k*1.99,1.54,5.19,.75,4.19,10.38,ash)
    port.block(k*1.99,5.19,.75,10.38)
    port.box(k*1.94,3.45,-.08,.94,.23,.47,cream)
  }
  // HE 1122646. Surviving four-centred west arch, blocked north light,
  // and the springings left on the southern wall of the medieval gate hall.
  const gate=origin(157.94,247.97,pi/2+.31)
  for(const k of D){
    gate.box(k*2.25,1.49,4.83,.83,4.71,9.64,stone)
    gate.block(k*2.25,4.83,.83,9.64)
    gate.box(k*2.21,2.57,-.07,.97,.27,.46,cream)
    gate.box(k*2.25,3.92,4.8,.99,.22,9.79,ash)
  }
  gate.box(0,4.19,.37,5.23,.96,1.02,ash)
  gate.box(0,4.74,.37,5.51,.19,1.19,cream)
  function archPoint(t){
    const a=pi*t/2
    return [1.86*Math.sin(a),2.54+1.31*(.46*(1-Math.sin(a))+.54*Math.cos(a))]
  }
  for(const k of D)for(let j=0;j<16;j++){
    const [a,b]=archPoint(j/16),[c,d]=archPoint((j+1)/16)
    gate.beam(k*a,b,-.22,k*c,d,-.22,.218,cream)
    gate.beam(k*a,b+.2,-.172,k*c,d+.2,-.172,.094,marl)
    gate.box(k*(a+c)/2,(b+d)/4+2.16,.33,c-a+.023,4.32-(b+d)/2,.89,stone)
  }
  for(const v of [1.64,5.03,8.44]){
    gate.box(-1.73,2.13,v,.27,.62,.44,ash)
    for(const k of D)gate.beam(-1.73,2.37,v,-1.25,3.06,v+k*.34,.164,cream)
  }
  gate.box(1.78,2.14,4.64,.19,1.89,1.63,marl)
  gate.box(1.67,2.14,4.64,.11,1.59,1.33,stone)
  wall([166.17,242.78],[178.79,238.66],2.08,stone)
  wall([167.67,247.28],[179.55,243.51],2.12,brick)
  const a=[158.95,250.49],b=[160.34,254.47],c=[162.42,261.78],d=[165.02,269.49],e=[166.53,273.64],f=[169.33,281.63]
  wall(a,b,2.53,stone)
  building(c,b,9.02,7.45,2.54,brick,[-2.2,.1,2.2],.1)
  building(d,c,8.47,8.56,2.78,ash,[-2.71,-.55,2.36],2.36)
  wall(d,e,2.31,brick)
  building(f,e,7.44,8.2,2.41,'#cfc1a2',[-2.64,0,2.64],-2.64)
}
