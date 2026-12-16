import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {crossRoads} from '../../survey/stCrossSurvey.js'
import {face,shell,pitch,wall,opening,door,stack,ash,trim,stone,shadow,lead,slate,oak,iron,pi,sides} from '../central/highSouthStone.js'
import {lancet,crest} from '../../colleges/collegeGothic.js'

const tile='#865542',rubble='#b5a484',R=pi/2

// Oxford Archaeology, St Cross Church, Feb 2009, figs 2 & 5, plates 2
// and 4. Datum and pitch checked against EA 1 m DSM/DTM and Earth at
// 1005,-131. Taunt 2298 (c.1905) and the c.1900 postcard reproduced by
// Oxford History show the sundial and Warren's 1892–94 clerestory.
function parish(){
  const f=site(0,0,1005,-160,.387)
  function masonry(x,z,w,d,h){
    f.box(x,h/2-.97,z,w,h+1.94,d,rubble)
    f.block(x,z,w,d)
  }
  masonry(0,0,6.29,6.48,12.42)
  for(const y of [6.55,7.04,11.99])f.box(0,y,0,6.67,.18,6.86,trim)
  for(const k of sides)for(const a of [face(f,0,k*3.23,k>0?0:pi),face(f,k*3.14,0,k*R)]){
    crest(a,6.47,12.42,5)
    opening(a,0,10.57,1.23,1.86,2,0)
    for(let j=-4;j<=4;j++)a.box(0,10.57+j*.195,.186,1.21,.087,.082,iron,0,0,.3)
    for(const i of [-1,0,1])a.box(.6*i,10.57,.24,.092,1.89,.121,trim)
  }
  f.cyl(2.51,10.42,2.63,.94,.94,7.04,ash,8)
  f.cyl(2.51,14.5,2.63,.054,1,1.36,lead,8)
  f.cyl(2.51,15.5,2.63,.037,.046,.82,iron,8)
  f.box(2.77,15.68,2.63,.55,.18,.034,iron)
  const dial=face(f,1.91,3.55)
  dial.box(0,10.57,0,1.49,1.62,.24,trim)
  for(let i=-4;i<=4;i++)dial.beam(0,11.19,.132,i*.16,9.91+.031*i*i,.139,.021,shadow)
  dial.beam(0,11.2,.13,0,10.67,.63,.042,iron)
  const west=face(f,-3.15,0,-R)
  for(const k of sides){
    west.box(2.56*k,2.78,.44,1.03,7.51,.95,rubble)
    west.box(2.56*k,6.54,.47,1.16,.22,1.12,trim,0,0,.49)
    west.box(2.56*k,1.01,.44,1.24,.28,1.16,trim)
  }
  lancet(west,0,.14,1.99,3.46,1,1.41)
  west.box(0,1.04,.172,1.88,2.53,.088,oak)
  for(const k of sides)west.box(0,1.08+k*.68,.241,1.82,.08,.04,iron)
  lancet(west,0,4.73,.55,1.33,1,.33)
  masonry(10.12,0,13.95,6.44,8.71)
  pitch(f,10.12,8.69,0,14.1,6.76,.68,lead,ash)
  for(const k of sides){
    masonry(7,k*5.77,19.98,5.14,5.33)
    f.box(7,6.16,k*5.77,20.38,.17,5.79,slate,0,0,k*.338)
    const a=face(f,7,k*8.34,k>0?0:pi)
    a.box(0,5.04,.08,20.28,.28,.42,trim)
    a.box(0,.56,.07,20.35,.28,.35,stone)
    for(const u of [-7.25,-1.76,2.28,6.49]){
      if(k===1&&u===-1.76)continue
      lancet(a,k*u,1.04,2.11,3.2,3,1.01)
    }
    for(const u of [-9.72,-4.73,.38,4.51,9.81]){
      a.box(k*u,2.12,.29,.62,5.1,.86,rubble)
      a.box(k*u,4.67,.29,.72,.21,1,trim,0,0,.44)
      a.box(k*u,1.1,.29,.75,.19,1,trim)
    }
    for(const j of sides){
      const end=face(f,7+j*9.99,k*5.77,j*R)
      lancet(end,0,1.28,2.55,3.21,3,1.09)
      // Close the triangular ends of the aisle lean-tos.
      const rake=face(f,7+j*9.89,k*5.77,j*R)
      for(let i=0;i<13;i++){
        const h=1.74*(1-i/13)
        rake.box(k*j*(6-i)*.395,5.32+h/2,0,.403,h,.18,rubble)
      }
    }
    const clerestory=face(f,10.12,3.22*k,k>0?0:pi)
    for(const u of [-5.14,-1.88,2.01,5.31])opening(clerestory,u*k,7.81,1.38,.74,3,0)
    clerestory.box(0,8.57,.08,14.2,.24,.39,trim)
  }
  // South porch doors, gabled hood and the two yews in Taunt's view.
  const p=face(f,5.23,10.84)
  p.box(0,1.26,-1.25,3.41,4.16,2.51,rubble)
  p.block(0,-1.25,3.41,2.51)
  pitch(face(p,0,-1.25,R),0,3.33,0,2.62,3.44,1.42,lead,rubble)
  for(const k of sides)p.beam(k*1.8,3.34,.17,0,4.84,.17,.18,trim)
  lancet(p,0,.08,1.89,3.48,1,1.18)
  p.box(0,1.06,.16,1.83,2.54,.082,oak)
  for(let j=-5;j<=5;j++)p.box(j*.163,1.08,.226,.024,2.43,.043,iron)
  masonry(21.42,0,9.02,6.21,5.92)
  pitch(f,21.42,5.91,0,9.04,6.61,1.97,slate,rubble)
  lancet(face(f,25.93,0,R),0,1.53,3.16,4.03,3,1.61)
  for(const u of [19.95,23.2])lancet(face(f,u,3.11),0,1.41,1.09,2.85,1,.84)
  masonry(19.63,-7,5.53,8.04,5.62)
  pitch(f,19.63,5.62,-7,5.56,8.11,1.81,slate,rubble)
  masonry(24.05,-5.14,3.73,4.41,4.93)
  pitch(f,24.05,4.93,-5.14,3.81,4.46,1.25,lead,stone)
  lancet(face(f,19.63,-11.02,pi),0,1.71,2.33,2.86,2,1.01)
}

