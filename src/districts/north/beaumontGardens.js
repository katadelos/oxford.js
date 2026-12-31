// OA, Worcester Street Car Park fig.10, OS 1900. Stepped ends of the
// gardens and the older run of stables retained. Plot widths follow
// the house divisions extended to meet the party walls of the mews.
// The short garden walks, cultivation, choice of trees and gate details
// are inferred. Keep the much barer yards by the market distinct.
import {wicket,border} from './beaumontBorders.js'
import {face,groundLevel,run,sides,pi} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {material} from '../../architecture/materials.js'
import {path,parcel,lawn,oval,gravel} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {ivy} from '../../landscape/shoots.js'

const brick=material('brick','#995a46'),iron=material('iron','#32352f')
const stone=material('ashlar','#c6b38d'),buff=material('ashlar','#dfcfac')
const soil={colour:'#705438',priority:14,height:0}
const court={colour:'#968773',priority:14,height:0}
const cap=stockSection('beaumont-coping',[
  [-.5,-.49],[-.419,-.49],[-.401,-.348],[-.378,-.348],[-.368,-.49],
  [.368,-.49],[.378,-.348],[.401,-.348],[.419,-.49],[.5,-.49],[.5,.106],
  [.461,.18],[.069,.5],[-.069,.5],[-.461,.18],[-.5,.106]
])(stone)

export function divide(points,h=1.968,climbing=false){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i])
    const n=Math.ceil(f.w/.717),w=f.w/n
    for(let j=0;j<n;j+=4){
      const span=Math.min(n-j,4)*w,u=j*w+span/2-f.w/2
      const y=groundLevel(f,u,0)+h
      f.box(u,y-h/2-.275,0,span,h+.55,.278,brick)
      f.box(u,y-.15,0,span,.154,.314,brick)
      f.box(u,y-.044,0,span,.057,.292,'#967457')
      for(let m=0;m<Math.min(n-j,4);m++)f.box(u-span/2+(m+.5)*w,y+.051,0,w-.008,.15,.396,cap)
      if(climbing&&(i+j/4)%3===1)ivy(f,[[u,y-.351,.163,.463*span,.536],
        [u-.138,y-.944,.154,.327*span,.694],[u,y-.213,-.171,.322*span,.424]])
    }
    f.obstacle(0,0,f.w,.291)
  }
}

function post(f,x,h,w){
  const y=groundLevel(f,x,0),sm=h*.046
  f.box(x,y+h/2-.227,0,w,h+.46,w,stone)
  for(const [v,b,t] of [[.09,.07,.214],[.278,.04,.141],[h-.302,.042,.062],[h-.23,.061,.074],
    [h-.062,.131,.109],[h+.01,.172,.053]])f.box(x,y+v,0,w+b,t,w+b,buff)
  f.box(x,y+h+.097,0,w+.18,.164,w+.18,cap)
  if(w>.6){
    f.cyl(x,y+h+.169,0,.139,.184,sm,buff,12)
    f.ball(x,y+h+.402,0,.219,.219,.219,stone)
  }
  f.obstacle(x,0,w+.058,w+.058)
}
export function opening(from,to,h=2.089,side=-1){
  const f=run(...from,...to)
  for(const k of sides)post(f,k*f.w/2,h,.386)
  wicket(f,side,h)
}
function planting(s,trees){
  for(const [x,z,h,species='orchard',spread=.815] of trees){
    oval(x,z,.762,.622,.15,soil)
    standard(s,x,z,h,species,{spread})
    for(const a of [-1.13,-.21,.84,1.87,2.77,4.08])
      shrub(s,x+.641*Math.sin(a),z+.69*Math.cos(a),.669+.29*Math.cos(1.1+3.3*a))
  }
}
function hedge(s,a,b,h){
  laidHedge(s,[a,b],h,{width:.496,species:'box',management:'formal',obstacle:false})
}

