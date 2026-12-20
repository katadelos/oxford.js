import {run,face,arch,pediment,stack,stone,trim,ash,slate,iron,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {projection,streetRange,gateTower,stoneLight} from '../architecture/stoneRange.js'

// Oriel, Champneys 1911. OS city plate and Earth plan at 611,266.
// Oxford History, High 95–101 (2018 photograph and Pegram figures),
// HE 1046662. Sculpture and carving reduced to relief silhouettes.
const dressed=material('ashlar',ash),limestone=material('ashlar','#c4b699'),cover=material('slate',slate)
const evidence={period:1911,source:'Oxford History, 95–101 High Street. Champneys, 1911. HE 1046662. Front and figures photographed in 2018.',
  inferred:'OS and surviving building plan. Wing depths, sculptural relief, carving, rear and side lights.'}
const name=part=>'high-street/95-101/'+part

function figure(f,x,y,r){
  const p=face(f,x,.42)
  p.box(0,y-r*.57,0,r*.54,.19,.68,trim)
  p.cyl(0,y-r*.17,0,r*.105,r*.18,r*.56,trim,9)
  p.ball(0,y+r*.15,0,r*.16,r*.21,r*.108,trim)
  p.ball(0,y+r*.41,0,r*.086,r*.107,r*.089,trim)
  for(const k of sides)p.beam(k*r*.133,y+r*.24,0,k*r*.142,y-r*.065,.14,r*.087,trim)
}
function scroll(model,id,f,x,y,w){
  const a=face(f,x,0),window=face(a,0,.05)
  // The flat surround stops inside the swept shoulders. Set the triangular
  // backing behind the glass so all ten gables share the workshop prism.
  const gable=projection(model,id,window,{width:w*.58,base:y-.01,top:y+2.025,depth:.38,wall:dressed})
  a.gable(0,y+1.25,-.22,.22,1.86,w,dressed,pi/2)
  for(const k of sides){
    a.box(k*w*.395,y+.62,-.14,w*.21,1.26,.38,dressed)
    const edge=[[.55,.51],[.55,1.28],[.44,1.36],[.33,1.79],[.29,2.27],[.13,2.76],[0,2.9]]
    for(let i=1;i<edge.length;i++){
      const [u,v]=edge[i-1],[U,V]=edge[i]
      a.beam(k*u*w,y+v,.077,k*U*w,y+V,.077,.18,trim)
    }
    a.cyl(k*w*.47,y+1.08,.095,.273,.273,.14,trim,12,0,pi/2)
  }
  a.box(0,y+2.96,0,.67,.176,.51,trim)
  stoneLight(gable,'attic',0,y+1.01,w*.53,1.98,4)
}
function oriel(model,id,f,x,w){
  const bay=face(f,x,.34)
  f.part(id,{kind:'bay',x,y:7.22,width:w+.33,height:3.83,projection:.433,lights:4})
  for(const k of sides){
    f.box(x+k*(w/2+.0825),7.22,.15,.165,3.83,.38,dressed)
    const light=projection(model,id+(k<0?'-left':'-right'),face(bay,k*w/4,.093,k*.123),
      {width:w/(2*Math.cos(.123)),base:5.305,top:9.135,depth:.53,wall:dressed})
    stoneLight(light,'paired',0,7.22,w*.477,3.06,2)
    for(const y of [5.46,8.99])light.box(0,y,.05,w*.5+.29,.19,.47,trim)
    bay.beam(k*w*.56,9.17,.13,k*.33,9.57,.13,.13,trim)
    bay.cyl(k*.39,9.46,.124,.182,.182,.16,stone,12,0,pi/2)
  }
  bay.ball(0,9.51,.15,.28,.385,.146,trim)
}
function wing(id,s,n,d,outer=0){
  const {model,front:f,rear,ends}=streetRange({...evidence,id:name(id),depth:d,eaves:10.34,wall:limestone,
    bays:n,storeys:[2.18,7.27,11.35],roof:{kind:'pitched',cover,rise:4.78},
    gableEnds:outer?[outer]:undefined},s)
  const step=f.w/n
  for(const y of [.72,4.54,4.8,9.89,10.37])f.box(0,y,.074,f.w,.18,.4,trim)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    const projecting=x*outer>0,bay='bay-'+(i+1)
    const b=projecting?projection(model,bay,face(f,x,.53),
      {width:step,base:-.995,top:10.335,depth:.54,wall:dressed}):face(f,x,0)
    if(projecting){
      b.obstacle(0,0,step,.37)
      for(const y of [.72,4.54,4.8,9.89,10.37])b.box(0,y,.055,step,.18,.4,trim)
    }
    // The arched recess is larger than the actual window in the middle bays.
    const r=projecting?1.14:.97
    for(let j=0;j<13;j++){
      const a=pi*j/13,A=pi*(j+1)/13
      b.beam(r*Math.cos(a),3.01+r*Math.sin(a),.023,r*Math.cos(A),3.01+r*Math.sin(A),.023,.19,stone)
    }
    arch(b,0,3.01,r+.09,r+.09,.136,.193)
    if(projecting)stoneLight(b,'ground',0,2.59,2.09,2.89,3,1,{kind:'segmental',rise:1.025})
    else stoneLight(f,bay+'-ground',x,2.18,1.44,1.76,2)
    for(const k of sides)for(let j=0;j<6;j++)
      b.box(k*(r+.158),.97+j*.37,.075,.32,.34,.22,stone)
    b.box(0,4.06,.145,.33,.49,.29,trim)
    if(projecting)oriel(model,bay+'-oriel',b,0,2.36)
    else{
      stoneLight(f,bay+'-first',x,7.27,2.18,2.97,4)
      pediment(b,0,9.02,2.66,.56)
    }
    scroll(model,bay+'-gable',b,0,10.34,step*.88)
    for(const [j,y] of [2.63,7.15].entries())stoneLight(rear,bay+'-'+j,-x,y,2.16,2.67,3)
    if(i%2===0)stack(f,x,13.22,-d*.53,4,stone)
  }
  for(const k of sides)for(let j=0;j<16;j++)
    f.box(k*(f.w/2-.27),.35+j*.608,.041,j%2 ? .56 : .81,.56,.22,stone)
  if(outer){
    const end=ends[outer]
    for(const [j,y] of [2.74,7.19,11.42].entries())for(const k of sides)
      stoneLight(end,'floor-'+j+'-'+(k<0?'left':'right'),k*(y>10?1.94:2.35),y,1.86,y>10?1.64:2.66,3)
    for(const y of [.72,4.54,9.89,10.37])end.box(0,y,0,d,.19,.42,trim)
  }
}
export function rhodes(){
  const front=run(627.2,258.94,592.8,266.65),d=9.68
  for(const k of sides){
    const w=(front.w-6)/2
    const f=face(front,k*(3+w/2),0)
    f.w=w
    wing(k<0?'east':'west',f,4,d,k)
    for(const x of [3+w*.25,3+w*.75])figure(face(front,0,x>w/2 ? .55 : 0),k*x,7.24,1.89)
  }
  const frame=face(front,0,.63)
  frame.w=6
  const dimensions={depth:d+1.28,eaves:14.26,radius:1.62,spring:2.85,rise:1.5,wall:dressed}
  const model=building(frame,{...evidence,...dimensions,id:name('gate'),width:6,
    storeys:[7.18,12.05],roof:{kind:'pediment',rise:1.44}})
  const [gate,court]=gateTower(model,frame,dimensions)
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
  oriel(model,'oriel',gate,0,3.11)
  gate.box(0,9.663,.63,4.01,.766,.19,stone)
  gate.box(0,12,.03,1.86,3.22,.15,iron)
  arch(gate,0,12.89,1,.92,.24,.26)
  figure(gate,0,12.13,2.33)
  pediment(gate,0,14.46,5.98,1.44)
  gate.sign('E · LARGA · MVNIFICENTIA',0,9.84,.74,4.06,.34,'#b6a488','#524936')
  gate.sign('CAECILII · RHODES',0,9.48,.74,3.49,.32,'#b6a488','#524936')
  for(const y of [4.7,9.99,14.12])court.box(0,y,.06,6.21,.19,.41,trim)
  for(const [j,y] of [7.18,12.05].entries())stoneLight(court,'floor-'+(j+1),0,y,3.41,3.06,4)
  const {front:west}=streetRange({...evidence,id:name('oriel-street'),from:[594.93,276.09],to:[595.99,278.36],
    depth:8.14,eaves:10.31,wall:dressed,storeys:[2.42,7.24],roof:{kind:'pitched',cover,rise:1.69}})
  for(const [j,y] of [2.42,7.24].entries())stoneLight(west,'floor-'+j,0,y,1.21,2.54,2)
  wing('magpie-lane',run(631.45,278.025,629.32,268.38),2,6.44)
}
