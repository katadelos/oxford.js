import {bridgeBanks} from '../../architecture/bridgeApproach.js'
import {backboneAngle} from '../../survey/southStreetSurvey.js'
import {crossing,bridges} from './backboneLevels.js'
import {placed} from '../../core/placement.js'
import {grid} from '../../survey/southRoads.js'
import {route,stream,ditch} from '../../survey/westStreetSurvey.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {closeStand} from './isisMeadows.js'

// EA 1m DTM/DSM: the meadow falls to 54.8m OD. Earth views at
// 186,2046 and 242,1976 show the same bend but also a much later
// marshalling yard. Preserve the low earthen crown, opening the bed
// below each deck. Grade out the edge of the modern railway fill.
export function gradeBackbone(){
  // Bring the head of Lake Street up under the last reservoir trestle.
  bridgeBanks(309,1907,-backboneAngle,1.14,104,0,110.3,()=>-8.11)
  gradeTerrain(41,1913,291,2188,(x,z,h)=>{
    const [a,b]=grid(x,z)
    let d=8,y=h
    for(let i=1;i<route.length;i++){
      const [u,v,H]=route[i-1],[U,V,Y]=route[i]
      const dx=U-u,dz=V-v
      const t=Math.max(0,Math.min(1,((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz)))
      const r=Math.hypot(a-u-t*dx,b-v-t*dz)
      if(r<d){d=r;y=H+t*(Y-H)}
    }
    if(d>=8)return h
    for(const p of bridges){
      const u=a-p.a,v=b-p.b
      const along=u*p.c-v*p.t,across=Math.abs(v*p.c+u*p.t)
      // The NE approach turns over one dry four-metre sample under
      // the last few boards (190.25,2042.32). Seat that shoulder too.
      if(p===crossing&&along>p.length/2-2.8&&across<1.4)continue
      if(Math.abs(along)<p.length/2-1.63&&across<9)return h
    }
    const t=Math.max(0,(d-2.76)/5.24)
    return y-.035+(h-y+.035)*t*t*(3-2*t)
  })
}
const oak='#624631',elm='#937455',pale='#af8b62',iron='#403c35',green='#46503f'
// Plank deck and trestles inferred. The OS does not record materials
// or distinguish a culvert from a short span at the village drain.
function footbridge(s,p){
  const {a,b,y,c,t,length,width,bays}=p
  const base=s.level(a,b)
  const f=placed(base,a,b,Math.atan2(t,c),y-base.height)
  const n=Math.round(length/.239),step=length/n,run=length/bays
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-length/2
    f.box(x,-.053,0,step-.008,.106,width+.08,i%4?elm:'#9f815e')
    for(const k of [-1,1])f.cyl(x,.004,k*width*.337,.018,.018,.011,iron,5)
  }
  for(const k of [-1,1]){
    const z=k*(width/2-.07)
    f.box(0,-.236,z*.72,length,.29,.19,oak)
    f.box(0,.071,z,length,.141,.144,oak)
    for(const h of [.52,1.065])f.box(0,h,z,length+.2,.097,.116,h>1?pale:elm)
    f.obstacle(0,z,length,.117)
    for(let j=0;j<=bays;j++){
      const x=j*run-length/2
      f.box(x,.47,z,.148,1.44,.14,oak)
      f.box(x,1.157,z,.168,.053,.171,pale)
      for(const h of [.52,1.065])f.cyl(x,h,z*.92,.025,.025,.033,iron,7,0,Math.PI/2)
      if(j===0||j===bays||j===2||j===bays-2){
        f.box(x,-1.73,z*.82,.24,3.03,.24,oak)
        f.beam(x,-.43,z*.82,x,-1.52,-z*.82,.106,elm)
        if(k>0)f.box(x,-.41,0,.28,.22,width+.33,oak)
      }
    }
  }
  for(const k of [-1,1])f.box(k*(length/2-.62),-.91,0,1.22,1.55,width+.23,'#8e674d')
}
function rail(s,x,z,X,Z){
  const a=(x+X)/2,b=(z+Z)/2,d=Math.hypot(X-x,Z-z)
  const f=placed(s,a,b,Math.atan2(z-Z,X-x),0)
  const n=Math.ceil(d/2.68)
  for(let i=0;i<=n;i++){
    const u=d*(i/n-.5)
    f.box(u,.39,0,.113,1.42,.13,i%3?oak:green)
    if(i<n)for(const h of [.53,1.01])f.box(u+d/(2*n),h,0,d/n+.027,.126,.065,elm)
  }
  f.obstacle(0,0,d,.114)
}
// Broken clumps on the drier shoulders distinguish the narrow worn
// track from its wider embankment. Planting is interpretive.
function verge(s){
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[X,Z]=route[i]
    if(route[i]===stream[1]||route[i]===ditch[1])continue
    const len=Math.hypot(X-x,Z-z),c=(X-x)/len,t=(Z-z)/len
    for(const k of [-1,1]){
      for(let d=1;d<len;d+=3.4+1.71*Math.cos(i+d+k)){
        const r=Math.sin(27*d+x+k)
        if(r<-.53)continue
        const w=k*(3.46+1.13*r),u=x+d*c+w*t,v=z+d*t-w*c
        for(let j=0;j<7;j++){
          const a=j*2.41,h=.3+.16*r+.07*Math.sin(j*7)
          s.box(u+.29*Math.sin(a),h*.32,v+.32*Math.cos(a),
            .028,h*1.45,.034,j%3?'#958d43':'#7b7838',a,.38)
        }
      }
    }
  }
}
export function backbone(s){
  for(const p of bridges)footbridge(s,p)
  verge(s)
  // Keep the field gate open on the western side of the railway.
  rail(s,268,1895,283.2,1919.8)
  rail(s,285.4,1923.4,301,1949)
  rail(s,283.2,1919.8,279.1,1922.2)
  rail(s,195.1,1993,193.8,2011)
  rail(s,193.8,2011,191.6,2039.7)
  rail(s,177.3,2048.3,151,2059.6)
  rail(s,143,2073.9,156,2064.8)
  rail(s,81.1,2144,93.3,2130.8)
  // A break on the far side of the F.B. opens the long meadow.
  // Use the two dry lips of the bend, outside the graded stream bed.
  closeStand(s,[
    [235,1942,7,'pollard'],[222,1956,5,'pollard'],[202,1967,7,'alder'],
    [202.8,2009,6,'alder'],[189.4,2018,8,'pollard'],[179,2021,9,'willow'],
    [170,2032,7,'pollard'],[196,2049,9,'alder'],[185,2059,6,'pollard'],
    [202,2061,8,'pollard'],[207,2069,11,'willow'],[202,2092,8,'alder'],
    [224,2102,9,'alder'],[154,2055,5,'pollard'],[156,2065,6,'pollard'],
    [106,2101,5,'pollard'],[96,2118,7,'alder'],[82,2131,6,'pollard'],
    [66,2153,7,'alder'],[116,2118,8,'pollard'],[84,2152,7,'pollard'],
    [74,2171,8,'willow'],[42,2162,6,'alder']
  ])
  // Broken patches of rushes beside the footbridge leave the banks visible.
  for(const [u,v] of [[170,2034],[180,2028],[197,2053],[191,2062],[203,2060],[198,2078],[152,1984]]){
    for(let j=0;j<16;j++){
      const x=u+Math.sin(13*j)*1.39,z=v+Math.cos(11*j)*1.74
      s.box(x,.19,z,.038,.94+.28*Math.sin(j),.042,j%3?'#878049':'#605f37',j,.28*Math.sin(j*7))
    }
  }
}
