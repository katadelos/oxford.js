import * as T from 'three'
import {isConifer} from './season.js'

// A field cluster can span a metre or more. Lay out several sprays of
// small blades along forks instead of enlarging the individual leaves.
// Keep one shared cutout per species through all three distances.
export function fieldSpray(blade,seed,species){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const narrow=species==='willow'||species==='pollard'
  const needles=isConifer(species)
  const open=species==='ash'||species==='birch'
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  const size=256
  canvas.width=canvas.height=size
  const palmate=species==='plane'||species==='maple'||species==='chestnut'
  const ratio=narrow?.31:open?.54:needles?.89:palmate?1:.71
  g.scale(size/192,size/192)
  g.translate(96,96)
  g.strokeStyle='#978777'
  g.lineWidth=1.1
  const forks=narrow?9:open?6:8
  for(let i=0;i<forks;i++){
    g.save()
    g.rotate(i*2.4+rand()*.37)
    const reach=53+rand()*24,bend=rand()*25-12
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(bend,-.5*reach,0,-reach);g.stroke()
    // Leave open slots between the side shoots. A solid centre here
    // reads as a single enormous leaf looking up into a standard.
    const laterals=needles?7:5
    for(let k=0;k<laterals;k++){
      g.save()
      const t=(k+1.1)/(laterals+.5)
      g.translate(2*t*(1-t)*bend,-t*reach)
      g.rotate((.58+rand()*.71)*(k%2?1:-1)*(1-.39*t))
      const length=(.81+rand()*.45)*(36-16*t)
      g.beginPath();g.moveTo(0,0);g.lineTo(0,-length);g.stroke()
      const count=narrow?9:needles?7:6
      for(let j=0;j<count;j++){
        g.save()
        g.translate(0,-length*(.18+.82*j/(count-1)))
        g.rotate((j%2?1:-1)*(.44+rand()*.91))
        const tile=Math.floor(rand()*4)
        const h=(narrow?16:needles?21:palmate?16:12)*(.66+.59*rand()),w=ratio*h
        g.drawImage(blade.image,tile%2*512,(tile>>1)*512,512,512,-w*.5,-h,w,h)
        g.restore()
      }
      g.restore()
    }
    g.restore()
  }
  return sprayMap(g)
}

export function sprayMap(g){
  const size=g.canvas.width
  // R stores blade reflectance. Fill the transparent texels too so a
  // filtered edge against bright sky has no dark fringe.
  const {data}=g.getImageData(0,0,size,size)
  for(let i=0;i<data.length;i+=4){
    const tone=data[i+3]?Math.max(97,194+(data[i]-191)*1.63):201
    // Pale, warm leaf tips over a quieter blue-green interior. Retain
    // the markings of the blade atlas in both halves of each leaflet.
    const warmth=(tone-194)*.25
    data[i]=tone+warmth
    data[i+1]=tone
    data[i+2]=tone-warmth*1.8
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),size,size)
  map.flipY=true
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

// Quercus robur. Draw both sides independently, from the tiny ears at
// the short stalk to the terminal lobe. Veins end inside the lobes.
// Linear R = reflectance, G = transmission, B = wax highlight, A = coverage.
export function oakOutline(g,rand,i){
  g.lineTo(0,46)
  g.stroke()
  const veins=[]
  for(const sign of [-1,1]){
    g.save()
    g.scale(sign,1)
    g.beginPath()
    g.moveTo(-1,37)
    g.bezierCurveTo(17,35,48,5,64,22)
    g.quadraticCurveTo(84,42,71,62)
    let previous=62
    const count=4+(i%2)
    for(let j=0;j<count;j++){
      const y=75+(j+.48)*343/count+rand()*15+sign*7
      const reach=149+59*Math.sin((j+.25)/count*2.56)+rand()*22
      const end=y+24+rand()*10
      const sinus=.41+.21*Math.sin(2.34*j+3.7*i+sign)
      g.bezierCurveTo(reach*.35,previous-4,reach-9,y-58,reach,y-14)
      g.bezierCurveTo(reach+10,y+28,reach*.69,y+48,reach*sinus,end)
      veins.push([sign*(reach-14),y-7,previous-17])
      previous=end
    }
    g.bezierCurveTo(52,420,131,489,-1,494)
    g.closePath()
    const pigment=g.createLinearGradient(0,0,220,0)
    pigment.addColorStop(0,sign===1?'#b5a26f':'#ac9861')
    pigment.addColorStop(.65,'#cebd90')
    pigment.addColorStop(1,'#edf3bd')
    g.fillStyle=pigment
    g.fill()
    g.restore()
  }
  return veins
}

