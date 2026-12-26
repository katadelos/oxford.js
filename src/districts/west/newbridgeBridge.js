import {BufferGeometry,Color,DataTexture,DoubleSide,Float32BufferAttribute,Mesh,MeshLambertMaterial} from 'three'
import {site} from '../../core/site.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'
import {building} from '../../architecture/building.js'
import {stoneBridge} from '../../architecture/stoneBridge.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {loft,sweep} from '../../architecture/geometry/surfaces.js'
import {roadMaterials} from '../../landscape/sett.js'

// 1900. OS Newbridge SP4001 BM 219.8 ft (parapet, 3.0 m above datum),
// BM 215.3 at the mill. NHLE 1368262, 1048348. Parker POX0202252
// shows the uneven crest, pointed entries and the low shoulders of the
// outside eyes. Thacker, Stripling Thames (1909): round flood arches.
// Count south of May Bush from Carmichael, New Bridge p.2. Stations,
// ring sections, mill spans and residual ribs are reconstructions.
const stone=material('weatheredAshlar','#b3a48b')
const dress=['#c2b397','#bbab91','#ccbc9f','#b7a588','#bfae94']
const chalk=new Color('#c6b798'),worn=new Color('#b0a086'),wet=new Color('#91826d')
const cap=[[-.245,-.066],[-.245,.038],[-.207,.076],[0,.101],[.207,.076],[.245,.038],[.245,-.066]]
function crossing(id,a,b,dx,dz,width,y,apron,water,piers,fall){
  const length=Math.hypot(dx,dz)
  return {id,a,b,c:dx/length,s:dz/length,angle:Math.atan2(dz,dx),width,y,water,apron,r:length/2,piers,fall}
}
const river=crossing('thames',-10637.2,5101,-4,42,4.9,2.16,6,-1.89,[-14.65,-7.57,-.19,7.33,14.48],[.37,.56])
const flood=crossing('flood',-10640.25,5163.5,-.5,37,5.4,1.26,7,-1.17,[-12.54,-6.29,0,6.29,12.54],[.19,.13])
const bridges=[river,flood,
  crossing('relief',-10851,4707,12,4.5,5.3,1.34,8,-1.18,[],[.11,.12]),
  crossing('mill-tail',-10803,4725,14,5.25,5.3,1.28,8,-1.24,[],[.11,.13])]

// The upstream wing follows the last turn from Standlake on SP4001.
// Keep the outside wheel line inside it as the approach straightens.
const splay=1.63
const camber=(q,z)=>.036*Math.min(1,(2*z/q.width)**2)

function grade(q,x){
  const u=Math.abs(x),drop=q.fall[x<0?0:1]
  if(u<=q.r)return q.y-drop*u/q.r
  const end=Math.sign(x)*(q.r+q.apron)
  const h=heightAt(...world(q.a+q.c*end,q.b+q.s*end))+.048
  return q.y-drop+(h-q.y+drop)*(u-q.r)/q.apron
}

