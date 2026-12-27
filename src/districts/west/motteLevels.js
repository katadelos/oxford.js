import * as T from 'three'
import {groundSection} from '../../architecture/circulation/groundSection.js'
import {relief} from '../../data/heights.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
// POX0582104 (1876), AHC/10019 fig.7, OA OXWOCPBA fig.9a. Set the
// circular walk clockwise from the southern foot, then round the crown.
// OXFCAM08 §5.1.17, §6.1.6 and figs.2,8: the path is cut into the
// slope. The decagonal masonry lies *below* C18 landscaping. Use the
// crest and shoulders of the EA survey to place the turns under trees.
// Stations and levels between these controls inferred. Omit the modern
// east zigzag and the steel entrance cage installed in 2001.
const climb=[
  [-22.25,330.79],[-27,331.5,-2.19],[-32.35,331.8,-1.56],[-37,330.9,-.95],
  [-42,329,-.47],[-46.35,326,-.15],[-50.6,321.5,.11],[-54.2,315.4,.53],
  [-56.1,309.6,.99],[-56.55,303,1.59],[-56.2,297,2],[-54.7,292.15,2.51],
  [-51.6,287.4,3.3],[-47.1,284.8,4.54],[-41.5,283.3,5.81],[-36,283.1,7.03],
  [-30.8,284.1,8],[-26.9,286.4,8.92],[-23.2,291.55,9.83],[-22.1,297.3,10.29],
  [-22.8,302.4,10.51],[-25,307.3,10.71],[-28.5,310.5,10.93],[-31.5,311.65,11.01],
  [-35.8,311.45,11.09],[-40.2,310.4,11.14],[-43.5,307.85,11.18],[-45.2,303.35,11.23],
  [-45,299.1,11.33],[-43.6,296.25,11.52],[-40,294.1,11.76],[-35,293,11.97],
  [-30.9,293.95,12.03],[-27.8,296.85,12.02],[-26.6,300.6,11.98],[-27.25,304.8,11.89],
  [-29.3,307.7,11.71],[-31.24,309.24,11.53],[-31.85,308.45,11.53]
]
const ground=(x,z)=>heightAt(...world(x,z))
const a=-31.85,b=308.45,angle=.659,c=Math.cos(angle),t=Math.sin(angle)
export const radius=.502
const threshold=11.53,going=.31,count=6,drop=1.158,head=3.04
const well=(x,z)=>[(x-a)*c-(z-b)*t,-(x-a)*t-(z-b)*c]

let bank
export function motteBank(){
  if(bank)return bank
  const data=atob(relief),ys=new Float32Array(6400),distances=new Float32Array(6400)
  const path=new T.CatmullRomCurve3(climb.map(([x,z,y])=>new T.Vector3(x,y??ground(x,z),z)))
    .getPoints(3*(climb.length-1))
  for(let i=0;i<6400;i++){
    const x=i%80-71.5,z=Math.floor(i/80)+262.5,base=ground(x,z)
    const surface=data.charCodeAt(i)/10-9,r=Math.hypot(x+32,z-302)
    let target=T.MathUtils.lerp(surface,base-.65,T.MathUtils.smoothstep(r,29,35))
    // Stop the survey skirt inside the New Road retaining wall. The
    // street surface beyond it belongs to the road, including the flags.
    const wall=x< -22.34?264.71+(x+49.38)*12.48/27.04:277.19+(x+22.34)*15.79/28.25
    target=T.MathUtils.lerp(base-.31,target,T.MathUtils.smoothstep(z-wall,-.19,2.76))
    let distance=9,height=0,sign=1
    for(let j=1;j<path.length;j++){
      const {x:u,y:h,z:v}=path[j-1],{x:U,y:H,z:V}=path[j],dx=U-u,dz=V-v
      if(Math.abs(x-u)>6||Math.abs(z-v)>6)continue
      const f=T.MathUtils.clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
      const d2=(x-u-f*dx)**2+(z-v-f*dz)**2
      if(d2<distance){
        distance=d2
        height=h+f*(H-h)
        sign=(z-v)*dx<(x-u)*dz?-1:1
      }
    }
    const d=Math.sqrt(distance)
    distances[i]=d*sign
    target=T.MathUtils.lerp(height,target,T.MathUtils.smoothstep(d,1.36,2.7))
    // The retaining wall returns round the magazine. Keep the bank
    // behind the threshold and below the roof over its full length.
    const end=Math.max(304.8-z,z-312.51,0),rear=Math.max(0,x+59.03)
    const clear=T.MathUtils.smoothstep(x+62.58,0,3.18)
    const cut=Math.min(target,base-.43+clear*2.77)
    target=T.MathUtils.lerp(cut,target,T.MathUtils.smoothstep(Math.hypot(end,rear),0,1.49))
    const [u,v]=well(x,z)
    const apron=Math.hypot(u,Math.max(0,Math.abs(v-1.17)-1.78))
    const cutBank=threshold+.088*Math.max(0,v-.73)
    ys[i]=T.MathUtils.lerp(cutBank,target,T.MathUtils.smoothstep(apron,1.47,2.08))
  }
  return bank={ys,distances}
}

// Same one-metre diagonals used to build the mound and carry walkers.
// The first six treads are open to the sky, ending at the grille.
function level(x,z){
  const {ys}=motteBank()
  const u=x+71.5,v=z-262.5,i=Math.floor(u)+80*Math.floor(v)
  const p=u%1,q=v%1
  return p+q<=1?ys[i]*(1-p-q)+ys[i+1]*p+ys[i+80]*q:
    ys[i+81]*(p+q-1)+ys[i+80]*(1-p)+ys[i+1]*(1-q)
}
export function motteLevel(x,z){
  if(x< -68||x>4||z<266||z>338)return
  const [u,v]=well(x,z)
  if(Math.abs(u)<=radius&&v>=0&&v<head)
    return outer.level(u,-v,threshold,threshold-drop)??threshold-drop
  const y=level(x,z)
  if(y>ground(x,z))return y
}
const outer=groundSection({x:0,z:0,run:-going*count,count,halfWidth:radius})

export {a,b,angle,ground,level,well,threshold,going,count,drop,head,outer}
