import * as T from 'three'
import {lazyTexture} from '../core/lazyTextures.js'

// Painted shields and book spines from the proportions and colours in
// David Iliff's Duke Humfrey's Library Interior 1 (2014). Painted here
// at shelf scale so the collection doesn't cost a mesh per volume.
function paint(map){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d')
  function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function oval(c,x,y,w,h){
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()
  }
  rect('#241813',0,0,1024,1024)
  const gilt='#daab54',ink='#25333f',red='#9b4023',cream='#f0d7a0'
  // Painted strapwork, open book and three crowns on the boarded soffit.
  for(const [i,c] of [[4,'#996a34'],[11,'#51301c'],[17,'#c29249'],[24,'#755127'],[29,'#af8141']])
    rect(c,i,i,512-2*i,512-2*i)
  for(let j=0;j<4;j++){
    g.save();g.translate(256,256);g.rotate(j*Math.PI/2)
    g.lineWidth=11;g.strokeStyle=j%2?red:ink
    for(const k of [-1,1]){
      g.beginPath();g.moveTo(0,-158)
      g.bezierCurveTo(k*91,-243,k*88,-119,k*156,-163)
      g.bezierCurveTo(k*211,-215,k*118,-234,k*145,-192)
      g.stroke()
      oval(ink,k*107,-189,12,20);oval(gilt,k*108,-194,5,8)
      for(let i=0;i<5;i++)oval(red,k*(24+9*i),-191-i*4,6,9)
    }
    g.restore()
  }
  for(const [r,c] of [[148,red],[136,gilt],[125,ink]]){
    g.beginPath();g.moveTo(256-r,246-r);g.lineTo(256+r,246-r)
    g.lineTo(256+r,273);g.quadraticCurveTo(256+r,362,256,395)
    g.quadraticCurveTo(256-r,362,256-r,273);g.fillStyle=c;g.fill()
  }
  for(const [x,y] of [[191,178],[321,178],[256,361]]){
    rect(gilt,x-26,y-8,52,8)
    for(let i=-2;i<=2;i++)oval(gilt,x+i*11,y-17,5,i%2?9:16)
    oval(red,x,y-10,4,4)
  }
  for(const k of [-1,1]){
    rect(red,256,197,k*99,117);rect(cream,256+2*k,203,k*89,99)
    g.font='bold 20px Georgia';g.fillStyle='#4a2919';g.textAlign='center'
    const lines=k<0?['DOMI','NVS','ILLV']:['MINA','TIO','MEA']
    lines.forEach((t,i)=>g.fillText(t,256+k*47,229+29*i))
  }
  // The scroll-painted face of the tie beams.
  rect('#663720',512,451,512,61)
  g.strokeStyle='#c18d46';g.lineWidth=3
  for(let j=0;j<8;j++){
    const x=512+j*64
    g.beginPath();g.moveTo(x,482)
    g.bezierCurveTo(x+52,427,x+12,537,x+64,482);g.stroke()
    oval('#c09249',x+17,488,8,4);oval('#bc8642',x+49,475,8,4)
  }
  for(const y of [455,505])rect('#cea45a',512,y,512,2)
  const leather=['#96502d','#543025','#a9723f','#60372b','#7a4532','#552721','#573b30','#846045','#654b38','#704235','#40332e','#a18b67']
  let seed=1783
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let j=0;j<4;j++){
    const y=640+128*j
    for(let x=0;x<1017;){
      const w=11+Math.floor(rand()*18),h=84+Math.floor(rand()*38)
      const colour=leather[Math.floor(rand()*leather.length)]
      rect(colour,x,y-h,w-2,h-1)
      rect('#ffffff30',x+2,y-h,2,h);rect('#00000055',x+w-5,y-h,4,h)
      rect(rand()>.55?'#45221b':'#2d2920',x+1,y-h+14,w-4,18)
      for(const v of [4,12,33,56,h-14,h-7]){
        rect('#27170e',x,y-h+v,w-1,3)
        rect('#d6a759',x+1,y-h+v,w-3,1.5)
      }
      for(let i=0;i<4;i++)rect(gilt,x+4,y-h+17+3*i,(w-8)*(.5+rand()*.5),1)
      if(rand()<.29)rect('#dcc594',x+3,y-27,w-7,10)
      x+=w
    }
  }
  // Use the four period likenesses already packed with the theatre as
  // stand-ins for the gallery portraits. The actual hanging is uncertain.
  const art=document.getElementById('sheldonian').dataset
  // Draw the bindings immediately, then upload the completed portraits
  // together. Each upload rebuilds the entire atlas and its mipmaps.
  const portraits=new T.ImageLoader(new T.LoadingManager(()=>{map.needsUpdate=true}))
  for(const [i,url] of [art.wren,art.sheldon,art.ormonde,art.crewe].entries()){
    const x=512+i%2*256,y=Math.floor(i/2)*224
    rect(gilt,x+4,y+4,248,216)
    rect('#43281a',x+8,y+8,240,208)
    portraits.load(url,image=>g.drawImage(image,x+12,y+12,232,200))
  }
  return canvas
}

const bindings=lazyTexture('library',mesh=>{
  const map=mesh.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh.onBeforeRender=()=>{
    if(!map.image){map.image=paint(map);map.needsUpdate=true}
  }
})

export function libraryPaint(){
  const vertices=[],uv=[],indices=[]
  function quad(f,x,y,z,w,h,dx,u,v,a,b){
    const n=vertices.length/3
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      const [X,Z]=f.point(x+w*i,z+dx*j)
      vertices.push(X,y+h*j,Z)
      uv.push((u+a*i)/1024,1-(v+b*(1-j))/1024)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  let row=0
  return {
    books(f,x,y,z,w,h){
      const length=Math.round(Math.min(1016,w/h*126))
      const i=row++
      quad(f,x-w/2,y,z,w,h,0,4+i*233%(1018-length),514+128*(i%4),length,124)
    },
    shield(f,x,y,z,w,d,rise){
      quad(f,x,y,z,w,rise,d,2,2,508,508)
    },
    portrait(f,x,y,z,w,h,i){
      quad(f,x-w/2,y,z,w,h,0,512+i%2*256,Math.floor(i%4/2)*224,256,224)
    },
    scroll(f,x,y,z,w){
      quad(f,x,y,z,w,.221,0,514,452,508,58)
    },
    finish(f){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(indices);geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}))
      mesh.receiveShadow=true
      bindings(mesh)
      f.add(mesh)
    }
  }
}
