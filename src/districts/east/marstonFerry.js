import * as T from 'three'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../../architecture/materials.js'
import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {parcel,lawn,path,gravel} from '../../landscape/cover.js'
import {plot,house,door,board,tile,window} from './marstonFabric.js'
import {face,pitch} from '../../architecture/range.js'

// The ferry is upstream of the modern road bridge. On the OS survey the
// western carriage road ends at the field gate. A footpath continues to
// the landing, then resumes on the opposite bank below the Victoria Arms.
export const ferryRoads=[
  [[[157,-2234],[273,-2268],[306,-2276],[381,-2282],
    [475,-2311],[525,-2317],[615,-2333],[639,-2338]],5.26,false],
  [[[639,-2338],[679,-2372],[728,-2415],[775,-2458],[799,-2481],[804,-2483],[809,-2483],[866,-2476],
    [903,-2472],[934,-2469]],1.82,false],
  [[[958,-2469],[966,-2469],[983,-2473],[994,-2473.5],[1000,-2474],[999,-2480],[1008,-2487],[1032,-2489],
    [1116,-2495],[1161,-2498],[1274,-2486],[1425,-2472],[1481,-2455],[1558,-2430]],1.91,false],
  [[[999,-2480],[990,-2540],[980,-2624],[959,-2720],[936,-2800]],1.57,false],
  [[[1000,-2474],[1001,-2424],[985,-2398],[972,-2352],[955,-2298],
    [917,-2225],[889,-2157],[843,-2068],[771,-1877],[747,-1824],[711,-1745]],1.46,false],
  [[[157,-2234],[167,-2318],[169,-2484],[126,-2590],[87,-2700]],1.64,false],
  [[[639,-2338],[634,-2394],[627,-2464],[622,-2491],[620,-2508],[612.5,-2524]],1.58,false],
  [[[804,-2483],[801,-2354],[801,-2187],[623,-2160]],1.38,false]
]

// OS centre and half breadth. EA LiDAR water samples along this reach
// are 55.93–55.94 m OD. Preserve the rise to the old inn on the east bank.
const line=[
  [533,-2810,11],[568,-2785,11.7],[618,-2766,10.9],[653,-2750,10],
  [691,-2741,10.6],[711,-2726,9.1],[733,-2700,9.4],[768,-2669,8.9],
  [802,-2612,9.8],[835,-2587,10.1],[886,-2548,10.4],[928,-2513,11.4],
  [942,-2498,12.2],[948,-2480,13.8],[946,-2469,12.5],[944,-2455,10.9],
  [945,-2440,10.8],[955,-2420,9.7],[957,-2401,9.4],[950,-2388,10.7],
  [951,-2362,11],[943,-2325,11.2],[924,-2283,10.1],[900,-2233,11.3],
  [886,-2197,11.3],[854,-2133,11],[836,-2080,11],[811,-2018,10.1]
]
const level=55.94-64
export function gradeFerry(){
  gradeTerrain(495,-2818,992,-1998,(X,Z,h)=>{
    const [x,z]=grid(X,Z)
    if(z< -2818||z> -1998||x<495||x>992)return h
    let bank=100
    for(let i=1;i<line.length;i++){
      const [a,b,r]=line[i-1],[A,B,R]=line[i]
      if(z<b-20)break
      if(z>B+20)continue
      const u=A-a,v=B-b,t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1)
      bank=Math.min(bank,Math.hypot(x-a-t*u,z-b-t*v)-r-(R-r)*t)
    }
    const edge=T.MathUtils.smoothstep(bank,-.6,5.4)
    return T.MathUtils.lerp(level-.12,h,edge)
  })
}
const K=[-1,1],pi=Math.PI,oak='#5c4431',elm='#99734f',pale='#d7c39d',dark='#393b36'
export {line as ferryChannel,level as ferryLevel}
function river(s){
  for(let i=1;i<line.length;i++){
    const [a,b,r]=line[i],[x,z]=line[i-1]
    s.obstacle((a+x)/2,(b+z)/2,2*r-(Math.abs(b+2469)<20?7:2.4),Math.hypot(a-x,b-z),Math.atan2(a-x,b-z))
  }
}

