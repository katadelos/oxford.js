import * as T from 'three'
import {cow} from '../../activity/cattle.js'

// OS Oxford, revised 1900, reproduced in Oxford Archaeology's Worcester
// Street study, fig. 10. The four sets of parallel divisions flank two
// passages either side of the little building north of the mortuary.
// End gates, timberwork and the number of animals are interpretations.
const pens=[
  // North west corner, length along row, depth, angle, runs, divisions,
  // animals per pen, ordered from north to south within each run.
  [-4.9,54.25,23.1,24.2,.116,3,3,[0,2,0, 2,3,2, 0,0,2]],
  // This run stops short of the building on the central aisle.
  [18.05,56.924,7.31,17.91,.116,1,2,[1,2]],
  [30.08,58.28,46.1,15.7,.096,6,2,[2,0, 2,2, 0,0, 3,2, 0,1, 0,2]],
  [-10.8,86.82,22.38,13.22,.114,4,2,[0,0, 1,0, 0,2, 1,0]],
  [42.08,83.16,32.43,13.13,.076,4,2,[1,0, 2,0, 0,2, 0,1]]
]
const timber=['#76583a','#775f49','#93734b','#846442'],iron='#393a33'
const left=-23,top=50,width=102,depth=62
function* yard(s,rand){
  // A thin ground-following surface keeps the gravel and wheel tracks on
  // the market only, with the approaches to the sides left as public road.
  const image=document.createElement('canvas'),scale=12
  image.width=width*scale;image.height=depth*scale
  const g=image.getContext('2d',{willReadFrequently:true})
  g.scale(scale,scale)
  g.translate(-left,-top)
  const outline=new Path2D()
  for(const [x,z] of [[-15,52],[23,56.4],[48,60.1],[74,62.4],[77.4,66],
    [77.4,99.8],[72,102.3],[32,110.4],[-20,106.3],[-22.4,102],[-15,52]])outline.lineTo(x,z)
  g.fillStyle='#ad9977'
  g.fillRect(left,top,width,depth)
  function patch(x,z,w,h,c){
    g.fillStyle=c
    g.beginPath()
    g.ellipse(x,z,w,h,rand()*.27,0,2*Math.PI)
    g.fill()
  }
  for(let i=0;i<1700;i++)patch(left+width*rand(),top+depth*rand(),.5+rand()*4,.3+rand()*2,i%2?'#76614a14':'#ddc79819')
  for(const [x,z,w,d,a] of pens){
    yield
    g.save()
    g.translate(x,z);g.rotate(a)
    g.fillStyle='#6950362b'
    g.fillRect(0,0,w,d)
    for(let i=0;i<170;i++)patch(rand()*w,rand()*d,.15+rand()*1.85,.18+rand()*.89,i%3?'#4c38232a':'#d6b46e4f')
    const straw=[new Path2D(),new Path2D(),new Path2D()]
    for(let i=0;i<1600;i++){
      const u=rand()*w,v=rand()*d
      const path=straw[i%3]
      path.moveTo(u,v);path.lineTo(u+.48*rand()-.24,v+.48*rand()-.24)
    }
    g.lineWidth=.06
    for(const [i,path] of straw.entries()){
      g.strokeStyle=i?'#dec47d95':'#54452c76'
      g.stroke(path)
    }
    g.restore()
  }
  // Paired wheel ruts through the two cross-aisles and the western apron.
  for(const curve of [[-23,79,-9,82,3,82,17,85],[31,78,44,79,66,81,79,82],
    [-16,54,-17,72,-23,86,-19,107],[23,54,31,59,32,66,30,76]]){
    const [x,z,X,Z,u,v,U,V]=curve
    for(const k of [-1,1]){
      const dx=V-z>U-x?k*.76:0,dz=dx?0:k*.76
      g.beginPath();g.moveTo(x+dx,z+dz);g.bezierCurveTo(X+dx,Z+dz,u+dx,v+dz,U+dx,V+dz)
      for(const [w,c] of [[1.32,'#ddc59342'],[.43,'#725c3e32'],[.12,'#59453254']]){
        g.lineWidth=w;g.strokeStyle=c;g.stroke()
      }
    }
  }
  // Apply the outline once instead of clipping every straw and scuff.
  g.globalCompositeOperation='destination-in'
  g.fillStyle='black';g.fill(outline)
  yield
  const pixels=g.getImageData(0,0,image.width,image.height)
  for(let i=0;i<pixels.data.length;i+=4){
    if(!(i%131072))yield
    const noise=(rand()-.5)*41
    for(let j=0;j<3;j++)pixels.data[i+j]+=noise
  }
  const map=new T.DataTexture(new Uint8Array(pixels.data.buffer),image.width,image.height)
  image.width=0
  map.flipY=map.generateMipmaps=map.needsUpdate=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(width,depth,width,depth),
    new T.MeshLambertMaterial({map,alphaTest:.45}))
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(left+width/2,.043,top+depth/2)
  mesh.receiveShadow=true
  s.add(mesh)
}

export function* cattleMarket(s){
  let state=1897,animal=0
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  yield* yard(s,rand)
  for(const [index,[x,z,w,d,a,n,m,stock]] of pens.entries()){
    const C=Math.cos(a),S=Math.sin(a),step=w/n,span=d/m
    const at=(u,v)=>[x+u*C-v*S,z+u*S+v*C]
    function stake(u,v){
      const [X,Z]=at(u,v)
      s.box(X,.72,Z,.156,1.54,.156,timber[Math.floor(rand()*4)],-a)
      s.box(X,1.39,Z,.17,.08,.17,iron,-a)
    }
    function hurdle(u,v,L,along,gate=false){
      const [X,Z]=at(u,v),yaw=along?-a:Math.PI/2-a
      const col=timber[Math.floor(rand()*4)]
      for(const y of [.39,.86,1.28])s.box(X,y,Z,L,.117,.079,col,yaw)
      if(!gate)return
      for(const k of [-1,1]){
        const [A,B]=at(u+k*(L/2-.12),v)
        s.box(A,.84,B,.12,1.12,.11,col,yaw)
        for(const y of [.39,1.28])s.box(A,y,B,.31,.08,.136,iron,yaw)
      }
      s.box(X,.84,Z,Math.hypot(L-.23,.86),.094,.087,col,yaw,Math.atan2(.86,L-.23))
    }
    // The short fourth run shares its west rail with the adjacent pens.
    for(let i=index===1?1:0;i<=n;i++){
      for(let j=0;j<=m*3;j++)stake(i*step,j*span/3)
      for(let j=0;j<m;j++)hurdle(i*step,(j+.5)*span,span,false)
      s.obstacle(...at(i*step,d/2),.17,d,-a)
    }
    for(let j=0;j<=m;j++){
      for(let i=0;i<n;i++){
        const L=step/3
        for(const k of [1,2])stake(i*step+k*L,j*span)
        for(let k=0;k<3;k++)hurdle(i*step+(k+.5)*L,j*span,L,true,k===1)
      }
      s.obstacle(...at(w/2,j*span),w,.17,-a)
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const count=stock[i*m+j]
      for(let k=0;k<count;k++){
        const u=(i+.5)*step+(k-(count-1)/2)*1.72+(rand()-.5)*.25
        const v=(j+.5)*span+(rand()-.5)*(span-4)
        const yaw=a+(rand()<.5?1:-1)*Math.PI/2+(rand()-.5)*(count===1?2:.32)
        cow(s,...at(u,v),yaw,animal++)
      }
    }
  }
}
