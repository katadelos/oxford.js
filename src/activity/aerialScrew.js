import * as T from 'three'
import {workshop} from '../core/scene.js'

// Manuscript B, f.83v, via Museo Leonardiano, Vinci, model OA 00000006
// (1938). The linen, tapering rim, guys, mast and circular stage follow
// the reconstruction. Scale, bearings and single-pilot controls are imagined.
const oak=0x90532b,walnut=0x582f1d,ash=0xc18a4b,brass=0xd59842,iron=0x37312b,cord=0x785434
const tau=Math.PI*2
function polar(a,y,r){
  return [Math.cos(a)*r,y,Math.sin(a)*r]
}

function sail(rotor){
  const s=workshop(rotor,true,{compact:false})
  s.cyl(0,3.74,0,.034,.084,3.48,walnut,16)
  for(const y of [2.09,2.2,4.81,5.22,5.31])s.cyl(0,y,0,y>4?.056:.11,y>4?.056:.11,.06,brass,16)
  s.ball(0,5.5,0,.062,.08,.062,brass)
  // Cut the canvas into gores. Each bows slightly between battens,
  // with a darker doubled hem and narrow russet stripe along the wire.
  const panels=20,steps=8,columns=[0,.04,.2,.45,.7,.89,.91,.95,.97,1]
  const vertices=[],colors=[],faces=[],tint=new T.Color()
  function point(t,u){
    const a=t*tau*panels/12,r=.055+u*(2.62-1.74*t)
    const sag=.065*Math.sin(Math.PI*t*panels)**2*Math.sin(Math.PI*u)
    return polar(a,2.64+2.16*t-.15*r-sag,r)
  }
  for(let i=0;i<=panels*steps;i++){
    const t=i/(panels*steps),n=columns.length
    for(const [j,u] of columns.entries()){
      vertices.push(...point(t,u))
      const shade=.84+.16*Math.sin(i*Math.PI/steps)**2
      tint.set(j===6||j===7?0xa64925:j===0||j===n-1?0xb68044:0xffedc4)
      colors.push(...tint.multiplyScalar(shade*(.78+.22*u)).toArray())
      const k=i*n+j
      if(i&&j)faces.push(k-n-1,k-n,k,k,k-1,k-n-1)
    }
    if(i)s.beam(...point((i-1)/(panels*steps),1),...point(t,1),.026,walnut)
    if(i%steps)continue
    const end=point(t,1)
    s.beam(...point(t,0),...end,.022,ash)
    if(i%(steps*2)===0){
      s.ball(...end,.043,.043,.043,walnut)
      s.beam(...end,...(t+.6<=1?point(t+.6,1):[0,5.24,0]),.013,cord)
      if(t<.6)s.beam(...end,0,2.13,0,.014,cord)
    }
  }
  const cloth=new T.BufferGeometry()
  cloth.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  cloth.setIndex(faces)
  cloth.computeVertexNormals()
  rotor.add(new T.Mesh(cloth,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})))
  s.finish()
}

