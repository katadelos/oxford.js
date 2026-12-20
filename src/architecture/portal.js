import * as T from 'three'
import {section} from './profiles.js'

const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const iron='#312e2c',edge='#625548',oak='#573727'
const planks=['#533626','#553523','#62402c','#5c3926','#503220']
const sides=[-1,1]

// The passage starts on the elevation plane and extends towards -z.
// Stone, oak and iron share one indexed shell. Only the wicket moves.
function shell({width,height,depth,gates,wicket,spring,stone,trim}){
  const r=width/2,rise=height-spring
  const positions=[],indices=[],colours=[],colour=new T.Color()
  let place=p=>p
  function quad(c,...points){
    const first=positions.length/3
    colour.set(c)
    for(const point of points){
      positions.push(...place(point))
      colour.toArray(colours,colours.length)
    }
    indices.push(first,first+1,first+2,first,first+2,first+3)
  }
  function sweep(path,profile,c){
    section(path,profile,(a,b,d,e)=>quad(c,a,b,d,e))
  }
  function strip(x,y,u,v,z,w,c){
    const scale=w/2/Math.hypot(u-x,v-y),a=(v-y)*scale,b=(x-u)*scale
    quad(c,[x+a,y+b,z],[u+a,v+b,z],[u-a,v-b,z],[x-a,y-b,z])
  }
  // Two circular arcs with vertical tangents at the spring. The same
  // intrados clips the boards, forms the vault and carries the orders.
  const peak=Math.max(rise,r*1.43)
  const radius=(r*r+peak*peak)/(2*r),angle=Math.acos(1-r/radius)
  const head=[],steps=depth?12:8
  for(let i=-steps;i<=steps;i++){
    const a=angle*(1-Math.abs(i)/steps)
    head.push([Math.sign(i)*(r-radius*(1-Math.cos(a))),spring+rise/peak*radius*Math.sin(a)])
  }
  const path=[[-r,-.83],...head,[r,-.83]]
  function surround(){
    const scale=depth?1:.72
    sweep(path,[[0,.001],[0,.132],[.042,.174],[.093,.174],[.112,.152],[.144,.219],
      [.18,.241],[.215,.226],[.241,.17],[.29,.205],[.313,.258],[.356,.258],[.405,.189],[.405,-.014]]
      .map(([x,z])=>[x*scale,z]),stone)
    sweep(head,[[.39,.1],[.41,.252],[.47,.291],[.514,.265],[.527,.2],[.527,-.009]]
      .map(([x,z])=>[x*scale,z]),trim)
    for(const k of sides){
      const x=k*r
      const ends=[spring-.115,spring-.061,spring+.021,spring+.075]
      const z=[.19,.282,.31,.305]
      for(let i=1;i<ends.length;i++){
        const y=ends[i-1],t=ends[i]
        quad(i===1?stone:trim,[x,y,z[i-1]],[x+k*.55*scale,y,z[i-1]],
          [x+k*.55*scale,t,z[i]],[x,t,z[i]])
      }
      for(const a of [x,x+k*.55*scale])
        quad(stone,[a,spring-.115,0],[a,spring-.115,.19],[a,spring+.075,.305],[a,spring+.075,0])
      quad(stone,[x,spring+.075,.305],[x+k*.55*scale,spring+.075,.305],
        [x+k*.55*scale,spring+.075,0],[x,spring+.075,0])
    }
  }
  surround()
  if(depth){
    place=([x,y,z])=>[-x,y,-depth-z]
    surround()
    place=p=>p
    // A full-height pocket behind the front arch takes the folded
    // gate leaves, including their pointed upper corners.
    const vaults=gates?[[0,-.45],[-.64-r,-depth]]:[[0,-depth]]
    for(let i=1;i<head.length;i++){
      const [x,y]=head[i-1],[u,v]=head[i]
      for(const [a,b] of vaults){
        quad('#987e60',[x,y,a],[u,v,a],[u,v,b],[x,y,b])
        for(const z of [a,b])quad(stone,[x,y,z],[u,v,z],[u,height,z],[x,height,z])
      }
    }
  }
  if(!depth||gates)for(const k of sides){
    // Hinge at the jamb. A folded leaf is inside the walking clearance
    // reserved at the pier and faces into the passage.
    if(depth)place=([x,y,z])=>[k*(r-.018-z),y,-.54-r+k*x]
    const count=Math.max(4,Math.round(r/.152)),pitch=r/count
    const cut=wicket&&k===-1
    const top=x=>spring+rise/peak*Math.sqrt(Math.max(0,radius*radius-(radius-r+Math.abs(x))**2))
    for(let i=0;i<count;i++){
      const a=k*(i*pitch+.006),b=k*((i+1)*pitch-.006)
      const low=cut&&i&&i<count-1?wicket.height+wicket.sill:-.69
      const y=top(a),t=top(b),c=planks[(i*3+k+2)%planks.length]
      quad(c,[a,low,.063],[b,low,.063],[b,t,.063],[a,y,.063])
      for(const x of [a,b]){
        const u=x+(x===a?-k:k)*.006
        quad('#352016',[x,low,.063],[x,top(x),.063],[u,top(u),.041],[u,low,.041])
      }
      if(depth){
        quad(oak,[a,y,.063],[b,t,.063],[b,t,0],[a,y,0])
        if(!i)quad('#372318',[a,low,.063],[a,y,.063],[a,y,0],[a,low,0])
      }
    }
    if(cut){
      const top=wicket.height+wicket.sill
      for(const x of [-r+pitch,-pitch])strip(x,wicket.sill,x,top,.079,.065,oak)
      for(const y of [wicket.sill,top])strip(-r+pitch,y,-pitch,y,.081,.08,oak)
      continue
    }
    const hinge=k*(r-.041),tip=k*.106
    for(const y of [gates?.78:.39,spring-.225]){
      strip(hinge,y,tip,y,.084,.077,iron)
      strip(hinge,y+.03,tip,y+.03,.085,.009,edge)
      strip(hinge,y-.092,hinge,y+.092,.096,.059,iron)
      for(let i=1;i<count;i++){
        const x=k*(i*pitch+.035),s=.021
        quad(edge,[x-s,y,.09],[x,y+s,.09],[x+s,y,.09],[x,y-s,.09])
      }
      if(gates)for(const v of sides){
        // Paired scrolls returning into the wrought-iron hinge strap.
        const scroll=[]
        for(let i=0;i<=16;i++){
          const t=i/16,a=t*Math.PI*1.94,d=.335-.102*t
          scroll.push([k*(r*.51+d*Math.sin(a)),y+v*(.327-d*Math.cos(a))])
        }
        sweep(scroll,[[-.021,.081],[-.018,.098],[.018,.098],[.021,.081]],iron)
      }
    }
    if(!gates)strip(hinge,.44,tip,spring-.27,.072,.094,'#72492e')
    const x=k*.138,y=1.15
    strip(x,y-.065,x,y+.065,.089,.104,iron)
    const ring=[]
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/6
      ring.push([x+.067*Math.cos(a),y-.08+.067*Math.sin(a)])
    }
    sweep(ring,[[-.012,.101],[0,.127],[.012,.101]],edge)
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  return shape
}