// The bend is already under way at the end of the upstream parapet.
// Bring the gravel round with it. The river bed cuts under the outer
// wheel track on the coarse terrain grid, particularly at the last yard.
// t is the distance back from the landing along the bridge axis.
const approachEnd=-river.r-river.apron
const axis=t=>splay/2+1.073*t
const half=t=>river.width/2+splay/2+Math.min(1,t/3.5)*1.66
function bankHeight(t,z){
  const x=approachEnd-t,{a,b,c,s}=river
  return heightAt(...world(a+c*x-s*z,b+s*x+c*z))
}
function approachHeight(t,z){
  const offset=z-axis(t),u=Math.min(1,t/3.5)
  const at=i=>i?bankHeight(i,axis(i))+.025:grade(river,approachEnd)
  const i=Math.floor(t),start=at(i),y=start+(at(i+1)-start)*(t-i)
  const fall=camber(river,z)*(1-u)+camber(river,offset*.65)*u
  const fade=Math.min(1,Math.max(0,Math.abs(offset)-half(t),(t-11)/3))
  const ground=bankHeight(t,z)
  return Math.max(y-fall,ground+.052*Math.min(1,t))*(1-fade)+(ground-.085)*fade
}
// Spread the end of the metalling back into the verges. The shoulders
// on each side meet the ground at different heights.
const runout=1.86
function toe(q,x,z){
  const end=Math.sign(x)*(q.r+q.apron),u=(x-end)*Math.sign(x)/runout
  const bank=heightAt(...world(q.a+q.c*x-q.s*z,q.b+q.s*x+q.c*z))
  return (grade(q,end)-camber(q,z))*(1-u)+(bank-.018)*u
}
export function bridgeDeck(a,b){
  if(a< -10869||a> -10626||b<4696||b>5192)return null
  for(const q of bridges){
    const u=a-q.a,v=b-q.b,x=u*q.c+v*q.s,z=v*q.c-u*q.s
    if(q===river&&x<approachEnd){
      const t=approachEnd-x
      if(t<14&&Math.abs(z-axis(t))<half(t)+1)
        return Math.max(approachHeight(t,z),heightAt(...world(a,b)))
    }
    const t=Math.abs(x)-q.r-q.apron
    if(t>0){
      if(t<runout&&Math.abs(z)<q.width/2+.4)return Math.max(toe(q,x,z),heightAt(...world(a,b)))
      continue
    }
    const extra=q===river&&z>0&&x< -q.r?splay*(-q.r-x)/q.apron:0
    const offset=Math.abs(z)-q.width/2-extra
    if(offset>.05&&(q!==river||!q.piers.some(p=>Math.abs(x-p)+offset<=1.12)))continue
    return Math.max(grade(q,x)-camber(q,z),heightAt(...world(a,b)))
  }
  return null
}

// The three arrises of each refuge stand directly over the cutwater.
// A flat triangle at deck level fills the recess, inside the splayed
// parapet; take collision along its two returns, never across the mouth.
function refuge(f,x,k,z,base,h){
  const ring=(y,d)=>[[x-d,y,k*(z-.12)],[x,y,k*(z+d-.12)],[x+d,y,k*(z-.12)]]
  loft(f,worn,[ring(base,1.35),ring(h-.15,1.35),ring(h,1.32)],{smooth:false,caps:true,range:1600})
  loft(f,wet,[ring(base,1.42),ring(base+1.34,1.42),ring(base+1.46,1.35)],{smooth:false})
  for(const j of sides){
    const r=face(f,x+j*.58,k*(z+.38),k*j*pi/4)
    r.box(0,h+.325,0,1.79,.91,.394,stone)
    r.obstacle(0,0,1.71,.4)
  }
  sweep(f,chalk,[[x-1.24,h+.775,k*z],[x,h+.789,k*(z+1.19)],[x+1.24,h+.775,k*z]],
    cap,{caps:true,closed:true,range:1600})
}

// Lateral rib remnants under the middle openings. Follow the two
// centres used by stoneBridge; the apex is sharp even from the bank.
function ribs(f,{x,span,rise,spring,crownSlope},z){
  const b=span/2,d=(b*b+rise*rise)/(2*(rise-crownSlope*b))
  const u=d*crownSlope,r=Math.hypot(u,d),top=Math.atan(crownSlope),bottom=Math.atan2(b+u,d-rise)
  const path=Array.from({length:21},(_,i)=>{
    const t=(i-10)/10,a=top+Math.abs(t)*(bottom-top)
    return [x+Math.sign(t)*(r*Math.sin(a)-u),spring+rise-d+r*Math.cos(a),z]
  })
  sweep(f,worn,path,[[-.035,-.128],[.115,-.128],[.163,-.085],[.163,.085],[.115,.128],[-.035,.128]],
    {up:[0,0,1],closed:true,caps:true})
}

