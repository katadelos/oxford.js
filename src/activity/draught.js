import * as T from 'three'
import {isPair,rearAxle} from './cabSeats.js'
import {axis} from './coachMetal.js'
import {pair} from './horse.js'
import {traceEye,rollerBolt,poleRing,band} from './harness.js'

const iron='#242824',oak='#8a572e',brass='#c49042',leather='#30251f'
export function draught(s,kind){
  if(isPair(kind))return pole(s)
  const fourWheels=!!rearAxle(kind)
  const paint=kind==='victoria'?'#5b1f24':kind==='brougham'?'#1c3046':kind?'#223830':oak
  const {box,ball,beam:bar}=s
  const [a,b,c]=traceEye
  box(a-.047,b,0,.066,.062,1.149,iron)
  for(const d of [-1,1]){
    // The shaft passes through the leather tug at the saddle. The
    // trace below it bears on an eye at the end of the crossbar.
    // A two-wheeler carries the shafts back into its bed. The four-
    // wheeler's heel pivots at the forecarriage, clear of the step.
    const heel=fourWheels?[1.106,.867,.574]:[.62,.84,.63]
    if(fourWheels){
      s.beam(1.106,.867,d*.574,1.369,.807,d*.532,.055,iron)
      s.turn([1.128,.875,d*.579],[0,0,d],iron,[[-.052,.052],[.059,.052],[.062,.046],[.062,0]],16)
      s.turn([1.128,.875,d*.64],[0,0,d],brass,[[0,.02],[.014,.02],[.019,0]],8)
    }
    const path=new T.CatmullRomCurve3([heel,[1.2,.883,.582],[1.84,.945,.55],
      [2.48,1.051,.504],[3.093,1.14,.479],[3.34,1.163,.48],[3.59,1.188,.507]]
      .map(([x,y,z])=>new T.Vector3(x,y,d*z)))
    const shaft=new T.TubeGeometry(path,32,1,12,false)
    const p=shaft.attributes.position,v=new T.Vector3()
    for(let j=0;j<=32;j++){
      const t=j/32,c=path.getPointAt(t)
      for(let i=0;i<=12;i++){
        const k=j*13+i
        v.fromBufferAttribute(p,k).sub(c).multiplyScalar(.052-.023*t)
        v.y*=1.13
        p.setXYZ(k,c.x+v.x,c.y+v.y,c.z+v.z)
      }
    }
    shaft.computeVertexNormals()
    s.surface(shaft,paint)
    for(const [x,y,z,r] of [[1.19,.883,.582,.049],[2.96,1.122,.484,.041],
      [3.209,1.152,.479,.039],[3.565,1.185,.502,.035]]){
      const ferrule=new T.CylinderGeometry(r,r,.057,16)
      s.surface(ferrule.rotateZ(Math.PI/2+.12).translate(x,y,z*d),iron)
    }
    s.ring([a,b,d*c],axis.z,.036,.008,iron)
    bar(a-.047,b,d*.552,a-.047,.893,d*.582,.034,iron)
    ball(3.593,1.188,d*.507,.017,.031,.031,kind?brass:iron)
  }
}

// Knight, Hints on Driving (1902), ch. III, figs 7–8. Four traces
// take the pull on the roller bolts. The two leather pole pieces take
// the weight when checking the carriage. Sections and trim inferred.
function pole(s){
  const heel=[1.38,.69,0],slope=[1,.147,0]
  const [x,y,w]=rollerBolt
  s.box(1.38,.585,0,.152,.245,.134,iron)
  s.turn(heel,slope,oak,[[0,0],[0,.056],[.535,.051],[2.65,.032],[2.76,.032],[2.76,0]])
  s.turn(heel,slope,iron,[[0,0],[0,.065],[.21,.063],[.227,.056]])
  s.turn(heel,slope,iron,[[2.582,.032],[2.589,.042],[2.77,.044],[2.782,.036],[2.782,0]])
  s.turn(heel,slope,brass,[[2.739,.044],[2.743,.047],[2.753,.047],[2.76,.044]])
  s.ball(4.127,1.094,0,.026,.043,.043,brass)
  s.box(x-.062,y,0,.076,.081,1.956,oak)
  s.box(x-.062,y-.057,0,.107,.078,.145,iron)
  for(const {offset} of pair){
    const d=Math.sign(offset)
    // Keep the braces behind the bar, clear of either hock as it folds.
    s.beam(1.398,.69,0,x-.071,y-.029,d*.712,.049,iron)
    s.box(x-.062,y,offset,.091,.089,.034,iron)
    for(const sign of [-1,1]){
      const z=offset+sign*w
      s.box(x-.041,y,z,.087,.092,.057,iron)
      s.box(x-.062,y,z,.085,.093,.041,iron)
      s.turn([x-.061,y+.046,z],axis.y,brass,[[0,.012],[.006,.012],[.009,.006],[.009,0]],8)
      s.turn([x,y,z],axis.z,iron,[[-.039,0],[-.039,.026],[-.017,.026],
        [-.014,.015],[.014,.015],[.017,.026],[.039,.026],[.039,0]],16)
      s.ball(x,y,z+d*.039,.015,.015,.01,brass)
    }
    // Return each billet round the slide ring, with a shallow sag
    // towards the buckle rather than a rigid triangle at the pole head.
    const [a,b]=poleRing
    s.ring([a,b,offset],axis.y,.036,.008,brass)
    s.ring([4.075,1.086,d*.059],axis.y,.031,.008,iron)
    const strap=[[3.98,1.031,.302],[3.932,1.024,.43],[a+.021,b,.505],
      [a+.005,b,.49],[3.944,1.036,.316],[4.055,1.087,.075],
      [4.071,1.084,.094],[4.02,1.059,.213]]
    s.surface(band(strap.map(([u,v,z])=>[u,v,d*z]),axis.y,.044,.013),leather)
    s.box(3.96,1.034,d*.309,.056,.058,.014,brass,-d*.38)
    for(let i=0;i<3;i++)s.ball(4.014-.013*i,1.05-.004*i,d*(.239+.029*i),.005,.005,.005,brass)
  }
}
