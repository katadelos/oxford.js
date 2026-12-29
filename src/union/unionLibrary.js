import * as T from 'three'
import {placed,retain} from '../core/placement.js'
import {ivy} from '../landscape/shoots.js'
import {shrub} from '../landscape/trees.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {insetContour} from '../architecture/stoneTrace.js'
import {samples,cap,sweep,revolve} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {leaf,red,slate,lead} from './woodward.js'
import {oak,wood,brass,casework,gallery,portal,readingLight,roseWindow,bracket,pendant} from './libraryJoinery.js'

// Woodward's debating hall of 1857, used as the library from 1879.
// OS polygon, EA 1 m ridge, HE 1068789. Oxford Union Library, A brief history of
// the Union Library (1873 and 1909). Compare D. Lanigan, The Jovial
// Campaign, plates 22–24, for the bellcast eaves, sixfoils, arch braces
// and lower bookcases. The mural and ceiling paintings are interpretations.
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
      const w=13+Math.floor(rand()*31),h=45+rand()*19
      g.fillStyle=leather[Math.floor(rand()*leather.length)]
      g.fillRect(x,y-h,w,h)
      g.fillStyle='#f4d8a52e';g.fillRect(x+1,y-h,2,h)
      g.fillStyle='#b99963'
      for(let a of [5,10,23,h-7])g.fillRect(x+1,y-h+a,w-2,1.7)
      for(let a of [13,16,19])g.fillRect(x+2,y-h+a,w-4,1.4)
      x+=w+1
    }
    g.fillStyle='#573222';g.fillRect(0,y,1024,7)
    g.fillStyle='#986948';g.fillRect(0,y,1024,1)
  }
}

