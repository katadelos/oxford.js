import {crest,lancet,range,tip} from './collegeGothic.js'
import {court,swithun,streetGate} from '../survey/eastSurvey.js'
import {site} from '../core/site.js'
import {tree} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'
import {run,face,pitch,shell,opening,sash,door,passage,pediment,surface,stack,
  ash,trim,shadow,stone,lead,iron,gilt,cream,pi,sides} from '../districts/central/highSouthStone.js'

// Main gate and tower after the Library of Congress photochroms 2002708030
// and 2002708029, and Oxford History's pre-motor High Street view.
// Each surveyed range uses its own datum. Bearings below are measured
// clockwise from grid east. Local z is out of the principal elevation.
const gothic='#bba584',buff='#d1bc97',smoke='#575451'
function greatTower(){
  // The raster sees the roof at 34–35 m. The crocketed vanes rise above
  // its returns to the college's recorded 144 feet.
  const b=site(0,0,1085.46,343.02,.708),w=9.34
  b.box(0,16.49,0,w,35,w,gothic)
  b.block(0,0,w,w)
  for(const y of [.37,10.55,17.55,24.57,33.14,33.57]){
    b.box(0,y,0,w+.48,.22,w+.48,trim)
    b.box(0,y-.18,0,w+.32,.18,w+.32,shadow)
  }
  b.box(0,34.05,0,w-.2,.19,w-.2,lead)
  for(let j=0;j<4;j++){
    const a=j*pi/2,f=face(b,4.67*Math.sin(a),4.67*Math.cos(a),a)
    for(const y of [5.56,10.98,17.96])lancet(f,0,y,1.82,4.09,2,1.08,j%2!==0)
    for(const k of sides){
      lancet(f,k*2.04,25.19,2.62,6.94,4,1.46,true)
      for(const y of [25.04,33.94])f.box(k*2.04,y,.17,3.05,.18,.61,buff)
    }
    f.box(0,29.62,.21,.47,10.33,.45,ash)
    crest(f,w,34.39,6)
    for(let i=-8;i<=8;i++){
      f.box(i*.47,34.78,.21,.274,.51,.038,smoke)
      f.box(i*.47,33.46,.28,.23,.42,.29,stone)
    }
    tip(f,0,34.45,.12,6.24,.506)
    const x=4.31
    f.cyl(x,17.38,-.36,.881,1.016,36.48,ash,8)
    for(const y of [.46,10.5,17.55,24.57,29.68,33.59,35.44])f.cyl(x,y,-.36,1.019,1.05,.23,trim,8)
    tip(f,x,35.51,-.36,7.52,.89)
    f.cyl(x,43.36,-.36,.017,.032,.96,iron,6)
    f.box(x+.19,43.59,-.36,.41,.22,.051,gilt)
  }
}
function streetRange(){
  const span=range.bind(null,streetGate)
  const main=span(-45.69,3.67,9.53)
  passage(main,6.15,9.63,1.96,2.54,1.76)
  pitch(main,0,9.63,-3.07,9.55,6.15,3.81)
  opening(main,0,7.65,2.93,2.45,4,1)
  pediment(main,0,9.52,9.44,4.13,ash)
  opening(main,0,10.93,1.08,1.54,2,0)
  for(const k of sides){
    main.box(k*2.51,2.63,.36,.74,6.43,1.1,stone)
    tip(main,k*2.51,5.62,.49,2.47,.4)
    main.box(k*2.51,4.38,.99,.51,1.41,.23,shadow)
    main.cyl(k*2.51,4.28,1.14,.091,.221,.89,cream,7)
    main.ball(k*2.51,4.9,1.14,.168,.2,.17,cream)
    for(const y of [.42,3.48,5.59])main.box(k*2.51,y,.46,1.06,.22,1.54,trim)
  }
  for(let j=-3;j<=3;j++)main.box(j*.57,4.96,.29,.37,.71,.29,trim)
  tip(main,0,13.49,.06,1.29,.21)
  const lodge=span(-51.91,3.58,2.94)
  shell(lodge,6.13,6.36,2.64,stone)
  const westEnd=face(lodge,-1.47,-3.06,-pi/2)
  for(const i of [-1,1]){
    opening(westEnd,i*1.32,4.91,1.67,1.94,3)
    opening(westEnd,i*1.32,2.08,1.57,1.73,3)
  }
  westEnd.box(0,3.46,.18,6.19,.18,.44,trim)
  opening(westEnd,0,7.09,1.21,1.29,2,0)
  const gableEnd=face(main,-4.78,-3.1,-pi/2)
  opening(gableEnd,0,10.28,1.21,1.44,2,0)
  for(const y of [2.22,4.91])opening(lodge,0,y,1.58,1.61,2)
  for(const [a,b,n] of [[-40.94,-3.17,11],[6.18,18.3,3]]){
    const w=b-a,p=w/n,s=span((a+b)/2,4.12+(a+b)*.009,w),rear=shell(s,6.2,8.49,3.3,gothic)
    for(const y of [.62,4.37,8.22])s.box(0,y,.08,w,.218,.37,trim)
    for(let i=0;i<n;i++){
      const u=p*(i-(n-1)/2)
      for(const side of [s,rear]){
        opening(side,u,2.42,1.76,1.78,3,1)
        opening(side,u,6.16,1.98,2.04,3,1)
      }
      s.gable(u,8.43,-1.53,3.14,2.72,p-.12,buff,pi/2)
      opening(s,u,9.19,1.09,1.32,2,0)
      for(const k of sides)s.beam(u+k*p/2,8.38,.19,u,11.22,.19,.143,trim)
      tip(s,u,11.1,.125,.84,.137)
      if(i%3===1)stack(s,u+p*.39,11.72,-3.25,3,stone)
    }
  }
  for(const [u,v,w,d,h] of [[14.52,-1.94,7.4,18.37,8.76],[26.03,-3.68,13.11,16.97,8.55],[25,-19.61,17,8.5,10.76]]){
    const b=span(u,v,w)
    shell(b,d,h,3.2)
    for(let i=-1;i<=1;i++)for(const y of [2.42,6.27])opening(b,i*w*.29,y,1.66,1.78,3)
    const end=face(b,w/2,-d*.5,pi/2)
    for(let i=-1;i<=1;i++)for(const y of [2.36,6.17])opening(end,i*d*.28,y,1.47,1.76,2)
    stack(b,1,h+3.41,-d*.42)
  }
  greatTower()
}

