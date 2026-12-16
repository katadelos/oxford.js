import {masonry} from '../west/castle.js'
import {placed} from '../../core/placement.js'

// Oxford History, George Street: Kelly's directory for 1896/7, the 1885
// theatre specification, Moore's brigade station and the two lost chapels.
// Frontage lines in metres from SP 51000 06500, z positive south.
const red='#a35339',clay='#a2694c',buff='#c5af87',bath='#dac49c',plaster='#d6cbb2',
      slate='#52545b',tile='#864936',iron='#2d3131',glass='#344043',gold='#efd49a'
const line=[[-58,135.9],[-18,144.85],[-14,145.27],[10,147.55],[35,147.1],
  [55,144.4],[80,139.5],[92,134.7],[112,130.8],[125,128.5],
  [138,123.4],[160,119.6],[190,112.9],[196,109.5],[211,104.7],[230,97.6],[246,91.2]]
function front(x){
  const i=line.findIndex(([a])=>a>=x)
  if(!i)return line[0][1]
  const [u,v]=line[i-1],[U,V]=line[i]
  return v+(V-v)*(x-u)/(U-u)
}
function plot(s,left,right,recess=0){
  const x=(left+right)/2,z=(front(left)+front(right))/2-recess
  const yaw=Math.atan2(front(left)-front(right),right-left)
  return frame(s,x,z,yaw,(right-left)/Math.cos(yaw))
}
function frame(s,x,z,yaw,w,level=s.level(x,z)){
  const f=placed(level,x,z,yaw,0)
  const {box,cyl}=f
  function wall(u,v,W,d,h,col){
    if(col===plaster)box(u,(h-.65)/2,v,W,h+.65,d,col)
    else masonry(f,u,(h-.65)/2,v,W,h+.65,d,col,0,col===bath||col===buff?'ashlar':'brick')
    f.footprint(u,v,W,d)
    s.obstacle(...f.point(u,v),W,d,yaw)
  }
  function roof(u,v,W,d,h,r,col=slate,face=red){
    f.gable(u,h,v,W,r,d,face)
    for(const k of [-1,1])box(u,h+r/2,v+k*d/4,W+.24,.17,Math.hypot(d/2,r)+.23,col,0,0,k*Math.atan2(r,d/2))
    box(u,h+r,v,W+.23,.17,.24,'#73514b')
  }
  function window(a,y,v,W,H,n=2,frame=bath){
    box(a,y,v+.056,W+.21,H+.19,.14,frame)
    box(a,y,v+.14,W,H,.082,glass)
    for(let j=1;j<n;j++)box(a+W*(j/n-.5),y,v+.209,.076,H,.11,frame)
    box(a,y+.07*H,v+.213,W,.06,.08,frame)
    if(H>1.51)for(const j of [-1,1])box(a,y+.26*j*H,v+.206,W,.035,.051,frame)
    box(a,y-H/2-.122,v+.138,W+.42,.135,.45,frame)
  }
  function pediment(a,y,v,W,H,col){
    f.gable(a,y,v,.46,H,W,col,Math.PI/2)
    for(const k of [-1,1])box(a+k*W/4,y+H/2,v,Math.hypot(W/2,H)+.19,.195,.62,bath,0,-k*Math.atan2(H,W/2))
  }
  function arch(a,spring,v,W,r,col=bath){
    for(let j=-9;j<=9;j++){
      const b=j*Math.PI/19,u=Math.sin(b)*W/2,h=Math.cos(b)*r
      box(a+u,spring+h/2,v,.08+W*Math.cos(b)*.09,h,.09,glass)
      box(a+u,spring+h,v+.09,.035+Math.hypot(Math.cos(b)*W/2,Math.sin(b)*r)*.17,j===0?.34:.22,.27,j%2?col:bath,0,-Math.atan2(Math.sin(b)*r,Math.cos(b)*W/2))
    }
  }
  function stack(a,v,y){
    box(a,y,v,.89,2.68,1.28,red)
    box(a,y+1.3,v,1.06,.18,1.46,clay)
    for(const k of [-1,1])cyl(a+k*.235,y+1.72,v,.144,.2,.76,'#a96642',8)
  }
  // Return elevations run back from the jamb, toward the rear court.
  function side(k,d,h,n,col){
    const X=k*(w/2+.052)
    for(const y of [.43,3.55,h-.26])box(X,y,-d/2,.23,.18,d+.07,bath)
    for(let j=0;j<n;j++){
      const v=-d*(j+.5)/n
      for(let y=h-1.68;y>1.02;y-=3.21){
        box(X,y,v,.16,1.84,1.36,bath)
        box(X+k*.084,y,v,.1,1.61,1.17,glass)
        box(X+k*.15,y,v,.08,1.63,.057,col)
        for(const r of [-1,0,1])box(X+k*.15,y+r*.39,v,.09,.049,1.18,col)
        box(X+k*.15,y-.97,v,.39,.14,1.51,bath)
        box(X+k*.066,y+1.03,v,.27,.17,1.52,red)
      }
    }
    for(let j=0;j<Math.floor(h/.48);j++)box(X,.24+j*.48,-.21,.19,.43,j%2?.62:.37,bath)
  }
  return {...f,level,w,wall,roof,window,pediment,arch,stack,side}
}