// Timber skids give the hub clearance when the platform is at rest.
export const deckHeight=.52,topSpeed=36
function platform(s){
  for(const x of [-.78,.78]){
    s.box(x,-deckHeight+.047,0,.115,.094,1.94,walnut)
    for(const d of [-1,1]){
      s.beam(x,-.47,d*.97,x,-.36,d*1.14,.095,walnut)
      s.beam(x,-.46,d*.72,x*.86,-.14,d*.48,.1,oak)
      s.box(x,-.46,d*.72,.122,.112,.076,brass)
    }
  }
  s.cyl(0,-.107,0,1.23,1.19,.135,walnut,48)
  s.cyl(0,-.104,0,1.226,1.222,.03,brass,48)
  for(let i=-7;i<=7;i++){
    const x=i*.157,d=2*Math.sqrt(1.216**2-(Math.abs(x)+.048)**2)
    s.box(x,-.028,0,.153,.056,d,[ash,0xb57d43,0xab713e][(i+7)%3])
    for(const sign of [-1,1])s.cyl(x,.003,sign*(d/2-.075),.015,.015,.007,iron)
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24,b=(i+1)*tau/24
    s.beam(...polar(a,.01,1.196),...polar(b,.01,1.196),.072,oak)
    if(i%3===0){
      s.cyl(...polar(a,.38,1.15),.026,.038,.78,walnut)
      s.ball(...polar(a,.77,1.15),.052,.052,.052,brass)
      s.beam(...polar(a,.755,1.15),...polar(a+tau/8,.755,1.15),.032,ash)
    }
  }
  s.cyl(0,1,0,.082,.12,2.06,oak,16)
  for(const y of [.075,.22,1.205,1.92,2.02])s.cyl(0,y,0,.14,.14,.075,brass,16)
  for(let i=0;i<4;i++){
    const a=i*tau/4
    s.beam(...polar(a,0,.47),0,.78,0,.068,walnut)
    s.beam(...polar(a,-.18,1.07),0,-.33,0,.074,oak)
  }
  s.cyl(0,-.275,0,.24,.135,.27,iron,16)
  s.cyl(0,-.4,0,.15,.15,.05,brass,16)
  s.beam(0,1.205,0,0,1.205,-.44,.09,oak)
  s.cyl(0,1.205,-.44,.042,.042,2.14,ash,16,Math.PI/2)
  for(const x of [-.86,-.38,.38,.86]){
    s.cyl(x,1.205,-.44,.046,.046,.185,walnut,16,Math.PI/2)
    for(const d of [-.1,.1])s.cyl(x+d,1.205,-.44,.05,.05,.025,brass,16,Math.PI/2)
  }
}

// Flying cap and leather jacket after the 1908–09 aviation postcards
// described by the Library of Congress, Wright Papers, “The Wrights Go Public”.
function patron(body,head,pose){
  body.name='The Patron'
  const seated=pose==='seated'
  const coat=0x693820,leather=0x38221c,boots=0x261e19,wool=0x43473e,skin=0xc68b62,scarf=0xac3120
  const s=workshop(body,true,{compact:false}),h=workshop(head,true,{compact:false})
  for(const side of [-1,1]){
    const x=side*.118,z=seated?-.405:.09*side
    if(seated){
      s.ball(x,.844,-.192,.104,.106,.282,wool)
      s.ball(x,.828,z,.093,.105,.099,wool)
      s.cyl(x,.637,z,.081,.062,.35,leather)
      s.ball(x,.454,z-.052,.09,.07,.154,boots)
    }else{
      s.ball(x,.069,z-.045,.091,.07,.163,boots)
      s.cyl(x,.24,z,.082,.064,.35,leather)
      s.cyl(x,.414,z,.09,.086,.052,boots)
      s.ball(x,.628,z*.6-.025,.106,.29,.115,wool)
      s.ball(x,.493,z-.036,.083,.122,.099,wool)
    }
    s.ball(side*.219,1.323,-.051,.094,.108,.117,coat)
    s.beam(side*.22,1.336,-.05,side*.265,1.066,-.127,.145,coat)
    s.ball(side*.26,1.066,-.127,.08,.083,.085,coat)
    if(pose!=='pilot'){
      const wrist=seated?-.285:-.095
      s.beam(side*.26,1.066,-.127,side*.164,.962,wrist,.122,coat)
      s.ball(side*.146,.952,wrist-.03,.067,.052,.092,leather)
      continue
    }
    s.beam(side*.26,1.066,-.127,side*.24,1.193,-.383,.126,coat)
    s.ball(side*.243,1.168,-.326,.077,.079,.084,leather)
    s.ball(side*.24,1.211,-.406,.061,.055,.072,0x533223)
    for(let i=0;i<4;i++){
      const finger=side*(.203+.024*i)
      s.ball(finger,1.254,-.445,.014,.016,.047,0x603b29)
      s.ball(finger,1.229,-.482,.014,.032,.015,0x503122)
    }
    s.ball(side*.193,1.214,-.425,.021,.029,.055,0x70432b)
  }
  s.cyl(0,.916,0,.168,.23,.267,coat,18)
  s.ball(0,1.181,-.035,.229,.32,.165,coat)
  s.cyl(0,1.023,0,.202,.202,.068,leather,18)
  s.box(0,1.022,-.201,.096,.061,.019,brass)
  for(const y of [1.1,1.19,1.28])s.ball(.046,y,-.19,.015,.015,.016,brass)
  s.cyl(0,1.421,-.065,.158,.131,.105,leather,18)
  s.ball(0,1.465,-.074,.147,.058,.13,scarf)
  s.ball(-.088,1.44,.044,.06,.061,.056,scarf)
  s.finish()
  h.ball(0,1.594,-.09,.11,.147,.118,skin)
  h.ball(0,1.571,-.206,.02,.03,.023,skin)
  h.ball(0,1.545,-.198,.054,.015,.013,leather)
  h.ball(0,1.679,-.08,.123,.093,.14,leather)
  h.ball(0,1.674,-.187,.116,.017,.079,boots)
  h.cyl(0,1.63,-.082,.125,.125,.034,oak,18)
  for(const side of [-1,1]){
    h.ball(side*.103,1.599,-.057,.027,.082,.066,leather)
    h.ball(side*.05,1.614,-.197,.049,.043,.022,brass)
    h.ball(side*.05,1.614,-.206,.041,.034,.022,0x283b42)
    h.ball(side*.063,1.627,-.226,.012,.005,.003,0xb7d9df)
  }
  h.finish()
}

