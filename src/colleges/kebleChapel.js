import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'

// Keble archive AD 62/3/27, Liddon Quad in the 1880s, for the unequal
// bays, blind lower arcade, porch and iron cresting. G P Landow, Victorian
// Web, Butterfield 1 (2012) shows the west figure and transept rose.
// OS north plate, Earth plan and obliques, and EA 1 m DSM–DTM profiles
// put the long ridge at 27 m and the cross roof at 24–25 m. The glass
// uses the viewer's painted lights as an impression of colour and scale.
// The north wall below the windows and the small sculpture are inferred.
export function kebleChapel(p){
  const red='#ae533a',russet='#9f4633',stone='#e4d4b6',buff='#c8ac81',blue='#4d4142'
  const shadow='#605044',oak='#61331d',iron='#393637',roof='#797e87'
  const R=Math.PI/2,D=[-1,1],stained=churchGlass()
  const face=(x,z,a=0)=>placed(p,x,z,a,0)
  function shell(x,z,w,d,e){
    masonry(p,x,e/2-.65,z,w,e+1.3,d,red,0,'brick')
    p.block(x,z,w,d)
  }
  function pitch(b,w,d,y,h){
    const span=Math.hypot(d/2,h)
    for(const k of D){
      b.gable(k*(w/2-.12),y,0,.24,h,d,red)
      const a=k*Math.atan2(h,d/2)
      b.box(0,y+h/2,k*d/4,w+.19,.16,span+.26,roof,0,0,a)
      for(let u=-w/2+.46;u<w/2;u+=.81)
        b.box(u,y+h/2+.09,k*d/4,.04,.067,span+.16,'#686d79',0,0,a)
      b.box(0,y,k*d/2,w+.28,.22,.34,blue)
    }
    b.box(0,y+h,0,w+.25,.19,.28,buff)
  }
  function course(b,x,y,w,h,c,z=.04){
    b.box(x,y,z,w,h,z*2+.03,c)
  }
  function bands(b,x,w,low=false){
    for(const y of [1.02,2.07,5.68,6.26,7.45,8.68,10.05]){
      if(low&&y>6.26)break
      course(b,x,y,w,.28,blue)
      course(b,x,y,w,.136,stone,.068)
    }
    course(b,x,1.04,w,.32,buff,.13)
    course(b,x,2.08,w,.21,stone,.105)
    if(!low)course(b,x,10.06,w,.22,buff,.129)
  }
  function lattice(b,x,y,w){
    const n=Math.floor(w/1.17),step=w/n
    for(let i=0;i<n;i++){
      const u=x-w/2+(i+.5)*step
      b.box(u,y,.061,.78,.78,.104,blue,0,R/2)
      b.box(u,y,.096,.53,.53,.093,stone,0,R/2)
      b.box(u,y,.127,.31,.31,.067,red,0,R/2)
    }
  }
  function checks(b,x,y,w,h){
    for(let i=0;i<h/.265;i++)for(let j=0;j<Math.floor(w/.435);j++){
      if((i+j)%2===0)course(b,x-w/2+.435*(j+.5),y+i*.265,.415,.245,stone,.022)
    }
  }
  function mould(b,points,z,t,col){
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i]
      b.beam(x,y,z,u,v,z,t,col)
    }
  }
  // Each half of the head is a circular arc with its centre on the
  // springing line. Keep the original outline as the cut for the glass.
  function arch(x,y,width,rise,n=7){
    const r=rise**2/width+width*.25,a=Math.asin(rise/r)
    const points=[]
    for(let j=-n;j<=n;j++){
      const t=(1-Math.abs(j)/n)*a
      points.push([x+Math.sign(j)*(width/2-r+r*Math.cos(t)),y+r*Math.sin(t)])
    }
    return points
  }
  function roundel(b,x,y,r,z,n=6){
    b.cyl(x,y,z,r,r,.086,blue,20,0,R)
    const ring=(u,v,r,t,count)=>mould(b,Array.from({length:count+1},(_,i)=>
      [u+r*Math.cos(4*R*i/count),v+r*Math.sin(4*R*i/count)]),z+.067,t,stone)
    ring(x,y,r,.145,16)
    for(let i=0;i<n;i++){
      const a=i*4*R/n
      ring(x+r*.61*Math.cos(a),y+r*.61*Math.sin(a),r*.31,.069,8)
    }
  }
  function light(b,x,y,w,h,n=3){
    const rise=w*.611,spring=y+h-rise,pitch=w/n
    const outline=[[x-w/2,y],...arch(x,spring,w,rise),[x+w/2,y]]
    // The glazing mesh is added in chapel coordinates.
    const frame={point:(x,z)=>b.point(x,z+.083)}
    stained.add(frame,outline,x,y,w,h,n===7?'east':'choir')
    mould(b,outline,.15,.33,shadow)
    mould(b,outline,.267,.16,stone)
    mould(b,arch(x,spring,w+.45,rise+.24),.218,.128,buff)
    course(b,x,y-.06,w+.58,.197,stone,.206)
    const base=spring-.46*pitch
    for(let j=0;j<n;j++){
      const u=x-w/2+pitch*(j+.5)
      if(j)b.box(u-pitch/2,(y+spring)/2,.22,.147,spring-y,.184,stone)
      mould(b,arch(u,base,pitch,.59*pitch,4),.217,.112,stone)
      for(let v=y+.55;v<base;v+=.63)b.box(u,v,.159,pitch,.045,.045,iron)
    }
    if(n>2)roundel(b,x,spring+rise*.37,rise*.306,.158,4)
  }
  function arcade(b,x,w,n,open=false){
    const d=w/n
    for(let i=0;i<n;i++){
      const a=x+(i-(n-1)/2)*d
      b.box(a,3.78,.07,d-.136,3.12,.143,open?'#343438':russet)
      for(let j=1;j<5;j++)course(b,a,2.16+j*.656,d-.14,.111,open?buff:blue,.092)
      b.box(a-d/2,3.66,.158,.137,3.05,.194,buff)
      mould(b,arch(a,5.09,d,.56*d,3),.157,.13,stone)
    }
    b.box(x+w/2,3.66,.158,.137,3.05,.194,buff)
  }
  function pier(b,x,height){
    for(const [from,to,w,d] of [[-.53,7.78,1.08,1.28],[7.78,15.65,.95,.99],[15.65,height,.83,.74]]){
      b.box(x,(from+to)/2,d/2,w,to-from,d,red)
      b.box(x,to,d/2,w+.16,.176,d+.19,stone)
      for(let y=Math.ceil(from);y<to;y+=1.47){
        b.box(x,y,d/2,w+.048,.254,d+.048,blue)
        b.box(x,y,d/2,w+.064,.127,d+.07,stone)
      }
    }
    b.obstacle(x,.64,1.08,1.28)
    b.box(x,16.2,.792,.65,1.44,.28,shadow)
    b.gable(x,16.9,.84,.57,.56,.9,stone,R)
    b.cyl(x,16.07,1.01,.113,.22,.94,buff,8)
    b.ball(x,16.66,1.01,.142,.164,.153,stone)
    b.cyl(x,height+.78,.41,.012,.56,1.49,buff,4,0,0,R/2)
    b.cyl(x,height+1.68,.41,.024,.052,.61,iron,6)
  }
  function apex(b,y,w,h,rose){
    for(const k of D)b.beam(k*(w/2+.12),y,.13,0,y+h+.12,.13,.235,buff)
    for(let i=0;i<Math.floor(h/.7);i++){
      const span=w*(1-(i+.9)*.7/h)-.1
      if(span>1.3)for(let j=0;j<Math.floor(span/.68);j++){
        const x=(j-(Math.floor(span/.68)-1)/2)*.68
        b.box(x,y+.41+i*.7,.042,.32,.32,.145,i%2?stone:blue,0,R/2)
      }
    }
    roundel(b,0,y+h*.365,rose,.159)
    b.cyl(0,y+h+.89,0,.044,.069,1.81,iron,8)
    b.box(0,y+h+1.17,0,1.21,.085,.088,iron)
    b.box(0,y+h+1.61,0,.52,.073,.076,iron)
  }

  // Long roof, 27 m above the walk, and the iron spikes along the ridge.
  shell(-23.47,-71.15,38.5,13.7,19.9)
  pitch(face(-23.47,-71.15),38.5,13.7,19.9,7.14)
  for(let x=-42;x< -4.3;x+=1.07)p.cyl(x,27.29,-71.15,.019,.055,.61,iron,6)
  for(const k of D){
    const b=face(k<0?-42.72:-4.22,-71.15,k*R)
    bands(b,0,13.7)
    checks(b,0,17.74,13.67,1.98)
    for(const j of D)pier(b,5.94*j,20.74)
    light(b,0,10.34,7.14,8.88,7)
    apex(b,19.9,13.7,7.14,1.31)
  }
  // The transept projects from the third of five bays.
  const south=face(0,-64.3),north=face(0,-78,Math.PI)
  for(const [b,k] of [[south,1],[north,-1]]){
    bands(b,-23.47*k,38.5)
    for(const [u,w] of [[-33.44,7.3],[-26.14,7.3],[-18.41,8.16],[-11.41,5.84],[-6.35,4.28]]){
      if(k>0&&u===-18.41)continue
      const x=u*k
      checks(b,x,17.81,w,1.87)
      lattice(b,x,9.22,w)
      light(b,x,10.22,Math.min(3.88,w*.59),7.94)
      arcade(b,x,w*.73,w>6?5:3)
    }
    for(const x of [-36.98,-29.79,-22.49,-14.33,-8.49,-4.71])pier(b,k*x,20.42)
    course(b,-23.47*k,19.57,38.5,.24,stone,.127)
  }
  // South transept. Its ridge dies into the nave pitch.
  shell(-18.23,-61.67,8.68,5.26,19.89)
  pitch(face(-18.23,-64.52,R),10.96,8.68,19.89,4.87)
  const cross=face(-18.23,-59.04)
  bands(cross,0,8.68)
  lattice(cross,0,9.22,8.6)
  checks(cross,0,17.83,8.68,1.97)
  arcade(cross,0,6.63,6)
  light(cross,0,10.21,3.78,8.77)
  for(const k of D){
    pier(cross,k*3.98,20.66)
    cross.box(k*2.84,13.5,.075,.91,6.7,.18,shadow)
    mould(cross,arch(k*2.84,16.73,.91,.74),.16,.141,stone)
    bands(face(-18.23+k*4.34,-61.67,k*R),0,5.26)
  }
  apex(cross,19.89,8.68,4.87,1.03)
  shell(-11.785,-62.2,4.21,4.2,6.89)
  const lean=face(-11.785,-60.1)
  lean.box(0,8.36,-2.1,4.23,.175,5.23,roof,0,0,.604)
  bands(lean,0,4.21,true)
  arcade(lean,0,3.25,3,true)

  // Projecting south-west porch with a statue above its cinquefoil.
  shell(-39.86,-63.69,5.72,4.92,21.07)
  pitch(face(-39.86,-66.39,R),10.32,5.72,21.07,5.67)
  const porch=face(-39.86,-61.23)
  bands(porch,0,5.72)
  for(const k of D){
    pier(porch,k*2.32,21.21)
    bands(face(-39.86+k*2.86,-63.69,k*R),0,4.92)
  }
  light(porch,0,11.72,2.67,8.23)
  porch.box(0,3.67,.227,3.16,5.66,.23,oak)
  for(const [w,y,c] of [[3.18,5.13,shadow],[3.73,5.14,stone],[4.18,5.18,buff]]){
    mould(porch,arch(0,y,w,w*.78),.53,.25,c)
    for(const k of D)porch.box(k*w/2,y/2,.42,.22,y,.44,c)
  }
  for(let i=0;i<6;i++)porch.box(0,.07*i-.1,2-i*.3,3.97,.21+i*.136,.38,buff)
  for(let i=-5;i<=5;i++)porch.box(i*.24,2.14,.358,.029,3.12,.035,iron)
  for(const y of [1,2.79,3.69])porch.box(0,y,.389,2.83,.086,.085,iron)
  roundel(porch,0,5.3,.79,.344,4)
  apex(porch,21.07,5.72,5.67,.99)
  porch.cyl(0,27.25,0,.23,.44,1.14,buff,9)
  porch.ball(0,27.99,0,.205,.241,.193,stone)
  porch.beam(-.47,27.43,.08,.43,27.68,.11,.145,buff)
  p.add(stained.mesh())
}