function cloister(g){
  const at=court,span=range.bind(null,court)
  // Four returns measured independently. The chapel projects beyond both
  // the lane and the inner arcade. Founder's Tower spans the western walk.
  function wing(f,n,inside=true){
    const rear=shell(f,10.56,8.75,4.37,gothic,smoke)
    for(const side of [f,rear]){
      crest(side,f.w,8.47,Math.ceil(f.w/1.45))
      const w=f.w/n
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*w
        if(side===f&&inside)lancet(side,u,.67,Math.min(3.24,w-.84),2.42,4,.59)
        else opening(side,u,1.97,2.19,2.06,3)
        opening(side,u,6.13,2.03,2.19,3)
        if(side===f&&i>0){
          const x=u-w/2
          side.box(x,4.18,.32,.39,.23,.63,trim)
          side.cyl(x,4.73,.38,.15,.261,.91,stone,6)
          side.ball(x,5.25,.37,.204,.22,.194,buff)
          if(i%3===0)side.ball(x,3.76,.09,.59,3.73,.299,'#566032')
        }
        if(side===f&&i%3===0)stack(side,u+w*.36,13.22,-5.2,2,stone)
      }
      side.box(0,3.87,.13,f.w,.18,.32,trim)
    }
  }
  wing(span(38.58,-68.7,58.42),13)
  wing(span(56.72,-46.63,44.62,-pi/2),10)
  wing(span(19.1,-56.67,23.68,pi/2),5)
  wing(span(19.1,-33.43,12.47,pi/2),3)
  const gate=span(19.1,-42,5.76,pi/2)
  passage(gate,11.11,18.25,1.75,2.61,1.34)
  for(const f of [gate,face(gate,0,-11.11,pi)]){
    crest(f,6.19,18.32,5)
    f.box(0,10.82,.47,3.5,11.96,1.13,stone)
    const oriel=face(f,0,1.04)
    for(let i=0;i<5;i++)opening(oriel,0,6.6+i*2.15,2.91,1.86,5,0)
    for(const k of sides){
      f.cyl(k*2.97,9.75,.04,.89,.89,19.87,stone,8)
      tip(f,k*2.97,19.64,.04,4.32,.74)
      if(f===gate)for(let i=0;i<5;i++)f.ball(k*2.63,3.6+i*3.27,.82,.89,3.5,.44,'#495331')
    }
  }
  // Chapel, antechapel and Hall.
  const chapel=span(19.07,-8.49,35.62)
  const north=shell(chapel,16.14,14.62,2.7,buff,lead)
  for(const f of [chapel,north]){
    crest(f,35.62,14.68,24)
    for(let i=-3;i<=3;i++){
      const x=i*4.86
      lancet(f,x,5.21,3.29,8.36,5,1.57)
      f.box(x-2.43,7,.39,.67,15.41,1,stone)
      tip(f,x-2.43,15.02,.36,3.29,.42)
    }
  }
  const west=span(1.19,-16.53,26.31,-pi/2)
  const screen=face(west,0,0)
  for(const [x,w] of [[-9,4.9],[0,9.44],[9,4.9]])lancet(screen,x,3.43,w,10.39,Math.round(w/1.28),2.81)
  for(const k of sides){
    west.box(k*10.58,6.69,-5.13,5.21,15.79,10.34,buff)
    west.block(k*10.58,-5.13,5.21,10.34)
    west.cyl(k*12.9,8.09,0,.85,.99,17.97,ash,8)
    tip(west,k*12.9,17.02,0,4.52,.83)
  }
  crest(west,26.38,14.71,17)
  const hall=span(51.97,-8.42,30.29)
  const inside=shell(hall,16.2,13.03,3.03,stone,lead)
  for(const f of [hall,inside]){
    crest(f,30.3,13.16,18)
    for(let i=-2;i<=2;i++)lancet(f,i*5.83,4.26,3.7,7.6,5,1.79)
  }
  surface(g,...at(38.12,-46.67),36.97,43.1,.454,.072,'#758440')
  const kitchen=span(74.25,-8.34,13.91)
  shell(kitchen,19.42,10.53,3.77,stone)
  for(let i=-1;i<=1;i++){opening(kitchen,i*4.2,6.46,2.31,2.94);stack(kitchen,i*4,14,-8,3)}
  // Old Grammar Hall and lodging range west of the cloister.
  const grammar=span(-11.55,-51.08,10.25)
  shell(span(-16.675,-64.28,26.4,-pi/2),10.25,10.64,5.07,stone)
  for(const [y,n] of [[1.67,2],[5.43,3],[9.32,2],[12.46,1]])opening(grammar,0,y,n*.65,1.81,n)
  grammar.box(4.16,6.04,.1,2.28,13.44,2.06,stone)
  crest(face(grammar,4.16,1.11),2.26,12.95,3)
  const rooms=span(.52,-51.16,14.18)
  shell(rooms,13.64,9.07,3.47)
  for(let i=-1;i<=1;i++)for(const h of [2.51,6.52])sash(rooms,i*4.31,h,1.62,2.46)
  const annex=span(-29.13,-43.44,10.44)
  shell(annex,13,8.46,4.03,stone);door(annex,0)
  for(const k of sides)opening(annex,k*3,4.92,1.86,1.89)
  // New Building. Five central bays, end pavilions and an open loggia.
  const n=span(28,-141.12,96.56)
  const back=face(n,0,-3.5)
  back.w=n.w
  shell(back,9.31,14.75,2.25,'#ceb68e',lead)
  n.box(0,10.11,-1.78,n.w,9.24,3.56,'#d5b98c')
  for(let i=-13;i<=13;i++){
    const x=i*3.52
    for(const h of [7.41,12.11])sash(n,x,h,1.58,2.82)
    sash(back,x,2.76,1.55,2.71)
    n.cyl(x,2.54,-.28,.293,.43,5.94,ash,10)
    n.obstacle(x,-.28,.68,.68)
    for(const y of [.27,5.06])n.box(x,y,-.29,1.01,.32,1.01,trim)
    if(i%4===0)stack(n,x,17.42,-7.73,2)
  }
  for(const y of [5.33,9.65,14.86])n.box(0,y,0,n.w+.21,.37,.75,trim)
  for(const k of sides){
    const p=face(n,k*39.64,.82)
    p.w=17.43;shell(p,4.43,15.12,1.91,buff,lead)
    for(let i=-1;i<=1;i++)for(const y of [2.67,7.44,12.02])sash(p,i*4.1,y,1.64,2.68)
  }
  pediment(n,0,15.07,18.21,3.24,buff)
}

