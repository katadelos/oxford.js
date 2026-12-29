import * as T from 'three'

// Drawn glass takes a little sky colour at the top, green at the edge
// of the rebate. Keep the centre clear enough to read the opposite side
// through several sheets, especially the guard's lookout and partitions.
function glazing(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const g=canvas.getContext('2d')
  const wash=g.createLinearGradient(0,0,0,128)
  wash.addColorStop(0,'#e6f0f4ea')
  wash.addColorStop(.36,'#cadfeab1')
  wash.addColorStop(.69,'#98b2bb81')
  wash.addColorStop(1,'#668985a1')
  g.fillStyle=wash;g.fillRect(0,0,128,128)
  for(const [border,tint] of [[3,'#346768b4'],[6,'#ecf6ebb4']]){
    g.strokeStyle=tint;g.lineWidth=1
    g.strokeRect(border,border,128-2*border,128-2*border)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const fabric=new T.MeshBasicMaterial({map,transparent:true,opacity:.167,depthWrite:false})
  return {fabric,tint:'#ffffff'}
}
export const coachGlass=glazing()

// Cabinet panels are cut from consecutive leaves. Ripple a succession
// of fine dark growth lines through the wider, lighter grain, keeping
// the texture out of the paint, relief beads and brasswork.
function veneer(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=384
  const g=canvas.getContext('2d')
  g.fillStyle='#fcfaf7'
  g.fillRect(0,0,384,384)
  for(let i=-18;i<407;i++){
    const density=.12+.06*Math.sin(.21*i)+.05*Math.cos(1.44*i)+.04*Math.cos(i*9.159)
    g.globalAlpha=density
    g.lineWidth=.41+.29*(1+Math.cos(i*3.691))
    g.strokeStyle=i%3?'#6a4027':'#b08668'
    g.beginPath()
    for(let j=0;j<=384;j+=6){
      const bend=Math.sin(.009*j+i*.043)+.44*Math.cos(i*.133-.033*j)
      const figure=11*Math.exp(-(((j-235)/63)**2)) * Math.sin(i*.063)
      g.lineTo(i+2*bend+figure+.49*Math.cos(j*.268+i*.901),j)
    }
    g.stroke()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshLambertMaterial({map})
}
const fabric=veneer()
export const mahogany={fabric,tint:'#864929'},figuredOak={fabric,tint:'#b77341'},
  sycamore={fabric,tint:'#ebc88d'},burrWalnut={fabric,tint:'#552e1e'}

// Keep custom profiles on the same workshop instances as the timbers
// and trim. The stock shape occupies a unit box and carries its own UVs,
// so the coloured folds and worn edges survive on both renderers.
const shapes=new Map()
function profiled(key,paint,make){
  const name=key+'/'+(paint.fabric?.id??paint)+'/'+(paint.tint??'')
  if(!shapes.has(name)){
    const fabric=new T.MeshLambertMaterial({map:paint.fabric?.map??null,vertexColors:true})
    fabric.coachProfile=make()
    shapes.set(name,{fabric,tint:paint.tint??paint})
  }
  return shapes.get(name)
}

const {clamp,smoothstep}=T.MathUtils
const pi=Math.PI,sq=x=>x*x
function softBox(w,h,d,nx,ny,nz,radius,draw){
  const shape=new T.BoxGeometry(1,1,1,nx,ny,nz)
  const {position:p,normal,uv}=shape.attributes,colour=[]
  const v=new T.Vector3(),core=new T.Vector3()
  // Hold rows close to the seams so the piping enters the round,
  // instead of ending at the last vertex of a flat face.
  function sample(t,n,length){
    const u=Math.abs(t)*n
    const inset=Math.min(.49,radius/length)
    const s=u<=n*.5-2?t*(1-2*inset)/(1-4/n):
      Math.sign(t)*(.5-inset*(n*.5-u)*.5)
    return s*length
  }
  for(let i=0;i<p.count;i++){
    const x=sample(p.getX(i),nx,w),y=sample(p.getY(i),ny,h),z=sample(p.getZ(i),nz,d)
    const a=w/2-radius,b=h/2-radius,c=d/2-radius
    core.set(clamp(x,-a,a),clamp(y,-b,b),clamp(z,-c,c))
    v.set(x,y,z).sub(core).normalize().multiplyScalar(radius).add(core)
    const tone=draw(v,x,y,z)
    if(normal.getX(i))uv.setXY(i,.5-Math.sign(normal.getX(i))*z/d,.5+y/h)
    else if(normal.getY(i))uv.setXY(i,.5+x/w,.5-Math.sign(normal.getY(i))*z/d)
    else uv.setXY(i,.5+Math.sign(normal.getZ(i))*x/w,.5+y/h)
    p.setXYZ(i,v.x/w,v.y/h,v.z/d)
    colour.push(tone,tone,tone)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  shape.computeVertexNormals()
  return shape
}

// A fine pebble on the top grain catches the light at the raised welt.
// Slightly lighter along each rebated edge where passengers slide past.
function hide(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d'),pixels=g.createImageData(256,256)
  let seed=3163
  for(let i=0;i<pixels.data.length;i+=4){
    seed=Math.imul(1664525,seed)+1013904223|0
    const value=222+(seed>>>27)
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value
    pixels.data[i+3]=255
  }
  g.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(2,2)
  return {fabric:new T.MeshLambertMaterial({map}),tint:'#3b5c72'}
}
export const morocco=hide()

export function cushion(w,h,d,paint,back=false){
  const buttoned=paint===morocco&&back
  return profiled('cushion/'+[w,h,d,back],paint,()=>{
    const radius=Math.min(.061,h*.44,d*.448)
    const nx=buttoned?44:26,ny=back?(buttoned?40:16):8,nz=back?8:14
    return softBox(w,h,d,nx,ny,nz,radius,(v,x,y,z)=>{
      const u=2*x/w,t=back?2*y/h:2*z/d
      const free=Math.sqrt(Math.max(0,(1-u*u)*(1-t*t)))
      const surface=back?2*v.z/d:2*v.y/h
      const face=smoothstep(Math.abs(surface),.45,1)
      const edge=Math.min(w*(1-Math.abs(u)),(back?h:d)*(1-Math.abs(t)))*.5
      const seam=Math.exp(-sq((edge-.051)/.012))
      let rise=.014*free-.004*seam,shade=.79+.17*free-.18*seam
      if(buttoned){
        // Creases meet on alternate intersections. The whole leather
        // skin rolls into each button, then lifts between diagonals.
        const a=pi*x/.122,b=pi*y/.116
        const tuft=Math.cos(a)*Math.cos(b)
        const fold=Math.abs(Math.sin(a+b)*Math.sin(a-b))
        const pull=Math.max(0,tuft)**5,loft=Math.sqrt(fold)
        const cover=smoothstep(edge,0,.058)
        rise+=cover*(.014*loft-.036*pull)
        shade+=cover*(.17*loft-.49*pull)
      }else{
        const stripes=Math.cos(2*pi*x/(back?.126:.158))
        rise+=free*(.0033*stripes-.009*Math.exp(-sq(t/.41)))
        shade+=.029*stripes+.04*Math.cos(t*5.7)
      }
      const lift=Math.sign(surface)*rise*face
      if(back)v.z+=lift
      else v.y+=lift
      return Math.max(.19,shade)*(.76+.24*face)
    })
  })
}

// Fixed textile grain, with alternately lifted warp ends and a softer,
// less regular weft. Shade the dyed fibre, leaving the actual folds
// and the shadows of the deep seams to the surface.
export function woven(canvas){
  const {width:w,height:h}=canvas,g=canvas.getContext('2d')
  const pixels=g.getImageData(0,0,w,h),p=pixels.data
  let seed=1912
  for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){
    seed=Math.imul(1664525,seed)+1013904223|0
    const v=((k+(j>>1))&3)<2,shade=(v?1.06:.86)+(seed>>>25)*.002-.11
    for(let c=i;c<i+3;c++)p[c]=p[c]*shade+(seed>>>29)
  }
  g.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return {fabric:new T.MeshLambertMaterial({map}),tint:'#ffffff'}
}

function headCloth(){
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=256
  const g=canvas.getContext('2d')
  g.fillStyle='#fff4df'
  g.fillRect(0,0,384,256)
  for(let j=0;j<3;j++){
    g.fillStyle=j===1?'#bcad92':'#6c7a80'
    g.fillRect(9,217+j*6,366,2)
  }
  g.fillStyle='#baa887'
  for(let i=0;i<30;i++){
    const x=i*12+18
    g.fillRect(x,237,4,4)
    g.fillRect(x+4,241,4,4)
    g.fillRect(x-4,241,4,4)
  }
  return woven(canvas)
}
const cotton=headCloth()
export function antimacassar(){
  const cover=profiled('linen',cotton,()=>{
    const shape=new T.PlaneGeometry(1,1,60,20)
    const {position:p}=shape.attributes,tones=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),u=.5-p.getY(i)
      const turn=pi/2*clamp(u/.325,0,1),fold=Math.sin(x*22*pi+.86*u)
      const hem=smoothstep(u,.89,1)
      const y=.5-.27*(1-Math.cos(turn))-.98*Math.max(0,u-.325)-.036*hem*Math.cos(30*pi*x)
      const z=-.5+.9*Math.sin(turn)+.023*fold+.033*Math.cos(x*10)*hem
      p.setXYZ(i,x*(.95+.05*u),y,z)
      const tone=.96+fold*.057-.15*hem
      tones.push(tone,tone,tone)
    }
    shape.computeVertexNormals()
    shape.setAttribute('color',new T.Float32BufferAttribute(tones,3))
    return shape
  })
  cover.fabric.side=T.DoubleSide
  return cover
}

