import {run,face,door,shell,sash,opening,stack,slate,oak,pi,sides} from '../central/highSouthStone.js'
import {parcel,path,gravel,pasture,lawn} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// Lower Farm, Thrupp, c.1900. OS 25-inch plots 28–30 and 24, EA 1 m
// DSM minus DTM, SP479 156: the long ranges rise 7–8 m, the flanking
// roofs 4–5 m. Cherwell Hampton Gay, Shipton and Thrupp appraisal,
// pp.24–26, §§10.1–7, identifies the farm conversions and local stone,
// slate, willow and hedge enclosures. Internal uses, vents, windows and
// door positions are inferred. Omit the residential conversion glazing.
const stone='#b8a98d',pale='#d9cdb1',blue='#59626a',tiles='#815b48'
const pine='#5c4a39',iron='#393634',green='#435145'
function building(ends,d,h,r,c=slate,wall=stone){
  const f=run(...ends)
  const back=shell(f,d,h,r,wall,c)
  for(const k of sides){
    for(let i=0;i<h/.34-1;i++){
      const w=i%2?.52:.35
      f.box(k*(f.w-w)/2,.17+.34*i,.012,w,.33,.06,pale)
    }
    f.cyl(k*(f.w/2-.62),h/2,.15,.055,.055,h,iron,8)
  }
  f.box(0,h-.11,.2,f.w+.23,.12,.15,iron)
  return [f,back]
}

function doors(f,x,w,h){
  f.cut?.(x,h/2,w,h)
  const n=2*Math.ceil(w/.38)
  for(let j=0;j<n;j++){
    f.box(x+w*((j+.5)/n-.5),h/2-.17,.011,w/n-.01,h+.34,.095,j%3?pine:'#66533f')
  }
  for(const side of sides){
    f.box(x+side*(w/2+.09),h/2,.045,.18,h,.25,oak)
    f.beam(x+side*.08,.36,.103,x+side*(w/2-.08),h-.35,.103,.105,oak)
    for(const y of [.27,h-.24]){
      f.box(x+side*w*.32,y,.15,w*.39,.074,.037,iron)
      f.box(x+side*w*.49,y,.15,.07,.31,.08,iron)
    }
  }
  f.box(x,h+.115,.054,w+.52,.23,.28,oak)
}

function barn(ends,d,h,r,openings,c=blue){
  const [f,back]=building(ends,d,h,r,c)
  for(const [x,w] of openings)doors(f,x,w,Math.min(3.81,h-.53))
  for(let x=2;x<f.w-1.5;x+=3.45){
    const u=x-f.w/2
    if(!openings.some(([a,w])=>Math.abs(a-u)<w/2+.53))
      f.box(u,h-.88,.034,.145,.76,.075,'#433d34')
    back.box(u,h-.88,.034,.15,.76,.075,'#433d34')
  }
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-.81,0,.81])end.box(x,h+.28,.024,.12,.78,.064,'#403c30')
  }
}

// Lay the yard openings along the surveyed U plans. Keep the central
// passage and the two farm approaches open through the hedges.
function lowerFarm(g){
  const [house,back]=building([-3119.4,-9176.5,-3100.7,-9195.8],6.04,5.04,3.18)
  for(const x of [-10.45,-6.13,-2.07,2.19,6.35,10.48]){
    opening(house,x,4.04,1.27,1.33,3,2,pale)
    if(x===-6.13||x===6.35)door(house,x,1.04,2.27,green)
    else opening(house,x,1.49,1.29,1.41,3,2,pale)
    opening(back,x,3.92,1.14,1.15,2,2,pale)
  }
  for(const x of [-12.73,.25,12.76])stack(house,x,7.63,-3,3,'#8d5741')
  barn([-3106.8,-9165.3,-3116.1,-9176.3],4.33,2.72,1.97,[[0,2.9]],tiles)
  barn([-3104,-9192.1,-3094.5,-9181.6],4.54,2.94,1.98,[[-3.04,2.61],[2.94,2.5]])
  barn([-3090.6,-9217.3,-3069.1,-9187.9],6.18,4.36,3.24,[[-9.1,3.77],[.52,4.25],[12,2.93]])
  barn([-3069,-9187.8,-3064.2,-9180.5],3.37,2.51,1.35,[[.05,2.62]],tiles)
  barn([-3070.9,-9201.7,-3052.9,-9217.5],4.65,2.78,1.87,[[-7,2.67],[0,3.32],[7,2.61]],tiles)
  barn([-3056.1,-9212.6,-3034.1,-9189.4],5.04,3.52,2.85,[[-8,3.33],[1.06,2.98],[9,2.83]])
  barn([-3043.5,-9172.8,-3029.4,-9186.8],4.2,2.92,2.25,[[-5.3,2.93],[2.1,3.14]],tiles)
  parcel([[-3122,-9176],[-3097,-9201],[-3080,-9182],[-3109,-9161]],lawn)
  parcel([[-3076,-9202],[-3054,-9222],[-3028,-9194],[-3046,-9175]],gravel)
  path([[-3061,-9154],[-3069,-9170],[-3059,-9188],[-3069,-9202]],3.8)
  path([[-3094,-9139],[-3087,-9153],[-3091,-9166],[-3106,-9182]],2.8)
  for(const [a,b,h] of [[-3084,-9178,9],[-3081,-9191,12],[-3093,-9206,11],
    [-3083,-9186,7],[-3098,-9163,10],[-3114,-9159,9],[-3127,-9173,13]])tree(g,a,b,h)
  // Open out of the stock yards towards the lane, with a hurdle
  // between the two folds. The OS records the divisions alone.
  hurdle([-3093.2,-9180.1],[-3080.1,-9164.7])
  hurdle([-3079.9,-9164.7],[-3097.4,-9153.9])
  hurdle([-3106.9,-9165.4],[-3097.5,-9175.4])
  hurdle([-3053,-9175.3],[-3058,-9170])
  hurdle([-3065.2,-9166.6],[-3070.3,-9178.6])
  hurdle([-3050,-9181.4],[-3061,-9194])
  // Orchard west of the house on OS parcel 30.
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    tree(g,-3152+i*10+j*7+Math.sin(i),-9195-i*9+j*8+Math.cos(j),5+(i*7+j)%4)
}