function shop(f,x,w,name,paint,number){
  const {box,sign}=f
  const door=x+(number%4?1:-1)*(w/2-.93),n=Math.max(3,Math.round(w/.9))
  box(x,1.53,.12,w,3.69,.28,paint)
  box(x,1.77,.28,w-.47,2.04,.12,glass)
  for(let j=0;j<n;j++){
    const u=x+(w-.47)*((j+.5)/n-.5)
    if(Math.abs(u-door)<.74)continue
    for(let k=0;k<2;k++){
      const y=.92+.67*k
      box(u,y,.375,.59,.11,.15,'#50392d')
      if([54,62,12,46,24].includes(number)){
        for(let b=-2;b<=2;b++)box(u+b*.105,y+.22,.38,.086,.24+(b+2)%3*.045,.13,[red,buff,'#53604a'][(b+2)%3])
      }else if([28,22,44].includes(number)){
        f.cyl(u,y+.22,.39,.119,.18,.31,plaster)
        f.cyl(u,y+.41,.39,.067,.13,.084,plaster)
      }else if(number!==8)box(u,y+.19,.38,.4,.25,.085,k?buff:'#7e6041')
    }
  }
  for(let i=0;i<=n;i++)box(x+(w-.47)*(i/n-.5),1.73,.48,.062,2.15,.09,paint)
  for(const y of [.69,2.45,2.83])box(x,y,.48,w,.075,.13,paint)
  for(const k of [-1,1]){
    box(x+k*(w/2-.14),1.59,.32,.25,3.23,.52,paint)
    box(x+k*(w/2-.14),2.84,.37,.37,.23,.66,bath)
    box(x+k*(w/2-.14),.27,.35,.35,.53,.6,iron)
  }
  box(door,1.4,.48,1.25,2.78,.2,paint)
  box(door,1.69,.61,.93,1.37,.08,glass)
  box(door,.56,.61,.83,.55,.08,'#52372a')
  box(door,.11,.6,1.36,.22,.81,buff)
  box(x,3.45,.33,w+.1,.15,.81,paint)
  sign(name,x,3.105,.617,w-.19,.61,paint,gold)
  if(number===8){
    for(const a of [-.52,.52])for(let j=0;j<18;j++){
      const t=j*Math.PI/9
      box(a+.385*Math.cos(t),1.37+.385*Math.sin(t),.57,.15,.04,.04,iron,0,t+Math.PI/2)
    }
    for(const k of [-1,1])box(.3*k,1.56,.59,.7,.055,.055,gold,0,k*.73)
  }
}