// A floating compass card turns inside a brass bowl on the crossbar.
function compass(frame){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d')
  g.translate(128,128)
  g.fillStyle='#f6e5bb'
  g.fillRect(-128,-128,256,256)
  g.textAlign='center'
  g.font='bold 34px Georgia'
  for(let i=0;i<72;i++){
    g.fillStyle=i===0?'#9d2a16':'#332920'
    g.fillRect(-1,-126,2,i%3?8:15)
    if(i%18===0){
      g.fillText('NESW'[i/18],0,-82)
      g.beginPath()
      g.moveTo(0,-77);g.lineTo(14,0);g.lineTo(-14,0)
      g.fill()
    }
    g.rotate(tau/72)
  }
  g.strokeStyle='#71502d'
  for(const r of [10,78,109,125]){
    g.beginPath()
    g.arc(0,0,r,0,tau)
    g.stroke()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const bowl=new T.Mesh(new T.CylinderGeometry(.082,.068,.05,40),new T.MeshPhongMaterial({color:brass}))
  bowl.position.set(-.62,1.249,-.44)
  bowl.rotation.x=.66
  frame.add(bowl)
  const card=new T.Mesh(new T.CircleGeometry(.07,48),new T.MeshLambertMaterial({map}))
  card.rotation.x=-Math.PI/2
  card.position.y=.026
  const lip=new T.Mesh(new T.TorusGeometry(.075,.005,8,48),bowl.material)
  lip.rotation.x=-Math.PI/2
  lip.position.y=.026
  bowl.add(card,lip)
  return card
}

// The workshop groups pieces by shape and district. In the air all the
// fittings on one moving part share a transform, so bake its wood, brass
// and rigging into one indexed draw. Leave the cloth and instruments alone.
function assemble(part){
  const pieces=part.children.filter(m=>m.isInstancedMesh)
  let vertices=0,indices=0
  for(const {geometry:g,count} of pieces){
    vertices+=count*g.attributes.position.count
    indices+=count*g.index.count
  }
  const geometry=new T.BufferGeometry()
  const position=new T.BufferAttribute(new Float32Array(3*vertices),3)
  const normal=new T.BufferAttribute(new Float32Array(3*vertices),3)
  const colour=new T.BufferAttribute(new Float32Array(3*vertices),3)
  const index=new T.BufferAttribute(new Uint16Array(indices),1)
  const matrix=new T.Matrix4(),basis=new T.Matrix3(),v=new T.Vector3(),tint=new T.Color()
  let base=0,k=0
  for(const piece of pieces){
    const g=piece.geometry
    for(let i=0;i<piece.count;i++){
      piece.getMatrixAt(i,matrix)
      tint.fromBufferAttribute(piece.instanceColor,i)
      basis.getNormalMatrix(matrix)
      for(const j of g.index.array)index.setX(k++,base+j)
      for(let j=0;j<g.attributes.position.count;j++,base++){
        v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(matrix).toArray(position.array,3*base)
        v.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(basis).toArray(normal.array,3*base)
        tint.toArray(colour.array,3*base)
      }
    }
    part.remove(piece)
  }
  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',normal)
  geometry.setAttribute('color',colour)
  geometry.setIndex(index)
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}))
  mesh.receiveShadow=true
  part.add(mesh)
}