function hurdle(start,end){
  const f=run(...start,...end)
  const n=Math.ceil(f.w/2.1)
  for(let i=0;i<=n;i++)f.box(f.w*(i/n-.5),.36,0,.11,1.88,.13,pine)
  for(let i=0;i<9;i++){
    const y=.12+i*.121
    for(let j=0;j<n;j++){
      const x=f.w*(j/n-.5),z=i%2?.064:-.064
      f.beam(x,y,z,x+f.w/n,y,-z,.072,i%3?'#89745a':'#735b43')
    }
  }
  f.obstacle(0,0,f.w,.18)
}

function southYard(){
  const [cottages]=building([-3103.3,-9110.4,-3112.3,-9129.8],4.94,4.24,2.26,tiles)
  for(const k of sides){
    const x=k*5.19
    door(cottages,x-1.82,1,2.18,green)
    opening(cottages,x+1.47,1.48,1.35,1.26)
    for(const u of [-1.82,1.47])opening(cottages,x+u,3.55,.97,1.04,2,2)
    stack(cottages,k*9.93,6.14,-2.47,2,'#995f46')
  }
  barn([-3089,-9118.9,-3074.6,-9115.7],4.19,3.01,2.15,[[-3.41,2.8],[2.67,2.8]])
  barn([-3101,-9090,-3097.6,-9092.5],4.03,2.17,1.14,[[0,1.4]],tiles)
  barn([-3082.6,-9098.6,-3078.7,-9100.3],4.1,2.28,1.18,[[0,1.72]])
  parcel([[-3110,-9129],[-3094,-9132],[-3072,-9121],[-3079,-9104],[-3102,-9100]],pasture)
  path([[-3105,-9136],[-3094,-9128],[-3097,-9114],[-3082,-9113]],3)
}

// Britannia P.H., OS parcel 211 by Sparrowgap Bridge. RCHS Compton
// 094727E, c.1970, looking north-west from the bridge: rendered walls,
// stepped roofs and end stacks. Omit later glazed bar, lean-to additions
// and Jolly Boatman lettering. Earlier ground-floor openings conjectural.
function britannia(){
  const [pub]=building([-3006.2,-8925.1,-2993.4,-8932.4],6.48,4.52,2.17,tiles,'#d4c7ad')
  for(const x of [-4.72,.13,4.46]){
    sash(pub,x,3.55,1.03,1.29,2)
    if(x===4.46)door(pub,x,1.02,2.24,green)
    else sash(pub,x,1.5,1.47,1.56,3)
  }
  pub.sign('BRITANNIA',2.28,3.49,.087,2.65,.67,green,'#ebd5a5')
  for(const k of sides)stack(pub,k*6.57,6.55,-2.82,2,'#8b5240')
  const [side]=building([-3009.53,-8930.91,-3003.4,-8934.41],6.02,4.74,2.24,tiles,'#d4c7ad')
  for(const y of [1.54,3.61])sash(face(side,-side.w/2,-3,-pi/2),0,y,1.14,1.38,3)
  const [rear]=building([-3003.32,-8934.47,-2997.01,-8938.06],5.93,3.04,1.14,slate,'#c2b69e')
  opening(face(rear,rear.w/2,-3,pi/2),0,1.42,.93,1.16,2,2)
  barn([-2988.5,-8912.7,-2983.7,-8915.1],3.89,2.26,1.56,[[0,1.82]])
  barn([-3007.5,-8893,-3004.6,-8888],6.74,2.54,1.61,[[0,2.67]],tiles)
  parcel([[-3019,-8936],[-2997,-8948],[-2985,-8924],[-3008,-8911]],gravel)
  hurdle([-3017.8,-8932],[-3014,-8925.6])
  hurdle([-3004,-8912.3],[-2995,-8916.5])
  path([[-3021,-8926],[-3010,-8929],[-2996,-8922]],3.46)
}

export function thruppSouth(g){
  lowerFarm(g)
  southYard()
  britannia()
}
