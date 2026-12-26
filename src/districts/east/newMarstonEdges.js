import {Color} from 'three'
import {patch} from '../../architecture/nearby.js'
import {division} from '../../landscape/v2/parcelsPlan.js'
import {retain} from '../../core/placement.js'
import {marstonRoad,william,ferry,edgeway,millLane,southernLanes} from '../../survey/newMarston.js'
import {mitres} from '../../survey/streetProfile.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {run,sides,groundLevel,iron,oak} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {marstonWalks} from '../../survey/marstonSurvey.js'
import {broadleaf} from '../../landscape/trees.js'

// POX0027704 1890–1910. Coped plinths, square piers and iron railings.
// Which lengths were railed, and the gate hinges, are inferred.
const red=material('brick','#984d37'),blue=material('brick','#644940')
const cap=material('ashlar','#bdac8d'),soil={colour:'#755339',height:.025}
function brickLength(f,a,b,z,y,h,rails){
  const x=(a+b)/2,w=b-a
  if(w<.12)return
  f.box(x,y+(h-.42)/2,z,w,h+.42,.229,red)
  f.box(x,y+h-.08,z,w,.066,.248,blue)
  f.box(x,y+h+.023,z,w,.065,.306,cap)
  f.box(x,y+h+.069,z,w,.04,.259,cap)
  f.obstacle(x,z,w,.26)
  if(!rails||w<.24)return
  // Rails and pickets form one section even on the touch budget.
  const railing=retain(f,'New Marston railings'),n=Math.ceil(w/.174)
  for(const rise of [.18,.55])railing.box(x,y+h+rise,z,w,.036,.045,iron)
  for(let j=0;j<n;j++)railing.box(a+w*(j+.5)/n,y+h+.374,z,.022,.554,.022,iron)
}

function pier(f,x,y,z,h){
  f.box(x,y+h/2-.168,z,.345,h+.336,.345,red)
  f.box(x,y+h-.093,z,.38,.075,.38,blue)
  f.box(x,y+h+.035,z,.432,.087,.432,cap)
  f.box(x,y+h+.105,z,.35,.061,.35,cap)
  f.obstacle(x,z,.366,.366)
}

// The frontages turn in steps while the kerbs follow the bends.
// Keep narrow thresholds clear where there is no room for railings.
function setback([x,y],depth){
  for(const [line,,,sections] of marstonWalks){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],dx=line[i][0]-a,dy=line[i][1]-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
      const side=(y-b)*dx<(x-a)*dy?'left':'right'
      const edge=u=>u.width/2+u[side]
      const width=(1-t)*edge(sections[i-1])+t*edge(sections[i])
      const margin=y< -515&&x>1870&&x<1980?.68:.44
      depth=Math.min(depth,Math.hypot(x-a-t*dx,y-b-t*dy)-width-margin)
    }
  }
  return Math.max(.37,depth)
}

export function frontGarden(s,f,x,w,gate,depth,seed){
  const a=x-w/2,b=x+w/2
  const z=Math.min(setback(f.survey(a,0),depth),setback(f.survey(b,0),depth))
  const strip=(l,r,p,q)=>[f.survey(l,p),f.survey(r,p),f.survey(r,q),f.survey(l,q)]
  if(z<1.17||Math.min(gate-a,b-gate)<.91){
    if(z>.12)parcel(strip(a,b,0,z),gravel)
    return
  }
  parcel(strip(a,b,0,z),lawn)
  const y=groundLevel(f,gate,z),rails=seed%5!==2,h=rails?.43:.74
  brickLength(f,a,gate-.699,z,y,h,rails)
  brickLength(f,gate+.699,b,z,y,h,rails)
  for(const k of sides)pier(f,gate+k*.7,y,z,1.055)
  const hinge=gate+Math.sign(x-gate)*.577
  if(z>1.86&&x!==gate){
    const leaf=retain(f,'New Marston gate')
    for(const rise of [.12,.83])leaf.box(hinge,y+rise,z-.55,.045,.045,.89,iron)
    for(let j=0;j<=6;j++)leaf.box(hinge,y+.475,z-.13-j*.14,.036,.865,.027,iron)
    f.obstacle(hinge,z-.55,.045,.89)
  }
  if(gate-a>1){
    f.box(a,y+.028,z/2,.116,.76,z,red)
    f.box(a,y+.45,z/2,.164,.084,z,cap)
    f.obstacle(a,z/2,.136,z)
  }
  path([f.survey(gate,.12),f.survey(gate,z+.59)],1.03)
  if(z<1.9)return
  const pos=x+(Math.sign(x-gate)||1)*w*.242
  parcel(strip(pos-.59,pos+.59,1.03,z-.18),soil)
  if(seed%7===0&&z>2.67)broadleaf(s,...f.survey(pos,z*.67),Math.min(4.12,z*1.16))
  else for(let j=-1;j<=1;j++){
    const dx=pos+j*.336,dz=(1+z)*.5
    f.ball(dx,groundLevel(f,dx,dz)+.214,dz,.37,j===0?.46:.313,.34,j===1?'#717f3e':'#536431')
  }
}

