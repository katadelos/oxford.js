import {tree} from '../../landscape/trees.js'
import {masonry} from './castle.js'
import {face,pitch,sash,door,stack,opening,arch,sides,pi,trim,slate,iron,oak,brick,ash,pane} from '../central/highSouthStone.js'

// NLS 25-inch, Castle Ditch to the bridge over the old city ditch.
// Oxon Buildings Index pp.41–42, VBI 162, 167–169: narrow tenements
// entered through passages. The back elevations and roof heights of the
// buildings cleared for County Hall and Westgate are interpretations.
const red='#a85a45',buff='#b69870',lime='#d6c6aa',tile='#825043',blue='#3e4a50'
function line(s,a,b,A,B){
  const x=(a+A)/2,z=(b+B)/2
  const f=face(s.level(x,z),x,z,Math.atan2(b-B,A-a))
  f.w=Math.hypot(A-a,B-b)
  return f
}
function shell(f,d,h,c,roof=slate,r=d*.31){
  masonry(f,0,h/2-.69,-d/2,f.w,h+1.38,d,c,0,c===ash?'rubble':'brick')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,roof,c)
  for(const z of [0,-d])f.box(0,h-.09,z,f.w+.14,.19,.34,iron)
}
function shop(f,w,c,name){
  f.box(0,1.48,.11,w,3.44,.27,c)
  const win=face(f,-.65,.25)
  opening(win,0,1.69,w-1.79,1.91,Math.round(w-.9),2,c)
  door(face(f,w/2-.72,.28),0,.94,2.42,oak)
  for(const k of sides){
    f.box(k*(w/2-.115),1.38,.34,.223,3.53,.32,c)
    f.box(k*(w/2-.115),2.99,.34,.36,.35,.44,trim)
  }
  f.box(0,3.28,.31,w,.61,.36,c)
  f.box(0,3.66,.34,w+.16,.155,.63,trim)
  if(name)f.sign(name,0,3.28,.52,w-.33,.49,c,'#efda9d')
}
function row(s,a,b,A,B,n,d,h,c,style=''){
  const f=line(s,a,b,A,B),w=f.w/n
  shell(f,d,h,c,c===brick?tile:slate)
  const rear=face(f,0,-d,pi)
  for(let i=0;i<n;i++){
    const x=w*(i+.5-n/2),front=face(f,x,0),back=face(rear,-x,0),k=i%2?1:-1
    if(style==='shops')shop(front,w-.04,[blue,'#503126','#414939','#73392e'][i%4])
    else{
      door(front,k*(w/2-.91),1,2.22,i%2?blue:oak)
      sash(front,-k*.176*w,1.59,1.11,1.46,2)
    }
    for(const y of h>7.5?[4.86,h-1.25]:[h-1.39]){
      for(const j of w>5.2?sides:[0]){
        sash(front,j*w*.218,y,1.17,1.39,3)
        front.box(j*w*.218,y+.84,.1,1.48,.17,.27,c===buff?red:trim)
      }
      sash(back,0,y,1.17,1.31,2)
    }
    door(back,-k*.24*w,.87,2.01,oak)
    sash(back,k*.2*w,1.46,.93,1.25)
    if(!(i%2)){
      stack(front,i===n-1?-.27*w:.5*w,h+d*.31-.22,-d/2,h>7?4:2,brick)
      front.cyl(-w*.47,h/2,.19,.069,.069,h+.34,iron,7)
    }
    if(style==='attic'){
      const g=face(front,0,-.53)
      g.box(0,h+.59,-1.1,1.91,1.51,2.22,c)
      pitch(face(g,0,-1.1,pi/2),0,h+1.31,0,2.45,1.91,.97,slate,c)
      sash(g,0,h+.64,1.03,1.09,2)
    }
  }
  return f
}

