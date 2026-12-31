import * as T from 'three'
import {nearby} from '../architecture/nearby.js'
import {ivyLeaves} from '../data/ivy.js'
import {random} from './v2/random.js'

// Three scanned blades. The longer petioles lift the larger leaves
// clear of the stem below. Keep the youngest blades at the free ends.
function runners(){
  const blades=ivyLeaves.map(encoded=>{
    const src=document.createElement('canvas')
    src.width=src.height=96
    const g=src.getContext('2d'),image=g.createImageData(96,96)
    const pixels=atob(encoded)
    for(let i=0;i<pixels.length;i++){
      const y=pixels.charCodeAt(i)
      if(y)image.data.set([y,y,y,255],i*4)
    }
    g.putImageData(image,0,0)
    return src
  })
  const rand=random(714),canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d')
  g.scale(2,2)
  function shoot(x,y,turn,length,n,adult){
    for(let i=0;i<n;i++){
      const t=i/n
      turn+=.36*(rand()-.5)
      g.beginPath()
      g.moveTo(x,y)
      x+=Math.sin(turn)*length/n
      y-=Math.cos(turn)*length/n
      g.lineTo(x,y)
      g.strokeStyle='#987343'
      g.lineWidth=1.9-1.24*t
      g.stroke()
      g.save()
      g.translate(x,y)
      g.rotate(turn+(i%2?1:-1)*(.76+rand()*.93)*(1-.29*t))
      const size=(.27+.18*rand())*(1-.39*t*t)
      g.scale(size*(.65+.34*rand()),size)
      g.beginPath()
      g.moveTo(0,0)
      g.lineTo(0,-21)
      g.lineWidth=2.1
      g.strokeStyle='#ac985a'
      g.stroke()
      const k=adult&&rand()<.61?2:rand()<.61?0:1
      g.drawImage(blades[k],-48,-83)
      g.restore()
    }
  }
  for(let i=0;i<4;i++){
    g.save()
    g.translate(128+256*(i%2),256+256*(i>>1))
    g.beginPath()
    g.rect(-126,-254,252,252)
    g.clip()
    // One leader against the wall, with two generations of side growth.
    const lean=.31*(rand()-.5)
    shoot(0,0,lean,215,19,false)
    for(const side of [-1,1]){
      shoot(0,-4,side*(.31+.16*rand()),138+48*rand(),16,false)
      shoot(0,-32,side*(.91+.4*rand()),88,10,false)
      shoot(lean*79,-79,side*(.43+.36*rand()),117,11,i===2)
      shoot(lean*101,-115,side*(.91+.41*rand()),75,8,i===3)
    }
    shoot(0,-14,lean-.18,164,14,i===1)
    g.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  return map
}

let climber
// Half spans describe the spread of the colony. Each 256-unit drawing
// covers about 40 cm of wall, keeping blades around 3–7 cm across even
// on a very tall pier. A narrow runner loses side growth before height.
export function ivy(f,patches){
  const batch=nearby(f,'ivy',data=>{
    const geo=new T.BufferGeometry(),uv=[]
    for(let i=0;i<data.vertices.length/27;i++){
      for(let j=0;j<9;j++){
        const u=(j%3)*.5,v=Math.floor(j/3)*.5
        uv.push(((i&1)+(i&4?1-u:u))*.5,((i>>1&1)+v)*.5)
      }
    }
    for(const [key,array,size] of [['position',data.vertices,3],['color',data.colours,3],['uv',uv,2]])
      geo.setAttribute(key,new T.Float32BufferAttribute(array,size))
    geo.setIndex(data.indices)
    geo.computeVertexNormals()
    climber??=new T.MeshLambertMaterial({map:runners(),vertexColors:true,side:T.DoubleSide,alphaTest:.34})
    const mesh=new T.Mesh(geo,climber)
    mesh.userData.maxRange=270
    return mesh
  })
  const {vertices,colours,indices,pose}=batch
  const point=new T.Vector3(),tint=new T.Color()
  for(const [x,y,z,w,h] of patches){
    const side=Math.sign(z)||1,n=Math.ceil(w/.091),rows=Math.ceil(h/.115)
    const rand=random(Math.round(1e4*x+173*y+91*h))
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const u=2*(i+.5)/n-1,v=2*(j+.5)/rows-1
      // Let a few branch ends out beyond the dense heart of the patch.
      const tip=rows>2&&(j===0||j===rows-1)&&rand()<.37
      const a=(rand()-.5)*1.34+(j===0&&rows>1||rand()<.23?Math.PI:0)
      const dx=Math.cos(a),dy=Math.sin(a)
      const width=Math.min(w,.168+.045*rand()),length=(.356+.093*rand())*(1-.14*Math.abs(u))
      const cx=x+u*w+.09*(rand()-.5)+.044*Math.sin(7*v+3*u)
      const cy=y+v*h*(1-.39*u*u)+.122*(rand()-.5)+(tip?.132*v:0)
      const bow=.037+.049*rand(),lean=.048*(rand()-.5)
      const base=vertices.length/3
      tint.setHex(rand()<.33?0x668540:0x4e703b).multiplyScalar(.83+.14*v+.42*rand())
      for(const t of [0,.5,1])for(const s of [-1,0,1]){
        const across=s*width,along=(t-.44)*length
        const depth=.007+Math.max(0,bow*(1-.44*s*s)+lean*s)*t*(3.24-2.4*t)
        point.set(cx+dx*across-dy*along,cy+dy*across+dx*along,
          z+side*depth).applyMatrix4(pose).toArray(vertices,vertices.length)
        const shade=.54+.66*t
        colours.push(tint.r*shade,tint.g*shade,tint.b*shade)
      }
      for(const k of [base,base+1,base+3,base+4])indices.push(k,k+1,k+4,k,k+4,k+3)
    }
  }
}
