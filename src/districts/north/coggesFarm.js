import {cow} from '../../activity/cattle.js'
import * as T from 'three'
import {run,face,shell,pitch,door,opening,wall,pi,sides,iron,oak,trim} from '../central/highSouthStone.js'
import {tree} from '../../landscape/trees.js'
import {path,parcel,gravel,lawn,clay} from '../../landscape/cover.js'

// Cogges, Mawle tenancy, c.1898 (Cogges, Witney Remembers p.20).
// OS 25-inch SP3609; EA metre DSM less DTM. Roof ridges 12.5 m
// at the house, 9.3 and 7.3 at the threshing barns. Individual bay
// widths and the subdivisions of the pens are approximate.
const lime='#c4b094',ash='#d1bc97',stucco='#dbcaac',dark='#a79476'
const slate='#786d5d',weather='#887c68',thatch='#aa8853',wood='#69513c'

function lights(f,x,y,n,h,w=.57){
  const width=n*w+(n-1)*.102
  opening(f,x,y,width,h,n,4,ash)
  for(let i=1;i<n;i++)f.box(x+(i-n/2)*(w+.102),y,.112,.119,h+.12,.163,ash)
  const head=y+h/2+.19
  f.box(x,head,.125,width+.59,.115,.31,trim)
  for(const k of sides)f.box(x+k*(width/2+.237),head-.12,.123,.109,.3,.28,ash)
}

function flues(f,x,z,y,n,h){
  const w=n*.61
  f.box(x,y-.59,z,w+.23,1.72,.87,lime)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*.61
    f.box(u,y+h/2,z,.578,h,.61,ash)
    f.box(u,y+h+.133,z,.34,.048,.326,iron)
  }
  for(const [v,a,b] of [[.17,.19,.23],[h-.14,.119,.12],[h,.193,.29]])
    f.box(x,y+v,z,w+b,a,.61+b,ash)
}

function dormer(f,x,h){
  const d=face(f,x,-1.09)
  d.box(0,h+.91,-.95,1.34,1.49,1.96,lime)
  opening(d,0,h+.98,1.01,1.03,2,3,trim)
  pitch(face(d,0,-.98,pi/2),0,h+1.65,0,2.27,1.61,.77,slate,lime)
}

