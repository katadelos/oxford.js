import * as T from 'three'
import {placed} from '../core/placement.js'
import {tomTerrace,tomAngle} from './tomTerrace.js'

// EA 1 m DSM, 451350/206150 (260 × 300 m), Earth plan and three
// obliques at 464,508. Keep the street portals on the quadrangle axes.
export function tom(ground){
  const s=placed(ground.level(464,508),464,508,tomAngle,0)
  const {box,beam}=s,p=Math.PI,D=[-1,1]
  const dark='#675849',ash='#c3af8c',trim='#e2ceaa',base='#a18e73',roof='#666869',pane='#394141',lead='#454741',oak='#4f3728',gold='#d09c43'
  function solid(x,z,w,h,d,col=ash){
    box(x,h/2-1.45,z,w,h+2.9,d,col)
    s.block(x,z,w,d)
  }
  function cyl(x,y,z,r,b,h,col,n=12){s.cyl(x,y,z,r,b,h,col,n,0,0,n===8?p/8:0)}
  function finial(x,y,z,r=.4){
    cyl(x,y+r,z,r,r,2*r,trim,8)
    cyl(x,y+2*r,z,1.25*r,1.25*r,.42*r,base,8)
    cyl(x,y+4*r,z,.035,r,4*r,trim,8)
    s.ball(x,y+6*r,z,.22*r,.3*r,.22*r,gold)
  }
  function pitch(x,z,w,d,h,r,ns=false){
    const span=(ns?w:d)/2
    for(const e of D){
      box(x+(ns?e*span/2:0),h+r/2,z+(ns?0:e*span/2),ns?d:w,.2,Math.hypot(span,r)+.25,roof,ns?p/2:0,0,e*Math.atan(r/span))
    }
    box(x,h+r,z,ns?.28:w,.21,ns?d:.28,base)
    for(const e of D){
      const end=ns?[x,h,z+e*(d-.22)/2]:[x+e*(w-.22)/2,h,z]
      s.gable(...end,.28,r,span*2,ash,ns?p/2:0)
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
          const t=j/7,m=u+e*r*(1-t*t),n=y+h*t*(1.18-.18*t)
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
    return {B,line,arch,light}
  }
  // Deep soffits and paired mouldings share the same pointed profile.
  function passage(x,z,w,d,h,rise,ns){
    const span=ns?w:d,length=ns?d:w,r=span/2
    const shape=new T.Shape()
    shape.moveTo(-r,h)
    shape.quadraticCurveTo(-r,h+.59*rise,0,h+rise)
    shape.quadraticCurveTo(r,h+.59*rise,r,h)
    shape.lineTo(r,h+rise+.68)
    shape.lineTo(-r,h+rise+.68)
    shape.closePath()
    const arch=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false}),new T.MeshLambertMaterial({color:ash}))
    arch.position.set(ns?x:x-length/2,0,ns?z-length/2:z)
    arch.rotation.y=ns?0:p/2
    arch.castShadow=arch.receiveShadow=true
    s.add(arch)
    for(const e of D){
      const f=face(x+(ns?0:e*w/2),z+(ns?e*d/2:0),ns?(e>0?0:p):e*p/2)
      for(const u of D){
        f.B(u*(r+.09),h/2,.12,.19,h,.37,trim)
        f.B(u*(r+.29),h/2,.06,.24,h,.23,base)
        f.B(u*(r+.14),h,.16,.43,.16,.45,trim)
      }
      f.arch(0,h,r+.05,rise,trim,.17,.21)
      f.arch(0,h,r+.32,rise+.29,base,.14,.11)
      for(let j=1;j<=2;j++)f.arch(0,h,r,rise-.05,trim,.12,-j*length/5)
    }
  }
  tomTerrace(s)

  function crest(f,w,y,n){
    const pitch=w/n
    f.B(0,y-.25,.02,w,.57,.58,ash)
    f.B(0,y-.52,.07,w,.15,.73,trim)
    f.B(0,y,.04,w,.13,.62,trim)
    for(let i=0;i<n;i++){
      const u=(i+.5)*pitch-w/2
      f.B(u,y+.27,.03,pitch*.54,.53,.48,ash)
      f.B(u,y+.55,.04,pitch*.62,.13,.58,trim)
      if(i%3===1)f.B(u,y-.23,.33,.32,.34,.11,base)
    }
  }
  // Compare Dearmer, The Cathedral Church of Oxford (1899), plates
  // pp. 44–45. Tall transomed pairs alternate with two low single lights.
  // Preserve the smaller asymmetries of the stair and buttery bays.
  function rooms(f,w,n,doors,open=[],west=false){
    const pitch=w/n
    f.B(0,5.99,.05,w,.15,.36,trim)
    f.B(0,6.13,.03,w,.14,.19,base)
    if(west)parapet(f,w,10.91,n)
    else crest(f,w,10.81,n*3)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*pitch
      if(i%2===0)window(f,u,7.87,2,2.61,0,.656)
      else for(const k of D)f.light(u+k*.85,7.23,.69,1.29,1)
      if(i%3===1){
        f.B(u-pitch/2,6.68,.27,.09,6.96,.12,lead)
        f.B(u-pitch/2,10.13,.29,.39,.31,.36,base)
      }
      if(!west)arcade(f,u,pitch)
      if(open.includes(i))continue
      if(doors.includes(i))stairDoor(f,u)
      else if(i%4===0)for(const e of D)f.light(u+e*1.01,3.14,1.16,1.68,2)
      else f.light(u+(i%3-1)*.53,3.12,i%3===1?.87:1.4,1.56,i%3===1?1:2)
    }
  }
  function arcade(f,u,w){
    f.arch(u,3.63,w/2,1.85,base,.2,.32)
    f.arch(u,3.63,w/2,1.78,trim,.105,.42)
    f.B(u-w/2,2.17,.19,.26,2.98,.42,trim)
    f.B(u-w/2,1,.22,.43,.48,.52,base)
    f.B(u-w/2,3.57,.26,.45,.18,.56,trim)
  }
  function stairDoor(f,u){
    f.B(u,2.17,.07,1.72,2.7,.21,base)
    for(let j=-3;j<=3;j++)f.B(u+j*.19,2.12,.21,.18,2.38,.14,oak)
    for(const e of D){
      f.B(u+.763*e,2.1,.23,.135,2.65,.31,trim)
      f.B(u,2.17+e*.81,.29,1.27,.069,.06,lead)
    }
    f.B(u,3.43,.22,1.93,.19,.41,trim)
    f.light(u,4.03,1.24,.72,3)
    f.B(u,.83,.47,1.78,.15,.9,trim)
  }
  function lodgings(x,z,w,d,ns,h,stacks){
    solid(x,z,w,h,d)
    const rise=ns?1.05:1.34
    pitch(x,z,w,d,h,rise,ns)
    for(const q of stacks){
      const X=ns?x:q,Z=ns?q:z
      box(X,h+1.53,Z,ns?.95:1.51,3.84,ns?1.51:.95,base)
      for(const y of [h+2.9,h+3.38])box(X,y,Z,ns?1.14:1.73,.19,ns?1.73:1.14,trim)
      for(const e of D)cyl(X+(ns?0:e*.34),h+3.73,Z+(ns?e*.34:0),.18,.215,.58,dark,8)
    }
  }
  lodgings(-47,-25.95,11,44.1,true,10.67,[-37,-23,-11])
  lodgings(-47,31.7,11,44.6,true,10.86,[14.7,24,36.8,45])
  rooms(face(-41.5,-22.45,p/2),37.1,8,[2,6],[],true)
  rooms(face(-41.5,25.7,p/2),32.6,7,[1,5],[],true)
  lodgings(-3.15,-46.5,76.7,11,false,10.07,[-32,-14,4,23,32])
  rooms(face(-3.15,-41,0),76.7,16,[2,6,10,14])
  lodgings(-25,48.1,33,12.2,false,10.3,[-35,-21,-14])
  rooms(face(-25,42,p),33,7,[2,5])

  // The north elevation faces two walled gardens. Earth, 464,455,
  // looking south at 177° and 186°: full-height pairs in the east
  // house, then shorter upper lights, projecting oriel and open loggia.
  // Use the 1893 plan for the yard returns. The glazing is interpretive.
  const garden=face(0,-52,p)
  for(const y of [1.14,4.48,9.87])garden.B(3.15,y,.07,76.7,.19,.35,trim)
  for(const u of [-30.74,-26.74,-23.61,-19.77,-15.24,-12.41]){
    window(garden,u,7.05,2,3.07)
    window(garden,u,2.96,2,2.63)
  }
  garden.B(-17.61,2.42,.11,1.37,2.81,.27,oak)
  garden.B(-17.61,3.93,.25,1.79,.22,.57,trim)
  for(const u of [-10.17,-8.16,-3.05,2.47,6.39,10.73,23.93,26.5,29.46,33.37,36.52,39.5]){
    const n=u===-10.17?1:u===-8.16||u===2.47?3:2
    garden.light(u,8.89,n*.57,1.17,n)
    garden.light(u,6.12,n*.65,1.72,n)
    if(u<33)window(garden,u,2.96,n,2.31)
    if(u===-3.05||u===10.73||u===23.93)garden.B(u+1.35,5.47,.31,.12,9.11,.13,lead)
  }
  garden.B(27.74,4.49,.78,2.49,6.47,1.59,ash)
  for(const y of [1.46,4.42,7.65])garden.B(27.74,y,.91,2.93,.21,1.86,trim)
  for(const y of [3.03,6.08])window(garden,27.74,y,3,2.01,1.57)
  for(const u of [33.37,36.52,39.5]){
    garden.B(u,2.55,.08,2.45,2.96,.19,dark)
    garden.arch(u,3.42,1.28,1.02,trim,.18,.32)
    garden.B(u-1.45,2.64,.23,.36,3.89,.49,trim)
  }
  const buttery=face(-25,54.2,0)
  for(let j=-3;j<=3;j++){
    window(buttery,j*4.51,7.37,2,2.33)
    if(j===1)stairDoor(buttery,j*4.51)
    else buttery.light(j*4.51,2.66,1.55,1.82,2)
  }
  for(const y of [.62,5.23,10.18])buttery.B(0,y,.08,33,.21,.46,trim)

  // Killcanon passage, on the axis through to Peckwater, with Bishop
  // Fell above the arch. The scale of the canopy and figure is inferred.
  solid(47.05,-46.5,12.9,11,11)
  passage(37.9,-46.5,5.4,11,4.12,1.92,true)
  box(37.9,10.65,-46.5,9.08,8.04,11.5,ash)
  for(const e of D){
    const f=face(37.9,-46.5+e*5.75,e>0?0:p)
    crest(f,9.1,14.55,6)
    for(const k of D){
      f.B(k*3.84,7.26,.32,.84,14.5,.86,ash)
      for(const y of [4.16,7.2,11.88,14.38])f.B(k*3.84,y,.43,1.06,.24,1.14,trim)
      finial(37.9+k*3.84,14.55,-46.5+e*6,.37)
      window(f,k*2.42,9.8,1,2.4)
    }
    f.B(0,9.71,.05,2,4.01,.21,dark)
    f.B(0,7.74,.5,2.35,.26,1.31,trim)
    f.arch(0,11.42,1,1.36,trim,.24,.61)
    if(e>0){
      cyl(37.9,9.29,-40.14,.36,.64,2.71,trim)
      s.ball(37.9,10.94,-40.14,.31,.42,.33,trim)
      for(const k of D)f.line(k*.34,10.3,.62,k*.54,9.42,1,.22,trim)
    }else f.light(0,9.72,1.68,3.42,3,.18)
  }
  // George Gilbert Scott's two small, adjacent portals, not a single
  // wide entrance. The last arch is a separate way to the cloister.
  lodgings(48,-12.925,11,56.15,true,10.2,[-34,-18,-8,8])
  solid(48,17.6,11,10.2,.88)
  for(const e of D){
    passage(48,17.6+e*1.445,11,2.01,3.7,1.07,false)
  }
  const deanery=face(53.5,-16,p/2)
  for(const y of [1.04,4.36,9.95])deanery.B(0,y,.06,58,.2,.39,trim)
  for(let j=-6;j<=7;j++){
    const u=3.92*j
    window(deanery,u,7.12,j%4===1?3:2,2.79)
    if(j===1||j===6)stairDoor(deanery,u)
    else deanery.light(u,2.84,1.48,1.97,2)
  }
  box(48,7.8,17.6,11,4.8,4.9,ash)
  pitch(48,17.6,11,5,10.2,1.05,true)
  lodgings(48,27.525,11,14.95,true,10.2,[])
  passage(48,37.75,11,5.5,3.6,1.75,false)
  box(48,9.34,37.75,11,6.8,5.5,ash)
  pitch(48,37.75,11,5.5,12.74,1.1,true)
  const east=face(42.5,.5,-p/2)
  rooms(east,83,17,[2,6,9,13],[11,12,15,16])
  for(const e of D)east.light(17.1+e*3.44,3.25,.8,1.43,1)
  for(let j=0;j<5;j++){
    const h=.785-.145*j
    box(37.9,h/2,-41.65-j*1.3,5.4,h,1.3,base)
    for(const [z,d] of [[17.6,4.9],[37.75,5.5]])box(43.15+j*1.3,h/2,z,1.3,h,d,base)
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
      s.block(u,v,3.44,3.44)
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
  // The court face before the 1901 renewal of the pinnacles. Dearmer
  // (1899) p.44 shows slender grouped shafts, a tall ogee and an
  // unlettered-looking dial here. Queen Anne sits above the gate.
  const court=face(tx+6.25,tz,p/2)
  for(const e of D){
    for(const y of [1.07,6.18,10.66])court.B(e*3.38,y,.45,1.28,.18,.85,base)
    for(let j=-1;j<=1;j++){
      const u=e*(3.32+j*.33),top=14.14-j*.46
      cyl(tx+6.62,top/2,tz-u,.21,.24,top,trim,8)
      for(const y of [.48,6.22,10.57,top])cyl(tx+6.62,y,tz-u,.29,.32,.18,base,8)
      finial(tx+6.62,top+.08,tz-u,.269)
    }
    for(const j of [0,1]){
      const v=.38+j*.21
      court.line(e*(2.31+j*.23),11.03,v,e*(1.91+j*.21),12.25,v,.175,trim)
      court.line(e*(1.91+j*.21),12.25,v,e*.69,13.63,v,.175,trim)
      court.line(e*.69,13.63,v,0,15.13,v,.175,trim)
    }
    court.B(e*2.46,9.14,.22,.22,4.28,.47,trim)
    court.line(0,5.85,.25,2.46*e,6.81,.25,.17,trim)
  }
  finial(tx+6.77,15.01,tz,.21)
  court.B(0,7.37,.29,5.8,.32,.88,trim)
  for(let i=-2;i<=2;i++){
    const u=i*.83,H=4.93-.33*i*i
    court.B(u,7.58+H/2,.1,.81,H,.21,'#2b3032')
    court.B(u-.414,7.58+H/2,.25,.1,H,.21,trim)
    court.arch(u,7.58+H-.63,.4,.62,trim,.089,.33)
    court.arch(u,10.07,.4,.56,trim,.085,.33)
    for(let j=1;j<=4;j++)court.B(u,7.58+j*.61,.22,.8,.053,.06,lead)
  }
  court.arch(0,10.68,2.22,2.69,base,.165,.35)
  court.B(0,10.51,.28,4.25,.17,.23,trim)
  court.B(0,8.26,.44,1.28,.28,.68,base)
  cyl(tx+6.91,9.36,tz,.24,.5,1.99,trim)
  s.ball(tx+6.92,10.56,tz,.22,.27,.22,trim)
  cyl(tx+6.92,10.81,tz,.26,.17,.19,trim,8)
  for(const e of D){
    court.line(.26*e,10.06,.65,.44*e,9.52,.83,.16,trim)
    court.line(.44*e,9.52,.83,.12*e,9.76,.93,.17,trim)
  }
  // Porter’s door, open leaves and bosses in the tunnel vault.
  for(const e of D){
    const f=face(tx,tz+2.65*e,e<0?0:p)
    f.B(0,1.52,.06,1.72,3.06,.13,oak)
    f.arch(0,2.44,.86,.76,trim,.12,.21)
    for(const k of D)f.B(k*.91,1.25,.16,.149,2.5,.25,trim)
    for(let j=-4;j<=4;j++)f.B(-4.39+j*.31,1.96,.11,.296,3.92,.19,j%2?'#463022':oak)
    for(const y of [.47,3.44])f.B(-4.39,y,.22,2.82,.14,.08,lead)
  }
  for(const u of [-4,-1.5,1.5,4])cyl(tx+u,5.25,tz,.32,.2,.24,base,8)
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
    s.block(x,z,3.62,3.62)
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
  s.ball(statueX,10.49,tz,.223,.278,.213,trim)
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
  s.ball(tx,4.11,tz,.29,.33,.29,'#cfc6ac')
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
    if(j===6){
      f.B(0,18.74,.095,3.79,3.79,.255,trim)
      f.B(0,18.74,.246,3.42,3.42,.101,'#3b4247')
      for(const d of D)for(const r of D)f.line(d*.85,18.74+r*1.61,.329,d*1.61,18.74+r*.85,.329,.079,gold)
      s.cyl(tx+X*6.2,18.74,tz,1.48,1.48,.48,lead,32,p/2)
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
    }else if(j===2){
      f.B(0,18.74,.091,3.41,3.41,.29,base)
      s.cyl(tx+6.27,18.74,tz,1.41,1.41,.19,ash,24,p/2)
      s.cyl(tx+6.39,18.74,tz,.61,.61,.14,dark,24,p/2)
      for(const k of D)for(const d of D)f.line(k*.75,18.74+1.65*d,.34,k*1.65,18.74+.75*d,.34,.12,trim)
    }else if(j%4===0){
      s.cyl(tx,18.74,tz+Z*6.12,1.51,1.51,.37,pane,24,0,p/2)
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
  s.ball(tx,38.5,tz,.36,.36,.36,gold)
  box(tx,40,tz,1.65,.26,.09,gold)

  // Hall. Eight bays between the tall western light and the screen
  // passage, on a continuous arcade with the service rooms. EA DSM
  // ridge 80 m OD, no raised lantern. South bay restored by 1883
  // (Jackson's Oxford Journal, 13 Oct 1883, 6a).
  function tracery(f,u,y,w,h,n,rise){
    const spring=y+h-rise,pitch=w/n
    f.B(u,(spring+y)/2,.05,w,spring-y,.15,'#313b3e')
    f.B(u,y-.11,.11,w+.46,.23,.49,trim)
    for(let k=0;k<12;k++){
      const t=(k+.5)/12
      f.B(u,spring+t*rise,.05,w*Math.sqrt(1-t)*(1+t*.19),rise/12+.01,.15,'#313b3e')
    }
    for(const e of D){
      f.B(u+e*(w/2+.07),(y+spring)/2,.15,.18,spring-y,.38,trim)
      f.B(u+e*(w/2+.24),(y+spring)/2,.09,.13,spring-y,.24,base)
    }
    f.arch(u,spring,w/2+.09,rise+.09,trim,.18,.25)
    f.arch(u,spring,w/2+.28,rise+.31,base,.14,.19)
    for(let j=0;j<n;j++){
      const m=u+(j+.5-n/2)*pitch
      f.arch(m,spring-.66,pitch*.5,.59,trim,.1,.244)
      for(const e of D)f.line(m+e*.32*pitch,spring-.57,.247,m+e*.4*pitch,spring-.24,.247,.069,trim)
      if(j){
        const x=m-pitch/2,top=spring+rise*Math.sqrt(1-Math.abs(j*2/n-1))
        f.B(x,(top+y)/2,.21,.114,top-y,.19,trim)
        f.arch(x,spring-.04,pitch*.32,(top-spring)*.75,trim,.078,.26)
      }
      for(let v=y+.64;v<spring-.25;v+=.66)f.B(m,v,.15,pitch,.036,.047,lead)
      f.B(m,(spring+y)/2,.15,.036,spring-y,.052,lead)
    }
  }
  solid(13,49.5,43,16.13,15)
  pitch(13,49.5,43,15,16.13,3.3)
  for(const e of D){
    const f=face(13,49.5+e*7.5,e>0?0:p)
    for(const y of [1.06,5.98,8.31,15.77])f.B(0,y,.1,43,.21,.51,trim)
    crest(f,43,16.51,25)
    for(let j=0;j<8;j++){
      const u=e*(-18.75+j*5.36)
      if(e<0)arcade(f,u,5.36)
      if(j===3&&e<0)stairDoor(f,u)
      else f.light(u,3.09,1.62,1.47,3)
      const tall=j===0&&e<0
      tracery(f,u,tall?6.44:9.01,3.47,tall?8.31:5.74,4,1.09)
      const X=13+e*u-2.68
      f.B(u-2.68*e,11.21,.18,.58,10.24,.73,ash)
      for(const y of [8.17,14.5,16.31])f.B(u-2.68*e,y,.34,.77,.2,.92,trim)
      finial(X,16.45,49.5+7.86*e,.42)
      for(let k=-1;k<=1;k++){
        const m=u+k*.81
        f.B(m,10.22,.172,.31,.44,.06,['#784441','#46597b','#826736'][k+1])
        f.B(m,10.23,.224,.052,.4,.048,gold)
        f.B(m,10.31,.224,.31,.059,.048,gold)
      }
    }
  }
  cyl(1,7,57,3.47,3.47,16,ash,8)
  s.block(1,58.4,6.41,3.67)
  for(const y of [5.87,8.19,15.04,15.62])cyl(1,y,57,3.66,3.66,.24,trim,8)
  cyl(1,15.33,57,3.47,3.47,.67,ash,8)
  cyl(1,15.96,57,.05,3.48,.71,roof,8)
  for(const b of [-p/2,-p/4,0,p/4,p/2]){
    const f=face(1+3.2*Math.sin(b),57+3.2*Math.cos(b),b)
    tracery(f,0,6.52,1.96,7.88,3,.84)
    f.light(0,3,1.51,2.33,2)
  }
  // Low link above the undercroft before the tower.
  solid(36.5,49,4,12.11,14)
  pitch(36.5,49,4,14,12.11,.94,true)
  for(const e of D){
    const f=face(36.5,49+7*e,e>0?0:p)
    f.light(0,8.29,2.15,3.17,3)
    f.light(0,3,1.52,1.59,2)
    crest(f,4,12.32,3)
    if(e<0)arcade(f,0,4)
  }
  // Bodley & Garner's unfinished bell tower. Dearmer pp.43–45:
  // paired openings to the longer faces, a single light to the returns,
  // pierced and crenellated square top and four octagonal stair turrets.
  solid(40.5,49,4,19,17)
  solid(51.5,49,4,19,17)
  passage(46,49,7,17,4.28,2.68,true)
  box(46,13.21,49,15,11.32,17,ash)
  box(46,18.95,49,15,.25,17,roof)
  for(const e of D)for(const ns of [true,false]){
    const f=ns?face(46+e*7.5,49,e*p/2):face(46,49+e*8.5,e>0?0:p)
    const w=ns?17:15
    for(const y of [8.26,12.64,18.65])f.B(0,y,.05,w,.32,.64,trim)
    crest(f,w,19.74,10)
    for(let j=-8;j<=8;j++){
      f.B(j*.79,19.06,.32,.56,.52,.088,base)
      for(const k of D)f.line(j*.79+k*.27,18.97,.398,j*.79,19.29,.398,.069,trim)
    }
    for(const u of ns?[-3.34,3.34]:[0]){
      tracery(f,u,13.03,2.94,4.88,3,1.81)
      for(let j=0;j<8;j++)f.B(u,13.28+j*.34,.16,2.88,.146,.092,dark)
    }
    if(!ns)tracery(f,0,8.93,5.97,3.24,7,.66)
    else{
      f.B(0,15.53,.41,.9,6.75,.95,ash)
      for(const k of D)tracery(f,k*3.78,8.91,4.62,3.31,5,.62)
      finial(46+e*8,18.68,49,.64)
    }
  }
  for(const e of D)for(const r of D){
    const x=46+r*6.45,z=49+e*7.37
    cyl(x,11.28,z,1.65,1.65,23.14,ash,8)
    for(const y of [8.34,12.61,18.77,22.42,23.07])cyl(x,y,z,1.79,1.79,.23,trim,8)
    for(let i=0;i<8;i++){
      const b=i*p/4,f=face(x+1.53*Math.sin(b),z+1.53*Math.cos(b),b)
      f.B(0,23.53,0,.69,.81,.37,ash)
      f.B(0,23.98,0,.78,.13,.46,trim)
      f.B(0,21.39,.03,.52,1.74,.13,dark)
      f.arch(0,22.17,.3,.47,trim,.11,.16)
      for(const k of D)f.B(.42*k,21.1,.1,.13,2.76,.26,trim)
      f.B(0,17.69,.06,.41,2.73,.12,base)
    }
  }
  for(const e of D)for(let i=0;i<6;i++){
    const v=42.13+i*2.73
    beam(46+3.42*e,3.13,v,46+2.67*e,5.08,v,.16,trim)
    for(let j=-1;j<=1;j++)beam(46+2.67*e,5.08,v,46,6.87,v+j*1.34,.15,trim)
  }
}