export function landingHeight(x,z){
  if(Math.abs(x-803.7)<3.2&&Math.abs(z+2483)<1.07)return plankHeight(x)
  const u=Math.abs(x-946)-11.82
  if(Math.abs(z+2469)>1.12||u< -2.12||u>6.5)return null
  const top=level+.455+Math.max(0,Math.min(1.91,u-2))*.051
  if(u<3.91)return top
  return T.MathUtils.lerp(top,heightAt(...world(x,z)),T.MathUtils.smoothstep(u,3.91,6.5))
}

// Oxford Preservation Trust 1991 account and the captions to Taunt
// HT04951 (1885) and the frozen river (1887), thames.me.uk/s02425.htm.
// The hawser and anchorage are recorded. Dimensions and tackle inferred.
function landing(s){
  const p=s.level(945,-2469)
  const f=placed(p,946,-2469,0,level-p.height)
  for(const k of K){
    const dock=placed(f,k*11.82,0,k<0?pi:0,0)
    for(let j=-9;j<=9;j++)dock.box(j*.223,.36,0,.211,.19,2.24,j%3?elm:'#846043')
    for(const a of K){
      dock.box(0,.18,a*.82,4.28,.21,.18,oak)
      for(const i of [-1.8,0,1.8]){
        dock.cyl(i,.09,a*1.04,.113,.14,1.46,oak,9)
        dock.cyl(i,.74,a*1.04,.122,.122,.09,dark,9)
      }
      dock.beam(2,.37,a*.91,3.81,.48,a*.91,.14,oak)
      dock.cyl(1.28,.69,a*.92,.083,.119,.57,oak,8)
      dock.cyl(1.28,.92,a*.92,.132,.132,.074,dark,8)
    }
    for(let j=0;j<8;j++)dock.box(2.175+j*.23,.383+j*.0117,0,.221,.16,2.04,elm,0,.051)
    // Tall oak anchorage upright, cap and tackle. The ropes clear the
    // centre of the landing and run down the outside of the punt.
    const post=placed(f,14.96*k,-1.3,0,0)
    post.box(0,1.21,0,.238,3.48,.238,oak)
    post.obstacle(0,0,.25,.25)
    post.box(0,2.94,0,.32,.16,.32,dark)
    for(const h of [1.28,1.51,2.26])post.box(0,h,0,.27,.071,.27,dark)
    post.cyl(-k*.19,1.37,0,.131,.131,.102,dark,10,0,pi/2)
    post.beam(0,2.08,0,k*1.11,.49,0,.134,oak)
    // Each bank addresses its own approaching path.
    const sign=face(post,-k*.23,0,k*pi/2)
    sign.box(0,2.54,.374,1.57,.51,.112,oak)
    sign.sign('FERRY',0,2.54,.441,1.51,.439,oak,pale)
    for(const j of K)sign.box(j*.769,2.54,.448,.071,.51,.061,pale)
  }
  for(let i=0;i<20;i++){
    const sag=t=>1.37-.37*(1-t*t)
    const u=i/10-1,v=u+.1
    f.beam(14.81*u,sag(u),-1.3,14.81*v,sag(v),-1.3,.043,'#90734d')
  }
  // A flat-bottomed wooden ferry alongside the western landing.
  const boat=placed(f,-6.61,.12,-.046,.07)
  for(let i=-13;i<=13;i++){
    const x=i*.213,t=Math.max(0,(Math.abs(x)-1.98)/.81),h=t*t*.31
    boat.box(x,h,0,.218,.11,1.83-.33*t,elm,0,Math.sign(x)*t*.57)
    for(const k of K){
      boat.box(x,h*.32+.211,k*(.94-.165*t),.227,.55,.112,oak,Math.sign(x)*k*t*.19)
      boat.box(x,h*.32+.504,k*(.94-.165*t),.23,.065,.16,pale,Math.sign(x)*k*t*.19)
    }
  }
  for(const k of K){
    boat.box(2.86*k,.417,0,.106,.36,1.63,oak)
    boat.box(1.74*k,.39,0,.41,.093,1.84,'#aa835f')
    for(const x of [-2,-1,0,1,2])boat.box(x,.23,k*.85,.089,.45,.102,elm)
  }
  boat.beam(-2.54,.53,-.78,2.76,.54,.54,.084,'#b38d5e')
  boat.beam(-2.8,.52,-.41,-3.37,.69,-1.12,.035,'#bbaa86')
  for(const x of [-1.95,1.95]){
    boat.box(x,.72,-.9,.095,.61,.11,oak)
    boat.beam(x,.99,-.9,x,1.03,-1.31,.061,dark)
    boat.cyl(x,1.03,-1.31,.112,.112,.051,dark,10,pi/2)
  }
  for(let i=-8;i<=8;i++)boat.box(i*.214,.104,0,.192,.061,1.53,elm)
  for(const x of [-2.19,2.19]){
    boat.cyl(x,.61,.77,.054,.069,.27,oak,7)
    boat.cyl(x,.73,.77,.093,.093,.051,dark,7)
  }
}