export function westernGardens(s){
  // Garden boundaries are measured at the back of each house and
  // at the first stable wall they encounter on the way to the lane.
  const land=[
    [[14.016,10.64],[20.82,31.812]],[[21.723,10.287],[23.849,24.05]],
    [[28.61,10.018],[26.84,27.439]],[[34.818,9.894],[32.032,28.071]],
    [[40.63,9.481],[38.688,28.977]],[[47.16,9.208],[46.316,30.195]],
    [[53.911,10.853],[56.894,24.296]],[[60.532,10.03],[59.966,24.594]],
    [[66.797,10.356],[63.296,28.943]],[[73.04,9.897],[69.855,32.743]],
    [[79.778,9.513],[84.079,33.087]]
  ]
  parcel([land[0][0],land.at(-1)[0],land.at(-1)[1],land[0][1]],lawn)
  for(const [j,[a,b]] of land.entries()){
    if(j===0||j===10){
      const along=t=>a.map((v,k)=>v+t*(b[k]-v))
      const u=along(.312),v=along(.412)
      divide([a,u],2.228,true)
      divide([v,b],2.228,true)
      opening(u,v,2.38,j?1:-1)
      path(j?[[86.503,17.183],[81.302,18.031],[78.244,18.678]]:[[12.139,19.731],[14.107,19.131],[16.48,18.34],[18.93,17.516]],1.283)
    }else divide([a,b],1.691+(j%3)*.161,j%3!==0)
    if(!j)continue
    const [p,q]=land[j-1],at=(t,r)=>p.map((v,k)=>(1-t)*(v+r*(a[k]-v))+t*(q[k]+r*(b[k]-q[k])))
    const r=j%2===0?.72:.27
    // Doors face alternating sides of the gardens. Meet the back
    // apron first, then turn into the long walk past the bed.
    const threshold=j===6?.5:[1,3,5,8,10].includes(j)?.25:.75
    path([at(0,threshold),at(.078,threshold),at(.078,r),at(.18,r),at(.81,r),at(.914,.49),at(1,.49)],.923)
    if(j===10)path([[78.244,18.678],at(.377,r)],1.18)
    if(j===1)path([[18.93,17.516],at(.385,r)],1.02)
    path([at(.079,.127),at(.077,.874)],1.13)
    if(j!==2&&j!==7){
      hedge(s,at(.184,1-r),at(.596,1-r),j%2?.75:.502)
      const side=1-r+(r<.5?.136:-.136)
      parcel([at(.18,1-r),at(.18,side),at(.64,side),at(.64,1-r)],soil)
      for(let k=0;k<7;k++){
        const [x,z]=at(.21+k*.063,side)
        shrub(s,x,z,.482+.227*Math.sin(.929*k+j))
      }
    }
  }
  border(s,[17.46,20.157],[19.779,27.413],-1,.865)
  border(s,[80.61,15.82],[79.599,10.572],-1)
  border(s,[81.784,20.175],[83.409,29.087],1,.916)
  border(s,[83.76,32.494],[81.994,22.817],1,1.327)
  planting(s,[[19.809,18.274,6.469,'maple'],[25.024,15.942,4.846],[35.253,23.977,6.279],
    [41.57,14.808,4.933,'holly'],[43.615,22.764,8.74,'lime',.714],[52.82,20.99,5.494],
    [61.466,20.979,4.636],[65.985,24.771,5.416,'yew',.59],[69.917,15.943,5.86],
    [77.67,23.625,6.54,'maple']])
}

// Farmer's advertised carriage court (1828, Osmond, Oxoniensia 49,
// p.305). The original house stands west of the opening. Reserve the
// full drive to its service doors, with both leaves back at the piers.
function carriage(){
  const f=run(177.797,-18.908,163.86,-15.16)
  const g=retain(f,'carriage-iron')
  for(const k of sides){
    const w=f.w/2-2.22,x=k*(2.22+w/2)
    f.box(x,.542,0,w,2.263,.455,stone)
    f.box(x,1.601,0,w,.11,.483,buff)
    f.box(x,1.706,0,w,.182,.592,cap)
    f.obstacle(x,0,w,.491)
    post(f,k*2.22,2.29,.688)
    post(f,k*(f.w/2-.311),2.29,.682)
    const leaf=face(g,k*1.802,-.216,-k*1.639)
    const w2=1.827
    leaf.obstacle(-k*w2/2,0,w2,.069)
    for(const y of [.21,.552,1.604,1.872]){
      leaf.box(-k*w2/2,y,0,w2,.047,.063,iron)
      if(y===1.872)leaf.box(-k*w2/2,y+.035,0,w2,.024,.088,iron)
    }
    for(let j=0;j<=12;j++){
      const u=-k*(.026+j*(w2-.052)/12),r=j%6?.012:.024
      leaf.box(u,1.044,0,2*r,1.896,2*r,iron)
      for(const y of [.518,1.653,1.967])leaf.cyl(u,y,0,r+.015,r+.015,.034,iron,8)
      leaf.cyl(u,2.079,0,.006,.057,.157,iron,5)
      if(j===12)continue
      const a=u-k*.074
      leaf.cyl(a,.367,0,.071,.069,.019,iron,12,0,pi/2)
      leaf.ball(a,1.738,0,.068,.078,.024,iron)
    }
    for(const y of [.255,1.691]){
      g.cyl(k*1.799,y,-.217,.045,.045,.204,iron,10)
      g.box(k*1.868,y,-.222,.182,.094,.077,iron)
      leaf.box(-k*.264,y,.036,.521,.063,.023,iron)
      for(let j=0;j<3;j++)leaf.ball(-k*(.089+.172*j),y,.058,.017,.021,.012,iron)
    }
  }
}

