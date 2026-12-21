import * as T from 'three'
import {placed} from '../core/placement.js'

// Woodward's debating hall of 1857, used as the library from 1879.
// OS polygon, EA 1 m ridge, HE 1068789. Gallery, lights and furniture
// interpreted from the Union's 1873 engraving and 1909 photograph.
function paint(w,h,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'))
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}

function bindings(g){
  let seed=1857
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const leather=['#703a28','#86513b','#ab744d','#654132','#765642','#947251','#6d3325','#82412a','#624430','#3d503d','#53433d']
  g.fillStyle='#220f0a';g.fillRect(0,0,1024,512)
  for(let j=0;j<7;j++){
    const y=(j+1)*73-7
    for(let x=0;x<1024;){
      const w=5+Math.floor(rand()*13),h=44+rand()*20
      g.fillStyle=leather[Math.floor(rand()*leather.length)]
      g.fillRect(x,y-h,w,h)
      g.fillStyle='#f4d8a52e';g.fillRect(x+1,y-h,2,h)
      g.fillStyle='#b99963'
      for(let a of [5,10,23,h-7])g.fillRect(x+1,y-h+a,w-2,1)
      for(let a of [13,16,19])g.fillRect(x+2,y-h+a,w-4,1.4)
      x+=w+1
    }
    g.fillStyle='#573222';g.fillRect(0,y,1024,7)
    g.fillStyle='#986948';g.fillRect(0,y,1024,1)
  }
}

// Original decorative interpretation of the Arthurian cycle, with paired
// petalled windows. Individual subjects and colours are not facsimiles.
function mural(g,i){
  const ochre='#d8ab62',ink='#342c26'
  function oval(x,y,w,h,c,a=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()
  }
  function poly(c,...pts){
    g.fillStyle=c;g.beginPath()
    for(let k=0;k<pts.length;k+=2)g.lineTo(pts[k],pts[k+1])
    g.closePath();g.fill()
  }
  const sky=g.createLinearGradient(0,0,0,448)
  sky.addColorStop(0,['#242f36','#493329','#233b40','#372f3d'][i%4])
  sky.addColorStop(1,'#947349')
  g.fillStyle=sky;g.fillRect(0,0,512,448)
  for(let k=0;k<16;k++){
    const x=k*35-11,y=290+35*Math.sin(k+i)
    g.fillStyle='#5e5340';g.fillRect(x,y,33,130)
    poly('#45392b',x-4,y,x+15,y-45,x+36,y)
    for(let f=0;f<3;f++)g.fillRect(x+5+8*f,y+6,3,12)
  }
  for(let k=0;k<280;k++){
    const x=(k*183+i*67)%512,y=(k*129)%420
    if(y>80&&x>38&&x<478)continue
    oval(x,y,4,11,k%3?'#6f7037':'#a27d37',Math.sin(k))
    if(k%7===0)oval(x,y,4,4,'#c1804c')
  }
  for(let k=0;k<3;k++){
    const x=256+(k-1)*(73+i%3*12),y=(k===1?225:292)+12*Math.sin(i+k)
    const robe=['#95452f','#345550','#995732','#524157','#8f6830'][(k+i)%5]
    g.save();g.translate(x,y);g.scale(k===1?1:.73,k===1?1:.73)
    oval(0,-12,38,38,ochre);oval(0,-12,35,35,'#8a562d')
    oval(0,-5,23,34,ink);oval(2,-8,15,23,'#dda879')
    poly(robe,-19,12,19,12,45,59,32,66,68,206,-66,206,-32,66,-46,59)
    poly('#e0ae676b',0,67,23,190,-25,190)
    poly(ochre,-29,23,0,48,32,24,0,55)
    poly(ochre,-16,-25,-20,-44,-5,-35,0,-49,6,-35,20,-45,15,-25)
    oval(6,-9,2,1.4,ink);oval(9,1,4,1,'#9d5144')
    oval(-21,65,9,6,'#e9ae78');oval(22,65,9,6,'#e9ae78')
    if(k===1){
      g.fillStyle=ochre;g.fillRect(-2,61,4,27)
      poly(ochre,-16,50,16,50,8,66,-8,66)
      oval(0,88,13,3,ochre)
    }
    g.restore()
  }
  for(const x of [118,394]){
    for(let k=0;k<8;k++){
      const t=k*Math.PI/4
      oval(x+40*Math.cos(t),151+40*Math.sin(t),32,25,ochre,t)
      oval(x+40*Math.cos(t),151+40*Math.sin(t),29,22,'#dce2d9',t)
    }
    oval(x,151,31,31,ochre);oval(x,151,28,28,'#e6e3ca')
  }
  for(let j=0;j<30;j++)oval(j*18,431,6,6,ochre)
  g.strokeStyle=ochre;g.lineWidth=6;g.strokeRect(5,5,502,438)
}