// The Swan & Castle pub archive, “A photograph of Castle Street, 1901”
// looking downhill past Hall's Queen's Head. Two-storey brick citadel,
// arched entry under a circular light and battlements on the west tower.
function citadel(s){
  const f=line(s,66.8,414.7,94.5,391.21)
  shell(f,12.4,9.66,red,slate,3.11)
  for(const y of [.51,4.77,8.66,9.49])f.box(0,y,.155,f.w,.27,.42,trim)
  for(let j=-4;j<=4;j++){
    const x=j*3.16
    f.box(x-1.58,4.53,.186,.37,10.01,.54,brick)
    if(!j)continue
    for(const y of [2.57,6.88]){
      sash(f,x,y,1.49,2.36,3)
      f.box(x,y+1.31,.17,1.99,.29,.48,trim)
      arch(f,x,y+1.29,.94,.32,.24,.146,ash)
    }
  }
  const gate=face(f,0,.48)
  gate.box(0,4.88,-.26,4.35,10.48,.69,red)
  pitch(face(gate,0,-2.78,pi/2),0,10.12,0,6.02,4.35,3.76,slate,red)
  for(const k of sides){
    gate.beam(2.3*k,10.1,.29,0,14.02,.29,.24,trim)
    gate.box(k*1.93,4.84,.144,.39,10.61,.46,trim)
    door(gate,k*.67,1.33,3.16,oak)
  }
  arch(gate,0,3.16,1.42,1.05,.24,.29,trim)
  for(const [r,z,c] of [[1.56,.29,trim],[1.34,.39,brick],[1.17,.48,pane]])
    gate.cyl(0,10.43,z,r,r,.17,c,24,0,pi/2)
  for(let i=0;i<8;i++)gate.beam(0,10.43,.59,1.18*Math.sin(i*pi/4),10.43+1.18*Math.cos(i*pi/4),.59,.075,ash)
  gate.sign('SALVATION ARMY',0,6.9,.17,3.49,.5,brick,trim)
  const tower=face(f,-f.w/2+2.14,1.14)
  masonry(tower,0,6.03,-2.42,4.65,14.22,4.84,red,0,'brick')
  tower.block(0,-2.42,4.65,4.84)
  for(const y of [4.77,9.65,12.55])tower.box(0,y,-2.42,4.99,.27,5.21,trim)
  for(let i=0;i<4;i++){
    const wall=face(tower,0,-2.42,i*pi/2)
    for(let j=-2;j<=2;j++)wall.box(j,13.46,2.24,.61,.99,.43,red)
    wall.cyl(2.13,14.49,2.13,.035,.132,2.84,iron,7)
  }
  for(const y of [2.36,7.08,11.02])sash(tower,0,y,1.46,2.11)
  const pub=line(s,95.46,390.86,111.78,385.1)
  shell(pub,10.43,7.17,buff)
  shop(pub,pub.w,'#623629','HALL’S     THE QUEEN’S HEAD     HALL’S')
  for(const k of sides){
    const g=face(pub,k*4.25,0)
    g.box(0,7.92,-1.89,5.15,2.92,3.87,lime)
    pitch(face(g,0,-1.94,pi/2),0,9.38,0,4.29,5.15,3.08,slate,lime)
    sash(g,0,8.15,1.69,1.87)
    for(const j of sides)sash(g,j*1.34,5.32,1.86,2.11)
    stack(g,0,10.17,-5.34,4,red)
  }
}

