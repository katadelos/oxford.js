import * as T from 'three'
import {face,pi,sides,iron} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'

export const rubble='#bcaf96',ashlar='#cbbc9f',weather='#96866d',edge='#d6c9ae'
const quoin='#b8a78a',stoneSlates='#766c5f',ridge='#99866a'

// Each order follows the same pair of arcs as the opening. Measure up
// from the impost, with a steeper lower curve for the wider door heads.
export function order(f,x,y,r,rise,z,w,c,n=8){
  for(const k of sides)for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n
    f.beam(x+k*r*(1-t*t),y+t*rise,z,x+k*r*(1-u*u),y+u*rise,z,w,c)
  }
}

// Make the soffit a continuous surface, leaving the opening passable.
export function archHead(f,r,half,spring,rise,top,depth){
  const shape=new T.Shape()
  shape.moveTo(-half,top)
  shape.lineTo(-half,spring)
  for(let i=0;i<=20;i++){
    const t=i/10-1
    shape.lineTo(r*t*(2-Math.abs(t)),spring+(1-Math.abs(t))*rise)
  }
  shape.lineTo(half,spring)
  shape.lineTo(half,top)
  shape.closePath()
  const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:ashlar}))
  mesh.position.z=-depth
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}

// Garlick, Geograph 4484235, and Hitchborne, 3687828. Long lights
// with cusped heads, alternate upper mullions and lozenge panes. The
// harp-shaped belfry louvres instead use a single central mullion.
export function window(f,x,sill,width,height,count,inside=false,bells=false){
  const r=width/2,rise=Math.min(width*.55,height*.405),y=sill+height-rise
  const glow=inside?'#c4c7b4':bells?'#2f2c27':'#3c4647'
  const stone=inside?edge:ashlar,span=width/count
  f.box(x,(sill+y)/2,.014,width,y-sill,.048,glow)
  for(let i=0;i<10;i++){
    const t=(i+.5)/10
    f.box(x,y+rise*t,.014,width*(1-t*t),rise/10+.01,.048,glow)
  }
  for(const k of sides){
    f.box(x+k*(r+.073),(sill+y)/2,.073,.201,y-sill+.12,.162,stone)
    f.box(x+k*(r-.01),(sill+y)/2,.122,.067,y-sill,.064,weather)
  }
  f.box(x,sill-.082,.092,width+.427,.177,.273,stone,0,0,.13)
  order(f,x,y,r+.073,rise+.087,.082,.18,stone)
  order(f,x,y,r-.01,rise,.133,.062,weather)
  const impost=y-span*.39
  for(let i=0;i<count;i++){
    const u=x-r+i*span,v=u+span/2
    if(i){
      const h=y-sill+rise*Math.sqrt(1-Math.abs(u-x)/r)
      f.box(u,sill+h/2,.106,.11,h,.153,stone)
      f.box(u,sill+h/2,.19,.046,h,.034,edge)
    }
    if(!bells){
      const h=impost-sill
      for(let j=1;j<=3;j++)f.box(v,sill+h*j/4,.061,span,.029,.044,iron)
      const rows=Math.round(h/.37)
      for(let j=0;j<rows;j++)for(const k of sides){
        const t=sill+h*j/rows
        f.beam(v-k*span*.46,t,.049,v+k*span*.46,t+h/rows,.049,.015,'#60594a')
      }
    }else for(let j=0;j<7;j++)
      f.box(v,sill+(impost-sill)*(j+.6)/7,.085,span*.88,.079,.16,'#65594a',0,0,.48)
    const head=impost+span*.49
    order(f,v,impost,span*.485,span*.49,.119,.088,stone,4)
    for(const k of sides)f.beam(v+k*span*.41,impost,.123,v+k*span*.284,impost+span*.19,.123,.067,stone)
    const top=y+rise*Math.sqrt(Math.max(0,1-Math.abs(v-x)/r))
    if(!bells&&top>head+.1)f.box(v,(top+head)/2,.111,.063,top-head,.106,stone)
  }
  if(bells){
    f.cyl(x,y+rise*.545,.102,.218,.218,.092,stone,12,0,pi/2)
    f.cyl(x,y+rise*.545,.156,.153,.153,.044,glow,10,0,pi/2)
  }
}

export function buttress(f,x,h){
  for(const [base,top,d] of [[-1.4,1.02,.87],[1.02,h*.67,.723],[h*.67,h,.53]]){
    masonry(f,x,(top+base)/2,d/2,.74,top-base,d,rubble)
    f.box(x,top+.04,d/2,.803,.193,d+.089,quoin,0,0,.31)
  }
  f.obstacle(x,.43,.75,.86)
}

// Local x runs down the arm of the cross, away from the tower.
// The end gable rises through the roof at the verge. Graduated
// stone courses become narrower towards the ridge.
export function roof(f,len,w,eaves,rise,bays,porch=false){
  const slope=Math.atan2(2*rise,w),run=Math.hypot(w/2,rise)
  const g=face(f,len,0,pi/2)
  g.gable(0,eaves,-.198,.429,rise,w,rubble,pi/2)
  for(const k of sides){
    f.box(len/2,eaves+rise/2,k*w/4,len+.12,.157,run+.24,stoneSlates,0,0,k*slope)
    f.box(len/2,eaves+rise/2-.166,k*w/4,len,.132,run,porch?'#6e5941':'#cec4ad',0,0,k*slope)
    const n=porch?10:24
    for(let i=1;i<n;i++){
      const t=(i/n)**1.23
      f.box(len/2,eaves+rise*(1-t)+.112,k*w*t/2,len+.111,.049,.075,
        i%4?'#665e54':'#817363',0,0,k*slope)
    }
    g.beam(0,eaves+rise+.146,.01,k*(w/2+.066),eaves+.023,.01,.206,ashlar)
    f.box(len/2,eaves-.045,k*(w/2+.089),len+.16,.103,.176,weather)
    f.box(len/2,eaves-.146,k*(w/2-.455),len,.192,.176,'#655039')
    // Braced collars within the nave, choir, transepts and porch.
    for(let j=0;j<bays;j++){
      const x=(j+.22)*len/bays
      f.beam(x,eaves-.38,k*(w/2-.41),x,eaves+rise-.34,0,.137,'#614732')
      f.beam(x,eaves-.63,k*(w/2-.51),x,eaves+rise*.478,k*w*.155,.123,'#614732')
      if(k>0)f.box(x,eaves+rise*.478,0,.14,.138,w*.458,'#604732')
    }
  }
  f.box(len/2,eaves+rise+.08,0,len+.225,.183,.237,ridge)
  f.box(len/2,eaves+rise-.337,0,len,.19,.193,'#543f30')
}
