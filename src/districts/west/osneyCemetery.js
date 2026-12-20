import {tree} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {run,face,sash,door,opening,stack,arch,oak,cream,stone,iron,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {range} from './thomasFabric.js'
import {light} from '../north/magdalen.js'

// Osney Lane, c.1911. OS 25-inch, St Mary's Cemetery and site of the
// abbey. Oxford Heritage Walks IV pp 10–11 for dates and memorials.
// The City Council's West End Spatial Framework appendix p 263 shows
// the timbered entrance from the lane. Earth plan and north oblique at
// -531,491 give the roof span, depth and set-back of the surviving gate.
const timber='#645141',pale='#9c8469',rubble='#ac9979',tile='#705246'
function gate(){
  const f=site(0,0,-530.94,486.45,-.193)
  for(const k of sides){
    const x=k*1.36
    masonry(f,x,.013,0,1.02,.84,3.46,rubble)
    f.box(x,.45,0,1.084,.15,3.53,cream)
    f.block(x,0,1.02,3.46)
    f.box(x,2.81,0,.186,.218,4.11,timber)
    for(let i=-9;i<=9;i++)f.box(k*1.69,.965,i*.175,.112,1.02,.161,i%2?timber:pale)
    for(const y of [.58,1.45,2.81])f.box(k*1.69,y,0,.18,.168,3.48,timber)
    for(let i=-1;i<=1;i++){
      const z=i*1.58
      for(const a of [.926,1.686])f.box(k*a,1.69,z,.203,2.63,.19,timber)
      if(i<1)f.beam(k*1.69,2.07,z,k*1.69,2.79,z+.77,.123,timber)
      if(i> -1)f.beam(k*1.69,2.07,z,k*1.69,2.79,z-.77,.123,timber)
    }
    for(const j of sides){
      const z=j*1.57
      for(let i=0;i<4;i++)f.box(k*(1.055+i*.177),.976,z,.159,.89,.101,i%2?timber:pale)
      for(const y of [.62,1.4])f.box(x,y,z,.88,.15,.19,timber)
      if(k>0)f.box(0,3.81,z,.197,1.4,.19,timber)
      f.box(x,2.7,z,.91,.152,.18,timber)
      if(k>0)f.box(0,3.196,z,2.81,.134,.188,timber)
      // Curved arch braces join the king post and short tie beam.
      for(let i=0;i<7;i++){
        const u=i/7,v=(i+1)/7
        f.beam(k*.91*(1-u*u),2.24+.96*u,z,k*.91*(1-v*v),2.24+.96*v,z,.144,timber)
      }
      f.beam(0,4.64,j*2.02,k*2.11,2.53,j*2.02,.182,pale)
      f.beam(0,4.42,z,k*1.74,2.74,z,.243,timber)
    }
    // The inward-opening boarded leaves lie against the side benches.
    for(let i=0;i<6;i++)f.box(k*.896,.833,-1.34+i*.144,.114,1.47,.138,timber)
    for(const y of [.36,1.29])f.box(k*.82,y,-.98,.07,.122,.85,iron)
    f.box(x,.629,0,.61,.125,2.94,timber)
    f.box(k*1.054,3.581,0,2.98,.138,4.22,tile,0,-k*pi/4)
  }
  f.box(0,4.655,0,.18,.143,4.34,pale)
}
function chapel(){
  // Underwood, 1848 (Jackson's Oxford Journal 16 Sep). The OS footprint
  // steps in at the west door. Roof pitch, tracery and stonework inferred
  // from his contemporary mortuary chapels at the other Oxford grounds.
  const f=run(-520.81,523.21,-509.65,523.75)
  const d=5.88,h=4.62,r=3.55
  const back=range(f,d,h,r,rubble,'#625d53',0,'rubble')
  for(const g of [f,back]){
    for(const x of [-3.47,0,3.47])light(g,x,1.515,1.29,1.769,2)
    g.box(0,.63,.05,11.38,.161,.271,stone)
    for(const x of [-5.21,-1.75,1.75,5.21]){
      masonry(g,x,1.18,.257,.489,3.22,.646,rubble,0,'ashlar')
      g.box(x,2.97,.172,.414,1.38,.45,stone)
      for(const [y,z] of [[2.52,.37],[3.74,.219]])g.box(x,y,z,.57,.151,.591,cream,0,0,.451)
    }
  }
  const front=face(f,-f.w/2,-d/2,-pi/2)
  const east=face(f,f.w/2,-d/2,pi/2)
  light(east,0,1.57,2.63,2.47,3)
  for(const g of [front,east]){
    for(const k of sides)g.beam(k*3.09,h,.151,0,h+r+.197,.151,.261,cream)
    g.box(0,h+r+.67,0,.167,1.53,.188,cream)
    g.box(0,h+r+.926,0,.91,.165,.188,cream)
  }
  // Short west porch with a pointed double door and a quatrefoil above.
  const porch=face(front,0,.926)
  porch.w=3.37
  range(porch,1.08,2.72,1.91,stone,tile,1,'ashlar')
  for(const k of sides){
    porch.beam(k*1.83,2.69,.21,0,4.73,.21,.181,cream)
    porch.box(k*.879,1.01,.078,.17,2.42,.21,cream)
    for(let j=0;j<6;j++){
      const x=(j+.5)/6,y=2.16+.94*Math.sqrt(1-x)
      porch.box(k*.129*(j+.5),y/2-.12,.086,.124,y+.24,.125,oak)
      const t=j/6,T=(j+1)/6
      porch.beam(k*.881*(1-t*t),2.12+1.17*t,.14,k*.881*(1-T*T),2.12+1.17*T,.14,.176,cream)
    }
    for(const y of [.45,1.89])porch.box(k*.427,y,.167,.688,.083,.066,iron)
    porch.ball(k*.14,1.21,.193,.056,.056,.061,iron)
  }
  front.cyl(0,5.83,.113,.814,.814,.242,cream,24,0,pi/2)
  for(let i=0;i<4;i++)front.cyl(.32*Math.cos(i*pi/2),5.83+.32*Math.sin(i*pi/2),.269,.295,.295,.091,iron,12,0,pi/2)
}
function lodge(){
  // 1867 lodge, OHC R.5.2, 417. OS 25-inch return against the garden
  // wall. The cottage elevations and details of the roof are conjectural.
  const f=run(-533.93,494.1,-541.66,495.68)
  const back=range(f,5.57,3.55,3.67,'#b7a284',tile,1,'rubble')
  for(const k of sides){
    opening(f,k*2.22,1.71,1.68,1.52,2)
    sash(back,k*2.21,1.74,1.17,1.6)
    f.beam(k*4.01,3.48,.178,0,7.37,.178,.183,cream)
    f.beam(k*1.21,5.93,.108,k*1.21,4.83,.108,.127,timber)
  }
  door(f,0,.991,2.18,'#2e3d34')
  arch(f,0,2.4,.74,.59,.23,.171)
  opening(f,0,4.53,1.58,1.51,2)
  const side=face(f,-f.w/2,-2.785,-pi/2)
  for(const k of sides)sash(side,k*1.29,1.76,1.29,1.57)
  const scullery=face(f,3.79,2.93)
  scullery.w=4.61
  range(scullery,5.42,2.74,1.95,'#aa9373',tile,1,'rubble')
  opening(scullery,0,1.47,1.65,1.43,2)
  stack(f,2.43,6.32,-2.69,3,'#96573f')
}
function boundary(points){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[A,B]=points[i],length=Math.hypot(A-a,B-b)
    const n=Math.ceil(length/5.24)
    for(let j=0;j<n;j++){
      const f=site(0,0,a+(A-a)*(j+.5)/n,b+(B-b)*(j+.5)/n,Math.atan2(B-b,A-a))
      masonry(f,0,.261,0,length/n+.023,1.68,.407,rubble)
      f.box(0,1.167,0,length/n+.032,.182,.516,stone)
      f.block(0,0,length/n,.41,false)
    }
  }
}
function memorial(s,x,z,h,c,steps=1){
  for(let i=0;i<steps;i++)s.box(x,.078+i*.157,z,1.1-i*.178,.177,1.1-i*.178,c)
  const base=steps*.157
  s.box(x,base+.195,z,.414,.429,.414,c)
  s.box(x,base+h*.5,z,.149,h,.163,c)
  s.box(x,base+h*.748,z,.148,.162,h*.437,c)
  s.block(x,z,.95,.95,false)
}
function burials(s){
  // Sections follow the paths. Individual grave positions and the extent
  // of occupation in the southern extension are illustrative. Many early
  // stones and kerbs disappeared in the 1960s (Faculty list, 1964).
  const colours=['#9b907e','#cbc1ac','#b3a890','#b5aa94','#a6987f','#827b70']
  let state=1848
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
  // A north and south edge for each patch leaves the diagonal avenues clear.
  function rows(b,B,x,X,u,U,density){
    const count=Math.ceil((B-b)/2.29)
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,L=x+(u-x)*t,R=X+(U-X)*t
      const n=Math.floor((R-L)/3.39)
      for(let i=0;i<n;i++){
        if(random()>density)continue
        const a=L+(i+.5)*(R-L)/n,z=b+t*(B-b)
        const c=colours[Math.floor(random()*colours.length)]
        const h=.615+random()*.71,x=a-.815
        if(random()<.14){
          memorial(s,x,z,h+.48,c)
          continue
        }
        s.box(x,h/2-.081,z,.17,h+.216,.77,c)
        s.box(x,.123,z,.391,.272,.949,c)
        if(random()<.73)s.ball(x,h,z,.084,.19,.384,c)
        else{
          s.box(x,h,z,.216,.118,.874,c)
          s.box(x,h+.13,z,.184,.218,.48,c)
        }
        if(random()<.21){
          s.box(a,.072,z,2.12,.262,.891,c)
          s.box(a,.267,z,2.23,.143,.982,c)
        }else if(random()<.56){
          for(const k of sides)s.box(a,.032,z+k*.431,1.92,.218,.107,c)
          s.box(a+.92,.032,z,.099,.218,.889,c)
        }
        s.block(a,z,2.05,.921,false)
      }
    }
  }
  rows(487,514,-521,-490,-513,-482,.37)
  rows(505,524,-550,-531,-549,-527,.64)
  rows(529,549,-518,-496,-514,-489,.63)
  rows(532,591,-537,-525,-526,-510,.66)
  rows(532,595,-550,-542,-544,-532,.46)
  rows(552,592,-513,-488,-504,-474,.53)
  rows(600,607,-539,-509,-538,-506,.43)
  rows(557,597,-479,-472,-465,-460,.44)
  rows(618,638,-497,-471,-493,-465,.18)
  rows(613,640,-535,-515,-532,-512,.21)
  // Banting family, three steps near the gate, and Axtell's stone cross
  // near the railway (Walks IV p 11). Positions within each plot inferred.
  memorial(s,-525.69,492.83,2.68,cream,3)
  memorial(s,-478.32,534.7,2.26,stone,2)
}