function row(s){
  const green='#30483b',blue='#334259',wine='#652f2c',brown='#553e32'
  for(const [a,b,no,name,h,d,col,paint] of [
    [-58,-52.4,64,'W. FORTY • SADDLER',7.1,11.5,clay,brown],
    [-52.4,-47.8,62,'J. OLIVER',6.22,9.6,plaster,green],
    [-47.8,-43,60,'W. HOSIER',6.76,10.8,red,blue],
    [-43,-37.8,58,'J. BERRY • TAILOR',8.95,12,clay,brown],
    [-37.8,-33.1,56,'HOWKINS • COAL',6.64,11,plaster,iron],
    [-33.1,-28.1,54,'A. THOMAS',7.02,12.6,clay,green],
    [-28.1,-23.05,52,'W. MATHEWS',6.71,11.8,clay,brown],
    [-23.05,-19.68,50,'J. HEMMINGS',8.86,7.4,red,wine],
    [-13.9,-8.2,48,'P. HALLORAN • CLOTHIER',9.83,14,clay,blue],
    [91.3,98,36,'GIRLS’ FRIENDLY SOCIETY',9.1,11.7,red,blue],
    [98,102.85,34,'E. G. FRUIN',7.04,10.3,plaster,green],
    [102.85,109.6,28,'J. LISEMORE',8.82,12,clay,blue],
    [118.8,121.95,24,'BRIDGE & CO.',8.62,10,red,iron],
    [146.8,151.5,20,'L. COOK',6.82,9.2,plaster,wine],
    [151.5,156.8,18,'P. FRENCH',7.04,9.7,red,green],
    [196,205.5,14,'CONSERVATIVE & UNIONIST CLUB',11.68,15,buff,iron],
    [205.5,211.2,12,'TAPHOUSE & CO.',9.7,12.5,clay,green],
    [222.4,228.4,8,'W. CHENNELL • CYCLES',9.77,10.7,plaster,blue],
    [228.4,233.6,6,'J. W. HUNT',8.84,11,red,wine],
    [233.6,237.8,4,'R. H. J. BARTLETT',9.01,12,clay,iron],
    [237.8,245,2,'FREEMAN, HARDY & WILLIS',10.95,13,red,green]
  ]){
    const f=plot(s,a,b),{w,box}=f
    f.wall(0,-d/2,w-.036,d,h,col)
    f.roof(0,-d/2,w,d,h,d*.237,no%8===0?tile:slate,col)
    f.stack(w/2-.68,-d/2,h+d*.235)
    const bays=Math.max(1,Math.round(w/2.8)),levels=h>8?2:1
    for(let i=0;i<bays;i++)for(let j=0;j<levels;j++){
      const x=w*((i+.5)/bays-.5),y=3.43+(h-3.43)*(j+.5)/levels
      f.window(x,y,.02,Math.min(1.51,w/bays-.74),1.66,2,no%6?bath:plaster)
      box(x,y+1.07,.08,1.58,.15,.29,no%6?red:bath)
    }
    for(const y of [3.61,h-.24,h])box(0,y,.09,w,.17,.36,bath)
    if(no===14||no===48)for(let j=0;j<Math.floor(w/.36);j++)box(-w/2+.18+j*.36,h-.4,.19,.17,.23,.27,bath)
    shop(f,0,w,name,paint,no)
    if([64,48,36,14].includes(no))f.side(-1,d,h,3,bath)
    if([50,24,2].includes(no))f.side(1,d,h,3,bath)
    if(no===24){
      box(w/2+.91,3.84,-2.16,2.05,.085,.085,iron)
      for(const k of [-1,1])f.sign('PRINTERS',w/2+1.05,3.19,-2.16+k*.05,1.69,.91,iron,gold,k<0?Math.PI:0)
      f.beam(w/2,4.74,-2.16,w/2+1.52,3.84,-2.16,.064,iron)
    }
    if([28,46,58,2,12].includes(no)){
      const cloth=no%3?'#977752':'#6f806c'
      for(let i=0;i<14;i++){
        const a=w*((i+.5)/14-.5)
        box(a,3.03,1.29,w/14,.051,1.69,i%2?cloth:plaster,0,0,.33)
        box(a,2.63,2.07,w/14,.29,.052,i%2?cloth:plaster)
      }
      for(const k of [-1,1])f.beam(k*(w/2-.22),1.92,.46,k*(w/2-.22),2.69,2.04,.045,iron)
    }
  }
}

