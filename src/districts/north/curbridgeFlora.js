import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {heightAt} from '../../landscape/terrain.js'
import {path,oval,parcel} from '../../landscape/cover.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {broadleaf} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'
import {mitres} from '../../survey/streetProfile.js'
import {curbridgeBrooks,outskirtsPaths} from '../../survey/curbridge.js'

// OWLS, Vale Farmland and Clay Vale, for present habitat analogues only.
// Hawthorn with pockets of dark thorn and hazel. Neither the cutting year
// nor the species is determined by the 25-inch single lines.
const mixes={
  corn:{height:1.02,width:1.31,growth:.21,tones:[0x75823a,0x657538,0x838c43]},
  close:{height:1.34,width:1.54,growth:.27,tones:[0x647634,0x546632,0x829341]},
  old:{height:1.57,width:1.92,growth:.44,tones:[0x677a38,0x445930,0x738944]},
  road:{height:1.16,width:1.29,growth:.16,tones:[0x708236,0x536733,0x80913f]}
}
const hedgeMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const bottom={colour:'#636435',height:.12,priority:3}
const rough={colour:'#878948',height:.34,priority:2}
const bare=new T.Color(0x665533)
const sprays=new T.MeshLambertMaterial({vertexColors:true})

// Grow the outermost pairs of leaves from the road face. Use the normal
// at each stool, as on the Ducklington hedges. A flat face normal makes
// the underside of every single shoot turn black in grazing light.
function tips(hedge,brush,rand){
  const {position,normal,color}=hedge.attributes
  const xyz=[],tints=[],normals=[],indices=[]
  const base=new T.Vector3(),dir=new T.Vector3(),along=new T.Vector3(),across=new T.Vector3()
  const v=new T.Vector3(),tint=new T.Color()
  const lo=brush>0?1:4,hi=brush>0?2:3
  for(let j=0;j<position.count-6;j+=6){
    for(let i=0;i<6;i++){
      const t=(i+rand())/6,h=.23+.77*rand()
      function sample(p,attribute){
        p.set(0,0,0)
        for(const k of [0,6]){
          const d=k?t:1-t
          p.addScaledVector(v.fromBufferAttribute(attribute,j+k+lo),d*(1-h))
          p.addScaledVector(v.fromBufferAttribute(attribute,j+k+hi),d*h)
        }
      }
      sample(base,position)
      sample(dir,normal)
      dir.normalize()
      base.addScaledVector(dir,.026)
      tint.fromBufferAttribute(color,j+hi)
      const turn=rand()*Math.PI*2
      along.set(0,1,0).projectOnPlane(dir).normalize().applyAxisAngle(dir,turn)
      across.crossVectors(dir,along)
      for(const k of [-1,1]){
        const scale=.06+.07*rand(),index=xyz.length/3
        for(const [x,y,z] of [[0,0,-.23],[.71,.39,.16],[1,0,.47],[.42,-.42,.2]]){
          v.copy(base).addScaledVector(along,k*scale*x).addScaledVector(across,k*scale*y)
            .addScaledVector(dir,scale*z)
          xyz.push(v.x,v.y,v.z)
          normals.push(dir.x,dir.y,dir.z)
          const light=.75+x*(.5+.4*rand())
          tints.push(tint.r*light,tint.g*light,tint.b*light)
        }
        indices.push(index,index+2,index+1,index,index+3,index+2)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,sprays)
  mesh.userData.maxRange=40
  mesh.receiveShadow=true
  addAtLevel(mesh)
}

// One indexed section follows each long hedge, split into short culling
// lengths. Each stool has a shaded hollow below the shoulders, then
// either a low clipped top or several seasons of taller regrowth.
// At path and gate openings use V2 binders, pleachers and leaf sprays.
export function hedge(g,points,type,brush=1){
  path(points,2.65,rough)
  path(points,1.29,bottom)
  if(type==='laid'){
    laidHedge(g,points,1.11,{management:'laid',width:1.08,brush,
      species:{hawthorn:7,blackthorn:2,hazel:1}})
    return
  }
  const {height,width,growth,tones}=mixes[type]
  const normal=mitres(points),[a,b]=points[0]
  const rand=random(Math.imul(a,73856093)^Math.imul(b,19349663))
  const colour=new T.Color()
  let vertices=[],colors=[],indices=[],length=0
  function flush(){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geom.setIndex(indices)
    geom.computeVertexNormals()
    const mesh=new T.Mesh(geom,hedgeMaterial)
    mesh.castShadow=mesh.receiveShadow=true
    addAtLevel(mesh)
    if(type==='road'&&current.leaf>.4)tips(geom,brush,twigs)
    vertices=vertices.slice(-18)
    colors=colors.slice(-18)
    indices=[]
    length=0
  }
  let remaining=0,tone
  const twigs=random(Math.imul(a,137)^b)
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],l=Math.hypot(X-x,Z-z)
    const n=Math.max(1,Math.ceil(l/(type==='road'?1.18:type==='corn'?3.36:2.15)))
    g.obstacle((x+X)/2,(z+Z)/2,l,width*.71,-Math.atan2(Z-z,X-x))
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,A=x+(X-x)*t,B=z+(Z-z)*t
      const [u,v]=normal[i].map((q,k)=>normal[i-1][k]*(1-t)+q*t)
      if(remaining<=0){
        tone=rand()<.72?0:rand()<.68?1:2
        remaining=3+10*rand()
      }
      remaining-=l/n
      const h=height*(.9+.13*rand())+growth*(rand()-.25)+(tone===2?.14:0)
      const y=heightAt(...world(A,B)),r=width*(.4+.19*rand())*(.79+.21*current.leaf)
      const top=(rand()-.5)*.36,shade=.88+.21*rand(),k=vertices.length/3
      colour.setHex(tones[tone]).lerp(bare,1-current.leaf).multiplyScalar(shade)
      function point(d,f,m){
        vertices.push(A+u*d,y+f,B+v*d)
        colors.push(colour.r*m,colour.g*m,colour.b*m)
      }
      point(-r*.6,-.24,.26)
      point(-r,.43*h,.63)
      point(top-r*.65,h*(.82+.19*rand()),1.05)
      point(top+r*.39,h*(.89+.19*rand()),1.22)
      point(r,h*(.42+.19*rand()),.77)
      point(r*.62,-.24,.28)
      if(k)for(let m=k;m<k+5;m++)indices.push(m-6,m-5,m,m,m-5,m+1)
      if(!j||j===n&&i===points.length-1)for(let m=1;m<5;m++){
        if(j)indices.push(k,k+m,k+m+1)
        else indices.push(k,k+m+1,k+m)
      }
      length+=l/n
      if(length>104&&!(j===n&&i===points.length-1))flush()
    }
  }
  flush()
}

