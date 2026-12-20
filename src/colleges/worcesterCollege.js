import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'

// Main Quad and Pump Quad. OS plan in north.webp and EA roof profiles.
// Historic England 1000465 and the VCH account of Worcester College.
// Omit the 1926 roof storey and the modern buildings behind the north range.
const ash='#bcae94',dress='#ded0b0',shade='#998c73',slate='#56595a',lead='#706f68'
const oak='#47372b',glass='#3d494b',iron='#363b39',pi=Math.PI,K=[-1,1]
function wall(p,x,z,w,d,h,col=ash){
  masonry(p,x,(h-1.64)/2,z,w,h+1.64,d,col,0,col===ash?'ashlar':'rubble')
  p.block(x,z,w,d)
}
function roof(p,w,d,h,r,col=slate){
  p.gable(0,h,0,w,r,d,ash)
  for(const k of K)p.box(0,h+r/2,k*d/4,w+.3,.18,Math.hypot(d/2,r)+.41,col,0,0,k*Math.atan2(r,d/2))
  p.box(0,h+r,0,w+.28,.19,.34,lead)
}
function stack(p,x,z,y,n=2){
  p.box(x,y,z,n*.51+.25,2.68,.91,ash)
  for(const h of [.75,1.32])p.box(x,y+h,z,n*.51+.53,.17,1.16,dress)
  for(let i=0;i<n;i++)p.cyl(x,(i%2)*.15+y+1.76,z+(i%2-.5)*.16,.17,.2,.83,'#95614b',9)
}
function cornice(p,w,h,open=false){
  for(const [y,d,t] of [[.59,.24,.3],[h-1.01,.21,.16],[h-.55,.44,.25],[h-.29,.73,.18],[h+.43,.44,.14]])
    if(!open||y>1)p.box(0,y,.06,w+.21,t,d,dress)
  p.box(0,h+.11,-.07,w,.59,.42,ash)
}
function windowBay(p,x,y,w,h,n=2,lights=3){
  p.box(x,y,.025,w+.33,h+.33,.23,dress)
  p.box(x,y,.146,w,h,.06,glass)
  for(let i=1;i<n;i++)p.box(x+w*(i/n-.5),y,.209,n===3?.105:.055,h,.072,dress)
  for(let i=1;i<lights;i++)p.box(x,y+h*(i/lights-.5),.208,w,.045,.076,dress)
  p.box(x,y-h/2-.16,.13,w+.6,.19,.48,dress)
}
function arch(p,x,y,r,fill,depth=.34){
  for(let i=0;i<15;i++){
    const a=(i+.5)*pi/15
    if(fill){
      const h=(i+.5)/15
      p.box(x,y+h*r,.14,2*r*Math.sqrt(1-h*h),r/15+.003,.085,fill)
    }
    p.box(x+Math.cos(a)*(r+.13),y+Math.sin(a)*(r+.13),.095,(r+.14)*.211,i===7?.46:.27,depth,dress,0,a-pi/2)
  }
  for(const k of K)p.box(x+k*(r+.14),y,.12,.56,.21,depth+.21,dress)
}
function pediment(p,w,y,r,clock=false){
  p.gable(0,y,.02,.59,r,w,ash,pi/2)
  p.box(0,y,.17,w+.82,.25,.91,dress)
  for(const k of K)p.beam(k*(w/2+.26),y,.29,0,y+r,.29,.32,dress)
  if(!clock)return
  for(const [z,R,c] of [[.4,1.17,dress],[.52,1,iron]])p.cyl(0,y+1.49,z,R,R,.16,c,32,0,pi/2)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    p.box(.82*Math.sin(a),y+1.49+.82*Math.cos(a),.64,.049,.19,.069,dress,0,-a)
  }
  p.beam(0,y+1.49,.7,-.49,y+1.8,.7,.071,dress)
  p.beam(0,y+1.49,.72,.61,y+1.99,.72,.06,dress)
}