// OS 25-inch SP 518 090, F.B. at the corner of parcel 155. This is
// a plank crossing of a field drain, separate from the ferry. Use the
// bank levels at either end rather than following the channel bottom.
function plankHeight(x){
  const h=heightAt(...world(800.5,-2483)),H=heightAt(...world(806.9,-2483))
  return T.MathUtils.lerp(h,H,(x-800.5)/6.4)+.109
}
function footbridge(s){
  const x=803.7,z=-2483,level=s.level(x,z)
  const f=placed(level,x,z,0,plankHeight(x)-level.height)
  const rise=(plankHeight(806.9)-plankHeight(800.5))/2
  for(let j=-12;j<=12;j++)f.box(j*.256,j*.08*rise-.069,0,.246,.138,2.12,j%2?elm:'#876448',0,Math.atan(rise/3.2))
  for(const k of K){
    f.beam(-3.2,-rise-.19,k*.84,3.2,rise-.19,k*.84,.216,oak)
    for(const j of [-1,0,1]){
      if(j===0&&k===1)continue
      const x=j*2.61
      f.box(x,.119+j*rise,k*.94,.126,2.26,.151,oak)
      f.obstacle(x,k*.94,.126,.151)
    }
    // A single rail to leave the way south open.
    for(const y of [.52,1.07])f.beam(0,y,-.94,k*2.86,y+rise*k,-.94,.093,elm)
  }
  f.obstacle(0,-.94,5.78,.09)
  path([[803,-2491],[803.7,-2483],[803,-2473],[802,-2447],[801,-2411]],1.82,{colour:'#626a47',height:.22})
  for(let i=0;i<13;i++){
    const z=-2478+i*3.8
    s.ball(802.9+.52*Math.sin(i),.34,z,1.06,.63,1.76,i%2?'#73823f':'#7b7d44')
  }
}
function hedgerow(s,line,h=1.44){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],d=Math.hypot(a-x,b-z),n=Math.ceil(d/4.5)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,w=d/n,y=h+.19*Math.cos(3.5*x+j)
      const f=plot(s,x+(a-x)*t,z+(b-z)*t,Math.atan2(z-b,a-x))
      f.box(0,y/2-.32,0,w+.03,y+.64,.74,'#516534')
      for(const k of K)f.ball(k*.229*w,y-.06,.12*Math.sin(j),w*.332,.47,.64,
        ['#65763f','#526735','#647944'][(i+j)%3])
      f.obstacle(0,0,w,.71)
    }
  }
}
function fieldGate(s,x,z,angle,w){
  const f=plot(s,x,z,angle)
  for(const k of K){
    f.box(k*w/2,.44,0,.19,2.24,.21,oak)
    f.box(k*w/2,1.51,0,.23,.091,.24,dark)
    f.obstacle(k*w/2,0,.2,.22)
  }
  const leaf=face(f,-w/2,w*.45,pi/2)
  for(const h of [.27,.53,.79,1.05,1.31])leaf.box(0,h,0,w*.9,.075,.089,elm)
  for(const k of K)leaf.box(k*w*.41,.77,0,.096,1.25,.087,oak)
  leaf.beam(-w*.41,.25,.06,w*.41,1.32,.06,.091,oak)
  leaf.obstacle(0,0,w*.89,.09)
}
function meadowFarm(s){
  // Northern Meadow Farm, OS 25-inch SP 516 090, parcel 153. The
  // narrow range on the drive, return and detached cart shed survive
  // only as outlines here. Materials, roofs and gate details inferred.
  const main=house(s,602.92,-2523.21,12.21,7.14,.227,4.59,'brick')
  const wing=face(main,4.09,-5.42,pi/2)
  masonry(wing,0,1.69,0,3.7,5.82,4.03,'#ab694c',0,'brick')
  pitch(wing,0,4.6,0,3.7,4.03,1.83,'#655954','#ab694c')
  wing.block(0,0,3.7,4.03)
  const barn=house(s,615.07,-2501.18,8.74,4.97,1.82,3.08,'barn')
  for(const k of K)for(let j=-2;j<=2;j++)barn.box(j*1.21,2.91,k*2.51,.36,.13,.094,dark)
  parcel([[586.7,-2520.1],[608,-2525.72],[616.3,-2500.7],[592.1,-2494.52]],lawn)
  path([[619.5,-2510],[610,-2508],[605,-2513],main.point(.47,3.7)],2.81)
  path([[615,-2509],[618,-2514],[617.1,-2505.1]],2.13)
  hedgerow(s,[[596.4,-2522.8],[586.7,-2520.1],[592.1,-2494.52],[611,-2499.1]])
  hedgerow(s,[[592.1,-2494.52],[531,-2480.3],[465,-2471],[424,-2467]],1.1)
  for(const [x,z,h] of [[589,-2516,11],[592,-2507,8],[595,-2500,7],[602,-2501,5],[606,-2503,6],
    [602,-2531,10],[594,-2527,9],[614,-2494,8],[624,-2512,9],[620,-2522,8]])broadleaf(s,x,z,h)
}
function approach(s){
  meadowFarm(s)
  footbridge(s)
  // Gate on the last bend and the hedge to the farm track. The crossing
  // in the field, the turn to the ferry and the southward path are open.
  fieldGate(s,647.5,-2345.23,-.87,3.73)
  hedgerow(s,[[164,-2231],[273,-2263.3],[306,-2271.1],[384,-2277.8],[476,-2306.2],
    [525,-2312.5],[615,-2328.2],[642,-2334],[650,-2342]],1.09)
  hedgerow(s,[[162,-2240.3],[272,-2272.4],[305,-2280.7],[380,-2286.88],
    [473.2,-2315.5],[525,-2321.8],[615,-2337.6],[631,-2340.9]],1.24)
  hedgerow(s,[[631,-2340.9],[627,-2399.2],[619,-2465.7],[616,-2491]],1.32)
  hedgerow(s,[[645.2,-2348.1],[641.2,-2391.2],[634,-2463.3],[624.2,-2501.11]],1.11)
  for(const [x,z,h] of [[196,-2255,7],[227,-2250,9],[304,-2283,10],[379,-2275,10],
    [405,-2283,8],[466,-2316,7],[492,-2318,9],[548,-2313,10],[578,-2318,11],
    [636,-2329,12],[649,-2339,8],[649,-2357,9],[626,-2402,11],[620,-2453,9],
    [812,-2493,10],[786,-2475,7],[829,-2474,9],[877,-2469,6],[903,-2466,5]])broadleaf(s,x,z,h)
}

