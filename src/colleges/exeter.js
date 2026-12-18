import {bed} from '../landscape/cover.js'
import * as T from 'three'
import {placed} from '../core/placement.js'

// Main quad before the 1905 gables. OS 25-inch plan, EA DSM/DTM, Wilson's
// 1870–72 Gazetteer and G. W. Wilson's quadrangle photograph ABDMS018172.
// The tower passage defines the origin. Positive x runs towards the garden.
export function exeter(s){
  const origin=[435.4,133.6],yaw=.283,pi=Math.PI,D=[-1,1]
  const ash='#bea984',pale='#decdac',stone='#cdbb9a',dark='#97866f',slate='#626365',oak='#543528',iron='#373535',pane='#3b4549',gold='#c79c4c'
  const b=placed(s.level(...origin),...origin,yaw,0)
  const {box,cyl,beam,ball,block}=b
  const ogives=new Map()
  function face(x,z,a){
    const c=Math.cos(a),t=Math.sin(a)
    const X=(u,f)=>x+u*c+f*t,Z=(u,f)=>z-u*t+f*c
    const B=(u,y,f,w,h,d,col)=>box(X(u,f),y,Z(u,f),w,h,d,col,a)
    const line=(u,y,v,Y,f,r,col)=>beam(X(u,f),y,Z(u,f),X(v,f),Y,Z(v,f),r,col)
    function arch(u,y,r,h,f,width,col){
      for(const e of D)for(let i=0;i<7;i++){
        const q=i/7,k=(i+1)/7
        line(u+e*r*(1-q*q),y+h*q,u+e*r*(1-k*k),y+h*k,f,width,col)
      }
    }
    function lancet(u,y,w,h,rise,f,col){
      B(u,y+h/2,f,w,h,.112,col)
      if(!ogives.has(col)){
        const path=new T.Shape()
        path.moveTo(-.5,0);path.quadraticCurveTo(-.5,.5,0,1)
        path.quadraticCurveTo(.5,.5,.5,0);path.closePath()
        ogives.set(col,new T.Mesh(new T.ShapeGeometry(path,6),new T.MeshLambertMaterial({color:col})))
      }
      const head=ogives.get(col).clone()
      head.position.set(X(u,f+.057),y+h,Z(u,f+.057));head.rotation.y=a
      head.scale.set(w,rise,1);b.add(head)
    }
    function window(u,y,n=3,h=1.87){
      const w=n*.575
      B(u,y,.041,w+.34,h+.24,.161,stone)
      B(u,y,.139,w,h,.113,pane)
      for(let k=1;k<n;k++)B(u-w/2+k*.575,y,.215,.099,h,.135,pale)
      for(const k of D)B(u,y+k*h*.26,.207,w,.036,.065,dark)
      B(u,y+.09,.24,w,.095,.127,pale)
      B(u,y-h/2-.13,.17,w+.57,.18,.37,dark)
      B(u,y+h/2+.14,.163,w+.51,.131,.32,pale)
      for(let k=0;k<n;k++)arch(u-w/2+(k+.5)*.575,y+h/2-.216,.253,.207,.222,.061,stone)
    }
    function rose(u,y,r,f,n){
      for(let j=0;j<18;j++){
        const q=j*pi/9,k=q+pi/9
        line(u+r*Math.sin(q),y+r*Math.cos(q),u+r*Math.sin(k),y+r*Math.cos(k),f,.088,pale)
      }
      for(let j=0;j<n;j++){
        const q=j*2*pi/n
        line(u,y,u+r*Math.sin(q),y+r*Math.cos(q),f,.061,stone)
      }
    }
    function doorway(u,y,w){
      lancet(u,y,w,2.17,.88,.186,oak)
      arch(u,y+2.17,w/2+.13,1.04,.296,.232,pale)
      for(const k of D){
        B(u+k*(w/2+.136),y+1.09,.21,.231,2.23,.39,stone)
        for(const Y of [.44,1.91])B(u+k*w*.31,y+Y,.284,w*.31,.093,.078,iron)
      }
      B(u,y+1.31,.253,.067,2.61,.085,iron)
    }
    return {B,line,arch,window,doorway,lancet,rose,X,Z}
  }
  function shell(x,z,w,d,h,r,ns=false){
    box(x,h/2-.54,z,w,h+1.08,d,ash)
    block(x,z,w,d)
    const l=ns?d:w,g=ns?w:d,a=ns?pi/2:0
    b.gable(x,h,z,l,r,g,ash,a)
    for(const k of D)
      box(x+(ns?k*g/4:0),h+r/2,z+(ns?0:k*g/4),l+.13,.19,Math.hypot(g/2,r)+.29,slate,a,0,k*Math.atan2(2*r,g))
    box(x,h+r,z,l+.14,.17,.23,dark,a)
  }
  function crenels(f,w,h,n){
    f.B(0,h,0,w,.34,.57,stone)
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*(w-.77)/(n-1)
      f.B(u,h+.47,0,.79,.78,.42,ash)
      f.B(u,h+.89,0,.86,.114,.49,pale)
    }
  }
  function range(z0,z1,x,d,h,bays){
    const len=z1-z0,m=(z0+z1)/2
    shell(x,m,d,len,h,2.83,true)
    for(const k of D){
      const f=face(x+k*d/2,m,k*pi/2)
      for(const y of [.54,h-.32,h+.44])f.B(0,y,0,len,.22,.54,stone)
      f.B(0,h+.09,0,len,.57,.48,ash)
      for(let j=0;j<bays;j++){
        const u=(j+.5-bays/2)*len/bays
        if(k>0&&x===0&&m-u< -22)continue
        for(let l=0;l<3;l++){
          if(!l&&j%5===2&&k>0)f.doorway(u,.09,1.18)
          else f.window(u,2.03+l*3.46,j%4===1?2:3,l===2?1.61:2)
        }
      }
    }
    for(let j=1;j<bays;j+=4){
      const z=z0+j*len/bays
      box(x,h+1.54,z,1.16,3.44,2.13,dark)
      for(let n=-1;n<=1;n++){
        cyl(x,h+3.91,z+n*.647,.308,.32,2.87,ash,8)
        cyl(x,h+5.32,z+n*.647,.376,.41,.22,pale,8)
      }
    }
  }
  range(-40,-4,0,8.12,10.74,9)
  range(4,27,0,8.12,10.74,6)
  range(-18,17,43,7.9,10.32,9)
  // Turl west gate. Open vault with corner shafts and ribbed soffit.
  for(const e of D){
    box(0,9.1,e*3,8.88,19.36,2,ash);block(0,e*3,8.88,2)
    box(0,16.74,e*4,8.9,.19,.45,pale)
  }
  box(0,12.11,0,8.88,13.34,4,ash)
  for(const k of D){
    const f=face(4.44*k,0,k*pi/2)
    for(let i=0;i<=4;i++)f.arch(0,3.44,2,2,.11-i*1.067,.193,stone)
    for(const h of [5.92,10.02,14.19,18.19])f.B(0,h,0,8.98,.2,.49,pale)
    for(const e of D){
      f.B(2.1*e,1.7,.071,.33,3.5,.48,pale)
      f.B(2.39*e,1.66,.073,.22,3.36,.42,stone)
      f.window(e*1.84,16.28,2,1.49)
      box(e*1.13,1.72,k*1.87,2.26,3.53,.173,oak)
    }
    f.window(0,7.94,3,2.07);f.window(0,12.05,3,2.07)
    crenels(f,8.91,18.81,6)
    crenels(face(0,k*4,k>0?0:pi),8.88,18.81,6)
  }
  // Medieval passage to the Fellows' Garden, beside the east range.
  for(const k of D){
    box(43,5.96,-20.57+k*1.95,7.91,12.84,1.23,dark)
    block(43,-20.57+k*1.95,7.91,1.23)
    const f=face(43+k*3.95,-20.57,k*pi/2)
    f.arch(0,2.61,1.33,1.29,.19,.19,pale)
    f.window(0,7.25,2)
    crenels(f,5.15,11.93,4)
  }
  box(43,8.02,-20.57,7.91,8.35,2.79,stone)
  shell(43,-29.73,8.12,13.19,11.08,4.52,true)
  // South range: Jacobean Hall with stone steps, pinnacled clock porch
  // and low undercroft. The roof ridge runs above Brasenose Lane.
  shell(25.5,22,43,10,11.25,4.64)
  for(const e of D){
    const f=face(25.5,22+e*5,e===1?0:pi)
    for(const y of [.6,2.68,10.88])f.B(0,y,.11,43,.22,.53,stone)
    crenels(f,43,11.33,29)
    for(let i=-4;i<=4;i++){
      const u=i*4.59
      f.lancet(u,3.22,3.19,5.33,1.48,.084,pane)
      f.arch(u,8.55,1.72,1.67,.24,.188,pale)
      for(let j=-2;j<=2;j++)f.B(u+j*.79,6.14,.198,.117,5.92,.171,stone)
      for(let j=0;j<4;j++)f.arch(u+(j-1.5)*.79,8.48,.393,.62,.259,.091,pale)
      f.B(u,5.81,.19,3.24,.168,.232,stone)
      f.B(u,3.12,.13,3.41,.221,.411,stone)
      f.B(u-2.28,5.41,.179,.562,10.91,.716,ash)
      if(i%2===0)f.window(u,1.49,2,1.04)
    }
  }
  const porch=face(16.42,14.73,pi)
  box(16.42,4.32,15.86,6.11,9.5,2.3,dark)
  block(16.42,15.86,6.12,2.3)
  for(let j=0;j<7;j++)porch.B(0,.11+j*.203,1.05-j*.16,5.37,.228,2.35-j*.303,stone)
  porch.doorway(0,1.41,2.34)
  for(const e of D){
    porch.B(2.3*e,4.72,.186,.56,8.77,.75,ash)
    porch.B(2.3*e,8.76,.19,.83,.23,.97,pale)
    cyl(16.42+2.3*e,9.69,14.54,.048,.421,1.65,pale,6)
  }
  cyl(16.42,7.24,14.34,1.29,1.29,.214,stone,36,0,pi/2)
  cyl(16.42,7.24,14.19,1.15,1.15,.152,'#253547',36,0,pi/2)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    porch.line(.83*Math.sin(a),7.24+.83*Math.cos(a),1.043*Math.sin(a),7.24+1.043*Math.cos(a),.65,.088,gold)
  }
  porch.line(0,7.24,-.69,7.92,.69,.069,gold)
  porch.line(0,7.24,.53,7.41,.69,.092,gold)
  // Scott's chapel (1859). Gazetteer gives 84 ft to the ridge and 150 ft
  // overall. Six straight bays, polygonal sanctuary and narrow roof flèche.
  const wall=16.3,ridge=25.58,axis=-28.41,r=5.49,end=28.87
  shell((4.06+end)/2,axis,end-4.06,r*2,wall,ridge-wall)
  function buttress(f,u){
    for(const [y,h,w,d] of [[1.62,3.93,1.09,1.6],[6.36,5.64,.881,1.31],[12.44,6.73,.719,.98]]){
      f.B(u,y,d*.42,w,h,d,stone)
      f.B(u,y+h*.5,d*.42,w+.115,.249,d+.182,pale)
    }
    f.B(u,16.09,.55,.78,1.29,.84,dark)
    f.B(u,16.58,.54,.84,.186,.91,pale)
    cyl(f.X(u,.55),17.59,f.Z(u,.55),.054,.488,1.99,stone,4)
    for(let i=0;i<4;i++)cyl(f.X(u,.55),16.89+i*.438,f.Z(u,.55),.41-i*.091,.51-i*.091,.119,pale,4)
  }
  function glassBay(f,u,w,door=false){
    const g=w*.376,y=3.28
    f.lancet(u,y,g*2,9.07,2.73,.084,'#343e42')
    for(const k of D){
      f.arch(u,12.35,g+.075,2.89,.18,.172,stone)
      f.arch(u,12.35,g+.239,3.11,.249,.114,pale)
      f.B(u+k*(g+.13),7.8,.206,.199,9.11,.37,pale)
      const j=u+k*g/2
      f.arch(j,11.42,g/2,1.17,.22,.127,pale)
      f.rose(j,12.78,g*.268,.221,5)
      for(let n=0;n<2;n++){
        const m=j+(n-.5)*g*.5
        f.arch(m,11.18,g/4,.59,.239,.064,stone)
        f.B(m,7.27,.173,.037,7.98,.071,iron)
        for(let i=0;i<7;i++)f.B(m,3.94+i*1.07,.181,g*.47,.051,.059,iron)
      }
      f.B(j,7.53,.219,.107,8.38,.132,stone)
    }
    f.B(u,8.01,.24,.169,9.6,.189,pale)
    f.B(u,y-.09,.181,g*2+.376,.24,.49,stone)
    f.rose(u,13.62,g*.373,.241,8)
    if(door){
      f.B(u,2.13,.46,3.42,4.42,1.026,stone)
      b.gable(f.X(u,.41),4.3,f.Z(u,.41),1.29,2.55,3.6,stone)
      const entry=face(f.X(u,1.01),f.Z(u,1.01),0)
      entry.doorway(0,.17,1.96)
      for(let j=0;j<3;j++)entry.arch(0,2.34,1.11+j*.164,1.27+.23*j,.29,.144,j===1?dark:pale)
      for(const k of D)entry.line(k*1.87,4.26,0,6.87,.132,.244,pale)
      entry.rose(0,4.85,.479,.138,6)
    }
  }
  function course(f,w){
    for(const y of [.48,.91,3.05,15.74,16.58])f.B(0,y,.05,w+.072,.174,.44,stone)
    for(let j=0;j<Math.round(w/.39);j++)f.B(-w/2+.22+j*.39,16.11,.061,.138,.79,.174,pale)
  }
  const bay=(end-4.06)/6
  for(const k of D){
    const f=face((end+4.06)/2,axis+k*r,k===1?0:pi)
    course(f,bay*6)
    for(let i=0;i<6;i++){
      glassBay(f,(i-2.5)*bay,bay,i===0&&k===1)
      buttress(f,(i-3)*bay)
    }
  }
  // Five chords share the same roof apex. Masonry is closed by radial
  // wall returns behind the tracery and a single stone core.
  const roof=[],step=pi/5,apothem=r*Math.cos(step/2)
  cyl(end,wall/2-.3,axis,r,r,wall+.6,ash,10)
  b.obstacle(end+2.09,axis,4.18,8.6,0)
  for(let j=0;j<5;j++){
    const a=j*step,q=a+step,m=a+step/2,w=2*r*Math.sin(step/2)
    const f=face(end+apothem*Math.sin(m),axis+apothem*Math.cos(m),m)
    f.B(0,wall/2-.47,-.401,w,wall+.94,.803,ash)
    b.obstacle(f.X(0,-.39),f.Z(0,-.39),w,.8,m)
    b.footprint(f.X(0,-.39),f.Z(0,-.39),w,.8,m)
    course(f,w);glassBay(f,0,w);buttress(f,-w/2)
    const A=[end+r*Math.sin(a),wall,axis+r*Math.cos(a)]
    const B=[end+r*Math.sin(q),wall,axis+r*Math.cos(q)]
    roof.push(...A,...B,end,ridge,axis)
    beam(...A,end,ridge,axis,.118,dark)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(roof,3))
  geo.computeVertexNormals()
  const apse=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  apse.castShadow=apse.receiveShadow=true;b.add(apse)
  const sx=10.3
  cyl(sx,24.96,axis,1.53,1.53,5.13,slate,8)
  cyl(sx,28.67,axis,1.28,1.28,3.31,iron,8)
  for(const y of [26.66,27.31,30.18])cyl(sx,y,axis,1.714,1.63,.24,dark,8)
  cyl(sx,37.38,axis,.027,1.49,14.34,slate,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4,x=sx+1.47*Math.sin(a),z=axis+1.47*Math.cos(a)
    cyl(x,28.62,z,.102,.139,3.84,stone,6)
    cyl(x,31.37,z,.015,.231,2.34,'#545759',5)
    beam(x,30.24,z,sx,44.54,axis,.081,'#434647')
    for(const k of D)beam(x,30.34,z,sx+1.54*Math.sin(a+k*pi/8),27.44,axis+1.54*Math.cos(a+k*pi/8),.088,dark)
  }
  cyl(sx,45.1,axis,.054,.061,1.72,iron,8)
  ball(sx,44.61,axis,.193,.236,.193,gold)
  box(sx,45.44,axis,1.08,.11,.123,iron)
  // Turret by the chapel entrance and north end of the Turl range.
  cyl(4.36,9.22,-23.64,1.45,1.45,19.52,stone,8)
  for(let y of [11.03,15.61,18.71])cyl(4.36,y,-23.64,1.64,1.64,.247,pale,8)
  cyl(4.36,20.33,-23.64,.045,1.62,3.27,slate,8)
  shell(0,-40.01,8.42,7.14,14.93,3.65,true)
  const north=face(-4.21,-40.01,-pi/2)
  for(let y of [2.24,5.7,9.18,12.8])for(let u of [-1.64,1.64])north.window(u,y,2)
  crenels(north,7.14,15,5)
  // Keep the grass at ground level on the sloping courtyard.
  const lawn=placed(s,...origin,yaw,0)
  bed(lawn,21.4,-3.31,27.9,30.48)
  for(let d of D){
    lawn.box(21.4,.084,-3.31+d*15.26,28.19,.149,.21,stone)
    lawn.box(21.4+d*14.02,.084,-3.31,.21,.149,30.73,stone)
    lawn.box(21.4,.019,-3.31+d*16.78,32.73,.105,2.85,'#b9a484')
    lawn.box(21.4+d*15.62,.018,-3.31,3.02,.107,30.57,'#b9a484')
  }
}
