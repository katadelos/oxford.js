import * as T from 'three'
import {livery} from './coats.js'
import {legs,neckJoint,shoeJoint,croupJoint,witherJoint,stifleJoint,earJoint,lidJoint,brushJoint,trunkWeight} from './horse.js'
import {horseMesh,vertexCount,triangleCount} from './equineModel.js'

// Rest pose in the cart's coordinates. Keep the normals welded even
// where the texture islands need separate vertices along their seams.
let skin
const slices=[]
function body(){
  if(skin)return skin
  const buffer=Uint8Array.from(atob(horseMesh),c=>c.charCodeAt(0)).buffer
  const mm=new Int16Array(buffer,0,vertexCount*3)
  const xy=new Uint16Array(buffer,6*vertexCount,vertexCount*2)
  const faces=new Uint16Array(buffer,10*vertexCount,3*triangleCount)
  const normals=new Int8Array(buffer,10*vertexCount+6*triangleCount)
  const origin=[3,1,0],positions=Float32Array.from(mm,(x,i)=>x/4096+origin[i%3])
  const joints=[],weights=[]
  for(let i=0;i<positions.length;i+=3){
    const [a,b,t,d=0,r=0]=influence(positions[i],positions[i+1],positions[i+2])
    joints.push(a,b,d,0)
    weights.push(1-t-r,t,r,0)
  }
  skin=new T.BufferGeometry()
  skin.setAttribute('position',new T.BufferAttribute(positions,3))
  skin.setAttribute('normal',new T.BufferAttribute(normals,3,true))
  skin.setAttribute('uv',new T.BufferAttribute(xy,2,true))
  skin.setAttribute('skinIndex',new T.Uint8BufferAttribute(joints,4))
  skin.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  skin.setIndex(new T.BufferAttribute(faces,1))
  for(let i=0;i<faces.length;i+=3){
    const a=positions[3*faces[i]],b=positions[3*faces[i+1]],c=positions[3*faces[i+2]]
    for(let j=Math.floor(24*Math.min(a,b,c));j<=24*Math.max(a,b,c);j++)(slices[j]??=[]).push(i)
  }
  return skin
}

// Intersect a lateral ray with the actual standing hide. The hames,
// bridle and straps use the contact on their respective side.
export function hideWidth(x,y,side=1){
  const g=body(),p=g.attributes.position.array,f=g.index.array
  let width=0
  for(const i of slices[Math.floor(24*x)]??[]){
    const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3
    if(x<Math.min(p[a],p[b],p[c])||x>Math.max(p[a],p[b],p[c]))continue
    const u=p[b]-p[a],v=p[b+1]-p[a+1],s=p[c]-p[a],t=p[c+1]-p[a+1]
    const det=u*t-v*s
    if(!det)continue
    const h=((x-p[a])*t-(y-p[a+1])*s)/det,k=((y-p[a+1])*u-(x-p[a])*v)/det
    if(h>=0&&k>=0&&h+k<=1)width=Math.max(width,side*((1-h-k)*p[a+2]+h*p[b+2]+k*p[c+2]))
  }
  return width
}
const smooth=T.MathUtils.smoothstep
// Blend along each anatomical hinge. The back crosses from pelvis to
// shoulders, the neck from the withers to the poll. On the underside
// the blend into a limb ends at the fold where it leaves the barrel.
function influence(x,y,z){
  if(x>3.345&&y>1.32){
    const reach=smooth(x+.53*(y-1.68),3.36,3.742)
    const poll=smooth(x-.12*(y-1.92),3.825,3.997)
    const ear=smooth(y+.32*(x-4.06),2.208,2.276)*smooth(Math.abs(z),.021,.067)
    return ear?[10,earJoint+(z>0?1:0),ear]:[witherJoint,neckJoint,reach*(1-poll),10,poll]
  }
  const leg=(z>0?2:0)+(x>2.79?1:0)
  const t=trunkWeight(x),hind=legs[leg].hind
  const joint=2+2*leg
  const elbow=hind?1-smooth(x-.28*(y-.965),2.352,2.571):smooth(x+.17*(y-.88),3.232,3.336)
  const girth=1-smooth(y,.763,.911)*(1-elbow)
  const outside=smooth(Math.abs(z),.105,.265)
  const fold=hind?1-smooth(y,.77,.916)*(1-smooth(Math.abs(z),.026,.127)):
    1-smooth(y,.773,.882)*(1-outside*(1-smooth(x,3.53,3.653)))
  const limb=(1-smooth(y,hind?.879:.851,hind?1.254:1.21))*girth*fold
  if(y<.737){
    if(y<.318)return [shoeJoint+leg,joint+1,smooth(y,.134,.254)]
    return [joint+1,joint,smooth(y,.479,.683)]
  }
  if(!limb)return [croupJoint,witherJoint,t]
  if(!hind)return [croupJoint,witherJoint,t*(1-limb),joint,limb]
  const thigh=smooth(y,.787,1.028)
  return [croupJoint,joint,limb*(1-thigh),stifleJoint+(leg>>1),limb*thigh]
}