// Centre the draw at a brass hook half way down the light. The folds
// converge into that tie then flare towards the sill.
function damask(){
  const canvas=document.createElement('canvas')
  canvas.width=192;canvas.height=384
  const g=canvas.getContext('2d')
  g.fillStyle='#3d5d69';g.fillRect(0,0,192,384)
  for(let i=-1;i<5;i++)for(let j=-1;j<8;j++){
    const x=i*48+(j&1)*24,y=j*48+24
    g.strokeStyle='#67838a';g.lineWidth=1.5
    for(const k of [-1,1]){
      g.beginPath();g.moveTo(x,y-18)
      g.bezierCurveTo(x+14*k,y-6,x+14*k,y+6,x,y+18)
      g.bezierCurveTo(x+8*k,y+4,x+8*k,y-4,x,y-18)
      g.stroke()
    }
  }
  return woven(canvas)
}
const drapes=damask()
export function curtain(k){
  const panel=profiled('curtain/'+k,drapes,()=>{
    const shape=new T.PlaneGeometry(1,1,52,28)
    const {position:p}=shape.attributes,tones=[]
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),t=.5-v
      const tie=Math.exp(-sq((v+.042)/.196))
      const wave=Math.cos(u*13*pi+Math.cos(t*6.4)*.56)
      const x=wave*(.391-.271*tie)-.075*tie
      const z=u*(1-.483*tie-.1*t)+k*.174*tie
      const y=v+.006*wave-.011*Math.sin(3*pi*u)*t
      p.setXYZ(i,x,y,z)
      const tone=.754-.254*wave-.19*tie
      tones.push(tone,tone,tone)
    }
    shape.computeVertexNormals()
    shape.setAttribute('color',new T.Float32BufferAttribute(tones,3))
    return shape
  })
  panel.fabric.side=T.DoubleSide
  return panel
}

