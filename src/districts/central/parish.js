import {tree} from '../../landscape/trees.js'

// Tyler, Oxoniensia 66, fig. 10 shows the three east gables, stone boundary
// and ironwork c.1875. The adjoining plot predates Cobb's 1899 replacement.
export function parishFront(s,range,face){
  const ash='#c9b895',trim='#e0d1ae',base='#b09b7d',glass='#38464b',iron='#333633'
  const pi=Math.PI
  function traceried(f,w,n,y,h){
    const spring=y+h-.66*w
    const point=t=>w*.5*(1-.46*t-.54*t*t)
    f.b(0,(spring+y)/2,.08,w,spring-y,.15,glass)
    for(let j=0;j<24;j++){
      const t=(j+.5)/24
      f.b(0,spring+t*w*.66,.08,2*point(t),w*.66/24+.01,.15,glass)
    }
    for(const d of [-1,1]){
      for(let j=0;j<10;j++){
        const a=j/10,b=a+.1
        f.line(d*point(a),spring+a*w*.66,d*point(b),spring+b*w*.66,.24,.18,trim)
        f.line(d*(point(a)+.19),spring+a*w*.66+.03,d*(point(b)+.19),spring+b*w*.66+.03,.22,.115,base)
      }
      f.column(d*(w/2+.09),(y+spring)/2,.19,.128,.156,spring-y,trim)
    }
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5),r=w/(2*n)
      for(let i=0;i<8;i++){
        const a=pi*i/8,b=pi*(i+1)/8
        f.line(u+r*Math.cos(a),spring+r*Math.sin(a),u+r*Math.cos(b),spring+r*Math.sin(b),.24,.105,trim)
      }
      f.b(u,(y+spring)/2,.177,.029,spring-y,.026,base)
      if(j>0)f.b(u-r,(y+spring)/2,.23,.119,spring-y,.161,trim)
    }
    for(let i=0;i<15;i++){
      const a=i*2*pi/15,b=a+2*pi/15
      f.line(.148*w*Math.cos(a),spring+w*(.337+.148*Math.sin(a)),.148*w*Math.cos(b),spring+w*(.337+.148*Math.sin(b)),.261,.107,trim)
    }
    for(let t=y+.72;t<spring;t+=.73)f.b(0,t,.18,w,.035,.053,iron)
    f.b(0,y-.11,.21,w+.59,.23,.48,trim)
  }
  // Church Heritage Record 627213. The three ridges are independently
  // visible on the EA surface model (about 10, 12 and 11 m above grade).
  // Omit the 1961 wraparound building and the recent glass vestibule.
  const church=s.level(357,501)
  function gable(x,z,w,depth,eaves,rise,n){
    const f=range(x,z,x,z+w,-1,depth,eaves,ash,0,iron,0,church)
    f.gable(eaves,rise)
    for(const d of [-1,1]){
      f.line(w*d/2,eaves,0,eaves+rise,.18,.25,trim)
      for(let j=0;j<3;j++){
        const height=eaves*(.98-.315*j)
        f.b(d*(w*.5-.4),height/2,.33+j*.31,.79,height,.65,base)
        f.b(d*(w*.5-.4),height,.38+j*.31,.89,.2,.79,trim,.56)
      }
    }
    f.b(0,.67,.14,w,.31,.63,trim)
    f.b(0,eaves+rise+.48,.17,.13,1.11,.16,trim)
    f.b(0,eaves+rise+.69,.17,.77,.14,.16,trim)
    traceried(f,w*.612,n,2.07,eaves-1.14)
  }
  gable(375.35,490.98,5.96,30.74,7.07,3.21,3)
  gable(378.53,496.94,7.14,10.64,7.39,3.27,5)
  gable(375.36,504.08,6.4,30.75,7.58,3.51,4)
  range(345.31,504.08,367.9,504.08,1,7.14,8.07,ash,4.04,'#575455',0,church)
  range(338.42,492.04,344.61,492.04,-1,4.94,4.33,ash,1.77)
  // Five nave bays, with the porch to the west, then the two shorter
  // chancel aisle bays to the east.
  for(const d of [-1,1]){
    const z=d>0?510.48:490.98,h=d>0?7.58:7.07
    const aisle=face(344.61,z,375.36,z,d,church)
    aisle.b(0,.56,.09,30.75,.27,.51,trim)
    aisle.b(0,h-.21,.09,30.75,.27,.52,trim)
    for(let i=0;i<7;i++){
      const x=344.61+(i<5?i*4.54:22.7+(i-5)*4.02)
      const w=i<5?4.54:4.02
      const bay=face(x,z,x+w,z,d,church)
      if(i===0&&d>0)continue
      traceried(bay,i<5?2.51:1.84,i<5?3:2,1.95,h-2.71)
      for(let j=0;j<3;j++){
        const H=h*(.91-j*.29)
        bay.b(-d*w/2,H/2,.21+j*.26,.61,H,.48,base)
        bay.b(-d*w/2,H,.25+j*.26,.74,.19,.63,trim,.53)
      }
    }
  }
  const porch=range(344.58,513.04,348.77,513.04,1,2.56,3.53,ash,0,iron,0,church)
  porch.gable(3.53,2.02)
  porch.b(0,1.29,.1,2.1,2.61,.19,'#403328')
  porch.arch(0,2.55,1.05,.38,trim)
  for(const d of [-1,1]){
    porch.line(d*2.11,3.49,0,5.52,.19,.2,trim)
    porch.b(d*1.1,1.27,.27,.24,2.54,.36,trim)
    porch.b(d*.59,1.32,.25,.85,.095,.09,iron)
  }
  // Christopher's 1873 tower, with clasping buttresses and projecting
  // stair. EA DSM peak at E451342 N205999. Pinnacle height inferred.
  const x=342.82,z=500.51,r=3.23
  church.box(x,7.84,z,2*r,18.04,2*r,ash)
  church.block(x,z,2*r,2*r)
  for(const y of [.67,5.66,11.22,15.92,16.85])church.box(x,y,z,7.09,.28,7.09,trim)
  for(const d of [-1,1]){
    const west=face(x+d*r,z-r,x+d*r,z+r,-d,church)
    const side=face(x-r,z+d*r,x+r,z+d*r,d,church)
    for(const f of [west,side]){
      traceried(f,1.95,2,12.06,3.62)
      for(let j=0;j<8;j++)f.b(0,12.21+j*.254,.185,1.85,.078,.049,iron)
      f.b(0,8.67,.075,.32,1.42,.19,glass)
      for(let j=-4;j<=4;j++)f.b(j*.72,16.41,.13,.35,.47,.22,base)
      for(const k of [-1,1]){
        for(let i=0;i<3;i++){
          const H=15.98-i*5.04
          f.b(k*2.88,H/2,.25+i*.24,.74,H,.53,base)
          f.b(k*2.88,H,.28+i*.24,.84,.19,.6,trim,.51)
        }
        f.line(k*.91,17,0,19.86,-.26,.21,trim)
        f.line(k*.47,17,0,18.85,-.25,.2,iron)
      }
    }
    for(const k of [-1,1]){
      church.cyl(x+3*d,17.58,z+3*k,.035,.43,1.72,trim,4)
      church.cyl(x+3*d,16.88,z+3*k,.46,.52,.19,base,8)
    }
  }
  church.cyl(343.69,5.51,504.16,1.06,1.06,11.6,base,8)
  church.block(343.69,504.16,1.96,1.96)
  church.cyl(343.69,12.15,504.16,.07,1.26,1.85,'#56575b',8)
  church.cyl(x,23.69,z,.068,3.48,13.66,'#656469',8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    church.beam(x+3.47*Math.cos(a),16.9,z+3.47*Math.sin(a),x,30.52,z,.083,base)
  }
  church.cyl(x,30.8,z,.038,.069,1.97,iron)
  church.box(x,31.21,z,1.02,.096,.11,iron)
  function rail(x,z,X,Z){
    const f=range(x,z,X,Z,1,.4,.69,base)
    f.b(0,.74,-.17,f.w,.113,.52,trim)
    for(const y of [.98,1.8])f.b(0,y,-.18,f.w,.043,.049,iron)
    const count=Math.ceil(f.w/.159)
    for(let j=0;j<count;j++){
      const u=f.w*((j+.5)/count-.5)
      f.b(u,1.37,-.18,.031,1.23,.032,iron)
      if(j%12===0)f.column(u,1.42,-.18,.066,.066,1.34,iron)
    }
  }
  rail(333.42,513.75,343.32,514.99)
  rail(350.05,515.31,379,513.13)
  rail(333.42,513.75,332.2,503.95)
  rail(332.2,497.3,336.45,490.12)
  rail(336.45,490.12,372,488.7)
  tree(s,380.24,510.35,9.17)
  tree(s,336.24,510.17,6.21)
  rail(379,513.13,385,510.5)
  rail(385,510.5,383,488)
  rail(383,488,372,488.7)
  for(const [x,z] of [[381,504],[382.8,508],[381,490.4],[378.2,491.5],[370,511.4],[359,512.67]]){
    s.box(x,.58,z,.21,1.16,.69,base)
    s.cyl(x,1.13,z,.345,.345,.21,base,16,pi/2)
    s.box(x,.12,z,.47,.23,.92,ash)
    s.block(x,z,.44,.84)
  }

  // Small houses on the south side of Pembroke Street. Elevations are
  // interpretive where the street widening removed the original fronts.
  const plots=[330,335.9,341.1,346.3,351.7,357.1,362.8,369.5,375.4,380.68]
  const heights=[8.41,9.26,10.35,10.04,9.93,10.37,9.21,8.49,8.93]
  for(let j=0;j<heights.length;j++){
    const x=plots[j],X=plots[j+1],h=heights[j],z=476.23+.067*(x-330)
    const f=range(x,z,X,z+.067*(X-x),-1,8.41,h,[ash,'#a5684f','#d5c5a6','#c2ad8f'][j%4],2.94)
    const face=range(x-.56,z+8.4,X-.56,z+8.4+.067*(X-x),1,.14,h,ash)
    for(const g of [f,face]){
      g.b(0,h-.25,.14,g.w,.22,.45,trim)
      for(const k of [-1,1]){
        g.sash(k*g.w*.236,4.77,1.14,1.82)
        g.sash(k*g.w*.236,h-1.42,1.08,1.41)
      }
      g.sash(1.01,1.77,1.76,1.85,3)
      g.b(-1.09,1.31,.11,1.22,2.62,.23,'#42372a')
      for(const y of [.67,1.78])g.b(-1.09,y,.24,.85,.82,.09,'#5b4835')
      g.b(-1.09,2.7,.18,1.62,.14,.57,trim)
      if(j===7||j===8)g.peak(0,h-.02,g.w,2.63,ash)
    }
    f.b(f.w*.42,h+2.3,-4.29,.77,3.34,1.21,'#a06b56')
    f.b(f.w*.42,h+4.02,-4.29,.96,.22,1.44,base)
  }
  const front=range(380.66,479.64,382.59,488.07,-1,2.68,8.95,ash,1.66)
  for(const d of [-1,1]){
    const u=d*2.08
    front.peak(u,8.89,4.25,2.63,ash)
    front.sash(u,9.67,.89,1.02)
    for(const y of [4.5,7.05])front.sash(u,y,2.32,1.82,3)
    front.b(u,1.73,.12,4.16,3.44,.25,d<0?'#38463f':'#68453a')
    front.sash(u,1.68,3.47,2.21,5,base,.24)
    front.b(u,3.4,.29,4.23,.15,.63,trim)
  }
}