const {sin,cos,PI}=Math

// Each section runs round the rim. Returning the last section towards
// the first exposes the underside as well as the outside of the fold.
function rings(count,rows,finish,point,reverse=false){
  const shape=new T.BufferGeometry()
  const vertices=[],faces=[],tones=[],id=[],weights=[],uv=[]
  for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
    const [x,y,z,tone=1,a,b,k,u,v]=point(i*2*PI/count,j,i)
    vertices.push(x,y,z)
    tones.push(tone,tone,tone)
    if(a!==undefined){
      id.push(a,b,0,0)
      weights.push(1-k,k,0,0)
    }
    if(u!==undefined)uv.push(u,v)
    if(j){
      const p=(j-1)*count+i,q=(j-1)*count+(i+1)%count
      if(reverse)faces.push(p,p+count,q,q,p+count,q+count)
      else faces.push(p,q,p+count,q,q+count,p+count)
    }
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  if(id.length){
    shape.setAttribute('skinIndex',new T.Uint8BufferAttribute(id,4))
    shape.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  }
  if(uv.length){
    shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    shape.userData.coat=true
  }
  shape.userData.finish=finish
  shape.setIndex(faces)
  shape.computeVertexNormals()
  return shape
}

// The coronet descends towards paired heels. The iron follows the
// outside of the wall, turning back short of the frog at the heel.
function shod(s,joint,i){
  joint(shoeJoint+i)
  const {ankle:x,z,hind}=legs[i]
  const wall=[[.141,0,.042,.046,.29],[.117,.01,.062,.063,.47],
    [.107,.016,.064,.066,.88],[.098,.019,.064,.067,.69],
    [.091,.023,.066,.068,1.06],[.045,.039,.083,.079,.91],
    [.019,.042,.09,.082,.72],[.014,.041,.089,.08,.44],
    [.026,.035,.057,.058,.49],[.041,.029,0,0,.21]]
  s.surface(rings(20,wall.length,36,(a,j)=>{
    const [y,c,r,w,tone]=wall[j],u=cos(a),v=sin(a)
    const heel=Math.max(0,-u)
    return [x+c+r*u+.014*heel**6,y-.031*heel*smooth(y,.04,.109),z+v*w*(hind?.92:1),
      tone*(1+.092*Math.sin(11*a))]
  }),'#393533')
  // A U section viewed from the sole, with a small bevel on the toe.
  const shoe=[[.085,.017],[.093,.014],[.094,.004],[.09,.001],[.068,.001],[.064,.004],[.064,.017],[.085,.017]]
  s.surface(rings(shoe.length,19,32,(_,j,k)=>{
    const [r,y]=shoe[k]
    const turn=2.53*(1-j/9),heel=j===0||j===18
    return [x+.041+r*cos(turn),heel?.013:y,z+sin(turn)*r*(hind?.817:.889),j%5?.89:.7]
  }),'#383636')
  const frog=[[.056,.023,.004],[.022,.022,.015],[-.006,.021,.028],[-.023,.029,.027],[-.029,.044,.018]]
  const sole=rings(9,frog.length,36,(a,j)=>{
    const [u,h,w]=frog[j]
    return [x+u,h-.019*sin(a),z+w*cos(a),1-.55*Math.max(0,-sin(a))]
  },true)
  sole.userData.detail=true
  s.surface(sole,'#49382d')
  for(const t of [-1.614,-1.128,-.59,.59,1.128,1.614]){
    const nail=new T.CylinderGeometry(.0055,.0058,.0022,4)
    nail.translate(x+.041+.078*cos(t),.0011,z+sin(t)*.078*(hind?.817:.889))
    nail.userData.detail=true
    nail.userData.finish=32
    s.surface(nail,'#918473')
  }
}