// Victoria Arms, SP 520 090. OS 25-inch parcel 53, the 1904 postcard
// catalogue and OPT's account of Biovois's Lycium arbours on the terrace.
// Use the tiled range surviving in Earth and EA DSM (c.7.3 m) without
// its modern wings, covered terrace or post-1959 access. Bays, hanging
// board, yard fittings and exact siting of the arbours inferred.
function inn(s){
  const f=placed(s.level(1010,-2479),1010.8,-2479.1,.09,0)
  function range(p,w,d,h,r,col,roof=tile){
    masonry(p,0,h/2-.88,0,w,h+1.76,d,col)
    p.block(0,0,w,d)
    p.gable(0,h,0,w,r,d,col)
    for(const k of K){
      p.box(0,h+r/2,k*d/4,w+.36,.17,Math.hypot(d/2,r)+.46,roof,0,0,k*Math.atan2(2*r,d))
      p.box(0,h-.09,k*(d/2+.1),w+.42,.16,.18,dark)
    }
    p.box(0,h+r+.1,0,w+.38,.17,.23,'#936347')
  }
  function light(p,u,y,w,h){
    p.box(u,y,.075,w+.2,h+.21,.18,pale)
    p.box(u,y,.178,w,h,.061,'#34484b')
    p.box(u,y,.229,.069,h,.084,pale)
    for(const j of K)p.box(u,y+j*h*.18,.236,w,.049,.07,pale)
    p.box(u,y-h/2-.11,.176,w+.45,.15,.43,pale)
  }
  range(f,17.49,6.69,5.26,2.19,'#ded1ae')
  const rear=placed(f,6.15,7.65,pi/2,0)
  range(rear,8.61,5.12,3.58,1.78,'#af9473')
  for(const k of K){
    const face=placed(f,0,k*3.345,k===1?0:pi,0)
    face.box(0,.18,.015,17.51,.41,.085,'#897664')
    face.box(0,5.035,.08,17.63,.125,.205,pale)
    if(k<0)board(face,7.73,.0,4.01,'VICTORIA ARMS','#324535')
    for(const x of [-6.76,-3.51,0,3.51,6.76]){
      if(k>0&&x>3)continue
      light(face,x,4.04,1.13,1.46)
      if(x)light(face,x,1.67,1.36,1.52)
    }
    face.box(0,1.19,.13,1.64,2.61,.28,pale)
    face.box(0,1.13,.32,1.3,2.31,.15,'#334736')
    face.box(0,1.65,.416,1.03,.84,.044,'#445456')
    for(const j of K){
      face.box(j*.284,.604,.413,.453,.77,.07,'#42594a')
      face.box(j*.186,1.65,.46,.046,.845,.046,pale)
      face.beam(j*.938,2.08,.096,j*.938,2.557,.87,.091,oak)
    }
    face.ball(.51,1.03,.465,.074,.074,.068,'#c39c5c')
    face.box(0,2.545,.634,2.26,.09,1.31,'#544e46',0,0,.104)
    face.box(0,2.75,.41,3.99,.58,.31,oak)
    face.sign('VICTORIA ARMS',0,2.75,.58,3.83,.54,oak,pale)
    face.box(0,.03,.55,1.96,.18,1.16,'#ac9e8b')
    for(const j of K)face.cyl(j*8.57,2.5,.18,.076,.087,5.63,dark,8)
    const end=placed(f,k*8.745,0,k*pi/2,0)
    for(const y of [1.68,4.08])for(const x of [-1.56,1.56])light(end,x,y,1.15,1.37)
    for(const j of K){
      end.beam(0,7.47,.17,j*3.55,5.19,.17,.151,pale)
      end.box(j*2.91,1.61,.124,.129,3.28,.14,oak)
      end.beam(j*2.91,2.71,.13,j*2.91,3.31,.854,.099,oak)
    }
    end.box(0,3.28,.51,6.14,.121,1.19,'#655952',0,0,.18)
    masonry(end,0,4.21,.14,1.11,8.42,.51,'#a15d45',0,'brick')
    end.box(0,7.98,.14,1.28,.13,.67,'#874935')
    end.box(0,8.21,.14,1.43,.19,.78,'#ae7156')
    for(const j of K)end.cyl(.287*j,8.68,.14,.151,.199,.81,'#92452e',9)
  }
  for(const k of K){
    const p=face(rear,0,2.56*k,k<0?pi:0)
    door(p,-.51,0,2.04,'#57503b')
    for(const x of [-2.78,2.16])window(p,x,1.55,0,1.08,1.18,1)
    p.cyl(-4.04,1.6,.17,.063,.079,3.92,dark,8)
  }
  const back=face(rear,-4.305,0,-pi/2)
  for(const k of K)window(back,k*1.16,1.43,0,1.42,1.44,1,3)
  window(back,0,3.94,0,.69,.68,1)
  const out=placed(s.level(1023,-2424),1023,-2424,.11,0)
  range(out,8.72,5.69,3.26,1.62,'#977653')
  for(const k of K){
    out.box(k*2.12,1.29,-2.87,3.46,2.65,.17,oak)
    for(const j of K){
      out.beam(k*2.12,.22,-2.98,k*2.12+j*1.61,2.51,-2.98,.116,elm)
      for(const h of [.41,2.29])out.box(k*2.12+j*1.19,h,-3,.99,.094,.074,dark)
    }
    out.box(k*2.12,2.85,-2.93,3.84,.21,.23,elm)
  }
  // Garden and service enclosure on opposite sides of the footpath.
  parcel([[962,-2477],[998,-2480],[999,-2420],[973,-2430],[973,-2456],[959,-2465]],lawn)
  parcel([[1002,-2482],[1045,-2486],[1045,-2466],[1004,-2463]],lawn)
  path([[1000,-2474],f.point(-4.3,5.6),f.point(0,5.6),f.point(0,3.55)],1.63)
  path([[1010,-2487],f.point(0,-3.44)],2.43)
  path([[1024,-2488],[1023,-2474],[1023,-2466],[1020,-2452],[1021,-2428]],2.1)
  parcel([[1020,-2480],[1027,-2481],[1027,-2467],[1020,-2467]],gravel)
  hedgerow(s,[[963,-2477],[982,-2479],[996,-2480]],1.04)
  hedgerow(s,[[1004,-2471],[1004,-2463],[1020,-2464]],1.12)
  hedgerow(s,[[1025,-2464.5],[1045,-2466],[1045,-2486],[1026,-2484.7]],1.38)
  hedgerow(s,[[1003,-2418.7],[1018,-2420.6]],.94)
  fieldGate(s,1022.8,-2464.41,.09,4.42)
  for(let i=0;i<4;i++){
    const z=-2468-i*4
    path([[1030,z],[1041,z-1]],2.52,{colour:'#725539',height:.04})
    for(let j=0;j<9;j++)s.ball(1030+j*1.35,.24,z-.122*j,.65,.31,.61,i%2?'#768844':'#65753c')
  }
  for(const [x,z] of [[1021,-2478],[1021.3,-2479.1],[1022.24,-2479.83]]){
    const c=plot(s,x,z)
    for(const k of K)c.cyl(0,.481+k*.239,0,k>0?.344:.394,k>0?.394:.344,.488,elm,12)
    for(const h of [.09,.43,.86])c.cyl(0,h,0,.393,.393,.061,dark,12)
    c.obstacle(0,0,.784,.784)
  }
  for(const [x,z] of [[987,-2476],[989,-2465],[990,-2459]]){
    const p=placed(s.level(x,z),x,z,0,0)
    for(const j of K)for(const k of K){
      p.cyl(j*1.1,1.11,k*1.59,.059,.092,2.62,oak,7)
      p.obstacle(j*1.1,k*1.59,.14,.14)
      p.ball(j*1.1,1.96,k*1.59,.39,.88,.53,'#677e38')
      p.beam(j*1.1,1.77,k*1.59,j*.45,2.42,k*1.59,.078,oak)
    }
    for(let i=-2;i<=2;i++){
      p.box(0,2.42,i*.8,2.54,.11,.138,oak)
      p.ball(i%2*.4,2.62,i*.8,1.55,.47,.82,i%2?'#68703f':'#5b6138')
    }
    for(const j of K){
      p.box(j*1.1,2.36,0,.099,.118,3.51,oak)
      p.box(.82,.81,j*1.13,.084,.67,.12,oak)
    }
    p.box(.82,.966,0,.1,.27,2.71,elm)
    p.box(.6,.46,0,.54,.13,2.71,elm)
    p.obstacle(.67,0,.6,2.71)
    for(const k of K)p.box(.6,.22,k*1.13,.39,.56,.11,oak)
  }
}

