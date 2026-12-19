import * as T from 'three'
import {face,sides,pi} from '../central/highSouthStone.js'

export const rubble='#b5a68b',grey='#a89b86',ashlar='#ccbea3',pale='#dacfb5',moss='#797557'
const chips=[rubble,grey,'#a39072','#bcac90','#928973','#b9ab92']
const vaultMaterial=new T.MeshLambertMaterial({color:'#c6b99e',side:T.DoubleSide})

// Four metres of thin-bedded, uneven oolite, as exposed on the long
// ruined faces. Share a single tile across all the rubble here. Leave
// the tint of the individual pier showing through each stone.
let bedded
export function limestone(f,x,y,z,w,h,d,tint){
  if(!bedded){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const g=canvas.getContext('2d')
    let seed=1747
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    g.fillStyle='#6b6251'
    g.fillRect(0,0,512,512)
    let v=0
    while(v<512){
      const depth=12+rnd()*13
      for(let u=-57*rnd();u<512;){
        const len=depth*(.932+2.81*rnd())
        const col=rnd(),notch=.31+rnd()*2.34
        g.beginPath()
        g.moveTo(u+.4,v+notch)
        g.lineTo(u+len*.41,v+rnd()*1.76)
        g.lineTo(u+len-2.2,v+rnd()*1.19)
        g.lineTo(u+len-.6,v+3.34)
        g.lineTo(u+len-.89,v+depth-notch)
        g.lineTo(u+len*.3,v+depth-.68)
        g.lineTo(u+.71,v+depth-.61-rnd()*1.85)
        g.closePath()
        g.globalCompositeOperation='destination-out'
        g.fill()
        g.globalCompositeOperation='source-over'
        g.fillStyle=col<.56?'#473c2d':col<.82?'#eadcb7':'#9a7845'
        g.globalAlpha=.061+rnd()*.331
        g.fill()
        g.globalAlpha=1
        g.fillStyle='#f0dcb552'
        g.fillRect(u+2.79,v+1.19,len-5.5,1.073)
        u+=len
      }
      v+=depth
    }
    // Fine pits and irregular patches of lichen embedded in the stone.
    for(let i=0;i<16000;i++){
      g.fillStyle=i%2?'#48352335':'#eee2c828'
      g.fillRect(512*rnd(),512*rnd(),.49+2.3*rnd(),.48+1.43*rnd())
    }
    for(let i=0;i<77;i++){
      const a=512*rnd(),b=512*rnd()
      g.fillStyle=i%3?'#55503945':'#bf872d51'
      for(let j=0;j<48;j++)g.fillRect(a+(rnd()+rnd()-1)*22,b+(rnd()+rnd()-1)*13,1+3*rnd(),1+2*rnd())
    }
    const map=new T.CanvasTexture(canvas)
    map.userData.local=true
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    bedded=new T.MeshLambertMaterial({map})
    bedded.defines={MASONRY:1}
  }
  f.box(x,y,z,w,h,d,{fabric:bedded,tint})
}

// Every range has a local wall centre at z=0. Negative and positive z
// are both visible. The solid blocks stop at openings, even on the
// interior, and only the actual piers contribute a barrier at eye level.
export function pier(f,l,r,h,d=1,b=-1.34,col=rubble){
  if(r-l<.008||h-b<.008)return
  const x=(l+r)/2,w=r-l
  limestone(f,x,(h+b)/2,0,w,h-b,d,col)
  if(b<1.7&&h>.24)f.block(x,0,w,d)
}

function arc(t,r,h){
  if(h<r)return [r*(1-t*t),h*t]
  const u=(h*h-r*r)/(2*r),a=t*Math.atan2(h,u)
  return [(u+r)*Math.cos(a)-u,(u+r)*Math.sin(a)]
}

export function order(f,x,y,r,h,z,w,c=ashlar){
  for(const k of sides)for(let j=0;j<9;j++){
    const [a,b]=arc(j/9,r,h),[A,B]=arc((j+1)/9,r,h)
    f.beam(x+k*a,y+b,z,x+k*A,y+B,z,w,c)
  }
}

