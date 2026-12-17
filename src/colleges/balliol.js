import * as T from 'three'
import {passage as passageVault,sash} from '../districts/central/highSouthStone.js'
import {masonry} from '../districts/west/castle.js'
import {light as tracery} from '../districts/north/magdalen.js'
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
    // Follow the two slopes of the hood mould through the entire reveal.
    const r=w/2
    const profile=new T.Shape()
    profile.moveTo(-r,h)
    for(const [x,y] of [[-1,.61],[-.69,.87],[0,1],[.69,.87],[1,.61],[1,1]])profile.lineTo(x*r,y*h)
    profile.closePath()
    const vault=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:d,bevelEnabled:false}),new T.MeshLambertMaterial({color:ash}))
    vault.position.z=-d/2
    vault.castShadow=vault.receiveShadow=true
    b.add(vault)
    for(const k of D)portal(face(b,0,k*d/2,k===1?0:P),w,h,true)
  }
  function bay(b,x,y,w,h){
    const f=face(b,x,0)
    f.box(0,y,.49,w,h,1.04,ash)
    window(face(f,0,1.02),0,y,w-.4,h-.45,3)
    for(const k of D){
      window(face(f,k*w/2,.51,k*R),0,y,.68,h-.46,1)
      f.box(0,y+k*h/2,.55,w+.24,.22,1.33,light)
      if(y>3)f.beam(k*w*.4,y-h/2,1,k*w*.23,y-h/2-1.19,0,.28,warm)
    }
    if(y>3)for(let i=0;i<5;i++)f.box(0,y-h/2-.21-i*.21,.46-i*.09,w*(1-i*.15),.215,1-i*.17,warm)
  }
  function dormer(b,x,w,e,r){
    b.box(x,e+.68,-1.34,w,1.78,2.83,ash)
    b.gable(x,e+1.53,-1.31,2.89,r,w,ash,R)
    for(const k of D){
      b.box(x+k*w/4,e+1.53+r/2,-1.28,3,.128,Math.hypot(w/2,r)+.16,slate,R,0,k*Math.atan2(r,w/2))
      b.beam(x,e+1.54+r,.24,x+k*(w/2+.17),e+1.42,.24,.169,light)
    }
    const opening=face(b,x,.176)
    window(opening,0,e+.62,w*.54,1.82,w>3?2:1,true)
    opening.cyl(0,e+1.6+r*.657,.069,.176,.176,.13,dark,10,0,R)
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
    for(const y of [.5,4.84,8.41,9.58])belt(b,w,y)
    for(let i=0;i<Math.floor(w/.44);i++)b.box(-w/2+.25+i*.44,9.39,.121,.24,.35,.35,dark)
  }
  for(const x of [-20.86,-16.78,-12.74,-8.64,-4.92,4.92,8.42,12.81]){
    const tall=x< -10
    if(tall)tracery(front,x,.79,2.48,2.33,3)
    else window(front,x,2.15,1.62,1.99,2)
    if(x===8.42)bay(front,x,6.1,2.53,3.17)
    else window(front,x,6.51,1.92,2.11,2,true)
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
  range(-34,-23,-38.43,-25.8,8.82,2.46,true,warm)
  const old=face(p,-28.5,-38.43,P)
  for(const y of [.46,4.25,8.68])belt(old,11,y)
  for(const x of [-3.7,0,3.7]){
    window(old,x,2.1,1.47,1.91,2)
    window(old,x,6.37,1.99,2.39,3)
  }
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
    const lib=face(p,-11.7,k===1?-27.2:-35.2,k===1?0:P)
    for(let i=-3;i<=3;i++){
      window(lib,i*3.16,6.15,1.8,2.26,3)
      if(i===-2)portal(face(lib,-6.32,0),1.37,2.86)
      else window(lib,i*3.16,2.17,1.23,1.74,2)
    }
    for(const [e,w,h] of [[lib,22.6,8.36],[b,17.04,8.63]]){
      belt(e,w,h-.19)
      e.box(0,h+.19,-.07,w,.59,.4,ash)
      const count=Math.round(w/1.16)
      for(let i=0;i<count;i++)e.box(w*((i+.5)/count-.5),h+.69,-.05,.62,.52,.43,light)
    }
    if(k<0){
      const f=face(p,-34,-32,-R)
      tracery(f,0,3.61,4.39,2.93,5)
      for(const x of [-4.46,4.46])for(const y of [2.1,6.08])window(f,x,y,1.52,2.08,2)
      for(let i=-4;i<=4;i++)f.box(i*1.34,9.02,0,.71,.66,.43,ash)
    }
  }
  // Butterfield's chapel: Balliol, Chapel Stained Glass, introduction,
  // p.2 (eight side windows, east five-light and west rose). The stone
  // bands and the little open belfry follow the view across Garden Quad.
  const red='#9e6351',chalk='#e1cfb2'
  range(-.4,23.5,-39.1,-29.1,10.51,7.46,false,chalk)
  for(const k of D){
    const b=face(p,11.55,k===1?-29.1:-39.1,k===1?0:P)
    for(let i=0;i<9;i++)b.box(0,1.1+i*1.086,.004,23.89,.294,.046,red)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*5.84
      tracery(b,x,2.92,3.1,4.78,i%2?3:2)
      for(const t of D)b.cyl(x+t*.437,8.13,.297,.178,.178,.063,glass,10,0,R)
    }
    for(let i=-2;i<=2;i++){
      const x=i*5.84
      b.box(x,4.68,.31,.66,10.49,.81,ash)
      b.box(x,2,.72,.78,4.99,.61,warm)
      b.box(x,9.94,.33,.81,.23,1.12,light)
      for(const y of [1.11,4.36,7.62])b.box(x,y,.43,.83,.21,y<5?1.3:.83,red)
    }
    const end=face(p,k>0?23.5:-.4,-34.1,k*R)
    for(let i=0;i<15;i++){
      const y=1.1+i*1.086
      end.box(0,y,.018,Math.min(10,(17.9-y)*1.34),.302,.059,red)
    }
    for(const t of D)end.beam(0,18,.1,t*5,10.56,.1,.25,light)
    if(k>0)tracery(end,0,3.38,5.68,6.72,5)
    else{
      end.cyl(0,12.28,.097,1.67,1.67,.196,light,32,0,R)
      end.cyl(0,12.28,.21,1.48,1.48,.074,warm,32,0,R)
      end.cyl(0,12.28,.261,1.34,1.34,.068,light,32,0,R)
      for(let i=0;i<8;i++){
        const a=i*P/4
        end.cyl(.884*Math.sin(a),12.28+.884*Math.cos(a),.301,.319,.319,.061,glass,12,0,R)
      }
      end.cyl(0,12.28,.31,.42,.42,.065,glass,12,0,R)
    }
  }
  const spire=face(p,.22,-38.91)
  spire.cyl(0,7.79,0,1.21,1.21,16.46,chalk,8)
  for(let i=0;i<14;i++)spire.cyl(0,1.1+i*1.086,0,1.232,1.232,.302,red,8)
  for(let i=0;i<8;i++){
    const a=i*P/4
    spire.cyl(.99*Math.sin(a),17.32,.99*Math.cos(a),.144,.18,2.69,light,8)
  }
  for(const y of [16.1,18.53])spire.cyl(0,y,0,1.31,1.34,.34,ash,8)
  spire.cyl(0,21.02,0,.025,1.31,4.78,slate,8)
  spire.cyl(0,23.63,0,.041,.075,.98,iron,6)

  // The two fronts of Keene's Fisher Building turn at Magdalen Street.
  // Earth plans and obliques at 319,52 and 291,51. The dormered range
  // east of it stops short of the turret at the Master's Lodgings.
  p=frame(-54,-6)
  const honey='#c9b692',pale='#d4c3a1'
  function classical(f,w,n,h,pediment){
    for(const y of [.51,4.13,h-.47,h]){
      belt(f,w,y)
      if(y===h)f.box(0,y,.14,w+.3,.27,.61,light)
    }
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      for(const [y,H] of [[2.26,2.03],[6.29,2.36],[h-1.81,1.53]]){
        sash(f,x,y,1.28,H)
        if(H>2)f.box(x,y+H/2+.19,.097,1.66,.229,.288,light)
      }
    }
    if(pediment){
      const span=w/n*3.15
      f.gable(0,h,.11,.61,2.16,span,pale,R)
      for(const k of D){
        f.box(k*(span/2-.18),h/2,.153,.43,h,.391,light)
        f.beam(k*span/2,h,.45,0,h+2.19,.45,.255,light)
      }
    }
  }
  range(-79.65,-48.55,-5.29,4.75,11.91,2.11,false,pale)
  classical(face(p,-64.1,4.75),31.1,11,11.91,true)
  classical(face(p,-64.1,-5.29,P),31.1,11,11.91,false)
  classical(face(p,-79.65,-.27,-R),10.04,3,11.91,false)
  range(-48.55,-29,-5.29,4.75,10.71,4.18,false,honey)
  range(-48.55,-34,-12.32,-5.29,9.39,3.84)
  range(-34,-23,-5.76,-1.22,8.49,2.91)
  rooms(face(p,-41.27,-12.32,P),14.55,4,2,[0],true)
  const lodge=face(p,-38.775,4.75)
  for(const y of [.64,4.1,7.64,10.52])belt(lodge,19.55,y)
  for(const x of [-7.1,-2.82,1.86,6.94]){
    window(lodge,x,2.31,2.17,2.23,3)
    if(x===1.86)bay(lodge,x,6.12,2.78,3.04)
    else window(lodge,x,6.14,2.41,2.29,3)
    dormer(lodge,x,x< -6?5.32:3.15,9.72,x< -6?3.68:2.54)
  }
  for(const x of [-73.7,-67.5,-60.9,-54.5,-47,-38,-31])stack(x,-.51,x< -48?13.71:15.34)
  range(-29,-23,3.97,4.68,3.45,0)
  p.box(-26,3.49,4.31,6.1,.21,.91,light)
  turret(-22.75,3.95,8.86,6.49,.93)

  // West elevations. Local X runs south down the street. Set each bend
  // out from the 25-inch north plate rather than rotating the whole row.
  function west(x,z,X,Z,d,h,r,c){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const f=face(frame((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,a)
    masonry(f,0,h/2-.62,-d/2,w,h+1.24,d,c,0,'ashlar')
    f.block(0,-d/2,w,d)
    roof(face(f,0,-d/2),w,d,h,r,c)
    return [f,w,face(f,0,-d,P)]
  }
  const [fisher,length,garden]=west(-79.15,-47.6,-79.65,-5.25,9.28,11.94,1.83,pale)
  classical(fisher,length,15,11.94,true)
  classical(garden,length,15,11.94,false)
  for(const x of [-17,-9,-1,7,15]){
    fisher.box(x,13.68,-4.61,1.34,2.74,.76,honey)
    fisher.box(x,15.04,-4.61,1.53,.19,.93,light)
    for(const k of D)fisher.cyl(x+k*.39,15.41,-4.61,.14,.17,.61,dark,8)
  }
  const [basevi,len,rear]=west(-82.13,-69.2,-79.15,-47.49,9.56,10.81,2.53,honey)
  classical(basevi,len,7,10.81,false)
  for(let i=-2;i<=2;i++){
    const x=i*4.11
    for(const y of [2.2,5.95,9.33]){
      if(Math.abs(i)===1)bay(rear,x,y,2.61,2.65)
      else window(rear,x,y,2.21,2.26,3)
    }
  }
  for(const k of D)basevi.box(k*7.64,12.98,-4.7,2.12,3.94,1.21,honey)

  // Salvin, 1853. Oxford History St Giles east, Salvin Buildings
  // (NHLE 1046768), Balliol Carvings and Inscriptions G.1. The tower
  // is at the cross on the north plate, opposite the end of Beaumont.
  // EA 1 m profile at N206544 gives 15–16 m above pavement.
  function salvin(x,z,X,Z,n){
    const [street,w,quad]=west(x,z,X,Z,9.37,8.29,4.16,pale)
    for(const f of [street,quad]){
      for(const y of [.61,8.23])belt(f,w,y)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(f===quad&&i%3===1)portal(face(f,u,0),1.48,2.93)
        else window(f,u,2.24,1.43,1.62,2)
        window(f,u,6.01,2.01,2.31,3)
        const g=face(f,u,0)
        g.box(0,8.76,-1.83,3.96,1.21,3.83,pale)
        roof(face(g,0,-1.89,R),4.02,3.96,9.36,2.95,pale)
        for(const k of D)g.beam(k*2.07,9.26,.196,0,12.39,.196,.165,light)
        window(g,0,9.6,1.28,1.74,2)
        if(i%2===1&&f===street){
          const a=u-w/n*.5
          g.box(-w/n*.5,11,-3.46,.96,5.01,1.73,honey)
          street.box(a,13.48,-3.46,1.18,.32,1.98,light)
          for(const k of D)street.cyl(a,13.97,-3.46+k*.46,.205,.246,.79,dark,8)
        }
      }
    }
  }
  salvin(-86.02,-107.39,-85.62,-96.62,2)
  salvin(-85.62,-96.62,-82.13,-69.19,5)
  salvin(-85.86,-119.79,-86.02,-113.61,1)

  const gate=face(frame(-81.3,-110.5),-86.02,-110.5,-R)
  const depth=9.55
  for(const k of D){
    masonry(gate,k*2.39,1.98,-depth/2,1.44,5.34,depth,pale,0,'ashlar')
    gate.block(k*2.39,-depth/2,1.44,depth)
  }
  passage(face(gate,0,-depth/2),3.34,depth,4.22)
  gate.box(0,4.435,-depth/2,3.34,.43,depth,pale)
  masonry(gate,0,9.74,-depth/2,6.22,10.18,depth,pale,0,'ashlar')
  gate.box(0,14.89,-depth/2,6.34,.21,depth+.08,slate)
  for(const k of D){
    const front=face(gate,0,k===1?0:-depth,k===1?0:P)
    const side=face(gate,k*3.11,-depth/2,k*R)
    for(const [f,w,n] of [[front,6.22,4],[side,depth,6]]){
      for(const y of [14.28,14.5,15.24])f.box(0,y,0,w+.23,.211,.41,y===14.28?warm:light)
      f.box(0,14.97,-.078,w,.94,.39,pale)
      for(let j=0;j<n;j++)f.box(w*(j/(n-1)-.5)*.89,15.73,-.081,.973,.762,.404,pale)
      if(f===side)window(f,-.39,12.42,1.08,1.72,2)
    }
    window(front,0,12.63,1.32,1.69,2)
    if(k===1){
      // Canted stone oriel below, hooded three-light window above.
      front.box(0,6.53,.369,2.13,3.61,.831,pale)
      for(const t of D){
        front.box(t*1.16,6.53,.34,1.03,3.61,.29,pale,t*.83)
        window(face(front,t*1.29,.47,t*.83),0,6.51,.49,2.46,1)
      }
      window(face(front,0,.81),0,6.51,1.73,2.57,3)
      for(const y of [4.84,8.07,8.32])front.box(0,y,.413,2.74,.163,1.16,light)
      for(let i=0;i<4;i++)front.box(0,4.73-i*.14,.381-i*.071,2.32-i*.43,.17,.88-i*.17,honey)
      window(front,0,9.94,1.87,2.24,3)
      front.box(0,11.31,.22,2.37,.241,.53,light)
      for(const t of D){
        front.beam(t*1.23,11.33,.32,0,11.64,.32,.121,light)
        front.box(t*1.13,9.88,.234,.125,2.61,.47,honey)
      }
    }else for(const y of [6.36,10.03])window(front,0,y,1.87,2.33,3)
    // Open oak leaves, folded against the reveals.
    gate.box(k*1.59,1.31,-.97,.138,2.82,1.72,oak)
    for(let j=0;j<8;j++)gate.box(k*1.518,1.24,-.24-j*.207,.023,2.55,.034,dark)
    for(const y of [.46,2.56,4.31])gate.box(k*2.68,y,.091,.71,.135,.31,light)
    gate.box(k*2.61,3.86,.116,.39,.44,.32,honey)
    gate.ball(k*2.61,3.91,.32,.17,.23,.136,light)
    for(const y of [.54,2.53])gate.box(k*1.51,y,-.97,.08,.1,1.66,iron)
    gate.box(k*1.31,2.12,-5.42,.24,.39,.239,{gas:light})
    gate.box(k*1.46,2.39,-5.42,.49,.112,.418,iron)
  }
  const stair=face(gate,2.52,-9.6)
  stair.cyl(0,7.69,0,1.18,1.18,16.97,pale,8)
  stair.block(0,0,2.17,2.18)
  for(const y of [8.24,14.36,16.15])stair.cyl(0,y,0,1.28,1.31,.26,light,8)
  for(const k of D)for(const t of D)stair.box(k*.741,16.48,t*.741,.68,.61,.68,pale,P/4)
  for(const y of [4,7,10,13])stair.box(0,y,-1.162,.31,1.22,.122,glass)

  // Warren's 1906 yellow Guiting stone elevation, NHLE 1369624.
  // The grilled service arch faces the small court north of the Salvin turret.
  const warren=face(frame(-81,-130),-85.28,-129.45,-R+.061)
  const buff='#c59d66'
  const entry=face(warren,7.51,0)
  entry.w=4.44
  passageVault(entry,9.46,5.16,1.69,2.58,1.67,buff)
  masonry(warren,-2.22,1.99,-4.73,15.02,6.34,9.46,buff,0,'ashlar')
  warren.block(-2.22,-4.73,15.02,9.46)
  masonry(warren,0,8.39,-4.73,19.46,6.46,9.46,buff,0,'ashlar')
  roof(face(warren,0,-4.73),19.46,9.46,11.62,2.81,buff)
  warren.box(-2.22,1.02,.081,15.02,.196,.351,light)
  for(const y of [4.59,8.01,11.58])belt(warren,19.54,y)
  for(let i=-5;i<=5;i++){
    const x=i*.277
    entry.box(x,1.72,-.198,.042,3.66,.061,iron)
    entry.cyl(x,3.61,-.198,.008,.083,.164,iron,4)
  }
  for(const y of [.27,2.86,3.37])entry.box(0,y,-.198,3.29,.073,.094,iron)
  entry.obstacle(0,-.198,3.29,.085)
  for(const x of [-8.42,-6.04,-2.9,.18,3.23,7.49]){
    for(const y of [2.68,6.23,9.86]){
      if(x>6&&y<3)continue
      sash(warren,x,y,1.38,2.07)
      if(y===6.23)warren.box(x,y+1.29,.209,1.83,.182,.47,light)
    }
  }
  warren.gable(.18,11.64,0,1.06,2.99,10.36,buff,R)
  for(const k of D){
    warren.beam(.18+k*5.17,11.69,.57,.18,14.69,.57,.25,light)
    warren.box(.18+k*5.03,8.09,.111,.49,7.33,.364,honey)
    warren.box(.18+k*4.42,13.22,-3.41,.89,4.46,1.12,buff)
  }
  warren.cyl(.18,12.76,.58,.69,.69,.136,light,20,0,R)
  warren.cyl(.18,12.76,.679,.496,.496,.086,glass,20,0,R)
  warren.box(.18,4.66,.58,2.69,.19,1.24,light)
  warren.box(.18,5.58,1.14,2.69,.139,.18,light)
  for(let i=-5;i<=5;i++)warren.cyl(.18+i*.246,5.13,1.14,.063,.089,.828,honey,8)
  const bartizan=face(warren,9.61,.24)
  bartizan.cyl(0,8.23,0,.93,.93,8.56,pale,8)
  bartizan.cyl(0,3.61,0,.94,.27,.94,honey,8)
  for(const y of [4.12,8.35,12.42])bartizan.cyl(0,y,0,1.02,1.02,.177,light,8)
  for(const y of [6.31,10.46])bartizan.box(0,y,.91,.322,1.52,.109,glass)
  bartizan.cyl(0,13.52,0,.05,1.02,2.13,slate,8)
  const [house,w]=west(-83.83,-152.54,-84.69,-139.1,10.07,10.61,2.7,pale)
  classical(house,w,4,10.61,false)
  // Dining hall, stairs and older service buildings
  p=frame(-42,-123)
  range(-76.3,-48.5,-134.7,-126.55,9.23,4.03)
  range(-76.49,-60,-118.64,-113.71,8.28,4.19)
  range(-60,-54.16,-146,-134.7,9.66,3.14,true)
  range(-74,-60,-148,-142,7.91,3.27)
  range(-74,-62,-141.99,-134.7,6.51,3.23)
  rooms(face(p,-68.24,-113.71),16.49,5,2,[0],true)
  rooms(face(p,-62.4,-126.55),27.8,7,2,[4],true)
  range(-48.5,-12.61,-134.7,-119.31,12.71,6.57)
  range(-44.2,-15.77,-142,-134.7,7.95,3.56)
  range(-17,-11.23,-119.31,-106.38,8.81,3.87,true)
  range(-11.23,-6.29,-112.72,-94.35,8.11,3.19,true)
  rooms(face(p,-17,-112.85,-R),12.92,3,2,[0])
  rooms(face(p,-14.12,-106.38),5.77,2,2)
  rooms(face(p,-11.23,-103.53,-R),18.37,5,2,[2])
  rooms(face(p,-8.76,-94.35),4.94,2,2)
  const hall=face(p,-30.555,-119.31)
  for(const y of [1,3.9,4.47,12.28])belt(hall,35.89,y)
  for(let i=-3;i<=3;i++){
    const x=i*5
    if(i===-3)portal(face(hall,x,0),2.59,3.61)
    else window(hall,x,2.21,2.13,1.88,3)
    tracery(hall,x,5.12,3.19,5.18,4)
  }
  for(let j=-3.5;j<4;j++){
    hall.box(j*5,5.89,.25,.64,13.14,.82,ash)
    hall.box(j*5,3.39,.61,.78,7.76,.49,warm)
    hall.box(j*5,7.35,.47,.86,.21,.9,light)
  }
  for(const k of D)window(face(p,k===1?-12.61:-48.5,-127,k*R),0,9,6.03,6.39,6,true)
  turret(-47.8,-120,12.71,6.3,1.34)
  for(const y of [11.62,14.82])p.cyl(-47.8,y,-120,1.43,1.43,.27,light,8)
  for(const k of D){
    for(const y of [10.8,13.59])window(face(p,-47.8,-120+k*1.29,k>0?0:P),0,y,.48,1.33,1,true)
  }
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
  path(3.32,[-87.42,-110.5],[-74,-110.5],[-70,-103])
  lawn(-51.6,-60.8,36,94.78)
  lawn(-20,-77.21,28.3,75.84)
  lawn(-38.67,-109.39,41.4,19.6)
  path(3.15,[-23,-24.3],[-38,-24.3],[-44,-29],[-43,-105],[-46,-110],[-46,-119])
  path(3.34,[-66,-8],[-66,-83],[-70,-103],[-52,-110],[-45,-109],[-22,-109],[-11,-98],[-10,-54],[-14,-46],[-43,-46],[-63,-51],[-66,-62],[-10,-62])
  path(2.74,[-66,-81],[-43,-81])
  path(2.53,[-66,-15],[-50,-15],[-44,-29])
  // Planting inferred from the plan and the surviving belts of trees.
  for(const [x,z,h] of [
    [-58,-18,14],[-22,-43,14],[-30,-44,9],[-52,-98,8],[-59,-89,9],
    [-63,-68,8],[-50,-37,6],[-19,-87,10],[-34,-101,7],[-62,-32,9],
    [-58,-27,10],[-63,-24,6],[-55,-29,7],[-53,-76,11],[-68,-101,6],[-37,-41,6]
  ]){
    tree(s,...ground.point(x,z),h)
  }
}
