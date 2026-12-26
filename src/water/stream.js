import {placed} from '../core/placement.js'
import {broadleaf,shrub,willow} from '../landscape/trees.js'
import {east,west} from '../districts/west/castleMillPlan.js'
import {millPoint} from '../districts/west/castleMillRace.js'
import {waterStairs,castleMillFloor} from '../districts/west/castleMillMargins.js'
import {millBridges} from '../districts/west/castleMillBridgeLevels.js'
import {castleMillBanks} from '../districts/west/castleMillBanks.js'
import {hytheOutfall,millTail} from '../districts/west/castleMillSpill.js'

// Keep the bank line, water and bridge mouths in the same survey frame.
// A single oriented strip replaces the grid of square obstacles across
// each cut. Trim the wet ends to the skew road, including Swan's bend.
function channel(s){
  s.footprintPolygon(east.concat(west.slice().reverse()))
  for(let i=1;i<west.length;i++){
    const [x,z]=west[i-1],[X,Z]=west[i],dx=X-x,dz=Z-z
    const n=Math.ceil(Math.hypot(dx,dz)/1.25)
    for(let j=0;j<n;j++){
      const k=(j+.5)/n,a=x+k*dx,b=z+k*dz
      const u=east[i-1][0]*(1-k)+east[i][0]*k,v=east[i-1][1]*(1-k)+east[i][1]*k
      const length=Math.hypot(u-a,v-b)
      const trim=millBridges.some(r=>Math.abs(b-r.z)<24)||i===6||i>=11&&i<=14||i===18||i===19
      const steps=trim?Math.ceil(length/1.6):1
      for(let l=0;l<steps;l++){
        const t=(l+.5)/steps,A=a+t*(u-a),B=b+t*(v-b)
        if(i>=17&&i<=19&&castleMillFloor(A,B)!==null)continue
        if(trim&&millBridges.some(r=>Math.abs(B-r.z)<23&&Math.abs((B-r.z)*r.c-(A-r.x)*r.t)<r.edge+.99))continue
        if((i===6||i>=11&&i<=14)&&waterStairs.some(stair=>{
          const [x,z]=stair.local(A,B)
          return Math.abs(x)<1.65&&Math.abs(z)<stair.run+1.17
        }))continue
        s.obstacle(A,B,length/steps+.02,1.36,-Math.atan2(v-b,u-a))
      }
    }
  }
}

export function millStream(s){
  channel(s)
  const base=s.level(...west[0])
  const f=placed(base,0,0,0,-base.height)
  castleMillBanks(f)
  hytheOutfall(f)
  millTail(f)

  // Minn, Upper Fisher Row, POX0102694/5, April 1914. Trees rise
  // behind a low rough edge. Taunt POX0102483 shows the much larger
  // spreading crown behind the little tiled shed below the mill.
  broadleaf(s,-62.4,388.42,15.7,true)
  willow(s,...millPoint(4.2,12.7),4.7)
  broadleaf(s,-136.33,272.56,10.5,true)
  broadleaf(s,-127.98,288.76,7.4)
  willow(s,-234.32,74.12,7.5)
  broadleaf(s,-218.2,86.64,10.3)
  willow(s,-159.15,183.98,6.7)
  for(const [x,z,h] of [[-244.3,70.3,1.8],[-224.9,81.3,2.4],[-196,104.4,1.9],
    [-166.6,141.1,1.1],[-142.3,255.82,1.48],[-141.2,259.1,2.6],[-138.3,271.41,3.2],
    [-137.03,274,2.65],[-135.84,279.15,1.4],[-129.38,289.17,1.95],[-71.2,399.49,2.9],
    [-70.55,402.03,2.41],[-64.44,441.2,1.83],[-64.9,448.3,2.2]])shrub(s,x,z,h)
}
