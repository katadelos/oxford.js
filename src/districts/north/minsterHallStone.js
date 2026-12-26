import * as T from 'three'
import {mouldings,patch as loft} from '../../architecture/nearby.js'
import {wallInfill} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {section} from '../../architecture/profiles.js'
import {face,sides,pi} from '../../architecture/range.js'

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
  const side=k=>Array.from({length:10},(_,j)=>{
    const [a,b]=arc(j/9,r,h)
    return [x+k*a,y+b]
  })
  const q=mouldings(f,380),paint=new T.Color(c)
  const profile=[[-.5,-.5],[-.5,.33],[-.33,.5],[.33,.5],[.5,.33],[.5,-.5],[-.5,-.5]]
  section([...side(-1),...side(1).reverse().slice(1)],profile.map(([a,t])=>[a*w,z+t*w]),
    (...p)=>q(paint,...p))
}

// The web above a head fits the same arcs as its stone dressings.
// It spans the full thickness so that walking through gives a soffit.
export function head(f,x,w,y,h,d){
  const r=w/2,outline=new T.Shape()
  outline.moveTo(x-r,y)
  for(const k of sides)for(let j=1;j<=9;j++){
    const [a,b]=arc(k<0?j/9:1-j/9,r,h)
    outline.lineTo(x+k*a,y+b)
  }
  outline.lineTo(x+r,y+h+.073)
  outline.lineTo(x-r,y+h+.073)
  infill(f,outline,d)
}

function infill(f,outline,d){
  const {vertices,pose}=wallInfill(f,material('rubble',rubble))
  const panel=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false})
  panel.translate(0,0,-d/2).applyMatrix4(pose)
  vertices.push(...panel.attributes.position.array)
}