// School and master's house HE 1047130. Oxford History, Holywell School,
// 1876 and 1900 plan details, school and lodge photographs. The separate
// infants' room faces the yard. Lost vicarage roofs are interpretive.
function school(){
  const p=site(0,0,1002,-88,.37)
  const a=face(p,0,0,pi)
  a.w=7.52
  shell(a,7.1,5.07,2.63,rubble,tile)
  const porch=face(a,0,2.04)
  porch.gable(0,3.08,-1.03,2.29,2.8,5.14,tile,R)
  for(const k of sides){
    porch.box(k*1.285,4.47,-1.05,2.36,.155,3.96,tile,R,0,k*.82)
    porch.beam(k*2.63,3.01,.095,0,5.99,.095,.152,trim)
    for(const v of [1,2]){
      porch.box(k*v*1.19,1.43,0,.27,3.42,.31,ash)
      porch.beam(k*v*1.19,2.29,0,k*1.75,3.08,0,.16,trim)
    }
  }
  porch.box(0,3,0,5,.2,.37,trim)
  door(a,0,1.53,2.61)
  for(const k of sides)opening(a,k*2.44,1.7,1.01,1.42,2,0)
  const wing=face(p,-3.48,10.32,-R)
  wing.w=12.7
  shell(wing,6.47,4.56,3.1,rubble,tile)
  const end=face(wing,6.35,-3.24,R)
  lancet(end,0,1.69,3.01,4.33,3,1.71)
  for(const u of [-3.99,-.69,4.19])lancet(wing,u,1.4,1.29,2.13,2,.53)
  const stair=face(wing,-3.71,1.25)
  stair.w=2.32
  shell(stair,1.4,5.03,1.26,stone,tile)
  door(stair,0,1.14,2.39)
  for(let i=0;i<14;i++)stair.box(3.81-i*.27,.102*i,.6,.28,.204*i+.11,1.26,stone)
  stair.beam(4,.77,1.28,0,3.81,1.28,.178,ash)
  stair.block(1.94,.59,4.21,1.34)
  stack(a,2.33,7.57,-2.66,3,stone)
  const infants=face(p,10.61,15.71)
  infants.w=10.3
  shell(infants,6.69,4,2.36,rubble,tile)
  for(const x of [-3.3,0,3.3])lancet(infants,x,1,1.56,2.41,2,.61)
  const v=face(p,-3.13,27.22,-R)
  v.w=12.39
  shell(v,13.56,6.61,3.92,stone,tile)
  for(const f of [v,face(v,6.2,-6.77,R),face(v,-6.2,-6.77,-R)]){
    for(const u of [-4,0,4]){
      opening(f,u,4.96,1.77,1.87,3)
      if(f===v&&!u)door(f,u)
      else opening(f,u,1.74,1.82,1.87,3)
    }
    stack(f,3.11,10.46,-5.53,3,stone)
  }
}