// H. W. Moore, 1896. Four shop arches, the through passage, brigade bays
// and separate 60 ft hose tower. EA ridges 12–15 m across the frontage.
function brigade(s){
  const f=plot(s,-8.2,34.7),{w,box,window,arch,wall,roof,pediment}=f
  const gate=2.66
  // The George Street entrance rises into a recessed vestibule.
  for(const [left,right] of [[-w/2,gate-2.12],[gate+2.12,w/2]])
    wall((left+right)/2,-5.3,right-left,10.6,9.3,red)
  wall(gate,-6.88,4.24,7.44,9.3,red)
  box(gate,6.92,-1.58,4.24,4.76,3.16,red)
  roof(0,-5.3,w,10.6,9.3,3.6,tile)
  // Jackson's Oxford Journal, 12 October 1895. The hall faces north
  // across the market, alongside the rear access to the engine room.
  wall(-4.54,-16.28,25.9,11.36,8,red)
  roof(-4.54,-16.28,25.9,11.36,8,3.2,slate)
  wall(14.84,-16.28,12.85,11.36,7.8,red)
  roof(14.84,-16.28,12.85,11.36,7.8,2.42,tile)
  const [rearX,rearZ]=f.point(0,-21.96)
  const rear=frame(s,rearX,rearZ,Math.atan2(front(-8.2)-front(34.7),42.9)+Math.PI,w,f.level)
  for(const y of [.57,3.68,7.68])rear.box(-1.89,y,.055,38.92,.21,.42,bath)
  for(let j=0;j<7;j++){
    const u=-6.62+3.66*j
    rear.window(u,5.24,.04,2.16,2.36,3)
    rear.arch(u,6.49,.22,2.18,.72,clay)
    if(j!==2&&j!==5)rear.window(u,1.97,.07,1.59,1.83,2)
    else{
      rear.box(u,1.64,.19,2.36,3.48,.31,bath)
      for(const k of [-1,1]){
        rear.box(u+k*.485,1.56,.38,.95,3.05,.13,'#523c2a')
        rear.box(u+k*.485,2.21,.47,.72,1.19,.07,glass)
        rear.box(u+k*.16,1.21,.52,.06,.37,.1,gold)
      }
      rear.box(u,.14,.65,2.43,.29,1.22,buff)
    }
    rear.box(u+1.81,3.86,.18,.37,7.94,.37,clay)
  }
  for(const u of [-17.99,-11.76]){
    rear.arch(u,3.36,.22,4.21,.66,clay)
    for(const k of [-1,1]){
      rear.box(u+k*1.01,1.65,.16,1.99,3.43,.28,'#7b3325')
      for(const y of [.58,1.75,3])rear.box(u+k*1.01,y,.34,1.95,.099,.09,iron)
    }
    rear.window(u,5.53,.05,3.23,2.31,3)
  }
  rear.box(-16.75,7.67,.23,8.81,.23,.39,bath)
  wall(16.6,-17.2,4.1,4.7,18.28,red)
  for(const y of [12,16,17.98,18.4])box(16.6,y,-17.2,4.48,.26,5.03,bath)
  for(const j of [-1,1])box(16.6+j*.8,15,-14.78,.63,1.66,.18,iron)
  for(const y of [6.99,9.27])box(0,y,.16,w,.18,.38,bath)
  for(const [left,right] of [[-w/2,gate-2.12],[gate+2.12,w/2]])
    box((left+right)/2,3.95,.16,right-left,.18,.38,bath)
  for(const x of [-17,-7.3,11.2,17.95]){
    pediment(x,9.22,.03,6.64,3.32,red)
    window(x,10.18,.32,2.91,1.33,3)
  }
  for(const [j,name] of ['KIRK, LATIMER & CO.','R. H. GIRDLESTONE','J. T. TIMMS','E. C. BINT'].entries()){
    const x=-18.9+5.17*j
    shop(f,x,5.16,name,['#323b48','#39483a','#583b31','#603129'][j],46-j)
    for(const k of [-1,0,1]){
      const u=x+k*1.39
      window(u,5.12,.06,1.01,1.69,2)
      arch(u,6.07,.18,1.18,.61,clay)
    }
    window(x,8.13,.06,3,1.31,3)
  }
  // Through tower with banded masonry and hipped red tile cap.
  box(gate,8.6,-2.73,6.35,8.12,6.72,red)
  for(const k of [-1,1])wall(gate+k*2.65,-.14,1.05,1.54,4.57,red)
  for(let i=0;i<5;i++)box(gate,.075+i*.15,.68-i*.33,4.17,.15,.34,bath)
  box(gate,.32,-1.97,4.17,.86,2.4,bath)
  for(const k of [-1,1]){
    box(gate+k*.86,2.45,-3.02,1.68,3.43,.16,'#493128')
    for(const y of [1.4,2.45,3.54])box(gate+k*.86,y,-2.91,1.34,.89,.1,y>2?glass:'#603d31')
    box(gate+k*.13,2.22,-2.78,.084,.39,.11,gold)
  }
  for(const y of [3.95,7.22,8.42,9.81,11.14,12.34,12.64])box(gate,y,-2.73,6.61,.18,6.9,bath)
  for(const k of [-1,1])for(let j=0;j<8;j++)box(gate+k*2.68,.25+j*.5,.76,.78,.46,.5,bath)
  f.sign('CORN EXCHANGE',gate,4.12,.91,4.7,.6,bath,iron)
  arch(gate,4.57,.8,4,1.95,red)
  for(const k of [-1,0,1])window(gate+k*1.21,9.36,.7,.86,2.57,2)
  f.cyl(gate,15.34,-2.73,1.34,4.85,5.54,tile,4,0,0,Math.PI/4)
  for(const k of [-1,1])f.cyl(gate+k*.85,18.43,-2.73,.026,.13,.83,gold)
  for(const x of [9.1,14.9]){
    arch(x,2.97,.21,4.71,.69,clay)
    box(x,1.41,.2,4.62,3.13,.32,'#822f2b')
    for(let i=-1.5;i<2;i++){
      window(x+i*1.1,2.1,.37,.91,1.41,2,iron)
      box(x+i*1.1,.75,.4,.89,.91,.15,'#a34833')
    }
    window(x,5.5,.06,3.61,2.05,4)
    window(x,8.09,.06,3.06,1.43,3)
  }
  f.sign('VOLUNTEER FIRE BRIGADE',12,3.97,.47,10.54,.51,red,bath)
  for(const y of [5.65,8.19])window(12,y,1.05,1.47,1.89,2)
  box(12,6.8,.58,1.89,4.99,1.02,buff)
  box(12,9.55,.68,2.29,.32,1.87,slate)
  for(const y of [2,5.39,8.21])window(19.22,y,.04,2.11,1.41,3)
}