function face(s,joint,horse,d){
  joint(10)
  // The lens is an almond on the outward slope of the socket. A
  // mobile palpebral margin closes to a sloping line below the iris.
  const x=d===1?4.113:4.115,y=d===1?2.029:2.035
  function lens(a,r){
    const h=r*cos(a),v=r*sin(a)*(1-.19*Math.abs(h))
    return [x+.027*h,y+.014*v-.004*h,d*(.135-.021*h-.006*h*h+.011*(1-r*r))]
  }
  const lidBone=lidJoint+(d>0?1:0)
  joint(lidBone)
  s.surface(rings(28,7,34,(a,j)=>{
    const r=1.06*(1-j/6)
    return [...lens(a,r),[.087,.24,.76,.63,.32,.09,.07][j]*(.22+.78*smooth(Math.abs(sin(a))*r,.083,.241))]
  },d<0),'#3b291a')
  const glint=new T.SphereGeometry(.0036,7,5).scale(1.03,.72,.8).translate(...lens(.84,.45))
  glint.userData.finish=34
  glint.userData.detail=true
  s.surface(glint,'#dfd8c1')
  joint(10)
  const lid=[[1.71,-.004,.69],[1.53,.0008,.87],[1.31,.002,.88],
    [1.16,.003,.52],[1.06,.004,.37],[.984,.003,.27],[.95,.001,.1]]
  s.surface(rings(32,lid.length,33,(a,j)=>{
    const [r,dz,k]=lid[j],[u,v,w]=lens(a,r)
    const surface=hideWidth(u,v,d)
    const shut=smooth(j,1,5)
    return [u,v,d*(T.MathUtils.lerp(surface,Math.abs(w),smooth(j,1,5))+dz),k,10,lidBone,shut]
  },d<0),horse.dapple?'#5a5555':horse.shade)
  // The nasal wing doubles back on itself, just proud of the nostril
  // opening in the sculpt. Seat the outer edge into the cheek.
  const flare=[[1.39,-.009,.66],[1.21,-.002,.87],[1.09,.002,1.04],
    [.94,.006,1.03],[.84,.004,.33],[.72,.001,.07],[.49,-.003,.09],[0,-.006,.09]]
  s.surface(rings(24,flare.length,35,(a,j)=>{
    const [r,h,k]=flare[j],u=r*cos(a),v=r*sin(a)
    const tx=.016*u-.007*v
    const px=4.31+tx,py=1.752+.025*v+.009*u
    const w=hideWidth(px,py,d)
    const z=T.MathUtils.lerp(w,.066-1.23*tx,smooth(j,1,4))
    return [px+.675*h,py,d*(z+.68*h),k]
  },d<0),'#302f33')
  const lip=[[4.176,1.694,.003],[4.205,1.683,.004],[4.238,1.679,.005],
    [4.271,1.674,.006],[4.298,1.674,.006],[4.305,1.677,.004],[4.313,1.679,.004]]
  const edge=[]
  for(let j=0;j<lip.length-1;j++)for(let i=0;i<4;i++){
    const [u,v,r]=lip[j].map((a,k)=>T.MathUtils.lerp(a,lip[j+1][k],i*.25))
    edge.push([u,v,hideWidth(u,v,d)+.0008,r])
  }
  edge.push([4.317,1.679,0,.004])
  s.surface(rings(7,edge.length,35,(a,i)=>{
    const [u,v,w,r]=edge[i]
    return [u+sin(a)*r*(i>18?1:0),v+r*.72*cos(a),d*(w+r*.68*sin(a))]
  },d<0),'#221b18')
}

