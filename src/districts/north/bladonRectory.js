import {run,face,opening,door,shell,stack,sides,iron,pi,trim} from '../../architecture/range.js'
import {standard} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'

// Bladon, Rectory Farm, c.1900. OS 25-inch, orchard south of plot 261,
// well in field 24 and Church Street return by BM 260.5. EA 1 m DSM/DTM
// E444850–445020 N214640–805: 7–8 m house and east barn, 4–6 m sheds.
// Field boundaries and passages follow the plan. Ridge of the lost north
// range, domestic openings, farm uses and roof finishes are conjectural.
const stone='#bfae91',roof='#796c59',slate='#605d5a',tiles='#895c46'
const oak='#584434',sage='#46554a',lime='#e3dbc6'

function boarded(f,x,w,h){
  f.cut(x,h/2,w,h)
  const n=Math.ceil(w/.21)
  for(let i=0;i<n;i++)f.box(x+w*((i+.5)/n-.5),h/2,-.043,w/n-.008,h,.113,oak)
  for(const k of sides){
    f.box(x+k*(w/2+.08),h/2,.019,.16,h,.24,oak)
    for(const v of [.19,.81])f.box(x+k*w*.26,h*v,.043,.44*w,.087,.045,iron)
    f.beam(x+k*w*.46,.24,.051,x+k*.058*w,h-.21,.051,.09,'#695345')
  }
  f.box(x,h+.13,.04,w+.49,.26,.28,oak)
}

function range(points,d,h,r,c=roof){
  const f=run(...points)
  const back=shell(f,d,h,r,stone,c)
  for(const g of [f,back]){
    g.box(0,h-.045,.117,f.w+.28,.116,.19,iron)
    for(const k of sides)g.box(k*(f.w/2-.22),h/2,.14,.08,h,.09,iron)
  }
  return {f,back}
}

function farmhouse(){
  const {f,back}=range([-6106.84,-8172.31,-6094.26,-8169.03],9.28,4.93,2.74)
  for(const x of [-4.39,-.91,3.75]){
    opening(f,x,3.78,1.49,1.24,3,2,lime)
    if(x===-.91)door(f,x,1.09,2.32,sage)
    else opening(f,x,1.62,1.69,1.55,3,2,lime)
    opening(back,x,3.69,1.26,1.18,2,2,lime)
  }
  for(const k of sides){
    stack(f,k*5.55,7.68,-4.61,3)
    const end=face(f,k*f.w/2,-4.64,k*pi/2)
    for(const x of [-2.54,2.37])for(const y of [1.56,3.69])opening(end,x,y,1.18,1.26,2,2,lime)
    opening(end,0,5.92,.79,.84,2,1,oak)
  }
  door(back,1.12,1.06,2.26,oak)
  f.box(-.91,2.62,.31,1.83,.18,.91,slate,0,0,.18)
  f.box(-.91,.12,.39,1.56,.24,.91,trim)
  const cart=range([-6113.48,-8186.79,-6101.35,-8183.71],5.28,2.57,1.76,slate)
  for(const x of [-4.02,0,4.02])boarded(cart.f,x,3.29,2.21)
  parcel([[-6113,-8188],[-6098,-8184],[-6091,-8164],[-6119,-8157]],lawn)
  path([[-6119,-8172],[-6111,-8167],[-6102,-8168.78],[-6101.42,-8170.64]],1.42)
}

function barns(){
  // The east range changes direction between the two long roof sections.
  const threshing=range([-6066.9,-8202.46,-6074.83,-8190.84],7.43,4.02,3.68)
  const upper=range([-6055.35,-8217.85,-6066.83,-8202.68],7.24,4.09,3.39)
  for(const {f,back} of [threshing,upper]){
    for(const g of [f,back]){
      boarded(g,0,3.59,3.68)
      for(const k of sides)for(const y of [1.67,3.04]){
        const x=k*f.w*.337
        g.box(x,y,.019,.156,.76,.068,iron)
        g.box(x,y+.43,.04,.36,.1,.17,trim)
      }
    }
  }
  const spur=range([-6070.97,-8211.62,-6065.89,-8207.9],4.55,3.42,2.91)
  boarded(spur.f,-1.33,2.64,2.92)
  opening(spur.f,1.76,1.71,1.53,1.03,2,1,oak)
  const top=range([-6066.63,-8235.16,-6045.96,-8219.77],4.76,2.58,1.65,slate)
  for(const x of [-10.48,-5.28,0,5.28,10.48])boarded(top.f,x,3.47,2.2)
  const north=range([-6112.89,-8213.36,-6093.41,-8211.23],4.59,2.81,2.09)
  boarded(north.f,-5.44,3.15,2.41)
  for(const x of [-1.61,2.35,6.6])opening(north.f,x,1.65,1.26,.82,2,0,oak)
  const middle=range([-6093.34,-8211.19,-6078.7,-8209.9],5.75,3.33,2.27,slate)
  for(const x of [-4.85,0,4.85])boarded(middle.f,x,3.68,2.88)
  const link=range([-6078.48,-8211.52,-6071.95,-8210.83],4.16,2.62,1.89)
  boarded(link.f,.31,2.54,2.27)
  const low=range([-6077.25,-8185.53,-6081.69,-8172.55],3.61,2.46,2.04,tiles)
  for(const x of [-4.5,0,4.5])boarded(low.f,x,2.63,2.03)
  parcel([[-6115,-8215],[-6069,-8209],[-6076,-8191],[-6096,-8187],[-6115,-8190]],gravel)
  path([[-6115,-8201],[-6101,-8203],[-6071,-8199]],3.9)
}

