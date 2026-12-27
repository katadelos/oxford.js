import * as T from 'three'
import {workedField} from '../../landscape/v2/cultivation.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {surface,parcel,path} from '../../landscape/cover.js'

// Heights from the growing season rather than the simulation clock. The
// lifted rows sit on top of the shorter undergrowth in the cover plan.
const {growth,grain,bloom}=current
// Spring-planted roots in the earthing-up drills. Winter brassicas
// hold their low rosettes after the taller haulm has gone.
export const rootsLifted=current.day<105||current.day>274
const colours={
  bank:['#77803d','#918f44','#b6a35a'],rush:['#627837','#778444','#64402a'],
  leaf:['#657645','#729058','#adc06e'],haulm:['#556d33','#66823d','#87a24f'],
  corn:['#7b8738','#92984a','#c1b460'],earth:['#745137','#866144','#805b43']
}
const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const shapes=new Map()

// Three metres of a row, rooted in one shallow double-sided earth ridge.
// Low broad rosettes, taller paired leaves and upright grass culms use
// different sections. One instanced draw per kind in a local patch.
function row(kind){
  if(shapes.has(kind))return shapes.get(kind)
  const positions=[],tones=[],indices=[],rand=random(715+kind.charCodeAt(1))
  const vegetable=kind==='leaf'||kind==='haulm'
  const earth=kind==='earth'||kind==='haulm'&&rootsLifted,wet=kind==='rush',reed=kind==='corn'
  const palette=colours[kind].map(c=>new T.Color(c))
  // Leave straw in the wet grips and a little overwintering brassica.
  if(wet||kind==='bank')for(const c of palette)c.lerp(new T.Color('#977a4d'),1-growth)
  function point(x,y,z,c,light){
    positions.push(x,y,z)
    tones.push(c.r*light,c.g*light,c.b*light)
    return positions.length/3-1
  }
  if(vegetable||earth){
    const soil=new T.Color('#775036')
    for(let j=0;j<=7;j++){
      const x=3*(j/7-.5)
      const i=point(x,-.037,-.32,soil,.62)
      point(x,.069+.027*rand(),-.071,soil,.92+rand()*.21)
      point(x,.063+.035*rand(),.105,soil,.81+rand()*.28)
      point(x,-.037,.32,soil,.67)
      if(j)for(let k=i;k<i+3;k++)indices.push(k-4,k-3,k,k-3,k+1,k)
    }
    if(!earth){
      const n=kind==='leaf'?5:7
      for(let i=0;i<n;i++){
        const x=3*((i+.46+.1*rand())/n-.5),z=.071*(rand()-.5),vigor=.68+.45*rand()
        for(let k=0;k<7;k++){
          const a=k*2.4+4*i,c=Math.cos(a),s=Math.sin(a),tone=palette[k%3]
          const r=vigor*(k<5?.25:.128)*(.47+.53*growth),w=r*(kind==='leaf'?.53:.43)
          const h=vigor*(kind==='leaf'?.235:.405)*(k<5?.74:1)*growth
          const j=point(x,.063,z,tone,.36)
          point(x+r*.51*c+s*w,.085+h*.63,z+r*.51*s-c*w,tone,.87)
          point(x+r*.58*c,.08+h*.85,z+r*.58*s,tone,1.27)
          point(x+r*.55*c-s*w,.08+h*.65,z+r*.55*s+c*w,tone,.76)
          point(x+r*c,.06+h*(k<5?.75:1.08),z+r*s,tone,1.17)
          indices.push(j,j+1,j+2,j,j+2,j+3,j+1,j+4,j+2,j+2,j+4,j+3)
        }
      }
    }
  }else for(let k=0;k<(wet?6:10);k++){
    const x=3*((k+rand())/(wet?6:10)-.5),z=(rand()-.5)*.43
    const height=(wet?.78*growth:reed?.82*grain:.44*growth)*(.62+.51*rand())
    for(let j=0;j<(wet?9:5);j++){
      const a=j*2.4+k,r=(reed?.067:wet?.19:.26)*(.38+.83*rand())
      const c=Math.cos(a),s=Math.sin(a),t=palette[(j+k)%2]
      const h=height*(.78+.22*rand()),w=wet?.029:.02,u=x+c*r,v=z+s*r
      const i=point(x+w*s,-.045,z-w*c,t,.5)
      point(x-w*s,-.045,z+w*c,t,.55)
      point(u-w*s,h*.74,v+w*c,t,.86)
      point(u+c*r*.49,h,v+s*r*.49,t,1.38)
      indices.push(i,i+1,i+2,i,i+2,i+3)
      if(j===0&&(wet||reed||bloom>.42)){
        const q=point(u-.021,h*.86,v,palette[2],.91)
        point(u+.021,h*.85,v,palette[2],1)
        point(u+c*.076,h+(reed?.158:.066),v+s*.076,palette[2],1.27)
        indices.push(q,q+1,q+2)
      }
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  shapes.set(kind,shape)
  return shape
}

export function planting(s){
  const patches=new Map(),rand=random(122)
  function line(kind,[a,b],[x,z],width=1){
    const dx=x-a,dz=z-b,d=Math.hypot(dx,dz),n=Math.max(1,Math.round(d/3))
    const garden=kind==='haulm'||kind==='leaf'||kind==='earth'
    if(!d||kind==='corn'&&grain<.15)return
    for(let j=0;j<n;j++){
      if(!garden&&rand()<(kind==='rush'?.28:.17))continue
      const t=(j+.5)/n,u=a+dx*t,v=b+dz*t
      const key=kind+'/'+Math.floor(u/54)+'/'+Math.floor(v/54)
      if(!patches.has(key))patches.set(key,{kind,rows:[]})
      const light=.78+.36*rand()
      patches.get(key).rows.push([u,v,-Math.atan2(dz,dx)+(rand()>.5?Math.PI:0),d/n/3,
        garden?.89+.22*rand():.77+.51*rand(),width*(.84+.26*rand()),light])
    }
  }
  function fringe(kind,points,width){
    for(let i=1;i<points.length;i++)line(kind,points[i-1],points[i],width)
  }
  function finish(){
    const m=new T.Matrix4(),v=new T.Vector3(),c=new T.Color()
    for(const {kind,rows} of patches.values()){
      const mesh=new T.InstancedMesh(row(kind),green,rows.length)
      for(const [i,[x,z,a,l,h,w,light]] of rows.entries()){
        m.makeRotationY(a).scale(v.set(l,h,w)).setPosition(x,0,z)
        mesh.setMatrixAt(i,m)
        mesh.setColorAt(i,c.setScalar(light))
      }
      mesh.receiveShadow=true
      mesh.userData.maxRange=86
      s.add(mesh)
    }
  }
  return {line,fringe,finish}
}

const turf={colour:'#838944',height:.094*growth,priority:5}
const track={colour:'#a18b66',height:0,priority:15}
const soil={colour:'#7d5f44',height:0,priority:8}
const beds={
  leaf:{colour:growth<.38?'#715d45':'#64784a',height:0,priority:9},
  haulm:rootsLifted?soil:{colour:'#637738',height:0,priority:9},
  earth:soil
}
function mix(p,q,t){return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]}
export function gardenBed(rows,kind,p,q,r,t,close){
  parcel([p,q,r,t],soil)
  const width=Math.hypot(p[0]-q[0],p[1]-q[1])
  const n=Math.max(1,Math.floor(width/(kind==='leaf'?.77:.69)))
  // The mask carries the low field of leaves beyond the resolved drills.
  // Coalesce the drills in twos so the map holds them at touch density.
  const drills=[]
  for(let i=0;i<n;i++){
    const a=mix(p,q,(i+.5)/n),b=mix(t,r,(i+.5)/n)
    if(beds[kind]!==soil&&i%2===0)drills.push([a,b])
    if(close||kind!=='earth'&&i%2===0)rows.line(kind,a,b)
  }
  if(!drills.length)return
  const xs=[p[0],q[0],r[0],t[0]],zs=[p[1],q[1],r[1],t[1]]
  surface([Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],beds[kind],g=>{
    g.beginPath()
    for(const [a,b] of drills){g.moveTo(...a);g.lineTo(...b)}
    g.lineWidth=width/n*1.49
    g.lineCap='butt'
    g.stroke()
  })
}

// OS pecks fix the through ways only. Count and length of tenancies are
// unknown. Leave the turning ground bare and take up taper in each row,
// especially the wedge where the western footpath meets the brook.
function garden(rows,[a,b,c,d],count,n,seed){
  const rand=random(seed),point=(x,z)=>mix(mix(a,b,x),mix(d,c,x),z)
  parcel([a,b,c,d],turf)
  for(let i=0;i<count;i++){
    const u=(i+.074)/count,v=(i+.926)/count
    const width=i===0||i===count-1
    const fallow=.09+.17*rand()
    for(let j=0;j<n;j++){
      const front=(j+.047+.047*rand())/n,back=(j+.924)/n
      const split=front+(back-front)*(.34+.36*rand())
      for(const [near,far] of [[front,split-.009],[split+.006,back]]){
        const crop=rand(),kind=crop<fallow?'earth':crop>.7?'leaf':'haulm'
        const close=width||j===0||j===n-1&&i%4===2
        gardenBed(rows,kind,point(u,near),point(v,near),point(v,far),point(u,far),close)
      }
    }
  }
}

// One low palette for the beds away from the paths. The central double
// peck in 122 meets the southern transverse path, without a closing hedge.
export function allotments(s,rows){
  garden(rows,[[1791,-1337],[1872,-1289],[1806,-1175],[1708,-1215]],10,5,122)
  garden(rows,[[1882,-1286],[1962,-1246],[1918,-1147],[1813,-1172]],10,4,121)
  garden(rows,[[1773,-2544],[1833,-2556],[1845,-2476],[1793,-2471]],6,4,66)
  garden(rows,[[1838,-2556],[1900,-2569],[1899,-2476],[1849,-2476]],6,4,67)
  garden(rows,[[1759.6,-1558.6],[1772,-1557.8],[1775.6,-1542.7],[1762.8,-1541.8]],3,1,193)
  for(const [line,w] of [
    [[[1880,-1300],[1878,-1295],[1855,-1250],[1809,-1171]],2.17],
    [[[1704,-1215],[1809,-1171],[1883,-1150],[1916,-1142]],1.54],
    [[[1792,-1342],[1831,-1316],[1878,-1292],[1964,-1250]],1.37],
    [[[1764,-2549],[1782,-2549],[1835,-2559],[1901,-2573]],1.7],
    [[[1835,-2559],[1847,-2471]],1.16],
    [[[1754,-1541],[1776,-1540]],1.28]
  ])path(line,w,track)
  // A few light hurdle frames for climbing plants. Short laths lean
  // against the through rail, with the ends free of barrow tracks.
  for(const [a,b,x,z] of [[1868,-1284,1862,-1273],[1885,-1279,1880,-1269],[1800,-1322,1795,-1313],
    [1846,-1213,1841,-1203],[1793,-2542,1796,-2532],[1759,-1558,1762,-1542]]){
    const l=Math.hypot(x-a,z-b),dx=.43*(z-b)/l,dz=-.43*(x-a)/l
    path([[a,b],[x,z]],1.28,soil)
    for(let j=0;j<=10;j++){
      const u=a+(x-a)*j/10,v=b+(z-b)*j/10
      for(const k of [-1,1])s.beam(u+k*dx,-.12,v+k*dz,u-k*dx*.15,1.79,v-k*dz*.15,.042,'#886b43')
      if(j)s.beam(u-(x-a)/10,1.53,v-(z-b)/10,u,1.53,v,.057,'#73563d')
    }
  }
}

const swards={
  mead:['#88934d',.3],
  damp:['#748747',.34],lea:['#92954c',.22]
}

// A few long waisted swaths follow the direction of work. The western
// hay is left on the stem. Ridge and furrow east of Court Place reads
// through alternating tall sward and darker damp lows.
export function field(use,points,angle=0,spacing=5.4){
  if(use==='corn'||use==='hay'||use==='grazed'){
    const crop=use==='corn'?'arable':use==='grazed'?'pasture':'hay'
    workedField({points,use:crop,angle,pitch:spacing,head:crop==='arable'?7.24:2.1})
    return
  }
  const [colour,h]=swards[use]
  parcel(points,{colour,height:h*growth,priority:1})
  if(use==='damp')return
  const X=points.map(p=>p[0]),Z=points.map(p=>p[1])
  const a=Math.min(...X),b=Math.min(...Z),x=Math.max(...X),z=Math.max(...Z)
  const r=Math.hypot(x-a,z-b)
  surface([a,b,x,z],{colour:'#7d8e4c',height:h*growth*.81,priority:2},g=>{
    g.beginPath()
    for(const [u,v] of points)g.lineTo(u,v)
    g.closePath()
    g.clip()
    g.translate(a,b)
    g.rotate(angle)
    g.beginPath()
    g.lineWidth=spacing*.31
    for(let o=-r;o<r;o+=spacing){
      g.moveTo(-r,o)
      g.bezierCurveTo(-r/2,o+3.11,0,o-4.13,r,o+2.02)
    }
    g.stroke()
  })
  path([...points,points[0]],2.1,{colour:'#7e884c',height:growth*.27,priority:3})
}
