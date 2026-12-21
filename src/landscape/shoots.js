import * as T from 'three'
import {nearby} from '../architecture/nearby.js'

// One forked spray in a cutout, rooted at the middle of the lower edge.
// The two halves of a leaf catch different amounts of light. Keep the
// twigs in the mask so the smaller leaves stay attached in silhouette.
export function leafSpray(ivy){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d')
  let seed=714
  const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const grey=v=>'rgb('+[v,v,v].join(',')+')'
  function leaf(x,y,turn,length,value){
    g.save()
    g.translate(x,y)
    g.rotate(turn)
    g.scale(length,length)
    for(const k of [-1,1]){
      g.beginPath()
      g.moveTo(0,0)
      if(ivy){
        g.quadraticCurveTo(k*.26,.12,k*.58,.03)
        g.lineTo(k*.39,-.29)
        g.lineTo(k*.58,-.55)
        g.lineTo(k*.24,-.54)
        g.lineTo(0,-1)
      }else g.bezierCurveTo(k*.42,-.23,k*.26,-.66,0,-1)
      g.lineTo(-k*.031,-.33)
      g.fillStyle=grey(Math.round(value*(k===1?.8:1)))
      g.fill()
    }
    g.restore()
  }
  function shoot(x,y,a,length,n,shade){
    for(let i=0;i<n;i++){
      const t=i/n,step=length/n
      a+=(sample()-.5)*.35
      g.beginPath()
      g.moveTo(x,y)
      x+=step*Math.sin(a)
      y-=step*Math.cos(a)
      g.lineTo(x,y)
      g.lineWidth=2.8-2*t
      g.strokeStyle='#706650'
      g.stroke()
      for(const k of [-1,1]){
        const len=(ivy?21:18)*(1.1-.39*t)*(.67+sample()*.56)
        leaf(x,y,a+k*(.61+.92*sample())*(1-.48*t),len,shade+sample()*67+t*31)
      }
    }
  }
  for(const k of [-1,1]){
    for(let i=0;i<5;i++){
      const h=46+i*30
      shoot(128,256,k*(.04+.055*i),h,Math.ceil(h/11),98)
      shoot(128+k*h*.104,256-h*.83,k*(1.18-.17*i),82,9,123+i*6)
    }
  }
  for(const k of [-1,1]){
    shoot(128,232,k*.66,131,14,135)
    shoot(128,157,k*.62,114,12,152)
    shoot(128,205,k*.32,164,14,145)
  }
  shoot(128,256,.035,230,22,148)
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=2
  return map
}

let climber
// The patch dimensions are half spans in the wall frame. Stagger rising
// shoots and hanging runners in depth, with shorter shoots at the margins.
// One indexed batch per cell regardless of the number of walls and plants.
export function ivy(f,patches){
  const batch=nearby(f,'ivy',data=>{
    const geo=new T.BufferGeometry(),uv=[]
    for(let i=0;i<data.vertices.length;i+=12)uv.push(0,0,1,0,1,1,0,1)
    for(const [key,array,size] of [['position',data.vertices,3],['color',data.colours,3],['uv',uv,2]])
      geo.setAttribute(key,new T.Float32BufferAttribute(array,size))
    geo.setIndex(data.indices)
    geo.computeVertexNormals()
    climber??=new T.MeshLambertMaterial({map:leafSpray(true),vertexColors:true,side:T.DoubleSide,alphaTest:.34})
    const mesh=new T.Mesh(geo,climber)
    mesh.userData.maxRange=270
    return mesh
  })
  const {vertices,colours,indices,pose}=batch
  const point=new T.Vector3(),tint=new T.Color()
  for(const [x,y,z,w,h] of patches){
    const side=Math.sign(z),n=Math.ceil(w*5),rows=Math.ceil(h*2.7)
    for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){
      const seed=i*17+j*23+x*31,u=2*i/n-1,v=2*(j+.5)/rows-1
      const a=1.14*Math.sin(seed)+(j===0||Math.cos(seed*4)>.5?Math.PI:0)
      const dx=Math.cos(a),dy=Math.sin(a),width=.33+.09*Math.cos(seed*2)
      const length=(.89+.21*Math.sin(seed*5))*(1-.25*Math.abs(u))
      const cx=x+u*w+.09*Math.sin(seed*3),cy=y+v*h*(1-.53*u*u)+.11*Math.cos(seed)
      const offset=.18+.09*Math.sin(seed*8),lean=.21*Math.sin(seed*6)
      const base=vertices.length/3
      tint.setHex(i%3===0?0x72883c:0x637933).multiplyScalar(.89+.22*v+.23*Math.sin(seed))
      for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,1]]){
        const across=s*width,along=(t-.44)*length
        point.set(cx+dx*across-dy*along,cy+dy*across+dx*along,
          z+side*(offset+lean*s+.15*t)).applyMatrix4(pose).toArray(vertices,vertices.length)
        const shade=t?.99:.53
        colours.push(tint.r*shade,tint.g*shade,tint.b*shade)
      }
      indices.push(base,base+1,base+2,base,base+2,base+3)
    }
  }
}
