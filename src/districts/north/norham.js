import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch, checked against the 1898 inset in Wright & Wright's
// 17 Norham Gardens heritage statement p.12. The composite sheet includes
// later infill east of Wordsworth. Retain the open walk between the halls.
// Local x runs ENE along the last straight of Norham Gardens.
const yaw=.639
const point=(x,z)=>[578.82+.8027*x+.5964*z,-1085.29-.5964*x+.8027*z]
export const norhamViews=[
  ['St Hugh’s Hall',...point(-120,-22),143,1.7,15],
  ['St Hugh’s garden',...point(-112,30),332,1.7,10],
  ['Lady Margaret Hall',...point(-22,-30),145,1.7,15],
  ['Old Hall',...point(54,-27),144,1.7,12],
  ['Wordsworth from the garden',...point(-11,32),312,1.7,10],
  ['Norham Gardens from above',...point(-38,164),323,135,-39]
]
export const norhamRoads=[
  [[point(-43,-20),[566,-1026]],1.9,false],
  [[point(-2,-1.18),point(40,-1.4)],3,false],
  [[point(-123.8,-20),point(-123.8,-4)],2.2,false],
  [[point(-15.86,-20),point(-15.86,-7)],2.5,false],
  [[point(32,-23),point(47.26,-15),point(47.26,-6)],2.4,false]
]
const brick='#974e39',red='#b76546',tile='#814733',stone='#d4bf9e',cream='#e1d6bc',
  glass='#405052',oak='#4d3226',slate='#4c5054',buff='#b69872'
function sash(p,x,y,z,w=1.19,h=2.06){
  p.box(x,y,z,w+.2,h+.19,.15,cream)
  p.box(x,y,z+.084,w,h,.05,glass)
  p.box(x,y,z+.119,.048,h,.04,cream)
  for(const v of [-.33,0,.33])p.box(x,y+v*h,z+.12,w,v?.032:.076,.04,cream)
  p.box(x,y-h/2-.12,z,w+.41,.15,.46,stone)
  p.box(x,y+h/2+.17,z,w+.31,.23,.24,red)
}
function door(p,x,z){
  p.box(x,1.48,z,1.99,3.06,.32,stone)
  p.box(x,1.4,z+.18,1.56,2.74,.12,oak)
  for(const u of [-.35,.35])for(const y of [.83,1.93])p.box(x+u,y,z+.25,.55,.88,.06,'#664733')
  p.box(x,.1,z+.36,2.32,.2,.85,stone)
  p.gable(x,3,z,1.04,.94,2.5,stone,Math.PI/2)
  p.gable(x,3,z+.055,1.06,.69,1.94,brick,Math.PI/2)
}
function stack(p,x,y,z,w){
  p.box(x,y-2,z,w,4,.89,brick)
  for(const k of [.19,.51])p.box(x,y-k,z,w+.25,.16,1.14,red)
  for(let i=.29;i<w;i+=.45)p.cyl(x-w/2+i,y+.29,z,.146,.18,.61,tile)
}
function shell(p,w,d,h,r,wall,roof){
  p.block(0,0,w,d)
  p.box(0,h/2-.5,0,w,h+1,d,wall)
  p.gable(0,h,0,w,r,d,wall)
  const a=Math.atan2(r,d/2)
  for(const side of [-1,1]){
    p.box(0,h+r/2,side*d/4,w+.34,.19,Math.hypot(d/2,r)+.38,roof,0,0,side*a)
    p.box(0,h-.12,side*d/2,w+.25,.27,.37,roof)
  }
  p.box(0,h+r,0,w+.45,.21,.24,roof)
}
function peak(p,x,y,z,w,h,wall,roof){
  p.gable(x,y,z-1.7,3.8,h,w,wall,Math.PI/2)
  for(const side of [-1,1]){
    p.box(x+side*w/4,y+h/2,z-1.7,Math.hypot(w/2,h)+.3,.19,4.23,roof,0,-side*Math.atan2(h,w/2))
    p.beam(x,y+h,z+.4,x+side*w/2,y,z+.4,.155,cream)
  }
}
function bay(p,x,z){
  p.box(x,2.16,z+.62,3.69,4.65,1.39,buff)
  for(const k of [-1,1]){
    const f=placed(p,x+k*1.93,z+.69,k*.77,0)
    f.box(0,2.16,0,1.94,4.65,.54,buff)
    sash(f,0,2.59,.29,.87,2.35)
  }
  for(const u of [-1.03,0,1.03])sash(p,x+u,2.59,z+1.34,.81,2.35)
  p.box(x,4.46,z+.73,4.91,.25,1.74,stone)
}