// Harrison's Decorated chapel had an east chancel and south-west bell turret.
// Its grounds included the site of the later cinema and St George's Place.
function chapels(s){
  const f=plot(s,35.2,79.5,3.5)
  f.wall(-2.9,-7,37,14,9.08,buff)
  f.roof(-2.9,-7,37,14,9.08,5.45,slate,buff)
  f.wall(17.68,-7,4.17,10,7.78,buff)
  f.roof(17.68,-7,4.17,10,7.78,3.96,slate,buff)
  for(let i=0;i<7;i++){
    const x=-21.78+i*5.86
    f.box(x,4.1,.26,.83,8.58,1.65,buff)
    for(const y of [1.34,5.06,8.36])f.box(x,y,.28,1.01,.32,1.81,bath,0,0,.16)
    if(i===6)continue
    for(const k of [-1,0,1]){
      const u=x+2.93+k*.76,y=6.36-.64*Math.abs(k)
      f.window(u,(y+2.12)/2,.04,.61,y-2.12,2)
      f.arch(u,y,.18,.64,.61)
    }
    for(const k of [-1,1])f.beam(x+2.93,8.13,.27,x+2.93+1.41*k,5.74,.27,.23,bath)
  }
  f.wall(-20.67,-1.42,4.04,4.03,13.19,buff)
  for(const y of [1.12,8.14,10.04,13.16])f.box(-20.67,y,-1.42,4.36,.26,4.32,bath)
  for(const k of [-1,1])f.window(-20.67+k*.5,11.55,.7,.61,1.9,2)
  f.cyl(-20.67,15.97,-1.42,.12,2.72,5.52,slate,8)
  f.box(-20.67,19.18,-1.42,.1,1.16,.1,iron)
  f.box(-20.67,19.33,-1.42,.77,.1,.1,iron)
  for(let i=-24;i<21;i++){
    if(i< -19)continue
    f.box(i,.42,2.74,.99,.91,.41,buff)
    for(let j=0;j<5;j++)f.box(i+j*.2-.4,1.28,2.74,.035,1.06,.035,iron)
  }
  f.box(.5,1.62,2.74,39,.067,.085,iron)
  const g=plot(s,109.6,118.8,.65)
  g.wall(0,-10,g.w,20,9.1,bath)
  g.gable(0,9.1,-10,20,3,g.w,buff,Math.PI/2)
  g.pediment(0,9.08,.21,g.w,3,bath)
  for(const k of [-1,1])g.box(k*g.w/4,10.62,-10,Math.hypot(3,g.w/2)+.13,.16,20.6,slate,0,-k*Math.atan2(6,g.w))
  g.side(1,20,9.1,5,bath)
  for(const x of [-3,0,3]){
    g.window(x,5.53,.12,1.77,3.91,3)
    g.arch(x,7.53,.28,1.92,.83)
    g.box(x,1.36,.15,1.88,2.87,.32,'#563d31')
  }
  for(const x of [-4.47,-1.5,1.5,4.47])g.box(x,4.49,.22,.55,9.15,.75,buff)
  g.sign('CONGREGATIONAL CHAPEL',0,8.94,.63,8.62,.57,bath,iron)
}

