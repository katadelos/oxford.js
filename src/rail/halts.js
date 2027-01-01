import {platformLamp} from './stationFurniture.js'
import {eavesDrain} from './stationCanopy.js'
import {placed,retain} from '../core/placement.js'
import {samples,loft} from '../architecture/geometry/surfaces.js'
import {reliefColour} from '../architecture/materials.js'
import {bridgeSurface} from '../architecture/bridgeRoad.js'
import {bridgeBanks} from '../architecture/bridgeApproach.js'
import {halts,redbridge,redLevel,redSteps} from './haltLevels.js'
import {site} from '../core/site.js'
import {path,gravel} from '../landscape/cover.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {grid} from '../survey/southRoads.js'

const iron='#354143',grit='#b09c81',oak='#604635',cream='#e7d9b9',paint='#315042'
// The west bank towpath crosses under a short land span. Preserve the
// riverbank grade beneath the rails and rise towards the platform steps.
export function gradeTowpath(){
  bridgeBanks(redbridge.a,redbridge.b,redbridge.angle,4.4,13,84,63,redLevel)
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
// The platform office is absent at these small stops. Keep the open
// face of each shelter towards the train, with a free walk in front.
// OS SP5103–5202 locates the halts. Infer a lean-to of corrugated iron
// over a lined back and ends. Its trough empties behind the platform.
function shelter(frame){
  const g=retain(frame,'halt-shelter')
  g.box(0,1.098,-1.58,5.49,2.196,.125,cream)
  g.obstacle(0,-1.58,5.49,.125)
  g.box(0,2.332,-.48,5.92,.084,2.62,iron,0,0,-.12)
  const height=z=>2.378+(z+.48)*.12
  const sheet=reliefColour('#646962','iron')
  // A 3-inch corrugation runs down the pitch over the leading edge.
  loft(frame,sheet,[-1.79,.83].map(z=>samples(78*5,t=>[(t-.5)*5.92,height(z)+.011*Math.sin(156*Math.PI*t),z])),
    {closed:false,smooth:true,range:185})
  for(let i=-19;i<=19;i++)g.box(i*.137,1.081,-1.507,.014,2.136,.023,'#bfaf90')
  g.box(0,2.354,.546,5.41,.167,.131,paint)
  g.box(0,2.361,.621,5.42,.044,.032,cream)
  g.box(0,1.014,-1.447,5.209,.139,.084,oak)
  for(const z of [-1.39,-.76,.024,.732])g.box(0,height(z)-.134,z,5.76,.123,.076,paint)
  for(const z of [-1.332,-1.157,-.982])g.box(0,.482,z,5.266,.062,.166,oak)
  g.obstacle(0,-1.178,5.21,.543)
  for(const x of [-2.635,-1.352,0,1.352,2.635]){
    g.box(x,.213,-1.34,.074,.457,.091,paint)
    g.box(x,.427,-1.144,.081,.067,.537,paint)
    g.beam(x,.049,-1.35,x,.41,-.924,.057,paint)
    g.box(x,2.212,-.492,.081,.155,2.169,oak,0,0,-.12)
  }
  for(const k of [-1,1]){
    g.box(k*2.67,1.074,-.56,.15,2.148,2.17,cream)
    g.box(k*2.67,2.15,-.53,.15,.178,2.191,cream,0,0,-.12)
    g.box(k*2.67,1.193,.522,.168,2.386,.166,paint)
    g.box(k*2.67,.183,.522,.21,.366,.212,paint)
    g.box(k*2.67,2.139,.522,.21,.044,.212,paint)
    g.obstacle(k*2.67,-.513,.17,2.23)
    g.beam(k*2.67,1.871,.522,k*2.213,2.342,.522,.065,paint)
    for(const y of [.245,1.323,2.062])g.box(k*2.741,y,-.58,.061,.071,2.129,paint)
    g.box(k*2.899,2.321,-.479,.074,.154,2.648,paint,0,0,-.12)
  }
  eavesDrain(placed(frame,0,-1.641,Math.PI,0),5.9,2.205,0,[-2.34,2.34],.066)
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
    shelter(placed(f,-4,z,k>0?Math.PI:0,y))
    for(const s of [-1,1]){
      f.box(11+s*2.31,y+1.11,z+1.27*k,.12,2.22,.12,paint)
      platformLamp(f,s*19,y,z+1.31*k,p.name,paint)
    }
    f.box(11,y+1.92,z+1.27*k,4.93,.68,.12,paint)
    f.sign(p.name,11,y+1.92,z+1.19*k,4.83,.63,paint,cream,k===1?Math.PI:0)
  }
}
export function haltsAndBridges(){
  for(const p of halts)halt(p)
  const f=site(0,0,redbridge.a,redbridge.b,redbridge.angle),y=redbridge.y-f.height
  const brick='#945648',top=x=>redLevel(x)-f.height
  bridgeSurface(f,{stations:[-84,-44,-10,0,10,44,63],half:4.42,level:top})
  f.box(0,y-.32,0,20,.60,8.85,brick)
  for(let i=-6;i<=6;i+=2)f.box(i,y-.69,0,.26,.29,8.94,iron)
  for(const k of [-1,1]){
    // Break the south parapet at the two stair heads. Return its end
    // piers outside the handrails, with a separate cap on each pier.
    const spans=k>0?[[-10,-7.26],[-5.07,3.7],[5.9,10]]:[[-10,10]]
    for(const [a,b] of spans){
      f.box((a+b)/2,y+.48,k*4.4,b-a,1.06,.37,brick)
      f.obstacle((a+b)/2,k*4.4,b-a,.37)
      const n=Math.round((b-a)/.86)
      for(let i=0;i<n;i++)f.box(a+(i+.5)*(b-a)/n,y+1.04,k*4.4,(b-a)/n-.007,.13,.46,cream)
      for(const x of [a+.24,b-.24]){
        f.box(x,y+.53,4.4*k,.48,1.22,.49,brick)
        f.box(x,y+1.21,4.4*k,.56,.14,.58,cream)
      }
    }
    f.box(k*8.35,y-3.78,0,3.31,6.15,9.48,brick)
    f.box(k*8.35,y-.66,0,3.38,.21,9.54,cream)
    const end=k<0?84:63
    for(let i=10;i<end;i++){
      const a=k*i,b=a+k,H=top(a),Y=top(b),x=(a+b)/2,h=(H+Y)/2
      const w=Math.hypot(1,Y-H),pitch=k*Math.atan(Y-H)
      f.box(x,h-.24,0,w+.012,.44,8.85,grit,0,pitch)
      for(const side of [-1,1]){
        const z=side*4.4,depth=i<21?7:.72
        f.box(x,h-depth/2-.04,z,w+.012,depth,.43,brick,0,pitch)
        if(i>=26)continue
        f.box(x,h+.45,z,w+.008,1,.37,brick,0,pitch)
        f.box(x,h+1.02,z,w-.007,.14,.46,cream,0,pitch)
      }
    }
    for(const side of [-1,1])f.obstacle(k*18,side*4.4,16,.37)
  }
  // The skew bridge has a separate staircase to each platform.
  const approach=site(0,0,halts[0].a,halts[0].b,halts[0].angle)
  for(const k of [-1,1]){
    const start=redSteps(k),y=halts[0].y-approach.height
    const rise=redbridge.y-halts[0].y
    for(let i=0;i<30;i++)approach.box(start+(-26-start)*(i+.5)/30,y+rise*(1-i/30)-.125,k*5.35,.56,.25,1.95,oak)
    for(const j of [-1,1]){
      const z=k*5.35+j*.96
      approach.obstacle((start-26)/2,z,-26-start,.117)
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