// Anchor both passenger poses at the vehicle's first-person eye point.
export function traveller(scene){
  const poses=new Map()
  let current
  function hide(){
    if(current)current.visible=false
  }
  function ride(eye,yaw,inside,seated=false,grade=0){
    const pose=seated?'seated':'standing'
    if(!poses.has(pose)){
      const body=new T.Group(),head=new T.Group()
      patron(body,head,pose)
      assemble(body)
      assemble(head)
      body.add(head)
      scene.add(body)
      poses.set(pose,{body,head})
    }
    const {body,head}=poses.get(pose)
    current=body
    current.visible=true
    head.visible=!inside
    current.rotation.set(grade,yaw,0,'YXZ')
    current.position.copy(eye)
    current.translateY(-1.615)
    current.translateZ(seated?.04:.155)
  }
  return {hide,ride}
}

export function aerialScrew(){
  const frame=new T.Group(),rotor=new T.Group(),body=new T.Group(),head=new T.Group()
  const s=workshop(frame,true,{compact:false})
  platform(s)
  const card=compass(frame)
  s.finish()
  sail(rotor)
  rotor.rotation.y=-3.2
  patron(body,head,'pilot')
  for(const part of [frame,rotor,body,head])assemble(part)
  body.position.x=-.62
  body.add(head)
  frame.add(rotor,body)
  const tail=new T.Mesh(new T.PlaneGeometry(.097,.68,1,16),new T.MeshLambertMaterial({color:0xac3120,side:T.DoubleSide}))
  tail.position.set(-.088,1.44,.052)
  body.add(tail)
  // The town caches static sun shadows. Don't bake a moving craft into them.
  frame.traverse(o=>o.castShadow=false)
  // Soft contact under the deck, fading out as the skids lift clear.
  const patch=new T.RingGeometry(0,1.62,32,8).rotateX(-Math.PI/2)
  const colors=[],points=patch.attributes.position
  for(let i=0;i<points.count;i++){
    const r=Math.hypot(points.getX(i),points.getZ(i))
    colors.push(0,0,0,1-T.MathUtils.smoothstep(r,.45,1.62))
  }
  patch.setAttribute('color',new T.Float32BufferAttribute(colors,4))
  const shade=new T.Mesh(patch,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
  frame.add(shade)
  let spin=0
  function animate(dt,time,speed,lift,grounded,altitude){
    shade.visible=altitude<3
    if(shade.visible){
      shade.quaternion.copy(frame.quaternion).invert()
      shade.position.set(0,.025-deckHeight-altitude,0).applyQuaternion(shade.quaternion)
      shade.material.opacity=.43*(1-altitude/3)
    }
    spin=T.MathUtils.damp(spin,grounded?0:2.3+speed*.047+lift*.065,3,dt)
    rotor.rotation.y+=dt*spin
    const cloth=tail.geometry.attributes.position
    for(let i=0;i<cloth.count;i++){
      const t=Math.floor(i/2)/16
      cloth.setXYZ(i,cloth.getX(i),-t*(.4-.33*speed/topSpeed)+.057*t*Math.sin(time*8-8*t),t*.64)
    }
    tail.geometry.computeVertexNormals()
    cloth.needsUpdate=true
    frame.updateMatrixWorld(true)
    return spin
  }
  return {frame,head,card,animate}
}