// Separate long classroom roofs and cross wings around the two yards
// on the north of Church Street. Oxfordshire Buildings Index p.15.
// The individual lights, gable detailing and yard gates are inferred.
function schools(s){
  for(const [a,b,A,B,d,h,n,c] of [
    [91.5,407.61,90,424.74,10.44,5.76,5,brick],
    [99.29,455.23,136.32,462.12,9.13,6.91,10,brick],
    [137.02,456.4,137.27,433.61,7.22,6.79,6,brick],
    [111.24,444.52,129.42,445.06,9.54,5.61,5,buff],
    [107.97,434.57,105.31,451.12,4.83,4.19,4,brick],
    [138.8,449.75,138.54,462.21,9.18,6.35,4,red],
    [139.1,438.07,138.8,449.75,9.18,6.35,3,red],
    [154.31,462.48,157.02,437.22,5.36,5.26,7,buff]
  ]){
    const f=line(s,a,b,A,B)
    shell(f,d,h,c,slate,d*.39)
    for(let j=0;j<n;j++){
      const x=f.w*((j+.5)/n-.5)
      for(const side of [f,face(f,0,-d,pi)]){
        opening(side,x,h*.55,1.83,h*.59,3,3,trim)
        arch(side,x,h*.85,1.08,.35,.218,.19,ash)
      }
      f.box(x-f.w/n/2,h*.45,.129,.45,h+.16,.48,c)
    }
    for(const k of sides){
      const g=face(f,k*f.w/2,-d/2,k*pi/2)
      for(const j of sides)g.beam(j*d/2,h,.12,0,h+d*.39,.12,.22,trim)
      opening(g,0,h+.64,1.13,1.14,2,2)
      if(d>7)door(g,0,1.85,2.97)
    }
  }
}
export function castleStreet(s){
  // The west bank was open recreation ground. Rail and pollard spacing
  // along its path are indicative, following the 25-inch stream bends.
  const bank=[[-87,500],[-103,541],[-119,577],[-122,600],[-117,622],[-108,638],[-93,646],[-66,648],[-56,655],[-56,666],[-68,680],[-97,691],[-103,705],[-101,726],[-111,766],[-113,789]]
  for(let i=1;i<bank.length;i++){
    const f=line(s,...bank[i-1],...bank[i]),n=Math.ceil(f.w/2.7)
    for(let j=0;j<n;j++)f.box(f.w*(j/n-.5),.25,0,.15,1.66,.15,oak)
    for(const y of [.43,.91])f.box(0,y,0,f.w,.13,.09,oak)
  }
  for(const [x,z,h] of [[-96,510,8],[-110,546,6],[-128,588,9],[-124,619,7],[-119,627,6],[-87,653,8],[-110,711,8],[-108,722,6],[-117,763,9],[105,420,6],[116,430,5]])tree(s,x,z,h)
  citadel(s)
  schools(s)
  // The cottages turn twice around Castle Ditch.
  row(s,-50,402,-31,419.8,5,6.34,5.48,brick)
  row(s,-25,439.7,-6,450.09,4,7.85,5.66,buff)
  row(s,-3.84,450.56,25.62,451.04,6,7.61,5.87,brick,'attic')
  row(s,26.03,449.88,49.36,445.12,5,7.42,5.49,red)
  row(s,50.17,444.59,61.38,431.86,3,7.27,5.83,buff)
  row(s,62.05,431.13,70.03,421.19,2,6.62,7.41,brick)
  row(s,79.51,421.66,65.81,453.57,7,7.72,5.61,buff)
  row(s,112.42,384.97,138.33,376.04,5,9.14,8.39,brick,'shops')
  row(s,139.48,375.62,148.4,373.1,2,5.9,8.61,buff,'shops')
  row(s,137.5,364.23,110,349.98,5,7.16,8.53,brick,'shops')
  row(s,109,349.4,98.4,343.1,2,10.17,7.8,red)
  // South side from the junction to the rear of Queen Street.
  row(s,133.95,391.12,108.41,400.35,5,9.81,8.18,red,'shops')
  row(s,157.16,382.91,143.77,387.52,3,9.32,7.88,buff,'shops')
  row(s,182.24,375.34,171.65,377.82,2,8.96,8.38,brick,'shops')
  row(s,186.36,382.39,168.34,387.42,4,8.29,5.57,red)
  row(s,181.83,407.35,181.98,436.14,6,8.16,5.71,brick)
  row(s,120.61,411.61,120.44,433.01,5,5.95,5.39,buff)
  row(s,137.93,427.87,137.13,402.07,6,6.75,5.27,brick)
  row(s,139.88,401.31,144.94,424.58,5,6.54,5.35,buff)
  row(s,164.33,410.3,171.44,435.87,5,7.84,6.14,red)
  row(s,163.7,461.62,183.6,460.81,4,8.12,6.01,buff,'attic')
  row(s,186.61,461.47,209.16,460.26,4,9.12,8.23,red,'shops')
  row(s,184.88,451.26,184.64,436.68,3,6.57,5.14,brick)
  row(s,224.61,459.72,250.38,460.29,5,8.31,8.49,buff,'shops')
  row(s,250.38,460.29,293.91,462.44,9,8.49,6.19,brick,'attic')
  row(s,237.31,470.05,224.55,469.38,2,7.63,7.98,brick,'shops')
  row(s,271.89,471.07,241.62,470.04,6,8.39,6.02,buff)
  row(s,321.3,474.03,273.41,471.19,10,7.95,5.82,red,'attic')
  row(s,229.1,492.92,274.21,491.33,10,6.29,5.33,brick)
  row(s,278.08,491.48,321.09,491.32,9,6.84,5.51,buff)
  row(s,243.74,449.3,238.36,405.18,9,6.33,5.26,brick)
  row(s,245.81,405.71,250.31,449.98,10,7.19,5.47,red)
  row(s,278.52,452.11,277.62,413.25,8,6.32,5.11,buff)
  row(s,283.43,414.17,286.81,453.32,9,6.26,5.38,brick)
}