const stems=[0x687237,0x859349,0xa3a652].map(c=>new T.Color(c))
const straw=new T.Color('#d2bf81')
const seedHead=new T.Color('#705839')

// Folded flag leaves, ears and an occasional awn where a drill reaches
// the headland. The cover layer carries the continuous stand. A tuft
// comprises four little rows and shares one shape with the whole field.
const earsMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
let sheaf
function tuft(){
  const xyz=[],tones=[],rand=random(1910)
  function p(x,y,z,light){
    xyz.push(x,y,z)
    tones.push(light,light*(1.16-.17*y),light*.91)
  }
  for(let row=0;row<4;row++)for(let j=0;j<6;j++){
    const z=(row-1.5)*.34+.07*rand(),x=(j-3+rand())*.23
    const h=.83+.3*rand(),u=x+.036+.091*rand(),v=z+.064*rand()
    p(x-.024,-.06,z-.018,.29);p(x+.024,-.06,z+.018,.44);p(u,h,v,1)
    p(x,.44*h,z,.52);p(x+.063,h*.78,z,.86);p(u+.14,h*.94,v+.16,1.17)
    p(u-.021,h-.052,v+.012,.95);p(u+.022,h-.053,v-.012,1.17);p(u+.056,h+.12,v+.045,1.39)
    if(j%3===0){
      p(u+.02,h+.045,v+.02,1.11);p(u+.049,h+.05,v+.018,1.35);p(u+.091,h+.19,v+.042,1.43)
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  shape.computeVertexNormals()
  return shape
}

function clearance(x,z,[a,b],[A,B]){
  const u=A-a,v=B-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  return Math.hypot(x-a-t*u,z-b-t*v)
}

// Clip the terminal heads at both the turning strip and the crossing
// paths. Thin them progressively into the growth layer towards mid-field,
// keeping each drill in phase where two gate views overlap.
export function ears(points,edges,angle,height,margin,colour){
  if(current.grain<.45||!edges.length)return
  const positions=[],c=Math.cos(angle),s=Math.sin(angle)
  const rand=random(points[0][0]^points[0][1]),used=new Set()
  function inside(x,z){
    let interior=false
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length]
      if(clearance(x,z,p,q)<margin+.83)return false
      if((p[1]>z)!==(q[1]>z)&&x<p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]))interior=!interior
    }
    if(!interior)return false
    for(const [path,width] of outskirtsPaths)for(let j=1;j<path.length;j++)
      if(clearance(x,z,path[j-1],path[j])<width/2+1.2)return false
    return true
  }
  for(const [a,b] of edges){
    const i=Math.round((a*c+b*s)/1.38),j=Math.round((b*c-a*s)/1.36)
    for(let u=i-16;u<=i+16;u++)for(let v=j-16;v<=j+16;v++){
      const key=u+65536*v,d=Math.hypot(u-i,v-j)
      if(used.has(key)||d>9+7*rand())continue
      const x=u*1.38*c-v*1.36*s,z=u*1.38*s+v*1.36*c
      if(!inside(x,z))continue
      used.add(key)
      positions.push([x,z])
    }
  }
  if(!positions.length)return
  const mesh=new T.InstancedMesh(sheaf??=tuft(),earsMaterial,positions.length)
  const pose=new T.Matrix4(),tint=new T.Color(),scale=new T.Vector3()
  positions.forEach(([x,z],i)=>{
    const lush=.84+.13*rand()+.09*Math.sin(x*.37+z*.21)
    pose.makeRotationY(-angle+.04*(rand()-.5))
    pose.scale(scale.set(1,height*lush,1))
    pose.setPosition(x,heightAt(...world(x,z)),z)
    mesh.setMatrixAt(i,pose)
    mesh.setColorAt(i,tint.set(colour).multiplyScalar(lush+.06))
  })
  mesh.userData.maxRange=54
  mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  addAtLevel(mesh)
}

