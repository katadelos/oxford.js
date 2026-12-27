import {rails} from './isisFields.js'
import * as T from 'three'
import {closeStand,yardTrees} from './isisMeadows.js'
import {face,door,sash,pitch,stack,stone,trim,iron,oak,brick,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'

const tile='#83513e',flag='#837a6b',lime='#bda982',wood='#71553b'
function walls(s,x,z,yaw,w,d,h){
  const f=face(s.level(x,z),x,z,yaw)
  masonry(f,0,h/2-1.35,0,w,h+2.7,d,lime)
  f.block(0,0,w,d)
  f.box(0,h-.08,0,w+.19,.16,d+.19,wood)
  return f
}

// NHLE 1182091, two four-bay rubble barns. The stone slate roof
// returns over the top part of each outer gable. Earth plan centred
// E450104 N204297 and OS 25-inch for the yard before the steel sheds.
function barn(s,x,z,yaw,w,earlier){
  const h=4.32,r=3.64,d=8.3
  const f=walls(s,x,z,yaw,w,d,h),a=w/2+.16,b=d/2+.18
  const vertices=[],ends=[]
  for(const k of sides){
    const l=[-a,h,k*b],u=[a,h,k*b],p=[-a,h+r/2,k*b/2],q=[a,h+r/2,k*b/2]
    const v=[-a+2.15,h+r,0],t=[a-2.15,h+r,0]
    vertices.push(...l,...u,...q,...l,...q,...p,...p,...q,...v,...q,...t,...v)
    const top=[a*k-2.15*k,h+r,0]
    vertices.push(...top,a*k,h+r/2,-b/2,a*k,h+r/2,b/2)
    for(const j of sides)f.beam(...top,a*k,h+r/2,j*b/2,.14,flag)
    const u0=k*w/2
    ends.push(u0,h,-d/2,u0,h,d/2,u0,h+r/2,d/4,
      u0,h,-d/2,u0,h+r/2,d/4,u0,h+r/2,-d/4)
    const front=face(f,0,k*d/2,k===1?0:pi)
    for(const j of sides){
      front.box(j*1.03,1.67,.09,2.04,4.26,.21,oak)
      front.box(j*2.25,1.79,.13,.44,4.23,.44,trim)
      for(const y of [.32,1.73,3.28])front.box(j*1.03,y,.23,2.03,.12,.1,wood)
      front.beam(j*2,3.24,.24,0,.32,.24,.13,wood)
      if(earlier)for(const y of [1.74,3.25])for(let i=0;i<5;i++)
        front.box(j*(3.6+i*1.53),y,.018,.15,.48,.063,iron)
    }
    front.box(0,3.94,.15,5,.28,.37,wood)
  }
  for(const [points,color] of [[vertices,flag],[ends,lime]]){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.computeVertexNormals()
    const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
    roof.castShadow=roof.receiveShadow=true
    f.add(roof)
  }
  f.box(0,h+r,0,w-3.9,.19,.19,flag)
  const porch=face(f,0,-4.64,pi/2)
  for(const k of sides)masonry(porch,0,1.41,k*2.43,2.54,4.53,.42,lime)
  pitch(porch,0,3.72,0,2.94,5.31,1.91,flag,lime)
}

// NHLE 1368581. T-plan, red tile, paired dormers and eight-pane sashes.
// Reinstate a sash in place of the later French window. Yard elevations
// and the vanished ancillary ranges are inferred from the footprint.
function farmhouse(s){
  const f=walls(s,-917,2232,-.61,19,7.46,6.14)
  pitch(f,0,6.14,0,19,7.46,3.07,tile,lime)
  const g=face(f,0,3.73)
  for(const x of [-7.4,-3.72,.12,3.75,7.39]){
    if(x===.12)door(g,x,1.18,2.44)
    else sash(g,x,1.68,1.22,1.63,2)
    sash(g,x,4.58,1.19,1.55,2)
    for(const y of [2.63,5.49]){
      g.box(x,y,.13,1.69,.21,.32,stone)
      g.box(x,y,.17,.29,.35,.34,trim)
    }
  }
  for(const x of [-3.72,3.75]){
    const p=face(f,x,2.46,pi/2)
    p.box(0,6.78,0,2.16,1.58,1.85,lime)
    pitch(p,0,7.56,0,2.35,2.12,.72,tile,lime)
    sash(face(f,x,3.54),0,6.97,1.12,.93,2)
  }
  for(const x of [-8.76,-1.76,8.77])stack(f,x,8.76,0,3,brick)
  const wing=walls(s,-908,2226,.97,12,7.3,5.93)
  pitch(wing,0,5.93,0,12,7.3,2.8,tile,lime)
  for(const k of sides){
    const p=face(wing,0,k*3.65,k===1?0:pi)
    for(const y of [1.61,4.36])for(const x of [-3,2])sash(p,x,y,1.13,1.47,2)
  }
}
function byre(s,x,z,yaw,w,d){
  const f=walls(s,x,z,yaw,w,d,3.23)
  pitch(f,0,3.23,0,w,d,d*.39,flag,lime)
  const n=Math.round(w/4.13)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    f.box(u,1.01,d/2+.05,w/n-.42,3.46,.12,oak)
    f.box(u,2.61,d/2+.15,w/n-.48,.34,.12,iron)
    for(const k of sides)f.beam(u+k*1.47,2.25,d/2+.18,u,.08,d/2+.18,.13,wood)
  }
}

export function hinkseyHill(s){
  farmhouse(s)
  barn(s,-902.5,2179.2,.793,28.6,true)
  barn(s,-882.3,2178.7,-.744,24.5,false)
  byre(s,-931,2207,.825,21.3,6.4)
  byre(s,-866,2195,2.371,23,5.4)
  byre(s,-869,2224,-2.21,26,5.8)
  byre(s,-884,2197,.81,11,3.2)
  byre(s,-822,2220,-.41,9,6)
  // NLS Berkshire 25-inch, plot 3. Stagger the shorter third rank
  // where the enclosure narrows. Leave daylight by the Chilswell path.
  closeStand(s,[
    [-845,2240,5.4,'orchard'],[-831,2255,4.9,'orchard'],[-816,2272,5.2,'orchard'],
    [-800,2287,4.3,'orchard'],[-785,2302,5.2,'orchard'],[-770,2317,4.5,'orchard'],
    [-829,2229,4.1,'orchard'],[-815,2244,5.3,'orchard'],[-800,2258,4.6,'orchard'],
    [-785,2275,5.4,'orchard'],[-769,2290,5.1,'orchard'],[-753,2306,4.4,'orchard'],
    [-798,2240,4.8,'orchard'],[-783,2256,5.6,'orchard'],[-768,2271,5.3,'orchard'],
    [-752,2284,4.7,'orchard'],[-737,2299,4.2,'orchard']
  ])
  rails(s,[[-946,2211],[-920,2189],[-888,2216],[-858,2183]])
  yardTrees(s,[[-942,2218,10.2],[-929,2251,10.2],[-916,2254,10.2],
    [-903,2242,10.2],[-895,2146,10.2],[-850,2182,10.2]])
}
