import * as T from 'three'
import {cow} from '../../activity/cattle.js'
import {penCircuit,cattleStep} from '../../activity/herd.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {placed} from '../../core/placement.js'
import {pens,cartways,edge,stockPlot,stockRelief,stockRise} from '../../survey/stockYard.js'

const timber=['#766657','#806e59','#8c7861','#786551'].map(tint=>material('wood',tint))
const iron=material('iron','#413d37')
const bright=material('iron','#68635b')
const bar=stockSection('market-round-bar',Array.from({length:10},(_,i)=>
  [.5*Math.cos(i*Math.PI/5),.5*Math.sin(i*Math.PI/5)]))(iron)
const post=stockSection('market-post',[
  [-.5,-.46],[-.46,-.5],[.46,-.5],[.5,-.46],[.5,.46],[.46,.5],[-.46,.5],[-.5,.46]])
const {left,top,width,depth,density}=stockPlot
function* yard(s,rand){
  // A thin ground-following surface keeps the gravel and wheel tracks on
  // the market only, with the approaches to the sides left as public road.
  const image=document.createElement('canvas'),scale=12
  image.width=width*scale;image.height=depth*scale
  const g=image.getContext('2d',{willReadFrequently:true})
  g.scale(scale,scale)
  g.translate(-left,-top)
  const outline=new Path2D()
  for(const [x,z] of edge)outline.lineTo(x,z)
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
  for(const curve of cartways){
    const [x,z,X,Z,u,v,U,V]=curve
    for(const k of [-1,1]){
      const dx=V-z>U-x?k*.76:0,dz=dx?0:k*.76
      g.beginPath();g.moveTo(x+dx,z+dz);g.bezierCurveTo(X+dx,Z+dz,u+dx,v+dz,U+dx,V+dz)
      for(const [w,c] of [[1.32,'#ddc59342'],[.43,'#725c3e32'],[.12,'#59453254']]){
        g.lineWidth=w;g.strokeStyle=c;g.stroke()
      }
    }
  }
  // Grey fines from the road spread back over the ends of the runs.
  for(const r of [2.2,1.3,.65,.28]){
    g.lineWidth=r;g.strokeStyle='#746f6838';g.stroke(outline)
  }
  yield
  const pixels=g.getImageData(0,0,image.width,image.height)
  for(let i=0;i<pixels.data.length;i+=4){
    if(!(i%131072))yield
    const noise=(rand()-.5)*12
    for(let j=0;j<3;j++)pixels.data[i+j]+=noise
  }
  const map=new T.DataTexture(new Uint8Array(pixels.data.buffer),image.width,image.height)
  image.width=0
  map.flipY=map.generateMipmaps=map.needsUpdate=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  // Keep the stains and tread of this market over the fine earth scan.
  // The actual rise through each gate comes from the same bed as hooves.
  const mesh=new T.Mesh(marketBed(),new T.MeshLambertMaterial({map}))
  mesh.material.defines={STOCK_YARD:1}
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(left+width/2,0,top+depth/2)
  mesh.receiveShadow=true
  s.add(mesh)
  litter(s)
}

// The surveyed rise already runs out to zero along the skew perimeter.
// Keep just its bearing triangles and bury the last row 4 mm in the street.
// An alpha-tested outline would put the soil in the leaf cutout pass.
function marketBed(){
  const bed=new T.PlaneGeometry(width,depth,width*density,depth*density)
  const rise=stockRelief(),faces=bed.index.array,kept=[]
  for(let i=0;i<rise.length;i++)bed.attributes.position.setZ(i,rise[i]||-.004)
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i],b=faces[i+1],c=faces[i+2]
    if(rise[a]||rise[b]||rise[c])kept.push(a,b,c)
  }
  bed.setIndex(kept)
  bed.computeVertexNormals()
  return bed
}