function rail(f,x,X,z,y,Y){
  const l=X-x,d=Y-y,t=Math.atan2(d,l)
  f.box((x+X)/2,(y+Y)/2+.32,z,Math.hypot(l,d)+.018,.918,.406,stone,0,t)
  f.obstacle((x+X)/2,z,l,.406)
  const n=Math.ceil(l/1.18)
  for(let i=0;i<n;i++){
    const at=u=>[x+l*u,y+d*u+.779,z]
    sweep(f,i%5===2?worn:chalk,[at(i/n),at((i+1)/n)],cap,{closed:true,caps:i===0||i===n-1,range:1600})
  }
}

// Harder lines of wear in the loose surface between the parapets.
// Lay a single cambered surface, returning the edges over the spandrels.
const gravel=new Color('#fffaf6'),grit=new Color('#f5ede3'),track=new Color('#e8e1d7')
let metal
function roadSkin(){
  // A small sample of the very same broken flint as the ground pass.
  // Reuse one texture for the four decks. Only the arches and parapets
  // cast shadows, to keep the shallow surface free from self-shadow.
  const source=roadMaterials(),n=128,pixels=new Uint8Array(n*n*4)
  const {data,width}=source.image
  for(let i=0;i<n;i++)pixels.set(data.subarray(4*i*width,4*(i*width+n)),4*i*n)
  const map=new DataTexture(pixels,n,n)
  for(const key of ['wrapS','wrapT','colorSpace','anisotropy','minFilter','magFilter','generateMipmaps'])
    map[key]=source[key]
  map.needsUpdate=true
  return new MeshLambertMaterial({map,vertexColors:true,side:DoubleSide})
}

