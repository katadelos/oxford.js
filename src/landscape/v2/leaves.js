import * as T from 'three'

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
    const value=.82+.29*rand(),tile=j%4
    for(const t of [0,.54,1])for(const side of [-1,0,1]){
      const v=axis.clone().multiplyScalar(length*t).addScaledVector(right,side*width*.5)
      v.addScaledVector(normal,.105*width*Math.abs(side)-.21*length*t*t)
      arms.push(v.x,v.y,v.z)
      v.y+=root
      p.push(...v)
      tint.push(value*(.91+.13*t),value,.88*value)
      uv.push((tile%2+.5+.49*side)/2,(1-Math.floor(tile/2)+t)/2)
      if(t&&side!==-1){
        const k=p.length/3-1
        indices.push(k-4,k-3,k,k-4,k,k-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data] of Object.entries({position:p,uv,color:tint,twigOffset:arms}))
    g.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