// Tussocks grow taller and denser on the stream side. Dry seed stalks
// part between the shorter wiry leaves on the outer bank.
function tussocks(points,wet){
  const rand=random(points[0][0]^points[0][1])
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i])
    const draw=mouldings(f,48)
    for(let x=-f.w/2+.24;x<f.w/2;x+=.52+.74*rand()){
      if(Math.sin(x*.28)+.4*rand()<-.35)continue
      const z=.4*rand()-.22,y=groundLevel(f,x,z),scale=(.72+.48*rand())*current.growth
      const h=(wet?.74:.39)*scale
      for(let j=0;j<(wet?12:7);j++){
        const t=2.4*j,c=Math.cos(t),s=Math.sin(t)
        const u=x+.14*c,v=z+.14*s,d=wet?.16:.29
        draw(stems[j%3],[u-.033*s,y-.06,v+.033*c],[u+.033*s,y-.06,v-.033*c],
          [u+d*c,y+h*(.57+.47*rand()),v+d*s])
      }
      const tip=y+h+.08
      draw(stems[0],[x-.016,y-.04,z],[x+.016,y-.04,z],[x+.04,tip,z+.08])
      draw(wet?seedHead:straw,[x+.017,tip-.07,z+.08],[x+.07,tip-.08,z+.08],[x+.01,tip+.017,z+.07])
    }
  }
}