function surfacing(f,q,level){
  const vertices=[],uv=[],colours=[],indices=[]
  function draw(colour,...points){
    const i=vertices.length/3
    for(const [x,y,z] of points){
      vertices.push(x,y,z)
      uv.push(x+.14*z+.03*Math.sin(3*z),z-.14*x+.039*Math.sin(1.57*x))
      colour.toArray(colours,colours.length)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  const r=q.r,end=r+q.apron
  if(q===river)turning(f,draw)
  for(const k of sides){
    carriage(f,draw,q,0,k*r,level(0),level(k*r))
    carriage(f,draw,q,k*r,k*end,level(k*r),level(k*end),q===river&&k<0?splay:0)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setAttribute('color',new Float32BufferAttribute(colours,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new Mesh(g,metal??=roadSkin())
  mesh.receiveShadow=true
  f.add(mesh)
}

function turning(f,draw){
  let previous
  for(let t=0;t<=14;t++){
    const centre=axis(t),r=half(t),s=Math.min(1,t/3.5)
    const groove=centre*s,scale=1+.44*s
    const row=[centre-r-1,centre-r,groove-scale*1.05,groove-scale*.74,groove,
      groove+scale*.74,groove+scale*1.05,centre+r,centre+r+1]
      .map(z=>[approachEnd-t,approachHeight(t,z)-f.datum,z])
    if(previous)for(let i=1;i<row.length;i++){
      const c=i===3||i===6?track:i===1||i===8?grit:gravel
      draw(c,previous[i-1],previous[i],row[i],row[i-1])
    }
    previous=row
  }
}

function carriage(f,draw,bridge,x,X,y,Y,spread=0){
  const n=Math.ceil(Math.abs(X-x)/2.4),r=bridge.width/2+.4
  const section=u=>{
    const a=x+(X-x)*u,b=y+(Y-y)*u
    const drift=.071*Math.sin(.451*a),edge=r+u*spread
    const road=[-r,-1.52,-1.05+drift,-.74+drift,0,.74+drift,1.05+drift,1.58,edge]
    return [[a,b-.154,-r],...road.map(z=>[a,b-camber(bridge,z),z]),[a,b-.154,edge]]
  }
  let p=section(0)
  for(let i=1;i<=n;i++){
    const q=section(i/n)
    for(let j=1;j<q.length;j++){
      const colour=j===4||j===7?track:j<=2||j>=9?grit:gravel
      draw(colour,p[j-1],p[j],q[j],q[j-1])
    }
    p=q
  }
  if(Math.abs(X)>bridge.r&&!spread){
    const end=X+Math.sign(X)*runout
    const foot=([,,z])=>[end,toe(bridge,end,z)-f.datum,z]
    for(let i=2;i<p.length-1;i++)draw(i===4||i===7?track:gravel,p[i-1],p[i],foot(p[i]),foot(p[i-1]))
    for(const j of [1,p.length-2]){
      const [a,,z]=p[j],low=foot(p[j])
      draw(grit,[a,Y-.534,z],p[j],low,[end,low[1]-.21,z])
    }
  }
}

function masonry(q,prefix){
  const f=site(0,0,q.a,q.b,q.angle),r=q.r,w=q.width+.8,base=q.water-f.datum-1.13
  const level=x=>grade(q,x)-f.datum,road=level(0),main=q===river
  const model=building(face(f,0,w/2),{id:prefix+q.id,period:1900,width:2*r,depth:w,
    base,eaves:road+.88,wall:stone,source:'OS SP4001. NHLE 1368262. POX0202252 (1911).',
    inferred:'Span stations, soffit and approach grades.'})
  const side=model.elevation('upstream',face(f,0,w/2))
  const centres=[-r,...q.piers,r],arches=[]
  for(let i=1;i<centres.length;i++){
    const a=centres[i-1],b=centres[i],x=(a+b)/2
    const span=b-a-(main?1.73:q===flood?1.22:2.5)
    const rise=main?span*.505:q===flood?1.41:1.22
    const spring=level(x)-(main?.86:q===flood?.55:.5)-rise
    const arch={x,span,rise,spring,crownSlope:main?.505:0,stones:main?20:q===flood?16:22}
    arches.push(arch)
    side.part('arch-'+i,{kind:'passage',x,y:(base+spring+rise)/2,width:span,height:spring+rise-base,rise})
    if(main&&i>1&&i<6)for(const k of sides)ribs(f,arch,k*(w/2-.54))
  }
  stoneBridge(f,{length:2*r,width:w,base,bed:x=>level(x)-.146,wall:stone,arches,
    ringWidth:main?.39:.287,dress})
  surfacing(f,q,level)
  const end=r+q.apron
  for(const k of sides){
    const z=k*(q.width/2+.2),e=level(k*r),bank=level(k*end)
    const spread=main&&k<0?splay:0
    for(const j of sides){
      if(spread&&j<0){
        const wing=face(f,-end,-z+spread,Math.atan2(spread,q.apron))
        rail(wing,0,Math.hypot(q.apron,spread),0,bank,e)
        continue
      }
      rail(f,Math.min(k*end,k*r),Math.max(k*end,k*r),j*z,k<0?bank:e,k<0?e:bank)
    }
    // Solid wing behind each landing, cut to the same fall as the road.
    const cheek=(x,y,u)=>[[x,base,-w/2],[x,y-.154,-w/2],[x,y-.154,u],[x,base,u]]
    loft(f,worn,[cheek(k*r,e,w/2),cheek(k*end,bank,w/2+spread)],{smooth:false,caps:true,range:1600})
    const points=main?centres:[-r,0,r]
    for(let i=1;i<points.length;i++){
      const x=points[i-1]+(main&&i>1?1.16:0),X=points[i]-(main&&i<points.length-1?1.16:0)
      rail(f,x,X,z,level(x),level(X))
    }
    if(main)for(const x of q.piers)refuge(f,x,k,Math.abs(z),base,level(x))
    if(main)for(const x of q.piers){
      for(const j of sides){
        const u=x+j*.93,h=q.water-f.datum
        f.box(u,h-.37,k*(w/2+1.57),.216,2.62,.23,'#594632')
        f.box(u,h+.59,k*(w/2+1.57),.242,.098,.249,'#433e34')
      }
      for(const y of [.13,.63])f.box(x,q.water-f.datum+y,k*(w/2+1.716),2.28,.196,.128,'#73583a')
    }
  }
}
export function crossings(prefix){
  for(const q of bridges)masonry(q,prefix)
}
