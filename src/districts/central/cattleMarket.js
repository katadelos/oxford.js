import * as T from 'three'
import {cow} from '../../activity/cattle.js'

// OS Oxford, revised 1900, reproduced in Oxford Archaeology's Worcester
// Street study, fig. 10. The four sets of parallel divisions flank two
// passages either side of the little building north of the mortuary.
// See also AHC/10169, 38–40 George Street, fig. 3 (1900 OS). The
// later car park sheet no longer shows the pens. Gate positions,
// rail material, surface finish and stock numbers are interpretations.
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
const timber=['#766657','#806e59','#8c7861','#786551'],iron='#413d37'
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
  g.fillStyle='#a69984'
  g.fillRect(left,top,width,depth)
  function patch(x,z,w,h,c){
    g.fillStyle=c
    g.beginPath()
    g.ellipse(x,z,w,h,rand()*.27,0,2*Math.PI)
    g.fill()
  }
  for(let i=0;i<1700;i++)patch(left+width*rand(),top+depth*rand(),.5+rand()*4,.3+rand()*2,i%2?'#76614a14':'#d5c2a723')
  for(const [x,z,w,d,a,n,m,stock] of pens){
    yield
    g.save()
    g.translate(x,z);g.rotate(a)
    // Churned earth spreads through the gates. Keep a darker strip
    // under fixed rails where litter collects beyond reach of hooves.
    const step=w/n,span=d/m
    for(const [border,colour] of [[.55,'#70573f17'],[.2,'#6347291a'],[0,'#49382724']]){
      g.fillStyle=colour
      g.fillRect(-border,-border,w+border*2,d+border*2)
    }
    const rails=new Path2D(),prints=new Path2D()
    for(let i=0;i<=n;i++){
      const u=i*step
      rails.moveTo(u,0);rails.lineTo(u,d)
      if(i===n)break
      for(let j=0;j<=m;j++){
        const v=j*span
        rails.moveTo(u,v);rails.lineTo(u+step/3,v)
        rails.moveTo(u+step*2/3,v);rails.lineTo(u+step,v)
        patch(u+step/2,v,step*.17,1.42,'#60452e42')
        patch(u+step/2,v,.69,.91,'#49362038')
        if(j===m)break
        for(let k=0;k<28+stock[i*m+j]*32;k++){
          const X=u+step*rand(),Z=v+span*rand()
          prints.moveTo(X,Z);prints.lineTo(X+.05,Z+.09)
        }
      }
    }
    g.lineWidth=.13;g.strokeStyle='#39281e88';g.stroke(prints)
    for(const r of [.58,.27,.13]){
      g.lineWidth=r;g.strokeStyle='#41301e37';g.stroke(rails)
    }
    for(let i=0;i<w*d*.36;i++)patch(rand()*w,rand()*d,.15+rand()*1.85,.18+rand()*.89,i%3?'#4c38232a':'#d6b46e4f')
    const straw=[new Path2D(),new Path2D(),new Path2D()]
    // Gather loose straw against the rails as well as on the open floor.
    for(let i=0;i<w*d*3.8;i++){
      let u=rand()*(w+.8)-.4,v=rand()*(d+.8)-.4
      if(i%2){
        u=Math.round(u/step)*step+(rand()-.5)*1.28
        v=(Math.floor(rand()*m)+.5)*span+(rand()-.5)*2.4
      }
      const path=straw[i%3]
      path.moveTo(u,v);path.lineTo(u+.48*rand()-.24,v+.48*rand()-.24)
    }
    g.lineWidth=.078
    for(const [i,path] of straw.entries()){
      g.strokeStyle=i?'#e5c178cc':'#54452c76'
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
  // Break up the gravel edge where the cartways meet the road.
  g.globalCompositeOperation='destination-out'
  for(const r of [2.2,1.3,.65,.28]){
    g.lineWidth=r;g.strokeStyle='#00000038';g.stroke(outline)
  }
  // Apply the outline once instead of clipping every straw and scuff.
  g.globalCompositeOperation='destination-in'
  g.fillStyle='black';g.fill(outline)
  yield
  const pixels=g.getImageData(0,0,image.width,image.height)
  for(let i=0;i<pixels.data.length;i+=4){
    if(!(i%131072))yield
    const noise=(rand()-.5)*49
    const alpha=pixels.data[i+3]
    if(alpha>0&&alpha<255)pixels.data[i+3]=alpha+noise*3
    for(let j=0;j<3;j++)pixels.data[i+j]+=noise
  }
  const map=new T.DataTexture(new Uint8Array(pixels.data.buffer),image.width,image.height)
  image.width=0
  map.flipY=map.generateMipmaps=map.needsUpdate=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  // Half the terrain sample interval follows the graded yard. Hoofprints,
  // rail shadows and the feathered boundary retain the full texture grid.
  const mesh=new T.Mesh(new T.PlaneGeometry(width,depth,width/2,depth/2),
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
    // Taunt POX0116265 (1890–1900) and POX0087580, foreground:
    // square posts with weathered heads, four thin dark rails. Bellamy
    // POX0102986 (1900), looking east, shows the stagger at the returns.
    // The May 1908 fair views POX0116262/64 retain the open pen grid.
    function stake(u,v){
      const [X,Z]=at(u,v),wood=timber[Math.floor(rand()*4)]
      s.box(X,.695,Z,.174,1.53,.174,wood,-a)
      s.cyl(X,1.513,Z,.032,.124,.106,wood,4,0,0,Math.PI/4-a)
    }
    // Through bars let into the posts. The middle third of each cross
    // fence is treated as a removable panel with a keeper at either end.
    function hurdle(u,v,L,along,gate=false){
      const [X,Z]=at(u,v),yaw=along?-a:Math.PI/2-a
      const col=timber[Math.floor(rand()*4)]
      const offset=along?.066:0
      for(const y of [.286,.624,.962,1.3])
        s.box(X,y+offset,Z,L-(gate?.24:.15),.046,.046,iron,yaw)
      if(!gate)return
      for(const k of [-1,1]){
        const [A,B]=at(u+k*(L/2-.13),v)
        s.box(A,.859,B,.072,1.139,.076,col,yaw)
        for(const y of [.352,1.366])s.box(A,y,B,.112,.074,.096,iron,yaw)
      }
    }
    // The short fourth run shares its west rail with the adjacent pens.
    if(index===1)for(let j=1;j<=m;j++)stake(0,j*span)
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
