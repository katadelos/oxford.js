import {leafAtlas,oakOutline,leafShoot} from './leaves.js'
import {colonise} from './branching.js'
import {bole} from './bole.js'
import * as T from 'three'
export const V=T.Vector3,up=new V(0,1,0),tau=2*Math.PI
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export const radial=(a,h=0)=>new V(Math.cos(a),h,Math.sin(a))

// One indexed batch per surface material.
export class Batch {
  p=[]; c=[]; index=[]; n=[]; axes=[]
  point(p,c,light=1){
    this.p.push(p.x,p.y,p.z)
    this.c.push(c.r*light,c.g*light,c.b*light)
  }
  finish(scene,name,origin=new V(),scale=1,map=null){
    const g=new T.BufferGeometry()
    const attr=(name,data,size=3)=>g.setAttribute(name,new T.Float32BufferAttribute(data,size))
    attr('position',this.p)
    attr('color',this.c)
    g.setIndex(this.index)
    if(this.n.length)attr('normal',this.n)
    else g.computeVertexNormals()
    if(map)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(this.p.length/3*2),2))
    g.translate(-origin.x,-origin.y,-origin.z).scale(1/scale,1/scale,1/scale)
    const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map})
    const mesh=new T.Mesh(g,m)
    mesh.axes=this.axes
    mesh.name=name
    mesh.userData.level=mesh.receiveShadow=mesh.castShadow=true
    mesh.scale.setScalar(scale)
    mesh.position.copy(origin)
    scene.add(mesh)
    return mesh
  }
}

// Carry the section forward along the limb without twisting at verticals.
export function limb(batch,path,radii,sides,tint=0x907e6b,relief=1){
  if(radii[0]>.012)batch.axes.push({path,radii})
  const base=batch.p.length/3,c=new T.Color(tint)
  let across=new V(.31,.13,.94)
  for(let i=0;i<path.length;i++){
    const p=path[i],r=radii[i]
    const dir=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize()
    const side=dir.clone().cross(across).normalize()
    across=side.clone().cross(dir)
    for(let j=0;j<sides;j++){
      const a=tau*j/sides,k=base+i*sides+j,l=base+i*sides+(j+1)%sides
      const wave=a+.05*Math.sin(4*a+p.y)+.03*p.y
      const crack=sides<14?0:Math.pow(.5+.5*Math.cos(a*13+Math.sin(p.y*3+a*7)+.36*Math.sin(a*27+i*7)),4)
      const width=r*(1+relief*(.075*Math.sin(5*wave)+.06*Math.cos(7*wave)-.08*crack))
      const q=p.clone().addScaledVector(across,width*Math.cos(a)).addScaledVector(side,width*Math.sin(a))
      batch.point(q,c,(.97+relief*(.14*Math.sin(17*j+i*.87)-.57*crack))*Math.min(1,.55+p.y*.3))
      if(i)batch.index.push(k-sides,l-sides,k,k,l-sides,l)
    }
  }
}

