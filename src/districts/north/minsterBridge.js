import {dormers} from './minsterRoofs.js'
import {Color,Shape,ExtrudeGeometry,Vector3} from 'three'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {ivy} from '../../landscape/shoots.js'
import {world} from '../../survey/southRoads.js'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {building} from '../../architecture/building.js'
import {run,face,pi,sides} from '../../architecture/range.js'
import {material,masonry} from '../../architecture/materials.js'
import {wallInfill} from '../../architecture/gable.js'
import {stoneBed,segmentedCoping} from '../../architecture/masonry/jointedStone.js'
import {range,light,chimney,entry,fieldWall,dress,oak,iron} from './minsterVillage.js'

const ash='#bdaf97'
// Minster Lovell Bridge, NHLE 1300869 and OS BM 295.5. The three
// arches carry the main river. The fourth spans the mill leat to the
// north. EA SP3111 surface heights suggest a gentle fall to the north.
// Arch spacing, intrados levels and joints estimated. The two timber
// footbridges east of the Hall follow the F.B. marks in 132 and 134.
const spans=[
  [-19195.5,-4619,1,-2,29.75,5.85],
  [-18482,-4839,1,.45,8.5,1.72],
  [-18254,-4783,1,.7,12.5,1.84],
].map(([a,b,u,v,r,w])=>{
  const l=Math.hypot(u,v),c=u/l,s=v/l
  return {a,b,c,s,r,w}
})

// Sample the landing only on the approach. Terrain is graded in the
// scene builder after the module loads, including both meadows.
function deck(p,x){
  const {a,b,c,s,r}=p,stone=p===spans[0],limit=stone?18.5:r-4
  const t=Math.max(0,(Math.abs(x)-limit)/(r-limit))
  const top=burfordLevel(b,a)+(stone?2.42-.026*Math.min(12,Math.max(-10,x))-.023*Math.min(8.5,Math.max(0,-10-x)):1)
  if(t===0)return top
  const u=Math.sign(x)*r,end=heightAt(...world(a+u*c,b+u*s))
  return top+t*(end+.044-top)
}
export function minsterLovellDeck(a,b){
  if(a< -19212||a> -18240||b< -4847||b> -4591)return null
  for(const p of spans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(v*p.c-u*p.s)<halfWidth(p,x))return deck(p,x)
  }
  return null
}

// The parapets open into the banks over the two final lengths.
// Carry the full walking surface out to the wings at either end.
function halfWidth(p,x){
  return p.w/2+(p===spans[0]?1.08*Math.max(0,Math.abs(x)-18.5)/(p.r-18.5):0)
}

function footbridge(f,p,y){
  const {w,r}=p,s=r-4
  for(const [u,v] of [[-r,-s],[-s,s],[s,r]]){
    const n=Math.round((v-u)/.285)
    for(let i=0;i<n;i++){
      const x=u+(i+.5)*(v-u)/n
      f.box(x,y(x)-.062,0,(v-u)/n-.01,.124,w,i%3?'#967557':'#846745',0,Math.atan2(y(v)-y(u),v-u))
    }
    for(const k of sides){
      const z=k*(w/2-.073)
      f.beam(u,y(u)-.23,.77*z,v,y(v)-.23,.77*z,.237,oak)
      for(const h of [.51,1.04])f.beam(u,y(u)+h,z,v,y(v)+h,z,.093,oak)
      f.obstacle((u+v)/2,z,v-u,.15)
    }
  }
  for(const k of sides){
    const z=k*(w/2-.073)
    for(const x of [-r,-s-2,-s,-s*.66,-s*.33,0,s*.33,s*.66,s,s+2,r])
      f.box(x,y(x)+.406,z,.125,1.41,.129,oak)
    for(const x of [-s*.66,s*.66]){
      f.box(x,y(x)-1.9,.77*z,.21,3.72,.22,oak)
      for(const j of sides)f.beam(x,y(x)-1.42,z*.77,x+j*1.2,y(x)-.21,z*.77,.151,oak)
    }
    masonry(f,k*s,y(k*s)-1.81,0,1.13,3.11,w+.34,ash)
    f.box(k*s,y(k*s)-.36,0,1.23,.18,w+.41,dress)
    for(const x of [-s,0,s]){
      f.box(x,y(x)+.086,z,.161,.23,.146,iron)
      for(const h of [.51,1.04])f.cyl(x,y(x)+h,z+k*.071,.039,.039,.039,iron,7,0,pi/2)
    }
  }
}

export function crossings(){
  for(const p of spans){
    const f=site(0,0,p.a,p.b,Math.atan2(p.s,p.c))
    const build=p===spans[0]?roadBridge:footbridge
    build(f,p,x=>deck(p,x)-f.height)
  }
}