export function osneyCemetery(s){
  boundary([[-532.62,485.03],[-545.56,487.86],[-551.26,489.44],[-554,492.74],
    [-555,497.76],[-553.63,526],[-544.56,610.22],[-540.88,666],[-431.68,659],
    [-453.42,591],[-470.62,519],[-482.95,475.12],[-529.53,484.42]])
  gate()
  lodge()
  chapel()
  burials(s)
  for(const [a,b,h] of [[-523.71,499.41,8.74],[-531.92,503.51,7.33],
    [-526.84,515.72,8.97],[-520.68,513,8.14],[-508.78,514.11,8.4],
    [-504.11,521,7.68],[-520.86,527.63,5.92],[-508.47,526.82,7.78],
    [-541.41,540.86,8.36],[-503,568,7.83],[-515,608,6.92]])
    tree(s,a,b,h,1848,true)
  for(const [a,b,h] of [[-514,486,11],[-489,488,14],[-548,504,8],[-548,533,12],
    [-547,557,13],[-535,559,11],[-489,521,9],[-476,519,14],[-469,549,15],
    [-457,578,12],[-533,591,9],[-523,606,12],[-494,598,14],[-468,619,12],
    [-524,632,10],[-453,631,12],[-540,638,14],[-488,647,10]])
    tree(s,a,b,h,1848)
}
