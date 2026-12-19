import {site} from '../core/site.js'
import {path,gravel} from '../landscape/cover.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {grid} from '../survey/southRoads.js'

// Culham Ticket Office, Oxford to Didcot / towards Thame, OS revised
// 1910, SP5103–5202. Timber halts south of Redbridge and just west
// of the Isis. The corrugated huts, steps and girders are inferred.
const halts=[
  {name:'ABINGDON ROAD',a:728.88,b:2772.06,y:-6.94,angle:1.106,edges:[-3.57,3.57]},
  {name:'IFFLEY',a:1360,b:3695,y:-5.23,angle:.537,edges:[1.75]}
]
const iron='#354143',grit='#b09c81',oak='#604635',cream='#e7d9b9',paint='#315042'
const redbridge={a:711,b:2737,angle:-.68,y:-1.66}
const redSteps=k=>-34.91+1.17*k
// The west bank towpath crosses under a short land span. Preserve the
// riverbank grade beneath the rails and rise towards the platform steps.
export function gradeTowpath(){
  gradeTerrain(1371,3694,1426,3737,(x,z,h)=>{
    const [a,b]=grid(x,z)
    const line=[[1419,3704,-9.77],[1404,3730,-9.56],[1380,3713,-6.7]]
    let distance=7,y=h
    for(let i=1;i<line.length;i++){
      const [u,v,H]=line[i-1],[U,V,Y]=line[i],dx=U-u,dz=V-v
      const t=Math.max(0,Math.min(1,((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz)))
      const d=Math.hypot(a-u-t*dx,b-v-t*dz)
      if(d<distance){distance=d;y=H+(Y-H)*t}
    }
    return h+(y-h)*Math.min(1,(7-distance)/4)
  })
}
function local(p,a,b){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [c*(a-p.a)+s*(b-p.b),c*(b-p.b)-s*(a-p.a)]
}
export function haltDeck(a,b){
  if(a<300||a>1450||b<1900||b>3760)return null
  const [u,v]=local(redbridge,a,b)
  if(Math.abs(u)<=44&&Math.abs(v)<4.4)return redbridge.y-.085*Math.max(0,Math.abs(u)-10)
  for(const p of halts){
    const [x,z]=local(p,a,b)
    if(p===halts[0]&&Math.abs(Math.abs(z)-5.35)<.98){
      const start=redSteps(Math.sign(z))
      if(x>=start-.25&&x< -26)return p.y+(redbridge.y-p.y)*Math.min(1,(-26-x)/(-26-start))
    }
    if(p===halts[1]&&x>26&&x<30&&Math.abs(z-3.9)<1.1)return p.y-(x-26)*.368
    if(Math.abs(x)>26)continue
    for(const edge of p.edges){
      const d=(z-edge)*Math.sign(edge)
      if(d>=0&&d<3.5)return p.y
    }
  }
  const [x,z]=local({a:336.6,b:1949,angle:1.045},a,b)
  if(Math.abs(x)<22&&Math.abs(z)>3.46&&Math.abs(z)<6.7)return -6.6
  return null
}
function halt(p){
  const f=site(0,0,p.a,p.b,p.angle),y=p.y-f.height
  for(const edge of p.edges){
    const k=Math.sign(edge),z=edge+1.75*k
    f.box(0,y-.11,z,52,.22,3.5,oak)
    for(let i=-25;i<=25;i++){
      f.box(i,y-.02,z,.984,.06,3.47,grit)
      f.box(i,y,edge+.17*k,.984,.07,.34,cream)
      if(i%3)continue
      for(const s of [-1,1])f.box(i,y-1.7,z+1.41*s,.18,3.24,.18,oak)
      f.box(i,y+.52,z+1.66*k,.096,1.16,.096,paint)
    }
    for(const h of [.49,1.05])f.box(0,y+h,z+1.66*k,50,.084,.096,paint)
    f.box(-4,y+1.15,z+1.58*k,5.49,2.3,.125,cream)
    f.box(-4,y+2.36,z+.48*k,5.92,.17,2.62,iron,0,0,.12*k)
    f.box(-4,y+.49,z+1.13*k,5.3,.12,.54,oak)
    for(const s of [-1,1]){
      f.box(-4+s*2.67,y+1.15,z+.56*k,.15,2.3,2.17,cream)
      f.box(-4+s*2.67,y+1.19,z-.52*k,.163,2.38,.16,paint)
      f.box(11+s*2.31,y+1.11,z+1.27*k,.12,2.22,.12,paint)
      f.cyl(s*19,y+1.53,z+1.31*k,.053,.084,3.09,paint,8)
      f.cyl(s*19,y+3.29,z+1.31*k,.284,.16,.46,cream,4)
      f.cyl(s*19,y+3.63,z+1.31*k,.046,.37,.24,iron,4)
    }
    f.box(11,y+1.92,z+1.27*k,4.93,.68,.12,paint)
    f.sign(p.name,11,y+1.92,z+1.19*k,4.83,.63,paint,cream,k===1?Math.PI:0)
  }
}
export function haltsAndBridges(){
  for(const p of halts)halt(p)
  const f=site(0,0,redbridge.a,redbridge.b,redbridge.angle),y=redbridge.y-f.height
  f.box(0,y-.36,0,20,.72,8.85,'#945648')
  for(const k of [-1,1]){
    // Break the south parapet at the two stair heads.
    const spans=k>0?[[-10,-7.26],[-5.07,3.7],[5.9,10]]:[[-10,10]]
    for(const [a,b] of spans){
      f.box((a+b)/2,y+.48,k*4.4,b-a,1.06,.37,'#945648')
      f.box((a+b)/2,y+1.04,k*4.4,b-a,.13,.46,cream)
    }
    f.box(k*8.35,y-3.78,0,3.31,6.15,9.48,'#945648')
    f.box(k*27,y-1.86,0,34.22,.83,8.85,grit,0,-k*.085)
    for(const s of [-1,1])f.box(k*27,y-4.83,s*4.12,34.2,7.01,.52,'#945648',0,-k*.085)
  }
  // The skew bridge has a separate staircase to each platform.
  const approach=site(0,0,halts[0].a,halts[0].b,halts[0].angle)
  for(const k of [-1,1]){
    const start=redSteps(k),y=halts[0].y-approach.height
    const rise=redbridge.y-halts[0].y
    for(let i=0;i<30;i++)approach.box(start+(-26-start)*(i+.5)/30,y+rise*(1-i/30)-.125,k*5.35,.56,.25,1.95,oak)
    for(const j of [-1,1]){
      const z=k*5.35+j*.96
      for(const h of [-.22,1.04])approach.beam(start,y+rise+h,z,-26,y+h,z,.117,paint)
      for(let i=0;i<=6;i++)approach.box(start+(-26-start)*i/6,y+rise*(1-i/6)+.48,z,.091,1.22,.091,paint)
    }
  }
  const river=site(0,0,1437,3729,.322),h=-5.62-river.height
  const bank=site(0,0,1405,3717.5,.412),bed=-5.82-bank.height
  bank.box(0,bed-.55,0,17.9,.52,4.42,iron,0,.005)
  bank.box(-7.6,bed-2.75,0,2.84,4.24,5.24,'#925743')
  for(const k of [-1,1])bank.box(0,bed-.27,2.07*k,17.9,1.27,.18,iron,0,.005)
  const steps=site(0,0,1360,3695,.537)
  for(let i=0;i<9;i++)steps.box(26.22+i*.444,-5.34-steps.height-i*.164,3.9,.45,.23,2.2,oak)
  river.box(0,h-.56,0,51,.54,4.42,iron,0,.006)
  for(const k of [-1,1]){
    river.box(k*23.5,h-2.86,0,3.32,4.85,5.28,'#925743')
    river.box(0,h-.26,k*2.07,50.4,1.28,.18,iron,0,.006)
    for(const j of [-1,1])river.box(0,h-.26+j*.64,k*2.07,50.45,.114,.38,'#59625d',0,.006)
    for(let i=-24;i<25;i+=2)river.box(i,h-.26+i*.006,k*2.07,.12,1.35,.29,iron)
  }
  path([[1380,3713],[1396,3723],[1404,3730]],2.3,gravel)
}