// One batch per design in a local group of ranges. Work in the first
// portal's level frame so no survey coordinates leak into the renderer.
export function portals({stone,trim}){
  const batches=new Map()
  return function portal(f,{id,x=0,width,height,depth=0,gates=false,wicket,spring=.61*height}){
    const spec={width,height,depth,gates,wicket,spring,stone,trim}
    if(id)f.part(id,{kind:depth?'passage':'entrance',x,y:height/2,...spec})
    const key=JSON.stringify(spec)
    const [a,b]=f.survey(x,0)
    const pose=new T.Matrix4().makeRotationY(f.yaw).setPosition(a,f.datum,b)
    if(!batches.has(key)){
      const [u,v]=f.survey(0,0)
      const inverse=new T.Matrix4().makeRotationY(f.yaw).setPosition(u,f.datum,v).invert()
      const instances=[]
      batches.set(key,{inverse,instances})
      f.beforeBatch(()=>{
        const mesh=new T.InstancedMesh(shell(spec),paint,instances.length)
        instances.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
        mesh.computeBoundingSphere()
        mesh.castShadow=mesh.receiveShadow=true
        f.add(mesh)
      })
    }
    const {inverse,instances}=batches.get(key)
    instances.push(pose.premultiply(inverse))
    if(wicket){
      const r=width/2,pitch=r/Math.max(4,Math.round(r/.152))
      f.box(x-r/2,wicket.sill+wicket.height/2,.023,r-2*pitch,wicket.height,.06,{door:oak,kind:'boarded'})
    }
  }
}
