import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {mobile} from '../core/device.js'
import {nearby,mouldings,repeatRelief} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {samples,cap} from '../architecture/geometry/surfaces.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {cuspedHead,roundel} from '../architecture/gothic/traceryLayout.js'
import {divinityHead} from './divinityLightsArch.js'
import {northDoor,opening} from './divinityLightsDoor.js'
import {ash,honey,pale} from './schoolsFabric.js'
export {divinityNiches} from './divinityLightsImages.js'

// c.1905. St John Hope, Archaeological Journal 71 (1914), pl. I,
// confirms six continuous lights, Wren's interruption, and the turned
// benches below. Ozeye's north front and door (Commons 2009), Diliff
// interiors 1 & 2 (2014): scale head divisions against the paired lights.
// Potter, Monumentum 6, fig. 4, gives the sill about 1.55 m above
// the floor. Leading on the less visible south side is inferred.
const stone=new Color(ash),trim=new Color(pale),bed=new Color(honey)
const recess=new Color('#967e5d'),iron=new Color('#302e2d'),came=new Color('#666260')
const step=.642, sill=1.665, spring=4.93
const foot=(gate,i)=>gate?(i?3.627:4.051):sill
const pane=new MeshLambertMaterial({color:'#b8c7c9',side:DoubleSide,transparent:true,
  opacity:.47,depthWrite:false})
pane.defines={CLEAR_QUARRY:1}
pane.userData.transmit=true

export function glass(f,lights,z=-.342){
  // The transmitting sheet follows even the small spandrel panes.
  const {vertices,indices,pose}=nearby(f,'Divinity quarries',batch=>{
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(batch.vertices,3))
    geometry.setIndex(batch.indices)
    geometry.computeVertexNormals()
    const mesh=new Mesh(geometry,pane)
    mesh.userData.maxRange=381
    return mesh
  })
  const p=new Vector3()
  const trace=stoneTrace((c,...points)=>{
    const i=vertices.length/3
    for(const v of points)p.fromArray(v).applyMatrix4(pose).toArray(vertices,vertices.length)
    indices.push(i,i+1,i+2)
  })
  for(const light of lights)trace.plane(null,z,insetContour(light,.023))
}

// Follow the little inverted trefoils down to the ogees beneath.
// The central four vertical bars reach the crown. To left and right
// the crossing ribs leave acute panes under the falling head.
function cuts(gate){
  const holes=[]
  function cusp(x,y,r,h,foils){
    // Keep all five lobes on touch. Pick a point in each lobe and
    // keep the actual cusp positions, spending the extra cuts on the
    // deeper openings seen from the seats.
    if(!mobile||foils===5)return cuspedHead(x,y,r,h,foils)
    const half=[[-1,0],[-.84,.35],[-.456,.326],[-.327,.791],[0,1]]
    return [...half,...half.slice(0,-1).reverse().map(([u,v])=>[-u,v])]
      .map(([u,v])=>[x+u*r,y+v*h])
  }
  function light(x,r,bottom,top,h,foils,tail=0){
    const crown=cusp(x,top-h,r,h,foils)
    const foot=tail?cusp(x,bottom+tail,r,tail,3)
      .map(([u,v])=>[u,2*(bottom+tail)-v]).reverse():[[x+r,bottom],[x-r,bottom]]
    holes.push([...crown,...foot])
  }
  for(const k of sides){
    for(let i=0;i<3;i++){
      const x=k*(i+.5)*step
      light(x,.272,foot(gate,i),5.225,5.225-spring,5,gate?.257:0)
      for(const j of sides)light(x+j*.151,.126,5.255,6.298,.185,3,.162)
    }
    for(const i of [0,1])light(k*(i+.5)*step/2,.125,6.35,i?6.733:6.839,.147,3,.119)
    for(const triangle of [[[.712,6.35],[.712,6.764],[1.077,6.509]],
      [[.799,6.724],[1.135,6.548],[1.278,6.553]],
      [[1.023,6.354],[1.292,6.462],[1.48,6.351]]])
      holes.push(triangle.map(([x,y])=>[x*k,y]))
    if(gate)holes.push(roundel(k*1.605,0,.274,8).map(([x,y])=>[x,3.041+1.83*y]))
  }
  return holes
}