// Combed locks. A flattened root rises off the skin, turns over its
// neighbour and separates into finer tips. Run the same fine-grained
// swatch along the lock on each side of the crest.
function lock(path,w,thickness,tone,phase,tail=false,fine=false){
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  const n=fine?4:7,levels=path.length+(tail?4:6)
  const forelock=path[0][0]>3.97&&path.at(-1)[0]>4.12
  const rows=[]
  for(let j=0;j<levels;j++){
    const f=j/(levels-1),p=curve.getPoint(f),t=curve.getTangent(f)
    const a=forelock?new T.Vector3(0,0,1):new T.Vector3(1,0,0)
    a.addScaledVector(t,-t.dot(a)).normalize()
    const b=new T.Vector3().crossVectors(t,a)
    const breadth=(.14+.86*smooth(f,0,.34))*(1-.988*smooth(f,tail?.67:.53,1))
    rows.push({p,a,b,f,breadth})
  }
  const g=rings(n,levels,2,(angle,j)=>{
    const {p,a,b,f,breadth}=rows[j]
    const u=cos(angle),v=sin(angle)
    const q=p.clone().addScaledVector(a,u*w*breadth).addScaledVector(b,v*thickness*breadth)
    const dye=tone*(.57+.55*smooth(f,0,.31)-.24*f+.12*v)
    const [m,k,r]=tail?[12,brushJoint,1-smooth(q.y,.85,1.27)]:
      p.x>3.825?[neckJoint,10,smooth(p.x-.12*(p.y-1.92),3.825,3.997)]:influence(p.x,p.y,p.z)
    return [q.x,q.y,q.z,dye,m,k,r,.795+.052*sin(phase)+.033*u,1-(704+f*578)/1440]
  })
  g.userData.detail=fine
  return g
}

function mane(){
  // Eyelash-fine tips go over the near side, with a shorter course of
  // upright hair on the far side. Keep the terret and cheek straps clear.
  const locks=[]
  const crest=[[3.434,1.816],[3.479,1.852],[3.523,1.901],[3.566,1.95],[3.603,2.002],
    [3.649,2.049],[3.687,2.087],[3.734,2.12],[3.774,2.149],[3.819,2.182],
    [3.861,2.205],[3.908,2.222],[3.947,2.243],[3.981,2.25]]
  for(let i=0;i<=39;i++){
    const j=Math.min(12,Math.floor(i/3)),[x0,y0]=crest[j],[x1,y1]=crest[j+1]
    const t=(i/3-j)
    const x=T.MathUtils.lerp(x0,x1,t),y=T.MathUtils.lerp(y0,y1,t)
    for(const d of [-1,1]){
      const h=(d===1?.187:.072)+.018*cos(1.96*i)+.023*sin(i*.68)
      const fall=[[x-.008,y-.028,-.019],[x-.009,y+.009,.001],[x-.006,y+.004,.036],[x-.01,y-.013,.061]]
      for(const r of [.29,.6,.83,1]){
        const u=x-.063*r+.009*sin(i*.41+3*r)+.008*cos(1.8*i+4*r),v=y-r*h-.023
        fall.push([u,v,hideWidth(u,v,d)+.011+.004*sin(i*3+r)])
      }
      const path=fall.map(([u,v,w])=>[u,v,w*d])
      // Alternate overlapping locks. The first course keeps the full
      // ridge and falls when the second is too fine to resolve.
      const strand=lock(path,.019,.013,.89+.267*sin(1.94*i),i)
      strand.userData.detail=i%2===1&&i<39
      locks.push(strand)
      if(d===1){
        const flyaway=path.map(([u,v,w],j)=>[u-.012+.012*sin(.66*j+i),v+.009-.007*j,w+d*(.012+.005*sin(i+j))])
        locks.push(lock(flyaway,.004,.003,1.17+.42*cos(2.34*i),i+2,false,true))
      }
    }
  }
  // Carry the forelock over the browband, with the part beside the
  // left ear. A few fine tips hang free below the brushed mass.
  for(let i=-11;i<=11;i++){
    const z=.0043*i,layer=.004*sin(1.71*i)
    const trim=.031*Math.abs(i/11)+.017*cos(2.217*i)+.011*sin(i*.73)
    const part=i< -7?-.038:0
    const sweep=.044+.009*sin(i*.66)+part
    const tip=z*.78+sweep+.01*sin(i*1.19)
    const path=[[3.986,2.223,z],[4.018,2.256+layer,z-.006],[4.062,2.25+layer,z-.003],
      [4.098,2.219+layer,z+.009],[4.126+layer,2.19,z*.94+sweep*.63],
      [4.145+layer-.16*trim,2.16+.29*trim,z*.87+sweep*.91],
      [4.16+layer-.17*trim,2.13+.62*trim,z*.8+sweep+.005*cos(i)],
      [4.172-.38*trim-1.43*tip*tip,2.1+trim,tip]]
    const fringe=lock(path,.011+.002*cos(i),.007,.89+.32*sin(i*3.79),i)
    fringe.userData.detail=i%2===0
    locks.push(fringe)
    if(i%2===0){
      const strand=path.map(([x,y,w],j)=>[x+.009+.004*sin(i+j),y-.021*smooth(j,4,7),w-.005+.012*cos(i+j*.69)])
      locks.push(lock(strand,.0025,.002,1.13+.42*cos(i),i+1,false,true))
    }
  }
  return locks
}