// One shallow bow through door, waist, bolection and foot. The 61 mm
// return is inferred. Preserve the straight window posts and door axes.
export const inset=y=>.061*sq(clamp((1.96-y)/.8,0,1))
export function lower(f,k,x,y,z,w,h,d,paint){
  const centre=inset(y),edge=Math.min(w*.2,.006)
  const shape=profiled('bow/'+[k,y,w,h],paint,()=>{
    const g=new T.BoxGeometry(1,1,1,1,12,3)
    const {position:p,normal,uv}=g.attributes,tones=[]
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),s=p.getZ(i)
      const v1=Math.abs(v)>.4&&Math.abs(v)<.5?Math.sign(v)*(.5-edge/h):v
      const s1=Math.abs(s)<.5?s*2.88:s
      const trim=Math.abs(v)===.5||Math.abs(s)===.5
      const a=u*(trim?1-2*edge/w:1)
      p.setXYZ(i,a+k*(centre-inset(y+v1*h))/w,v1,s1)
      if(normal.getX(i))uv.setXY(i,.5-s1*normal.getX(i),.5+v1)
      const strength=(trim?.74:1)*(.8+.2*smoothstep(v,-.46,-.12))*(1-.12*smoothstep(v,.34,.5))
      tones.push(strength,strength,strength)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
    g.computeVertexNormals()
    return g
  })
  f.box(k*(x-centre),y,z,w,h,d,shape)
}

