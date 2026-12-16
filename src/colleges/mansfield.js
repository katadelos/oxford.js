import {site} from '../core/site.js'
import {run,face,shell,wall,stack,opening,door,arch,pitch,ash,trim,stone,shadow,pane,oak,iron,pi,sides} from '../districts/central/highSouthStone.js'
import {lancet} from './collegeGothic.js'

// OS 25-inch (north sheet), with the Champneys ranges still open to the
// south. The EA 1 m DSM less DTM puts the tower at 18.3 m, the chapel at
// 16.4, library 15.4 and east range 10.8. North front bay groups from
// Mansfield: Past & Present, exhibition panel 5. Rear lights, carving,
// lodge elevation and the Principal's garden boundary are inferred.
const yaw=.392,c=Math.cos(yaw),t=Math.sin(yaw)
const at=(x,z)=>[654+c*x+t*z,-317-t*x+c*z]
const road=[[745,-17],[745.1,-42],[744.9,-91],[744,-146],[741.9,-181],[737.5,-221],[730.6,-266],[724,-299],[713.9,-332],[698.6,-368],[679.5,-405],[661.5,-443]]
const savile=[[744,-146],[704,-149.7],[669,-151],[644,-150],[627,-145]]
export const mansfieldRoads=[
  [road,9.4,true],[savile,9.2,true],
  [[[730,-270],[715,-266],[706,-262],[666,-246],[647,-249],[635,-268],[636,-285],[640,-295],[657,-308],[678,-313],[691,-303],[699,-289],[704,-279],[711,-280]],3.1,false],
  [[[647,-249],[653,-265],[663,-276],[677,-278],[687,-270],[685,-261],[675,-252],[660,-248],[647,-249]],1.6,false],
  [[[657,-308],[655,-314]],2,false],
  [[[714,-344],[673,-328],[645,-317],[613,-304]],2.3,false]
]
export const mansfieldViews=[
  ['Mansfield Road',744,-129,355,1.7,5],
  ['Mansfield College',732,-270,280,1.7,7],
  ['Mansfield Main Quad',...at(0,39),337.5,1.7,11],
  ['Mansfield Chapel',...at(9,34),36,1.7,14],
  ['Mansfield from above',...at(0,92),337.5,79,-49]
]
function range(x,z,w,d,h,r,angle=0){
  const f=site(0,0,...at(x,z),-yaw-angle)
  f.w=w
  const rear=shell(f,d,h,r)
  return [f,rear]
}
function buttress(f,x,h){
  f.box(x,h/2-.34,.31,.62,h+.68,.81,stone)
  for(const y of [h*.34,h*.77,h])f.box(x,y,.32,.76,.21,1.01,trim)
  f.box(x,h+.32,.31,.68,.18,.96,trim,0,0,.51)
}
function oriel(f,x,y,w,h,n){
  f.box(x,y+h/2,.62,w*.65,h+.36,1.32,ash)
  const front=face(f,x,1.26)
  opening(front,0,y+h/2,w*.61,h,n,2)
  for(const k of sides){
    const flank=face(f,x+k*w*.407,.63,k*1.16)
    flank.box(0,y+h/2,0,1.46,h+.29,.21,ash)
    opening(flank,0,y+h/2,1.06,h,2,2)
  }
  for(const v of [y-.23,y+h+.24])f.box(x,v,.65,w*.78,.24,1.58,trim)
  for(let i=-3;i<=3;i++)f.box(x+i*w*.101,y+h+.47,1.34,.21,.34,.25,stone)
}
function tower(){
  const f=site(0,0,...at(0,4.23),-yaw)
  f.box(0,8.6,-4.82,8.48,18.92,9.64,ash)
  f.block(0,-4.82,8.48,9.64)
  for(const y of [8.96,16.75,18.14])f.box(0,y,-4.82,8.98,.29,10.09,trim)
  for(const k of sides){
    buttress(f,k*2.94,16.61)
    f.box(k*3.88,9.27,-9.31,.85,19.58,.87,stone)
    for(const y of [11.42,14.67])opening(f,k*.94,y,y>13?.51:.88,y>13?1.51:2.47,1,1)
    for(const a of [face(f,k*4.24,-4.82,k*pi/2),face(f,0,-9.64,pi)])
      for(const y of [11.51,14.56])opening(a,k*1.24,y,.83,1.71,1,1)
  }
  const u=3.92
  f.cyl(u,9.1,-.09,1,1,20.15,stone,8)
  f.cyl(u,19.04,-.09,1.17,1.11,.29,trim,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    f.box(u+.925*Math.sin(a),19.46,-.09+.925*Math.cos(a),.49,.71,.32,ash,a)
  }
  for(const y of [3,7.1,11.36,16.08])f.box(u,y,.919,.19,.91,.085,pane)
  oriel(f,0,5.59,3.71,3.24,2)
  lancet(f,0,-.13,3.21,4.51,1,1.39)
  f.box(0,1.38,.158,3.11,2.94,.11,oak)
  for(let j=-7;j<=7;j++)f.box(j*.202,1.39,.218,.17,2.83,.055,'#563b2a')
  for(const y of [.55,2.3])f.box(0,y,.26,3.04,.1,.07,iron)
  f.cyl(0,21.31,-5,.041,.065,6.57,iron,8)
}
function north(){
  tower()
  const [w,back]=range(-16.41,3.13,24.39,8.68,7.41,2.89)
  for(let i=-2;i<=2;i++){
    const x=i*4.79
    opening(w,x,1.93,2.77,2.28,3,1)
    opening(back,x,2.2,1.87,2.31,3)
    opening(back,x,5.6,1.87,1.74,3)
    if(i%2===0){
      w.box(x,8.04,-.66,2.87,2.38,1.47,ash)
      for(const k of sides){
        const dormer=face(w,x+k*.706,.05)
        pitch(face(dormer,0,0,pi/2),1.34,9.1,0,2.94,1.36,.69,stone)
        opening(dormer,0,8.17,1.04,1.91,2)
      }
    }
  }
  for(const x of [-7.19,2.4,7.19])buttress(w,x,7.08)
  const [e,rear]=range(15.27,3.14,22.12,8.07,7.72,3.09)
  for(let i=-2;i<=2;i++){
    const x=i*3.83+1
    lancet(e,x,2.28,1.63,4.29,2,1.04)
    arch(e,x,1.35,1.49,.59,.18,.28,shadow)
    opening(e,x,.67,2.38,1.21,3,0)
    lancet(rear,-x,2.25,1.73,4.3,2,1.04)
    buttress(e,x-1.91,6.23)
  }
  oriel(e,-.92,2.13,3.19,4.86,4)
  for(const x of [-6.7,10.45])stack(e,x,10.94,-3.9,3,stone)
}
function wings(){
  // West library and east chapel face one another across the drive.
  for(const chapel of [false,true]){
    const k=chapel?1:-1,w=chapel?25.44:26.12,d=chapel?10.68:12.31
    const h=chapel?11.13:10.49
    const [f,rear]=range(chapel?30.97:-29.23,chapel?18.89:11.33,w,d,h,chapel?5.27:4.89,-k*pi/2)
    for(const a of [f,rear]){
      for(let i=-2;i<=2;i++){
        const x=i*w/5
        lancet(a,x,chapel?3.42:4.39,2.78,chapel?6.76:5.38,3,1.87)
        opening(a,x,1.51,1.72,1.68,3)
      }
      for(let j=0;j<=5;j++)buttress(a,w*(j/5-.5),h-.69)
    }
    const end=face(f,k*w/2,-d/2,k*pi/2)
    lancet(end,0,4.11,d*.62,h-1.41,5,3.18)
    for(const j of sides){
      buttress(end,j*(d/2-.38),h-.29)
      end.beam(j*d/2,h,.16,0,chapel?16.4:15.38,.16,.23,trim)
      opening(end,j*2.16,1.48,2.34,1.71,3)
    }
    if(chapel){
      end.beam(0,16.29,0,0,17.61,0,.16,trim)
      end.beam(-.44,17.17,0,.44,17.17,0,.16,trim)
      const [porch]=range(29.7,10.19,3.34,5.83,9.73,1.49)
      door(porch,0,1.32,2.48)
      lancet(porch,0,7.14,1.12,2.12,1,.69)
      porch.cyl(1.42,5.3,.1,.74,.74,11.92,stone,8)
      porch.cyl(1.42,11.27,.1,.94,.86,.42,trim,8)
      for(let i=0;i<8;i++)porch.box(1.42+.74*Math.sin(i*pi/4),11.68,.1+.74*Math.cos(i*pi/4),.35,.5,.29,ash,i*pi/4)
    }
  }
  const [link]=range(29.65,5.02,3.53,6.39,5.36,2.06)
  opening(face(link,1.77,-3.2,pi/2),0,2.84,2.02,2.17,3)
}
function lodgings(){
  const [home,rear]=range(-50.71,39.29,13.16,16.28,8.87,4.53)
  for(const f of [home,rear,face(home,6.58,-8.14,pi/2),face(home,-6.58,-8.14,-pi/2)]){
    for(const x of [-4.09,0,4.09]){
      opening(f,x,6.19,2.18,2.13,3)
      if(f===home&&x===0)door(f,x)
      else opening(f,x,2.14,2.27,2.57,3)
    }
  }
  for(const x of [-5,4])stack(home,x,13.47,-8.14,4,stone)
  // Small detached ranges inside the north service wall on the 25-inch.
  const yard=run(681.99,-334.02,692.21,-338.16)
  shell(yard,6.16,3.96,2.28,stone)
  door(yard,-2.27,2.72,2.89)
  opening(yard,2.21,1.92,2.08,1.38,3)
  const shed=run(669.17,-332.49,681.18,-337.52)
  shell(shed,2.64,2.63,1.05,stone)
  for(const x of [-4.2,0,4.2])opening(shed,x,1.47,2.68,1.17,3,0)
  const lodge=run(704.04,-263.25,712.17,-265.64)
  shell(lodge,7.38,4.08,2.51)
  door(lodge,1.91)
  opening(lodge,-1.45,1.89,2.39,1.64,3)
  opening(face(lodge,4.21,-3.69,pi/2),0,1.81,2.56,1.86,3)
  stack(lodge,-2.91,6.57,-3.75,2,stone)
}
export function mansfield(){
  north()
  wings()
  lodgings()
  for(const line of [
    [[620,-302],[609,-306],[638,-235],[721,-231],[716,-263.3]],
    [[714.4,-269],[710.6,-288],[703.4,-312],[691.5,-345],[610,-306]],
    [[610.6,-278],[599,-274],[605,-254],[631,-264]]
  ])for(let i=1;i<line.length;i++)wall(...line[i-1],...line[i],1.52)
  for(const [x,z] of [[716,-263.3],[714.4,-269]]){
    const f=site(0,0,x,z,-.26)
    f.box(0,.72,0,.72,3.45,.72,stone)
    f.box(0,2.49,0,.94,.19,.94,trim)
    f.ball(0,2.84,0,.29,.33,.29,trim)
  }
}