// NHLE 1367920. Cotswolds.org house photograph from the SE and
// Britain Express Cogges-2094 from the garden: blind outer light,
// tall lateral flue, hood moulds, off-centre attic lights and lower
// hall behind the rendered Blake front. No museum signs or fittings.
function manor(){
  const f=run(-14792.28,-3128.59,-14797.07,-3144.67)
  const rear=shell(f,10.29,7.82,4.73,stucco,slate)
  for(const k of sides){
    const end=face(f,k*f.w/2,-5.15,k*pi/2)
    end.box(0,3.36,.003,10.27,8.87,.049,lime)
    lights(end,-1.61*k,9.24,2,1.68)
    lights(end,-2.98*k,5.28,1,1.28)
    lights(end,-3.69*k,1.47,2,1.43)
    for(let j=0;j<18;j++)f.box(k*(f.w/2-.26),j*.435+.19,.036,j%2?.49:.72,.407,.124,ash)
    flues(f,k*(f.w/2-.31),-5.15,11.91,2,2.86)
    for(let x=-7.91;x<8.1;x+=.66)f.box(x,7.49,k<0?.18:-10.47,.097,.26,.27,wood)
  }
  for(const [x,n] of [[-6.29,3],[-3.04,2],[2.57,2],[4.56,2],[6.74,2]]){
    lights(f,x,2.05,n,2.08)
    if(x<6)lights(f,x,5.77,n,1.97)
    else f.box(x,5.77,.041,1.54,2.1,.12,'#d2c0a0')
  }
  f.box(-.23,4.51,.38,2.22,10.81,.91,lime)
  f.gable(-.23,9.78,.38,.91,1.94,2.22,lime,pi/2)
  flues(f,-.23,-.18,10.48,3,3.91)
  for(const x of [-5.71,-2.94,4.43,6.69])lights(rear,x,5.81,2,1.46)
  for(const x of [-5.71,-3.52])lights(rear,x,1.96,2,1.47)
  const turret=face(rear,-.14,1.51)
  turret.box(0,3.51,-.91,3.17,8.66,1.84,lime)
  pitch(face(turret,0,-2.58,pi/2),0,7.84,0,5.31,3.39,3.09,slate,lime)
  for(const y of [2.88,6.34])lights(turret,0,y,1,1.58)
  turret.obstacle(0,-.76,3.18,1.51)
  const porch=face(rear,2.81,2.24)
  for(const k of sides){
    porch.box(k*1.14,1.08,-1.11,.32,3.27,2.27,lime)
    porch.obstacle(k*1.14,-1.11,.32,2.27)
    porch.beam(k*1.39,2.72,.08,0,4.09,.08,.183,ash)
  }
  pitch(face(porch,0,-1.19,pi/2),0,2.71,0,2.59,2.86,1.36,slate,lime)
  door(rear,2.81,1.23,2.34,oak)

  const hall=run(-14819.11,-3120.64,-14802.32,-3125.62)
  const back=shell(hall,6.53,5.69,3.61,lime,weather)
  lights(hall,4.37,4.48,3,1.72)
  lights(hall,-1.61,4.57,2,1.24)
  for(const x of [-1.74,3.44])lights(hall,x,1.73,2,1.31)
  door(hall,6.85,1.05,2.14,oak)
  dormer(hall,-.65,5.69)
  door(back,1.86,1.21,2.27,wood)
  for(const x of [-5.72,-2.71,5.16])lights(back,x,3.94,2,1.42)
  hall.box(-6.71,4.44,-3.51,1.46,10.36,2.42,lime)
  flues(hall,-6.71,-3.51,9.29,4,3.41)
  const lean=run(-14822.98,-3119.47,-14819.2,-3120.65)
  shell(lean,4.56,3.19,2.06,lime,slate)
  door(lean,0,1.16,2.16,wood)
  const dairy=run(-14827.65,-3130.45,-14817.61,-3133.32)
  shell(dairy,5.97,4.81,3.08,lime,slate)
  door(dairy,2.13,1.05,2.18,oak)
  lights(dairy,-1.89,1.63,2,1.13)
}

function hip(f,w,d,y,h,c){
  const a=w/2+.21,b=d/2+.24,t=Math.max(0,a-b)
  const vertices=[]
  for(const k of sides){
    const p=[-a,y,k*b],q=[a,y,k*b],u=[-t,y+h,0],v=[t,y+h,0]
    vertices.push(...p,...q,...v,...p,...v,...u,k*a,y,b,k*a,y,-b,k*t,y+h,0)
    f.box(0,y-.026,k*b,w+.31,.27,.24,c)
    f.box(k*a,y-.026,0,.22,.27,d+.39,c)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.computeVertexNormals()
  const mesh=new T.Mesh(geom,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
  f.box(0,y+h,0,2*t+.21,.196,.27,c)
}

function plank(f,x,w,h){
  f.box(x,h/2-.23,.069,w,h+.46,.17,oak)
  const n=Math.ceil(w/.297)
  for(let j=0;j<n;j++)f.box(x+((j+.5)/n-.5)*w,h/2,.161,w/n-.019,h,.047,wood)
  f.box(x,h+.11,.117,w+.55,.23,.33,oak)
  for(const k of sides)for(const y of [.47,h-.49]){
    f.box(x+k*w*.31,y,.214,w*.38,.089,.064,iron)
    f.box(x+k*w*.473,y,.236,.134,.211,.084,iron)
  }
}

// SP3609 8/81. Seven bays with gabled midstrey; five with a hip.
function barn(a,b,A,B,d,n,h,r){
  const f=run(-a,-b,-A,-B)
  const back=shell(f,d,h,r,lime,slate)
  for(const s of [f,back]){
    for(let j=0;j<n;j++){
      if(j===(n-1)/2)continue
      const x=f.w*((j+.5)/n-.5)
      for(const y of [1.97,h-.88])s.box(x,y,.046,.144,.91,.113,iron)
    }
    for(const k of sides)for(let j=0;j<h/.41;j++)
      s.box(k*(f.w/2-.29),j*.41+.14,.036,j%2?.62:.39,.382,.095,ash)
  }
  plank(back,0,3.68,h-.59)
  const t=face(f,0,3.98)
  t.box(0,h/2-.42,-2.01,5.37,h+.84,4.03,lime)
  t.block(0,-1.98,5.37,3.96)
  const p=face(t,0,-4.05,pi/2)
  if(n===7)pitch(p,0,h,0,8.24,5.67,r*.74,slate,lime)
  else hip(p,8.46,5.66,h,r*.74,slate)
  plank(t,0,4.18,h-.23)
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const y of [2.25,h+.52])for(const x of [-1.07,1.07])end.box(x,y,.055,.149,1.06,.128,iron)
  }
}

