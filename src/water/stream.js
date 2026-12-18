import * as T from 'three'
import {streamLine} from '../survey/castleSurvey.js'

// Crossings from north to south. Bearings follow the roads across the water.
// Centre, direction, parapet spacing. Swan Bridge crosses at
// an angle, just below the mill where the stream turns due south.
const bridges=[[-172,156,-.24,13.6],[-149,233,-.049,14.5],
  [-102.1,343.6,-.44,8.1],[-71.6,415,.535,8.2]]
// Half widths to the retaining faces at each survey point. The narrow
// reach on Lower Fisher Row must leave room for the west-bank footway.
export const radii=[9.8,9.8,10,9.65,7.55,7.05,6.9,5.8,5.3,5.8,5.75,5.66,
  5.42,5.04,4.94,4.98,4.22,5.21,5.9,5.06,4.47,4.58,4.79,4.9,5.2,5.2]
export function millStream(s){
  const east=[],west=[]
  const n=streamLine.length
  const normals=streamLine.slice(1).map(([x,z],i)=>{
    const dx=x-streamLine[i][0],dz=z-streamLine[i][1],l=Math.hypot(dx,dz)
    return [-dz/l,dx/l]
  })
  for(let j=0;j<n;j++){
    const [x,z]=streamLine[j]
    const [a,b]=normals[Math.max(0,j-1)],[c,d]=normals[Math.min(n-2,j)]
    const r=radii[j]/(1+a*c+b*d)
    east.push([x-r*(a+c),z-r*(b+d)])
    west.push([x+r*(a+c),z+r*(b+d)])
  }
  // Mitered continuation of the bank. Upper and Lower Fisher Row
  // followed the water, with the stretch behind the inns interrupted.
  const path=west.map(([u,v],i)=>{
    const [x,z]=streamLine[i],k=(z<150?3.42:z>350?1.76:2.07)/radii[i]
    return [u+(u-x)*k,v+(v-z)*k]
  })
  const paving=[],triangles=[]
  s.footprints.push(east.concat(west.slice().reverse()))
  function crossing(x,z,extra){
    return bridges.some(([a,b,yaw,w])=>Math.abs(x-a)<15&&Math.abs((z-b)*Math.cos(yaw)-(x-a)*Math.sin(yaw))<w/2+extra)
  }
  for(let j=1;j<n;j++){
    const [x,z]=streamLine[j-1],[X,Z]=streamLine[j]
    const steps=Math.ceil(Math.hypot(X-x,Z-z)/1.6)
    const sample=(bank,t)=>bank[j-1].map((p,i)=>p+t*(bank[j][i]-p))
    for(let i=0;i<steps;i++){
      const e=sample(east,i/steps),w=sample(west,i/steps)
      const zMid=z+(Z-z)*(i+.5)/steps
      if((zMid<149||zMid>241&&zMid<401)&&!crossing(...w,.08)){
        const [u,v]=sample(path,i/steps),[U,V]=sample(path,(i+1)/steps)
        const [a,b]=sample(west,(i+1)/steps),m=paving.length/3
        paving.push(w[0],.081,w[1],u,.081,v,a,.081,b,U,.081,V)
        triangles.push(m,m+1,m+2,m+1,m+3,m+2)
      }
      const count=Math.ceil(Math.hypot(w[0]-e[0],w[1]-e[1])/1.6)
      for(let t=.5;t<count;t++){
        const a=e[0]+t*(w[0]-e[0])/count,b=e[1]+t*(w[1]-e[1])/count
        if(!crossing(a,b,.55))s.block(a,b,1.7,1.7,false)
      }
      for(const bank of [east,west]){
        const [a,b]=sample(bank,(i+.5)/steps),[u,v]=sample(bank,(i+1)/steps)
        if(crossing(a,b,0))continue
        const angle=-Math.atan2(v-b,u-a),length=2*Math.hypot(u-a,v-b)
        s.box(a,.36,b,length+.04,.74,.55,'#95866e',angle)
        s.box(a,.78,b,length-.017,.15,.73,i%3?'#b9a88d':'#cabb9e',angle)
      }
    }
  }
  const towpath=new T.BufferGeometry()
  towpath.setAttribute('position',new T.Float32BufferAttribute(paving,3))
  towpath.setIndex(triangles)
  towpath.computeVertexNormals()
  const walk=new T.Mesh(towpath,new T.MeshLambertMaterial({color:'#ac9b80',side:T.DoubleSide}))
  walk.receiveShadow=true
  s.add(walk)
  // Intersect each parapet with both banks. At Swan Bridge the two
  // upstream abutments are displaced by nearly six metres along the road.
  // Hythe shares a rigid roadway with the adjoining canal span.
  for(const [x,z,yaw,width] of bridges.slice(1)){
    const c=Math.cos(yaw),t=Math.sin(yaw),deck=[],indices=[]
    // Sample both abutments across the full width. The channel bends
    // under Swan Bridge, so a straight edge between posts exposes water.
    const rows=Math.ceil(width/.6),spans=12
    for(let j=0;j<=rows;j++){
      const offset=width*(j/rows-.5)
      const a=x-offset*t,b=z+offset*c
      function end(bank){
        for(let j=1;j<n;j++){
          const [u,v]=bank[j-1],[U,V]=bank[j]
          const d=(u-a)*t-(v-b)*c,D=(U-a)*t-(V-b)*c
          if(d*D>0)continue
          const f=d/(d-D)
          return (u-a+f*(U-u))*c+(v-b+f*(V-v))*t
        }
      }
      const left=end(west),right=end(east),len=right-left
      const start=deck.length/3
      function point(u,h){deck.push(a+u*c,h,b+u*t)}
      point(left-1.62,-.025)
      for(let i=0;i<=spans;i++)point(left-.44+(len+.88)*i/spans,.185)
      point(right+1.62,-.025)
      const stride=spans+3
      if(j>0)for(let i=0;i<stride-1;i++){
        const v=start+i,u=v-stride
        indices.push(u,v,u+1,u+1,v,v+1)
      }
      if(j>0&&j<rows)continue
      const X=a+(left+right)*c/2,Z=b+(left+right)*t/2
      s.box(X,.68,Z,len,1.14,.51,'#ac997d',-yaw)
      s.box(X,1.26,Z,len+.1,.16,.73,'#d6c6ac',-yaw)
      s.obstacle(X,Z,len,.58,-yaw)
      for(const i of [left,right]){
        const u=a+i*c,v=b+i*t
        s.box(u,.77,v,.91,1.55,.92,'#a59882',-yaw)
      }
    }
    const surface=new T.BufferGeometry()
    surface.setAttribute('position',new T.Float32BufferAttribute(deck,3))
    surface.setIndex(indices)
    surface.computeVertexNormals()
    const crossingDeck=new T.Mesh(surface,new T.MeshLambertMaterial({color:'#958675'}))
    crossingDeck.receiveShadow=true
    s.add(crossingDeck)
  }
}
