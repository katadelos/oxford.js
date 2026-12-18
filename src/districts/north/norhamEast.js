import {bed} from '../../landscape/cover.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch, origin SP 51500 07700, x along Norham Road.
// Saint, Three Oxford Architects, pp.90–91 dates Fyfield to 1872–81,
// Codd's mews and Moore's addition to before 1897. EA 1m DSM less
// DTM for surviving ridges. Bay details, brick shades and garden planting
// are inferred, as are the demolished stables' heights and openings.
const yaw=24*Math.PI/180, c=Math.cos(yaw), t=Math.sin(yaw)
const xy=(x,z)=>[500+c*x+t*z,-1200+c*z-t*x]
const pi=Math.PI,brick='#a85d45',red='#884330',stock='#b49a73',slate='#4c5057',
  tile='#844537',cream='#e3dac0',stone='#cdb896',glass='#39474d',green='#37473e',iron='#3a3734'
export const norhamEastViews=[
  ['Fyfield villas',...xy(-54,-42),78,1.7,13],
  ['Norham Mews',...xy(46,27),275,1.7,6],
  ['Benson Place',...xy(62,20),338,1.7,5],
  ['University lawn tennis ground',...xy(96,23),310,1.7,5],
  ['Norham Mews from above',...xy(50,108),327,94,-48]
]
function roof(p,w,d,h,r,col,cover){
  p.gable(0,h,0,w,r,d,col)
  for(const k of [-1,1]){
    p.box(0,h+r/2,k*d/4,w+.29,.17,Math.hypot(d/2,r)+.39,cover,0,0,k*Math.atan2(r,d/2))
    p.box(0,h-.04,k*d/2,w+.27,.19,.29,iron)
  }
  p.box(0,h+r,0,w+.39,.22,.28,cover)
}
function shell(p,w,d,h,r,col,cover=slate){
  p.block(0,0,w,d)
  p.box(0,(h-.9)/2,0,w,h+.9,d,col)
  roof(p,w,d,h,r,col,cover)
}
function sash(p,x,y,w=1.13,h=1.85){
  p.box(x,y,.045,w+.16,h+.23,.16,cream)
  p.box(x,y,.132,w,h,.06,glass)
  p.box(x,y,.18,.042,h,.034,cream)
  p.box(x,y,.18,w,.076,.044,cream)
  p.box(x,y-h/2-.13,.115,w+.39,.16,.38,stone)
  p.box(x,y+h/2+.18,.07,w+.31,.23,.22,stone)
}
function stack(p,x,y,z,n){
  const w=n*.43+.16
  p.box(x,y-1.94,z,w,3.88,.72,brick)
  for(const j of [.11,.46])p.box(x,y-j,z,w+.23,.14,.94,red)
  for(let i=0;i<n;i++)p.cyl(x+(i-(n-1)/2)*.43,y+.31,z,.155,.18,.62,tile)
}
function porch(f,x,col){
  f.box(x,1.65,.095,1.92,3.29,.31,stone)
  f.box(x,1.53,.29,1.46,2.82,.16,green)
  f.box(x,2.73,.4,1.21,.38,.055,glass)
  for(const k of [-1,1]){
    for(const y of [1,2.02])f.box(x+k*.31,y,.39,.49,.77,.08,'#45594c')
    f.box(x+k*1.06,1.67,1.24,.25,3.1,.26,cream)
  }
  for(let i=0;i<3;i++)f.box(x,.08+i*.153,1.82-i*.32,2.27,.17,.4,stone)
  roof(placed(f,x,.89,pi/2,0),1.65,2.52,3.16,1.18,col,slate)
}
function bay(f,x,col,h){
  const b=placed(f,x,0,0,0)
  b.box(0,h/2,.68,2.19,h,1.36,col)
  for(const k of [-1,1]){
    const side=placed(b,k*1.54,.68,k*.75,0)
    side.box(0,h/2,-.2,1.77,h,.48,col)
    for(let y=2.11;y<h;y+=3.55)sash(side,0,y,.84)
  }
  const front=placed(b,0,1.36,0,0)
  for(let y=2.11;y<h;y+=3.55)for(const k of [-1,1])sash(front,k*.53,y,.88)
  b.box(0,h,.72,4.24,.23,1.79,stone)
  b.box(0,h+.16,.72,4.39,.12,1.9,slate)
}
function peak(f,x,w,h,r,col,cover){
  const g=placed(f,x,-1.92,pi/2,0)
  roof(g,4.36,w,h,r,col,cover)
  for(const k of [-1,1])f.beam(x,h+r,.45,x+k*w/2,h,.45,.17,cream)
  sash(placed(f,0,.31,0,0),x,h+.94,.83,1.21)
}
function villas(plot){
  // End house on Norham Road, with a long low return facing north.
  const corner=plot(-29.9,-56.48,-pi/2)
  shell(corner,12.4,12.94,6.85,3.39,stock)
  const front=placed(corner,0,6.47,0,0)
  bay(front,-2.94,stock,3.71)
  peak(front,-2.94,5.23,6.85,3.47,stock,slate)
  porch(front,1.35,stock)
  for(const x of [-3.85,-2.09,1.35,4.43])sash(front,x,5.29)
  sash(front,4.43,2.08)
  stack(corner,4.83,11.12,.81,3)
  const wing=plot(-19.9,-60.02,pi)
  shell(wing,7.45,4.31,5.98,1.97,stock)
  for(const p of [placed(corner,0,0,pi/2,0),placed(corner,0,0,-pi/2,0),wing]){
    const f=placed(p,0,p===wing?2.16:6.2,0,0)
    for(const x of p===wing?[-2,1.45]:[-4,-.52,3.65])for(const y of [1.87,4.75])sash(f,x,y,1.05,1.53)
  }
  // The two semi-detached pairs have deep projecting end gables,
  // a shared central stack and separate side paths.
  for(const [z,w,d,h,r,col,cover] of [[-37.78,15.94,11.88,9.77,4.34,brick,slate],[-12.86,17.28,11.41,9.42,4.61,stock,tile]]){
    const p=plot(-35.9+d/2,z,-pi/2)
    shell(p,w,d,h,r,col,cover)
    const f=placed(p,0,d/2,0,0),back=placed(p,0,-d/2,pi,0)
    for(const y of [.48,3.88,7.26,9.09])f.box(0,y,.055,w,.159,.27,col===brick?stock:red)
    for(const k of [-1,1]){
      const x=k*(w/2-2.83)
      peak(f,x,5.65,h,r-.27,col,cover)
      bay(f,x,col,col===brick?7.05:3.58)
      for(const y of [5.52,8.19]){
        if(col!==brick||y>7)for(const j of [-1,1])sash(f,x+j*.92,y,1.05,1.52)
        sash(f,k*1.62,y,1.12,1.53)
      }
      porch(f,k*1.62,col)
      for(const y of [2,5.33,8.39])for(const u of [1.48,4.26,6.58])sash(back,k*u,y,1.08,1.71)
      const end=placed(p,k*w/2,0,k*pi/2,0)
      for(const y of [2.15,5.35,8.41])for(const u of [-3.34,2.96])sash(end,u,y,.91,1.64)
      stack(p,k*(w/2-.76),h+r+.53,-1.62,3)
      const scullery=placed(p,x,-d/2-1.94,0,0)
      shell(scullery,4.12,3.88,3.25,1.52,col,cover)
      sash(placed(scullery,0,-1.94,pi,0),0,1.75)
    }
    stack(p,0,h+r+1.48,.42,5)
  }
  // Eaves and lot divisions change on either side of the narrow lane.
  for(const [z,w,d,h,r,col,bays] of [[16.64,34.36,12.46,7.34,3.54,brick,[-10.14,1.72,11.86]],[60.96,28.07,11.04,9.61,4.19,stock,[-9.33,.18,9.44]]]){
    const p=plot(-28.96,z,-pi/2)
    shell(p,w,d,h,r,col)
    const f=placed(p,0,d/2,0,0),back=placed(p,0,-d/2,pi,0)
    for(const y of [.41,3.99,h-.48])f.box(0,y,.09,w,.22,.33,col===brick?stock:red)
    for(const x of bays){
      const right=x>2||x>0&&z<40
      const b=x+(right?1.64:-1.64),door=x+(right?-2.13:2.13)
      porch(f,door,col)
      bay(f,b,col,3.57)
      peak(f,b,z>40?5.11:4.48,h,r-.19,col,slate)
      for(const y of z>40?[5.12,8.14]:[5.54]){
        for(const k of [-1,1])sash(f,b+k*.89,y,1.17,1.64)
        sash(f,door,y,1.04,1.65)
      }
      stack(p,x+2.66,h+r+.86,-.62,4)
      for(const y of [2.11,5.34])for(const u of [-2.88,.25,3.04])sash(back,u-x,y)
    }
    for(const k of [-1,1]){
      const end=placed(p,k*w/2,0,k*pi/2,0)
      for(const y of [2,5.43])for(const x of [-3.62,0,3.62])sash(end,x,y)
      sash(end,0,h+.81,.94,1.29)
    }
  }
  const lodge=plot(-23.31,95.74,-pi/2+.13)
  shell(lodge,11.64,12.33,7.19,3.45,red,tile)
  const door=placed(lodge,0,6.17,0,0)
  porch(door,-2.57,red)
  peak(door,2.32,5.14,7.19,3.71,red,tile)
  bay(door,2.32,stock,3.53)
  for(const x of [-3.3,-1.76,1.45,3.14])sash(door,x,5.32)
  stack(lodge,-4.5,11.47,.39,3)
  const end=placed(lodge,5.82,0,pi/2,0)
  for(const x of [-3.6,0,3.6])for(const y of [2,5.36])sash(end,x,y)
  sash(end,0,8.16)
}