// Frederick Codd's villa and the extension visible in the Davis postcard,
// Wright & Wright pp.25–26. EA 1 m DSM minus DTM gives ridges near 14 m.
// Rear openings, pot counts and garden boundaries are estimates.
function hughs(p){
  shell(p,28.6,11.8,9.54,4.55,buff,slate)
  for(const side of [0,Math.PI]){
    const f=placed(p,0,0,side,0)
    for(const y of [.55,4.81,8.94])f.box(0,y,5.94,28.7,.18,.26,red)
    for(const x of [-11.31,-6.25,.24,5.81,10.92]){
      if(x===-6.25){
        f.box(x,9.87,5.18,2.24,2.07,1.76,buff)
        peak(f,x,10.89,5.91,2.42,1.71,buff,slate)
        sash(f,x,10.13,6.09,.94,1.12)
        for(const u of [-1.05,1.05])for(const y of [2.56,6.75])sash(f,x+u,y,5.98)
        continue
      }
      const w=x===10.92?5.07:5.72
      f.box(x,4.55,6.11,w,10.05,.62,buff)
      peak(f,x,9.54,6.32,w,x===-11.31?4.81:x===10.92?3.33:4.13,buff,slate)
      sash(f,x,10.58,6.58,.82,1.21)
      for(const u of [-1.23,0,1.23]){
        sash(f,x+u,6.75,6.47,.95,2.15)
        if(x!==10.92&&x!==-11.31&&x!==5.81)sash(f,x+u,2.56,6.47,.95,2.43)
      }
      if(x===10.92||x===-11.31)bay(f,x,6.4)
    }
    if(!side){
      for(const k of [-1,1])sash(f,5.81+k*.84,2.56,6.47)
      continue
    }
    door(f,5.81,6.5)
    peak(f,5.81,3.04,8.15,3.14,1.93,buff,slate)
    for(const k of [-1,1])f.box(5.81+k*1.37,1.54,8.1,.26,3.08,.26,buff)
  }
  for(const x of [-13.67,-3.17,3.38,13.57])stack(p,x,15.09,0,1.52)
  for(const side of [-1,1]){
    const f=placed(p,side*14.31,0,side*Math.PI/2,0)
    for(const x of [-3.15,3.15])for(const y of [2.6,6.76])sash(f,x,y,0)
  }
}

