import * as T from 'three'
import {lazyTexture} from '../core/lazyTextures.js'
import {paintCeiling} from './humfreyCeilingPaint.js'
import {paintBooks} from './humfreyStalls.js'

// The warm ground and blocked-in shoulders can be seen before the
// theatre portraits load, and in workshops without the theatre assets.
function underpaint(g,x,y,i){
  g.save()
  g.translate(x+128,y+96)
  g.scale(i%2?-1:1,1)
  const light=g.createRadialGradient(-30,-42,8,0,0,122)
  light.addColorStop(0,'#775438');light.addColorStop(1,'#32231b')
  g.fillStyle=light;g.fillRect(-116,-84,232,168)
  g.fillStyle=['#502d25','#2a2421','#382b22','#242025'][i]
  g.fill(new Path2D('M-102 84Q-97 13 -37 13Q-67 -4 -58 -36Q-58 -70 -7 -69Q41 -70 46 -43Q65 -21 37 12Q103 22 101 84Z'))
  g.fillStyle='#997453'
  g.fill(new Path2D('M-42 -33Q-10 -35 -3 -53Q21 -44 22 -17L9 7L-12 14Q-34 13 -42 -33'))
  g.fillStyle='#cdb991'
  g.fill(new Path2D(i%2?'M-39 6L-8 16L29 4L13 27L-26 31Z':'M-35 7L-4 17L20 11L5 46L-26 42Z'))
  g.restore()
}

// One lazy atlas and indexed draw for the three interiors. The upper
// half holds the roof, gallery soffits and portraits. Bindings below.
function paint(map){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d')
  function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect('#241813',0,0,1024,1024)
  paintCeiling(g)
  paintBooks(g)

  // Period likenesses already packed with the theatre stand in for
  // the hanging. Neither their subjects nor their order is exact.
  const art=document.getElementById('sheldonian')?.dataset
  const portraits=new T.ImageLoader(new T.LoadingManager(()=>{map.needsUpdate=true}))
  for(const [i,key] of ['wren','sheldon','ormonde','crewe'].entries()){
    const x=512+i%2*256,y=Math.floor(i/2)*192
    rect('#daab54',x+4,y+4,248,184)
    rect('#43281a',x+8,y+8,240,176)
    underpaint(g,x,y,i)
    if(art?.[key])portraits.load(art[key],image=>g.drawImage(image,x+12,y+12,232,168))
  }
  return canvas
}

export const bindings=lazyTexture('library',mesh=>{
  const map=mesh.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh.onBeforeRender=()=>{
    if(!map.image){map.image=paint(map);map.needsUpdate=true}
  }
})

export function libraryPaint(){
  const vertices=[],uv=[],indices=[]
  const texel=x=>Math.round(x*65535/1024)
  function quad(f,points,u,v,a,b){
    const n=vertices.length/3
    for(const [x,y,z] of points){
      const [X,Z]=f.survey(x,z)
      vertices.push(X,y+f.datum,Z)
    }
    const l=texel(u),r=texel(u+a),t=texel(1024-v),d=texel(1024-v-b)
    uv.push(l,d,r,d,r,t,l,t)
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function vertical(f,x,y,z,w,h,u,v,a,b){
    const l=x-w/2,r=x+w/2
    quad(f,[[l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z]],u,v,a,b)
  }
  function panel(f,x,y,z,w,d,rise,u,v,a,b){
    quad(f,[[x,y,z],[x+w,y,z],[x+w,y+rise,z+d],[x,y+rise,z+d]],u,v,a,b)
  }
  return {
    books:vertical,
    portrait(f,x,y,z,w,h,i){
      vertical(f,x,y,z,w,h,515+i%2*256,3+Math.floor(i%4/2)*192,250,186)
    },
    stars(f,x,y,z,w,d,i){
      panel(f,x,y,z,w,d,0,931,387+(i%2)*64,90,58)
    },
    shield(f,x,y,z,w,d,rise,arts,i){
      panel(f,x,y,z,w,d,rise,3+256*(i%2),arts?259:3,250,250)
    },
    boss(f,points){
      quad(f,points,834,402,92,92)
    },
    scroll(f,points,start,end){
      quad(f,points,514+316*start,386,316*(end-start),92)
    },
    wood(f,points,lip){
      quad(f,points,523,lip?500:485,298,lip?9:12)
    },
    reed(f,points){
      quad(f,points,523,482,298,27)
    },
    finish(f){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      geo.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
      geo.setIndex(indices);geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}))
      mesh.receiveShadow=true
      bindings(mesh)
      f.add(mesh)
    }
  }
}
