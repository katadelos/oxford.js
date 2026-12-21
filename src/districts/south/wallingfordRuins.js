import * as T from 'three'
import {run,face,sides,groundLevel} from '../../architecture/range.js'
import {fabric,material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {ivy} from '../../landscape/shoots.js'
import {path} from '../../landscape/cover.js'

// c.1905. NHLE 1181912, OS SU6089NE and EA SU6089 DSM. The high end
// is EAST of the three lights. The short arm turns north towards the
// mound. POX0119877 (1890), POX0204050 (1911) and POX0128527 (1915)
// for the ivy, high opening and garden arch. Pitou250, Wallingford castle
// ruins (Commons 6627108, 2009) for the south profile and brick repairs.
// The crest, depth of recesses and extent of planting are approximate.
const rubble=material('rubble','#b4a283'),brick=material('brick','#965f49')
const dress='#d6c5a3',mortar=fabric('rubble',true)

// Local x is distance along the fragment. Both faces and the deep
// reveals are cut from the same outline, including the broken skyline.
function fragment(f,depth,crest,holes=[],gate){
  const shape=new T.Shape(),base=-3
  shape.moveTo(0,base)
  if(gate){
    shape.lineTo(gate[0][0],base)
    for(const p of gate)shape.lineTo(...p)
    shape.lineTo(gate.at(-1)[0],base)
  }
  shape.lineTo(f.w,base)
  for(const [x,y] of crest.toReversed())shape.lineTo(x,y)
  shape.closePath()
  for(const points of holes){
    const hole=new T.Path()
    hole.moveTo(...points[0])
    for(const p of points.slice(1))hole.lineTo(...p)
    hole.closePath()
    shape.holes.push(hole)
  }
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
  const mesh=new T.InstancedMesh(g.translate(-f.w/2,0,-depth/2),mortar,1)
  mesh.setColorAt(0,new T.Color('#b9aa91'))
  mesh.computeBoundingSphere()
  mesh.receiveShadow=mesh.castShadow=true
  f.add(mesh)
  const block=(a,b)=>f.block((a+b-f.w)/2,0,b-a,depth)
  if(gate){
    block(0,gate[0][0])
    block(gate.at(-1)[0],f.w)
  }else block(0,f.w)
  const s=face(f,-f.w/2,0)
  for(let i=1;i<crest.length;i++){
    const [x,y]=crest[i-1],[u,v]=crest[i],n=Math.ceil((u-x)/.39)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      s.box(x+(u-x)*t,y+(v-y)*t-.04,.06*Math.sin(i+j),(u-x)/n+.04,
        .18+.13*Math.cos(2*i+j),depth*.87,rubble,0,Math.atan2(v-y,u-x))
    }
  }
  return s
}

