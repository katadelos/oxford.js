import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {face,groundLevel,pi,sides} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {masonryAssembly} from '../../architecture/geometry/assembly.js'
import {prism} from '../../architecture/geometry/solids.js'
import {mitres,recordFlag} from '../../survey/streetProfile.js'
import {angle,world} from '../../survey/southRoads.js'
import {shrub} from '../../landscape/trees.js'
import {eagleFrame,yardLine,flagRise,width,depth,apron,apronRise} from './eagleLevels.js'

const rubble=material('rubble','#b5a489'),cap=material('ashlar','#c9b996')
const tar='#594a37',earth='#66503b',oak='#74563a',iron='#3b3830'
const colours=['#b3a48f','#a89b87','#9b9081','#b0a392'].map(c=>new Color(c))

function station(s,[a,b],[A,B]){
  const x=(a+A)/2,z=(b+B)/2
  const p=placed(s.level(x,z),x,z,Math.atan2(b-B,A-a),0)
  p.w=Math.hypot(A-a,B-b)
  return p
}

// Pl. 2.22. Flags from the doorstep to the existing pavement. Meet
// the angled street course with three diminishing rows of cut stone.
function approach(f){
  const draw=mouldings(f,640),line=[f.survey(-width,0),f.survey(0,0)]
  const flags=['#b0a490','#b9ae97','#b4a792','#bbae99'].map(t=>new Color(t))
  const side=new Color('#8e816e'),sink=([x,y,z])=>[x,y-.143,z]
  function corner(x,t){
    const z=t*apron(x)
    return [x,groundLevel(f,x,z)+apronRise(x,z),z]
  }
  for(let j=0;j<3;j++)for(let i=0;i<8+j%2;i++){
    const a=Math.max(-width,width*((i-j%2*.5)/8-1))+.004
    const b=Math.min(0,width*((i+1-j%2*.5)/8-1))-.004
    const low=j/3+.0015,high=(j+1)/3-.0015
    const row=[corner(a,low),corner(a,high),corner(b,high),corner(b,low)]
    draw(flags[(i+2*j)%4],...row)
    for(const [k,u] of row.entries()){
      const v=row[(k+1)%4]
      draw(side,u,v,sink(v),sink(u))
    }
    const x=(a+b)/2
    recordFlag?.(...world(...f.survey(x,apron(x)*(j+.5)/3)),f.yaw-angle,b-a,apron(x)/3,0,line)
  }
}

// Carry the fall of the drawn flags through each turn. At the covered
// end the front edge is cut square to the gate.
function flags(s,f){
  const ends=mitres(yardLine)
  ends[0]=f.survey(-5.71,-depth).map((x,i)=>(x-yardLine[0][i])/.56)
  for(let i=1;i<yardLine.length;i++){
    const a=yardLine[i-1],b=yardLine[i],p=station(s,a,b)
    const draw=mouldings(p,380)
    const dx=Math.cos(p.yaw),dz=-Math.sin(p.yaw)
    function point(t,k){
      const [u,v]=ends[i-1].map((x,j)=>x*(1-t)+ends[i][j]*t)
      const x=(t-.5)*p.w+k*(u*dx+v*dz),z=k*(v*dx-u*dz)
      return [x,groundLevel(p,x,z)+flagRise,z]
    }
    const sink=([x,y,z])=>[x,y-.09,z]
    const n=Math.round(p.w/.721)
    for(let j=0;j<n;j++){
      const left=j/n+.004/p.w,right=(j+1)/n-.004/p.w
      const row=[point(left,-.56),point(left,.56),point(right,.56),point(right,-.56)]
      draw(colours[(i+j)%4],...row)
      for(const k of [0,1,2,3]){
        const u=row[k],v=row[(k+1)%4]
        draw(colours[2],u,v,sink(v),sink(u))
      }
      recordFlag?.(...world(...p.survey(((j+.5)/n-.5)*p.w,0)),p.yaw-angle,p.w/n-.008,1.12,0,[a,b])
    }
  }
}

function boundary(s,from,to,h){
  const p=station(s,from,to)
  p.box(0,h/2-.34,0,p.w,h+.68,.264,rubble)
  p.box(0,h+.036,0,p.w+.04,.091,.32,cap)
  p.obstacle(0,0,p.w,.264)
}

function gate(s,from,to,h){
  const p=retain(station(s,from,to),'st-giles/49/yard-gate')
  const n=Math.round(p.w/.131),width=p.w/n
  for(let j=0;j<n;j++)p.box((j+.5)*width-p.w/2,h/2,0,width-.005,h,.053,oak)
  for(const t of sides){
    p.box(t*(p.w/2-.051),h/2-.061,0,.112,h+.294,.123,tar)
    const y=h/2+t*h*.343
    p.box(0,y,-.054,p.w,.129,.062,tar)
    p.box(-p.w*.31,y,.036,p.w*.354,.052,.026,iron)
  }
  p.beam(.412*p.w,.849*h,-.06,-.412*p.w,.154*h,-.06,.077,tar)
  p.obstacle(0,0,p.w,.13)
}