// Drinkwater, 1886. The contemporary account gives a 50 × 54 ft auditorium,
// 33 ft stage, hexagonal entrance on the angle and a Victoria Place gallery door.
function theatre(s){
  const f=plot(s,156.8,189.4),{box,wall,window,arch,sign,pediment,roof}=f
  const ivory='#d4c6aa'
  const half=f.w/2
  wall(-2.6,-3.38,f.w-5.2,6.76,11.52,ivory)
  wall(0,-12.1,f.w,10.68,11.52,ivory)
  wall(3.45,-13.95,17.2,16.46,13.54,ivory)
  roof(3.45,-13.95,17.2,16.46,13.54,3.38,slate,ivory)
  wall(4,-27.19,15.36,10.1,15.43,clay)
  roof(4,-27.19,15.36,10.1,15.43,2.24,slate,clay)
  // The west return and Victoria Place egress flank the raised auditorium.
  for(const side of [-1,1]){
    const X=side*(half+.05)
    for(const y of [.64,4.17,9.04,11.52])box(X,y,-12.1,.32,.19,10.69,bath)
    for(const v of [-7.61,-10.49,-13.37,-16.25]){
      box(X,5.82,v,.38,11.24,.33,bath)
      if(v< -15)continue
      for(const y of [5.8,7.73]){
        box(X+.13*side,y,v-1.44,.17,1.68,1.55,bath)
        box(X+.24*side,y,v-1.44,.095,1.46,1.27,glass)
        box(X+.3*side,y,v-1.44,.064,1.48,.07,bath)
        box(X+.3*side,y+.16,v-1.44,.064,.069,1.28,bath)
      }
    }
    box(8.93*side,11.54,-12.12,15.56,.24,10.71,slate)
  }
  for(const v of [-7.95,-10.21,-12.47,-14.73]){
    box(12.11,12.46,v,.2,1.37,1.21,iron)
    for(let j=-3;j<=3;j++)box(12.25,12.46+j*.17,v,.16,.064,1.31,slate)
  }
  for(const u of [-1,4,9]){
    box(u,2.1,-32.31,2.74,4.3,.18,'#563d30')
    for(const y of [.62,2.12,3.72])box(u,y,-32.46,2.78,.13,.14,iron)
    box(u,8.7,-32.34,1.56,3.5,.22,glass)
    for(const y of [7.44,8.7,9.96])box(u,y,-32.49,1.67,.08,.12,bath)
    box(u,8.69,-32.51,.072,3.61,.085,bath)
  }
  box(-2.65,11.62,-3.34,f.w-5.23,.21,6.85,slate)
  for(const y of [.45,4.07,9.02,10.92,11.58])box(-2.62,y,.14,f.w-5.12,.27,.58,bath)
  for(let i=0;i<6;i++){
    const a=-half+.5+i*(f.w-6.2)/5
    box(a,5.47,.29,.64,11.03,.58,bath)
    for(const y of [.68,4.18,8.72,10.63])box(a,y,.38,.93,.29,.71,bath)
    if(i===5)continue
    const u=a+(f.w-6.2)/10
    window(u,5.96,.06,2.63,2.72,3)
    arch(u,7.38,.22,2.71,1.13)
    box(u,1.55,.09,2.74,3.33,.24,'#413129')
    for(const k of [-1,1])window(u+k*.63,2,.25,.98,1.44,2)
  }
  sign('NEW THEATRE',-2.59,9.92,.52,14.51,1.21,bath,'#524131')
  pediment(-2.59,11.78,.04,15.4,2.35,ivory)
  // Entrance tower with paired doors on the chamfer and a lantern over the dome.
  const a=half-3.49
  s.footprints.push(Array.from({length:6},(_,i)=>{
    const t=.21+i*Math.PI/3
    return f.point(a+3.91*Math.sin(t),-3.38+3.91*Math.cos(t))
  }))
  f.obstacle(a,-3.38,5.53,5.53,.21)
  f.cyl(a,5.93,-3.38,3.91,3.91,12.86,ivory,6,0,0,.21)
  for(const y of [4.25,10.66,12.37])f.cyl(a,y,-3.38,4.19,4.19,.32,bath,6,0,0,.21)
  f.cyl(a,13.39,-3.38,1.1,4.19,1.91,slate,6,0,0,.21)
  f.cyl(a,14.89,-3.38,.86,.86,1.17,iron,6)
  f.cyl(a,15.94,-3.38,.06,1.23,.99,slate,6)
  const phi=.21+Math.PI/6
  function facet(x,y,v,w,h,d,col){
    box(a+x*Math.cos(phi)+v*Math.sin(phi),y,-3.38-x*Math.sin(phi)+v*Math.cos(phi),w,h,d,col,phi)
  }
  facet(0,1.76,3.46,3.48,3.63,.21,'#532d22')
  for(const k of [-1,1]){
    facet(1.81*k,4.82,3.47,.31,10.22,.45,bath)
    facet(k*.77,2.27,3.6,1.21,1.93,.11,glass)
    facet(k*.77,6.63,3.52,1.18,3.17,.24,glass)
    for(const y of [1.29,2.7,3.27,5.02,6.14,7.22,8.25])facet(k*.77,y,3.68,1.29,.074,.085,bath)
    facet(k*.77,6.64,3.69,.062,3.23,.071,bath)
    facet(k*.77,2.25,3.69,.062,1.96,.071,bath)
    facet(k*.22,1.25,3.72,.065,.42,.09,gold)
    for(const y of [.36,.8])facet(k*.77,y,3.64,1.16,.36,.08,'#693925')
  }
  facet(0,3.94,4.26,4.32,.24,2.14,iron)
  f.sign('STALLS  •  DRESS CIRCLE',a+5.39*Math.sin(phi),3.84,-3.38+5.39*Math.cos(phi),4.16,.43,iron,gold,phi)
  box(half,1.62,-11.2,.34,3.48,2.68,'#473227')
  f.sign('GALLERY',half+.22,3.67,-11.2,3,.56,iron,gold,Math.PI/2)
  {
    const u=half-6.95
    box(u,1.76,.58,1.89,2.47,.13,'#593427')
    box(u,1.76,.7,1.68,2.21,.11,bath)
    sign('NEW THEATRE',u,2.47,.78,1.57,.28,bath,red)
    sign('OXFORD',u,2.09,.78,1.11,.32,bath,iron)
    sign('BOX OFFICE',u,1.56,.78,1.41,.32,bath,red)
    sign('STALLS & CIRCLE',u,1.12,.78,1.47,.18,bath,iron)
  }
}

