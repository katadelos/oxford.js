import {placed} from '../core/placement.js'

// The two courts before the twentieth-century extensions. OS plot and
// surviving ridge heights, with fenestration and planting reconstructed.
// College History pp. 92–97 dates the kitchen oriel to after the 1913 fire.
export function jesus(s){
  const P=Math.PI,R=P/2,D=[-1,1],p=placed(s.level(385,161),385,161,P/10,0)
  const g=placed(s,385,161,P/10,0),face=(x,z,a=0)=>placed(p,x,z,a,0)
  const stone='#c8b38d',trim='#e4d4ad',aged='#af9874',smoke='#8d775c',glass='#344549',lead='#505452',slate='#626665',oak='#523625'
  function floor(x,z,w,d,c,h=.045){
    g.box(x,h-.045,z,w,.09,d,c)
  }
  floor(22.5,1.5,28,23.8,'#b6a58a')
  floor(-15.7,0,29,32,'#bba987')
  floor(-16.1,-.8,17.5,21.2,'#708242',.078)
  for(const [x,w] of [[17,9.3],[29.4,11.1]])for(const [z,d] of [[-3.3,8.5],[7.1,7.7]])floor(x,z,w,d,'#728645',.078)
  for(const [x,z,w,d] of [[40,-2,7.5,3.3],[3.5,5.1,10.2,3]])floor(x,z,w,d,'#9c907b',.055)
  function range(x,X,z,Z,e,r,ns=false,gap=null,col=stone){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z
    const b=face(u,v,ns?R:0),len=ns?d:w,span=ns?w:d
    function solid(a,c){
      p.box(u,e/2-.75,(a+c)/2,w,e+1.5,c-a,col)
      p.block(u,(a+c)/2,w,c-a)
    }
    if(gap){
      solid(z,gap[0]);solid(gap[1],Z)
      p.box(u,(e+3.85)/2,(gap[0]+gap[1])/2,w,e-3.85,gap[1]-gap[0],col)
      for(let i=0;i<5;i++)for(const k of D){
        const y=3.06+.18*i,depth=.08+i*i*.042
        p.box(u,y,k<0?gap[0]+depth/2:gap[1]-depth/2,w,.19,depth,aged)
      }
    }else solid(z,Z)
    b.gable(0,e,0,len,r,span,col)
    for(const k of D){
      b.box(0,e+r/2,k*span/4,len+.14,.14,Math.hypot(span/2,r)+.17,slate,0,0,k*Math.atan2(2*r,span))
      b.box(0,e,k*span/2,len,.19,.29,lead)
      b.box(0,.23,k*span/2,len,.53,.25,aged)
    }
    b.box(0,e+r,0,len+.18,.17,.27,smoke)
  }
  function crown(b,x,y,w){
    b.box(x,y+.16,0,w,.52,.4,stone)
    b.box(x,y-.14,.07,w+.13,.16,.5,trim)
    const n=Math.ceil(w/1.58)
    for(let i=0;i<n;i++){
      const a=x+w*((i+.5)/n-.5)
      b.box(a,y+.67,0,w/n*.56,.55,.41,stone)
      b.box(a,y+.97,0,w/n*.56+.07,.105,.49,trim)
    }
  }
  function light(b,x,y,w,h,n=3,gothic=false){
    const t=y+h/2
    b.box(x,y,0,w+.3,h+.33,.23,trim)
    b.box(x,y,.122,w,h,.082,glass)
    b.box(x,y-h/2-.14,.092,w+.52,.145,.45,aged)
    b.box(x,t+.19,.132,w+.55,.126,.39,trim)
    for(let i=1;i<n;i++)b.box(x+w*(i/n-.5),y,.201,.096,h,.16,trim)
    b.box(x,y+h*.13,.19,w,.103,.14,trim)
    if(!gothic)return
    for(let j=1;j<h/.53;j++)b.box(x,t-j*.53,.169,w,.031,.04,lead)
    for(let j=0;j<n;j++)for(const k of D){
      const u=x+w*((j+.5)/n-.5)
      b.beam(u,t,.195,u+k*w/n/2,t-.56,.195,.082,trim)
      b.beam(u,y+.13*h,.195,u+k*w/n/2,y+.13*h-.47,.195,.074,trim)
    }
  }
  function arch(b,x,w,h,open=false){
    if(!open)b.box(x,h/2-.4,.09,w,h+.8,.19,oak)
    for(const k of D){
      b.box(x+k*(w/2+.13),h/2-.36,.12,.34,h+.72,.43,trim)
      b.box(x+k*(w/2+.13),h*.76,.14,.51,.18,.54,aged)
      b.beam(x+k*w/2,.78*h,.26,x+k*w*.34,h*.91,.26,.27,trim)
      b.beam(x+k*w*.34,h*.91,.26,x,h,.26,.27,trim)
      if(!open)for(const y of [.48,1.72])b.box(x+k*w*.31,y,.214,w*.38,.084,.085,lead)
    }
    b.box(x,h+.15,.16,w+.88,.18,.59,trim)
  }
  function stack(x,z,h){
    p.box(x,h-.68,z,1.63,3.1,.94,aged)
    p.box(x,h+.77,z,1.89,.25,1.25,trim)
    for(const j of [-1,0,1])p.cyl(x+j*.49,h+1.15,z,.17,.2,.62,'#85533d',8)
  }
  function chambers(b,start,end,n,doors=[],old=false){
    const pitch=(end-start)/n
    if(!old)crown(b,(start+end)/2,9.6,end-start)
    for(let i=0;i<n;i++){
      const x=start+(i+.5)*pitch,w=Math.min(2,pitch-.87)
      if(doors.includes(i))arch(b,x,1.39,2.66)
      else light(b,x,1.82,w,1.88)
      light(b,x,5.14,w,2.17)
      if(!old)light(b,x,8.07,w-.17,1.61)
      else{
        b.box(x,8,-.92,2.64,1.41,2,stone)
        b.gable(x,8.69,-.93,2.14,1.69,2.64,stone,R)
        light(b,x,8.34,1.18,1.25,2)
        for(const k of D){
          b.beam(x,10.45,.16,x+k*1.48,8.62,.16,.18,trim)
          b.box(x+k*.69,9.53,-.99,2.23,.14,2.31,slate,R,0,k*Math.atan2(1.69,1.32))
        }
        b.ball(x,10.57,.12,.14,.19,.14,aged)
      }
    }
  }
  // Buckler's gate and the lower chambers on the Turl
  range(36.5,43.65,-10.3,20.65,9.6,1.91,true,[-3.65,-.35])
  range(8.5,36.5,13.3,20.65,9.6,1.98)
  chambers(face(0,13.3,P),-36.5,-8.5,9,[1,5])
  chambers(face(0,20.65),8.5,43.65,11)
  for(const x of [11,20,29,38])stack(x,17,11.51)
  for(const z of [5,12])stack(40,z,11.56)
  function bay(b,y){
    b.box(0,y,.58,3.27,3.46,1.23,stone)
    b.box(0,y-1.79,.61,3.56,.24,1.46,trim)
    b.box(0,y+1.79,.58,3.64,.21,1.6,trim)
    light(placed(b,0,1.22,0,0),0,y,2.74,2.72,4,true)
    for(const k of D){
      light(placed(b,k*1.65,.63,k*R,0),0,y,.76,2.67,1)
      b.beam(k*1.29,y-2.71,0,k*1.29,y-1.85,1.18,.31,aged)
    }
  }
  p.box(40.08,12,-2,7.51,4.92,6.86,stone)
  for(const k of D){
    const b=face(k===1?43.65:36.5,-2,k*R)
    chambers(b,...(k===1?[-22.64,-3.5,6]:[3.5,15.3,4,[1]]))
    chambers(b,...(k===1?[3.5,8.3,1]:[-8.3,-3.5,1]))
    arch(b,0,3.3,3.94,true)
    bay(b,7.21)
    light(b,0,11.86,2.26,2.15,3,true)
    crown(b,0,14.48,7.03)
    for(const j of D){
      b.box(j*3.16,7,.17,.58,15,.75,aged)
      for(const y of [4.4,9.6,13.75])b.box(j*3.16,y,.2,.74,.25,.97,trim)
    }
    // Three silver stags on green, two above one.
    b.box(0,9.88,.24,1.12,.84,.22,'#20553d')
    for(let i=0;i<5;i++)b.box(0,9.43-i*.064,.24,1.08-i*.2,.07,.22,'#20553d')
    for(const [x,y] of [[-.26,10.03],[.26,10.03],[0,9.62]]){
      b.ball(x,y,.373,.134,.059,.042,trim)
      b.beam(x-.09,y,.38,x-.16,y+.126,.38,.063,trim)
      for(const j of D){
        b.beam(x+j*.08,y,.38,x+j*.125,y-.125,.38,.03,trim)
        b.beam(x-.16,y+.126,.38,x-.15+j*.05,y+.216,.38,.021,trim)
      }
    }
    crown(face(40,-2+k*3.43,k===1?0:P),0,14.48,7.5)
  }
  p.box(42.29,12.7,-5.1,2.59,9.36,2.58,stone)
  for(let i=0;i<4;i++){
    const b=face(42.29+1.29*Math.sin(i*R),-5.1+1.29*Math.cos(i*R),i*R)
    crown(b,0,17.33,2.6)
    light(b,0,15.94,.51,1.19,1)
  }
  // Chapel and hall
  range(8.5,43.65,-19.1,-10.3,8.55,3.21)
  function eastWindow(b,y){
    light(b,0,y,4.3,5.07,5,true)
    b.gable(0,y+2.48,.15,.21,1.89,4.44,trim,R)
    b.gable(0,y+2.48,.28,.13,1.56,3.93,glass,R)
    for(const k of D){
      b.beam(k*2.37,y+2.51,.35,0,y+4.53,.35,.16,trim)
      b.beam(k*1.19,y+2.49,.38,0,y+3.96,.38,.094,trim)
      b.box(k*3.55,3.63,.32,.76,8.63,.78,aged)
      b.box(k*3.55,7.99,.29,.91,.25,.97,trim)
    }
  }
  eastWindow(face(43.65,-14.7,R),5.05)
  p.box(43.51,12.1,-14.7,.17,1.49,.16,trim)
  p.box(43.51,12.37,-14.7,.17,.18,.94,trim)
  const chapel=face(0,-10.3)
  crown(chapel,22.5,8.55,28)
  for(const x of [16.4,20.67,24.94,29.21,33.48,38.15]){
    if(x<36)light(chapel,x,4.81,2.47,4.07,3,true)
    light(face(0,-19.1,P),-x,4.81,2.47,4.07,3,true)
    chapel.box(x-1.98,3.8,.22,.52,8,.65,aged)
  }
  arch(chapel,12,2.17,3.41)
  for(const k of D){
    chapel.cyl(12+k*1.68,1.96,.51,.24,.29,3.96,trim,12)
    for(const y of [.24,3.82])chapel.box(12+k*1.68,y,.51,.67,.32,.73,aged)
  }
  chapel.box(12,4.19,.38,4.51,.64,1.11,trim)
  chapel.gable(12,4.51,.38,1.12,1.41,4.51,aged,R)
  chapel.sign('ASCENDAT ORATIO • DESCENDAT GRATIA',12,4.21,.96,4.23,.38,trim,oak)
  range(-1.45,8.5,-19.1,21.6,10.17,4.21,true,[3.6,6.6])
  for(const k of D){
    const b=face(k===1?8.5:-1.45,0,k*R)
    arch(b,-5.1*k,3,3.87,true)
    crown(b,0,10.17,28)
    for(const z of (k===1?[-8.25,-4.98,.94]:[-4.98,.94]))light(b,-k*z,5.66,2.37,5.48,3,true)
    for(const z of [5.1,8.47,11.7])light(b,-k*z,7.22,1.95,2.91)
    for(const z of [8.47,11.7])light(b,-k*z,2.05,1.85,2)
  }
  p.box(8.84,6.76,-2.08,1.46,15.08,2.61,aged)
  for(const y of [1,9.48,13.96])p.box(8.84,y,-2.08,1.77,.29,2.89,trim)
  p.block(8.84,-2.08,1.46,2.61,false)
  stack(4,14.4,14.63)
  chambers(face(3.54,21.6),-4.97,4.97,3,[1])
  // Second Quad, with its garret gablets and the Fellows' Library
  for(const k of D){
    range(-30,-1.45,k===1?15.8:-23.5,k===1?23.7:-15.8,7.45,4.12)
    chambers(face(-15.725,k*15.8,k===1?P:0),-14.25,14.25,7,[1,5],true)
    chambers(face(-15.725,k===1?23.7:-23.5,k===1?0:P),-14.25,14.25,7,[],true)
    for(const x of [-26,-17,-6])stack(x,19.71*k,11.65)
  }
  range(-38.5,-30,-23.5,28.2,8.86,3.68,true)
  eastWindow(face(-34.25,28.2),6.41)
  for(const k of D){
    const b=face(k===1?-30:-38.5,0,k*R)
    for(let i=-5;i<=6;i++){
      if(k===1&&(i< -4 || i>4))continue
      const x=i*3.86
      light(b,x,6.24,2.22,3.64,3,true)
      if(i===-2||i===3)arch(b,x,1.39,2.78)
      else light(b,x,1.88,1.89,1.89)
      b.box(x-1.69,4,.13,.34,8.91,.46,aged)
    }
    b.box(-k*2.34,3.88,.13,51.7,.17,.35,trim)
  }
  // Principal's Lodgings and the walled garden on Ship Street
  range(-1.45,7,-36.4,-19.1,9.6,3.68,true)
  range(-6.65,-1.45,-36.4,-26.63,9.6,3.29)
  chambers(face(.17,-36.4,P),-6.8,6.8,4)
  chambers(face(7,-27.75,R),-8.6,8.6,5,[3])
  chambers(face(-1.45,-16.08,-R),-5.4,5.4,3,[0])
  bay(face(-1.45,-8.5,-R),5.8)
  stack(2.6,-33.7,13.23)
  floor(25.3,-29.27,36.6,20.32,'#768448',.072)
  function wall(x,z,w,d){
    p.box(x,1.01,z,w,4.63,d,aged)
    p.box(x,3.33,z,w+.15,.21,d+.15,trim)
    p.block(x,z,w,d,false)
  }
  wall(18.51,-39.34,50.25,.48)
  wall(43.64,-32,.5,14.72)
  wall(43.64,-19.88,.5,1.56)
  wall(-6.65,-37.81,.48,3.05)
  const gate=face(43.64,-22.65,R)
  gate.box(0,1,-1.4,4,4.68,2.83,stone)
  gate.gable(0,3.34,-1.4,3,1.77,4.21,aged,R)
  arch(gate,0,2.31,3.02)
  p.block(42.24,-22.65,2.83,4)
  function walk(x,z,X,Z){
    g.box((x+X)/2,.066,(z+Z)/2,Math.hypot(X-x,Z-z)+.32,.064,1.28,'#b29d7d',Math.atan2(z-Z,X-x))
  }
  const path=[[7,-30],[9,-33],[15,-34.9],[23,-35.2],[33.7,-34.5],[29,-29],[24,-25.5],[17,-24.7],[11,-26],[7,-30]]
  path.slice(1).forEach((a,i)=>walk(...path[i],...a))
  walk(42,-34.1,24,-19.4)
  for(const [x,z,h] of [[10,-37,9],[21,-37.3,7],[38,-35.9,10],[36,-23,7],[13,-21,6],[22,-30,5]]){
    p.cyl(x,h*.22,z,.16,.37,h*.56,oak,8)
    p.ball(x,h*.75,z,h*.31,h*.39,h*.32,'#536332')
    for(const k of D)p.ball(x+k*h*.19,h*.64,z+k*.77,h*.23,h*.26,h*.23,k>0?'#67703e':'#455737')
  }
}