function shelter(a,b,A,B,d,n,h=2.68,r=1.82){
  const f=run(-a,-b,-A,-B)
  f.box(0,h/2-.42,-d+.19,f.w,h+.84,.38,lime)
  f.block(0,-d+.19,f.w,.38)
  for(const k of sides){
    f.box(k*(f.w/2-.21),h/2-.42,-d/2,.42,h+.84,d,lime)
    f.block(k*(f.w/2-.21),-d/2,.42,d)
  }
  f.box(0,h-.13,-.17,f.w,.27,.27,oak)
  for(let j=1;j<n;j++){
    const x=f.w*(j/n-.5)
    f.box(x,h/2,-.17,.229,h,.214,wood)
    f.box(x,.03,-.17,.39,.86,.39,ash)
    f.obstacle(x,-.17,.39,.39)
    for(const k of sides)f.beam(x,h-1.07,-.17,x+k*.96,h-.19,-.17,.128,oak)
  }
  pitch(f,0,h,-d/2,f.w,d,r,weather,lime)
}

function yards(){
  barn(14785.41,3185.78,14761.6,3201.65,9.58,7,4.82,4.44)
  barn(14767.06,3197.77,14755.53,3179.76,6.69,5,3.92,3.41)
  shelter(14796.34,3185.55,14787.11,3191.92,3.92,3)
  shelter(14808.74,3179.45,14798.24,3186.46,3.78,3)
  const granary=run(-14812.12,-3162.71,-14791.86,-3168.65)
  shell(granary,7.36,4.82,2.97,lime,slate)
  for(const x of [-7.48,-2.14,3.07,7.41]){
    if(x<0)opening(granary,x,1.57,1.21,1.23,2,1,oak)
    else plank(granary,x,1.49,2.39)
    opening(granary,x,3.71,1.04,1.17,2,2,wood)
  }
  granary.box(.34,3.58,.124,1.65,2.02,.17,oak)
  granary.box(.34,2.54,.37,2.14,.17,.86,wood)
  granary.beam(-.39,1.96,.111,-.39,2.53,.66,.133,wood)
  granary.beam(1.09,1.96,.111,1.09,2.53,.66,.133,wood)
  const store=run(-14818.82,-3166.92,-14809.72,-3173.14)
  shell(store,3.51,2.83,1.78,dark,slate)
  for(const k of sides)plank(store,k*2.58,2.13,2.23)
  wall(-14785.21,-3185.79,-14777.43,-3174.23,1.57,lime)
  wall(-14777.43,-3174.23,-14766.91,-3177.32,1.57,lime)
  wall(-14763.49,-3178.26,-14756.32,-3180.2,1.39,lime)
  // East and south lean-tos, and the open lumber bays (8/83).
  shelter(14749.38,3173.74,14741.12,3160.47,4.41,4)
  shelter(14755.39,3149.26,14738.12,3154.21,5.96,5,3.12,2.29)
  const loose=run(-14763.41,-3146.84,-14755.48,-3149.19)
  shell(loose,5.93,3.26,2.16,lime,slate)
  for(const k of sides)plank(loose,k*1.85,1.49,2.41)
  const pens=run(-14777.97,-3150.47,-14765.53,-3154.25)
  shell(pens,3.05,1.61,1.13,dark,weather)
  for(let i=0;i<4;i++){
    plank(pens,(i-1.5)*3.19,.93,1.19)
    wall(...pens.point((i-2)*3.22,0),...pens.point((i-2)*3.22,2.51),.79,dark)
  }
  // NHLE 1367921, seven-bay ox byre with bundle-thatch roof.
  const byre=run(-14747.79,-3116.94,-14752.16,-3130.01)
  byre.box(0,.94,-3.31,byre.w,3.48,6.62,lime)
  byre.block(0,-3.31,byre.w,6.62)
  hip(face(byre,0,-3.31),byre.w,6.65,2.64,2.58,thatch)
  plank(byre,0,1.27,2.06)
  for(const k of sides){
    byre.box(4.56*k,1.59,.088,1.31,1.02,.188,wood)
    byre.box(4.56*k,2.21,.092,1.66,.19,.217,oak)
    for(const y of [1.22,1.96])byre.box(4.56*k,y,.21,1.39,.071,.073,iron)
  }
  const fodder=run(-14758.39,-3128.18,-14752.55,-3130.25)
  shell(fodder,3.84,2.63,1.59,lime,slate)
  plank(fodder,0,1.43,2.14)
  wall(-14759.86,-3132.48,-14763.36,-3143.03,1.67,lime)
  wall(-14751.37,-3130.36,-14720.74,-3139.49,1.62,lime)
  shelter(14720.8,3130.92,14715.23,3122.09,4.23,3)
  shelter(14718.77,3100.37,14711.68,3089.41,5.03,3)
  const field=run(-14729.87,-3100.97,-14719.96,-3106.14)
  shell(field,6.07,3.04,2.63,lime,weather)
  plank(field,-1.58,2.56,2.57)
  opening(field,3.58,1.52,1.23,1.29,2,1,oak)
}