export function georgeNorth(s){
  row(s)
  brigade(s)
  chapels(s)
  theatre(s)
  returns(s)
  // Victoria Dairy before the 1900 rebuilding, after T. Grimsley's sketch.
  const dairy=plot(s,138,146.8)
  dairy.wall(0,-5, dairy.w,10,6.13,plaster)
  dairy.roof(0,-5,dairy.w,10,6.13,2.53,tile,plaster)
  for(const k of [-1,1]){
    const a=k*dairy.w/4
    dairy.pediment(a,6.07,.08,dairy.w/2,2.42,plaster)
    dairy.window(a,6.92,.37,.82,.94,2)
    dairy.window(a,4.76,.15,1.86,1.62,3)
    dairy.window(a,2.05,.17,1.89,1.59,3)
  }
  dairy.side(-1,10,6.13,3,bath)
  dairy.box(0,1.36,.26,1.27,3.11,.31,'#4e3a2a')
  dairy.sign('VICTORIA DAIRY',-2.18,3.53,.52,3.76,.51,plaster,iron)
  dairy.stack(-2,-5.3,8.39)
  const hall=plot(s,211.2,222.4)
  hall.wall(0,-8.4,hall.w,16.8,14.74,red)
  hall.roof(0,-8.4,hall.w,16.8,14.74,3.54,slate,red)
  for(const y of [3.61,6.47,9.23,12.04,14.83])hall.box(0,y,.17,hall.w,.21,.49,bath)
  for(const x of [-4.94,0,4.94])hall.box(x,8.91,.21,.48,11.78,.46,bath)
  for(const k of [-1,1])for(let i=0;i<4;i++)hall.window(k*2.5,5.03+i*2.81,.09,3.16,1.89,4)
  shop(hall,0,hall.w,'ST GEORGE’S HALL','#473130',10)
  hall.sign('YMCA',0,8.08,.54,.81,.45,bath,iron)
  hall.sign('1891',0,5.63,.54,.81,.41,bath,iron)
}