// Compare Insall pp.17,51 and pls.2.24, 3.13, 3.24. The door beside
// the passage serves No 50. Its stair turns up inside a timber-framed
// enlargement. Follow the return round to the old wall of No 51.
function stairReturn(s,f){
  const end=-8.14
  const plan=[[-width,-depth],[-6.81,-depth],[-7.21,end],[-width,end]]
  const plaster=material('render','#d9ccb1')
  masonryAssembly(f).add('stair',f,prism(plan,-.67,2.76),plaster).finish()
  f.footprintPolygon(plan)
  const wall=face(f,-7.01,(end-depth)/2,Math.atan2(.4,-end-depth))
  const d=Math.hypot(.4,-end-depth)
  wall.obstacle(-.74,0,1.48,d)
  f.obstacle(-width+.148,(end-depth)/2,.296,-end-depth)
  wall.box(.019,1.76,0,.057,.103,d,tar)
  for(const z of [0,d/2-.065,-d/2+.065])wall.box(.02,1.28,z,.052,2.92,.108,tar)
  const back=face(f,-7.94,end,pi)
  back.box(0,1.76,.02,1.46,.102,.05,tar)
  for(const x of sides)back.box(x*.682,1.28,.018,.108,2.92,.06,tar)
  back.box(0,2.78,0,1.543,.134,.138,'#595959')
  masonryAssembly(f).add('cap',f,prism(plan,2.76,2.828),material('lead','#6b6b68')).finish()
  boundary(s,f.survey(-8.45,end),[138.4,-251.64],2.02)
}

function garden(s,f){
  // Insall 2.24–25, 3.5, 3.11–12. Leave out the building against the
  // south garden wall first seen on the 1921 map. The cross division
  // appears by 1899. Neither its material nor its use is certain.
  const turn=[126.34,-254.02]
  boundary(s,f.survey(-.16*8.35-.145,-8.35),turn,2.288)
  boundary(s,[116.4,-250.96],[117.36,-242.89],1.95)
  boundary(s,[117.36,-242.89],[121.83,-245.21],1.86)
  boundary(s,[121.83,-245.21],[123.27,-246.17],1.86)
  boundary(s,[122.97,-252.99],[122.12,-249.49],1.397)
  gate(s,[122.12,-249.49],[121.78,-248.23],1.38)
  boundary(s,[128.16,-249.65],f.survey(-4.86-.16*22.48,-22.48),1.905)
  for(const [x,z,h] of [[119,-249.6,1.46],[120,-248.3,1.98],[118.3,-244.9,1.35],
    [119.8,-250.5,1.35],[121.03,-247.16,1.29],[118.4,-247.23,1.51]])shrub(s,x,z,h)
  // G9. The survey notes an early engineering brick floor in the
  // former external walk. Echo its narrow courses along the old wall.
  const way=face(f,-.85-.16*15.35,-15.35,pi/2+Math.atan(.16))
  for(let i=0;i<56;i++){
    const x=(i-27.5)*.252
    const d=i<22?1.52:1.17
    // Assume flat-laid paviors. Close alternate courses with half
    // bricks against both edges and pitch the long side to the lane.
    const n=Math.round(d/.117),pitch=d/n,offset=(i%2)/2
    for(let j=0;j<n+offset;j++){
      const a=Math.max(0,j-offset)*pitch,b=Math.min(n,j+1-offset)*pitch
      way.box(x,groundLevel(way,x,0)-.053,.585-(a+b)/2,.247,.142,b-a-.004,
        material('brick',(i+2*j)%3?'#90644e':'#835848'))
    }
  }
}

// Insall 2.10, looking east, 1911. A continuous paling in front of the
// nine cottages north of the path. Keep the stoops and the walking line
// clear of the rails. Pale widths and the separate wickets are inferred.
function palings(s){
  const p=station(s,[85.74,-230.92],[117.36,-242.89]),w=p.w/9
  for(let i=0;i<9;i++){
    const x=w*(i-4),base=groundLevel(p,x,.74),k=i%2?1:-1
    const g=retain(placed(p,x,.74,0,base),'st-giles/49/pales')
    const door=k*w*.256
    for(const [a,b] of [[-w/2,door-.57],[door+.57,w/2]]){
      const l=b-a,m=(a+b)/2,n=Math.round(l/.169)
      for(const h of [.227,.911])g.box(m,h,-.04,l,.081,.062,tar)
      g.box(a,.515,-.05,.077,1.359,.096,tar)
      if(b!==w/2||i===8)g.box(b,.515,-.05,.077,1.359,.096,tar)
      for(let j=0;j<n;j++){
        const u=a+(j+.5)*l/n
        g.box(u,.593,0,.101,1.157,.033,j%3?tar:oak)
        g.gable(u,1.167,0,.033,.052,.101,j%3?tar:oak,pi/2)
      }
      g.obstacle(m,-.031,l,.112)
    }
    const bed=face(g,-k*.508,-.432)
    bed.box(0,.029,0,1.671,.131,.528,earth)
    shrub(s,...bed.survey(-k*.496,.055),[.81,1.09,.74,1.25,.82][i%5])
  }
}

// The apron, planting and lane belong to the shared street survey.
// Use the same doorstep datum even when the house comes from cache.
export function yardLane(s){
  const f=eagleFrame(s)
  approach(f)
  stairReturn(s,f)
  garden(s,f)
  // Bound the southern court short of the common turning space. The
  // passages to St Giles pass on opposite sides of this wall (2.24).
  boundary(s,[134.42,-250.74],[127,-244.09],1.73)
  gate(s,[127,-244.09],[125.76,-243.19],1.65)
  boundary(s,[125.76,-243.19],[122.62,-242.41],1.73)
  boundary(s,[122.62,-242.41],[130.04,-239.52],1.73)
  flags(s,f)
  palings(s)
}
