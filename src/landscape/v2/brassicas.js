import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../terrain.js'
import {random,treeSeed} from './random.js'
import {lamina} from './fieldAssets.js'
import {canopyMaterial} from './treeMaterials.js'

// AmbientCG lamina (assets/plants/LICENSE-fields.txt) supplies the
// surface. Draw the stout, tapering ribs of a cabbage over it. As on
// the tree blades the channels are reflectance, transmission and wax.
function blade(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const g=canvas.getContext('2d'),image=g.createImageData(128,128)
  const skin=atob(lamina[3])
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const l=skin.charCodeAt((x>>2)+32*(39-Math.floor(y*40/128)))
    image.data.set([47+.81*l,50+.28*l,205-.38*l,255],4*(y*128+x))
  }
  g.putImageData(image,0,0)
  g.translate(64,0)
  g.fillStyle='#ff9620'
  g.beginPath()
  g.moveTo(-6,0)
  g.quadraticCurveTo(-1,61,0,127)
  g.quadraticCurveTo(2,61,6,0)
  g.fill()
  for(const side of [-1,1]){
    g.save()
    g.scale(side,1)
    for(const y of [14,33,53,72,88,101]){
      const start=y+side*3,end=Math.min(124,start+35)
      g.strokeStyle='#e67d3e'
      g.lineWidth=.74
      g.beginPath()
      g.moveTo(14,start+6)
      g.quadraticCurveTo(26,start+7,47,start+4)
      g.moveTo(31,start+14)
      g.quadraticCurveTo(41,start+24,42,end)
      g.stroke()
      g.beginPath()
      g.moveTo(0,start-2)
      g.quadraticCurveTo(45,start+15,63,end)
      g.quadraticCurveTo(42,start+16,0,start+2)
      g.fill()
    }
    g.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.flipY=false
  map.userData.leafOptics=true
  const material=canopyMaterial(map,false,.38)
  material.defines.HERB=material.defines.LEAF_BLADE=1
  return material
}

// Kitchen greens are inferred. Spread the older, rough-edged leaves
// out over the soil. The heart curls back in over the pale newest ones.
// Each station describes the midrib and the width of the two wings.
function cabbage(near){
  const p=[],c=[],uv=[],binding=[],index=[]
  const edges=near?[-1,-.82,-.49,-.14,0,.14,.49,.82,1]:[-1,0,1]
  const outer=[[.05,-.07,.045],[.155,.043,.132],[.29,.08,.229],[.425,.115,.326],
    [.58,.17,.396],[.72,.214,.421],[.84,.22,.407],[.93,.184,.34],
    [1,.125,.246],[1.033,.096,.144],[1.045,.085,.034]]
  const inner=[[.06,-.07,.04],[.164,.091,.135],[.294,.202,.241],[.37,.315,.311],
    [.407,.454,.357],[.39,.596,.36],[.336,.724,.333],[.247,.818,.271],
    [.128,.881,.223],[.023,.911,.137],[-.062,.907,.034]]
  const mix=(x,y,t)=>x+(y-x)*t
  for(let i=0;i<12;i++){
    if(!near&&(i===4||i===5||i===7||i===10))continue
    const turn=i*2.4+.14*Math.cos(i*2.1),u=Math.cos(turn),v=Math.sin(turn)
    const age=Math.min(1,i*.119),length=1+.085*Math.sin(5*i)-.044*Math.max(0,i-8)
    const lift=.044*Math.sin(i*2.7),phase=Math.round((1-age)*((i*113)%256))
    let last
    for(let j=0;j<outer.length;j++){
      if(!near&&j!==0&&j!==4&&j!==7&&j!==10)continue
      const t=j/10
      const [r,y,w]=outer[j].map((x,k)=>mix(x,inner[j][k],age))
      const first=p.length/3
      for(const [k,q] of edges.entries()){
        const a=Math.abs(q),rib=near&&a===0
        const wave=Math.sin(i*11+j*2.44+q*3),frill=a*a*wave
        const across=q*w*(1+.074*frill)+.081*w*Math.sin(i+5*t)
        const curl=w*a*a
        const reach=r*length-curl*(.12+.49*age)+.062*w*frill
        const h=y+lift*t+curl*(.34-.72*age*t)+w*(.12*frill+q*.11*Math.sin(i+3*t)+(rib?.048:0))
        p.push(reach*u-across*v,h,reach*v+across*u)
        uv.push(.5+.48*q,.016+.968*t)
        binding.push(phase,Math.round(219*a*t*(1-age)),0,3)
        const tone=(.54+.54*t+.24*age+.072*wave)*(rib?1.24:a===1?1.08:.98)
        c.push(tone*(.81+.4*age),tone,tone*(1.21-.45*age))
        if(k&&last!==undefined){
          const a=last+k,b=first+k
          index.push(a-1,a,b-1,a,b,b-1)
        }
      }
      last=first
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(c,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setAttribute('binding',new T.Uint8BufferAttribute(binding,4,true))
  shape.setIndex(index)
  shape.computeVertexNormals()
  return shape
}

let close,distant,green

// Keep neighbouring gardens together. The same planted stations carry
// both the ridged foliage within reach and the simpler distant heads.
export function brassicas(){
  const beds=new Map()
  function shoot(a,b,scale){
    const key=Math.floor(a/24)+Math.floor(b/24)*4096
    if(!beds.has(key))beds.set(key,[])
    beds.get(key).push({a,b,scale})
  }
  function finish(){
    const frame=new T.Matrix4(),tint=new T.Color(),size=new T.Vector3()
    for(const plants of beds.values()){
      const count=plants.length
      const mesh=new T.InstancedMesh(distant??=cabbage(false),green??=blade(),count)
      plants.forEach(({a,b,scale},i)=>{
        const rand=random(treeSeed(a,b))
        frame.makeRotationY(rand()*Math.PI*2)
        frame.scale(size.set(scale,scale*(.83+.41*rand()),scale))
        frame.setPosition(a,heightAt(...world(a,b)),b)
        mesh.setMatrixAt(i,frame)
        mesh.setColorAt(i,tint.setHex(rand()<.65?0x839f56:0x87a575).multiplyScalar(.87+.29*rand()))
      })
      mesh.userData={field:true,level:true,nearShape:close??=cabbage(true),nearRange:14,
        levels:[{range:81,count}],collection:{kitchen:true}}
      mesh.receiveShadow=mesh.castShadow=true
      mesh.computeBoundingSphere()
      mesh.boundingSphere.radius+=.15
      addAtLevel(mesh)
    }
  }
  return {shoot,finish}
}