function riverside(s){
  for(const [x,z,h] of [[929,-2478,8],[927,-2459,10],[963,-2461,11],[969,-2479,8],
    [962,-2496,12],[964,-2449,8],[972,-2429,10],[932,-2448,6]])willow(s,x,z,h)
  for(const [x,z,yaw] of [[934.6,-2475,.15],[933.9,-2465,.13],[960,-2474,.18],[957,-2464,.18]]){
    const f=plot(s,x,z,yaw)
    for(const j of [-1,0,1]){
      f.cyl(0,.12,j*1.18,.108,.141,1.28,oak,8)
      f.box(.05,.25,j*1.18,.13,.22,1.18,elm)
    }
  }
  // Tufts of sedge on the waterline. Leave the landing open.
  for(const [x,z] of [[933,-2484],[934,-2477],[934,-2456],[934,-2448],
    [960,-2475],[962,-2482],[956,-2461],[956,-2451],[957,-2440]]){
    for(let i=-8;i<=8;i++){
      const a=x+.53*Math.sin(4*i),b=z+.31*i
      s.beam(a,-.16,b,a+.22*Math.cos(i),.58+.31*Math.sin(i*7),b+.21,.059,i%2?'#90834b':'#828143')
    }
  }
}

export function marstonFerry(s){
  riverside(s)
  approach(s)
  river(s)
  landing(s)
  inn(s)
  for(const [x,z,h] of [[980,-2444,9],[983,-2447,12],[996,-2487,10],
    [994,-2502,7],[1008,-2460,9],[930,-2517,7],[965,-2529,10],
    [966,-2386,8],[928,-2437,10],[937,-2371,8],[816,-2478,7],[824,-2479,10],
    [624,-2365,9],[617,-2350,7],[609,-2352,8],[280,-2280,9],[265,-2275,8]])
    tree(s,x,z,h)
}
