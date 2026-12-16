import {site} from '../core/site.js'

// South-west corner of Schools Quadrangle. NLS 25-inch plan, EA 1 m
// DSM minus DTM and the 2013 Old Bodleian Conservation Plan §§3.3.1–2.
// The openings are set out from the end walls, not the centre of the quad.
const stone='#bea988',light='#dac8a3',pale='#e3d4af',shadow='#857455',lead='#605f60'
const glass='#303c40',oak='#513520',iron='#342f27',right=Math.PI/2
export function oldSchools(){
  const s=site(0,0,552.4,117.8,-.246)
  function range(x,z,w,d,eave,rise,along=false){
    s.box(x,eave/2-.48,z,w,eave+.96,d,stone)
    s.block(x,z,w,d)
    const a=along?right:0,l=along?d:w,b=along?w:d
    for(const k of [-1,1]){
      s.box(x+(along?k*b/4:0),eave+rise/2,z+(along?0:k*b/4),l,.18,
        Math.hypot(rise,b/2),lead,a,0,k*Math.atan2(rise,b/2))
      s.gable(x+(along?0:k*(l/2-.11)),eave,z+(along?k*(l/2-.11):0),.22,rise,b,stone,a)
    }
    s.box(x,eave+rise,z,l,.16,.2,'#88827b',a)
  }
  // Cut passages all the way through the lower storey. The arch intrados
  // wraps the opening, including at the far end of each vault.
  function passage(x,z,w,d,along=false){
    const r=w/2,a=along?right:0,h=2.15+r
    s.box(x,(16+h)/2,z,w,16-h,d,stone,a)
    for(const k of [-1,1])for(let i=0;i<12;i++){
      const f=(i+.5)/12,u=k*f*r,rise=r*(1-Math.sqrt(1-f*f))
      s.box(x+(along?0:u),h-rise/2,z+(along?u:0),r/12+.008,rise+.025,d,stone,a)
    }
    for(const k of [-1,1])for(let i=0;i<4;i++){
      const u=k*(r-.12)*(1-i/4),v=d*(i/4-.5)
      const Y=j=>2.12+(r-.12)*Math.sin(j*Math.PI/8)
      const p=(u,v)=>along?[x+v,z+u]:[x+u,z+v]
      const [X,Z]=p(u,v),[A,B]=p(u-k*(r-.12)/4,v+d/4)
      s.beam(X,Y(i),Z,A,Y(i+1),B,.13,light)
    }
  }
  function pinnacle(x,z,y,h){
    s.box(x,y+.29,z,.61,.62,.61,light)
    s.box(x,y+.64,z,.72,.12,.72,pale)
    s.cyl(x,y+h/2+.29,z,.052,.4,h-.6,light,4,0,0,Math.PI/4)
    for(let i=1;i<=3;i++){
      const r=.33-.059*i
      s.cyl(x,y+.56+(h-.6)*i/4,z,r,r+.074,.12,pale,8)
    }
    s.ball(x,y+h,z,.116,.21,.116,pale)
  }
  function face(x,z,a){
    const c=Math.cos(a),t=Math.sin(a)
    const X=(u,f)=>x+c*u+t*f,Z=(u,f)=>z-t*u+c*f
    const box=(u,y,f,w,h,d,col)=>s.box(X(u,f),y,Z(u,f),w,h,d,col,a)
    const line=(u,y,v,Y,f,w,col)=>s.beam(X(u,f),y,Z(u,f),X(v,f),Y,Z(v,f),w,col)
    function band(l,r,y,h,d,col){box((l+r)/2,y,0,r-l,h,d,col)}
    function parapet(l,r,pins,y=16.3){
      band(l,r,y-.58,.35,.47,shadow)
      band(l,r,y-.4,.18,.63,pale)
      band(l,r,y,.72,.38,stone)
      const n=Math.round((r-l)/1.77),w=(r-l)/n
      for(let i=0;i<n;i++){
        const u=l+w*(i+.5)
        box(u,y+.63,0,w*.56,.57,.36,light)
        box(u,y+.94,0,w*.6,.11,.43,pale)
        box(u,y-.64,.21,.21,.33,.17,light)
      }
      for(const u of pins)pinnacle(X(u,0),Z(u,0),y+.22,3.45)
    }
    function pane(u,y,w,h,n=4,bars=2,f=0){
      box(u,y,f+.055,w+.37,h+.35,.18,light)
      box(u,y,f+.148,w+.11,h+.1,.055,shadow)
      box(u,y,f+.179,w,h,.04,glass)
      for(let i=1;i<n;i++)box(u+w*(i/n-.5),y,f+.221,.092,h,.136,light)
      for(let i=1;i<=bars;i++)box(u,y+h*(i/(bars+1)-.5),f+.22,w,.11,.13,light)
      for(let i=0;i<n;i++){
        const v=u+w*((i+.5)/n-.5),top=y+h/2
        for(const k of [-1,1])line(v+k*w/(2*n),top-.2,v+k*.073,top,f+.225,.085,light)
      }
      box(u,y-h/2-.135,f+.12,w+.48,.15,.36,pale)
      box(u,y+h/2+.21,f+.155,w+.58,.12,.32,pale)
      for(const k of [-1,1])box(u+k*(w/2+.235),y+h/2+.045,f+.17,.106,.36,.22,light)
    }
    function arch(u,r){
      for(let i=0;i<18;i++){
        const p=i*Math.PI/18,q=(i+1)*Math.PI/18
        for(const [v,f,w,col] of [[r+.12,.12,.32,light],[r+.34,.25,.094,pale]]){
          line(u+v*Math.cos(p),2.15+v*Math.sin(p),u+v*Math.cos(q),2.15+v*Math.sin(q),f,w,col)
        }
      }
      for(const k of [-1,1]){
        box(u+k*(r+.14),1.02,.075,.32,2.3,.28,light)
        box(u+k*(r+.17),2.13,.16,.47,.17,.34,pale)
        box(u+k*(r+.34),1.03,.25,.095,2.2,.12,pale)
      }
    }
    function front(l,r,bays,pins,gate,doors=[]){
      for(const y of [5.14,10.48])band(l,r,y,.19,.48,light)
      for(const [p,q] of gate===undefined?[[l,r]]:[[l,gate-1.22],[gate+1.22,r]]){
        band(p,q,.21,.78,.36,shadow)
        band(p,q,.64,.18,.49,light)
      }
      parapet(l,r,pins)
      for(const u of bays){
        if(!doors.includes(u))pane(u,2.79,2.17,2.46,4,1)
        pane(u,7.89,2.17,3.12)
        pane(u,13.18,2.17,3.27)
        if(doors.includes(u)){
          box(u,1.42,.15,1.78,2.94,.27,oak)
          for(const k of [-1,1])box(u+.95*k,1.48,.24,.21,3.13,.19,pale)
          for(let i=-3;i<=3;i++)box(u+i*.22,1.48,.29,.028,2.9,.03,iron)
          box(u,3,.22,2.35,.25,.38,light)
          box(u,3.32,.12,2,.42,.17,shadow)
        }
      }
      if(gate!==undefined)arch(gate,1.22)
    }
    return {box,pane,front,parapet,arch}
  }
  // Wall ends and returns on the OS plan in the rotated frame.
  for(const z of [-5,-45.5]){
    for(const [l,r] of [[0,17.43],[19.87,44.5]])range((l+r)/2,z,r-l,10,15.96,1.83)
    passage(18.65,z,2.44,10)
    for(const k of [-1,1])s.box(18.65,16.875,z+k*2.5,2.46,.18,5.33,lead,0,0,k*.351)
    const outward=z===-5?0:Math.PI
    const ext=face(0,z===-5?0:-50.5,outward),d=z===-5?1:-1
    ext.front(d===1?0:-44.5,d===1?44.5:0,[2.8,8.42,14.1,20.97,26.83,32.8,39.6].map(u=>u*d),
      [.27,6.1,12.1,18.4,24.45,30.63,36.8,44.19].map(u=>u*d),18.65*d)
    const inner=face(0,z===-5?-10:-40.5,outward+Math.PI)
    inner.front(d===1?-30:7.1,d===1?-7.1:30,[8.8,14.75,21.8,27.37].map(u=>-u*d),
      [7.45,13.1,18.7,24.5,29.7].map(u=>-u*d),-18.65*d,[-8.8*d,-21.8*d])
    for(const u of [10.55,23.67])inner.box(-u*d,1.48,.16,1.29,2.94,.36,oak)
  }
  for(const z of [-16.65,-33.85])range(39.75,z,9.5,13.3,15.96,1.83,true)
  passage(39.75,-25.25,3.9,9.5,true)
  const east=face(44.5,-25.25,right),west=face(35,-25.25,-right)
  for(const k of [-1,1]){
    const l=k===1?4.65:-25.25,r=k===1?25.25:-4.65
    east.front(l,r,[7.41*k,13.84*k,20.57*k],[6.7*k,12.7*k,18.69*k])
    west.front(k===1?4.65:-10.85,k===1?10.85:-4.65,[7.53*k],[10.32*k])
  }
  s.box(39.75,15.03,-25.25,9.5,22,9.3,stone)
  for(const side of [east,west]){
    side.arch(0,1.95)
    for(let j=0;j<5;j++){
      const y=5.15+j*5.18
      side.box(0,y,0,9.66,.35,.62,pale)
      side.box(0,y-.28,0,9.5,.19,.45,shadow)
    }
    side.parapet(-4.65,4.65,[],26.13)
  }
  // Catte Street oriel opposite the columned Five Orders frontispiece.
  east.box(0,10.34,.38,3.47,10.14,.89,light)
  for(const y of [7.85,13.05]){
    east.pane(0,y,2.56,3.97,5,y<10?1:2,.83)
    east.box(0,y+2.42,.48,3.93,.24,1.29,pale)
  }
  for(const y of [18.1,23.27])east.pane(0,y,2.36,3.12,4,1)
  for(let j=0;j<5;j++){
    const y=5.18*j
    for(const k of [-1,1])for(const u of [2.73,3.61]){
      const x=34.53,z=-25.25+k*u
      west.box(k*u,y+.45,.4,.79,.91,.87,light)
      s.cyl(x,y+2.78,z,.231-j*.012,.287-j*.012,3.75,light,12)
      for(const v of [.94,1.08,4.43,4.59])s.cyl(x,y+v,z,.36,.34,.14,pale,12)
      west.box(k*u,y+4.71,.48,.78,.22,.84,pale)
      if(j>1)for(const t of [-1,1])s.ball(34.28,y+4.46,z+t*.24,.14,.16,.135,light)
    }
    if(j&&j!==3)west.pane(0,y+2.64,3.53,3.41,6,j===2?2:1)
  }
  west.box(0,18.04,.13,3.53,4.32,.32,shadow)
  west.box(0,16.42,.35,3.74,.38,.87,light)
  // The seated James I and his canopy are represented in low relief.
  s.ball(34.48,18.83,-25.25,.34,.38,.33,pale)
  s.cyl(34.49,17.72,-25.25,.48,.76,1.65,light,9)
  for(const k of [-1,1])s.beam(34.5,18.28,-25.25,34.15,17.9,-25.25+k*1.13,.25,pale)
  for(const x of [35,44.5])for(const z of [-29.78,-20.72]){
    s.cyl(x,21.42,z,.69,.69,10.93,light,8)
    pinnacle(x,z,26.61,5.84)
  }
  for(const z of [-29.83,-20.67]){
    s.box(39.75,26.26,z,9.56,.71,.49,light)
    for(let i=-3;i<=3;i++)s.box(39.75+i*1.32,26.86,z,.74,.63,.47,pale)
    for(const x of [38.18,41.33])pinnacle(x,z,26.6,3.56)
  }
  // Stair towers occupy the re-entrant corners, including the half landings.
  for(const x of [4.28,32.53])for(const z of [-12.45,-38.05]){
    const w=x<10?5.64:5
    s.box(x,8,z,w,16.65,4.95,stone);s.block(x,z,w,4.95)
    const dir=z> -25?-1:1
    const end=face(x,z+dir*2.47,dir===1?0:Math.PI)
    end.parapet(-w/2,w/2,[-w/2+.22,w/2-.22])
    for(const y of [2.5,6.58,10.62,14.29])end.pane(0,y,1.78,1.87,3,1)
    for(const y of [4.18,8.43,12.56])end.box(0,y,0,w,.17,.43,light)
    s.box(x,16.35,z,w,.2,4.95,lead)
  }
  // Arts End, Duke Humfrey's Library over Divinity School, Selden End.
  range(-2.3,-25.5,7.61,28.1,15.4,1.61,true)
  range(-19.1,-25.67,26.1,10.94,14.37,2.03)
  range(-36.92,-25.6,9.6,28.64,15.5,1.24,true)
  for(const [x,z,a,w] of [[-2.3,-11.45,0,7.61],[-2.3,-39.55,Math.PI,7.61],
    [-36.92,-11.28,0,9.6],[-36.92,-39.92,Math.PI,9.6]]){
    const f=face(x,z,a)
    f.parapet(-w/2,w/2,[-w/2+.23,w/2-.23],15.82)
    for(const y of [4.19,11.83])f.pane(0,y,w*.58,5.87,6,3)
  }
  for(const k of [-1,1]){
    const f=face(-19.1,-25.67+k*5.47,k===1?0:Math.PI)
    f.parapet(-13,13,[-12.9,-7.8,-2.6,2.6,7.8,12.9],14.9)
    for(let i=-2;i<=2;i++){
      f.pane(i*5.21,4.47,3.71,5.73,5,3)
      f.pane(i*5.21,11.28,3.12,4.72,4,2)
    }
    for(let i=-2.5;i<=2.5;i++)f.box(i*5.16,7,.39,.68,14.9,1,light)
  }
  const arts=face(1.51,-25.25,right)
  arts.parapet(-10.9,10.9,[-10.7,-5.39,0,5.39,10.7],15.78)
  for(const u of [-8.1,-2.7,2.7,8.1]){
    arts.pane(u,11.44,3.55,5.54,5,3)
    if(Math.abs(u)>5)arts.pane(u,4.2,3.55,5.3,5,3)
  }
  arts.box(0,2.48,.18,4.42,5.12,.46,oak)
  arts.arch(0,2.08)
  arts.box(0,5.28,.33,5.65,.51,.81,light)
  arts.pane(0,6.55,4.8,1.48,7,0)
}