// POX0071290, c.1900–03: daylight through a fourth little vent
// under the ridge. The rakes have lost their weathering in places.
export function gable(f){
  const outline=new T.Shape()
  outline.moveTo(-.399,11.737)
  for(const [x,y] of [[.952,12.72],[1.499,13.09],[1.822,13.08],[3.112,14.152],
    [4.376,15.538],[4.993,15.543],[6.456,14.248],[7.663,13.36],[9.82,11.737]])outline.lineTo(x,y)
  const vent=new T.Path()
  vent.moveTo(4.445,13.284)
  vent.lineTo(4.445,14.002)
  vent.lineTo(4.937,14.002)
  vent.lineTo(4.937,13.284)
  outline.holes.push(vent)
  infill(f,outline,1.179)
  for(const k of sides){
    tornEnd(face(f,k<0?.172:9.248,0),0,.429,.996,k,11.65)
    f.box(4.717,14.093,k*.583,.914,.193,.158,grey)
    f.box(4.717,13.223,k*.577,.837,.123,.117,ashlar)
  }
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
  for(const [x,w,b,y,rise,bare] of holes){
    if(rise)head(f,x,w,y,rise,d)
    if(bare)continue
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

// The same schedule locates the masonry cuts, unglazed tracery and
// workshop elevations. A passage is measured above the walking surface,
// but the void goes right through the foundation on the sloping site.
export function measured(model,id,f,l,r,h,d,schedule,k=1,col=rubble,top=h){
  const centre=(l+r)/2,front=model.elevation(id,face(f,centre,k*d/2,k<0?pi:0),{
    width:r-l,base:0,top,wall:col
  })
  const holes=[]
  for(const [name,x,width,b,spring,rise,bare=false,fill] of schedule){
    const sill=Math.max(0,b),height=spring+rise-sill
    const part={x:k*(x-centre),y:sill+height/2,width,height,rise}
    if(b<0){
      front.part(name,{kind:'passage',...part})
      holes.push([x,width,b,spring,rise,bare])
    }else front.opening({id:name,...part,kind:fill?'tracery':rise?'pointed':'square',
      lights:fill?2:1,bars:0},item=>{
      holes.push([centre+k*item.x,item.width,b,spring,item.rise,bare])
      fill?.(f,x,b,width,height)
    })
  }
  wall(f,l,r,h,d,holes,col)
  return front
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
    if(d>.6&&u<.14){
      const k=u<-.37?-1:1
      for(let j=0;j<3;j++){
        const len=w*(.83+.27*Math.sin(x*5+j))
        f.box(x+.07*Math.cos(j+x),y-.065-j*.127,k*(d*.5-.069),
          len,.122,.238+.077*Math.cos(j*4.8+x),chips[(j+seed+2)%6],.078*u,.04*v)
      }
    }
  }
}

export function broken(f,l,r,base,top,d=1){
  // Slipped beds alternate with slopes of exposed core. Keep the
  // skyline continuous through the rubble and both skins. Collision
  // still follows the individual lengths above ankle height.
  const n=Math.ceil((r-l)/.366),step=(r-l)/n
  const path=new T.Shape()
  path.moveTo(l,base)
  let last=base,raised=false
  for(let i=0;i<n;i++){
    const a=l+i*step,b=a+step,x=(a+b)/2
    const u=Math.sin(8.2*x+base),v=Math.cos(x*3.77)
    const y=Math.max(base+.003,top(x))
    if(y<base+.014){
      if(i)path.lineTo(a,base+.003)
      last=base+.003
      continue
    }
    const y0=Math.max(base+.004,.73*y+.27*(i?last:y)+.056*u)
    path.lineTo(a,y0)
    path.lineTo(x-.04,Math.max(base+.004,y+.054*v))
    path.lineTo(b-.034,Math.max(base+.004,y-.037*u))
    if(base<1.7&&y>.24)f.block(x,0,step,d)
    last=y
    raised=true
    const h=.137+.058*u
    f.box(x,y-.012,.022*u,step+.023,h,d+.067*v,chips[i%6],0,.178*u)
    if(v>.1){
      const k=u<0?-1:1
      f.box(x,y+.086,k*.14*d,step*.87,.135,d*.61,grey,.076*v,-.208*u)
      if(u>.48)f.ball(x,y+.153,.092*d,.23,.123,.22,moss)
    }
  }
  if(raised){
    path.lineTo(r,last)
    path.lineTo(r,base)
    infill(f,path,d)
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
  // Keep edge losses the size of one stone on long panels too.
  // Broad sheltered islands survive on the reveals, with smaller
  // flakes coming free along the margins of the plaster.
  const shape=new T.Shape(),n=Math.ceil((w+h)*5.5)
  for(let j=0;j<n;j++){
    const a=j*2*pi/n,t=Math.cos(a),u=Math.sin(a)
    const r=.887+.068*Math.sin(3*a+x)+.052*Math.sin(5*a+y)
    const chip=.063*Math.sin(11*a+y)+.048*Math.sin(j*2.16+x)
    const X=x+Math.sign(t)*Math.pow(Math.abs(t),.545)*(w*.49*r+chip)
    const Y=y+Math.sign(u)*Math.pow(Math.abs(u),.545)*(h*.49*r+chip)
    if(j)shape.lineTo(X,Y)
    else shape.moveTo(X,Y)
  }
  const {vertices,pose}=wallInfill(f,material('render',tint))
  const lime=new T.ShapeGeometry(shape).toNonIndexed()
  if(z<0){
    const p=lime.attributes.position
    for(let j=0;j<p.count;j+=3){
      const x=p.getX(j),y=p.getY(j)
      p.setXY(j,p.getX(j+1),p.getY(j+1))
      p.setXY(j+1,x,y)
    }
  }
  lime.translate(0,0,z).applyMatrix4(pose)
  vertices.push(...lime.attributes.position.array)
}

// Intersecting barrel vaults. Four webs run from the diagonal ribs to
// the wall and transverse arches. The aisle is clear beneath each rib.
export function bay(f,x,z,y,r,d,rise,rose){
  const points=[]
  for(const k of sides)for(const swap of [false,true]){
    const p=(j,edge)=>{
      const t=Math.sin(j*pi/20),u=k*(edge?1:Math.abs(t))
      return [x+r*(swap?t:u),y+rise*Math.cos(j*pi/20),z+d*(swap?u:t)]
    }
    for(let j=-10;j<10;j++){
      if(j>-10)points.push(...p(j,0),...p(j,1),...p(j+1,0))
      if(j<9)points.push(...p(j,1),...p(j+1,1),...p(j+1,0))
    }
  }
  // The rib is set into both webs. Two fillets border a projecting
  // roll which reaches the carved boss and the respond capital.
  const draw=loft(f,185),stone=new T.Color(pale)
  const rib=[[-.114,.052],[-.103,-.048],[-.064,-.052],[-.037,-.113],[.037,-.113],[.064,-.052],[.103,-.048],[.114,.052]]
  const span=Math.hypot(r,d)
  for(const k of sides){
    const rings=[]
    for(let j=-10;j<=10;j++){
      const a=j*pi/20,c=Math.cos(a),s=Math.sin(a)
      rings.push(rib.map(([u,v])=>{
        const t=s*(1+v/span)
        return [x+k*r*t+d*u/span,y+(rise+v)*c,z+d*t-k*r*u/span]
      }))
    }
    draw(stone,rings)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.computeVertexNormals()
  const web=new T.Mesh(geo,vaultMaterial)
  web.castShadow=web.receiveShadow=true
  f.add(web)
  f.cyl(x,y+rise-.077,z,.264,.224,.163,ashlar,12)
  // Emery p.118: oak leaf and rose. Their radial arrangement and
  // sequence here are inferred. Model ridges in relief on the underside.
  const q=mouldings(f),cream=new T.Color(ashlar)
  const count=rose?5:6
  for(let i=0;i<count;i++){
    const a=i*2*pi/count,c=Math.cos(a),s=Math.sin(a)
    const tip=(t,u,v)=>[x+t*c-u*s,y+rise-.14-v,z+t*s+u*c]
    const leaf=rose?[[0,0],[.1,.078],[.18,.11],[.249,.08],[.293,0]]:
      [[0,0],[.109,.062],[.125,.029],[.18,.087],[.213,.053],[.248,.093],[.284,.061],[.309,0]]
    for(const k of sides)for(let j=1;j<leaf.length;j++){
      const [t,w]=leaf[j-1],[T,W]=leaf[j]
      q(rose?cream:stone,tip(t,0,.108-.18*t),tip(t,k*w,.031),tip(T,k*W,.031),tip(T,0,.108-.18*T))
      q(cream,tip(t,k*w,.032),tip(t,k*w,-.044),tip(T,k*W,-.044),tip(T,k*W,.032))
    }
  }
  f.cyl(x,y+rise-.228,z,rose?.108:.087,.078,.09,pale,9)
}

export function returnWall(s,x,z){
  return face(s,x,z,-pi/2)
}