function leading(f,gate){
  const bar=mouldings(f,185),fine=mouldings(f,48)
  function line(x,y,w,h,light=false){
    const z=light?-.341:-.328,draw=light?fine:bar
    draw(light?came:iron,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],
      [x+w/2,y+h/2,z],[x-w/2,y+h/2,z])
  }
  for(const k of sides)for(let i=0;i<3;i++){
    const x=k*(i+.5)*step,b=foot(gate,i)
    line(x,(5.205+b)/2,.026,5.205-b)
    for(const j of sides){
      const low=b+(gate?.077:.006)
      line(x+.147*j,(5+low)/2,.009,5-low,true)
      for(const y of [5.58,5.83,6.08])line(x+.151*j,y,.23,.011,true)
    }
    for(let j=0;j<=9;j++){
      const y=spring-j*(spring-sill)/9
      if(y>b+.14)line(x,y,.508,.027)
      if(y>b+.35)line(x,y-.197,.508,.01,true)
    }
    if(gate&&i===2){
      line(x,3.041,.026,.98)
      line(x,3.041,.512,.029)
    }
  }
}

const stations=[0,.5,1,1.45,1.7,1.84,1.964,2.05,2.102,2.12]
const head=[...stations.slice(1).reverse().map(x=>-x),...stations].map(x=>[x,divinityHead(x)])
const top=[[-2.12,7.66],...head,[2.12,7.66]]
const reveal=[[-2.12,1.14],...head,[2.12,1.14]]
const steps=[[0,0],[-.02,-.024],[-.03,-.065],[-.072,-.094],[-.095,-.092],
  [-.121,-.135],[-.123,-.173],[-.169,-.212],[-.169,-.48],
  [-.154,-.508],[-.121,-.52],[-.114,-.584],[-.06,-.64],[-.045,-.694],[0,-.72]]

// A raised ogee, distinct from the five small cusps on its soffit,
// picks up each bifurcation in the paired lights above it.
const ogee=[[-.31,0],[-.292,.104],[-.246,.173],[-.133,.242],[-.057,.285],[-.02,.338],[0,.396]]
const roll=[...ogee,...ogee.slice(0,-1).reverse().map(([u,v])=>[-u,v])]

function casing(f,gate,lights){
  const draw=mouldings(f,380),trace=stoneTrace(draw)
  trace.plane(stone,0,top)
  trace.plane(stone,-.72,top)
  const inside=[]
  section(reveal,steps,(a,b,c,d)=>{
    draw(a[2]===-.212?stone:bed,a,b,c,d)
    if(b[2]===-.212){
      if(!inside.length)inside.push(a.slice(0,2))
      inside.push(b.slice(0,2))
    }
  })
  // A single double-splayed web of stone. The opening for Wren's
  // doorway is cut below the four shortened central lights.
  if(gate)inside.push([1.01,1.14],...opening.slice().reverse(),[-1.01,1.14])
  for(const z of [-.212,-.48])trace.plane(bed,z,inside,lights)
  for(const hole of lights){
    const throat=insetContour(hole,.023)
    trace.bevel(trim,hole,-.212,throat,-.268)
    trace.bevel(stone,throat,-.268,throat,-.417)
    trace.bevel(trim,throat,-.417,hole,-.48)
  }
  // Every second mullion continues unbroken past the level of the
  // ogees into the arch. Its projecting fillet returns down both faces.
  for(const i of [-2,-1,0,1,2]){
    const x=i*step,y=gate?(i?3.56:4.19):1.134
    const cap=Math.abs(i)===1?divinityHead(x)-.11:5.33
    const r=Math.abs(i)===1?.052:.034
    for(const [z,k] of [[-.212,1],[-.48,-1]]){
      section([[x,y],[x,cap]],[[r,z-.004*k],[.41*r,z+r*k],[-.41*r,z+r*k],[-r,z-.004*k]],
        (...q)=>draw(trim,...q))
    }
  }
  const fine=mouldings(f,48)
  for(let i=0;i<6;i++){
    const path=roll.map(([u,v])=>[(i-2.5)*step+u,spring+v])
    for(const [z,k] of [[-.212,1],[-.48,-1]])
      section(path,[[-.024,z-.003*k],[0,z+.035*k],[.024,z-.003*k]],(...q)=>fine(trim,...q))
  }
  glass(f,lights)
  leading(f,gate)
}

function apron(f,width,centre){
  f.box(centre,.12,-.36,width,2.04,.72,ash)
  f.block(centre,-.36,width,.72)
  const draw=mouldings(f,380),x=centre-width/2,u=centre+width/2
  const weather=[[0,0],[0,.133],[.086,.14],[.222,.074],[.247,.05],[.312,.045],
    [.347,.009],[.388,.01],[.511,-.204],[.513,-.48],[.417,-.693],[.347,-.738],
    [.311,-.738],[.286,-.722],[.252,-.722],[.231,-.72],[0,-.72]]
  section([[x,1.14],[u,1.14]],weather,(...q)=>draw(bed,...q))
  for(const a of [x,u])cap(draw,bed,weather.map(([y,z])=>[a,1.14+y,z]))
}