function tailLocks(short){
  const locks=[]
  for(let i=0;i<23;i++){
    const f=2.4*i,u=cos(f),v=sin(f),r=i===0?0:i<8?.53:1
    const end=.265+.077*sin(i*1.44)+.047*v
    // Gather the pair's switches between the quarters and dashboard.
    // A full-length brush here would fall across the roller bolts.
    const path=short?[[1.961,1.54,.046*v*r],[1.912+.037*u*r,1.512,.062*v*r],
      [1.852+.031*u*r,1.419,.058*v*r],[1.841+.028*u*r,1.287,.059*v*r],
      [1.843+.034*u*r,1.147,.067*v*r],[1.844+.044*u*r,1.052,.082*v*r],
      [1.847+.047*u*r,.988+.043*v,.09*v*r+.017*u]]:
      [[1.961,1.54,.046*v*r],[1.906+.051*u*r,1.511,.071*v*r],
      [1.841+.067*u*r,1.433,.081*v*r],[1.792+.078*u*r,1.31,.077*v*r],
      [1.766+.073*u*r,1.152,.079*v*r],[1.704+.09*u*r,.963,.087*v*r],
      [1.687+.075*u*r,.754,.107*v*r],[1.642+.087*u*r,.58,.11*v*r+.019*u],
      [1.63+.093*u*r,.413,.096*v*r-.029*u],[1.607+.082*u*r,end,.083*v*r-.046*u]]
    const h=(i===0?.105:i<8?.051:.033)*(short?.72:1)
    const hank=lock(path,h,h*.895,.97+.27*sin(i*1.48),i,true)
    hank.userData.detail=i>7&&i%2===1
    locks.push(hank)
    if(i>7){
      const strand=path.map(([x,y,z],j)=>[x+.028*u+.017*cos(i+j),y-.015,z+.024*v])
      locks.push(lock(strand,.01,.012,1.16+.37*sin(i),f,true,true))
    }
  }
  return locks
}

function feathering(leg){
  const {ankle,z}=leg
  const tufts=[]
  for(let i=-7;i<=7;i++){
    const a=i*.196
    const dx=-.055*cos(a),w=.053*sin(a)
    const path=[[ankle-.046,.236,z+w*.8],[ankle+dx-.044,.208,z+w],
      [ankle+dx-.042,.181,z+w*1.1],[ankle+dx-.032,.149+.014*sin(i*1.32),z+w*1.1]]
    tufts.push(lock(path,.0065,.005,1.32+.36*sin(i),a,false,true))
  }
  return tufts
}

let crestLocks,tufts
const switches=[]
export function equine(s,joint,horse){
  s.surface(livery(body(),horse),'#ffffff')
  tufts??=legs.map(feathering)
  for(const [i] of legs.entries()){
    shod(s,joint,i)
    const hair=horse.socks?.[i]?'#f5ebcf':horse.shade
    for(const g of tufts[i])s.surface(g,hair)
  }
  for(const d of [-1,1])face(s,joint,horse,d)
  for(const g of crestLocks??=mane())s.surface(g,horse.mane)
  joint(0)
}

export function horseTail(s,joint,mane,short){
  for(const g of switches[+short]??=tailLocks(short))s.surface(g,mane)
  joint(0)
}