function mews(plot,g){
  // Keep the carriage opening on Benson Place clear between the ranges.
  function stable(x,z,X,Z,d,n,h){
    const w=Math.hypot(X-x,Z-z),p=plot((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
    shell(p,w,d,h,1.96,brick)
    const f=placed(p,0,d/2,0,0)
    f.box(0,h-.43,.13,w,.18,.26,stock)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      f.box(u,1.44,.05,3.49,2.95,.24,stock)
      for(const k of [-1,1]){
        f.box(u+k*.756,1.37,.2,1.48,2.73,.13,green)
        for(const y of [.39,2.28])f.box(u+k*.75,y,.3,1.47,.09,.08,iron)
        f.beam(u+k*.11,.44,.31,u+k*1.36,2.25,.31,.11,iron)
      }
      if(h>4.2&&i%3===2){
        f.box(u,4.18,.15,1.6,1.82,.24,green)
        f.box(u,4.18,.29,.07,1.82,.08,iron)
        f.box(u,5.15,.74,.18,.21,1.65,iron)
        f.beam(u,4.65,.23,u,5.06,1.19,.13,iron)
        f.cyl(u,5.02,1.4,.186,.186,.13,iron,10,0,pi/2)
      }else if(h>4.2)sash(f,u,3.97,1.18,1.07)
      else f.box(u,3.18,.08,1.12,.35,.16,iron)
      if(i%3===1)stack(p,u+1.71,h+2.43,-.75,2)
    }
    if(Math.abs(X-x)<4){
      const back=placed(p,0,-d/2,pi,0)
      for(let i=0;i<n;i++)sash(back,w*((i+.5)/n-.5),h-1.13,.91,.92)
    }
  }
  g.box(29,.006,38,44,.027,65,'#ab957a')
  g.box(54,.017,27,13,.048,4.59,'#b19d85')
  stable(6,31,4,3,4.9,6,5.38)
  stable(11,5,46,1.72,4.5,7,3.84)
  stable(51.45,0,51.45,24.5,5.46,5,5.21)
  stable(50.86,30.35,50.86,71.59,5,8,5.18)
  stable(12,73.65,8.77,38.86,5.1,7,3.81)
  stable(43.83,69.69,18,71.88,5.04,5,4.98)
  for(const [x,z] of [[33,21],[29,46]]){
    const p=plot(x,z,.09)
    shell(p,3.96,5.33,2.54,1.26,stock)
    sash(placed(p,0,2.67,0,0),0,1.49,.88,.9)
  }
}

function tennis(plot,g){
  // Norham Gardens LTC history records 17 grass courts by 1893.
  // Their distribution within the two plots and the pavilion joinery
  // are reconstructed. No 1913 hard courts or later college ranges.
  const p=plot(86.24,-12.94,0)
  shell(p,17.51,4.63,3.47,1.87,'#ac8059',tile)
  const f=placed(p,0,2.32,0,0)
  for(const x of [-7,-4.63,-2.21,.26,2.62,5.11,7.39])sash(f,x,1.94,1.52,1.62)
  for(let i=-4;i<=4;i++)f.box(i*2.14,1.42,2.04,.13,2.87,.13,cream)
  f.box(0,3,1.08,17.92,.17,2.69,green,0,0,.28)
  const bay=placed(p,3.12,4.24,pi/2,0)
  shell(bay,4.16,5.23,3.37,2.08,'#b38864',tile)
  for(const k of [-1,1])sash(placed(bay,2.09,0,pi/2,0),k*1.07,1.76)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    if(i===1&&j===0)continue
    const x=77.24+i*15.67,z=7.19+j*31.19
    bed(g,x,z,14.98,30.51,{colour:(i+j)%2?'#798743':'#7e8b4b',height:.033})
    for(const k of [-1,1]){
      for(const u of [4.115,5.485])g.box(x+k*u,.051,z,.074,.027,23.77,cream)
      g.box(x,.051,z+k*11.885,11.03,.027,.084,cream)
      g.box(x,.051,z+k*6.4,8.25,.027,.071,cream)
      g.box(x+k*6.4,.54,z,.084,1.08,.084,green)
      g.beam(x,.91,z,x+k*6.4,1.06,z,.054,cream)
    }
    g.box(x,.051,z,.073,.027,12.8,cream)
    g.box(x,.42,z,12.8,.79,.025,'#63644b')
    g.obstacle(x,z,12.8,.05)
  }
}
export function norhamEast(s){
  const g=placed(s,500,-1200,yaw,0)
  function plot(x,z,a){
    const [u,v]=xy(x,z)
    return placed(s.level(u,v),u,v,yaw+a,0)
  }
  villas(plot)
  mews(plot,g)
  tennis(plot,g)
  function fence(x,z,X,Z,h,col){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    g.box((x+X)/2,h/2-.12,(z+Z)/2,w,h+.24,.36,col,a)
    g.obstacle((x+X)/2,(z+Z)/2,w,.36,a)
    if(col===brick)g.box((x+X)/2,h,(z+Z)/2,w+.06,.12,.47,stock,a)
  }
  for(const z of [-66,-49,-37.78,-25.61,-12.86,-.88,13.15,21.4,34.49,43.03,54.32,65.86,77.22]){
    const x=z>41?-45:-46
    if([-37.78,-12.86,13.15,21.4,54.32,65.86].includes(z)){
      fence(x,z,-36,z,1.08,'#536039')
      fence(-22,z,4,z-.34,1.44,'#536039')
    }else fence(x,z,z>41?5:3.15,z-.28,1.48,z===-66?brick:'#546034')
  }
  const gates=[-66,-55.1,-39.4,-36.16,-14.48,-11.24,8.63,16.23,26.37,34.49,43.03,53.76,63.27,68.27,93.15,114]
  for(let i=1;i<gates.length;i++){
    const z=gates[i],x=z>41?-45:-46
    if(z!==34.49&&z!==43.03&&z!==114){
      g.box(x+(z===93.15?7.9:5.17),.016,z,z===93.15?16.1:10.92,.041,1.95,'#bca986')
      for(const k of [-1,1]){
        g.box(x,.67,z+k*1.29,.49,1.69,.49,brick)
        g.box(x,1.52,z+k*1.29,.62,.17,.62,stone)
      }
    }
    if(z===43.03||z-gates[i-1]<3.1)continue
    fence(x,gates[i-1]+1.28,x,z-1.28,.94,brick)
  }
  fence(6,-65,6,1,1.84,brick)
  fence(6,-65,47,-64,1.17,'#526333')
  fence(54,-57,54,-2,1.41,'#516134')
  fence(67,-12,67,4,1.19,'#59663a')
  fence(67,7,67,83,1.19,'#59663a')
  fence(68,-17,163,-17,1.22,'#59663a')
  fence(164,-17,164,85,1.33,'#59663a')
  fence(-43,114,50,92,1.28,'#556037')
  for(const [x,z,h] of [[-42,-62,9],[-7,-54,12],[-41,-45,8],[-16,-31,9],[-5,-21,11],[-42,-5,10],[-13,9,8],[-4,19,9],[-41,32,7],[-9,48,12],[-42,58,8],[-15,73,9],[-38,86,11],[-13,102,9],[3,88,10],[39,82,8],[14,-50,10],[45,-56,9],[31,-22,12],[50,-14,7],[71,-13,6],[71,80,9]])tree(s,...xy(x,z),h)
}