function college(){
  const f=run(9892.6,16903.7,9917.6,16905.25)
  const lights=[4.91,5.46,6.01].map(x=>[[x-.233,3.45],...archPath(x,4.5,.233,.23,false,6),[x+.233,3.45]])
  const s=fragment(f,1.5,[[0,1.68],[.7,2],[1.71,2.8],[2.91,4.67],[3.92,5.18],[5.56,5.46],
    [6.85,5.38],[8.15,4.95],[9.7,4.4],[10.17,4.69],[12.1,4.83],[13.62,5.5],[14.91,5.23],
    [15.58,6.37],[16.44,7.05],[17.99,7.51],[19.2,7.48],[19.9,8.72],[19.97,9.52],
    [20.46,9.98],[20.95,9.86],[21,9.42],[21.43,9.48],[21.6,10.05],[21.76,9.18],
    [22.3,9.23],[22.74,9.87],[23.19,9.53],[23.38,6.1],[23.73,4.7],[24.8,3.3],[25,2.81]],
    [...lights,[[20.64,8.08],[20.65,8.52],[21.11,8.56],[21.08,8.11]],
      [[22.35,8.04],[22.36,8.43],[22.73,8.5],[22.8,8.16]],
      [[13.29,.64],[13.2,1.05],[13.63,1.14],[13.69,.72]]])
  const trim=mouldings(s),stone=new T.Color(dress)
  for(const k of sides){
    for(const x of [4.91,5.46,6.01]){
      section(archPath(x,4.5,.233,.23,false,6),[[0,k*.747],[0,k*.828],[.081,k*.828],[.081,k*.747]],
        (...p)=>trim(stone,...p))
    }
    for(const x of [4.61,5.185,5.735,6.31])s.box(x,4.02,k*.755,.093,1.23,.16,dress)
    s.box(5.46,3.4,k*.76,1.91,.13,.22,dress)
    for(const y of [8.77,8.99])s.box(21.65,y,k*.76,3.44,.16,.32,dress)
    // Short, toothed repairs die out into the limestone courses.
    for(const [x,y,widths] of [[1.53,.36,[2.7,2.5,2.1,2.4,1.5,.74]],[6.8,.48,[2.9,4.8,4.1,2.8,1.86]],
      [10.62,.65,[3.7,3.6,2.4]],[16.3,.87,[2.8,3,1.9]],[11.1,3.16,[.48,.68,.41]]]){
      widths.forEach((w,i)=>s.box(x+(i%2)*.12,y+i*.134,k*.711,w,.136,.112,brick))
    }
  }
  // Stepped shoulders of the deeper eastern stump.
  for(const [x,h,w] of [[18.79,4.2,1.06],[19.74,6.36,.88],[21.75,7.71,3.25]]){
    s.box(x,h/2-.81,.81,w,h+1.62,.96,rubble)
    s.obstacle(x,.87,w,.88)
  }
  ivy(s,[[10.1,4.6,.75,1.91,1.13],[12.33,3.84,.74,1.17,1.89],[20.17,7.22,1.24,.94,1.43],[21.32,9.36,.77,1.42,.57],
    [22.15,9.34,-.64,1.48,.8],[19.5,7.15,-.75,1.11,2.1],[8,4.31,-.77,2.71,.86]])
  const arm=run(9895.4,16903.1,9899.3,16888.6)
  const x=8.46,r=.94,spring=groundLevel(arm,x-arm.w/2)+1.87
  const head=archPath(x,spring,r,.98,true)
  const t=fragment(arm,1.37,[[0,3.4],[1.77,3.46],[3,3.22],[4.6,2.45],[6.1,3.12],[7.4,4.42],
    [9.33,4.58],[10.58,3.91],[11.1,3.18],[12,3.23],[13.37,2.46],[arm.w,1.52]],[],head)
  const quad=mouldings(t),c=new T.Color(dress)
  for(const k of sides){
    section([[x-r,-.45],...head,[x+r,-.45]],[[0,k*.68],[0,k*.79],[.073,k*.84],[.19,k*.84],[.22,k*.67]],
      (...p)=>quad(c,...p))
    t.box(x,spring+1.37,k*.71,2.83,.16,.29,dress)
    for(const j of sides)t.box(x+j*1.33,spring+.98,k*.71,.15,.77,.29,dress)
  }
  ivy(t,[[2.27,2.25,.67,1.72,1.03],[5.84,1.74,.68,1.06,1.47],[8.43,4.32,.69,1.47,.42],[11.46,1.92,.67,1.2,1.31],
    [5.7,2.17,-.61,1.29,1.27],[8.42,4.56,-.65,1.63,.58],[11.71,2.08,-.68,1.24,1.39]])
  ivy(t,[[.91,1.17,-.75,.8,1.51],[4.13,1.21,-.66,1.56,1.01],[12.63,1.01,-.67,1.71,1.04]])
  path([[9884,16891],t.survey(x,0),[9909,16898],[9919,16897],[9927,16882]],1.75)
}

// NHLE 1181852 and 1059619. Detached inner bailey remains, not a
// continuous circuit. Positions approximate from the listed grid refs.
// Compare Steve Daniels, Geograph 6764709 (2021), across the ditch.
export function wallingfordRuins(){
  college()
  for(const [a,b,A,B,queen] of [[9957,16719,9963,16720,false],[10025,16788,10023,16793,true]]){
    const f=run(a,b,A,B)
    const s=fragment(f,2.17,[[0,1.64],[.33,2.82],[.7,4.97],[1.36,5.67],[2.05,5.61],
      [2.62,6],[3.63,5.86],[4.23,5.4],[4.51,4.3],[f.w,2.26]])
    for(const k of sides){
      const stone=material(k>0?'ashlar':'flint',k>0?'#b3a186':'#82786b')
      for(const j of [-1,0,1]){
        const angle=queen?j*.28:0,h=j===0?5.59:j<0?4.48:3.56
        s.box(f.w/2+j*1.41,h/2-1,k*1.075+(queen&&!j?.19:0),1.49,h+2,.37,stone,angle)
        if(queen&&k<0)for(const y of [-.38,.13,.63,1.17,1.68])
          s.box(f.w/2+j*1.41,y,-1.27+(!j?.19:0),1.49,.089,.16,brick,angle)
      }
    }
    ivy(s,[[1.22,4.66,1.12,1,1.21],[3.2,5.67,1.05,1.11,.63]])
  }
}
