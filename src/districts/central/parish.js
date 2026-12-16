// Tyler, Oxoniensia 66, fig. 10 shows the three east gables, stone boundary
// and ironwork c.1875. The adjoining plot predates Cobb's 1899 replacement.
export function parishFront(s,range){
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
  function gable(x,z,w,depth,eaves,rise,n){
    const f=range(x,z,x+w*.106,z+w,-1,depth,eaves,ash)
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
  gable(378.2,488.5,5.6,9,8.53,3.37,3)
  gable(381.24,494.22,7.6,6.82,10.23,4.29,5)
  gable(378.94,502.27,6.82,30.7,9.41,3.91,4)
  const aisle=range(349,512.44,379.68,509.1,1,.46,9.4,ash)
  for(let j=-2;j<=2;j++){
    const u=j*5.98
    aisle.sash(u,4.34,2.57,4.32,3)
    aisle.arch(u,6.5,1.31,.33,trim)
    aisle.b(u-2.92,3.92,.43,.72,7.84,1.07,base)
    aisle.b(u-2.92,7.89,.41,.82,.18,1.26,trim,.47)
  }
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
  rail(345,516,379,512.87)
  rail(379,512.87,385,510.5)
  rail(385,510.5,383,488)
  rail(383,488,372,488.7)
  for(const [x,z] of [[381,504],[382.8,508],[381,490.4],[376,491.5],[370,511.4],[359,513.3]]){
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