// The library spans a vaulted public passage. Only the piers and rooms
// either side of the axis are obstacles at ground level.
function library(p){
  const w=35.1,step=w/9
  p.box(0,9.69,0,12,9.02,w,ash)
  p.footprint(0,0,12,w)
  for(const k of K)wall(p,1.66,k*9.65,8.68,15.8,5.21)
  roof(placed(p,0,0,pi/2,0),w,12,14.2,2.82)
  const west=placed(p,-6,0,-pi/2,0)
  cornice(west,w,14.12,true)
  west.box(0,5.38,.08,w,.45,.7,dress)
  for(let i=0;i<=9;i++){
    const x=step*(i-4.5)
    wall(west,x,-.44,1.12,1.18,5.2)
    for(const y of [.31,3.28,3.57])west.box(x,y,-.43,1.42,.24,1.52,dress)
  }
  for(let i=-4;i<=4;i++){
    const x=i*step
    // The stepped spandrel leaves a true opening under the voussoirs.
    for(let j=-6;j<=6;j++){
      const u=j*1.4/6.5,H=3.53+Math.sqrt(1.96-u*u)
      west.box(x+u,(5.25+H)/2,-.45,.222,5.25-H,1.16,ash)
    }
    arch(west,x,3.53,1.4,null,.59)
    windowBay(west,x,9.17,1.88,3.92,3,6)
    if(Math.abs(i)<2)arch(west,x,11.13,.94,glass)
    if(i){
      west.box(x,2.21,-3.31,1.74,3.38,.17,oak)
      west.box(x,3.94,-3.26,2.02,.21,.33,dress)
    }
  }
  pediment(west,12.54,14.48,2.82)
  const entry=placed(p,6,0,pi/2,0)
  cornice(entry,15,14.12,true)
  for(const k of K)entry.box(k*4.71,.59,.06,5.59,.3,.24,dress)
  for(const x of [-4.26,0,4.26]){
    if(x)windowBay(entry,x,3.42,2.05,2.66)
    else{
      for(const k of K)entry.box(k*1.83,2.37,.08,.32,4.74,.52,dress)
      entry.box(0,4.27,.15,3.5,.23,.4,dress)
    }
    arch(entry,x,x?4.75:4.27,x?1.03:1.67,x?glass:oak)
    windowBay(entry,x,7.81,1.88,2.64,3,4)
    windowBay(entry,x,11.41,1.88,2.19,3,3)
  }
  for(const k of K)for(const x of [2.47,6.38]){
    entry.box(k*x,7.43,.12,.73,12.31,.52,ash)
    for(const y of [1.49,12.83,13.14])entry.box(k*x,y,.22,1.05,.28,.65,dress)
  }
  pediment(entry,14.5,14.46,3.41,true)
  // The two street-facing Palladian windows have lower side lights.
  for(const k of K){
    const wing=placed(p,12.08,k*12.36,0,0)
    wall(wing,0,0,12.16,10.22,14.1)
    roof(wing,12.16,10.22,14.1,2.12)
    const end=placed(wing,6.08,0,pi/2,0)
    cornice(end,10.22,14.12)
    end.box(0,5.53,.07,9.97,.34,.54,dress)
    windowBay(end,0,8.71,2.86,5.22,3,7)
    arch(end,0,11.32,1.43,glass)
    for(const j of K){
      windowBay(end,j*2.67,8.19,1.33,4.18,2,6)
      for(const x of [1.68,3.63]){
        end.cyl(j*x,8.49,.32,.16,.22,4.92,dress,10)
        for(const y of [6.08,10.88])end.box(j*x,y,.34,.62,.23,.68,dress)
      }
      end.box(j*2.68,11.18,.18,2.56,.28,.71,dress)
      for(let i=0;i<9;i++)end.ball(j*(1.74+i*.23),5.32-.47*Math.sin(i*pi/8),.23,.15,.14,.13,dress)
      const face=placed(wing,0,j*5.11,j===1?0:pi,0)
      cornice(face,12.16,14.12)
      if(j!==k)for(const x of [-3.64,0,3.64])windowBay(face,x,8.67,1.97,5.44,3,8)
    }
  }
}

function northRange(site){
  const p=site(-33.55,-22.54),w=55.1,d=10.01
  wall(p,0,0,w,d,13.17)
  roof(p,w,d,13.17,3.48)
  for(const k of K){
    const f=placed(p,0,k*d/2,k===1?0:pi,0)
    cornice(f,w,13.17)
    f.box(0,5.01,.13,w,.21,.39,dress)
    pediment(f,10.4,13.49,2.47)
    for(let i=-8;i<=8;i++){
      const x=i*3.23
      windowBay(f,x,10.85,1.49,1.74)
      windowBay(f,x,7.24,1.53,2.4,2,4)
      if(i%5===0){
        f.box(x,1.77,.06,1.83,3.54,.22,oak)
        for(const j of K){
          f.box(x+j*.99,1.81,.14,.23,3.62,.29,dress)
          for(const y of [.89,2.36])f.box(x+j*.43,y,.19,.71,1.25,.12,'#574534')
        }
      }else windowBay(f,x,2.49,1.54,2.13)
      if(k>0)arch(f,x,3.56,.91,i%5===0?oak:glass)
      if(i%4===0)f.cyl(x+1.44,6.34,.23,.071,.084,13.26,iron,8)
    }
  }
  for(const x of [-23,-11,11,23])stack(p,x,0,16.42,3)

  const lodge=site(-67.46,-22.54,-pi/2)
  wall(lodge,0,0,19.66,12.7,13.21)
  roof(lodge,19.66,12.7,13.21,3.69)
  const garden=placed(lodge,0,6.35,0,0)
  cornice(garden,19.66,13.21)
  pediment(garden,10.87,13.55,2.83)
  for(const x of [-7.48,-3.74,0,3.74,7.48]){
    for(const y of [2.19,6.43,10.46])windowBay(garden,x,y,1.68,2.26,2,4)
    if(x===0){
      garden.box(0,6,.29,1.87,3.24,.15,oak)
      arch(garden,0,7.56,.97,glass)
    }
  }
  garden.box(0,4.01,1.29,4.42,.45,2.69,ash)
  for(const k of K){
    const end=placed(lodge,k*9.83,0,k*pi/2,0)
    cornice(end,12.7,13.21)
    stack(lodge,k*6.43,0,16.34,4)
    for(const u of [-3.86,0,3.86])for(const y of [2.19,6.43,10.46])windowBay(end,u,y,1.6,2.26)
    for(let j=0;j<23;j++){
      const x=k*(2.29+j*.31),h=4.23-j*.188
      garden.box(x,h/2-.21,1.3,.33,h+.42,2.62,ash)
      garden.box(x,h+.45,2.54,.13,.9,.13,dress)
    }
    garden.beam(k*2.29,5.19,2.54,k*9.11,1.05,2.54,.17,dress)
    garden.block(k*5.7,1.3,7.21,2.62)
  }
  garden.block(0,1.3,4.42,2.69)
}