function enclosure(){
  // The field well is marked by a small square. Its lining and cover
  // are assumed. The orchard wall turns between the barns and church.
  const well=run(-6021.58,-8175.73,-6019.89,-8175.07)
  well.box(0,.22,0,1.94,1.43,1.92,stone)
  well.box(0,.98,0,2.1,.22,2.08,trim)
  for(let i=-3;i<=3;i++)well.box(i*.202,1.13,0,.197,.089,1.48,oak)
  well.obstacle(0,0,2.1,2.1)
  for(const ends of [
    [-6057.44,-8267.46,-6056.42,-8251.55],[-6056.42,-8251.55,-6064.09,-8239.04],
    [-6066.63,-8235.16,-6081.88,-8216.69],[-6107.67,-8253.13,-6107.32,-8247.78],
    [-6081.34,-8172.33,-6086.22,-8159.65],[-6086.22,-8159.65,-6091.47,-8157.17],
    [-6091.47,-8157.17,-6094.26,-8169.03]
  ]){
    const f=run(...ends)
    f.box(0,.25,0,f.w,2.35,.45,stone)
    f.box(0,1.46,0,f.w+.065,.16,.53,trim)
    f.obstacle(0,0,f.w,.45)
  }
}

function orchard(g){
  parcel([[-6105,-8269],[-6056,-8255],[-6083,-8216],[-6104,-8219]],lawn)
  for(const [x,z,h] of [
    [-6101,-8253,6.4],[-6070,-8251,5.7],[-6101,-8239,6.1],[-6085,-8237,5.8],
    [-6071,-8238,6.7],[-6098,-8225,5.2],[-6085,-8223,6.2]
  ])standard(g,x,z,h,'orchard',{spread:.47})
}

function street(){
  const row=range([-6089.38,-8290.49,-6103.91,-8294.38],6.08,4.49,2.14,slate)
  for(const k of sides){
    const x=k*3.73
    door(row.f,x-k*1.61,1.03,2.27,sage)
    for(const y of [1.59,3.61])opening(row.f,x+k*1.01,y,1.38,1.14,3,1,lime)
    opening(row.back,x,3.51,1.11,1.12,2,1,lime)
    stack(row.f,k*6.72,6.66,-3.03,2)
  }
  const wing=range([-6079.82,-8284.58,-6087.83,-8289.64],3.01,3.74,2.29)
  door(wing.f,-2.4,1.01,2.26,oak)
  for(const x of [.22,3.01])opening(wing.f,x,1.64,1.27,1.31)
  const tail=range([-6086.24,-8283.33,-6087.67,-8274.71],2.54,2.73,1.59,tiles)
  boarded(tail.f,1.12,1.51,2.06)
  const cottage=range([-6071.52,-8279.48,-6075.55,-8282.33],6.07,4.66,2.26,slate)
  door(cottage.f,1.28,1,2.25,sage)
  opening(cottage.f,-.95,1.58,1.18,1.36)
  opening(cottage.f,0,3.64,1.36,1.23)
  stack(cottage.f,1.79,6.91,-3.15,2)
  const returnShed=range([-6066.43,-8273.03,-6057.41,-8267.56],2.64,2.28,1.48,slate)
  boarded(returnShed.f,1.15,1.66,1.97)
  const lane=range([-6110.05,-8247.07,-6108.16,-8227.04],4.47,3.83,2.18)
  for(const x of [-7.58,-2.71,2.88,7.78]){
    opening(lane.f,x,2.13,1.25,1.32,2,2,lime)
    opening(lane.back,x,2.12,1.27,1.25)
  }
  door(lane.f,.32,1.1,2.34,oak)
  for(const points of [
    [-6110.42,-8259.09,-6110.11,-8252.87],
    [-6107.83,-8226.99,-6106.38,-8218.39]
  ]){
    const out=range(points,3.38,2.37,1.81,tiles)
    boarded(out.f,0,1.84,2.03)
  }
}

export function bladonRectory(g){
  street()
  farmhouse()
  barns()
  orchard(g)
  enclosure()
}