// Historic England 1046693 and 1046698. Blomfield's detached red-tile
// range, the older Gothic villa and Jackson's Queen Anne addition.
function dutch(p,x,z,y,w){
  for(let i=0;i<6;i++){
    const b=w*(1-i*.128)
    p.box(x,y+.23+i*.46,z,b,.48,.46,brick)
    p.box(x,y+.44+i*.46,z,b+.14,.09,.57,red)
  }
  p.gable(x,y+2.75,z,.59,.76,w*.42,red,Math.PI/2)
  sash(p,x,y+.78,z+.26,.86,1.26)
}
function wordsworth(p){
  shell(p,35.8,12.3,10.48,3.73,brick,tile)
  for(const a of [0,Math.PI]){
    const f=placed(p,0,0,a,0)
    for(const y of [.41,3.92,7.21,10.28])f.box(0,y,6.18,35.91,.2,.33,red)
    for(const x of [-13.35,-4.45,4.45,13.35]){
      f.box(x,5.04,6.31,5.51,10.83,.61,brick)
      dutch(f,x,6.48,10.44,5.62)
      for(const u of [-1.67,0,1.67])for(const y of [2.14,5.59,8.86]){
        if(!u&&x===-4.45&&y===2.14)door(f,x,6.61)
        else sash(f,x+u,y,6.64,1.07,1.84)
      }
      if(x<13)for(const y of [2.14,5.59,8.86])sash(f,x+4.45,y,6.17)
    }
  }
  for(const k of [-1,1]){
    const f=placed(p,k*17.91,0,k*Math.PI/2,0)
    door(f,0,0)
    for(const x of [-3.91,0,3.91])for(const y of [2.15,5.59,8.87])if(x||y>3)sash(f,x,y,0)
    for(const x of [4.46,12.9])stack(p,k*x,15.56,-1.74,1.95)
  }
}
function oldHall(p){
  shell(p,16,12,8.46,4.2,'#b78b64',slate)
  for(const a of [0,Math.PI]){
    const f=placed(p,0,0,a,0)
    for(const y of [.64,4.37,7.97])f.box(0,y,6,16,.23,.35,red)
    for(const x of [-5.02,.94,5.27]){
      peak(f,x,8.46,6,x===.94?3.26:5.38,x===.94?2.25:3.91,brick,slate)
      sash(f,x,9.14,6.23,.87,1.18)
    }
    for(const x of [-6.65,-4.9,-3.15,.94,4.28,6.23]){
      sash(f,x,6.23,6)
      if(x!==.94)sash(f,x,2.58,6)
    }
    if(a){
      door(f,.94,6)
      for(const x of [-.21,2.09])f.cyl(x,1.61,6.28,.17,.19,3.06,stone)
    }else bay(f,-5,6)
  }
  for(const k of [-1,1])stack(p,k*6.63,14.04,0,1.75)
}
function addition(p){
  shell(p,13.4,12.6,9.17,4.17,brick,tile)
  for(const a of [0,Math.PI]){
    const f=placed(p,0,0,a,0)
    for(const y of [4.08,8.17,9.16])f.box(0,y,6.38,13.58,.21,.36,red)
    for(const x of [-4.98,-1.66,1.66,4.98]){
      dutch(f,x,6.37,9.16,3.06)
      for(const y of [2.27,6.27]){
        sash(f,x,y,6.37,1.54,2.49)
        f.box(x,y-1.63,6.37,1.83,.44,.27,red)
      }
    }
    for(let i=-2;i<=2;i++)f.box(i*3.31,6.89,6.39,.37,5.94,.44,red)
  }
  for(const k of [-1,1])stack(p,k*4.67,14.77,0,2.06)
}
export function norham(s){
  function plot(x,z,a=0){
    const [u,v]=point(x,z)
    return placed(s.level(u,v),u,v,yaw+a,0)
  }
  hughs(plot(-118,2.34,.046))
  wordsworth(plot(-20.31,-1.18,.024))
  oldHall(plot(48.2,-1.4))
  addition(plot(62.9,-1.4))
  const garden=placed(s,578.82,-1085.29,yaw,0)
  function hedge(x,z,w,d){
    garden.box(x,.42,z,w,1.37,d,'#505732')
    garden.obstacle(x,z,w,d)
  }
  for(const x of [-141,-91,-46])hedge(x,13.5,.71,45)
  for(const [x,X] of [[-141,-126],[-122,-91],[-39,-18],[-14,33],[39,45],[49,70]])hedge((x+X)/2,-9,X-x,.58)
  for(const x of [-126,-122,-18,-14,45,49]){
    garden.box(x,.75,-9,.59,2.04,.59,brick)
    garden.box(x,1.81,-9,.77,.19,.77,stone)
    garden.ball(x,2.08,-9,.23,.23,.23,stone)
  }
  for(const [x,z,h] of [[-138,-7,12],[-129,-7,7],[-95,2,11],[-137,19,13],[-96,29,9],[-39,17,9],[-11,30,12],[19,21,8],[68,27,13],[36,-9,8]])tree(s,...point(x,z),h)
}