export function oak(scene,base,ground,map){
  map.userData.triplanar=true
  map.repeat.set(.69,-.345)
  const body=bole(base)
  const rand=random(1897),wood=new Batch(),height=15
  const at=(x,y,z)=>base.clone().add(new V(x,y,z))
  const spine=new T.CatmullRomCurve3([at(0,-.24,0),at(-.18,.9,.07),at(-.57,2.6,.08),at(-.42,3.75,-.1),at(-.93,5,-.18),at(-.84,6.2,-.5)])
  const trunk=spine.getPoints(84)
  body.add(trunk.filter((_,i)=>i%4===0),trunk.map((p,i)=>.67+.48*Math.exp(-i*.13)+.06*Math.exp(-(((i-48)/11)**2))-.41*(i/84)**1.65).filter((_,i)=>i%4===0))
  for(let j=0;j<12;j++){
    const a=tau*j/12+rand()*.21,r=1.6+rand()*2.2
    const root=[at(0,1.45,0)]
    for(let i=1;i<=9;i++){
      const p=base.clone().addScaledVector(radial(a+.14*Math.sin(.7*i)),r*i/9)
      p.y=ground(p.x,p.z)+1.22*Math.exp(-.72*i)-.085
      root.push(p)
    }
    body.add(root,root.map((p,i)=>.41*(1-i/10)**2+.03))
  }
  // The lowest limbs descend over the brook, with a lighter ascending
  // fork behind them. Offsets are in the tree's local frame, in metres.
  const sites=[]
  function leader(index,r,...knuckles){
    const line=[trunk[index],...knuckles.map(q=>at(...q))]
    const curve=new T.CatmullRomCurve3(line)
    const path=curve.getPoints(4*knuckles.length)
    const sizes=path.map((p,i)=>r*(.12+1.02*(1-i/(path.length-1))**.84))
    const join=Math.min(10,path.length-2)
    body.add(path.slice(0,join+1),sizes.slice(0,join+1))
    limb(wood,path.slice(join-1),sizes.slice(join-1),24,0xe3d6c1)
    sites.push(path.filter((p,i)=>i>=6&&i%2===0))
  }
  leader(35,.28,[.51,3.1,.4],[1.55,3.42,.25],[2.2,3.98,.8],[3.54,3.94,.66],[4.3,4.44,1.24],[5.5,4.04,1.37],[6.26,4.22,1.64],[7.6,3.95,2.57])
  leader(41,.31,[-1.6,3.52,-.53],[-2.3,3.67,-.36],[-3.2,4.37,-.86],[-4.56,4.2,-.93],[-5.5,4.64,-1.83],[-6.22,4.31,-2.55],[-7.72,4.62,-2.72])
  leader(46,.23,[-.3,4.2,1.1],[.33,4.58,1.77],[.06,4.4,3.1],[.63,5.08,4],[.21,4.8,5.65],[1,5.2,6.7])
  leader(51,.26,[-.1,4.51,-1.37],[.97,4.78,-1.83],[1.57,5.63,-2.52],[3.18,5.47,-3.6],[4,5.88,-4.55],[5.2,5.62,-5])
  leader(56,.21,[-1.4,5.3,.6],[-2.56,5.56,.75],[-3.26,6.23,2.25],[-4.95,6.04,3.16],[-5.75,6.5,3.87])
  leader(62,.28,[-.2,5.61,.75],[.15,6.62,1.03],[1.41,7.28,1.17],[2.7,7.4,2.3],[3.51,8.38,2],[4.82,8.6,2.54])
  leader(67,.22,[-1.82,5.74,-1.42],[-2.13,6.71,-2.2],[-3.1,7.25,-3.03],[-3.98,7.11,-4.65],[-4.34,7.83,-5.2])
  leader(75,.19,[-2.16,6.35,.11],[-2.82,7.59,.06],[-3.9,7.86,.94],[-4.37,8.87,1.71])
  leader(81,.21,[-.08,6.55,-1.36],[.51,7.61,-1.19],[1.72,8.22,-2.02],[2.07,9.53,-2.06],[3.28,10.22,-2.63])
  leader(84,.26,[-1.29,7.25,-.03],[-.93,8.28,.42],[-1.52,9.19,.33],[-1.4,10.6,.92],[-.69,11.18,1.17],[-.83,12,.95])

  // Distribute growing space in overlapping lobes. Leave daylight below
  // the limbs, occasional open windows in the middle and a rounded top.
  const targets=[],shoots=[]
  for(let i=0;i<190;i++){
    const a=i*2.4,level=rand(),y=3.35+level*9.45
    const extent=8.65*Math.sqrt(1-level**1.75)
    const radius=extent*(.52+.52*rand())
    const centre=at(radius*Math.cos(a)-.44,y,radius*Math.sin(a)*.91)
    for(let j=0;j<39;j++){
      const q=radial(rand()*tau,rand()*2-1).normalize().multiplyScalar(1.72*Math.cbrt(rand()))
      q.y*=.79
      targets.push(q.add(centre))
    }
  }
  for(const {path,radii,tip} of colonise(sites,targets,rand)){
    const sides=Math.min(12,4+Math.floor(80*radii[0]))
    limb(wood,path,radii,sides,0xe4d8c6)
    if(tip.light<.12)continue
    const shade=new T.Color().setHSL(.204+rand()*.036,.46+rand()*.23,.37+rand()*.088,T.SRGBColorSpace)
    shade.multiplyScalar(.45+.85*tip.light)
    const count=3+Math.round(5*tip.light)
    for(let j=0;j<count;j++){
      const p=j<count*.57?tip.p:path[path.length-2]
      const v=radial(j*2.4+rand(),rand()*1.8-.44).addScaledVector(tip.dir,1.15)
      v.addScaledVector(tip.sky,.31).normalize()
      const len=.36+.23*tip.light+.16*rand()
      const end=p.clone().addScaledVector(v,len)
      const mid=p.clone().lerp(end,.38).addScaledVector(radial(rand()*tau),.058)
      limb(wood,[p,mid,end],[.007,.005,.002],3,0xbaa179)
      shoots.push({p:mid,v:end.clone().sub(mid).normalize(),len:end.distanceTo(mid),shade})
    }
  }
  wood.finish(scene,'Oak · limbs and shoots',base,height,map)
  body.finish(scene,map)
  const blade=leafAtlas(rand,oakOutline)
  function dimensions(rand){
    const length=.063+.037*rand()
    return [length,length*(.57+.18*rand())]
  }
  // Bucket by measured shoot length, avoiding large changes of leaf scale.
  const groups=[[],[],[],[]]
  for(const shoot of shoots){
    const bin=T.MathUtils.clamp(Math.round((shoot.len-.26)/.08),0,3)
    groups[bin].push(shoot)
  }
  groups.forEach((group,i)=>{
    const length=.26+.08*i
    if(group.length)plant(scene,group,rand,'oak',blade,leafShoot(rand,length,24,dimensions),length)
  })
}