// Arthurian subjects after Lanigan, The Jovial Campaign and plates 25,
// 26. The two roses interrupt every scene. The Grail field uses the gap
// above the sleeping figure, the sunflower heads rise between the cuts.
// Free decorative interpretation, including the order round the room.
function mural(g,i){
  const ochre='#d7a35b',ink='#2a1d18'
  function oval(x,y,w,h,c,a=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()
  }
  function poly(c,...pts){
    g.fillStyle=c;g.beginPath()
    for(let k=0;k<pts.length;k+=2)g.lineTo(pts[k],pts[k+1])
    g.closePath();g.fill()
  }
  const water=i===3||i===6,greenwood=i===1||i===2||i===4
  const sky=g.createLinearGradient(0,0,0,448)
  sky.addColorStop(0,water?'#182938':greenwood?'#1c2c22':'#381e20')
  sky.addColorStop(.669,water?'#687d89':greenwood?'#585130':'#915331')
  sky.addColorStop(1,'#392821')
  g.fillStyle=sky;g.fillRect(0,0,512,448)
  if(!greenwood){
    for(let k=0;k<16;k++){
      const x=k*35-11,y=252+43*Math.sin(k+i)
      g.fillStyle='#5e5340';g.fillRect(x,y,33,130)
      poly('#45392b',x-4,y,x+15,y-45,x+36,y)
      for(let f=0;f<3;f++)g.fillRect(x+5+8*f,y+6,3,12)
    }
  }
  if(water){
    g.fillStyle='#314447';g.fillRect(0,335,512,115)
    for(let j=0;j<13;j++)for(let k=0;k<14;k++)
      oval(41*k+13*Math.sin(j),339+7*j+Math.sin(k*6),7+4*Math.cos(j*k),1.3,'#94a58982')
    poly(ink,58,293,89,308,387,313,446,284,399,358,332,371,126,364)
    poly(ochre,63,302,111,318,387,324,441,293,391,332,110,326)
  }
  for(let j=0;j<(greenwood?10:3);j++){
    const x=16+(j*191+30*i)%456
    g.beginPath();g.moveTo(x,greenwood?448:121)
    g.bezierCurveTo(x+74,201,x-55,162,x+7,0)
    g.strokeStyle='#362f20';g.lineWidth=greenwood?13:6;g.stroke()
  }
  for(let k=0;k<(greenwood?674:398);k++){
    const x=(k*183+i*67)%512,y=(k*129)%420
    if(y>80&&x>38&&x<478&&!greenwood)continue
    oval(x,y,4,11,k%3?'#586336':'#a27d37',Math.sin(k))
    if(k%7===0)oval(x,y,4,4,'#c1804c')
  }
  function figure(x,y,scale,tone,turn=0,crown=false,halo=false){
    g.save();g.translate(x,y);g.rotate(turn);g.scale(scale,scale)
    if(halo){oval(0,0,36,36,ochre);oval(0,0,32,32,'#743c23')}
    oval(-2,1,22,33,ink)
    oval(4,2,17,23,'#b47c50');oval(9,3,12,16,'#da9d69')
    poly('#d69365',16,-2,23,7,14,7)
    for(let k=0;k<4;k++)oval(-13-k*3,10+k*8,5,22,'#6b3a26',.18)
    poly(tone,-16,18,16,18,31,36,41,76,31,86,51,235,-58,235,-36,73,-31,35)
    for(let j=-3;j<=3;j++){
      const u=j*9
      poly(j%2?'#301b194d':'#eeb27540',u,79,u*1.46,232,u*1.75+8,234)
    }
    poly('#e1b865',-28,27,0,53,24,28,0,58)
    poly('#46291b',-33,38,-7,79,-18,91,-44,65)
    poly('#9f6c3b',-36,34,-18,70,-23,79,-41,63)
    if(crown)poly(ochre,-16,-15,-20,-34,-5,-25,0,-39,6,-25,20,-35,15,-15)
    oval(10,0,3,1.5,ink);oval(14,12,4,1,'#9d5144')
    oval(-14,79,12,6,'#e1a775',-.3);oval(9,71,9,6,'#dca577')
    g.restore()
  }
  const crimson='#8a3426',teal='#265150',gold='#956232',steel='#53636a'
  if(i===0){
    figure(39,77,1.16,crimson,.074,false,true)
    figure(255,104,1.158,teal,-.042,false,true)
    figure(111,354,1.261,steel,-1.54)
    g.fillStyle=ochre;g.fillRect(248,167,7,31)
    poly(ochre,228,146,274,146,258,169,244,169)
    oval(252,197,18,3,ochre)
  }else if(i===2){
    figure(54,238,.728,steel,.05)
    figure(407,73,.57,crimson,-.04)
    figure(461,64,.562,gold,.21)
    for(const [x,y,r] of [[118,332,23],[249,213,34],[291,287,34],[424,314,29]]){
      poly('#384127',x-3,y,x+4,y,x+18,448,x+11,448)
      for(let k=0;k<17;k++){
        const a=k*pi*2/17
        oval(x+r*.72*Math.cos(a),y+r*.72*Math.sin(a),r*.391,r*.122,ochre,a)
      }
      oval(x,y,r*.462,r*.472,'#502718')
    }
  }else if(water){
    figure(211,163,.65,teal,.037)
    figure(268,103,.92,crimson,-.082,true)
    if(i===6){
      poly('#d99860',433,365,446,366,467,265,452,265)
      poly('#d1bc91',456,282,466,282,462,121)
      g.fillStyle=ochre;g.fillRect(439,246,44,6)
    }else figure(98,284,.697,gold,-1.52)
  }else{
    const cloth=[teal,crimson,gold,steel]
    figure(248,112+(i%2)*26,1.29,cloth[i%4],i%2?.083:-.104,i===5||i===9,i===7)
    if(i!==8)figure(55,174,.947,cloth[(i+1)%4],.084)
    if(i!==4)figure(449,125,1.045,cloth[(i+2)%4],-.091)
    if(i===4)for(const x of [358,414,468])figure(x,282,.664,cloth[x%3],-.101)
    if(i===1)figure(346,375,.814,steel,1.287)
  }
  // Distemper applied directly to the washed brick. The low relief
  // remains visible through the picture, particularly in the shadows.
  for(let j=0;j<53;j++){
    const y=j*8.75
    for(let k=-1;k<20;k++){
      const x=(k+.5*(j%2))*27.3
      g.fillStyle=1+Math.cos(j*45+k*193)>.93?'#e7bd8320':'#25191323'
      g.fillRect(x,y,26.75,8.18)
      g.fillStyle='#190e0c42';g.fillRect(x,y,26.91,.56)
    }
  }
  const shade=g.createRadialGradient(256,237,82,256,237,333)
  shade.addColorStop(0,'#381e1711');shade.addColorStop(1,'#1c100ed4')
  g.fillStyle=shade;g.fillRect(0,0,512,448)
}