function garden(g){
  // The long plot and walled compartments follow the OS. Garden
  // contents, colours and the planting of the beds are conjectural.
  parcel([[-14842,-3090],[-14804,-3102],[-14809,-3124],[-14851,-3113]],lawn)
  wall(-14854,-3129,-14842,-3090,1.81,lime)
  wall(-14842,-3090,-14753,-3116,1.93,lime)
  wall(-14808.46,-3123.94,-14807.85,-3121.77,2.08,lime)
  wall(-14807.22,-3119.49,-14802.62,-3101.85,2.04,lime)
  wall(-14852.07,-3110.49,-14822.96,-3119.5,2.16,lime)
  const beds=run(-14840.98,-3092.62,-14805.49,-3103.14)
  for(let i=0;i<8;i++)for(const k of sides){
    const x=(i-3.5)*4.19,z=-8.58+k*4.81
    const points=(w,d)=>[beds.point(x-w,z-d),beds.point(x+w,z-d),
      beds.point(x+w,z+d),beds.point(x-w,z+d)]
    parcel(points(1.84,3.84),{colour:'#806241',height:.01,priority:4})
    for(let j=-1;j<=1;j++){
      const v=x+j*1.11
      parcel([beds.point(v-.36,z-3.57),beds.point(v+.36,z-3.57),
        beds.point(v+.36,z+3.57),beds.point(v-.36,z+3.57)],
        {colour:['#6f793e','#83934a','#537239','#868c49'][(i+j+3)%4],height:.24,priority:6})
    }
  }
  path([beds.point(-17,-8.58),beds.point(17,-8.58)],1.39,gravel)
  path([beds.point(0,0),beds.point(0,-17.43)],1.14,gravel)
  for(const [x,z,h] of [[14825,3160,10.34],[14812,3144,6.42],[14789,3137,6.38],
    [14782,3113,5.38],[14770,3117,5.14],[14761,3120,4.79],
    [14835,3119,4.66],[14837,3109,4.21],[14745,3104,5.52]])tree(g,-x,-z,h,x)
}

