// Inferred service fittings. Work back from the dismantling joints:
// two faces, a fibre washer and room for a spanner at both ends.
// Tube axes X, Y, Z are local to the machine carrying the joint.
import {placed} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {sweep,samples,revolve} from '../../architecture/geometry/surfaces.js'
import {pi,sides} from '../../architecture/range.js'
import {bottleGlass} from '../../architecture/plateGlass.js'

const {sin,cos,hypot}=Math,tau=2*pi,half=pi/2
const iron=material('iron','#404543'),steel=material('iron','#919187')
const brass=material('brass','#d09a54'),bronze=material('brass','#ac6834')
const green=material('paint','#344e44'),cream=material('paint','#e1d8ae')
const leather=material('wood','#603f2d')
const bore=samples(14,t=>[sin(t*tau),cos(t*tau)],true)

function spindle(f,x,y,z,axis){
  if(axis==='x')return (u,v,d,r,h,colour,n=16)=>f.cyl(x+d,y+u,z+v,r,r,h,colour,n,half)
  if(axis==='z')return (u,v,d,r,h,colour,n=16)=>f.cyl(x+u,y+v,z+d,r,r,h,colour,n,0,half)
  return (u,v,d,r,h,colour,n=16)=>f.cyl(x+u,y+d,z+v,r,r,h,colour,n)
}

export function union(f,x,y,z,axis,r){
  const c=spindle(f,x,y,z,axis)
  c(0,0,0,r*1.56,r*.12,leather)
  for(const k of sides){
    c(0,0,k*r*.24,r*1.82,r*.388,iron,20)
    c(0,0,k*r*.507,r*1.302,r*.218,bronze)
    c(0,0,k*r*.668,r*1.147,r*.157,brass)
  }
  const n=r>.05?6:4
  for(let i=0;i<n;i++){
    const a=tau*(i+.5)/n,u=r*1.508*sin(a),v=r*1.508*cos(a)
    c(u,v,0,r*.101,r*1.39,steel,8)
    for(const k of sides)c(u,v,k*r*.529,r*.194,r*.212,brass,6)
  }
}

export function socket(f,x,y,z,axis,r){
  const c=spindle(f,x,y,z,axis)
  c(0,0,0,r*1.36,r*1.43,bronze,8)
  for(const k of sides){
    c(0,0,k*r*.753,r*1.239,r*.219,brass)
    c(0,0,k*r*.953,r*1.093,r*.181,steel)
  }
}

const towards=(a,b,d)=>a.map((v,i)=>v+(b[i]-v)*d)
const length=(a,b)=>hypot(...a.map((v,i)=>v-b[i]))
// Long runs use a loose flange and the short returns have drawn bends.
// Use the same two tangent points for the arc and both straight pieces.
// On the refrigerator each fitting has just half a tube pitch to turn.
export function tube(f,points,r,metal){
  const path=[points[0]]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],c=points[i+1]
    const d=length(a,b),axis=a[0]!==b[0]?'x':a[1]!==b[1]?'y':'z'
    if(r>=.03&&d>1.21&&a.filter((v,j)=>b[j]===v).length===2){
      const n=Math.ceil(d/3.3)
      for(let j=0;j<n;j++){
        const p=towards(a,b,(j+.5)/n)
        if(r>=.044)union(f,...p,axis,r)
        else socket(f,...p,axis,r)
      }
    }
    if(!c){path.push(b);break}
    const e=length(b,c),m=Math.min(d*.48,e*.48,r*2.36)
    const start=towards(b,a,m/d),end=towards(b,c,m/e)
    for(let j=0;j<=5;j++){
      const t=half*j/5
      path.push(b.map((v,l)=>v+(1-sin(t))*(start[l]-v)+(1-cos(t))*(end[l]-v)))
    }
  }
  const vertical=path[0][0]===path[1][0]&&path[0][2]===path[1][2]
  sweep(f,metal,path,bore,{up:vertical?[0,0,1]:[0,1,0],closed:true,smooth:true,range:90,scale:()=>r})
}