const corners=[[-2,-9.65],[2,-9.65],[4.9,-6.08],[4.9,0],[4.9,6.08],
  [2,9.65],[-2,9.65],[-4.9,6.08],[-4.9,0],[-4.9,-6.08]]
const D=[-1,1],pi=Math.PI
const boards=material('floorboard','#875331'),plaster=material('render','#decca6')
const edge=material('wood','#aa6942'),green=material('paint','#395344')

// A single sheet painted around the actual cuts. The masonry, mural
// and lead all meet the same six cusps when seen from the gallery.
function fresco(f,roses,map){
  const w=f.w-.155,lo=7.364,hi=11.48
  const outline=[[-w/2,lo],[w/2,lo],[w/2,hi],[-w/2,hi]]
  const path=points=>points.map(([x,y])=>new T.Vector2(x,y))
  const geometry=new T.BufferGeometry()
  geometry.setIndex(T.ShapeUtils.triangulateShape(path(outline),roses.map(path)).flat())
  const pos=[],uv=[]
  for(const [x,y] of [outline,...roses].flat()){
    pos.push(x,y,-.423)
    uv.push(.5-x/w,(y-lo)/(hi-lo))
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  f.add(new T.Mesh(geometry,map))
}

// The 1875 ceiling uses the paler ground. A flowering branch winds
// between the rafters, with leaves growing from both sides of the stem.
function bough(g){
  g.fillStyle='#d1b386'
  g.fillRect(0,0,512,1024)
  for(let i=0;i<9;i++){
    const x=(i+.5)*512/9,X=y=>x+9*Math.sin(y*pi/64)
    g.strokeStyle='#745234';g.lineWidth=2.7
    g.beginPath()
    for(let y=0;y<=1024;y+=4)g.lineTo(X(y),y)
    g.stroke()
    for(let j=0;j<32;j++){
      const y=(j+.5)*32,k=j%2?1:-1
      g.save();g.translate(X(y),y)
      for(const d of D){
        g.save();g.scale(d,1);g.rotate(d*k*.421)
        g.fillStyle=k>0?'#3e5240':'#536343'
        g.beginPath();g.moveTo(0,0)
        g.bezierCurveTo(9,-14,15,-2,21,-11)
        g.bezierCurveTo(16,1,9,4,0,0);g.fill()
        g.restore()
      }
      if(j%4===0)for(let l=0;l<5;l++){
        g.rotate(2*pi/5)
        g.fillStyle='#943d28';g.beginPath();g.ellipse(0,4.5,2.6,4.3,0,0,2*pi);g.fill()
      }
      g.restore()
    }
  }
}

const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function roof(b){
  // The slopes flare over the gutters. In section the stained arch
  // springs far below the change of pitch, leaving an open spandrel.
  const eaves=insetContour(corners,-.251).map(([x,z])=>[x,11.433,z])
  const ridge=corners.map(([,z])=>[0,18.96,Math.sign(z)*5.32])
  const feet=insetContour(corners,.43)
  const faces=[],lining=[],uv=[]
  function panel(A,B,C,D){
    lining.push(...A,...B,...C)
    uv.push(0,0,1,0,1,1)
    if(C[0]!==D[0]||C[2]!==D[2]){
      lining.push(...A,...C,...D)
      uv.push(0,0,1,1,0,1)
    }
  }
  const rib=[[-.108,-.09],[-.088,-.13],[.088,-.13],[.108,-.09],[.108,.135],[-.108,.135]]
  for(let i=0;i<10;i++){
    const j=(i+1)%10
    const a=eaves[i],z=eaves[j],A=ridge[i],Z=ridge[j]
    const bend=(p,r)=>lerp(p,r,.096).map((v,k)=>k===1?v-.219:v)
    const k=bend(a,A),l=bend(z,Z)
    faces.push([a,z,l,k],A[2]===Z[2]?[k,l,A]:[k,l,Z,A])
    // Three vents on each short face as seen in the garden oblique.
    const count=i===2||i===3||i===7||i===8?4:3
    for(let n=0;n<count;n++){
      const t=(n+.5)/count,p=lerp(lerp(k,A,.281),lerp(l,Z,.281),t)
      const v=retain(placed(b,p[0],p[2],Math.atan2(l[2]-k[2],k[0]-l[0]),p[1]),'hip-vent')
      const draw=mouldings(v,640)
      draw(wood,[-.157,-.052,.036],[.157,-.052,.036],[0,.179,.036])
      for(const d of D){
        draw(lead,[d*.189,-.065,.051],[0,.213,.051],[0,.233,-.229])
        v.beam(d*.189,-.065,.051,0,.213,.051,.035,lead)
      }
    }
    const foot=t=>[feet[t][0],11.429,feet[t][1]]
    const hip=t=>[ridge[t][0],18.451,ridge[t][2]]
    const knee=t=>lerp(foot(t),hip(t),.169).map((v,n)=>n===1?v+.595:v)
    const u=foot(i),v=foot(j),U=knee(i),V=knee(j),H=hip(i),J=hip(j)
    panel(u,v,V,U)
    panel(U,V,J,H)
    for(let h=1;h<9;h++){
      const t=h/9
      b.beam(...lerp(u,v,t),...lerp(U,V,t),.073,oak)
      if(H[2]!==J[2]||h%2===0)b.beam(...lerp(U,V,t),...lerp(H,J,t),.066,oak)
    }
    for(const t of [.24,.54,.82]){
      const p=lerp(U,H,t),q=lerp(V,J,t)
      b.beam(p[0],p[1]-.051,p[2],q[0],q[1]-.051,q[2],.125,oak)
    }
    b.beam(...u,...U,.147,edge)
    b.beam(...U,...H,.172,oak)
    const arch=samples(14,t=>{
      const [x,,z]=lerp(u,H,t*t)
      return [x,7.197+11.21*t,z]
    })
    const up=[u[2]-H[2],0,H[0]-u[0]]
    sweep(b,wood,arch,rib,{up,closed:true,caps:true})
    sweep(b,green,arch,[[-.113,-.085],[-.113,.064]],{up})
    // A gilded bead picks up the principal all the way to the ridge.
    sweep(b,brass,arch,[[-.115,-.047],[-.115,-.024]],{up})
    b.beam(...u,...arch[6],.145,oak)
  }
  roofPlanes(b,{faces,colour:slate,thickness:.103})
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(lining,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  b.add(new T.Mesh(geo,paint(512,1024,bough)))
  b.box(0,18.4,0,.302,.277,10.735,oak)
  for(const d of D)revolve(b,brass,[[18.944,.095],[19.124,.078],[19.176,.092],[19.217,.046],[19.49,.015]],{z:d*5.32,steps:10,caps:true})
}

function galleryDeck(b){
  const deck=insetContour(corners,.361),edgePlan=insetContour(corners,1.614)
  const draw=mouldings(b,640)
  for(const [i,p] of deck.entries()){
    const j=(i+1)%10
    for(const y of [3.971,4.174]){
      draw(wood,...[p,deck[j],edgePlan[j],edgePlan[i]].map(([x,z])=>[x,y,z]))
    }
  }
  const cornice=(plan,y,section,col)=>course(b,col,plan.map(([x,z])=>[x,y,z]),section,{loop:true,caps:false})
  cornice(edgePlan,4,[[-.087,-.123],[.031,-.123],[.055,-.102],[.055,-.046],[.022,-.015],
    [.022,.103],[.061,.133],[.061,.188],[-.087,.188]],oak)
  cornice(edgePlan,4,[[.014,.043],[.039,.043],[.039,.073],[.016,.073]],brass)
  const rail=insetContour(corners,1.517)
  cornice(rail,5.128,[[-.049,-.053],[.049,-.053],[.073,-.017],[.073,.024],[.039,.047],[-.039,.047],[-.073,.021],[-.073,-.019]],oak)
  cornice(rail,4.757,[[-.024,-.023],[.024,-.023],[.024,.023],[-.024,.023]],brass)
  return rail
}

export function unionLibrary(s){
  const b=placed(s.level(222.5,220.4),222.5,220.4,.335,0)
  const model=building(b,{id:'union/old-library',width:9.8,depth:19.3,wall:red,eaves:11.52,roof:{rise:7.44},
    period:1909,outline:corners.map(p=>b.survey(...p)),
    source:'HE 1068789. OS 25-inch and EA DSM. Oxford Union archive. Lanigan, The Jovial Campaign, plates 22–24.',
    inferred:'Desk positions, side lights, gallery fittings, garden opening, painted decoration and lamp hardware.'})
  const rail=galleryDeck(b)
  const draw=mouldings(b,640)
  cap(draw,boards,corners.map(([x,z])=>[x,.12,z]))
  const shelves=[]
  const panels=Array.from({length:10},(_,i)=>paint(512,448,g=>mural(g,i)))
  const cornersAt=insetContour(corners,.707)
  // Each face has its own upper painting, including the two stations
  // midway down each straight side. Return the bookcases into the cants.
  for(let i=0;i<10;i++){
    const j=(i+1)%10
    const f=leaf(b,model,'panel-'+i,corners[j],corners[i],11.559,plaster)
    const w=f.w,door=i===2||i===9,doorX=i===2?.471:0
    const station=([x,z])=>{
      const [u,v]=corners[i],[a,c]=corners[j]
      return ((x-(a+u)/2)*(u-a)+(z-(c+v)/2)*(v-c))/w
    }
    const l=station(cornersAt[j]),r=station(cornersAt[i])
    const roses=D.map((k,t)=>roseWindow(f,'sixfoil-'+t,k*w*.219,Math.min(.837,w*.185)))
    fresco(f,roses,panels[i])
    function books(x,y,W,H,z){
      const [a,c]=f.point(x,z)
      shelves.push(new T.Matrix4().makeRotationY(f.yaw-b.yaw+pi).scale(new T.Vector3(W,H,1)).setPosition(a,y,c))
    }
    const cases=(x,X)=>casework(f,(x+X)/2,X-x,.374,3.358,books)
    const lit=[0,1,3,4,6,7,8].includes(i)
    if(door){
      portal(f,doorX,i===9)
      cases(l+.036,doorX-1.38)
      cases(doorX+1.38,r-.036)
    }else if(lit){
      const W=w>5?2.784:1.907
      readingLight(f,'reading',0,W)
      cases(l+.041,-W/2-.146)
      cases(W/2+.146,r-.041)
      const n=Math.ceil(W/.52),pitch=W/n,pen=retain(f,'apron-books')
      for(let j=0;j<n;j++)f.box((j+.5-n/2)*pitch,.574,-.591,.052,.754,.374,wood)
      for(const y of [.224,.597,.947])f.box(0,y,-.58,W,.052,.388,oak)
      for(let j=0;j<Math.floor(W/.086);j++){
        const h=.212+.026*(j%3)
        for(const y of [.26,.639])pen.box(-W/2+.045+j*.086,y+h/2,-.61,.081,h,.219,[oak,wood,green][j%3])
      }
    }else cases(l+.036,r-.036)
    f.finish(.765)
    // Lanigan pl. 22 shows a clipped climber turning this corner,
    // terminating below the string. Planting in 1909 is uncertain.
    if(i===0)ivy(f,[[1.824,4.643,.12,.144,2.642],[1.537,4.083,.066,.256,3.249],[1.016,5.716,.079,.728,1.288],
      [.781,6.926,.082,.966,.591],[1.639,6.238,.094,.28,1.191]])
    if(i===9)ivy(f,[[-1.801,3.876,.069,.234,3.389],[-1.277,5.679,.073,.683,1.127],
      [-1.49,6.677,.077,.596,.736],[-.623,6.821,.079,.519,.511]])
    casework(f,(l+r)/2,r-l-.072,4.457,7.236,books)
    bracket(f,l)
    gallery(f,station(rail[j]),station(rail[i]))
    f.box(l,5.893,-.54,.205,2.831,.334,wood)
    f.box(0,7.406,-.473,w,.144,.144,oak)
    f.box(0,11.341,-.473,w,.151,.141,oak)
  }
  // Long courses mitre round the polygon. The only lower course wraps
  // below the sixfoils, leaving the great area of bare red brick intact.
  for(const [y,col,depth,h] of [[7.925,lead,.112,.164],[11.174,wood,.068,.092],[11.365,lead,.263,.169]]){
    course(b,col,corners.map(([x,z])=>[x,y,z]).reverse(),
      [[-.031,-h/2],[depth-.035,-h/2],[depth,-h*.21],[depth,h*.328],[depth-.052,h/2],[-.031,h/2]],{loop:true,caps:false})
  }
  // Volume spines share one atlas. Cases, uprights and proud nosings
  // are solid structures on both levels.
  const cases=new T.InstancedMesh(new T.PlaneGeometry(),paint(1024,512,bindings),shelves.length)
  shelves.forEach((matrix,i)=>cases.setMatrixAt(i,matrix))
  cases.computeBoundingSphere()
  b.add(cases)
  roof(b)
  for(const z of [-5.25,0,5.25])pendant(b,z)
  furniture(b)
  // Leave the sweep up to the library door on the next facet clear.
  for(const [x,z,h] of [[-1.866,-11.297,2.436],[-.769,-11.529,2.777],[.206,-10.949,1.934],
    [-2.259,-10.247,1.359],[-.318,-12.168,1.102],[.843,-10.527,.769]])
    shrub(s,...b.survey(x,z),h)
}

function furniture(b){
  const cloth=material('render','#743226'),gold=material('paint','#be9b58'),paper=material('paint','#dfcea6')
  b.box(0,.133,0,6.276,.023,13.487,cloth)
  for(const d of D){
    for(const [x,w] of [[2.978,.058],[2.787,.022]])b.box(d*x,.149,0,w,.019,13.244,gold)
    b.box(0,.149,d*6.591,6,.019,.063,gold)
  }
  for(const t of D)for(let j=-2;j<=2;j++){
    // Two clear ways to the middle from the garden and cross passage.
    if(j===-1||j===-2&&t===-1)continue
    const u=t*2.528,v=j*2.687
    const p=retain(placed(b,u,v,-t*pi/2,0),'reading-desk')
    p.obstacle(0,0,1.916,1.183)
    course(p,oak,[[-.953,.875,-.564],[-.953,.875,.564],[.953,.875,.564],[.953,.875,-.564]],
      [[-.043,-.074],[.026,-.074],[.051,-.038],[.051,.023],[.026,.043],[-.043,.043]],{loop:true,caps:false})
    p.box(0,.862,0,1.911,.112,1.125,oak)
    p.box(0,.922,0,1.763,.018,.987,green)
    for(const k of D){
      p.box(k*.636,.742,0,.47,.214,.983,wood)
      p.box(k*.636,.742,.507,.398,.163,.063,oak)
      p.ball(k*.636,.726,.569,.038,.038,.043,brass)
      for(const d of D)revolve(p,wood,[[.15,.069],[.208,.081],[.289,.048],[.452,.037],[.514,.072],[.565,.054],[.614,.079],[.667,.08]],
        {x:k*.766,z:d*.425,steps:8,creases:[2,3,4,5]})
    }
    // Bound volume on a folded set of loose leaves.
    const book=placed(p,-.13,-.052,j*.11,0)
    book.box(0,.959,0,.742,.051,.458,cloth)
    for(const d of D){
      book.box(d*.169,.995,0,.335,.082,.429,paper,0,d*.102)
      for(let i=0;i<11;i++)book.box(d*.169,1.037,.155-.031*i,.231,.003,.007,'#93744f',0,d*.102)
    }
    p.box(.681,.963,-.369,.234,.068,.123,wood)
    p.cyl(.679,1.047,-.37,.065,.052,.114,brass,10)
    p.beam(.679,1.097,-.37,.804,1.319,-.409,.017,wood)
    const c=placed(p,.064,.934,0,0)
    c.obstacle(0,0,.57,.588)
    for(const d of D){
      c.beam(d*.238,.144,-.247,d*.216,.583,-.194,.05,oak)
      c.beam(d*.243,.144,.232,d*.232,1.174,.313,.052,wood)
      c.ball(d*.232,1.178,.313,.044,.057,.044,oak)
    }
    c.box(0,.532,0,.557,.087,.571,wood)
    c.ball(0,.588,0,.29,.065,.295,cloth)
    for(const y of [.812,1.053])course(c,oak,samples(8,t=>[.468*(t-.5),y,.291+.044*Math.sin(t*pi)]),
      [[-.024,-.047],[.026,-.047],[.041,.016],[.034,.058],[-.024,.058]])
    for(const d of [-1,0,1])c.cyl(d*.137,.924,.325,.015,.018,.235,wood,8)
  }
}