// The web above a head fits the same arcs as its stone dressings.
// It spans the full thickness so that walking through gives a soffit.
function head(f,x,w,y,h,d){
  const r=w/2,outline=new T.Shape()
  outline.moveTo(x-r,y)
  for(const k of sides)for(let j=1;j<=9;j++){
    const [a,b]=arc(k<0?j/9:1-j/9,r,h)
    outline.lineTo(x+k*a,y+b)
  }
  outline.lineTo(x+r,y+h+.073)
  outline.lineTo(x-r,y+h+.073)
  const geo=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)
  const mesh=new T.Mesh(geo,vaultMaterial)
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}

// A light or passage is [centre, width, sill, spring, rise]. Provide
// independently spaced openings at different levels on the same face.
export function wall(f,left,right,h,d,holes=[],col=rubble){
  const bounds=[...new Set([left,right,...holes.flatMap(([x,w])=>[x-w/2,x+w/2])])].sort((a,b)=>a-b)
  for(let j=1;j<bounds.length;j++){
    const l=bounds[j-1],r=bounds[j]
    let base=-1.56
    for(const [x,w,sill,y,rise] of holes){
      if(Math.abs((l+r)/2-x)>=w/2)continue
      pier(f,l,r,sill,d,base,col)
      base=y+rise+(rise?.073:0)
    }
    pier(f,l,r,h,d,base,col)
  }
  for(const [x,w,b,y,rise] of holes){
    if(rise)head(f,x,w,y,rise,d)
    for(const k of sides){
      const z=k*(d/2+.014)
      if(rise){
        order(f,x,y,w/2+.069,rise+.081,z,.158,ashlar)
        order(f,x,y,w/2+.185,rise+.207,z+.019*k,.061,pale)
      }else f.box(x,y+.116,z,w+.52,.232,.109,ashlar)
      for(const j of sides){
        f.box(x+j*(w/2+.075),(b+y)/2,z,.157,y-b,.119,ashlar)
        f.box(x+j*(w/2+.184),(b+y)/2,z,.058,y-b,.096,pale)
        if(rise)f.box(x+j*(w/2+.112),y,z,.326,.112,.197,ashlar)
      }
      if(b>.12)f.box(x,b-.078,z,w+.561,.156,.241,ashlar)
    }
  }
}

// Broken masonry is placed by course along a measured skyline.
// Cap stones overhang the face, with an occasional tuft in a joint.
export function scar(f,left,right,y,d,seed=0){
  const n=Math.ceil((right-left)/.438),w=(right-left)/n
  for(let j=0;j<n;j++){
    const x=left+(j+.5)*w,v=Math.sin(14.1*x+seed),u=Math.sin(7.41*j+seed*3)
    const h=.121+.087*v
    f.box(x,y+h/2-.032,.038*u,w-.014,h+.065,d+.049*u,chips[(j+seed)%6],0,.048*u)
    if(u>.45)f.box(x-.049,y+h+.044,.081*v,w*.87,.109,d*.82,chips[(j+seed+1)%6],0,-.097*u)
    if(v>.82)f.ball(x,y+h+.073,.312*d*u,.242,.117,.174,moss)
  }
}

export function broken(f,l,r,base,top,d=1){
  const n=Math.ceil((r-l)/.409),step=(r-l)/n
  for(let i=0;i<n;i++){
    const a=l+i*step,b=a+step,y=top((a+b)/2)
    if(y<base+.02)continue
    pier(f,a,b,y,d,base,i%3?rubble:grey)
    scar(f,a,b,y,d,i)
  }
}

// The scars of missing cross walls expose loose headers on both sides.
export function tornEnd(f,x,h,d,dir,base=0){
  for(let j=0;j<Math.ceil(h/.272);j++){
    const v=Math.sin(14*j+x),w=.189+.107*v,y=base+j*.272
    f.box(x+dir*(w*.5-.076),y,0,w,.25+.02*v,d+.099*Math.cos(j),chips[j%6])
    if(v<-.28)f.box(x+dir*w,y,d*.191,.181,.191,.38,grey)
  }
}