function swithuns(g){
  // In 1897 the west side is still open to the school and its yard.
  const at=swithun,span=range.bind(null,swithun)
  function rooms(f,n,d=10.14){
    const rear=shell(f,d,9.36,4.38,'#c4a880')
    for(const side of [f,rear])for(let i=0;i<n;i++){
      const w=f.w/n,x=(i+.5-n/2)*w
      side.gable(x,9.26,-1.75,3.52,4.1,w+.04,ash,pi/2)
      for(const k of sides)side.beam(x+k*w/2,9.2,.17,x,13.49,.17,.17,trim)
      opening(side,x,11.03,1.79,1.66,3,0)
      opening(side,x,6.9,2.63,2.21,4)
      opening(side,x,2.53,2.44,2.02,4)
      if(side===f&&i%2===0)stack(side,x+w*.43,13.92,-d*.52,3,stone)
    }
  }
  rooms(span(30.14,.42,54.93),11)
  rooms(span(12.37,-19.29,19.92,pi/2),4)
  rooms(span(12.37,-55.79,30.51,pi/2),6)
  rooms(span(-11.18,-68.51,47.39),8,9.72)
  const gate=span(12.37,-34.82,11.55,pi/2)
  passage(gate,10.14,10.52,1.63,2.49,1.24)
  pitch(gate,0,10.5,-5.07,11.58,10.14,4.7)
  for(const k of sides){
    gate.box(k*4.23,8.11,.06,2.25,17.99,3.22,stone)
    crest(face(gate,k*4.23,1.67),2.32,16.96,3)
    opening(gate,k*4.23,13.28,1,1.6,2)
  }
  opening(gate,0,7.89,3.41,3.26,5,2)
  surface(g,...at(-10,-43.41),21.76,40.25,.314,.067,'#728045')

}
export function magdalenCollege(g){
  streetRange();cloister(g);swithuns(g)
  // Low coped wall with intermittent piers and a clipped hedge, as
  // seen in the view from west of the chapel. Leave the lodge opening.
  for(const line of [[991.38,278.98,1018.45,292.15],[1018.45,292.15,1039.03,307.82]]){
    const f=run(...line),n=Math.round(f.w/4.21)
    f.box(0,.19,0,f.w,1.19,.52,stone)
    f.box(0,.82,0,f.w,.15,.67,trim)
    f.box(0,1.19,-.65,f.w,1.67,.77,'#3d512a')
    f.obstacle(0,-.33,f.w,1.15)
    for(let i=0;i<=n;i++){
      const x=f.w*(i/n-.5)
      f.box(x,.58,0,.69,2.02,.79,buff)
      f.box(x,1.6,0,.78,.18,.94,trim)
      f.gable(x,1.69,0,.71,.28,.77,ash)
      f.box(x,1.18,.024,.39,.31,.85,shadow)
    }
    for(const y of [1.14,1.45])f.box(0,y,0,f.w,.052,.052,iron)
  }
  // Widely spaced trees of the Grove, leaving the long walk and lawns clear.
  for(let i=0;i<102;i++){
    const x=979+((i*73.7)%186),z=4+((i*i*7.89+i*53.9)%188)
    if(z<.39*(x-985)-14||z>130&&x<1005||z>164&&x>1091||z>144&&z>.49*(x-1100)+170)continue
    tree(g,...world(x,z),11.1+(i*7.4)%10)
  }
}
