import * as T from 'three'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'
import {tree} from '../../landscape/trees.js'

// The ferry is upstream of the modern road bridge. On the OS survey the
// western carriage road ends at the field gate. A footpath continues to
// the landing, then resumes on the opposite bank below the Victoria Arms.
export const ferryRoads=[
  [[[0,-2220],[75,-2223],[157,-2234],[273,-2268],[306,-2276],[381,-2282],
    [475,-2311],[525,-2317],[615,-2333],[639,-2338]],5.26,false],
  [[[639,-2338],[679,-2372],[728,-2415],[775,-2458],[804,-2486],[866,-2476],
    [903,-2472],[934,-2469]],1.82,false],
  [[[958,-2469],[983,-2473],[1000,-2474],[999,-2480],[1008,-2487],[1032,-2489],
    [1116,-2495],[1161,-2498],[1274,-2486],[1425,-2472],[1481,-2455],[1558,-2430]],1.91,false],
  [[[999,-2480],[990,-2540],[980,-2624],[959,-2720],[936,-2800]],1.57,false],
  [[[1000,-2474],[1001,-2424],[985,-2398],[972,-2352],[955,-2298],
    [917,-2225],[889,-2157],[843,-2068],[771,-1877],[747,-1824],[711,-1745]],1.46,false],
  [[[157,-2234],[167,-2318],[169,-2484],[126,-2590],[87,-2700]],1.64,false],
  [[[639,-2338],[634,-2394],[623,-2464],[605,-2523]],1.58,false],
  [[[804,-2486],[801,-2354],[801,-2187],[623,-2160]],1.38,false]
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
  const u=Math.abs(x-946)-11.82
  if(Math.abs(z+2469)>1.12||u< -2.12||u>3.92)return null
  return level+.455+Math.max(0,u-2)*.11
}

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
      dock.beam(2,.37,a*.91,3.81,.58,a*.91,.14,oak)
    }
    dock.box(2.93,.48,0,1.95,.16,1.93,elm,0,.11)
    dock.cyl(2.8,1.82,1.24,.079,.11,2.84,oak,9)
    dock.box(2.8,2.87,1.24,1.46,.48,.101,oak)
    for(const j of K)dock.sign('FERRY',2.8,2.87,1.24+j*.063,1.38,.39,oak,pale,j>0?0:pi)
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
}

// Victoria Arms, formerly the Ferry House. The OS supplies the footprint,
// EA height differences the ridge of the surviving range. The west garden
// arbours are recorded by the Oxford Preservation Trust's account of 1991.
function inn(s){
  const f=placed(s.level(1010,-2479),1010.8,-2479.1,.09,0)
  function range(p,w,d,h,r,col){
    masonry(p,0,h/2-.88,0,w,h+1.76,d,col)
    p.block(0,0,w,d)
    p.gable(0,h,0,w,r,d,col)
    for(const k of K){
      p.box(0,h+r/2,k*d/4,w+.36,.17,Math.hypot(d/2,r)+.46,'#5b5753',0,0,k*Math.atan2(2*r,d))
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
  range(f,17.49,6.69,5.43,2.39,'#c8b79b')
  const rear=placed(f,6.15,7.61,pi/2,0)
  range(rear,8.61,5.12,3.58,1.78,'#af9473')
  for(const k of K){
    const face=placed(f,0,k*3.345,k===1?0:pi,0)
    for(const x of [-6.76,-3.51,0,3.51,6.76]){
      light(face,x,4.04,1.13,1.46)
      if(x)light(face,x,1.67,1.36,1.52)
    }
    face.box(0,1.19,.13,1.64,2.61,.28,pale)
    face.box(0,1.13,.32,1.3,2.31,.15,'#334736')
    face.box(0,1.65,.416,1.03,.84,.044,'#445456')
    face.box(0,2.75,.41,3.99,.58,.31,oak)
    face.sign('VICTORIA ARMS',0,2.75,.58,3.83,.54,oak,pale)
    face.box(0,.03,.55,1.96,.18,1.16,'#ac9e8b')
    for(const j of K)face.cyl(j*8.57,2.5,.18,.076,.087,5.63,dark,8)
    const end=placed(f,k*8.745,0,k*pi/2,0)
    for(const y of [1.68,4.08])for(const x of [-1.56,1.56])light(end,x,y,1.15,1.37)
    end.box(0,4.21,.14,1.11,8.42,.51,'#a15d45')
    end.box(0,8.21,.14,1.43,.19,.78,'#ae7156')
    for(const j of K)end.cyl(.287*j,8.68,.14,.151,.199,.81,'#92452e',9)
  }
  const out=placed(s.level(1023,-2424),1023,-2424,.11,0)
  range(out,8.72,5.69,3.26,1.62,'#977653')
  for(const k of K)out.box(k*2.12,1.29,-2.87,3.46,2.65,.17,oak)
  for(const [x,z] of [[995,-2494],[991,-2465],[993,-2459]]){
    const p=placed(s.level(x,z),x,z,0,0)
    for(const j of K)for(const k of K)p.cyl(j*1.1,1.11,k*1.59,.059,.092,2.62,oak,7)
    for(let i=-2;i<=2;i++){
      p.box(0,2.42,i*.8,2.54,.11,.138,oak)
      p.ball(i%2*.4,2.62,i*.8,1.55,.47,.82,i%2?'#68703f':'#5b6138')
    }
    p.box(.6,.46,0,.54,.13,2.71,elm)
    for(const k of K)p.box(.6,.22,k*1.13,.39,.56,.11,oak)
  }
}

export function marstonFerry(s){
  river(s)
  landing(s)
  inn(s)
  for(const [x,z,h] of [[980,-2444,9],[983,-2447,12],[996,-2487,10],
    [994,-2502,7],[1008,-2460,9],[930,-2517,7],[965,-2529,10],
    [966,-2386,8],[928,-2437,10],[937,-2371,8],[816,-2478,7],[824,-2479,10],
    [624,-2365,9],[617,-2350,7],[609,-2352,8],[280,-2280,9],[265,-2275,8]])
    tree(s,x,z,h)
}
