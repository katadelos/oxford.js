import * as T from 'three'
import {hideWidth} from './equine.js'
import {trunkWeight,croupJoint,witherJoint} from './horse.js'

// Single horse in shafts. POX0150583 (Broad Street, 1911) and
// POX0117058 (Payne's dray, 1898). The close work, strap widths,
// brass furniture and colours are inferred, not identified liveries.
const leather='#30251f',edge='#493127',lining='#664432',brass='#c49042',iron='#242824'
const {PI}=Math
const fore=[1,0,0],up=[0,1,0],across=[0,0,1]
export const bit=[4.195,1.703,.11],terret=[3.356,1.722,.297]
export const halterRing=[4.11,1.715,0]
export const traceEye=[1.223,.714,.397]
export const padRing=[3.1,1.727,.194],rollerBolt=[1.861,.832,.413]
export const poleRing=[3.859,1.046]
const cache=new Map()

// A strap has a broad face and a rolled edge. Carry its width around
// the bend instead of making a succession of square bars.
export function band(points,axis,width,depth){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const section=[[-.82,-1],[.82,-1],[1,-.53],[1,.53],[.82,1],[-.82,1],[-1,.53],[-1,-.53]]
  const vertices=[],indices=[],tones=[]
  const a=new T.Vector3(...axis),u=new T.Vector3(),v=new T.Vector3(),t=new T.Vector3(),p=new T.Vector3()
  const count=(points.length-1)*3
  for(let i=0;i<=count;i++){
    path.getPoint(i/count,p)
    path.getTangent(i/count,t)
    u.copy(a).addScaledVector(t,-t.dot(a)).normalize()
    v.crossVectors(t,u)
    for(const [j,[x,y]] of section.entries()){
      const k=i*8+j,l=i*8+(j+1)%8
      vertices.push(...p.clone().addScaledVector(u,width*x/2).addScaledVector(v,depth*y/2).toArray())
      const shade=Math.abs(x)===1?.68:1
      tones.push(shade,shade,shade)
      if(i)indices.push(k-8,l-8,k,l-8,l,k)
    }
  }
  const end=count*8
  for(let j=1;j<7;j++)indices.push(0,j+1,j,end,end+j,end+j+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function fittings(type,axle){
  const pair=type==='pair',road=type!=='tow'
  const [a,b,c]=pair?rollerBolt:traceEye
  const traceHold=x=>T.MathUtils.clamp((3.49-x)/(3.49-a),0,1)
  const parts=[]
  let joint=0,part='saddle'
  function add(shape,tint,anchored){
    if(!joint){
      // Follow the loaded shoulder and opposite haunch. A strap over
      // the back should not disappear under the hide at a trot.
      const p=shape.attributes.position,id=[],weights=[]
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=Math.abs(p.getZ(i))
        const t=trunkWeight(x),hold=anchored?anchored(x,y,z):0
        id.push(croupJoint,witherJoint,axle,0)
        weights.push((1-t)*(1-hold),t*(1-hold),hold,0)
      }
      shape.setAttribute('skinIndex',new T.Uint8BufferAttribute(id,4))
      shape.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
    }
    if(shape.type==='SphereGeometry'||shape.type==='CylinderGeometry')
      shape.userData.detail=true
    parts.push({shape,tint,joint,part})
  }
  function strap(points,axis,width,depth=.012,tint=leather,anchored){
    add(band(points,axis,width,depth),tint,anchored)
  }
  function ring(x,y,z,r,wire,tint,ry=0){
    add(new T.TorusGeometry(r,wire,6,18).rotateY(ry).translate(x,y,z),tint)
  }
  function button(x,y,z,r,tint){
    add(new T.SphereGeometry(1,10,7).scale(r,r,r*.35).translate(x,y,z),tint)
  }
  // Backband on a padded tree, crupper split below the dock.
  strap([[3.107,1.627,0],[2.92,1.608,0],[2.73,1.622,0],[2.52,1.679,0],
    [2.31,1.71,0],[2.19,1.71,0],[2.08,1.685,0]],across,.048,.018)
  for(const d of [-1,1]){
    part='saddle'
    const on=(x,y,clear=.01)=>[x,y,d*(hideWidth(x,y,d)+clear)]
    const buckle=(x,y,z,w,h)=>{
      const r=.0045
      for(const sign of [-1,1]){
        add(new T.CylinderGeometry(r,r,h,6).translate(x+sign*w*.5,y,z),brass)
        add(new T.CylinderGeometry(r,r,w,6).rotateZ(PI/2).translate(x,y+sign*h*.5,z),brass)
      }
      add(new T.CylinderGeometry(.003,.003,h,6).rotateX(-.14*d).translate(x,y,z+d*.003),brass)
    }
    const saddle=[[3.1,1.634,0],[3.1,1.625,d*.086],on(3.1,1.584,.023),
      on(3.1,1.52,.028),on(3.1,1.44,.028),on(3.1,1.359,.021)]
    strap(saddle,fore,pair?.153:.204,.044,lining)
    strap(saddle.map(([x,y,z])=>[x,y+.013,z+d*.01]),fore,pair?.116:.16,.04)
    const girth=[...saddle.map(([x,y,z])=>[x,y+.021,z+d*.023]),
      ...[1.278,1.198,1.11,1.019,.96,.91].map(y=>on(3.1,y,.025)),
      [3.1,.868,d*.253],[3.1,.838,d*.192],[3.1,.823,d*.112],[3.1,.818,0]]
    strap(girth,fore,.074,.021)
    strap([[2.08,1.685,0],[2.019,1.63,d*.053],[1.959,1.578,d*.093],
      [1.915,1.501,d*.091],[1.94,1.452,d*.058],[1.976,1.437,0]],up,.025)
    if(pair){
      // C. Morley Knight, Hints on Driving (1902), ch. III. The
      // bearing strap steadies the loaded trace without lifting it.
      const [x,y,z]=padRing
      strap([[x,1.623,d*.126],[x,1.651,d*z],[x,y-.031,d*z]],fore,.024,.019,brass)
      ring(x,y,d*z,.032,.006,brass,PI/2)
      const support=(x,y)=>traceHold(x)*(1-T.MathUtils.smoothstep(y,1,1.25))
      strap([[2.218,1.713,0],[2.218,1.7,d*.115],
        ...[1.66,1.61,1.54,1.46,1.382,1.29,1.21].map(y=>on(2.218,y,.015)),
        [2.218,1.083,d*.397],[2.218,.936,d*.396],[2.218,.895,d*.403],
        [2.218,.895,d*.434],[2.218,.971,d*.443],[2.218,1.05,d*.407]],
        fore,.035,.013,edge,support)
      buckle(2.218,1.159,d*.412,.043,.041)
    }else if(road){
      // Hip straps carry the breeching at the widest part of the quarters.
      // A separate holdback passes forward and down to the shaft.
      const hip=on(2.115,1.29,.024),tip=[2.545,1.259,d*.392]
      for(const [x,start,end] of [[2.235,1.713,hip],[2.361,1.704,tip]]){
        const drop=[1.66,1.61,1.54,1.46,1.382].map(y=>{
          const t=(1.69-y)/(1.69-end[1])
          const p=on(x+(end[0]-x)*t,y,.014)
          // Leave the narrowing flank to meet the outer face of the band.
          p[2]=T.MathUtils.lerp(p[2],end[2],T.MathUtils.smoothstep(t,.49,.93))
          return p
        })
        strap([[x,start,0],[x,start-.012,d*.115],...drop,end],fore,.033,.014)
      }
      strap([[1.9,1.288,0],[1.919,1.288,d*.145],on(1.971,1.287,.02),
        on(2.04,1.288,.021),hip,on(2.226,1.29,.024),
        on(2.37,1.285,.034),tip],up,.074,.03)
      ring(2.566,1.256,d*.402,.036,.006,iron)
      part=d<0?'nearHold':'offHold'
      strap([[2.59,1.245,d*.414],[2.744,1.185,d*.449],[2.92,1.116,d*.499],
        [2.981,1.119,d*.522]],up,.039,.015,leather,x=>T.MathUtils.smoothstep(x,2.6,2.93))
      // The shaft passes through a tug, below the backband buckle.
      part='tugs'
      strap([[3.093,1.375,d*.37],[3.093,1.26,d*.44],[3.093,1.207,d*.514],
        [3.093,1.135,d*.533],[3.093,1.069,d*.495],[3.093,1.088,d*.435],
        [3.093,1.2,d*.428],[3.093,1.33,d*.392]],fore,.061,.015,edge,
        (x,y)=>1-T.MathUtils.smoothstep(y,1.2,1.38))
      buckle(3.093,1.245,d*.477,.072,.061)
      // Keep the separate bellyband clear of the saddle girth. Its
      // ends pass round the shafts once the holdbacks are secured.
      part='bellyband'
      strap([[3.002,1.152,d*.478],[3.002,1.09,d*.464],
        on(3.002,.974,.028),[3.002,.857,d*.264],[3.002,.813,d*.142],[3.002,.799,0]],
        fore,.045,.014,edge,(x,y)=>T.MathUtils.smoothstep(y,.98,1.1))
    }else{
      // There are no shafts to hold back on the canal. A single strap
      // over the quarters supports each trace alongside the rollers.
      strap([[2.218,1.713,0],[2.218,1.7,d*.115],...[1.66,1.61,1.54,1.46,1.382,1.29]
        .map(y=>on(2.218,y,.015)),[2.218,1.055,d*.464]],fore,.034,.014)
      ring(2.218,1.038,d*.464,.039,.007,iron,PI/2)
    }
    part='saddle'
    button(3.096,1.409,d*.36,.043,brass)
    button(3.096,1.409,d*.373,.025,leather)
    button(3.096,1.409,d*.381,.012,brass)
    // Padded collar bears on the shoulders. The curved hame lies along
    // its front seam. Both traces leave at the same height on the hames.
    part='collar'
    const collar=[[3.326,1.777,0],[3.349,1.752,d*.122],on(3.379,1.666,.048),
      on(3.43,1.538,.049),on(3.487,1.4,.051),on(3.54,1.265,.049),
      on(3.598,1.142,.053),on(3.651,1.071,.053),[3.701,1.034,d*.166],[3.732,1.039,0]]
    strap(collar,fore,.152,.105)
    strap(collar.map(([x,y,z])=>[x-.048,y+.009,z+d*.036]),fore,.04,.046,edge)
    const hame=collar.slice(1).map(([x,y,z])=>[x+.03,y,z+d*.049])
    strap(hame,fore,.046,.028,iron)
    strap(hame.map(([x,y,z])=>[x+.004,y,z+d*.015]),fore,.014,.009,brass)
    const [u,v,w]=terret
    strap([[3.417,1.625,d*.259],[u,1.66,w*d],[u,v-.035,w*d]],fore,.026,.021,brass)
    ring(u,v,d*w,.034,.006,brass,PI/2)
    button(3.557,1.255,d*.458,.055,brass)
    ring(3.511,1.244,d*.46,.042,.009,iron)
    if(pair){
      // Both lower hame eyes connect to the pole piece. Let the
      // leather flex with the shoulder, fixing only its forward end.
      const [x,y]=poleRing
      ring(3.78,1.048,d*.159,.03,.007,brass)
      strap([[3.769,1.064,d*.16],[3.801,1.04,d*.151],
        [3.821,1.024,d*.086],[x-.03,y,d*.018],[x-.03,y,0]],
        up,.037,.019,leather,u=>T.MathUtils.smoothstep(u,3.794,x-.03))
    }
    if(road){
      // A loaded trace pulls straight between hame and swingletree.
      // Keep the eye on the steered axle as the withers rise and fall.
      part=d<0?'nearTrace':'offTrace'
      const line=pair?[[3.328,1.2,.441],[3.1,1.143,.434],[2.53,1,.426],[2.218,.921,.419]]:
        [[3.328,1.202,.429],[3.1,1.15,.401],[2.53,1.018,.405],[1.948,.881,.4]]
      strap([[3.491,1.24,d*.463],...line.map(([x,y,z])=>[x,y,d*z]),[a+.035,b+.006,d*c],[a,b,d*c]],
        up,.048,.018,edge,traceHold)
      for(const x of [3.315,3.351,3.387])button(x,1.207+(x-3.35)*.23,d*(.444+(x-3.35)*.21),.006,brass)
    }
    // Cheek pieces clear the eye, turn onto the bit, and hold both
    // noseband and browband. A dished leather blinker shades the rear.
    part='bridle'
    joint=10
    strap([[3.947,2.208,0],on(3.952,2.182),on(3.983,2.134),on(4.002,2.049),
      on(4.018,1.965),on(4.053,1.887),on(4.105,1.816),[4.181,1.729,d*.107]],fore,.031)
    strap([on(3.974,2.116,.015),on(4.046,2.116,.016),on(4.092,2.114,.013),
      on(4.126,2.118),[4.151,2.113,0]],up,.035,.014,edge)
    strap([on(4.113,1.812),on(4.176,1.819),on(4.231,1.824),
      on(4.284,1.83),[4.316,1.839,d*.044],[4.326,1.841,0]],up,.03)
    strap([[4.116,1.812,d*.118],[4.093,1.783,d*.088],[4.099,1.746,d*.043],[4.105,1.735,0]],up,.023)
    const guard=[[3.924,2.026,d*.19],[3.974,2.031,d*.207],[4.024,2.038,d*.197],[4.055,2.051,d*.179]]
    strap(guard,up,.129,.014)
    for(const h of [-.061,.062])strap(guard.map(([x,y,z])=>[x,y+h,z+d*.008]),up,.009,.01,edge)
    buckle(4.031,1.93,d*.174,.044,.054)
    button(3.987,2.123,d*.164,.022,brass)
    button(3.987,2.123,d*.173,.013,edge)
    const [x,y,z]=bit
    ring(x,y,d*z,.035,.0055,brass)
    strap([[x,y,d*z],[x-.008,y-.015,d*.081],[x-.015,y-.016,0]],up,.013,.012,iron)
    joint=0
  }
  return parts
}

// In hand, leave out the bit, blinkers and driving bridle. The lead
// takes the underside of the noseband through a single chin ring.
function headcollar(s,select){
  select(10)
  const web='#a18151'
  for(const d of [-1,1]){
    const on=(x,y)=>[x,y,d*(hideWidth(x,y,d)+.012)]
    s.surface(band([[3.946,2.214,0],on(3.952,2.181),on(3.976,2.129),
      on(4.003,2.026),on(4.051,1.928),on(4.115,1.812)],fore,.033,.013),web)
    s.surface(band([[4.326,1.841,0],[4.316,1.839,d*.044],on(4.284,1.83),
      on(4.231,1.824),on(4.176,1.819),on(4.113,1.812),[4.093,1.783,d*.088],
      [4.099,1.746,d*.043],[4.11,1.735,0]],up,.035,.013),web)
    s.surface(new T.TorusGeometry(.022,.004,5,14).translate(...on(4.113,1.812)),brass)
  }
  s.surface(new T.TorusGeometry(.027,.005,5,16).rotateY(PI/2).translate(...halterRing),iron)
  select(0)
}

// Double the loose trace back on the pad so the horse can walk
// without stepping through it. Keep the hame end at the loaded eye.
function foldedTrace(s,select,d){
  select(witherJoint)
  s.surface(band([[3.491,1.24,d*.463],[3.178,1.21,d*.435],
    [2.707,1.19,d*.428],[2.51,1.067,d*.416],[2.465,.963,d*.418],
    [2.522,.895,d*.422],[2.744,.931,d*.431],[3.04,1.201,d*.444],
    [3.077,1.427,d*.389],[3.119,1.429,d*.379],[3.137,1.285,d*.42]],up,.046,.017),edge)
  select(0)
}

export function harness(s,select,type,axle,part){
  if(part==='halter')return headcollar(s,select)
  if(part==='nearLoop'||part==='offLoop')return foldedTrace(s,select,part==='nearLoop'?-1:1)
  const key=type+axle
  if(!cache.has(key))cache.set(key,fittings(type,axle))
  for(const piece of cache.get(key)){
    if(part&&piece.part!==part)continue
    const {shape,tint,joint}=piece
    select(joint)
    s.surface(shape,tint)
  }
  select(0)
}
