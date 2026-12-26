import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {spear,gate} from '../../architecture/craft/wrought.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {material} from '../../architecture/materials.js'
import {parcel,path,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {layFlag} from '../../survey/streetProfile.js'
import {angle,world} from '../../survey/southRoads.js'

const iron='#343733',stone=material('ashlar','#bcab91'),cap='#d7c8af'
function station(s,[x,z],[X,Z]){
  const a=(x+X)/2,b=(z+Z)/2
  return placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
}

function flags(s,a,b,w){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.91)
  const p=station(s,a,b)
  for(let i=0;i<n;i++){
    const x=l*((i+.5)/n-.5),[u,v]=p.survey(x,0)
    layFlag(...world(u,v),p.yaw-angle,l/n-.013,w,0,a)
    s.box(u,-.055,v,l/n-.013,.25,w,['#b6aa95','#cabda4','#b8ab91','#b9b09e'][i%4],p.yaw)
  }
}

// Taunt POX0101602, low stone curb with spear rails returning on
// a splayed corner. Follow the two streets independently of the nave.
function rail(s,points,solid=false){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],w=Math.hypot(b[0]-a[0],b[1]-a[1])
    const count=Math.ceil(w/2.32)
    const mark=j=>a.map((v,k)=>v+(b[k]-v)*j/count)
    for(let j=0;j<count;j++){
      const p=station(s,mark(j),mark(j+1)),l=w/count,h=solid?2.28:.43
      p.box(0,h/2-.235,0,l+.014,h+.47,.32,stone)
      p.box(0,h+.035,0,l+.021,.103,.388,cap)
      p.obstacle(0,0,l,.34)
      if(solid)continue
      const r=retain(p,'churchyard')
      r.box(-l/2,1.15,0,.059,1.34,.059,iron)
      for(const y of [.63,1.56])r.box(0,y,0,l,.047,.048,iron)
      const n=Math.round(l/.145)
      for(let k=1;k<=n;k++)r.box(l*(k/n-.5),1.101,0,.023,1.184,.024,iron)
      for(let k=1;k<=n;k++)spear(p,{x:l*(k/n-.5),y:1.686,height:.158,colour:iron})
    }
  }
}

// Minn POX0109264 (6 July 1911, reversed). Mixed low ledgers and
// shouldered heads close to the north windows. Grouping conjectural,
// no attribution to individual burials.
function graves(s){
  for(const [x,z,h] of [[466,261.9,1.23],[467.7,261.45,.88],[469,260.65,1.06],
    [474,258.54,1.18],[477,257.83,.92],[479.3,257.27,1.23],[482.1,256.95,1.05],
    [485.6,256.18,1.14],[487.3,255.68,.86],[490.3,255.13,1.27],[494.82,265.4,.95]]){
    const f=placed(s.level(x,z),x,z,.214-Math.PI/2,0)
    const r=h*.308
    const rim=[[-r,-.22],[-r,h-.18],[-r*.82,h-.15],[-r*.71,h-.068],[0,h],
      [r*.71,h-.068],[r*.82,h-.15],[r,h-.18],[r,-.22]]
    const trace=stoneTrace(mouldings(f,380)),tint=new Color(h>1?'#a49c88':'#948e7c')
    for(const d of [-.072,.072])trace.plane(tint,d,rim)
    trace.bevel(tint,rim,-.072,rim,.072)
    f.box(0,.074,0,2*r+.12,.198,.28,stone)
    f.obstacle(0,0,2*r+.1,.28)
  }
  for(const [x,z,h] of [[467,254.47,.27],[474.96,253.59,.43],[478.84,254.4,.21],[483.1,253.43,.23],[495.53,269,.45]]){
    const p=placed(s.level(x,z),x,z,.214,0)
    p.box(0,h/2-.48,0,1.84,h+.96,.82,stone)
    p.box(0,h,0,1.96,.123,.94,cap)
    p.obstacle(0,0,1.96,.94)
  }
}

export function churchyard(s){
  // The north wall belongs to Lincoln. West gate position inferred
  // from the OS turn and path, clear of the college return.
  const west=[[466.9,251.65],[464.97,252.62],[464.02,253.69],[463.84,255.05]]
  const corner=[[463.73,257.24],[463.16,265],[463.37,270],[464.12,277],
    [464.92,280.77],[466.12,280.92],[472.68,278.97]]
  const high=[[477.77,277.87],[495.35,274.13],[500.8,272.9]]
  const east=[high.at(-1),[495,251.5]]
  const boundary=[...west,...corner,...high,east[1]]
  s.footprintPolygon(boundary)
  parcel(boundary,lawn)
  rail(s,west)
  rail(s,corner)
  rail(s,high)
  rail(s,east,true)
  const p=station(s,west.at(-1),corner[0])
  gate(p,{width:2.07,height:2.18,open:-Math.PI/2,colour:iron})
  for(const k of [-1,1]){
    p.box(k*1.11,.86,0,.243,2.34,.32,stone)
    p.box(k*1.11,2.08,0,.326,.147,.384,cap)
    p.obstacle(k*1.035,-.5,.136,1.08)
  }
  path([[462.69,256.11],[468.6,256.41],[471,258.19],[471.2,259.83]],1.52)
  path([[471,258.19],[490.81,253.66],[494,254.73],[497.51,270.9]],1.04)
  graves(s)
  broadleaf(s,465.32,263.53,6.83)
  broadleaf(s,486.87,253.55,8.48)
  broadleaf(s,468.69,276.84,4.24)
  flags(s,[465.91,281.91],[472.33,280.03],.88)
  flags(s,[472.33,280.03],[478.06,278.69],.87)
  flags(s,[478.06,278.69],[500.73,273.81],.86)
}
