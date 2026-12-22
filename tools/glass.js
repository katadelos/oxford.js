import * as T from 'three'
import {posedBody} from '../src/activity/people/posedBody.js'
import {sculpt} from '../src/activity/people/wardrobe.js'

import {glassPaint,surfaces} from './glassPaint.js'
import {chamber} from './glassChamber.js'

const group=location.search==='?chamber'
const scale=group?2:1,W=group?900*scale:480,H=group?840*scale:1200
const [pose,lines,glass]=Array.from(document.querySelectorAll('canvas'),canvas=>{
  canvas.width=W
  canvas.height=H
  return canvas.getContext('2d',{willReadFrequently:true})
})
const form=document.querySelector('form'),save=document.querySelector('#save')
const status=document.querySelector('#status')
const colours={skin:'#ffd6a1',ink:'#482527',ruby:'#f62245',blue:'#357afa',green:'#11d49e',
  gold:'#ffbc26',ivory:'#fff6ce',teal:'#32deef',wine:'#a81441',
  night:'#191532',timber:'#884337',brick:'#ce684c',honey:'#ffda91',rose:'#ffb7aa',
  leaf:'#89be54',lime:'#dbee79',jade:'#139553',umber:'#6a362b',plum:'#d7b4b5',porcelain:'#ffdedb',silk:'#ead4a9'}
const dyes=Object.keys(colours)

function abbess(yaw,y,cloak){
  const parts=posedBody(true,[[-.26,1.21,.24],[.167,y,.29]],yaw,0)
  for(const part of parts){
    const j=Math.abs(part.joint)
    if(j===1)part.dye=part.dye==='top'?cloak:'skin'
    else if(part.dye!=='skin')part.dye='ink'
  }
  const {joint,loft,line,oval,finish}=sculpt(0)
  const robe=cloak==='blue'?'green':'blue'
  // Pleats and embroidery follow the same taper from hem to throat.
  function pleat(p,t,j){
    const r=.016*Math.sin(11*t+j*.24)
    p[0]+=r*Math.sin(t)
    p[2]+=r*Math.cos(t)
  }
  joint(0,robe)
  loft([[.04,.265,.165],[.12,.25,.163],[.72,.165,.14],[1.09,.145,.124],
    [1.31,.192,.128],[1.37,.185,.116],[1.439,.066,.065]],'white',110,pleat)
  joint(0,'gold')
  loft([[.038,.268,.169],[.068,.264,.17]],'white',110,pleat)
  const edge=y=>.18-.05*(y-.075)/.535
  for(const k of [-1,1]){
    joint(0,cloak)
    loft([[.07,.084,.142,-.026,k*.216],[.45,.076,.145,-.024,k*.181],
      [.88,.06,.15,0,k*.155],[1.24,.087,.146,0,k*.121],
      [1.353,.109,.117,0,k*.109],[1.43,.036,.079,0,k*.058]],'white',64,pleat)
    joint(0,'gold')
    line('white',.01,[[k*.18,.075,.179],[k*.13,.61,.179],[k*.12,.87,.175],
      [k*.08,1.26,.161],[k*.03,1.387,.123]],0,8,32)
  }
  for(let i=0;i<4;i++){
    const y=.18+.136*i
    line('white',.006,[[-edge(y+.094),y+.094,.179],[-.058,y+.017,.188],
      [.01,y,.194],[edge(y+.077),y+.077,.179]],0,6,24)
  }
  joint(0,'ivory')
  loft([[1.27,.045,.025,.145],[1.38,.15,.13,.02],[1.49,.089,.088,.025],
    [1.54,.079,.076,.017]],'white',48)
  loft([[1.31,.208,.077,-.063],[1.47,.135,.109,-.031],[1.607,.109,.117,.01],
    [1.69,.079,.099,.017],[1.727,.009,.012,.013]],'white',48)
  joint(0,'gold')
  oval('white',0,1.307,.171,.038,.038,.017)
  line('white',.014,[[-.26,.037,.24],[-.26,1.53,.24]])
  const curl=Array.from({length:42},(_,i)=>{
    const t=i*.145,r=.082-.0014*i
    return [-.178-r*Math.cos(t),1.53+r*Math.sin(t),.24]
  })
  line('white',.012,curl,0,8,60)
  for(const h of [1.4,1.44])oval('white',-.26,h,.24,.025,.014,.025)
  // The binding sits behind the gripping hand.
  for(const [dye,z,w,h] of [['gold',.242,.111,.144],['wine',.26,.098,.131]]){
    joint(0,dye)
    loft([[y-h,w,.014,z,.066],[y+h,w,.014,z,.066]],'white',32)
  }
  joint(0,'gold')
  line('white',.009,[[.066,y-.084,.28],[.066,y+.085,.28]])
  line('white',.009,[[.018,y+.03,.28],[.114,y+.03,.28]])
  return parts.concat(finish(()=>{}))
}

