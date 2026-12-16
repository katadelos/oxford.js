import {placed} from '../core/placement.js'

// Clarendon Press. Historic England 1052359 and the two early views
// reproduced at oxfordhistory.org.uk/old_oxford/walton_street/oup.html.
// The later OS sheet supplies the original quadrangle, not its war memorial.
export function press(s){
  const P=Math.PI,R=P/2,D=[-1,1],face=(b,x,z,r=0)=>placed(b,x,z,r,0)
  const g=face(s,-158,-434,.734),datum=(x,z)=>face(s.level(...g.point(x,z)),-158,-434,.734)
  let p=datum(2,0)
  const bath='#d2bd98',pale='#e4d6b7',ash='#af9878',grey='#8a795f',lead='#646566',pane='#3c494b',timber='#524035',brick='#965c45'
  function shell(x,X,z,Z,e,r,col=bath,ns=false){
    const w=X-x,d=Z-z,u=(x+X)/2,v=(z+Z)/2,b=face(p,u,v,ns?R:0),l=ns?d:w,t=ns?w:d
    p.box(u,e/2-.84,v,w,e+1.68,d,col)
    p.block(u,v,w,d)
    if(!r)return
    b.gable(0,e,0,l,r,t,col)
    for(const k of D)b.box(0,e+r/2,k*t/4,l+.1,.136,Math.hypot(t/2,r)+.14,lead,0,0,k*Math.atan2(2*r,t))
    b.box(0,e+r,0,l+.15,.186,.23,ash)
  }
  function light(b,x,y,w,h,ornate=false){
    b.box(x,y,.085,w+.27,h+.29,.218,pale)
    b.box(x,y,.21,w,h,.082,pane)
    for(const k of D)b.box(x+k*w/6,y,.267,.04,h,.049,bath)
    for(let j=1;j<4;j++)b.box(x,y+h*(j/4-.5),.27,w,j===2?.082:.036,.063,bath)
    b.box(x,y-h/2-.146,.144,w+.45,.159,.393,ash)
    if(ornate){
      b.box(x,y+h/2+.192,.14,w+.34,.193,.331,ash)
      b.box(x,y+h/2+.343,.19,w+.74,.122,.512,pale)
      for(const k of D)b.box(x+k*(w/2+.19),y+h/2+.029,.238,.147,.401,.269,ash)
    }
  }
  function bands(b,w,y){
    for(const [dy,h,d,c] of [[-.33,.21,.27,ash],[-.123,.107,.36,pale],[.095,.23,.54,bath],[.244,.096,.64,pale]])b.box(0,y+dy,.04,w+.04,h,d,c)
  }
  function column(b,x,h,offset=.48){
    b.box(x,.069,offset,1.46,2.38,1.56,ash)
    b.box(x,1.21,offset,1.56,.201,1.61,pale)
    for(const y of [1.41,1.62,h-1.29])b.cyl(x,y,offset,.653,.672,.176,pale,16)
    b.cyl(x,(h+.39)/2,offset,.474,.563,h-2.89,bath,16)
    b.cyl(x,h-.776,offset,.737,.484,.935,pale,12)
    for(let i=0;i<8;i++){
      const t=i*P/4
      b.ball(x+.627*Math.sin(t),h-.773,offset+.627*Math.cos(t),.142,.285,.142,ash)
    }
    for(const k of D)b.ball(x+k*.592,h-.401,offset+.564,.181,.182,.172,pale)
    b.box(x,h-.197,offset,1.54,.32,1.53,bath)
  }
  function row(b,w,n,floors,doors=[],pitch=4.16){
    for(let j=0;j<floors;j++)b.box(0,j*pitch+.74,.074,w,.218,.276,ash)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      for(let j=0;j<floors;j++){
        if(!j&&doors.includes(i)){
          b.box(x,1.37,.084,2.41,4.18,.27,pale)
          b.box(x,1.29,.25,2,3.94,.16,timber)
          b.box(x,3.54,.19,2.88,.22,.71,ash)
          for(const k of D)for(const y of [.89,2.29])b.box(x+k*.48,y,.36,.72,1.14,.083,'#413528')
        }else light(b,x,j*pitch+pitch*.63,1.55,pitch*.62)
      }
    }
    bands(b,w,floors*pitch+.26)
  }
  // The gate is built from piers and extrados segments. All three
  // openings lead to the quadrangle.
  const piers=[[-6.09,-4.94],[-3.44,-1.79],[1.79,3.44],[4.94,6.09]]
  for(const [a,b] of piers){
    p.box(.2,5.03,(a+b)/2,10.31,12.79,b-a,bath)
    p.block(.2,(a+b)/2,10.31,b-a)
  }
  for(const [z,r,h] of [[-4.19,.75,3.41],[0,1.79,4.94],[4.19,.75,3.41]]){
    p.box(.2,(h+r+11.43)/2,z,10.31,11.43-h-r,2*r,bath)
    for(let j=0;j<24;j++){
      const x=r*(2*(j+.5)/24-1),rise=Math.sqrt(r*r-x*x)
      p.box(.2,h+(r+rise)/2,z+x,10.31,r-rise+.03,r/12+.008,bath)
    }
    for(const k of D){
      const b=face(p,k===1?5.355:-4.955,z,k*R)
      for(let j=0;j<17;j++){
        const a=(j+.5)*P/17
        b.box((r+.13)*Math.cos(a),h+(r+.13)*Math.sin(a),.119,.32,(r+.16)*.195,.35,pale,0,a)
      }
      if(z){
        b.cyl(0,6.13,.114,.82,.82,.19,ash,20,0,R)
        b.cyl(0,6.13,.228,.575,.575,.099,pane,20,0,R)
      }
    }
  }
  p.box(.2,12.24,0,10.78,1.78,12.52,bath)
  for(const k of D){
    const b=face(p,k===1?5.355:-4.955,0,k*R)
    for(const [a,c] of piers){
      const x=(a+c)/2
      column(b,x,9.56,.94)
      b.box(x,10.24,.64,1.68,1.55,2.19,bath)
      b.box(x,12.16,.54,1.61,2.14,1.93,bath)
      b.box(x,13.23,.59,1.9,.239,2.07,pale)
      p.obstacle(k===1?6.29:-5.89,-k*x,1.42,1.42,0)
    }
    bands(b,12.69,9.85)
    bands(b,12.74,11.31)
    b.box(0,13.19,.12,12.98,.24,.77,pale)
    // Five bays of the lower screen on each side.
    const mid=k*16.64
    shell(-6.18,4.52,k===1?6.09:-27.19,k===1?27.19:-6.09,7.33,0)
    for(const j of D){
      const f=face(p,j===1?4.52:-6.18,mid,j*R)
      bands(f,21.1,1.59)
      bands(f,21.1,7.17)
      for(let i=-2;i<=2;i++){
        light(f,i*4.22,4.04,1.43,2.14,true)
        for(const q of D)f.box(i*4.22+q*1.9,4.17,.141,.4,5.04,.32,bath)
      }
    }
    const z=k*32.92
    shell(-82.3,5.14,z-5.73,z+5.73,12.94,2.39)
    const end=face(p,5.14,z,R)
    for(const i of [-1,0,1]){
      light(end,i*3.25,3.57,1.43,2.94,true)
      light(end,i*3.25,7.76,1.45,1.85)
      light(end,i*3.25,11.91,1.31,1.39)
    }
    for(const i of [-1.5,-.5,.5,1.5])column(end,i*3.25,9.47)
    for(const y of [1.55,9.68,10.15,12.91])bands(end,11.51,y)
    for(let i=-14;i<=14;i++)end.box(i*.398,9.92,.37,.197,.251,.283,ash)
    for(const j of D)end.beam(j*5.72,12.99,.167,0,15.41,.167,.207,pale)
    row(face(p,-38.58,z+k*5.73,k===1?0:P),87.44,23,3,[4,17])
    row(face(p,-38.65,z-k*5.73,k===1?P:0),64.94,17,3,[1,8,15])
  }
  // Ink and paper stores, composing wing and lower printing sheds.
  p=datum(-69,14)
  shell(-82.3,-70.55,-27.19,27.19,8.63,2.81,bath,true)
  row(face(p,-70.55,0,R),54.38,14,2,[1,6,12])
  shell(-70.55,-62.41,-7.1,7.1,8.8,2.14)
  row(face(p,-62.41,0,R),14.2,4,2,[1,2])
  shell(-88.4,-82.3,-37.1,39,7.94,1.87,brick,true)
  for(let j=0;j<4;j++){
    const z=38.65+j*6.47,x=-82+10*j
    shell(x,2,z,z+6.47,6.62,2.31,brick)
    row(face(p,2,z+3.235,R),6.47,2,1,[],5.84)
    if(j===3)row(face(p,(x+2)/2,z+6.47),2-x,14,1,[2,7],5.84)
    else row(face(p,x+5,z+6.47),10,3,1,[],5.84)
  }
  shell(-22,1.68,64.53,70.21,5.83,1.69,brick)
  shell(-108,-88.4,-11,36.91,5.63,2.28,brick,true)
  row(face(p,-108,12.95,-R),47.91,12,1,[2,9],5.41)
  p.cyl(-84,12.2,27,.84,1.57,26.69,brick,12)
  for(const h of [24.42,25.5])p.cyl(-84,h,27,1.07,1.12,.41,grey,12)
  g.box(-35,.019,0,60,.072,54.37,'#b9aa8e')
  g.box(-35,.042,0,42,.09,40,'#77834a')
  // Fountain basin and coping.
  g.cyl(-39,.22,0,6.82,6.87,.52,ash,42)
  g.cyl(-39,.42,0,6.51,6.51,.21,'#738c86',42)
  g.cyl(-39,1.12,0,.38,.82,1.6,pale,12)
  g.cyl(-39,2,0,1.81,.42,.56,ash,24)
  g.cyl(-39,2.31,0,1.86,1.87,.16,pale,24)
  for(let i=0;i<36;i++){
    const a=i*P/18,u=-39+6.77*Math.sin(a),v=6.77*Math.cos(a)
    g.box(u,.54,v,1.21,.23,.54,pale,a)
    g.obstacle(u,v,1.21,.54,a)
  }
  // St Paul's, Underwood's 1836 Ionic portico (HE 1047103).
  p=datum(34,-57.9)
  shell(34.64,64.3,-64.23,-51.57,9.11,2.89)
  const church=face(p,34.64,-57.9,-R)
  church.gable(0,9.11,2.17,4.53,2.89,12.66,bath,R)
  for(const k of D){
    church.beam(k*6.39,9.05,4.53,0,12.07,4.53,.25,pale)
    church.box(k*3.165,10.55,2.23,4.81,.16,7.09,lead,R,0,k*.428)
    const b=face(p,49.47,-57.9+k*6.33,k===1?0:P)
    for(let j=-3;j<=3;j++)light(b,j*4.07,4.81,1.81,4.93)
    bands(b,29.7,8.86)
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=i*3.57
    church.cyl(x,4.46,3.8,.49,.64,7.87,pale,16)
    for(const y of [.74,8.23])church.box(x,y,3.8,1.41,.31,1.46,bath)
    for(const k of D)church.cyl(x+k*.54,8.07,4.37,.23,.23,.24,pale,12,0,R)
  }
  for(let j=0;j<5;j++)church.box(0,.14*j,3,12.8,.24,6-j*.45,ash)
  p.block(31.68,-57.9,5.97,12.8,false)
  church.box(0,8.74,3.7,12.98,.87,1.92,bath)
  bands(face(church,0,4.68),12.83,9.01)
  church.box(0,2.79,.11,2.84,4.23,.27,timber)
  church.box(0,5.05,.19,3.44,.39,.6,pale)
  church.cyl(0,12,.28,1.19,1.31,2.44,ash,8)
  church.cyl(0,14.1,.28,.066,1.53,1.89,lead,8)
  // Walton end of the former infirmary site and its detached ranges.
  p=datum(50,-98)
  shell(46,60,-118,-77.5,7.73,3.21,brick,true)
  for(const k of D)row(face(p,k===1?60:46,-97.75,k*R),40.5,11,2,[2,6],3.65)
  for(const z of [-115,-92]){
    shell(34,46,z-4,z+4,7.72,2.77,brick)
    row(face(p,34,z,-R),8,2,2,[],3.65)
    row(face(p,40,z+4),12,3,2,[2],3.65)
  }
  shell(64.3,106,-64,-53,7.72,3.11,brick)
  row(face(p,85.15,-53),41.7,12,2,[2,8],3.63)
  const lane=p
  p=face(lane,90,-103,-.213)
  shell(-6.8,6.8,-35,35,8.11,3.11,brick,true)
  for(const k of D)row(face(p,k*6.8,0,k*R),70,18,2,[2,10,14],3.91)
  p=face(lane,56,-126,-.26)
  shell(-5.3,5.3,-15,9,7.74,2.78,brick,true)
  shell(-23,5.3,-15,-6,7.74,2.31,brick)
  row(face(p,-23,-10.5,-R),9,3,2,[],3.7)
  row(face(p,-8.85,-15,P),28.3,7,2,[3],3.7)
  p=datum(57,-22)
  shell(33,57,-45.6,-39.3,5.3,1.71,ash)
  row(face(p,45,-39.3),24,6,1,[2],4.72)
  shell(48,65,-32,-11,8,3.4,brick,true)
  row(face(p,48,-21.5,-R),21,5,2,[2],3.8)
  shell(59,80,-36,-26,8,3.91,brick)
  row(face(p,69.5,-36,P),21,5,2,[1],3.8)
}
