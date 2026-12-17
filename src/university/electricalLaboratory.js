import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {face,door,opening,pitch,pi,sides} from '../districts/central/highSouthStone.js'

// Jackson's Electrical Laboratory (1910), before the new Clarendon
// and the low range on the 1939 OS. Insall, Townsend Building, pls.
// 2.7–8, 2.10–14. West photograph OHC POX005831, 29 June 1910,
// OHC plan 1424 (1908). The Builder, 8 May 1909. Earth 414,-555,
// EA 1 m ridge survey. Roof vents and court finishes interpreted.
export function electricalLaboratory(s){
  const f=placed(s.level(390,-556),389.1,-556.46,.342-pi/2,0)
  const brick='#994c38',ash='#c6af8e',pale='#eedbb5',roof='#66595a',pane='#354346'
  function body(a,w,d,h,r){
    masonry(a,0,h/2+1.49,0,w,h-3,d,brick,0,'brick')
    masonry(a,0,1.01,0,w+.08,4.19,d+.08,ash,0,'ashlar')
    a.block(0,0,w,d)
    for(const y of [.46,3.24,8.74,h-.28,h]){
      a.box(0,y,0,w+.45,.206,d+.45,pale)
    }
    pitch(a,0,h,0,w,d,r,roof,brick)
  }
  function lights(a,x,y,w,h,n=2){
    opening(a,x,y,w,h,n,2,pale)
    a.box(x,y+h/2+.16,.171,w+.44,.154,.382,ash)
  }
  function segment(a,x,y,r){
    for(let i=-5;i<5;i++){
      const v=j=>y+.28*(1-j*j/25)
      a.beam(x+i*r/5,v(i),.237,x+(i+1)*r/5,v(i+1),.237,.147,pale)
    }
  }
  function pediment(a,w,h,r){
    a.gable(0,h,.18,.47,r,w,ash,pi/2)
    a.box(0,h,.34,w+.24,.19,.47,pale)
    for(const k of sides)a.beam(k*(w/2+.11),h,.41,0,h+r,.41,.206,pale)
  }
  function disc(a,x,y,z,r){
    a.cyl(x,y,z,r,r,.16,pale,16,0,pi/2)
    a.cyl(x,y,z+.112,r*.71,r*.71,.114,pane,16,0,pi/2)
  }
  for(const k of sides){
    const d=k<0?31.06:19.47,w=k<0?9.12:7.15
    const wing=face(f,k*(13.63-w/2),-d/2,k*pi/2)
    body(wing,d,w,11.72,2.93)
    const facade=face(wing,0,w/2)
    const n=k<0?9:6
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*d/n
      lights(facade,x,1.82,1.42,1.98)
      lights(facade,x,5.97,1.54,3.61)
      lights(facade,x,10.27,1.47,1.81)
      segment(facade,x,8.04,.997)
      if(j!==n-1)disc(facade,x+d/(2*n),10.29,.149,.48)
      if(j%3===1){
        facade.gable(x,12.09,-1.61,1.69,1.21,1.22,roof,pi/2)
        opening(face(facade,x,-.78),0,12.41,.57,.68,2,0,pale)
      }
    }
    const end=face(f,k*(13.63-w/2),-d,pi)
    for(const j of sides)for(const y of [1.84,5.96,10.16])lights(end,j*w/4,y,1.49,y===5.96?3.41:1.66)
    const g=face(f,k*9.99,0)
    for(const j of sides){
      const x=j*3.08
      for(let i=0;i<16;i++)g.box(x,.28+i*.734,.121,i%2?.75:.99,.681,.312,ash)
      g.box(x,11.58,.24,1.01,.25,.47,pale)
    }
    for(let j=-1;j<=1;j++){
      for(const y of [1.84,6.04,10.24])lights(g,j*1.42,y,j?.87:1.34,y===6.04?3.13:1.81,j?1:2)
    }
    segment(g,0,7.92,1.06)
    pediment(g,5.57,11.79,1.36)
    disc(g,0,12.21,.49,.33)
  }
  body(face(f,.985,-7.23),11.01,9.6,11.74,2.84)
  body(face(f,.985,-18.01),11.01,11.96,8.73,2.66)
  const front=face(f,0,-2.43)
  const port=face(front,0,.71)
  masonry(port,0,4.43,-.43,6.42,9.19,.93,ash,0,'ashlar')
  port.block(0,-.43,6.42,.93)
  door(port,0,1.58,2.61,'#59402e')
  for(let i=0;i<3;i++)port.box(0,.036+i*.104,1.21-.35*i,3.57,.186,.43,ash)
  for(const k of sides){
    for(const y of [1.82,5.93,10.23])lights(front,k*4.06,y,1.47,y===5.93?2.53:1.69)
    port.box(k*2.87,5.98,.13,.38,5.51,.27,pale)
    disc(port,k*1.93,7.09,.208,.69)
    lights(port,k*1.93,4.45,.82,1.43,1)
    for(let i=0;i<6;i++)port.box(k*2, .27+i*.527,.163,2.28,.474,.228,ash)
    port.box(k*.87,6.12,.16,.32,5.68,.411,pale)
  }
  pediment(port,6.74,8.84,1.26)
  lights(face(port,0,.49),0,7.14,1.16,3.42)
  disc(port,0,8.89,.59,.776)
  lights(port,0,4.46,.86,1.36)
}