// One orthographic exposure. Pack the dye, diffuse shading and depth
// separately so a shadow can be painted without becoming a lead seam.
let renderer
const camera=new T.OrthographicCamera(-.5,.5,2.28,-.22,.1,5)
if(group){
  camera.left=0
  camera.right=W/scale
  camera.top=0
  camera.bottom=-H/scale
  camera.far=2000
  camera.updateProjectionMatrix()
}
camera.position.z=group?1000:2
function expose(parts){
  if(!renderer){
    renderer=new T.WebGLRenderer({alpha:true})
    renderer.setSize(W,H)
  }
  const scene=new T.Scene()
  for(const {geometry,dye,local,surface='plain',expression=[0,0,0]} of parts){
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',geometry.attributes.position)
    if(geometry.attributes.color)mesh.setAttribute('color',geometry.attributes.color)
    mesh.setAttribute('rest',local??geometry.attributes.position)
    mesh.setIndex(geometry.index)
    mesh.computeVertexNormals()
    const face=surface==='face'
    const pigment=face?'porcelain':surface==='brocade' && dye==='honey'?'silk':dye
    const material=new T.ShaderMaterial({
      side:T.DoubleSide,
      uniforms:{id:{value:(1+dyes.indexOf(pigment))/255},surface:{value:surfaces.indexOf(surface)},
        expression:{value:new T.Vector3(...expression)}},
      defaultAttributeValues:{color:[1,1,1]},
      vertexShader:`attribute vec3 color;
        attribute vec3 rest;
        varying vec3 local;
        varying float stain;
        varying vec3 n;
        void main(){
          local=rest;
          n=normalMatrix*normal;
          stain=smoothstep(.022,.23,color.g);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`${glassPaint}
        varying vec3 n;
        varying float stain;
        uniform float id;
        void main(){
          vec3 v=normalize(n);
          if(v.z<0.) v=-v;
          float shade=.54+.44*dot(v,vec3(-.65,.45,.61));
          if(id<1.5/255.) shade*=stain;
          gl_FragColor=vec4(id,shade,gl_FragCoord.z,1.-density());
        }`
    })
    scene.add(new T.Mesh(mesh,material))
  }
  renderer.render(scene,camera)
  const gl=renderer.getContext(),pixels=new Uint8Array(W*H*4)
  gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  for(const mesh of scene.children){
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
  return pixels
}

const lead='#151020'
function surround(g,outline,width){
  g.clearRect(0,0,W,H)
  g.save()
  const arch=new Path2D('M5 1195 V320 Q5 130 240 6 Q475 130 475 320 V1195 Z')
  g.clip(arch)
  g.lineJoin='round'
  g.strokeStyle=lead
  function fill(p,c,w=width){
    g.fillStyle=outline?'#f6ebcf':c
    g.fill(p)
    g.lineWidth=w
    g.stroke(p)
  }
  function disc(x,y,r,c){
    const p=new Path2D()
    p.arc(x,y,r,0,Math.PI*2)
    fill(p,c)
  }
  function diamond(x,y,w,h,c){
    fill(new Path2D(`M${x-w} ${y}l${w} ${-h}l${w} ${h}l${-w} ${h}Z`),c)
  }
  const {ivory,gold,ruby,teal}=colours
  for(let j=0;j<27;j++)for(let i=0;i<6;i++){
    const x=i*96+(j%2)*48,y=j*48
    diamond(x,y,48,48,['#1849bb','#4224a0','#1156cc','#0f3086','#245ce6'][(i*3+j*j+i*j)%5])
    if((i+j)%3===0)diamond(x,y,10,16,teal)
  }
  for(const [w,c] of [[91,ivory],[72,gold],[55,'#9e0b34'],[13,gold]]){
    g.strokeStyle=lead
    g.lineWidth=w+2*width
    g.stroke(arch)
    g.lineWidth=w
    g.strokeStyle=outline?'#f6ebcf':c
    g.stroke(arch)
    g.strokeStyle=lead
  }
  for(const k of [-1,1])for(let i=0;i<19;i++){
    const x=240+k*215,y=319+46*i
    diamond(x,y,15,23,i%2?teal:ivory)
    disc(x,y,6,ruby)
  }
  // A wheel of alternating flashed pieces above the nimbus.
  function wheel(y,r,n,a,b){
    disc(240,y,r+8,ivory)
    g.save()
    g.translate(240,y)
    for(let i=0;i<n;i++){
      g.rotate(Math.PI*2/n)
      const p=new Path2D()
      p.moveTo(0,0)
      p.arc(0,0,r,0,Math.PI*2/n)
      p.closePath()
      fill(p,i%2?a:b)
    }
    g.restore()
  }
  wheel(139,59,12,ruby,teal)
  disc(240,139,24,gold)
  diamond(240,139,12,18,ivory)
  wheel(335,116,32,gold,'#ff9123')
  disc(240,335,91,gold)
  disc(240,335,82,'#ffe784')
  for(let i=0;i<20;i++){
    const t=i*Math.PI/10
    disc(240+103*Math.cos(t),335+103*Math.sin(t),4,ivory)
  }
  fill(new Path2D('M62 1111L105 1068H375L418 1111Z'),gold)
  fill(new Path2D('M48 1104H432V1161H48Z'),ivory)
  g.font='bold 32px Georgia,serif'
  g.textAlign='center'
  g.fillStyle=lead
  g.fillText('S · FRIDESWIDE',240,1144)
  g.restore()
}

const palette=dyes.map(d=>new T.Color(colours[d]).convertLinearToSRGB().toArray().map(v=>255*v))
function develop(pixels,width){
  if(group){
    for(const g of [lines,glass]){
      g.fillStyle=lead
      g.fillRect(0,0,W,H)
    }
  }else{
    surround(lines,true,width)
    surround(glass,false,width)
  }
  pose.fillStyle='#273238'
  pose.fillRect(0,0,W,H)
  const images=[pose,lines,glass].map(g=>g.getImageData(0,0,W,H))
  const [clay,ink,lit]=images.map(image=>image.data)
  const faceId=dyes.indexOf('porcelain')+1,hairId=dyes.indexOf('umber')+1
  const radius=Math.ceil(width*scale/2)
  const offsets=[-4,4,-4*W,4*W],clayColour=[245,226,193],paper=[248,234,206]
  const brown=[82,32,33],black=[24,10,24]
  let seed=42
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=4*(y*W+x),p=4*((H-1-y)*W+x),id=pixels[p]
    if(id){
      const shade=pixels[p+1]/255
      const face=id===faceId,flesh=id===1||face
      const density=1-pixels[p+3]/255
      let seam=0,crease=false
      for(const d of offsets){
        for(let r=1;r<=radius;r++){
          if(pixels[p+d*r]!==id)seam=Math.max(seam,Math.min(1,1+width*scale/2-r))
        }
        if(Math.abs(pixels[p+d+2]-pixels[p+2])>4)crease=true
      }
      let tone=flesh ? .12+.97*shade : crease ? .44 : .47+.18*Math.round(shade*3)
      if(face)tone=.86+.16*shade
      else if(group&&id===hairId)tone=.45+.38*shade
      else if(group&&density>0)tone=.81+.24*shade
      const paint=T.MathUtils.lerp(tone,flesh ? .31 : .075,seam)
      const wash=face?brown:black
      for(let c=0;c<3;c++){
        clay[i+c]=clayColour[c]*(.2+.8*shade)*(group?1.21-pixels[p+2]/200:1)
        ink[i+c]=paper[c]*paint*(1-.88*density)
        lit[i+c]=T.MathUtils.lerp(palette[id-1][c]*paint,wash[c],density)
      }
    }
    if(!lit[i+3])continue
    // Seeded grain and broad ripples stay fixed as the figure moves.
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const ripple=Math.sin(.072*x+.04*y+2*Math.sin(.06*y))
    const light=.94+.08*ripple+.06*Math.cos(.13*y-.04*x)+.19*(seed/2**32-.5)
    for(let c=0;c<3;c++)lit[i+c]*=id===faceId ? .68+.32*light : light
  }
  for(const [i,g] of [pose,lines,glass].entries())g.putImageData(images[i],0,0)
}

if(group){
  document.body.classList.add('chamber')
  document.querySelector('h2').textContent='The death of St Frideswide'
  document.querySelector('aside p').innerHTML=`After Edward Burne-Jones, Christ Church Cathedral, Oxford. Bottom right of the <a href="https://entertablementabroad.com/2023/03/entertablement-abroad-christ-church-cathedral-oxford/">Latin Chapel window</a> · <a href="https://theoxfordsausage.com/of-saints-and-sanitary-ware-2/">Chamber detail</a>`
  const {turn,book,lead,cloak}=form.elements
  book.parentElement.firstChild.textContent='Attendant lean '
  cloak.parentElement.firstChild.textContent='Attendant gown '
  const label=document.createElement('label')
  label.innerHTML='Expression<select name="mood"><option value="watchful">Watchful</option><option value="grieving">Grieving</option><option value="closed">Eyes closed</option></select>'
  cloak.parentElement.after(label)
  cloak.add(new Option('Parchment','honey'))
  cloak.value='honey'
  book.min=15
  book.max=56
  book.value=37
  turn.value=9
  lead.value=4
  const detail=document.querySelector('dialog')
  const zoom=document.querySelector('#zoom')
  zoom.hidden=false
  zoom.onclick=()=>{
    detail.querySelector('img').src=glass.canvas.toDataURL()
    detail.showModal()
    detail.scrollTo((W-detail.clientWidth)/2,Math.max(0,H*.36-detail.clientHeight/2))
  }
  detail.querySelector('button').onclick=()=>detail.close()
  const link=document.querySelector('nav a')
  link.href='glass.html'
  link.textContent='Single figure study'
}

let lastPose,pixels
function render(){
  const {turn,book,lead,cloak}=form.elements
  for(const field of [turn,book,lead])
    field.previousElementSibling.value=field.value+({turn:'°',book:group?'°':' cm',lead:' px'})[field.name]
  const mood=form.elements.mood?.value
  const key=[turn.value,book.value,cloak.value,mood].join('/')
  if(key!==lastPose){
    const yaw=T.MathUtils.degToRad(+turn.value)
    pixels=expose(group?chamber(yaw,T.MathUtils.degToRad(+book.value),cloak.value,mood)
      :abbess(yaw,book.value/100,cloak.value))
    lastPose=key
  }
  develop(pixels,+lead.value)
  status.textContent=group?'1800 × 1680 px · Chamber study':'480 × 1200 px · Transparent outside the arch'
  save.disabled=false
}
let frame
form.oninput=()=>{
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(render)
}
save.onclick=()=>{
  const link=document.createElement('a')
  link.download=group?'frideswide-chamber.png':'frideswide.png'
  link.href=glass.canvas.toDataURL()
  link.click()
}
try{render()}catch(error){
  status.textContent=error.message
  throw error
}