// Long boundaries step down in complete courses. Ends stop at the
// inside of the pier, so the paved widths are clear between the caps.
export function boundary(points,height,rails=false){
  for(let j=1;j<points.length;j++){
    const f=run(...points[j-1],...points[j]),n=Math.ceil(f.w/3.7)
    const bed=x=>Math.round(groundLevel(f,x,0)/.076)*.076
    for(let i=0;i<n;i++){
      const a=f.w*(i/n-.5),b=a+f.w/n
      brickLength(f,a,b,0,bed((a+b)/2),height,rails)
      if(i===0||i%2===1)pier(f,a,bed(a),0,height+(rails?.65:.17))
    }
    if(j===points.length-1)pier(f,f.w/2,bed(f.w/2),0,height+(rails?.65:.17))
  }
}

// OS SP52 06/07. The pecked margin meets the rail of the cricket
// ground, then disappears in the older built street. Keep the lane
// shoulders in the same section as the metalling. The worn widths and
// the wet grips under the hedge are inferred, not additional walks.
const grit={colour:'#a69673',height:.019,priority:9}
const rut={colour:'#907450',height:0,priority:12}
const sward={colour:'#88914b',height:.143,priority:8}
const moist={colour:'#727e44',height:.234,priority:8}
function margins([line,,,profile],carts=false){
  const normal=mitres(line)
  for(const k of sides){
    function at(i,r){
      const [x,z]=line[i],[u,v]=normal[i]
      return [x+k*u*r,z+k*v*r]
    }
    for(let i=1;i<line.length;i++){
      const a=i-1,[x,z]=line[a]
      // The valley bridges carry timber decks with a grass landing.
      if(x===1272.97||x===1485&&z===-384.375||x===1500&&z===-377.5||x===1656&&z===-165.8||x===1772&&z===-1365)continue
      const left=k<0?'left':'right'
      if(profile[i][left]||profile[a][left])continue
      const r=profile[a].width/2,t=profile[i].width/2
      const wet=x<1666||z> -455&&x<1855
      const shoulder=j=>profile[j].width/2+(profile[j].width>4.1?.49:.28)
      const verge=j=>shoulder(j)+(profile[j].width<2?.38:wet?.92:k<0?.71:1.09)
      parcel([at(a,r),at(i,t),at(i,shoulder(i)),at(a,shoulder(a))],grit)
      parcel([at(a,shoulder(a)),at(i,shoulder(i)),at(i,verge(i)),at(a,verge(a))],wet?moist:sward)
      if(carts&&Math.min(r,t)>1.28)
        path([at(a,.78),at(i,.78)],.38,rut)
    }
  }
}

// Paired tread on the stock side of each gap. Leave the beaten line
// clear through the opening beside the stile. Joinery is conjectural.
function stile(a,b,A,B){
  const f=run(a,b,A,B)
  const l=-f.w/2,r=l+1.18,y=groundLevel(f,l+.58,0)
  for(const x of [l,r]){
    f.box(x,y+.568,0,.151,1.679,.143,oak)
    f.box(x,y+1.414,0,.149,.071,.168,'#897057')
  }
  for(const h of [.194,.511,.849])f.box(l+.59,y+h,0,1.22,.101,.078,'#866544')
  for(const k of sides){
    const z=k*.235,h=k>0?.286:.553
    f.box(l+.59,y+h,z,.806,.081,.321,'#aa8d65')
    for(const x of [l+.32,l+.86])f.box(x,y+h/2-.107,z,.101,h+.2,.111,oak)
  }
  f.obstacle(l+.59,0,1.31,.702)
  path([f.point(l+1.97,-2.68),f.point(l+1.98,2.51)],2.13,rut)
}

// Oxford Journal Illustrated 16 Feb 1910 p.9, “A Quagmire at New
// Marston”, and the William Street inspection cover in Headington
// History. Locations of individual gullies along the fall are inferred.
function waterTables(){
  const [line,,,sections]=william,normal=mitres(line)
  for(const [i,k] of [[2,1],[4,-1],[7,1],[9,-1],[11,1],[13,-1]]){
    const [a,b]=line[i],[u,v]=normal[i],r=k*(sections[i].width/2-.229)
    const x=a+r*u,z=b+r*v,f=run(x-v,z+u,x+v,z-u)
    const y=groundLevel(f,0,0),cover=retain(f,'William Street grating')
    f.box(0,y-.018,0,.671,.103,.375,'#504737')
    for(let j=-4;j<=4;j++)cover.box(j*.071,y+.046,0,.039,.023,.363,iron)
    for(const side of sides)cover.box(0,y+.046,side*.178,.672,.029,.034,iron)
  }
}