export function leafAtlas(rand,outline){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  canvas.width=canvas.height=1024
  for(let i=0;i<4;i++){
    g.save()
    g.translate(256+512*(i%2),508+512*Math.floor(i/2))
    g.scale(1,-1)
    g.strokeStyle='rgb(235,50,58)'
    g.lineWidth=9
    g.beginPath()
    g.moveTo(0,0)
    const veins=outline(g,rand,i)
    g.globalCompositeOperation='source-atop'
    for(const [x,y,base] of veins){
      const control=y-26
      g.beginPath()
      g.moveTo(0,base-2.8)
      g.quadraticCurveTo(.39*x,control-2,x,y)
      g.quadraticCurveTo(.39*x,control+2,0,base+2.8)
      g.fillStyle='#f45123'
      g.fill()
      for(let k=1;k<=7;k++){
        const t=k/9,s=1-t
        const u=x*(.78*s*t+t*t),v=s*s*base+2*s*t*control+t*t*y
        for(const side of [-1,1]){
          g.beginPath()
          g.moveTo(u,v)
          g.quadraticCurveTo(u+4*Math.sign(x),v+side*14,u+Math.sign(x)*(15+7*Math.sin(k)),v+side*32)
          g.strokeStyle='#ef884ab0'
          g.lineWidth=1.65
          g.stroke()
        }
      }
    }
    g.beginPath()
    g.moveTo(-6,31);g.lineTo(0,477);g.lineTo(6,31)
    g.fillStyle='#ff3714'
    g.fill()
    // Mottling in the lamina. Keep the alpha coverage unchanged.
    for(let k=0;k<5600;k++){
      const radius=1+(k%6)
      g.fillStyle=k%2?'#50621b2a':'#efd19b2a'
      g.beginPath()
      g.arc(232*Math.sin(k*5.71+i),250+235*Math.sin(k*23.48),radius,0,Math.PI*2)
      g.fill()
    }
    g.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.userData.leafOptics=true
  return map
}

// Keep the midrib attached to the shoot. Two curved halves with a
// shallow fold and a drooping tip catch different parts of the sky.
export function leafShoot(rand,len,count,dimensions,pinnate=false){
  const p=[],uv=[],tint=[],indices=[],arms=[]
  for(let j=0;j<count;j++){
    const az=pinnate?Math.PI*j+.09*rand():j*2.4+.46*rand()
    const [length,width]=dimensions(rand)
    const terminal=pinnate&&j===count-1
    const slope=pinnate?.28+.29*rand():.04+rand()*.86
    const axis=terminal?new T.Vector3(0,1,0):new T.Vector3(Math.cos(az),slope,Math.sin(az)).normalize()
    const right=new T.Vector3(-Math.sin(az),0,Math.cos(az)).applyAxisAngle(axis,rand()*1.3-.65)
    const normal=right.clone().cross(axis)
    const root=pinnate?len*(.18+.82*Math.floor(j/2)/((count-1)/2)):len*(.05+.94*(1-(1-j/count)**1.44))
    // The two sides of a midrib catch the sky at different angles. A
    // blade opens at the shoulder, then rolls and sags towards its tip.
    // Keep the same random sequence for the growth and reduction passes.
    const value=.82+.29*rand(),tile=j%4
    const twist=.23*Math.sin(az*1.7+tile),cup=.13+.057*Math.cos(az*3)
    const fall=.21+.095*Math.cos(az*1.4)
    for(const t of [0,.54,1])for(const side of [-1,0,1]){
      const v=axis.clone().multiplyScalar(length*t).addScaledVector(right,side*width*.5)
      const roll=cup*Math.abs(side)+twist*side*(t-.28)
      v.addScaledVector(normal,width*roll-length*fall*t*t)
      arms.push(v.x,v.y,v.z)
      v.y+=root
      p.push(...v)
      const light=value*(.85+.19*t+.12*roll)
      tint.push(light*(.89+.18*t),light,light*(1.13-.16*t))
      uv.push((tile%2+.5+.49*side)/2,(1-Math.floor(tile/2)+t)/2)
      if(t&&side!==-1){
        const k=p.length/3-1
        indices.push(k-4,k-3,k,k-4,k,k-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.userData.blade=true
  for(const [name,data] of Object.entries({position:p,uv,color:tint,twigOffset:arms}))
    g.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// From below a high crown the fold is smaller than a screen pixel.
// Retain the four corners of each 3 × 3 blade, including their original
// normals, texture coordinates and offsets from the moving petiole.
export function flatShoot(shoot){
  const g=new T.BufferGeometry(),indices=[]
  g.userData.blade=true
  for(const [name,attr] of Object.entries(shoot.attributes))g.setAttribute(name,attr)
  for(let i=0;i<shoot.attributes.position.count;i+=9)indices.push(i,i+2,i+8,i,i+8,i+6)
  g.setIndex(indices)
  return g
}