// Islands of old lime plaster with edges lost in small scallops and
// flakes. Keep individual exposures clear of jambs, recesses and lights.
export function plaster(f,x,y,z,w,h,tint='#c3ad89'){
  const shape=new T.Shape()
  for(let j=0;j<46;j++){
    const a=j*pi/23,n=.88+.122*Math.sin(5*a+x)+.106*Math.sin(j*5.184+y)
    const t=Math.cos(a),u=Math.sin(a)
    const X=x+w*.46*Math.sign(t)*Math.pow(Math.abs(t),.45)*n
    const Y=y+h*.46*Math.sign(u)*Math.pow(Math.abs(u),.45)*n
    if(j)shape.lineTo(X,Y)
    else shape.moveTo(X,Y)
  }
  const geo=new T.ShapeGeometry(shape)
  geo.translate(0,0,z)
  const lime=new T.Mesh(geo,new T.MeshLambertMaterial({color:tint,side:T.DoubleSide}))
  lime.receiveShadow=true
  f.add(lime)
}

// Cusped transomed pairs. The lights are empty and the quatrefoils
// are pierced. Each curved bar has depth when seen from the side.
export function tracery(f,x,b,w,h,z,tiers=2){
  const r=w/4-.046
  f.box(x,b+h/2,z,.109,h,.229,ashlar)
  for(let i=0;i<tiers;i++){
    const top=b+h*(i+1)/tiers,y=top-r*1.44
    if(i)f.box(x,b+h*i/tiers,z,w,.14,.268,ashlar)
    for(const k of sides){
      const u=x+k*w/4
      for(const j of sides){
        const p=(a,t)=>[u+j*r*a,y+t*r,z]
        const points=[p(1,0),p(.88,.39),p(.65,.51),p(.71,.72),p(.399,.877),p(.34,1.1),p(.125,1.193),p(0,1.424)]
        for(let n=1;n<points.length;n++)f.beam(...points[n-1],...points[n],.087,pale)
        quatrefoil(f,u+j*.737*r,top-.314*r,z,.227*r)
      }
    }
  }
}

export function quatrefoil(f,x,y,z,r){
  function point(i){
    const t=i*pi/8,d=r*(1+.177*Math.cos(4*t))
    return [x+d*Math.cos(t),y+d*Math.sin(t),z]
  }
  for(let j=0;j<16;j++)f.beam(...point(j),...point(j+1),Math.max(.046,r*.29),ashlar)
}

// Intersecting barrel vaults. Four webs run from the diagonal ribs to
// the wall and transverse arches. The aisle is clear beneath each rib.
export function bay(f,x,z,y,r,d,rise){
  const points=[]
  for(const k of sides)for(const swap of [false,true]){
    const p=(j,edge)=>{
      const t=Math.sin(j*pi/20),u=k*(edge?1:Math.abs(t))
      return [x+r*(swap?t:u),y+rise*Math.cos(j*pi/20),z+d*(swap?u:t)]
    }
    for(let j=-10;j<10;j++){
      if(j>-10)points.push(...p(j,0),...p(j,1),...p(j+1,0))
      if(j<9)points.push(...p(j,1),...p(j+1,1),...p(j+1,0))
      if(!swap)f.beam(...p(j,0),...p(j+1,0),.135,pale)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.computeVertexNormals()
  const web=new T.Mesh(geo,vaultMaterial)
  web.castShadow=web.receiveShadow=true
  f.add(web)
  f.cyl(x,y+rise-.077,z,.264,.224,.163,ashlar,12)
  for(let i=0;i<8;i++)f.ball(x+.162*Math.cos(i*pi/4),y+rise-.196,z+.162*Math.sin(i*pi/4),.096,.082,.096,pale)
  f.ball(x,y+rise-.238,z,.117,.084,.117,ashlar)
}

export function returnWall(s,x,z){
  return face(s,x,z,-pi/2)
}