// Two straps clasp the pipe. The stud takes up on a nut above the saddle.
export function suspender(f,x,y,z,top,r,axis){
  const g=placed(f,x,z,axis==='x'?0:half,y)
  const w=r+.029,h=top-y
  g.cyl(0,0,0,r+.013,r+.013,.057,iron,20,half)
  g.box(0,h-.025,0,.167,.05,w*2+.139,green)
  for(const k of sides){
    g.box(0,0,w*k,.072,.027,.086,iron)
    g.cyl(0,h/2,w*k,.009,.009,h+.076,steel,8)
    for(const a of [-.024,h-.061])g.cyl(0,a,w*k,.019,.019,.021,brass,6)
    for(const j of sides)g.cyl(.052*j,h-.055,(w+.033)*k,.012,.012,.016,iron,6)
  }
}

// Cock with a turned key and an open, flared nozzle. A short chain
// retains the drip plug even with the key clear of the port.
export function drawOff(f,x,y,z){
  const g=placed(f,x,z,0,y)
  const c=spindle(g,0,0,0,'z')
  c(0,0,0,.098,.052,bronze)
  for(const k of sides)for(const j of sides)c(k*.053,j*.053,.031,.013,.02,steel,6)
  c(0,0,.124,.042,.212,brass)
  c(0,0,.074,.059,.049,bronze,8)
  g.cyl(0,.006,.181,.055,.063,.131,bronze,14)
  for(const h of [-.054,.076])g.cyl(0,h,.181,.066,.066,.018,brass,14)
  g.cyl(0,.101,.181,.019,.019,.071,steel,8)
  g.box(.032,.132,.181,.164,.023,.029,brass)
  g.cyl(.114,.138,.181,.018,.016,.082,leather,12)
  revolve(g,reliefColour(brass),[[-.072,.039],[-.137,.034],[-.147,.04],[-.166,.039],
    [-.17,.03],[-.14,.027],[-.069,.028]],{z:.181,steps:16,range:48,creases:[3,4]})
  g.cyl(0,-.122,.181,.027,.027,.005,'#372016',14)
  const chain=[]
  for(let i=0;i<9;i++){
    const a=i/8
    chain.push([-.068-.054*a,-.039-.153*a,.029+.147*a*a])
  }
  sweep(g,reliefColour(steel),chain,bore,{closed:true,smooth:true,scale:()=>.003,range:26})
  g.cyl(-.122,-.214,.176,.014,.022,.061,leather,12)
}

// A try glass has two isolating plugs. The red float and scale sit
// between the brass guard rods, visible even against a dark shell.
export function levelGlass(f,x,y,z,h,fraction){
  const g=placed(f,x,z,0,y)
  g.box(0,h/2,0,.138,h+.097,.029,iron)
  g.box(0,h/2,.017,.115,h+.016,.013,cream)
  const n=Math.floor(h/.023)
  for(let i=0;i<=n;i++){
    const w=i%5?.018:.036
    g.box(-.049+w/2,h*i/n,.027,w,.004,.006,iron)
  }
  for(const v of [0,h]){
    g.cyl(0,v,.04,.047,.047,.147,brass,16,0,half)
    g.cyl(0,v,.125,.036,.036,.036,bronze,6,0,half)
    g.cyl(0,v,.078,.039,.039,.114,bronze,12)
    for(const k of sides)g.cyl(0,v+k*.061,.078,.034,.034,.019,brass,12)
  }
  for(const k of sides)g.cyl(k*.043,h/2,.091,.006,.006,h,brass,8)
  bottleGlass(g,0,0,.078,[[.062,.024],[h-.062,.024]],16)
  g.cyl(0,h*fraction/2,.078,.019,.019,h*fraction,'#8d4b19',12)
  g.cyl(0,h*fraction,.078,.02,.02,.013,'#b23c23',16)
}