export function unionLibrary(s){
  const x=222.5,z=220.4,bearing=.335
  const b=placed(s.level(x,z),x,z,bearing,0)
  const brick='#9a523b',ash='#dbc4a2',wood='#583222',oak='#75482c',metal='#9e743d',slate='#504b4b'
  const {box,beam,cyl,ball,obstacle}=b
  const books=paint(1024,512,bindings)
  const shelves=[]
  const panels=Array.from({length:5},(_,i)=>paint(512,448,g=>mural(g,i)))
  const ceiling=paint(256,512,g=>{
    g.fillStyle='#935834';g.fillRect(0,0,256,512)
    for(let i=0;i<6;i++)for(let j=0;j<17;j++){
      g.save();g.translate(i*43+20,j*31+9);g.rotate((i+j)%2?.7:-.7)
      g.fillStyle='#404e39';g.beginPath();g.ellipse(0,0,6,16,0,0,Math.PI*2);g.fill()
      g.fillStyle='#d0a555';g.fillRect(-1,-13,2,27)
      g.restore()
    }
  })
  function picture(mat,x,y,z,w,h,yaw){
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat)
    panel.position.set(x,y,z);panel.rotation.y=yaw;b.add(panel)
  }
  const corners=[[-2,-9.65],[2,-9.65],[4.9,-6.08],[4.9,0],[4.9,6.08],[2,9.65],[-2,9.65],[-4.9,6.08],[-4.9,0],[-4.9,-6.08]]
  const cap=11.55
  // Two polygonal half-cones meet the straight ridge.
  const roof=[],uv=[]
  for(let i=0;i<10;i++){
    const [x1,z1]=corners[i],[x2,z2]=corners[(i+1)%10]
    const dx=x2-x1,dz=z2-z1,w=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
    const X=(u,v)=>(x1+x2)/2+(dx*u-dz*v)/w,Z=(u,v)=>(z1+z2)/2+(dz*u+dx*v)/w
    function part(u,y,v,W,H,D,c){box(X(u,v),y,Z(u,v),W,H,D,c,a)}
    function line(u,y,v,U,Y,V,r,c){beam(X(u,v),y,Z(u,v),X(U,V),Y,Z(U,V),r,c)}
    function block(u,v,W,D){obstacle(X(u,v),Z(u,v),W,D,a)}
    const door=i===2||i===9,end=i===0||i===5
    const gap=door?2.45:0
    // The link and garden porch stay open beneath the gallery.
    part(0,(cap+3.13)/2,.175,w+.05,cap-3.13,.35,brick)
    for(let t of [-1,1]){
      const u=t*(w+gap)/4,width=(w-gap)/2
      part(u,1.19,.175,width,3.94,.35,brick)
      block(u,.29,width,.63)
    }
    b.footprint(X(0,.175),Z(0,.175),w,.35,a)
    for(const y of [3.34,7.33,11.21])part(0,y,.06,w+.12,.18,.35,ash)
    part(0,11.53,0,w+.36,.21,.53,wood)
    if(door){
      for(const d of [-1,1])part(d*1.28,1.56,.18,.21,3.13,.57,ash)
      part(0,3.05,.12,2.78,.22,.62,ash)
      if(i===9){
        for(const d of [-1,1]){
          part(d*1.31,1.66,-1.07,.23,3.65,2.17,brick)
          block(d*1.31,-1.07,.24,2.17)
        }
        part(0,3.59,-1.14,3.24,.32,2.48,slate)
      }
    }
    if(end){
      for(let k=-1;k<=1;k++){
        part(k*.85,1.87,.16,.69,2.36,.46,'#4a5656')
        picture(lantern,X(k*.85,.404),1.86,Z(k*.85,.404),.66,2.25,a)
        for(let j=0;j<5;j++)part(k*.85,1.03+j*.38,.421,.7,.04,.05,wood)
        part(k*.85,1.89,.42,.05,2.38,.05,wood)
        for(let d of [-1,1])line(k*.85+d*.39,2.75,-.1,k*.85,3.21,-.1,.14,ash)
      }
    }
    for(const t of [-1,1]){
      const u=t*w*.267
      for(let j=0;j<8;j++){
        const r=j*Math.PI/4,q=r+Math.PI/4
        line(u+.815*Math.sin(r),9.67+.815*Math.cos(r),-.07,u+.815*Math.sin(q),9.67+.815*Math.cos(q),-.07,.14,ash)
        part(u+.411*Math.sin(r),9.67+.411*Math.cos(r),-.067,.35,.35,.11,'#384244')
      }
      part(u,9.67,-.064,.65,.65,.12,'#394443')
    }
    picture(panels[i%5],X(0,.364),9.35,Z(0,.364),w-.17,3.91,a)
    for(const y of [1.79,5.93]){
      if(y<3&&end)continue
      const cut=y<3?gap:0,H=y<3?3.13:2.8
      for(let t of [-1,1]){
        const W=(w-cut)/2-.19,u=t*(W+cut)/2
        shelves.push(new T.Matrix4().makeRotationY(a).scale(new T.Vector3(W,H,1))
          .setPosition(X(u,.62),y,Z(u,.62)))
        for(let k=0;k<=2;k++)part(u+W*(k/2-.5),y,.615,.086,H,.18,wood)
        for(let k=0;k<=7;k++)part(u,y+H*(k/7-.5),.61,W,.049,.19,oak)
      }
    }
    part(0,4.09,.94,w-.18,.31,1.43,wood)
    for(const y of [4.3,5.29])part(0,y,1.53,w-.45,.086,.14,oak)
    for(let j=0;j<14;j++)part((j-6.5)*(w-.56)/14,4.8,1.53,.041,.95,.045,metal)
    part(-w/2,7.25,.46,.21,8.52,.26,wood)
    const apex=v=>Math.min(5.32,Math.max(-5.32,v*.875))
    const A=[x1,cap,z1],B=[x2,cap,z2],C=[0,18.96,apex(z2)],D=[0,18.96,apex(z1)]
    roof.push(...A,...B,...C,...A,...C,...D)
    uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
    beam(...A,...D,.274,wood)
    for(let j=1;j<4;j++){
      const t=j/4
      beam(x1*(1-t),cap+7.41*t-.106,z1*(1-t)+D[2]*t,
           x2*(1-t),cap+7.41*t-.106,z2*(1-t)+C[2]*t,.09,oak)
    }
    line(-w/2,7.64,.39,-w/2,12.7,1.11,.174,oak)
  }
  // Both galleries use the same painted bindings. Keep one full texture
  // per shelf face while submitting all the cases together.
  const cases=new T.InstancedMesh(new T.PlaneGeometry(),books,shelves.length)
  shelves.forEach((matrix,i)=>cases.setMatrixAt(i,matrix))
  cases.computeBoundingSphere()
  b.add(cases)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(roof,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  const roofMesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roofMesh.receiveShadow=roofMesh.castShadow=true;b.add(roofMesh)
  const lining=new T.Mesh(geo,ceiling)
  lining.position.y=-.078;b.add(lining)
  box(0,19,0,.31,.24,10.79,wood)
  for(let i=-4;i<=4;i++){
    const u=i*1.023,len=Math.abs(i)<=1?18.78:18.78-(Math.abs(i)-1)*2.38
    box(u,-.21,0,1.024,.66,len,'#775138')
  }
  box(0,.141,0,4.44,.032,13.31,'#7b3829')
  for(let t of [-1,1]){
    box(t*2.06,.164,0,.096,.022,13.29,'#b69a58')
    for(let j=-2;j<=2;j++){
      if(t===1&&j===-1)continue
      const u=t*2.51,v=j*2.69
      box(u,.98,v,1.17,.11,1.93,oak)
      obstacle(u,v,1.16,1.88)
      for(const k of [-1,1])for(const d of [-1,1])cyl(u+k*.47,.57,v+d*.84,.071,.051,.8,wood,8)
      box(u,1.085,v,.48,.097,.73,j%2?'#4b4d38':'#623626')
      box(u,1.15,v,.42,.031,.68,ash)
      for(let dx of [-.23,.23])for(let dz of [-.28,.28])
        box(u-t*.9+dx,.33,v+dz,.066,.45,.066,oak)
      box(u-t*.9,.56,v,.65,.17,.71,'#762e21')
      box(u-t*1.18,.91,v,.14,.98,.76,wood)
      obstacle(u-t*.92,v,.65,.69)
    }
  }
  for(const z of [-5.35,0,5.35]){
    cyl(0,12.14,z,.029,.029,13.68,metal)
    cyl(0,5.66,z,.186,.289,.69,metal)
    for(let j=0;j<8;j++){
      const x=Math.cos(j*Math.PI/4),v=Math.sin(j*Math.PI/4)
      beam(0,5.54,z,x,5.26,z+v,.049,metal)
      cyl(x,5.38,z+v,.101,.091,.32,metal)
      const globe=new T.Mesh(globeShape,lantern)
      globe.position.set(x,5.68,z+v);b.add(globe)
    }
  }
}
const lantern=new T.MeshBasicMaterial({color:'#ffe5ae'})
const globeShape=new T.SphereGeometry(.145,10,6)
