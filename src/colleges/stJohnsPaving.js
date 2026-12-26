import {cloister} from './stJohnsCanterbury.js'
import {BufferGeometry,Color,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {setts} from '../landscape/sett.js'
import {bed,oval,gravel,lawn} from '../landscape/cover.js'
import {world,angle} from '../survey/southRoads.js'
import {heightAt} from '../landscape/terrain.js'
import {layFlag} from '../survey/streetProfile.js'
import {mouldings} from '../architecture/nearby.js'

// SJC Front Quad panorama and St John's Front Quad, view to NE.
// The circular walk meets the cobbled corners of the court. Follow
// the ground under each slab so the wall and grass edges stay visible.
// Stone sizes and the radius of the lawn in 1898 are estimates.
export function johnsPaving(p){
  const centre=[21,2.9],radius=11.7,walk=2.92,tau=2*Math.PI
  const colours=['#bcae98','#c7b599','#c7b89f','#bca78f','#c1b197'].map(c=>new Color(c))
  const draw=mouldings(p,1220),point=(x,z,h)=>[x,heightAt(...world(...p.survey(x,z)))-p.datum+h,z]
  const laid=(x,z,yaw,w,d)=>layFlag(...world(...p.survey(x,z)),yaw+p.yaw-angle,w,d,0,centre)
  // Each radial joint finishes at the grass. Half-bond the next ring.
  function radial(a,r){
    return [centre[0]+r*Math.cos(a),centre[1]+r*Math.sin(a)]
  }
  bed(p,...centre,36,35.8,{...gravel,colour:'#978b75'})
  oval(...p.survey(...centre),radius,radius,0,{...lawn,priority:21,colour:'#798e43'})
  for(let i=0;i<4;i++){
    const r=radius+i*walk/4,d=walk/4,n=80
    for(let j=0;j<n;j++){
      const a=(j+i%2/2)*tau/n,b=a+tau/n
      const slab=(t,r)=>point(...radial(t,r),.051)
      draw(colours[(i*2+j*3)%5],slab(a+.0006,r+.007),slab(b-.0006,r+.007),
        slab(b-.0006,r+d-.007),slab(a+.0006,r+d-.007))
      laid(...radial((a+b)/2,r+d/2),-(a+b)/2-Math.PI/2,r*tau/n,d)
    }
  }

  const vertices=[],uv=[]
  function sett(a,b,c){
    for(const [x,z] of [a,b,c]){
      vertices.push(...point(x,z,.027))
      uv.push(x/4,z/4)
    }
  }
  // Break the four spandrels into narrow courses across the fall.
  const n=128
  function course(i,t){
    const a=i*tau/n
    const end=Math.min(18/Math.abs(Math.cos(a)),17.9/Math.abs(Math.sin(a)))
    return radial(a,(radius+walk)*(1-t)+end*t)
  }
  for(let i=0;i<n;i++)for(let j=0;j<8;j++){
    const a=course(i,j/8),b=course(i+1,j/8),c=course(i+1,(j+1)/8),d=course(i,(j+1)/8)
    sett(a,b,c)
    sett(c,d,a)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  const yard=new Mesh(geometry,new MeshLambertMaterial({map:setts(),color:'#d3bea6'}))
  yard.receiveShadow=true
  p.add(yard)

  function flags(x,z,X,Z,width,rows){
    const dx=X-x,dz=Z-z,l=Math.hypot(dx,dz),n=Math.ceil(l/1.074),yaw=-Math.atan2(dz,dx)
    const pos=(u,v)=>[x+(u*dx-v*dz)/l,z+(u*dz+v*dx)/l]
    const tile=(u,v)=>point(...pos(u,v),.068)
    for(let i=0;i<rows;i++){
      const v=width*(i/rows-.5),w=v+width/rows
      for(let j=0;j<n+i%2;j++){
        const a=Math.max(0,j-i%2*.5)*l/n+.007,b=Math.min(n,j+1-i%2*.5)*l/n-.007
        draw(colours[(i*3+j)%5],tile(a,v+.007),tile(a,w-.007),tile(b,w-.007),tile(b,v+.007))
        laid(...pos((a+b)/2,(v+w)/2),yaw,b-a,w-v)
      }
    }
  }
  flags(-4.4,4,6.54,4,2.841,4)
  flags(21.35,-11.57,21.35,-26,1.812,3)
  flags(34.15,8.9,47.8,8.9,2.306,3)
  // SJC Canterbury Quad (2014), axis of the royal portals. Two
  // continuous cloister walks and a thin margin against the libraries.
  bed(p,69.05,8.9,42.5,33.8,{...gravel,colour:'#b4a58d'})
  for(const z of [.745,17.055])bed(p,69.325,z,32.85,13.91,{...lawn,priority:21},10)
  flags(47.8,8.9,90.3,8.9,2.4,4)
  flags(90.3,8.9,94.2,8.9,2.306,3)
  // A long uninterrupted course at the back of each walk. The next
  // stops at the column plinths, the outer one only at the royal bases.
  const {axis,span,centre:bay,pitch,west,east}=cloister
  for(const [face,k,depth] of [[west,1,3.6],[east,-1,3.05]]){
    for(const side of [-1,1]){
      function run(a,b,lo,hi,rows){
        const x=face+k*(a+b)/2
        flags(x,axis+side*lo,x,axis+side*hi,b-a,rows)
      }
      run(-depth,-.64,1.2,span/2,4)
      for(let i=0;i<5;i++)run(-.64,.16,bay+i*pitch+.36,bay+(i+1)*pitch-.36,1)
      run(.16,1.5,3.136,span/2,2)
      run(.16,1.5,1.2,1.884,2)
      run(.95,1.5,1.884,3.136,1)
    }
  }
  for(const z of [-7.105,24.905])flags(52.9,z,85.65,z,1.79,3)
}