// Ozeye, North face of Oxford Divinity School. Between buttresses
// the narrow shields separate three groups of three quatrefoils.
export function divinityPlinth(f,width,part='pier'){
  const groups=part==='window'
  const n=groups?10:Math.max(1,Math.round(width/.435)),pitch=width/n,r=width/2
  const draw=mouldings(f,185),trace=stoneTrace(draw)
  const near=mouldings(f,48),row=[]
  const cells=groups?[1,1,1,.5,1,1,1,.5,1,1,1]:Array(n).fill(1)
  let u=-r
  for(const cell of cells){
    const x=u+pitch*cell/2
    u+=cell*pitch
    if(cell<1){
      const shield=[[-.082,.806],[.082,.806],[.075,.674],[.045,.614],[0,.584],[-.045,.614],[-.075,.674]]
        .map(([d,y])=>[x+d,y])
      trace.plane(bed,.103,shield)
      trace.bevel(stone,shield,.103,shield,.065)
    }else{
      const radius=Math.min(.164,pitch*.416)
      row.push(roundel(x,.699,radius,4))
      const petals=samples(8,(t,i)=>{
        const d=radius*(i%2?.218:.489)
        return [x+d*Math.cos(2*pi*t),.699+d*Math.sin(2*pi*t),.011]
      },true)
      for(const [i,p] of petals.entries())near(bed,p,petals[(i+1)%8],[x,.699,.074])
    }
    if(u<r-.01)draw(bed,[u-.012,.494,.067],[u-.012,.899,.067],[u+.012,.899,.079],[u+.012,.494,.079])
  }
  const corner=z=>part==='pier'?r+z:r
  const w=corner(.067)
  trace.plane(stone,.067,[[-w,.49],[-w,.91],[w,.91],[w,.49]],row)
  for(const hole of row){
    const throat=insetContour(hole,.021)
    trace.bevel(bed,hole,.067,throat,.012)
    trace.plane(recess,.012,throat)
  }
  // Mitre the two lips and the plinth bed on the projecting corners.
  const profile=[[.15,0],[.235,.16],[.31,.16],[.364,.184],[.45,.11],[.474,.119],[.51,.073],
    [.51,.067],[.886,.067],[.924,.152],[.98,.15],[1.055,.044],[1.08,0]]
  const flank=k=>profile.map(([y,z])=>[k*corner(z),y,z])
  const l=flank(-1),b=flank(1)
  for(let i=1;i<profile.length;i++)if(i!==8)draw(i>8?bed:stone,l[i-1],b[i-1],b[i],l[i])
  if(part==='jamb')for(const end of [l,b])cap(draw,stone,end)
}

function dado(f,gate){
  const g=face(f,0,-.72,pi)
  for(const k of sides){
    const len=gate?.82:2.12,x=k*(2.12-len/2)
    g.box(x,.55,.097,len,.102,.22,honey)
    g.box(x,sill-.106,.038,len,.093,.106,pale)
    for(let i=0;i<3;i++){
      if(gate&&i!==2)continue
      const u=k*step*(i+.5)
      for(let j=-1;j<=1;j++)g.box(u+j*.154,sill-.035,.022,.078,.107,.071,honey)
    }
    for(let i=gate?2:0;i<=3;i++){
      if(!i&&k<0)continue
      g.cyl(k*step*i,1.061,.031,.031,.044,1.066,honey,6)
      g.cyl(k*step*i,.627,.031,.055,.061,.152,ash,6)
    }
  }
}

export function divinityWindows(m){
  const plain=cuts(false),interrupted=cuts(true),placements=[]
  for(const k of sides)for(let i=-2;i<=2;i++){
    const x=i*5.2,z=k*5.47,yaw=k<0?pi:0
    const f=face(m,x,z,yaw),gate=k<0&&i===0
    if(gate){
      for(const j of sides){
        apron(f,1.11,j*1.565)
        divinityPlinth(face(f,j*1.765,0),.71,'jamb')
      }
      casing(f,true,interrupted)
      northDoor(f)
    }else{
      apron(f,4.24,0)
      if(k<0)divinityPlinth(f,4.24,'window')
      placements.push({x,z,yaw})
    }
    dado(f,gate)
  }
  repeatRelief(m,placements,f=>casing(f,false,plain))
}