// Die the banks into the cart apron at each post. Match the last
// section of parcels.js, including the grade under each shoulder.
// The hedge has a short toe, the two lips of a grip run out separately.
export function fieldEdges(s,boundaries){
  farmlandV2(s,{parcels:[],paths:[],boundaries})
  const grass=new Color(.148,.168,.053),earth=new Color(.109,.105,.036)
  for(const {kind,points} of division([],boundaries).runs){
    if(kind==='fence')continue
    const ditch=kind==='ditch'
    for(const [tip,inside] of [[points[0],points[1]],[points.at(-1),points.at(-2)]]){
      const f=run(...inside,...tip),end=f.w/2,strip=patch(f,380)
      const h=.24+.047*Math.sin(.71*tip[0]+.41*tip[1])
      const bank=ditch?[[.32,-.04],[.72,h],[1.07,h*.88],[1.68,-.075]]:
        [[0,.66*h],[.46,.72*h],[.79,.47*h],[1.21,-.08]]
      for(const k of sides){
        const row=(dx,t)=>bank.map(([offset,rise])=>{
          const z=k*offset,x=end+dx
          return [x,groundLevel(f,x,z)+rise*t-.076*(1-t),z]
        })
        strip(ditch?grass:earth,[row(0,1),row(ditch?.38:.14,.63),row(ditch?.89:.43,0)])
      }
    }
  }
}

export function roadside(s){
  for(const road of [marstonRoad,ferry,edgeway,william])margins(road)
  for(const lane of [millLane,...southernLanes])margins(lane,true)
  for(const [start,end,width] of [
    [[1883,-1059],[1876,-1062],3.49],[[1839.6,-841],[1830,-841],3.06],
    [[1839,-704],[1830.5,-704],3.24],[[1657.5,-662.6],[1661.7,-670],2.98],
    [[1590.2,-718.9],[1595,-722],2.77],[[1846,-273],[1854.7,-273],3.51],
    [[1845.3,-401.5],[1854.2,-401.5],3.59],[[1846.7,-390],[1839,-390],1.58],
    [[1848.9,-332],[1841,-332],2.31],[[1854.3,-209],[1841,-209],2.14],
    [[2096,-917],[2096.5,-923],3.64],
    [[2388,-942],[2386,-934],2.98],[[1860.5,-984.5],[1867,-985],2.77],
    [[1855,-951],[1873,-950],1.51],[[1868,-974],[1874,-950],1.48]
  ]){
    const f=run(...start,...end),u=f.w/2,r=width/2
    parcel([f.point(-u,-r-.83),f.point(.61-u*.35,-r),f.point(u,-r),
      f.point(u,r),f.point(.28-u*.35,r),f.point(-u,r+.73)],width>2?grit:gravel)
  }
  // The second OS footbridge lands through the opening in the
  // Trinity rails. Skirt the verandah and trees at the opposite gate.
  path([[1552,-332.4],[1553.28,-333.4]],1.82)
  path([[1577,-351.95],[1578.27,-352.94],[1583,-348],[1589,-346]],1.71)
  path([[1841,-332],[1836.3,-333],[1836.4,-343],[1837,-349],[1832,-356],[1823,-357]],1.89)
  path([[1821,-704],[1796,-703],[1781,-701]],2.34,grit)
  path([[1878,-984],[1876,-975],[1872.7,-946],[1856,-948]],1.52,grit)
  path([[1869,-977],[1874,-984],[1887,-984],[1896,-977]],2.47,grit)
  path([[1902,-997],[1903,-990],[1918,-990],[1926,-988],[1936,-988]],1.41,grit)
  // Break the roadside drains back from the cart entrances.
  const lines=[
    [[1848.3,-450],[1850.5,-421],[1851.6,-405]],[[1852.3,-398],[1855,-373],[1855.6,-350],[1852,-307],[1852,-277]],
    [[1852,-269],[1856,-243],[1860,-210],[1860.4,-184]],
    [[1833,-708],[1834,-683],[1836.8,-651]],[[1831.8,-783],[1832.6,-735],[1833,-710]],
    [[1880,-1064.4],[1897,-1101],[1915,-1136]]
  ]
  fieldEdges(s,lines.map(points=>({kind:'ditch',points,gaps:[]})))
  stile(1390.5,-684.34,1394.9,-681.32)
  stile(1446,-762.7,1451.35,-759.63)
  stile(1506.65,-909.7,1511.34,-907.4)
  waterTables()
}