// SP3308–3408. Channel centre lines and existing mature willow groups
// belong to the survey and windrushOutskirts. Dark tussocky shelves
// give way to finer sward towards the arable fields. Gaps are left at
// the smithy footpath, lane culvert, and East Gloucestershire line.
export function fieldPlants(g){
  const wet={colour:'#6e8048',height:.36,priority:4}
  const sedges={colour:'#626d36',height:.57,priority:5}
  for(const [line,width] of curbridgeBrooks){
    path(line,width+6.9,wet)
    const normals=mitres(line)
    for(const k of [-1,1]){
      const edge=line.map(([x,z],i)=>{
        const offset=k*(width/2+1.22+.33*Math.sin(i*3.7))
        return [x+normals[i][0]*offset,z+normals[i][1]*offset]
      })
      path(edge,1.49,sedges)
    }
  }
  for(const line of [
    [[-17766,-2104],[-17757,-2078],[-17760,-2051]],
    [[-17721,-1996],[-17717,-1967],[-17711,-1934],[-17687,-1909]],
    [[-17671,-1849],[-17651,-1834],[-17656,-1819],[-17680,-1788]],
    [[-17689,-1743],[-17694,-1662],[-17690,-1618]],
    [[-17717,-1541],[-17724,-1518],[-17743,-1473]],
    [[-17816,-1290],[-17834,-1221]],
    [[-17193,-2076],[-17157,-2046],[-17121,-2015]],
    [[-17066,-1956],[-17033,-1918],[-16992,-1895]],
    [[-16808,-1748],[-16781,-1713],[-16757,-1678]],
    [[-17108,-1369],[-17081,-1306],[-17050,-1227]],
    [[-17004,-1370],[-16984,-1296],[-16953,-1238]]
  ])tussocks(line,true)
  for(const line of [
    // Bases of the two road walls, the post yard and the smithy.
    // Leave the school gates and the whole shoeing apron bare.
    [[-17799,-2190.55],[-17789.02,-2183.85]],
    [[-17776.47,-2185.2],[-17754,-2169.37],[-17720,-2150.88]],
    [[-17775.22,-2169.52],[-17757.1,-2156.47],[-17731,-2144.73],[-17703.61,-2131.27]],
    [[-17693.4,-2140.02],[-17666,-2127.89],[-17655,-2123.27]],
    [[-17646,-2107.31],[-17643,-2106.14]],
    [[-18001.26,-1827.84],[-18002.8,-1817.5],[-18003.93,-1796.57]],
    [[-18014.6,-1802],[-18017.52,-1774.31],[-18019.01,-1765.86]],
    [[-18032.03,-1662],[-18050.83,-1625.48]],
    [[-16766,-2799],[-16749,-2768.4]],
    [[-16737,-2817.61],[-16724,-2780.81]],
    [[-17959,-2050],[-17963,-2021],[-17969,-1977]],
    [[-17859,-1812],[-17784,-1827]],
    [[-17424,-2272],[-17431,-2241],[-17452,-2193]],
    [[-17064,-2622],[-17111,-2584]],
    [[-17348,-1946],[-17292,-1915]],
    [[-16893,-1606],[-16839,-1521]],
    [[-16696,-1371],[-16632,-1349]],
    [[-16493,-1260],[-16442,-1216]]
  ])tussocks(line,false)

  // Tower Hill OS 25-inch 95 & 100. Complete the two distinct fruit
  // closes round the six standards already in towerFields. Orchard
  // species, tree sizes and the pruned form are inferred.
  parcel([[-17660,-2256],[-17641,-2282],[-17615,-2314],[-17580,-2310],
    [-17602,-2264],[-17585,-2255],[-17601,-2227],[-17634,-2219]],
    {colour:'#7c9148',height:.16})
  const orchard=[[-17613,-2309,5.17],[-17591,-2306,4.63],[-17622,-2291,5.3],
    [-17640,-2274,5.6],[-17615,-2277,4.84],[-17597,-2259,5.45],
    [-17642,-2235,4.99],[-17618,-2236,5.3],[-17598,-2235,5.26]]
  for(const [a,b] of orchard)oval(a,b,1.47,1.18,.5,{colour:'#6d753b',height:.085,priority:1})
  const pollards=[[-17754,-2068,6.1],[-17729,-2004,7.44],[-17684,-1889,6.1],
    [-17656,-1819,7.12],[-17705,-1585,6.74],[-17763,-1439,7.31],
    [-17153,-2043,6.8],[-16802,-1738,6.45]]
  plantStand(g,[...orchard,...pollards].map(([a,b,height],i)=>({
    a,b,height,species:i<orchard.length?'orchard':'pollard',seed:1910+i*127
  })))

  // A scattered few standards keep the shoulders to the Downs open.
  // Retain the longer strip of trees shown at 173 below.
  for(const [a,b,h] of [
    [-17962,-2097,10],[-17988,-1946,8.4],[-17818,-1818,10.1],[-17767,-1816,8.4],
    [-17652,-1945,7.3],[-17705,-1715,9.6],[-17895,-1606,9.7],[-17920,-1695,8.2],
    [-17992,-1562,7.9],[-18039,-1444,8.2],[-17798,-1369,9.72],[-17603,-1323,8.5],
    [-17552,-1499,7.6],[-17497,-1731,10.4],[-17376,-1979,8.23],[-17224,-1899,9.35],
    [-17432,-2291,10.3],[-17393,-2369,8.4],[-17248,-2491,7.9],[-17179,-2559,9.9],
    [-16994,-2693,10.14],[-16827,-2814,9.3],[-16620,-2879,11.4],
    [-16848,-1504,7.7],[-16659,-1578,8.3],[-16588,-1604,9.8],[-16401,-1181,9.96],
    [-16831,-970,9.9],[-16968,-887,8.9],[-17070,-935,8.62],[-17078,-929,7.81],
    [-17948,-3989,9.86],[-17938,-4021,8.3]
  ])broadleaf(g,a,b,h,true)
  for(const [a,b,h] of [
    [-16916,-845,8.1],[-16889,-874,8.4],[-16864,-899,7.7],[-16842,-919,9.7],
    [-16817,-930,8.3],[-16791,-933,7.11],[-16755,-939,7.3],[-16725,-945,8.4],
    [-16704,-950,7.68],[-16686,-956,9.1],[-16662,-960,8.3],[-16644,-966,8.65],
    [-16624,-972,6.6],[-16593,-980,8.9],[-16569,-988,8.44],[-16549,-994,7.1],
    [-16520,-1001,9.1],[-16502,-1007,7.6],[-16482,-1014,8.03],[-16468,-1019,7.6]
  ])broadleaf(g,a,b,h)
}