// Trampled straw survives longest beneath the fixed rails. Fold the
// stem along its length and buckle it at one joint. Both broken ends
// bed into the hoggin even where the yard falls across a gate.
function litter(s){
  const points=[],colours=[],indices=[]
  for(const [x,h,z,w] of [[0,-.24,0,.58],[.21,.3,.4,.47],[.56,.83,.11,.54],
    [.638,.97,-.22,.58],[.8,.24,-.42,.45],[1,-.15,.26,.28]]){
    const id=points.length/3
    points.push(x,h,z-w,x,h+.13,z,x,h-.057,z+w)
    const shade=x===0||x===1?.58:1
    for(const t of [.66,1,.78])colours.push(t*shade,t*shade,t*shade)
    if(id)for(let i=id-3;i<id-1;i++)indices.push(i,i+1,i+3,i+1,i+4,i+3)
  }
  const straw=new T.BufferGeometry()
  straw.setAttribute('position',new T.Float32BufferAttribute(points,3))
  straw.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  straw.setIndex(indices)
  straw.computeVertexNormals()
  const stems=[]
  let seed=1898
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  for(const [a,b,w,d,yaw,n,m] of pens){
    const c=Math.cos(yaw),t=Math.sin(yaw),step=w/n,span=d/m
    function heap(u,v,dir){
      const reach=rand(),count=Math.floor(3+reach*12)
      const angle=yaw+dir+(rand()-.5)*1.27
      for(let i=0;i<count;i++){
        const x=a+c*u-t*v+(rand()-.5)*.59,z=b+t*u+c*v+(rand()-.5)*.58
        const start=stockRise(x,z)
        if(start<.02)continue
        const turn=angle+(rand()-.5)*1.5
        const l=.075+.203*rand(),w=.003+.004*rand(),h=.004+.011*reach*rand()
        const C=Math.cos(turn),S=Math.sin(turn),dx=l*C,dz=l*S
        const rise=stockRise(x+dx,z+dz)-start
        const pose=new T.Matrix4().set(dx,0,-w*S,x,rise,h,0,start,dz,0,w*C,z,0,0,0,1)
        const tint=new T.Color(rand()<.34?'#95754c':'#c3a267').multiplyScalar(.71+.53*rand())
        stems.push({pose,tint})
      }
    }
    for(let i=0;i<=n;i++){
      for(let j=0;j<m;j++)for(let k=0;k<4;k++)
        heap(i*step,(j+(k+rand())*.25)*span,Math.PI/2)
      if(i<n)for(let j=0;j<=m;j++)for(const u of [.17,.83])
        heap((i+u)*step,j*span,0)
    }
  }
  const mesh=new T.InstancedMesh(straw,new T.MeshLambertMaterial({vertexColors:true}),stems.length)
  stems.forEach(({pose,tint},i)=>{
    mesh.setMatrixAt(i,pose)
    mesh.setColorAt(i,tint)
  })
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
      s.box(X,.695,Z,1.53,.174,.174,post(wood),-a,Math.PI/2)
      s.cyl(X,1.515,Z,.026,.123,.11,wood,4,0,0,Math.PI/4-a)
      // Thin hoops below the weathering and the swelling at the foot.
      s.box(X,1.433,Z,.182,.039,.182,iron,-a)
      s.box(X,.13,Z,.184,.116,.184,iron,-a)
    }
    // Through bars let into the posts. The middle third of each cross
    // fence is treated as a removable panel with a keeper at either end.
    function hurdle(u,v,L,along,gate=false){
      const f=placed(s,...at(u,v),along?-a:Math.PI/2-a,0)
      const col=timber[Math.floor(rand()*4)]
      const offset=along?.066:0
      for(const y of [.286,.624,.962,1.3])
        f.box(0,y+offset,0,L-(gate?.24:.15),.046,.046,bar)
      if(!gate)return
      // The top and bottom flats fold round the loose stile. The hinge
      // pin sits outside the post, the sliding bolt on the opposite hand.
      for(const k of [-1,1]){
        const x=k*(L/2-.13)
        f.box(x,.859,0,.072,1.139,.076,col)
        for(const y of [.352,1.366]){
          f.box(x,y,0,.081,.074,.086,iron)
          f.box(x+k*.074,y,.065,.217,.059,.051,iron)
          f.cyl(x,y,.097,.016,.019,.016,bright,6,0,Math.PI/2)
          f.cyl(x+.135*k,y,.096,.018,.022,.018,bright,6,0,Math.PI/2)
          if(k<0){
            f.cyl(x-.046,y,.105,.022,.022,.127,iron,9)
            f.cyl(x-.046,y+.065,.105,.028,.031,.014,bright,9)
          }
        }
        if(k>0){
          f.box(x,1.19,.059,.069,.082,.063,iron)
          f.box(x+.135,1.19,.099,.061,.086,.029,iron)
          f.box(x-.031,1.19,.068,.396,.024,.024,bar)
          f.cyl(x-.198,1.153,.068,.013,.013,.097,iron,8)
        }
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
        const route=penCircuit(...at((i+.5)*step,(j+.5)*span),a,step,span,animal-k,k,count)
        const p=cattleStep(route,0)
        cow(s,p.x,p.z,p.yaw,animal++,undefined,route)
      }
    }
  }
}