export function coggesFarm(g){
  manor()
  yards()
  garden(g)
  farmStock(g)
  parcel([[-14815,-3161],[-14787,-3175],[-14761,-3191],[-14740,-3160],
    [-14781,-3151],[-14804,-3147]],clay)
  parcel([[-14723,-3138],[-14707,-3110],[-14734,-3102],[-14747,-3127]],clay)
  path([[-14824,-3170],[-14815,-3154],[-14812,-3146],[-14808,-3135]],2.73)
  path([[-14815,-3154],[-14788,-3161],[-14761,-3172],[-14748,-3180]],3.38)
  path([[-14762,-3172],[-14751,-3167],[-14730,-3153]],3.08)
  wall(-14813.7,-3162.19,-14807.43,-3145.88,1.59,lime)
  wall(-14807.43,-3145.88,-14799.3,-3148.23,1.59,lime)
  wall(-14794.94,-3149.68,-14784.4,-3152.74,1.59,lime)
  wall(-14784.4,-3152.74,-14775.32,-3125.71,1.59,lime)
  wall(-14775.32,-3125.71,-14786.93,-3122.16,1.59,lime)
  wall(-14789.17,-3121.56,-14807.21,-3116.17,1.59,lime)
}

// Interpretive farm equipment. Keep the centre of the threshing
// court clear between the two sets of doors and the lower yard.
function farmStock(g){
  const wagon=run(-14783,-3169,-14779,-3171)
  const paint='#75412c'
  for(const k of sides){
    for(const x of [-1.22,1.22]){
      const r=x<0?.69:.56
      const wheel=face(wagon,x,k*1.03)
      const point=t=>[r*Math.cos(t),r+r*Math.sin(t),0]
      for(let i=0;i<24;i++){
        const t=i*pi/12
        wheel.beam(...point(t),...point(t+pi/12),.078,iron)
        if(i%2===0)wheel.beam(0,r,0,...point(t),.056,paint)
      }
      wheel.cyl(0,r,0,.133,.133,.29,wood,10,0,pi/2)
    }
    wagon.box(0,1.33,k*.88,3.73,.66,.1,paint)
    wagon.box(k*1.81,1.33,0,.094,.66,1.76,wood)
    for(let i=-2;i<=2;i++)wagon.box(i*.83,1.36,k*.951,.081,.94,.064,oak)
    wagon.beam(1.39,.87,k*.57,4.62,.33,k*.68,.094,oak)
  }
  wagon.box(0,.93,0,3.73,.15,1.83,oak)
  wagon.obstacle(0,0,3.78,2.19)
  for(let i=0;i<7;i++)wagon.ball(i*.45-1.41,1.61,.33*Math.sin(i),.39,.52,.44,'#b9a37a')
  const trough=run(-14745,-3118,-14741,-3119)
  trough.box(0,.27,0,4,.72,.9,lime)
  trough.box(0,.642,0,3.67,.04,.62,'#52655d')
  for(const k of sides)trough.box(0,.67,k*.4,4,.13,.15,ash)
  trough.obstacle(0,0,4,.94)
  for(const [x,z,t] of [[-14739,-3118,2.8],[-14736,-3121,1.7],[-14730,-3117,4.1],[-14728,-3126,.62]]){
    cow(g,x,z,t,-x,t)
  }
  const churns=run(-14758,-3145,-14755,-3146)
  churns.box(0,.38,0,3,.16,.95,wood)
  for(const k of sides)churns.box(1.24*k,.11,0,.15,.54,.8,oak)
  for(let i=-2;i<3;i++){
    const x=i*.55
    churns.cyl(x,.81,0,.215,.246,.71,'#888983',12)
    churns.cyl(x,1.21,0,.13,.216,.102,'#a4a29a',12)
    churns.cyl(x,1.29,0,.17,.17,.079,iron,12)
    for(const k of sides)churns.box(x+.218*k,1.1,0,.06,.079,.19,iron)
  }
  churns.obstacle(0,0,3,.95)
}