// Side courts, Gloucester Green stores and Red Lion Square. Each surveyed
// segment is the outside front edge, with its plot behind that edge.
function returns(s){
  for(const [a,b,A,B,d,h,n,col] of [
    [-54,123.7,-40,125.4,3.85,4.29,4,clay],
    [-37,126.2,-27.7,126.6,4.55,4.8,3,red],
    [-2,123.75,-11,123.76,6.8,6.83,3,red],
    [85.2,84.7,85.65,96.1,13,7.32,4,clay],
    [85.65,96.3,85.87,105.56,13.93,8.52,3,red],
    [85.87,105.8,86.18,109.32,9.1,5.3,1,brickBrown],
    [88.8,110.6,90.25,117.1,12.28,5.82,2,buff],
    [113.8,106.9,107.8,96.53,8.54,7.08,4,red],
    [123.4,105.6,126.65,111.4,10.3,7.33,2,red],
    [126.65,111.4,130.1,117.3,9.9,6.37,3,plaster],
    [148.6,93.57,137.2,97.83,4.31,5.51,3,red],
    [187.6,81.62,190.16,92.24,9.64,7.91,3,clay],
    [199.32,90.87,221.2,84.94,7.2,7.98,6,red],
    [221.8,84.7,237.1,79.8,5.2,7.63,4,clay]
  ]){
    const w=Math.hypot(B-b,A-a),f=frame(s,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),w)
    f.wall(0,-d/2,w,d,h,col)
    f.roof(0,-d/2,w,d,h,d*.24,n%2?slate:tile,col)
    if(n>=3)f.stack(w*.32,-d/2,h+d*.24)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(h>5.2)f.window(x,h-1.64,.04,1.25,1.51,2)
      if(j===0){
        f.box(x,1.23,.17,1.61,2.79,.35,bath)
        f.box(x,1.17,.36,1.31,2.36,.12,'#503e30')
        for(const y of [.45,1.87])f.box(x,y,.44,1.29,.096,.06,iron)
        f.box(x,.11,.57,1.65,.23,.85,buff)
      }else f.window(x,1.69,.03,1.38,1.49,3)
    }
    for(const k of [-1,1])f.cyl(k*(w/2-.11),h/2,.17,.064,.09,h,iron)
    f.box(0,h,.13,w,.15,.21,iron)
  }
}
const brickBrown='#966348'