export function easternGardens(s){
  carriage()
  // Gloucester Lane east of Gloucester Street dies in the yards,
  // leaving an opening at the west end and a bend behind the inn.
  parcel([[95.55,21.89],[102.64,4.12],[125.6,2],[145.122,-.117],[157.212,-.149],
    [161.11,21.74],[163.48,35.669],[106.66,38.22],[97.616,37.869]],lawn)
  parcel([[163.86,-15.16],[177.797,-18.908],[186.04,9.34],[161,22.36],[155.55,1.47],[166.453,-3.1]],gravel)
  parcel([[156.35,24.22],[187,6.81],[211.55,3.703],[214.267,20.95],
    [191.45,34.58],[164.24,42.29]],court)
  path([[170.312,-19.774],[170.82,-17.066],[174.45,-3.093],[170.139,3.243],[166.07,6.484]],3.42)
  path([[174.45,-3.093],[166.689,-.926],[161.713,.11]],1.432)
  // Enter through the side gateway next to the hotel stables. The
  // southern opening aligns with the last wall on Friars Entry.
  divide([[97.877,34.414],[95.55,21.89]],2.249,true)
  divide([[97.877,34.414],[108.7,33.629],[111.205,33.328]],2.049)
  opening([111.205,33.328],[113.685,33.006])
  divide([[113.685,33.006],[132.07,31.07],[147.931,28.111],[155.743,24.305]],2.049,true)
  divide([[109.785,18.363],[111.205,33.328]],1.774,true)
  divide([[113.14,3.814],[115.027,21.33],[116.497,32.663]],1.738)
  divide([[127.317,5.389],[130.615,31.237]],1.837,true)
  divide([[137.95,-.172],[144.519,28.75]],1.81,true)
  divide([[153.829,-4.119],[154.804,14.604],[155.743,24.305]],1.957,true)
  divide([[155.743,24.305],[158.079,22.989]],2.016)
  opening([158.079,22.989],[161.11,21.74],2.257)
  divide([[159.67,2.126],[156.42,12.532]],2.069,true)
  divide([[132.07,31.07],[132.634,40.24]],2.186)
  // The service road in the north inset continues through to the
  // gate behind the Randolph. Take a gravel spur to each rear door.
  parcel([[97.877,34.414],[132.07,31.07],[132.634,40.24],[99.439,42.842]],court)
  path([[95,39.241],[111.4,37.7],[128.4,35.7],[132,35.5]],2.15,court)
  path([[101,19.79],[100.026,10.476],[99.48,4.561]],1.08)
  path([[101.413,21.826],[99.929,22.947],[96.947,22.659],[96.948,21.571]],1.14)
  path([[99.414,22.884],[99.385,21.254]],1.193)
  path([[101,19.79],[101.152,20.404],[108.006,19.483],[107.781,18.64]],1.015)
  path([[112.541,37.428],[112.397,33.169],[111.399,22.448],[110.128,4.991]],1.354)
  path([[159.14,23.556],[153.459,26.386],[143.311,31.156],[133.419,33.684]],1.426)
  path([[183.413,42.26],[183.275,38.78],[181.661,35.962],[177.35,29.72],[176.563,21.31],[171.46,16.684]],2.47)
  path([[177.35,29.72],[165.108,26.239],[159.525,22.38],[156.079,14.47],[155.673,12.147],[156.347,3.11]],1.704)
  path([[177.35,29.72],[189.2,24.03],[197.86,11.531],[203.73,1.624]],2.36)
  for(const [a,b,c] of [[[101,19.79],[102.73,31.845],[104.753,32.53]],
    [[118.295,3.682],[121.64,29.51],[123.42,31.224]],[[131.345,7],[135.761,26.342],[138.119,28.938]],
    [[143.513,-.396],[146.22,16.64],[151.228,25.308]]])path([a,b,c],1.037)
  path([[118.295,3.682],[118.477,5.506],[125.216,4.971],[126.689,14.608],[127.968,27.081],[123.42,31.224]],1.116)
  path([[122.056,3.245],[122.386,5.182]],.974)
  path([[131.345,7],[131.241,4.91]],1.062)
  path([[131.345,7],[135.18,6.026],[136.859,4.399],[136.667,2.704]],1.062)
  path([[136.859,4.399],[139.621,19.471],[141.317,26.972],[138.119,28.938]],1.021)
  path([[141.863,1.51],[142.342,3.412],[144.377,2.249],[148.99,.697],[148.402,-2.883]],1.15)
  path([[151.228,25.308],[153.45,23.118],[151.718,12.183],[148.99,.697]],1.016)
  path([[174.45,-3.093],[178.102,1.336],[179.25,.611]],1.23)
  path([[167.34,5.413],[162.76,7.661],[159.926,6.913]],1.267)
  path([[112.541,37.428],[110.129,40.626],[109.867,42.085]],1.143)
  for(const [a,b,h] of [[[118.65,15.625],[120.28,28.471],.886],[[129.587,16.312],[131.152,29.37],.685],
    [[138.637,8.273],[142.886,26.434],.56],[[148.89,1.164],[153.736,14.422],1.214],
    [[168.588,-14.414],[171.283,-4.739],.839],[[173.817,-16.126],[177.896,-2.253],.934]])hedge(s,a,b,h)
  // Plant inside both walls at the Gloucester gate. Give the rear
  // return a lower bed so the view ahead finds the brick stair wing.
  border(s,[110.37,18.89],[111.53,31.846],-1,.897)
  border(s,[116.116,31.76],[114.379,16.573],-1,1.24)
  border(s,[109.982,33.717],[99.739,34.503],-1,1.038)
  border(s,[116.679,33.078],[131.259,31.619],1,.871)
  border(s,[131.958,39.03],[131.451,33.173],-1,.928)
  border(s,[131.81,26.936],[129.291,7.481],-1,1.317)
  border(s,[155.796,22.517],[154.948,15.346],1,.777)
  border(s,[163.566,21.688],[164.59,21.13],1,.722)
  border(s,[168.127,-14.312],[170.653,-4.816],1,1.042)
  border(s,[174.453,-16.342],[177.539,-5.015],-1,1.016)
  planting(s,[[101.073,26.667,4.623],[106.607,23.454,5.84,'maple'],[112.147,12.651,4.972],
    [123.517,8.513,6.484],[124.54,18.344,9.368,'lime'],[124.58,23.532,5.14,'holly'],
    [127.513,27.86,4.739],[134.018,8.711,5.635,'yew',.667],[135.58,16.489,6.166],
    [137.843,23.427,4.078],[146.937,6.681,4.991],[150.316,15.452,7.691,'ash'],
    [152.872,21.463,5.282],[144.207,35.874,5.816],[159.484,32.856,7.228,'maple'],
    [165.611,-9.521,5.448,'yew',.631],[179.249,-4.445,7.626,'lime'],[167.625,-3.198,3.38,'holly'],
    [201.735,18.624,5.417,'maple'],[128.386,12.45,5.452,'holly'],[146.64,13.524,4.888],
    [141.271,33.539,3.991,'orchard'],[168.087,33.168,4.808,'yew',.712],
    [101.23,35.81,4.488,'orchard'],[118.63,34.392,3.473,'holly',.637],
    [153.223,33.782,5.046,'maple'],[156.321,30.039,3.659,'holly']])
}
