import {parcel,path,bed,surround,lawn} from '../landscape/cover.js'
import * as T from 'three'
import {placed} from '../core/placement.js'
import {gradeTerrain} from '../landscape/terrain.js'
import {grid} from '../survey/southRoads.js'

// OS north plate and Keble archive AD 62/3/27 (1880s). The crossing
// lies well to the south-west of centre. EA 1 m DTM gives 63.26 and
// 61.94 m for the walks and turf. Bank radii and riser count estimated.
const walk=-.74,turf=-2.06,bank=3.2,steps=8
const A=27,B=26.55,radius=8,cx=-37.65,cz=-29.4
const px=-11.68,pz=5.78,half=1.84
const yaw=.31,skew=.032,c=Math.cos(yaw),s=Math.sin(yaw)
const C=Math.cos(skew),S=Math.sin(skew)
const left=-70.2,right=-4.9,top=-65.98,bottom=5.2

function coordinates(a,b){
  const x=(a-367)*c-(b+455)*s,z=(a-367)*s+(b+455)*c
  const u=(x-cx)*C-(z-cz)*S,v=(x-cx)*S+(z-cz)*C
  const edge=Math.max(left-x,x-right,top-z,z-bottom)
  const depth=radius-Math.hypot(Math.max(0,Math.abs(u)-A+radius),Math.max(0,Math.abs(v)-B+radius))
  return {edge,depth,u,v}
}

export function kebleHeight(a,b,h){
  if(a<270||a>370||b< -525||b> -425)return h
  const {edge,depth,u,v}=coordinates(a,b)
  if(edge>0)return h
  if(depth<=0)return walk
  const path=Math.abs(u-px)<=half||Math.abs(v-pz)<=half
  if(depth>=bank)return turf
  const fraction=depth/bank
  return walk-(walk-turf)*(path?Math.floor(fraction*steps)/steps:fraction)
}

export function kebleLawn(lots){
  // Lower the 4 m terrain samples under the banks so terrain triangles
  // cannot bridge the drop at the foot of the steps.
  gradeTerrain(270,-525,370,-425,(x,z,h)=>{
    const {edge,depth}=coordinates(...grid(x,z))
    if(edge>3.5)return h
    return depth> -2.6?turf:Math.min(h,walk-.07)
  })
  const datum=lots.level(330,-460)
  const college=placed(datum,367,-455,yaw,-datum.height)
  const quad=placed(college,cx,cz,skew,0)
  const gravel='#bca583',grass='#7a8e47',stone='#c6b698'
  function surface(b,geometry,color){
    const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color}))
    mesh.receiveShadow=true
    b.add(mesh)
  }

  // Shared outline for the upper gravel walk, bank and flat lawn.
  const edge=[],foot=[]
  for(let j=0;j<4;j++){
    const x=(j===0||j===3?1:-1)*(A-radius),z=(j<2?1:-1)*(B-radius)
    for(let i=0;i<=8;i++){
      const a=(j+i/8)*Math.PI/2
      const at=r=>[x+r*Math.cos(a),z+r*Math.sin(a)]
      edge.push(at(radius))
      foot.push(at(radius-bank))
    }
  }
  const rim=new T.Shape([[left,top],[right,top],[right,bottom],[left,bottom]].map(([x,z])=>new T.Vector2(x,-z)))
  rim.holes.push(new T.Path(edge.map(([u,v])=>{
    const [x,z]=quad.point(u,v)
    return new T.Vector2(x,-z)
  })))
  const apron=new T.ShapeGeometry(rim)
  apron.rotateX(-Math.PI/2)
  apron.translate(0,walk,0)
  surface(college,apron,gravel)

  const points=[]
  const lip=i=>[edge[i][0],walk,edge[i][1]],toe=i=>[foot[i][0],turf,foot[i][1]]
  for(let i=0;i<edge.length;i++){
    const j=(i+1)%edge.length
    points.push(...lip(i),...toe(i),...lip(j),...toe(i),...toe(j),...lip(j))

  }
  const basin=new T.BufferGeometry()
  basin.setAttribute('position',new T.Float32BufferAttribute(points,3))
  basin.computeVertexNormals()
  surface(quad,basin,grass)

  // Keep the steep bank as a retaining surface. Expose the actual
  // graded ground inside its toe, including the crossing of the paths.
  const at=(u,v)=>college.point(...quad.point(u,v))
  bed(college,(left+right)/2,(top+bottom)/2,right-left,bottom-top,surround)
  parcel(foot.map(p=>at(...p)),lawn)
  path([at(px,bank-B),at(px,B-bank)],2*half)
  path([at(bank-A,pz),at(A-bank,pz)],2*half)
  const tread=bank/steps,rise=(walk-turf)/steps
  for(const k of [-1,1]){
    for(let i=0;i<steps;i++){
      const inset=(i+.5)*tread,y=walk-i*rise
      quad.box(k*(A-inset),y-rise,pz,tread,2*rise,2*half,stone)
      quad.box(px,y-rise,k*(B-inset),2*half,2*rise,tread,stone)
    }
  }
}
