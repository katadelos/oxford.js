import * as T from 'three'
import {nearby} from '../architecture/nearby.js'
import {ivyLeaves} from '../data/ivy.js'
import {ivyGeometry,addIvy} from './ivyGeometry.js'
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
    const geo=ivyGeometry(new Float64Array(data.ivy.values),data.ivy.count)
    climber??=new T.MeshLambertMaterial({map:runners(),vertexColors:true,side:T.DoubleSide,alphaTest:.34})
    const mesh=new T.Mesh(geo,climber)
    mesh.userData.maxRange=270
    return mesh
  })
  addIvy(batch.ivy,batch.pose,patches)
}
