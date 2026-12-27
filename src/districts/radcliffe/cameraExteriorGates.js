import {pi,sides} from '../../architecture/range.js'
import {stonework,iron,stone,soffit} from './cameraExteriorStone.js'

// Gibbs, VIII. Twenty panels between the stiles, a double scroll frieze
// below the fan, and the shorter tier of bars at the foot. The 1863
// glazing is set behind the forge work (depth inferred from POX0119058
// and M. A. Sullivan's close view of the gate beside the stair, 2003).
// Gilt tips and the small sun in the fan survive on the east gate
// (r9LWSl_mgqmSoa2LTF1S6Q, 2024). Extent of gilding in 1905 uncertain.
const gilt='#c59c50',pitch=.13
export function gate(f){
  const s=stonework(f,185),z=14.59
  s.block(stone,-1.37,1.37,-.2,.32,14.385,15.08)
  s.block(soffit,-1.38,1.38,-.2,.177,15.08,15.34)
  for(let j=-10;j<=10;j++){
    const x=pitch*j,d=j===0||Math.abs(j)===10?.031:.014
    s.block(iron,x-d,x+d,.32,4,z-.026,z+.022)
  }
  for(const y of [.395,.59,1.64,1.838,3.69,3.915,3.996])
    s.block(iron,-1.36,1.36,y-.025,y+.025,z-.034,z+.041)
  for(const k of sides)s.block(iron,k*1.333-.037,k*1.333+.037,.3,4,14.44,z+.02)
  for(const r of [.22,.36,.458,.736,.894,1.301,1.367]){
    const t=r>1.35?.064:.022
    s.arch(iron,4,[[r-t,z-.045],[r-t,z+.03],[r,z+.03],[r,z-.045]],24)
  }
  for(let i=0;i<11;i++){
    const a=(i-5)*pi/11
    const pt=(u,r)=>[u*Math.cos(a)+r*Math.sin(a),4+r*Math.cos(a)-u*Math.sin(a),z+.042]
    s.plane(gilt,pt(0,.092),pt(.021,.166),pt(0,.211),pt(-.021,.166))
  }
  const a=pi/16
  for(let j=-8;j<8;j++){
    const point=(u,r,t)=>[u*Math.cos(t)+r*Math.sin(t),4+r*Math.cos(t)-u*Math.sin(t),z+.028]
    const fan=(u,r)=>point(u,r,(j+.5)*a),bar=(u,r)=>point(u,r,j*a)
    for(const k of sides){
      const p=bar(k*.016,.36),q=bar(k*.016,1.32)
      s.plane(iron,p,q,[q[0],q[1],z-.019],[p[0],p[1],z-.019])
    }
    s.plane(iron,bar(-.016,.36),bar(-.016,1.32),bar(.016,1.32),bar(.016,.36))
    s.plane(gilt,fan(0,.738),fan(.033,.796),fan(0,.875),fan(-.033,.796))
  }
  scrollwork(stonework(f,48),z)
}

function scrollwork(s,z){
  // Opposed half-scrolls share a stem. Like the points they stand
  // proud of the main bars, with daylight all round each eye.
  function curl(point,w){
    s.strip(iron,9,t=>{
      const a=1.84*pi*t,r=w*(1-.76*t)
      const edge=d=>point((r+d)*Math.cos(a),(r+d)*Math.sin(a))
      return [edge(-.009),edge(.009)]
    })
  }
  for(let j=-10;j<10;j++){
    const x=(j+.5)*pitch
    for(const y of [1.74,3.8]){
      s.face(iron,x-.009,x+.009,y-.067,y+.067,z+.032)
      for(const k of sides)for(const d of sides)
        curl((u,v)=>[x+d*(.029-u),y+k*(v+.054),z+.032],.029)
    }
    for(const [y,d] of [[.6,1],[1.635,-1],[1.847,1],[3.676,-1]]){
      const pt=(u,v)=>[x+u,y+d*v,z+.05]
      s.plane(gilt,pt(-.032,.044),pt(0,0),pt(.032,.044),pt(0,.10))
    }
  }
  for(let j=0;j<16;j++){
    const a=(j-7.5)*pi/16
    const point=(u,r)=>[u*Math.cos(a)+r*Math.sin(a),4+r*Math.cos(a)-u*Math.sin(a),z+.037]
    for(const k of sides){
      curl((u,v)=>point(k*(.051-u),1.199+v),.05)
      s.strip(iron,4,t=>[-.009,.009].map(d=>point(d+k*.1*t*(1-t),.88+.32*t)))
    }
    curl((u,v)=>point(.049-u,.656+v),.05)
  }
  for(let j=0;j<10;j++){
    const a=(j-4.5)*pi/10
    s.strip(iron,9,t=>[.042,.063].map(r=>{
      const u=r*Math.cos(t*2*pi),v=.282+r*Math.sin(t*2*pi)
      return [u*Math.cos(a)+v*Math.sin(a),4+v*Math.cos(a)-u*Math.sin(a),z+.037]
    }))
  }
}