// Gloucester College camerae. Alternate roof spans and masonry seams
// preserve the individual medieval houses around the smaller court.
function camera(p,w,d,h,r,i){
  wall(p,0,0,w,d,h,'#ac9e85')
  roof(p,w,d,h,r,i%2?'#847763':'#797362')
  stack(p,w*.31,0,h+r-.52,2)
  for(const k of K){
    const f=placed(p,0,k*d/2,k===1?0:pi,0)
    f.box(0,h,.08,w+.21,.21,.36,lead)
    f.cyl(w/2-.21,h/2,.21,.067,.08,h,iron,7)
    for(const x of [-w*.237,w*.237]){
      windowBay(f,x,h-1.47,1.78,1.58,3,2)
      if(x<0&&k===1){
        f.box(x,1.09,.06,1.28,2.18,.19,oak)
        for(const j of K)f.box(x+j*.71,1.07,.12,.19,2.14,.34,dress)
        arch(f,x,2.18,.63,oak)
        for(const y of [.41,1.79])f.box(x,y,.18,1.17,.079,.062,iron)
      }else windowBay(f,x,1.99,1.53,1.51,2,2)
    }
    if(i%2===0){
      f.gable(0,h-.11,.03,.33,r*.85,4.42,ash,pi/2)
      for(const j of K)f.beam(0,h+r*.85,.24,j*2.36,h-.18,.24,.24,dress)
      windowBay(f,0,h+.62,1.09,1.14)
    }
  }
}

export function worcesterCollege(s){
  const yaw=.044,c=Math.cos(yaw),t=Math.sin(yaw)
  function site(x,z,a=0){
    const X=-68.12+x*c+z*t,Z=-2.68-x*t+z*c
    return placed(s.level(X,Z),X,Z,yaw+a,0)
  }
  library(site(0,0))
  northRange(site)
  for(const i of [-1,0,1])camera(site(6.08+i*8.04,-21.76),8.04,8.36,6.72,2.64,1)
  for(const [i,x,w,d,h] of [[0,-45.31,10.25,9.37,6.48],[1,-34.91,10.49,8.02,6.53],
    [2,-24.21,10.84,8.12,6.94],[3,-12.64,12.19,8.86,6.74]]){
    camera(site(x,22.34+d/2,pi),w,d,h,3.24,i)
  }
  camera(site(-.25,29.87,pi),12.51,13.24,6.34,3.52,5)
  camera(site(11.64,31.91,pi),11.2,7.84,6.78,3.27,4)
  camera(site(14.13,22.74,-pi/2),10.42,6.25,6.31,3.06,7)
  camera(site(.12,44.36,pi/2),15.64,11.17,6.24,3.5,3)
  // Northern service courts between the classical building and garden.
  camera(site(-54.76,-35.78,pi/2),16.4,6.03,5.24,2.52,1)
  camera(site(-37.64,-41.22,-pi/2),13.13,6.14,5.17,2.36,5)
  camera(site(-37.37,-30.94,pi),7.46,6.76,5.49,2.39,4)
  // Retaining wall and straight stair along the north terrace.
  for(const k of K){
    const rail=site(-33.55+k*12.76,-13.98)
    wall(rail,0,0,20.71,.54,.76,'#ada088')
    rail.box(0,.79,0,20.83,.18,.72,dress)
  }
  const stair=site(-33.55,-12.73)
  for(let i=0;i<7;i++){
    const h=.86-i*.137
    stair.box(0,h-.43,-1.17+i*.37,4.81,.86,.39,ash)
    stair.box(0,h,-1.17+i*.37,4.83,.067,.41,dress)
  }
  const garden=site(-56.79,3.29,pi/2)
  wall(garden,0,0,35.52,.53,2.1,'#aa9982')
  garden.box(0,2.14,0,35.63,.23,.67,dress)
  for(let i=0;i<172;i++)garden.box(i*.206-17.62,2.71,0,.041,1.02,.041,iron)
  garden.box(0,3.02,0,35.52,.057,.063,iron)
}