// Underwood's Episcopal Chapel (1848) stood astride the principal
// avenue. Plan from OS 1876, fig. 5 and Oxford History's 1900 cemetery
// inset. Roof, tracery and distribution of burial markers inferred.
function chapel(){
  const a=site(0,0,1033,-120,.34)
  a.w=12.6
  const rear=shell(a,6.87,4.44,3.72,rubble,slate)
  for(const side of [a,rear]){
    for(const x of [-4.6,-1.53,1.53,4.6])lancet(side,x,1.21,1.27,2.54,2,.85)
    for(const x of [-6,-3,0,3,6]){
      side.box(x,1.49,.24,.46,3.89,.71,stone)
      side.box(x,3.49,.24,.58,.22,.85,trim,0,0,.41)
    }
  }
  const west=face(a,-6.31,-3.43,-R)
  lancet(west,0,.07,1.93,3.44,1,1.17)
  west.box(0,1.06,.17,1.81,2.42,.09,oak)
  lancet(west,0,4.51,1.27,1.85,2,.72)
  lancet(face(a,6.31,-3.43,R),0,1.41,3.24,4.46,3,1.64)
  west.box(0,8.42,0,.115,1.48,.13,trim)
  west.box(0,8.72,0,.89,.12,.13,trim)
}

export function holywellChurch(s){
  parish()
  chapel()
  school()
  for(const line of [
    [[999,-164],[997,-159]],
    [[995,-154],[992,-148],[981,-122],[969,-93],[971,-90]],
    [[972,-83.6],[980,-84.5],[995,-90]],
    [[1008,-86],[1020,-82],[1050,-70],[1089,-54],[1101,-49],[1106,-53],[1125,-121],[1121,-128],[1031,-146],[1029,-143],[1019,-135]],
    [[987,-98],[982,-92]],
    [[953,-53],[996,-37],[997,-39]],
    [[1001,-46],[1020,-81]]]){
    for(let i=1;i<line.length;i++)wall(...line[i-1],...line[i],1.17,rubble)
  }
  // Openings across the wall between the two burial grounds.
  for(const [x,z] of [[971,-90],[972,-83.6],[978,-91],[982,-92]]){
    const g=site(0,0,x,z,.4)
    g.box(0,.86,0,.53,2.46,.53,ash)
    g.box(0,2.08,0,.71,.18,.71,trim)
    g.cyl(0,2.36,0,.02,.39,.42,stone,4,0,0,pi/4)
    g.block(0,0,.52,.52,false)
  }
  const paths=crossRoads.flatMap(([line,w])=>line.slice(1).map(([u,v],j)=>{
    const [a,b]=line[j],dx=u-a,dz=v-b
    return (x,z)=>{
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      return (x-a-t*dx)**2+(z-b-t*dz)**2<(w/2+1.22)**2
    }
  }))
  let seed=1848
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  function marker(x,z,j){
    if(paths.some(near=>near(x,z)))return
    const a=-.36+.04*random(),c=['#bbae97','#b8ac8d','#938772','#cac2ac','#9f9686'][j%5]
    const h=.63+.69*random()
    const slab=(u,v,w,d,r,col=c)=>s.box(x+u*.935,v,z+u*.352,w,r,d,col,a)
    slab(0,.091,1.86,.81,.216)
    if(j%11===3){
      slab(0,.39,1.72,.79,.56)
      slab(0,.71,1.94,.98,.106,trim)
    }else if(j%5===2){
      slab(-.66,.29,.51,.61,.32)
      slab(-.66,.97,.154,.158,1.28)
      slab(-.66,1.31,.153,.72,.163)
    }else{
      slab(-.71,h/2,.17,.61,h)
      s.cyl(x-.664,h,z-.25,.304,.304,.169,c,12,pi/2,0,a)
      for(let i=0;i<3;i++)slab(-.62,h-.105*i,.014,.28+i*.044,.027,'#887e6b')
    }
    s.obstacle(x,z,1.79,.74,a)
  }
  for(let j=0;j<22;j++)for(let i=0;i<35;i++){
    const x=1026+j*3.94-i*.62,z=-138+j*1.02+i*2.09
    if(x<1020&&z< -111||z< -130&&x<1046||x>1113+(z+108)*-.3||z> -80+.39*(x-1020)||z< -115&&x<1043||random()<.37)continue
    marker(x,z,i*37+j)
  }
  for(let i=0;i<19;i++)for(let j=0;j<5;j++){
    const x=996+j*3.07-i*.88,z=-145+i*2.32+j*1.31
    if(z< -149+(x-1000)*.41||z> -110-(x-990)*.83||random()<.21)continue
    marker(x,z,i*7+j)
  }
  for(const [x,z,h] of [[981,-100,10],[987,-115,12],[1005,-133,8],[1014,-139,9],[996,-142,8],[1016,-116,8],[988,-90,10],[1008,-93,11],[1012,-69,8],[982,-59,10],[1052,-123,9],[1054,-81,8],[1104,-112,12],[1080,-78,7]]){
    tree(s,x,z,h)
  }
  for(let i=0;i<10;i++){
    tree(s,1036+i*8.42,-140.4+i*1.85,7+3*random())
    tree(s,1017+i*8.33,-85+i*3.21,6+4*random())
  }
  for(const k of sides){
    const x=1004.4+k*2.66,z=-145.1+k*1.05
    s.cyl(x,1.12,z,.12,.17,2.28,oak,7)
    s.ball(x,2.15,z,.81,2.19,.93,'#364b2b')
  }
}