// Hall POX0119132 (1890–1900), looking upriver. Wider middle eye,
// unobtrusive radial joints, broad squared water table on the piers,
// coping climbing to the middle eye and a splayed wing at the south.
const source='OS SP3111 BM 295.5, NHLE 1300869, F J Hall POX0119132, 1890–1900'
const palette=['#c2b394','#ccbb9c','#cabb9e','#c6b69b'].map(c=>new Color(c))
function roadBridge(f,p,y){
  const {w,r}=p,base=y(0)-4.37
  const wall=material('weatheredAshlar',ash)
  const east=face(f,0,w/2)
  const model=building(east,{id:'minster-lovell/bridge',period:1905,source,
    inferred:'Arch radii, hidden leat springing, pier toes and bank offsets estimated',
    width:2*r,depth:w,eaves:y(-10)+.91,wall,base})
  const fronts=[model.elevation('downstream',east),model.elevation('upstream',face(f,0,-w/2,pi))]
  const stations=[-r,-18.5,-10,12,18.5,r]
  const shape=new Shape()
  shape.moveTo(-r,base)
  for(const [id,x,R] of [['south',-14.66,1.79],['middle',-10.06,1.98],['north',-5.46,1.79],['leat',10.06,2.68]]){
    const spring=y(x)-R-.58
    const n=id==='leat'?25:19
    const on=(i,d=0,sign=1)=>[sign*x-(R+d)*Math.cos(pi*i/n),spring+(R+d)*Math.sin(pi*i/n)]
    shape.lineTo(x-R,base)
    for(let j=0;j<=n;j++)shape.lineTo(...on(j))
    shape.lineTo(x+R,base)
    for(const [index,a] of fronts.entries()){
      const k=index?-1:1
      a.part(id,{kind:'passage',x:k*x,y:(spring+R+base)/2,width:2*R,height:spring+R-base,spring,rise:R})
      const {stone}=stoneBed(a,{palette,scale:'medium',joint:.012})
      for(let j=0;j<n;j++)stone([on(j,0,k),on(j+1,0,k),on(j+1,.326,k),on(j,.326,k)],.038,.114)
    }
  }
  shape.lineTo(r,base)
  for(const x of [...stations].reverse())shape.lineTo(x,y(x)-.18)
  shape.closePath()
  const {vertices,pose}=wallInfill(f,wall)
  const body=new ExtrudeGeometry(shape,{depth:w,bevelEnabled:false})
  body.translate(0,0,-w/2).applyMatrix4(pose)
  vertices.push(...body.attributes.position.array)
  const road=wallInfill(f,material('render','#85765e'))
  const edge=(x,k)=>new Vector3(x,y(x),k*(halfWidth(p,x)-.23)).applyMatrix4(road.pose).toArray()
  for(let i=1;i<stations.length;i++){
    const u=stations[i-1],v=stations[i]
    const a=edge(u,-1),b=edge(u,1),c=edge(v,1),d=edge(v,-1)
    road.vertices.push(...a,...b,...c,...c,...d,...a)
  }
  const water=burfordLevel(p.b,p.a)-f.height
  for(const k of sides){
    for(const x of [-12.43,-7.69]){
      const toe=face(f,x,k*w/2,k===1?0:pi)
      toe.box(0,water-.53,.08,1.01,1.87,.53,wall)
      toe.box(0,water+.424,.09,1.12,.146,.684,dress)
    }
    const path=[]
    for(const [i,v] of stations.entries()){
      const z=k*(halfWidth(p,v)-.228)
      path.push([v,y(v)+.78,z])
      if(!i)continue
      const [u,,start]=path[i-1],angle=-Math.atan2(z-start,v-u)
      const a=face(f,(v+u)/2,(start+z)/2,angle),len=Math.hypot(v-u,z-start)
      const dy=y(v)-y(u),level=(y(v)+y(u))/2
      const slope=Math.atan2(dy,len)
      a.box(0,level+.218,0,Math.hypot(len,dy)+.058,1.17,.46,wall,0,slope)
      a.obstacle(0,0,len,.46)
      if(start!==z)a.box(0,level-1.63,0,len+.04,3.08,.477,wall,0,slope)
    }
    segmentedCoping(f,{path,palette,span:.87,joint:.012,section:[
      [-.252,0],[.252,0],[.252,.119],[.218,.154],[-.218,.154],[-.252,.119]]})
  }
  revetment(f,p)
  bridgeEnd()
}

// The low retaining course turns away from the first arch along
// the south bank in POX0119132. Its cope is well below the parapet.
// Follow the bank on either side of the causeway. Lengths inferred.
function revetment(bridge,p){
  const lines=[
    [[-19201.02,-4601.61],[-19196.4,-4602.16],[-19186.13,-4599.73],[-19179,-4597.91]],
    [[-19206.18,-4604.42],[-19211.6,-4605.55],[-19226.72,-4608.44]]
  ]
  for(const line of lines){
    for(let i=1;i<line.length;i++){
      const f=run(...line[i-1],...line[i])
      const [a,b]=line[i],level=burfordLevel(b,a)-f.height+1.122
      f.box(0,level-1.24,0,f.w+.07,2.48,.563,material('rubble','#94866c'))
      f.obstacle(0,0,f.w,.563)
      segmentedCoping(f,{path:[[-f.w/2,level,0],[f.w/2,level,0]],span:.49,joint:.015,
        section:[[-.313,0],[.313,0],[.286,.147],[-.303,.147]]})
      if(i>1)ivy(f,[[0,level+.23,line===lines[0]?-.24:.24,f.w/2-.68,.42]])
    }
  }
  // Bury the return in the outer leaf of the splay, flush with the
  // inside of the parapet even where the road is widest.
  const x=-24.1
  fieldWall([bridge.point(x,halfWidth(p,x)-.029),[-19196.72,-4599.7],[-19187.61,-4597.46]],.92,true)
}

// The little projection into the bank west of the road is hatched on
// the OS separately from the three sheds on the far side of the fork.
// Hall's plate gives a single flush dormer, one stack and a blind gable.
// Ridge direction and the low pentice behind are read from the oblique.
function bridgeEnd(){
  const hut=range('bridge/end',[-19217.23,-4597.91,-19211.67,-4596.56],4.04,2.87,2.24,source,{buildRoof:dormers([-.37])})
  entry(hut.front,'yard',1.46,.89,1.91)
  light(hut.front,'window',-1.07,1.42,1.09,1.12)
  chimney(hut.front,-1.68,5.05,-2.02,1,false)
  fieldWall([[-19218.18,-4601.84],[-19219,-4601.84],[-19225,-4603.09]],.89,true)
}
