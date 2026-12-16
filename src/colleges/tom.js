// Local axes follow the long ridge of Meadow Building. Dimensions from
// Environment Agency DSM minus DTM. The gate routes follow the vaulted passages.
export function tom(ground){
  let s=ground.level(464,508)
  const p=Math.PI,a=.092,c=Math.cos(a),t=Math.sin(a),D=[-1,1]
  const dark='#675849',ash='#c3af8c',trim='#e2ceaa',base='#a18e73',roof='#666869',pane='#394141',lead='#454741',oak='#4f3728',gold='#d09c43'
  function P(x,y,z){return [464+c*x+t*z,y,508+c*z-t*x]}
  function box(x,y,z,w,h,d,col,ry=0,rz=0,rx=0){
    s.box(...P(x,y,z),w,h,d,col,a+ry,rz,rx)
  }
  function solid(x,z,w,h,d,col=ash){
    box(x,h/2-1.45,z,w,h+2.9,d,col)
    const nx=Math.ceil(w/5),nz=Math.ceil(d/5)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const [X,,Z]=P(x-w/2+(i+.5)*w/nx,0,z-d/2+(j+.5)*d/nz)
      s.block(X,Z,w/nx,d/nz)
    }
  }
  function beam(x,y,z,u,h,v,r,col){s.beam(...P(x,y,z),...P(u,h,v),r,col)}
  function cyl(x,y,z,r,b,h,col,n=12){s.cyl(...P(x,y,z),r,b,h,col,n,0,0,n===8?a+p/8:a)}
  function finial(x,y,z,r=.4){
    cyl(x,y+r,z,r,r,2*r,trim,8)
    cyl(x,y+2*r,z,1.25*r,1.25*r,.42*r,base,8)
    cyl(x,y+4*r,z,.035,r,4*r,trim,8)
    s.ball(...P(x,y+6*r,z),.22*r,.3*r,.22*r,gold)
  }
  function pitch(x,z,w,d,h,r,ns=false){
    const span=(ns?w:d)/2
    for(const e of D){
      box(x+(ns?e*span/2:0),h+r/2,z+(ns?0:e*span/2),ns?d:w,.2,Math.hypot(span,r)+.25,roof,ns?p/2:0,0,e*Math.atan(r/span))
    }
    box(x,h+r,z,ns?.28:w,.21,ns?d:.28,base)
    for(const e of D){
      const end=ns?P(x,h,z+e*(d-.22)/2):P(x+e*(w-.22)/2,h,z)
      s.gable(...end,.28,r,span*2,ash,ns?a+p/2:a)
    }
  }
  function face(x,z,angle){
    const C=Math.cos(angle),S=Math.sin(angle)
    function B(u,y,v,w,h,d,col){box(x+u*C+v*S,y,z-u*S+v*C,w,h,d,col,angle)}
    function line(u,y,v,U,Y,V,r,col){beam(x+u*C+v*S,y,z-u*S+v*C,x+U*C+V*S,Y,z-U*S+V*C,r,col)}
    function arch(u,y,r,h,col=trim,width=.16,v=.15){
      for(const e of D){
        let l=u+e*r,k=y
        for(let j=1;j<=7;j++){
          const b=j*p/14,m=u+e*r*(Math.cos(b)*1.34-.34*Math.cos(b)**2),n=y+h*(.7*Math.sin(b)+.3*(1-Math.cos(b)))
          line(l,k,v,m,n,v,width,col)
          l=m;k=n
        }
      }
    }
    function light(u,y,w,h,bars=3,v=.06){
      B(u,y,v,w+.35,h+.38,.14,trim)
      B(u,y,v+.082,w,h,.06,pane)
      for(let j=1;j<bars;j++)B(u+w*(j/bars-.5),y,v+.14,.093,h,.13,trim)
      B(u,y+h*.1,v+.14,w,.106,.12,trim)
      B(u,y-h/2-.15,v+.14,w+.55,.18,.26,base)
      B(u,y+h/2+.24,v+.14,w+.54,.12,.25,trim)
    }
    function portal(w,h,rise){
      for(const e of D){
        B(e*(w/2+.17),h/2,.13,.36,h,.4,trim)
        B(e*(w/2+.17),h,.19,.58,.32,.55,base)
      }
      arch(0,h,w/2,rise,trim,.38,.22)
      arch(0,h,w/2+.35,rise+.35,base,.16,.16)
    }
    return {B,line,arch,light,portal}
  }
  function passage(x,z,w,d,h,rise,ns){
    const span=ns?w:d
    for(let i=0;i<15;i++){
      const offset=span*((i+.5)/15-.5),b=rise*(1-Math.abs(offset*2/span)**1.8)**.59
      const ht=rise+.65-b
      box(x+(ns?offset:0),h+b+ht/2,z+(ns?0:offset),ns?span/15:w,ht,ns?d:span/15,base)
    }
    for(const e of D){
      const f=face(x+(ns?0:e*w/2),z+(ns?e*d/2:0),ns?(e>0?0:p):e*p/2)
      f.portal(span,h,rise)
      for(let j=1;j<=3;j++)f.arch(0,h,span/2,rise,trim,.14,-j*(ns?d:w)/7)
    }
  }
  // The unfinished cloister retains the low bases of its intended piers.
  for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
    box(i*2.7,.039,j*2.7,2.705,.072,2.705,['#738343','#7a8a49','#768747'][(i+15)%3])
  }
  const cx=-2.8,cz=2.75
  for(let j=-12;j<=12;j++){
    box(cx,.077,j*3,2.63,.025,3.01,'#cbb99a')
    box(j*3,.078,cz,3.01,.026,2.42,'#cbb99a')
  }
  for(let j=0;j<120;j++){
    const b=2*p*j/120
    box(cx+Math.sin(b)*33,.089,cz+Math.cos(b)*33,1.86,.031,3.18,'#cbb99a',b)
  }
  cyl(cx,.097,cz,9.16,9.16,.026,'#cbb99a',64)
  for(const e of D){
    for(const ns of [true,false]){
      for(let j=-12;j<=12;j++){
        const q=j*3
        box(ns?e*37:q,.15,ns?q:e*37,ns?.5:3,.21,ns?3:.5,trim)
      }
      for(let j=-6;j<=6;j++){
        if(Math.abs(j)===6||j===0)continue
        const x=ns?e*37:j*6,z=ns?j*6:e*37
        cyl(x,.36,z,.56,.66,.55,ash,8)
        cyl(x,.68,z,.65,.65,.13,trim,8)
      }
    }
  }
  // Mercury above the circular basin.
  cyl(cx,.23,cz,7.1,7.24,.44,base,64)
  cyl(cx,.5,cz,7.15,7.15,.18,trim,64)
  cyl(cx,.6,cz,6.76,6.76,.055,'#53746c',64)
  cyl(cx,1.04,cz,.65,1.2,.93,base)
  cyl(cx,1.52,cz,.88,.78,.18,trim)
  for(const e of D){
    beam(cx,2.49,cz,cx+e*.18,2.09,cz+.08,.15,lead)
    beam(cx+e*.18,2.09,cz+.08,cx+e*.26,1.84+e*.24,cz-.28-e*.2,.12,lead)
    beam(cx,2.94,cz,cx+e*.57,3.12+e*.53,cz,.107,lead)
  }
  s.ball(...P(cx,2.71,cz),.21,.41,.17,lead)
  s.ball(...P(cx,3.21,cz),.134,.18,.15,lead)
  s.block(461.46,511,12,12)

  // Ranges flanking the gates. The inner elevations have projecting
  // springers, staircase doors, paired mullioned lights and parapets.
  function range(x,z,len,ns,h,bays,outer=true){
    const w=ns?11:len,d=ns?len:11
    solid(x,z,w,h,d)
    pitch(x,z,w,d,h,3,ns)
    for(const e of D){
      if(!outer&&e===-1)continue
      const f=face(x+(ns?e*5.5:0),z+(ns?0:e*5.5),ns?e*p/2:e===1?0:p)
      for(const y of [.54,4.21,h,h+.79])f.B(0,y,.07,len,.21,.4,y<1?base:trim)
      f.B(0,h+.35,0,len,.78,.41,ash)
      for(let i=0;i<bays;i++){
        const u=(i+.5-bays/2)*len/bays
        f.light(u,6.64,1.69,2.04,2)
        const bay=len/bays
        f.arch(u,3.08,bay/2,1.78,base,.21,.53)
        f.B(u,5.35,.19,bay,.19,.55,trim)
        for(const off of [-.32,0,.32])f.B(u+off*bay,h+.96,0,bay*.15,.45,.38,ash)
        if(i%4===1){
          f.B(u,1.61,.09,1.84,3.18,.23,oak)
          f.arch(u,2.58,1,.92)
          for(const r of D)f.B(u+r,1.32,.24,.17,2.64,.21,trim)
          for(const y of [.48,2.24])f.B(u,y,.23,1.76,.088,.1,lead)
        }else f.light(u,2.2,1.56,1.88)
        f.B(u-len/bays/2,2.28,.18,.67,4.64,.69,ash)
        f.B(u-len/bays/2,4.64,.32,.93,.23,.94,trim)
        for(const r of D)f.line(u-len/bays/2,4.61,.34,u-len/bays/2+r*.53,5.31,.44,.15,trim)
      }
    }
    if(!outer)return
    for(let j=1;j<bays;j+=3){
      const u=(j-bays/2)*len/bays
      box(x+(ns?0:u),h+2,z+(ns?u:0),1.23,4.6,1.26,base)
      for(const r of D){
        cyl(x+(ns?0:u)+.31*r,h+4.67,z+(ns?u:0),.246,.246,1.63,ash,8)
        cyl(x+(ns?0:u)+.31*r,h+5.5,z+(ns?u:0),.307,.307,.24,trim,8)
      }
    }
  }
  range(-47,-25,42,true,8.6,9,false)
  range(-47,31,44,true,8.6,10,false)
  range(0,-46.5,84,false,8,18)
  range(48,-18.5,67,true,8,14)
  range(48,27.5,15,true,9.4,3)
  box(48,7.85,37.75,11,3.15,5.5,ash)
  pitch(48,37.75,11,5.5,9.4,3,true)
  passage(48,37.75,11,5.5,3.54,2.13,false)
  range(-25,49,33,false,8.1,7)
  passage(48,17.5,11,5,3.5,2,false)
  box(48,7.8,17.5,11,4.4,5,ash)
  {
    const x=48,z=-46
    cyl(x,6,z,6.36,6.36,12,ash,8)
    for(const y of [4,8,11.8])cyl(x,y,z,6.54,6.54,.32,trim,8)
    for(let j=0;j<8;j++){
      const b=p*(j+.5)/4
      face(x+Math.sin(b)*5.88,z+Math.cos(b)*5.88,b).light(0,9.8,1.5,2,2)
    }
  }
  // St Aldate's has no cloister arcade. The wall is pierced by groups of
  // long transomed lights under square labels, with single lights between.
  // The measured roof height above the street rises toward the south end.
  function window(f,u,y,n,h,v=0,pitch=.69){
    const w=n*pitch
    f.B(u,y,v+.04,w+.36,h+.38,.16,base)
    f.B(u,y,v+.14,w+.23,h+.23,.15,trim)
    f.B(u,y,v+.23,w,h,.07,pane)
    for(let i=0;i<n;i++){
      const m=u+(i+.5-n/2)*pitch
      f.B(m,y,v+.27,.028,h,.034,lead)
      for(let j=-2;j<=2;j++)if(j!==0)f.B(m,y+h*j/6,v+.28,pitch,.032,.042,lead)
      if(i>0)f.B(m-pitch/2,y,v+.28,.084,h,.12,trim)
      for(const dy of [h/2,.06]){
        for(const e of D){
          f.line(m+e*pitch*.42,y+dy-.218,v+.304,m+e*.117,y+dy-.06,v+.304,.074,trim)
          f.line(m+e*.122,y+dy-.06,v+.304,m,y+dy-.025,v+.304,.066,trim)
        }
      }
    }
    f.B(u,y+.06,v+.29,w+.06,.129,.153,trim)
    f.B(u,y-h/2-.146,v+.16,w+.52,.14,.42,base)
    f.B(u,y+h/2+.214,v+.189,w+.68,.107,.374,trim)
    for(const e of D){
      f.B(u+e*(w/2+.258),y+h/2-.021,v+.19,.118,.48,.34,trim)
      f.B(u+e*(w/2+.258),y+h/2-.264,v+.21,.207,.131,.37,base)
    }
  }
  function parapet(f,w,h,sections){
    f.B(0,h-.31,0,w,.64,.43,ash)
    for(const y of [h-.52,h,h+.87])f.B(0,y,.06,w,.13,.49,y===h?trim:base)
    const bay=w/sections,n=Math.max(2,Math.round(bay/.385))
    for(let i=0;i<sections;i++){
      f.B((i/sections-.5)*w,h+.43,0,.32,.86,.38,ash)
      for(let j=1;j<n;j++){
        const u=(i-sections/2+j/n)*bay
        f.B(u,h+.43,0,.112,.84,.168,trim)
        f.B(u,h+.43,0,.202,.237,.215,ash)
        for(const r of D)f.B(u,h+.43+r*.32,0,.18,.112,.213,trim)
      }
    }
  }
  // Separate end pavilions project into St Aldate's; the north oriel is
  // carried on a stepped corbel between two polygonal stair turrets.
  function pavilion(x,z,h,north){
    solid(x,z,6.8,h,9.6)
    const f=face(x-3.4,z,-p/2)
    parapet(f,9.6,h,3)
    for(let y of [1.25,5.51])f.B(0,y,.036,9.6,.17,.49,base)
    if(north){
      window(f,0,3.25,2,2.57)
      for(let j=0;j<6;j++)f.B(0,5.12+j*.11,.08+j*.079,2.91+j*.23,.139,.49+j*.16,base)
      f.B(0,8.08,.41,3.75,4.77,1.21,ash)
      window(f,0,7.97,4,3.02,1)
      for(const r of D)window(face(x-3.84,z+r*1.87,r>0?0:p),0,7.97,1,3.02,0,.52)
      f.B(0,10.01,1.06,.66,.55,.21,base)
      for(const r of D)f.line(r*.86,9.74,1.12,r*.32,10.26,1.12,.138,trim)
    }else for(const u of [-1.55,1.55])for(const y of [3.34,8.03])window(f,u,y,2,2.75)
    for(const side of D){
      const u=x-2.28,v=z+side*4.06,r=1.93
      cyl(u,h/2-1.45,v,r,r,h+2.9,ash,8)
      const [px,,pz]=P(u,0,v)
      s.block(px,pz,3.44,3.44)
      for(let i=3;i<=7;i++){
        const b=i*p/4
        const g=face(u+Math.sin(b)*1.78,v+Math.cos(b)*1.78,b)
        parapet(g,1.49,h,1)
        for(let y of [1.25,5.51])g.B(0,y,.023,1.59,.17,.243,base)
        if(i===6){
          window(g,0,7.73,1,1.68,0,.57)
          if(north)window(g,0,3.23,1,1.74,0,.57)
        }
      }
    }
    const side=face(x,z+(north?-4.8:4.8),north?p:0)
    for(let y of [3.32,7.99])window(side,0,y,2,2.53)
    parapet(side,6.8,h,2)
  }
  pavilion(-55.4,-47.15,10.19,true)
  pavilion(-54.46,53.39,12.57,false)
  function streetWing(z0,z1,h,groups){
    const z=(z0+z1)/2,w=z1-z0,f=face(-52.5,z,-p/2)
    f.B(0,h/2-1.35,-.22,w,h+2.7,.44,ash)
    f.B(0,-1.06,.021,w,2.89,.19,base)
    f.B(0,h-.44,-5.4,w,.38,10.76,roof)
    for(let y of [.49,1.23,h-4.86,h-.87]){
      f.B(0,y,.023,w,.16,.31,base)
      f.B(0,y+.12,.06,w,.097,.353,trim)
    }
    parapet(f,w,h,Math.round(w/3.45))
    // Unequal runs between the porter’s lodge and the two end returns.
    const step=w/groups.reduce((l,n)=>l+.95+n*.66,0)
    let u=-w/2
    for(let n of groups){
      const span=step*(.95+n*.66)
      u+=span/2
      window(f,u,h-2.86,n,2.88)
      window(f,u,h-6.94,n,2.71)
      u+=span/2
    }
    for(let j=0;j<groups.length;j++){
      const u=(j+.37)*w/groups.length-w/2
      f.B(u,.64,.051,.62,.42,.123,lead)
      for(let i=-2;i<=2;i++)f.B(u+i*.104,.64,.129,.038,.416,.05,base)
    }
  }
  streetWing(-42.35,-3.9,11.02,[2,1,1,2,2,1,1,2,2,1,1,2,1,2,2,2])
  streetWing(9.4,48.59,11.91,[2,1,2,2,1,1,2,2,1,1,2,2,1,1,2,2])
  const southReturn=face(-46.37,58.19,0)
  solid(-46.37,55.57,9.46,12.24,5.24)
  parapet(southReturn,9.46,12.24,3)
  for(let u of [-3.04,0,3.04])for(let y of [4.07,9.01])window(southReturn,u,y,2,2.67)
  // Tom Tower. The square base gives way to the eight faces of
  // Wren's bell stage. The ogee cap is a series of short lead courses.
  const tx=-47,tz=2.75
  for(const e of D)solid(tx,tz+e*4.65,12.5,16,4)
  passage(tx,tz,12.5,5.3,3.35,1.95,false)
  box(tx,11,tz,12.5,10.3,13.3,ash)
  for(const y of [6.12,15.6,16.15])box(tx,y,tz,12.96,.35,13.67,trim)
  for(const e of D){
    const f=face(tx+e*6.25,tz,e*p/2)
    if(e<0)continue
    f.light(0,9.4,4.1,4.4,4)
    f.arch(0,10.4,2.36,2.88,base,.29,.39)
    f.arch(0,10.4,2.64,3.2,trim,.2,.43)
    for(const r of D){
      f.B(r*3.32,7,.38,.95,14,.89,ash)
      f.B(r*3.32,13.87,.47,1.23,.42,1.12,trim)
      for(const y of [4.18,7.04,11.5,14.83])f.B(r*4.93,y,.12,.17,3.58,.34,trim)
      const x=tx+e*5.32,z=tz+r*5.35
      cyl(x,9.95,z,1.56,1.56,20,ash,8)
      for(const y of [6.1,15.5,16.2,19.82])cyl(x,y,z,1.71,1.71,.29,trim,8)
      finial(x,20,z,.65)
    }
    f.B(0,11.48,.5,.94,1.39,.42,gold)
    f.B(0,11.54,.73,.69,1,.08,'#84422f')
  }
  // West elevation from the LCCN 2002708037 photochrom and O54929.
  // Wren's west portal. The octagonal shafts carry two stages of blind
  // tracery with a pierced band between. Only the court side has pinnacles.
  const entry=face(tx-6.25,tz,-p/2)
  function lattice(f,y,x0,x1,v,n,r){
    const stride=(x1-x0)/n
    f.B((x0+x1)/2,y,v-.08,x1-x0,2*r,.106,dark)
    for(const e of D)f.B((x0+x1)/2,y+e*r,v,x1-x0,.086,.186,trim)
    for(let i=0;i<n;i++){
      const u=x0+stride*(i+.5)
      for(const d of D)for(const e of D)f.line(u+d*stride/2,y,v,u,y+e*r,v,.058,trim)
    }
  }
  for(const side of D){
    const x=-54.37,z=tz+side*4.94,r=1.93
    const [px,,pz]=P(x,0,z)
    s.block(px,pz,3.62,3.62)
    cyl(x,6.04,z,r,r,14.75,ash,8)
    for(const y of [.28,2.38,6.72,7.51,13.29])cyl(x,y,z,2.02,2.02,.18,trim,8)
    for(let j=4;j<=8;j++){
      const b=j*p/4, g=face(x+1.79*Math.sin(b),z+1.79*Math.cos(b),b)
      lattice(g,7.11,-.74,.74,.163,3,.31)
      for(const [y,h] of [[4.49,3.93],[10.35,5.42]]){
        for(const k of [-1,0,1]){
          const u=k*.421
          g.B(u,y,.044,.347,h,.12,base)
          for(const v of [y,y+h/2-.1]){
            for(const d of D)g.line(u+d*.18,v-.31,.17,u,v-.051,.17,.061,trim)
            g.B(u,v-.03,.17,.42,.083,.09,trim)
          }
        }
        for(let i=-1.5;i<2;i++)g.B(.421*i,y,.14,.059,h,.117,trim)
      }
      const X=x+1.99*Math.sin(b+p/8),Z=z+1.99*Math.cos(b+p/8)
      cyl(X,7.92,Z,.111,.177,11.34,trim,8)
      for(const y of [2.42,6.62,7.62,10.49,13.24])cyl(X,y,Z,.196,.208,.139,base,8)
      finial(X,13.37,Z,.151)
      for(let i=0;i<3;i++){
        const Y=13.37+i*.69,r0=[1.99,1.67,.91][i],r1=[1.67,.91,.25][i]
        beam(x+r0*Math.sin(b+p/8),Y,z+r0*Math.cos(b+p/8),x+r1*Math.sin(b+p/8),Y+.69,z+r1*Math.cos(b+p/8),.088,lead)
      }
    }
    cyl(x,13.715,z,1.67,1.99,.69,lead,8)
    cyl(x,14.405,z,.91,1.67,.69,lead,8)
    cyl(x,15.095,z,.25,.91,.69,lead,8)
    finial(x,15.43,z,.178)
  }
  lattice(entry,6.53,-3.28,3.28,.52,15,.36)
  for(const e of D){
    entry.B(e*2.68,2.81,.23,.25,5.62,.74,base)
    entry.B(e*2.55,1.88,.63,.18,3.76,.21,trim)
    entry.line(e*2.93,12.16,.47,e*1.37,13.99,.48,.22,trim)
    entry.line(e*1.37,13.99,.48,0,15.39,.51,.21,trim)
    for(const v of [0,1,2,3])entry.B(e*2.53,1.82,-1.1-v*2.8,.186,3.66,.31,trim)
  }
  // Five lights with a canopied figure set against the middle light.
  entry.B(0,8.03,.18,4.49,1.89,.47,base)
  for(let i=-2;i<=2;i++){
    const u=i*.807,H=4.42-.33*i*i
    entry.B(u,8.38+H/2,.241,.769,H,.218,'#202626')
    entry.B(u-.4035,8.38+H/2,.374,.102,H,.18,trim)
    for(let j=0;j<4;j++)entry.B(u,8.84+j*.699,.377,.72,.031,.046,lead)
    entry.arch(u,8.38+H-.82,.379,.66,trim,.075,.449)
  }
  entry.B(0,8.34,.376,4.51,.22,.39,trim)
  for(let j=0;j<3;j++)entry.arch(0,11.22,2.13+j*.233,2.53+j*.27,j===1?base:trim,.172,.47+j*.085)
  for(const d of D)entry.B(d*2.24,9.68,.42,.226,3.42,.38,trim)
  const statueX=tx-7.03
  for(const y of [8.59,8.82,11.55])entry.B(0,y,.67,1.25,.17,.93,trim)
  entry.B(0,10.19,.41,1.01,2.56,.37,dark)
  cyl(statueX,9.64,tz,.244,.448,1.48,trim,10)
  s.ball(...P(statueX,10.49,tz),.223,.278,.213,trim)
  for(const e of D){
    beam(statueX,10.15,tz+e*.187,statueX-.15,9.74,tz+e*.396,.18,trim)
    beam(statueX-.15,9.74,tz+e*.396,statueX-.34,9.96,tz+e*.058,.15,trim)
    entry.line(e*.51,11.01,.9,0,11.49,.9,.136,trim)
    finial(statueX,11.58,tz+e*.45,.105)
  }
  finial(statueX,11.58,tz,.177)
  entry.B(0,7.77,.61,.9,.86,.18,'#795341')
  for(const e of D)entry.line(e*.37,7.55,.74,-e*.37,8.04,.74,.076,gold)
  cyl(tx,4.91,tz,.023,.023,1.51,lead)
  s.ball(...P(tx,4.11,tz),.29,.33,.29,'#cfc6ac')
  for(const y of [3.85,4.39])cyl(tx,y,tz,.26,.29,.09,lead,8)

  // The clock is set in a square panel on the lower, chamfered stage.
  box(tx,18.7,tz,12.01,5.24,10.32,ash)
  box(tx,18.7,tz,10.32,5.24,12.01,ash)
  for(let y of [16.46,20.93,21.52]){
    box(tx,y,tz,12.48,.26,10.53,trim)
    box(tx,y,tz,10.53,.26,12.48,trim)
  }
  for(let x of D)for(let z of D){
    const u=tx+4.8*x,v=tz+4.8*z
    cyl(u,18.93,v,1.54,1.54,4.93,ash,8)
    cyl(u,21.47,v,1.71,1.71,.26,trim,8)
    cyl(u,22.23,v,.44,1.57,1.31,lead,8)
    finial(u,22.89,v,.16)
  }
  cyl(tx,26.72,tz,6.48,6.48,10.97,ash,8)
  for(const y of [16.5,20.9,21.53,31.96])cyl(tx,y,tz,6.77,6.77,.42,trim,8)
  for(let j=0;j<8;j++){
    const b=j*p/4,X=Math.sin(b),Z=Math.cos(b)
    const f=face(tx+X*5.99,tz+Z*5.99,b)
    f.B(0,26.23,.044,2.64,4.96,.156,'#262522')
    for(let k=0;k<13;k++)f.B(0,23.91+k*.369,.174,2.61,.108,.229,base)
    f.B(0,26.32,.244,.156,5.21,.196,trim)
    for(const d of D){
      f.B(d*.62,29,.098,1.19,1.31,.19,pane)
      f.arch(d*.62,28.68,.58,.96,trim,.144,.28)
      f.line(d*1.48,30.79,.27,d*.47,32.21,.27,.241,trim)
    }
    f.arch(0,28.12,1.47,2.43,trim,.28,.26)
    f.arch(0,28.12,1.78,2.82,base,.16,.29)
    for(const e of D){
      f.B(e*1.68,25.5,.24,.39,7.4,.54,trim)
      f.line(e*2.19,29.9,.28,0,32.42,.28,.21,trim)
    }
    // Small quatrefoil below each belfry louvre.
    for(const side of D){
      f.B(side*.22,22.86,.11,.32,.31,.14,dark)
      f.B(0,22.86+side*.22,.11,.31,.32,.14,dark)
    }
    if(j%4===2){
      f.B(0,18.74,.095,3.79,3.79,.255,trim)
      f.B(0,18.74,.246,3.42,3.42,.101,'#3b4247')
      for(const d of D)for(const r of D)f.line(d*.85,18.74+r*1.61,.329,d*1.61,18.74+r*.85,.329,.079,gold)
      s.cyl(...P(tx+X*6.2,18.74,tz),1.48,1.48,.48,lead,32,p/2,0,a)
      // Gilt Roman dial, with the clockmaker’s four-stroke IV.
      for(let k=0;k<60;k++){
        const U=Math.sin(k*p/30),V=Math.cos(k*p/30)
        f.line(U*1.34,18.74+V*1.34,.56,U*1.41,18.74+V*1.41,.56,.025,gold)
        const theta=(k+1)*p/30
        for(const r of [.883,1.451])f.line(U*r,18.74+V*r,.495,Math.sin(theta)*r,18.74+Math.cos(theta)*r,.495,.039,gold)
        if(k%5)continue
        const glyphs=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][k/5]
        for(let m=0;m<glyphs.length;m++){
          const u=(m-(glyphs.length-1)/2)*.132
          const xy=(x,y)=>[(u+x)*V+U*y,18.74-(u+x)*U+V*y,.57]
          if(glyphs[m]==='I')f.line(...xy(0,.97),...xy(0,1.27),.031,gold)
          else for(const e of D)f.line(...xy(glyphs[m]==='X'?-.05*e:0,.97),...xy(.054*e,1.27),.03,gold)
        }
      }
      f.line(0,18.74,.61,-.82,19.36,.61,.095,gold)
      f.line(0,18.74,.61,.62,19.04,.61,.11,gold)
    }else if(j%4===0){
      s.cyl(...P(tx,18.74,tz+Z*6.12),1.51,1.51,.37,pane,24,0,p/2,a)
      for(let i=0;i<8;i++)f.line(0,18.74,.356,1.47*Math.sin(i*p/4),18.74+1.47*Math.cos(i*p/4),.356,.083,trim)
    }
    const u=tx+Math.sin(b+p/8)*6.31,v=tz+Math.cos(b+p/8)*6.31
    cyl(u,26.56,v,.59,.59,10,base,8)
    finial(u,31.56,v,.49)
  }
  const cap=[[32,5.93],[33,5.84],[34,5.32],[35,4.39],[36,2.85],[37,1.21],[38,.4]]
  for(let i=1;i<cap.length;i++){
    const [y,r]=cap[i],[,b]=cap[i-1]
    cyl(tx,y-.5,tz,r,b,1,'#66717a',16)
    for(let j=0;j<16;j++){
      const X=Math.sin(j*p/8),Z=Math.cos(j*p/8)
      beam(tx+X*r,y,tz+Z*r,tx+X*b,y-1,tz+Z*b,.094,lead)
    }
  }
  cyl(tx,39,tz,.073,.11,3,lead)
  s.ball(...P(tx,38.5,tz),.36,.36,.36,gold)
  box(tx,40,tz,1.65,.26,.09,gold)

  // Hall and its louvred lantern. High perpendicular windows stand over
  // the undercroft. The wider oriel is on the south side of the dais.
  solid(15,49.5,47,14.6,15)
  pitch(15,49.5,47,15,14.6,4.9)
  for(const e of D){
    const f=face(15,49.5+e*7.5,e>0?0:p)
    for(const y of [1.14,5,14.45,15.55])f.B(0,y,0,47,.31,.77,trim)
    f.B(0,15,0,47,1,.4,ash)
    for(let i=-4;i<=4;i++){
      const u=i*5.11
      f.light(u,2.7,1.49,1.85,2)
      f.light(u,9.46,3.34,5.86,4)
      f.arch(u,12.08,1.96,1.99,trim,.23,.27)
      for(let k=-3;k<=3;k++){
        const h=1.58-.11*k*k
        f.B(u+k*.44,12.32+h/2,.11,.43,h,.08,pane)
        f.B(u+k*.44,12.32+h/2,.19,.061,h,.11,trim)
      }
      for(let k=-2;k<=2;k++)f.B(u,9.34+k*.91,.18,3.33,.039,.042,lead)
      for(let k=-1;k<=1;k++){
        const m=u+k*.84
        f.B(m,8.53,.24,.4,.56,.07,['#8d423b','#496383','#936f39'][k+1])
        f.B(m,8.53,.29,.079,.56,.045,gold)
        f.B(m,8.61,.29,.4,.069,.045,gold)
      }
      for(const k of [-1,0,1])f.arch(u+k*.86,11.6,.44,.68,trim,.087,.26)
      f.B(u-2.53,7,.3,.74,14,.98,ash)
      for(const y of [4.6,9.3,13.37])f.B(u-2.53,y,.52,1,.28,1.23,trim)
      for(let k=-1;k<=1;k++)f.B(u+1.62*k,15.9,0,.88,.66,.55,ash)
    }
  }
  cyl(1,6.66,57,3.4,3.4,13.4,ash,8)
  cyl(1,14,57,.09,3.88,2.33,roof,8)
  for(const b of [-p/2,-p/4,0,p/4,p/2]){
    face(1+3.14*Math.sin(b),57+3.14*Math.cos(b),b).light(0,9.72,2,5.93)
  }
  cyl(16,20,49.5,2.16,2.16,2.73,lead,8)
  for(let j=0;j<6;j++)cyl(16,19.7+j*.28,49.5,2.23,2.46,.2,base,8)
  cyl(16,22.5,49.5,.09,2.69,2.82,roof,8)
  finial(16,23.76,49.5,.29)
  // Fan-vaulted stair tower, with a clear north–south passage beneath.
  solid(40.5,49,4,19,17)
  solid(51.5,49,4,19,17)
  passage(46,49,7,17,5,2.7,true)
  box(46,13.65,49,15,10.8,17,ash)
  pitch(46,49,15,17,19,6.8,true)
  for(const e of D){
    const f=face(46,49+8.5*e,e===1?0:p)
    f.light(0,13.32,6.7,8.13,6)
    f.arch(0,16.4,3.77,4.45,trim,.31,.26)
    for(const r of D){
      const x=46+r*6.55,z=49+e*7.5
      cyl(x,11.49,z,1.57,1.57,23,ash,8)
      for(const y of [8.45,17.6,22.94])cyl(x,y,z,1.69,1.69,.35,trim,8)
      finial(x,23,z,.62)
      for(let i=0;i<6;i++){
        const v=42.13+i*2.73
        beam(46+3.42*r,3.52,v,46+2.67*r,6.08,v,.16,trim)
        for(let j=-1;j<=1;j++)beam(46+2.67*r,6.08,v,46,7.62,v+j*1.34,.15,trim)
      }
    }
  }
  s=ground.level(503,577)
  range(33,73,31,true,9.66,7)
  s=ground.level(559,594)
  range(19,90,29,false,8.3,6)
  range(33,93,12,true,8.4,3)
  // Deane & Woodward's Venetian Gothic meadow front. Paired balconies,
  // oriel bays, dormer gables and the projecting central gate pavilion.
  for(const e of D){
    const mid=89+e*28.75
    solid(mid,98.5,40.5,13,11,'#c7b697')
    pitch(mid,98.5,40.5,11,13,5.33)
    for(const r of D){
      const f=face(mid,98.5+5.5*r,r===1?0:p)
      for(const y of [.65,4.44,8.61,12.74])f.B(0,y,0,40.5,.28,.42,trim)
      for(let j=-4;j<=4;j++){
        const u=j*4.45
        for(const y of [2.3,6.55,10.54]){
          for(const side of D){
            const m=u+.65*side
            f.light(m,y,.95,2.04,1)
            f.arch(m,y+.91,.61,.79,base,.13,.19)
          }
          f.B(u,y,.26,.136,2.41,.28,trim)
          if(y!==2.3&&r===1&&j%3!==0){
            f.B(u,y-1.11,.62,3.52,.22,1.28,trim)
            f.B(u,y-.4,1.22,3.51,.14,.15,base)
            for(let k=-5;k<=5;k++)f.B(u+k*.32,y-.73,1.22,.123,.66,.134,trim)
            for(const d of D)f.line(u+d*1.31,y-1.82,.15,u+d*1.31,y-1.14,1.06,.22,base)
          }
        }
        const m=mid+u*r
        if(j%2===0){
          box(m,14.16,98.5+r*4.03,2.62,2.45,2.92,ash)
          pitch(m,98.5+r*4.03,2.68,2.97,15.33,1.91,true)
          f.light(u,14.27,1.43,1.98,2)
          for(const side of D)f.line(u+side*1.42,15.29,.2,u,17.34,.2,.18,trim)
        }else if(r===1){
          box(m,17.74,98.5,1.27,5.49,1.76,base)
          for(const y of [19.74,20.54])box(m,y,98.5,1.55,.31,1.96,trim)
        }
      }
    }
    for(const i of [-3,3]){
      const u=mid+i*4.45
      cyl(u,7.13,104,2.06,2.06,10,ash,8)
      for(const y of [4.3,8.33,12.28])cyl(u,y,104,2.23,2.23,.32,trim,8)
      for(const y of [6.43,10.29])for(const b of [-p/4,0,p/4]){
        face(u+1.91*Math.sin(b),104+1.91*Math.cos(b),b).light(0,y,1.02,2.27,2)
      }
      cyl(u,14,104,.05,2.41,3.35,roof,8)
      cyl(u,1.29,104,2.1,.55,2.18,base,8)
    }
    solid(89+e*5.75,98.5,5.5,19,15)
  }
  passage(89,98.5,6,15,4.5,3.28,true)
  box(89,13.58,98.5,6,10.89,15,ash)
  pitch(89,98.5,17,15,19,8,true)
  for(const e of D){
    const f=face(89,98.5+e*7.5,e===1?0:p)
    for(const y of [8.63,13.6,18.66])f.B(0,y,.27,17.14,.43,.69,trim)
    for(let j=-3;j<=3;j++){
      for(const y of [10.78,15.94]){
        f.light(2*j,y,1.36,2.67,2)
        f.arch(2*j,y+1.18,.89,1.1,base,.19,.34)
      }
      if(Math.abs(j)<=1){
        f.light(2*j,21.23,1.43,2.74,2)
        f.arch(2*j,22.5,.9,1.4,base,.19,.34)
      }
    }
    for(const side of D){
      f.line(8.6*side,19,.26,0,27.28,.26,.37,trim)
      f.B(5.78*side,4.18,.14,2.94,4.6,.41,base)
      f.light(5.78*side,4.17,2.41,4,3,.37)
      f.arch(5.78*side,6.06,1.62,1.83,trim,.26,.47)
      const u=89+7.91*side,v=98.5+7.12*e
      cyl(u,9.72,v,1.06,1.06,19.5,ash,8)
      finial(u,19.45,v,.71)
    }
  }
  finial(89,27,106,.39)
  s=ground
  // Surveyed stable yard and Trill Mill Stream plots before the Memorial
  // Garden. The 1899 account suggests a change of trade, so no livery name.
  function yardWall(x,z,X,Z,height,width,col){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/2),dx=(X-x)/n,dz=(Z-z)/n
    for(let j=0;j<n;j++){
      const u=x+(j+.5)*dx,v=z+(j+.5)*dz
      s.box(u,height/2-.12,v,Math.hypot(dx,dz)+.025,height+.24,width,col,-Math.atan2(dz,dx))
      s.box(u,height+.04,v,Math.hypot(dx,dz)+.05,.16,width+.14,trim,-Math.atan2(dz,dx))
      s.block(u,v,Math.abs(dx)+width*.68,Math.abs(dz)+width*.68)
    }
  }
  function yardHouse(x,z,X,Z,d,h,bays,coach=false){
    const s=ground.level((x+X)/2,(z+Z)/2)
    const w=Math.hypot(X-x,Z-z),C=(X-x)/w,S=(Z-z)/w,b=-Math.atan2(S,C)
    function B(u,y,v,width,height,depth,col,rx=0){
      s.box(x+C*u-S*v,y,z+S*u+C*v,width,height,depth,col,b,0,rx)
    }
    B(w/2,h/2-.86,-d/2,w,h+1.72,d,coach?'#99664b':ash)
    for(let j=0;j<bays;j++){
      const u=w*(j+.5)/bays
      s.block(x+C*u+S*d/2,z+S*u-C*d/2,Math.abs(C*w/bays)+Math.abs(S*d),Math.abs(S*w/bays)+Math.abs(C*d))
      if(coach){
        B(u,1.61,.05,3.38,3.26,.14,oak)
        for(let i=-5;i<=5;i++)B(u+i*.292,1.53,.136,.27,2.96,.066,i%2?'#54432e':'#604933')
        for(const e of D){
          for(const y of [.57,2.52])B(u+e*1.23,y,.195,.89,.088,.056,lead)
          B(u+e*1.74,1.74,.15,.23,3.5,.36,base)
        }
        B(u,3.36,.17,3.86,.28,.4,trim)
        B(u,h-.87,.1,1.1,.95,.2,oak)
        for(let j=-2;j<=2;j++)B(u,h-.87+j*.16,.21,1,.084,.1,base)
      }else{
        for(const y of [1.89,4.99]){
          if(y===1.89&&j===1){
            B(u,1.28,.1,1.34,2.56,.15,oak)
            B(u,2.77,.15,1.83,.26,.52,trim)
            continue
          }
          B(u,y,.04,1.46,2.03,.17,trim)
          B(u,y,.14,1.24,1.78,.09,pane)
          for(const e of D)B(u+e*.22,y,.21,.042,1.76,.05,cream)
          for(let i=-1;i<=1;i++)B(u,y+i*.44,.21,1.26,.05,.06,cream)
          B(u,y-.98,.2,1.62,.16,.43,base)
        }
      }
    }
    for(const e of D){
      B(w/2,h,-d*(1-e)/2,w+.25,.22,.32,lead)
      B(w/2,h+d*.17,-d/2+e*d/4,w+.35,.19,d*.61+.34,coach?'#725449':roof,e*.598)
      const u=w/2+e*(w-.28)/2
      s.gable(x+C*u+S*d/2,h,z+S*u-C*d/2,.29,d*.34,d,coach?'#9c674d':ash,b)
    }
    B(w/2,h+d*.34,-d/2,w+.46,.2,.22,base)
    if(!coach){
      B(w*.81,h+d*.3,-d/2,1.42,3.35,.91,'#966046')
      for(const e of D)B(w*.81+e*.34,h+d*.3+1.89,-d/2,.39,.81,.43,'#9e604b')
    }
  }
  const cream='#ede0c1'
  yardHouse(413,574,425,572,7,7.81,3)
  yardHouse(425,572,444,581,4.6,5.27,4,true)
  yardHouse(443,585,462,591,6,5.52,4,true)
  yardWall(413,574,414,585,2.58,.48,base)
  yardWall(414,585,433,589,2.45,.48,base)
  yardWall(438,590,460,595,2.45,.48,base)
  yardWall(461,590,461,595,2.45,.48,base)
  for(const [x,z] of [[433,589],[438,590],[414,585],[415,597]]){
    s.box(x,1.52,z,.88,3.16,.88,ash)
    s.box(x,3.09,z,1.15,.25,1.15,trim)
    s.cyl(x,3.39,z,.23,.56,.41,base,4)
    s.block(x,z,.92,.92)
  }
  // Open iron leaves stand clear of the lane.
  for(const e of D){
    const x=435.5+e*2.47,z=589.5+e*.5
    for(let i=1;i<=13;i++){
      s.box(x,1.35,z-i*.176,.048,2.55,.048,lead)
      s.cyl(x,2.72,z-i*.176,.009,.081,.23,lead,5)
    }
    for(const y of [.38,2.34])s.box(x,y,z-1.23,.1,.11,2.34,lead)
  }
  yardWall(462,585,461,572,1.77,.42,base)
  yardWall(461,572,466,565,1.77,.42,base)
  yardWall(462,585,475,586,1.47,.36,base)
  for(let i=0;i<5;i++){
    const u=465+2.51*i
    s.box(u,.095,576,1.94,.18,14,'#795e41')
    for(let j=0;j<17;j++){
      const v=569.7+j*.79
      for(const e of D)s.ball(u+e*.41,.33,v,.36,.22,.34,['#5c7433','#738742','#7b914d'][(j+i)%3])
    }
  }
  yardHouse(414,597,415,613,6.2,6.79,4)
  yardHouse(433,604,434,628,10,7.24,6)
  yardHouse(417,625,433,624,6,5.13,3,true)
  yardHouse(443,628,456,627,6.3,6.3,3)
  yardHouse(456,611,456,623,5.54,6.54,3)
  yardWall(420,603,432,606,1.77,.41,base)
  yardWall(443,608,454,610,1.66,.45,base)
}
