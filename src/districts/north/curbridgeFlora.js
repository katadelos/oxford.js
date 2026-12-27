import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {heightAt} from '../../landscape/terrain.js'
import {path,oval,parcel} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {world} from '../../survey/southRoads.js'
import {mitres} from '../../survey/streetProfile.js'
import {standards,pollards,towerOrchard} from '../../survey/curbridgeCloses.js'
import {curbridgeBrooks,outskirtsPaths} from '../../survey/curbridge.js'

// OWLS, Vale Farmland and Clay Vale, for present habitat analogues only.
// Hawthorn with pockets of dark thorn and hazel. Neither the cutting year
// nor the species is determined by the 25-inch single lines.
const mixes={
  corn:{height:1.02,width:1.31,management:'trimmed',species:{hawthorn:8,blackthorn:2}},
  close:{height:1.34,width:1.54,management:'laid',species:{hawthorn:6,blackthorn:2,hazel:2}},
  old:{height:1.57,width:1.92,management:'overgrown',species:{hawthorn:4,blackthorn:3,hazel:3}},
  road:{height:1.16,width:1.29,management:'trimmed',species:{hawthorn:7,blackthorn:2,hazel:1}},
  laid:{height:1.11,width:1.08,management:'laid',species:{hawthorn:7,blackthorn:2,hazel:1}}
}
const bottom={colour:'#636435',height:.074*current.growth,priority:3}
const rough={colour:'#878948',height:.34*current.growth,priority:2}

// Retain the grazed width of the old stool line. The taller sprays can
// reach further into the field without narrowing the pedestrian gaps.
export function hedge(g,points,type,brush=1){
  const {height,width,management,species}=mixes[type]
  path(points,width+1.38,rough)
  path(points,width,bottom)
  laidHedge(g,points,height,{management,width,brush,species,obstacle:false})
  const root=type==='laid'?width:width*.71
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i]
    g.obstacle((a+x)/2,(b+z)/2,Math.hypot(x-a,z-b),root,-Math.atan2(z-b,x-a))
  }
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
  const wet={colour:'#6e8048',height:.36*current.growth,priority:4}
  const sedges={colour:'#626d36',height:.57*current.growth,priority:5}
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
  parcel(towerOrchard,{colour:'#7c9148',height:.16})
  const orchard=[[-17613,-2309,5.17],[-17591,-2306,4.63],[-17622,-2291,5.3],
    [-17640,-2274,5.6],[-17615,-2277,4.84],[-17597,-2259,5.45],
    [-17642,-2235,4.99],[-17618,-2236,5.3],[-17598,-2235,5.26]]
  for(const [a,b] of orchard)oval(a,b,1.47,1.18,.5,{colour:'#6d753b',height:.085,priority:1})
  plantStand(g,[...orchard,...pollards].map(([a,b,height],i)=>({
    a,b,height,species:i<orchard.length?'orchard':'pollard',seed:1910+i*127
  })))

  // Keep the run-off clear of the footboards. One side of the four-foot
  // root line above 198 carries the wet growth, petering out before the
  // road. The OS F.B. is evidence for a drain, its section is inferred.
  const grips=[
    [[-16829,-1524],[-16790,-1545],[-16767,-1554],[-16751.2,-1563.9]],
    [[-16748.2,-1565.9],[-16731,-1578],[-16724,-1586],[-16691,-1595]]
  ]
  farmlandV2(g,{boundaries:grips.map((points,i)=>({
    id:'301/drain/'+i,kind:'ditch',width:2.41,height:.19,points
  }))})
  for(const reach of grips){
    const normal=mitres(reach)
    const lip=reach.map(([a,b],i)=>[a+.64*normal[i][0],b+.64*normal[i][1]])
    path(lip,1.26,sedges)
    tussocks(lip,true)
  }
  // Young ash and alder on the high lip, set well back from both ends
  // of the walk. The timber and the passable width belong to the lane.
  plantStand(g,[
    {a:-16761.1,b:-1556.4,height:9.6,species:'ash',seed:3011},
    {a:-16763.9,b:-1555.1,height:4.1,species:'hazel',seed:3012},
    {a:-16738.5,b:-1570.5,height:7.8,species:'alder',seed:3013},
    {a:-16733.2,b:-1574.7,height:6.4,species:'alder',seed:3014}
  ])

  // A scattered few standards keep the shoulders to the Downs open.
  // Retain the longer strip of trees shown at 173 below.
  const strip=[
    [-16916,-845,8.1],[-16889,-874,8.4],[-16864,-899,7.7],[-16842,-919,9.7],
    [-16817,-930,8.3],[-16791,-933,7.11],[-16755,-939,7.3],[-16725,-945,8.4],
    [-16704,-950,7.68],[-16686,-956,9.1],[-16662,-960,8.3],[-16644,-966,8.65],
    [-16624,-972,6.6],[-16593,-980,8.9],[-16569,-988,8.44],[-16549,-994,7.1],
    [-16520,-1001,9.1],[-16502,-1007,7.6],[-16482,-1014,8.03],[-16468,-1019,7.6]
  ]
  const trees=[...standards,...strip].map(([a,b,height],i)=>{
    // Shelter on the long return to Coursehill leaves the lower
    // branches in shadow. Only the isolated field oaks spread freely.
    const seed=Math.abs(Math.imul(a,7919)^Math.imul(b,104729))
    const open=i<standards.length
    const species=open?(seed%3?'oak':'ash'):(seed%5?'elm':'ash')
    const d=height*.051
    g.block(a,b,d,d)
    return {a,b,height,width:height*(open?1.04:.69),species,seed}
  })
  fieldTrees(g,trees,[],{worldSpace:false})
}