export function foliage(scene,shoots,rand,species){

  const leaf=document.createElement('canvas'),g=leaf.getContext('2d')
  leaf.width=leaf.height=128
  g.beginPath()
  for(let i=0;i<=80;i++){
    const a=tau*i/80,t=(1-Math.cos(a))*.5
    g.lineTo(64+50*Math.sin(a)*(.71+.36*t)*(1+.22*Math.sin(16*t)),126-124*t)
  }
  g.fillStyle='#dee6ba';g.fill()
  g.strokeStyle='#faf6d6';g.lineWidth=2
  g.beginPath();g.moveTo(64,128);g.lineTo(64,9);g.stroke()
  const blade=new T.CanvasTexture(leaf)
  blade.colorSpace=T.SRGBColorSpace
  // Instance whole shoots. Only the axis along the twig varies in scale.
  const geometry=new T.BufferGeometry(),pos=[],uv=[],normals=[],indices=[],colors=[]
  const lengthScale=.47
  for(let k=0;k<27;k++){
    const angle=k*2.4+.34*rand(),length=.033+.031*rand()
    const axis=radial(angle,rand()*1.35-.36).normalize()
    const across=axis.clone().cross(up).normalize().applyAxisAngle(axis,rand()*1.7-.85)
    const normal=across.clone().cross(axis).normalize()
    const tint=new T.Color().setRGB(.86+rand()*.27,.84+rand()*.29,.83+rand()*.3)
    const n=pos.length/3
    for(const [u,w] of [[0,0],[1,0],[0,1],[1,1]]){
      const offset=axis.clone().multiplyScalar(w*length).addScaledVector(across,(u-.5)*.67*length)
      offset.y+=lengthScale*(.08+.92*k/26)
      pos.push(...offset)
      colors.push(...tint)
      normals.push(...normal)
      uv.push(u,w)
    }
    indices.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  plant(scene,shoots,rand,species,blade,geometry,lengthScale)
}

export function plant(scene,shoots,rand,species,blade,geometry,lengthScale,deciduous=true){
  const material=new T.MeshLambertMaterial({map:blade,vertexColors:true,alphaTest:.34,side:T.DoubleSide})
  material.defines={CANOPY:1,DECIDUOUS:Number(deciduous)}
  const crown=new T.InstancedMesh(geometry,material,shoots.length)
  const frame=new T.Object3D()
  for(const [i,{p,v,len,shade}] of shoots.entries()){
    frame.position.copy(p)
    frame.quaternion.setFromUnitVectors(up,v)
    frame.rotateY(rand()*tau)
    frame.scale.set(1,len/lengthScale,1)
    frame.updateMatrix()
    crown.setMatrixAt(i,frame.matrix)
    crown.setColorAt(i,shade)
  }
  crown.name=species+' · alternate leaves'
  crown.userData.level=crown.receiveShadow=crown.castShadow=true
  scene.add(crown)
}
