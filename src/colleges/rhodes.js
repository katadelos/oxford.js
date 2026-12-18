import {run,face,shell,passage,opening,arch,pediment,stack,stone,trim,ash,slate,iron,sides,pi} from '../districts/central/highSouthStone.js'

// Oriel, Champneys 1911. OS city plate and Earth plan at 611,266.
// Oxford History, High 95–101 (2018 photograph and Pegram figures),
// HE 1046662. Sculpture and carving reduced to relief silhouettes.
function figure(f,x,y,r){
  const p=face(f,x,.42)
  p.box(0,y-r*.57,0,r*.54,.19,.68,trim)
  p.cyl(0,y-r*.17,0,r*.105,r*.18,r*.56,trim,9)
  p.ball(0,y+r*.15,0,r*.16,r*.21,r*.108,trim)
  p.ball(0,y+r*.41,0,r*.086,r*.107,r*.089,trim)
  for(const k of sides)p.beam(k*r*.133,y+r*.24,0,k*r*.142,y-r*.065,.14,r*.087,trim)
}
function scroll(f,x,y,w){
  const a=face(f,x,0)
  a.box(0,y+.64,-.14,w,1.3,.38,ash)
  a.gable(0,y+1.25,-.14,.38,1.86,w,ash,pi/2)
  for(const k of sides){
    const edge=[[.55,.51],[.55,1.28],[.44,1.36],[.33,1.79],[.29,2.27],[.13,2.76],[0,2.9]]
    for(let i=1;i<edge.length;i++){
      const [u,v]=edge[i-1],[U,V]=edge[i]
      a.beam(k*u*w,y+v,.077,k*U*w,y+V,.077,.18,trim)
    }
    a.cyl(k*w*.47,y+1.08,.095,.273,.273,.14,trim,12,0,pi/2)
  }
  a.box(0,y+2.96,0,.67,.176,.51,trim)
  opening(a,0,y+1.01,w*.53,1.98,4,1)
}
function oriel(f,x,w){
  const bay=face(f,x,.34)
  f.box(x,7.22,.15,w+.33,3.83,.38,ash)
  for(const k of sides){
    const light=face(bay,k*w/4,.093,k*.123)
    opening(light,0,7.22,w*.477,3.06,2,1)
    for(const y of [5.46,8.99])light.box(0,y,.05,w*.5+.29,.19,.47,trim)
    bay.beam(k*w*.56,9.17,.13,k*.33,9.57,.13,.13,trim)
    bay.cyl(k*.39,9.46,.124,.182,.182,.16,stone,12,0,pi/2)
  }
  bay.ball(0,9.51,.15,.28,.385,.146,trim)
}
function wing(f,n,d,outer=0){
  const rear=shell(f,d,10.34,4.78,'#c4b699',slate)
  const step=f.w/n
  for(const y of [.72,4.54,4.8,9.89,10.37])f.box(0,y,.074,f.w,.18,.4,trim)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    const projecting=x*outer>0
    const b=projecting?face(f,x,.53):face(f,x,0)
    if(projecting){
      f.box(x,4.67,.255,step,11.33,.54,ash)
      for(const y of [.72,4.54,4.8,9.89,10.37])b.box(0,y,.055,step,.18,.4,trim)
    }
    // The arched recess is larger than the actual window in the middle bays.
    const r=projecting?1.14:.97
    for(let j=0;j<13;j++){
      const a=pi*j/13,A=pi*(j+1)/13
      b.beam(r*Math.cos(a),3.01+r*Math.sin(a),.023,r*Math.cos(A),3.01+r*Math.sin(A),.023,.19,stone)
    }
    arch(b,0,3.01,r+.09,r+.09,.136,.193)
    opening(b,0,2.18,projecting?2.09:1.44,projecting?2.07:1.76,projecting?3:2,1)
    for(const k of sides)for(let j=0;j<6;j++)
      b.box(k*(r+.158),.97+j*.37,.075,.32,.34,.22,stone)
    b.box(0,4.06,.145,.33,.49,.29,trim)
    if(projecting)oriel(b,0,2.36)
    else{
      opening(b,0,7.27,2.18,2.97,4,1)
      pediment(b,0,9.02,2.66,.56)
    }
    scroll(b,0,10.34,step*.88)
    for(const y of [2.63,7.15])opening(rear,-x,y,2.16,2.67,3,1)
    if(i%2===0)stack(f,x,13.22,-d*.53,4,stone)
  }
  for(const k of sides)for(let j=0;j<16;j++)
    f.box(k*(f.w/2-.27),.35+j*.608,.041,j%2 ? .56 : .81,.56,.22,stone)
}
export function rhodes(){
  const front=run(627.2,258.94,592.8,266.65),d=9.68
  for(const k of sides){
    const w=(front.w-6)/2
    const f=face(front,k*(3+w/2),0)
    f.w=w
    wing(f,4,d,k)
    for(const x of [3+w*.25,3+w*.75])figure(face(front,0,x>w/2 ? .55 : 0),k*x,7.24,1.89)
    const end=face(front,k*front.w/2,-d/2,k*pi/2)
    for(const y of [2.74,7.19,11.42])for(const x of [-2.35,2.35])opening(end,x,y,1.86,y>10?1.64:2.66,3,1)
    for(const y of [.72,4.54,9.89,10.37])end.box(0,y,0,d,.19,.42,trim)
  }
  const gate=face(front,0,.63)
  gate.w=6
  passage(gate,d+1.28,14.26,1.62,2.85,1.5)
  for(const y of [4.67,5.01,9.53,10.1,13.94,14.28])gate.box(0,y,.13,6.46,.22,.68,trim)
  for(const k of sides){
    const x=k*2.32
    for(const u of [1.95,2.68]){
      gate.cyl(k*u,2.21,.35,.22,.295,4.51,stone,12)
      gate.cyl(k*u,12.11,.39,.147,.192,3.64,trim,12)
      for(const y of [10.44,13.73])gate.box(k*u,y,.39,.519,.244,.53,trim)
    }
    for(const y of [.59,4.31])gate.box(x,y,.37,.92,.39,.89,trim)
    gate.box(x,9.46,.24,.47,8.97,.55,trim)
    gate.box(x,7.19,.534,.946,2.69,.123,'#826f55')
    figure(face(gate,0,.49),x,7.21,1.83)
    gate.ball(x,14.87,0,.32,.48,.32,trim)
  }
  oriel(gate,0,3.11)
  gate.box(0,9.663,.63,4.01,.766,.19,stone)
  gate.box(0,12,.03,1.86,3.22,.15,iron)
  arch(gate,0,12.89,1,.92,.24,.26)
  figure(gate,0,12.13,2.33)
  pediment(gate,0,14.46,5.98,1.44)
  gate.sign('E · LARGA · MVNIFICENTIA',0,9.84,.74,4.06,.34,'#b6a488','#524936')
  gate.sign('CAECILII · RHODES',0,9.48,.74,3.49,.32,'#b6a488','#524936')
  const court=face(gate,0,-d-1.28,pi)
  for(const y of [4.7,9.99,14.12])court.box(0,y,.06,6.21,.19,.41,trim)
  for(const y of [7.18,12.05])opening(court,0,y,3.41,3.06,4,1)
  const west=run(594.93,276.09,595.99,278.36)
  shell(west,8.14,10.31,1.69,ash,slate)
  for(const y of [2.42,7.24])opening(west,0,y,1.21,2.54,2,1)
  const east=run(631.45,278.025,629.32,268.38)
  wing(east,2,6.44)
}