// A weathered canvas cover. Dirt collects along the projecting seam and
// immediately round the lamp openings. On the top arc the warm grey
// of the smoke lies in the direction of travel.
function canvasRoof(crown){
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=1024
  const g=canvas.getContext('2d')
  g.fillStyle='#eceae4';g.fillRect(0,0,256,1024)
  for(let x=0;x<256;x++){
    g.fillStyle='rgba(68,58,52,'+(.06+.043*Math.sin(26*x)+.041*Math.cos(.23*x))+')'
    g.fillRect(x,0,1,1024)
  }
  for(let i=0;i<=8;i++){
    const y=i*128
    g.fillStyle='#938c80';g.fillRect(0,y,256,2)
    g.fillStyle='#fbf9f1';g.fillRect(0,y+2,256,1)
    if(!crown)continue
    const stain=g.createRadialGradient(145,y+64,3,145,y+64,47)
    stain.addColorStop(0,'#3b3837c0')
    stain.addColorStop(1,'#6c635300')
    g.fillStyle=stain;g.fillRect(0,y,256,128)
  }
  return woven(canvas)
}
const crown=canvasRoof(true),wing=canvasRoof(false)

// The clerestory has a shallow crown over the raised lights and two
// steeper curved wings. Carry the radius through the head lining.
export function roofSkin(k,paint,lining=false){
  const plane=lining?paint:{fabric:(k?wing:crown).fabric,tint:paint}
  return profiled('roof/'+k+'/'+lining+'/'+paint,plane,()=>{
    const shape=new T.BoxGeometry(1,1,1,20,1,1)
    const {position:p}=shape.attributes,tones=[]
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)
      const y=k?-.157*k*u-.088*u*u:-.083*4*u*u
      p.setY(i,p.getY(i)+y/(lining?.051:.077))
      const tint=1-(lining?.35:.17)*Math.pow(2*Math.abs(u),3)
      tones.push(tint,tint,tint)
    }
    shape.setAttribute('color',new T.Float32BufferAttribute(tones,3))
    shape.computeVertexNormals()
    return shape
  })
}

// Fibre follows the length of the tread. A separate short board below
// each door has its ridges scuffed pale by boots near the step edge.
function floorboard(worn){
  const canvas=document.createElement('canvas')
  canvas.width=128;canvas.height=768
  const g=canvas.getContext('2d')
  g.fillStyle=worn?'#84725d':'#644936'
  g.fillRect(0,0,128,768)
  for(let i=0;i<190;i++){
    g.beginPath()
    const x=i*.681
    g.moveTo(x,0)
    g.bezierCurveTo(x+Math.cos(i*.34)*3,184,x-Math.sin(i*.71)*4,571,x,768)
    g.lineWidth=.25+(i%7)*.146
    g.strokeStyle=i%5<2?'#dbb68939':'#301d1371'
    g.stroke()
  }
  if(worn){
    const wear=g.createRadialGradient(94,388,23,94,388,361)
    wear.addColorStop(0,'#e4caa45c')
    wear.addColorStop(1,'#d8b78700')
    g.fillStyle=wear;g.fillRect(0,0,128,768)
    for(let i=0;i<245;i++){
      const x=i*13%126,y=82+i*41%608
      g.fillStyle=i%3?'#3e352037':'#e7dfba54'
      g.fillRect(x,y,1,i%35)
    }
  }
  for(const x of [0,126]){
    g.fillStyle='#251b12ac';g.fillRect(x,0,2,768)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return {fabric:new T.MeshLambertMaterial({map}),tint:'#ffffff'}
}
export const deck=floorboard(false),tread=floorboard(true)
