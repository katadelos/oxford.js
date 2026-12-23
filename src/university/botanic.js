import {botanicRanges,botanicHouses} from './botanicRanges.js'
import {danbyGate} from './danbyGate.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {profile,runMoulding} from '../architecture/geometry/moulding.js'
import {ironwork} from '../architecture/railings.js'
import {face,passage,groundLevel} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {parcel,lawn,gravel,path,pasture} from '../landscape/cover.js'
import {level} from '../water/waterways.js'
import * as T from 'three'
import {placed} from '../core/placement.js'
import {site} from '../core/site.js'
import {world} from '../survey/southRoads.js'
import {tree,willow,broadleaf,shrub} from '../landscape/trees.js'
import {garden,gardenBearing,botanicRoads,gardenBank} from '../survey/botanicSurvey.js'
import {magdalenBridge} from '../water/botanicBridge.js'

export {botanicViews,botanicRoads,bridgeHeight,onBridge,cherwellHead,cherwellNorth} from '../survey/botanicSurvey.js'

const pi=Math.PI,both=[-1,1]
const wall='#c3ac82',trim='#e0cca3',dark='#95805e',iron='#393631'
const ashlar=material('weatheredAshlar',wall)
const plot=(x,z,a=0)=>site(0,0,...garden(x,z),gardenBearing+a)
function frame(p,q){
  const [x,z]=p,[u,v]=q
  return [plot((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)),Math.hypot(u-x,v-z)]
}
const cyma=profile().projection(.036).fillet(.033).ovolo(.051,.041).fillet(.018)
  .cymaRecta(.076,.071).projection(.034).fillet(.052).weather(.196,.027).points
function cornice(f,y,z,w){
  runMoulding(f,{path:[[-w/2,y,z],[w/2,y,z]],colour:trim,section:cyma})
}
function urn(f,u,y,v){
  f.box(u,y+.072,v,.538,.144,.538,trim)
  f.cyl(u,y+.217,v,.107,.25,.145,dark,10)
  f.cyl(u,y+.465,v,.284,.123,.399,wall,12)
  f.cyl(u,y+.748,v,.185,.285,.185,trim,12)
  f.cyl(u,y+.877,v,.079,.222,.15,wall,12)
  f.ball(u,y+.988,v,.079,.105,.079,trim)
}
function wallRun(p,q,h=3.17){
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(length/10)
  const pt=i=>p.map((a,j)=>a+(q[j]-a)*i/n)
  for(let j=0;j<n;j++){
    const [f,w]=frame(pt(j),pt(j+1))
    f.box(0,h/2-.62,0,w+.019,h+1.24,.74,ashlar)
    f.box(0,h-.083,0,w+.049,.131,.821,dark)
    f.box(0,h+.053,0,w+.04,.155,.951,trim)
    f.gable(0,h+.132,0,w+.044,.124,.917,wall)
    f.block(0,0,w,.734)
  }
}
function gateway(f,width,depth,r,spring,height){
  const front=face(f,0,depth/2)
  front.w=width
  passage(front,depth,height,r,spring,r,wall)
}
// Retain the western opening before the 1910 laboratory extension.
function gardenEntrances(){
  danbyGate()
  for(const k of both){
    const u=k*8.965
    const small=plot(u,-54.3)
    gateway(small,2.786,.811,.702,1.917,3.233)
    for(const d of both){
      jointedArch(face(small,0,d*.51,d<0?pi:0),{width:1.404,spring:1.917,band:.237,depth:.22,count:9})
    }
    small.box(0,3.316,0,2.907,.244,1.045,trim)
    wallRun([4.11*k,-54.29],[(8.965-1.392)*k,-54.29])
    wallRun([(8.965+1.392)*k,-54.29],[24*k,-54.29])
  }
}
function sideGate(x,z){
  const g=plot(x,z,pi/2)
  gateway(g,5.684,1.558,1.41,2.31,4.32)
  for(const d of both){
    g.box(d*2.124,.358,0,1.519,.786,1.917,dark)
    for(let i=0;i<8;i++)g.box(d*2.081,.983+i*.383,0,1.336,.351,1.728,i%2?wall:trim)
    const front=face(g,0,d*.976,d<0?pi:0)
    jointedArch(front,{width:2.82,spring:2.31,band:.431,depth:.236,count:13})
    cornice(front,4.194,0,5.91)
  }
  g.box(0,4.322,0,5.91,.27,2.09,trim)
  g.gable(0,4.447,0,1.877,.966,5.806,wall,pi/2)
  for(const d of both)g.box(d*1.455,4.926,0,3.192,.161,2.066,trim,0,-d*.328)
}
function perimeter(){
  for(const [x,z] of [[-58.02,-1.24],[56.03,.837]]){
    sideGate(x,z)
    wallRun([x,z-2.803],[x,x<0?-56.6:-37])
    wallRun([x,z+2.803],[x,52.1])
  }
  wallRun([-58.1,-54.287],[-57.38,-54.287])
  wallRun([-54.88,-54.287],[-39.8,-54.287])
  plot(-56.13,-54.287).box(0,2.932,0,2.63,1.12,.73,wall)
  wallRun([40.1,-50.513],[58.01,-50.513])
  const finial=plot(58.01,-50.513)
  finial.box(0,1.15,0,1.032,4.971,1.042,wall)
  urn(finial,0,3.621,0)
  for(const d of both){
    wallRun([d*1.936,52.024],[d*(d<0?58.16:56.14),52.024])
    const f=plot(d*2.17,52.024)
    f.box(0,1.478,0,.868,4.308,.923,wall)
    f.box(0,3.586,0,1.031,.168,1.114,trim)
    f.block(0,0,.89,.93)
    urn(f,0,3.659,0)
  }
  // Court perimeter between the High and the garden wall. Leave the
  // entrance to the court open directly opposite Magdalen tower.
  for(const [p,q] of [[[-64,-93.5],[-64,-65.9]],[[-64,-65.9],[-7,-65.1]],
    [[-7,-65.1],[-7,-79.87]],[[-7,-79.87],[-.696,-78.3]],[[3.79,-77.17],[39.59,-66.69]]]){
    const [f,w]=frame(p,q)
    f.box(0,-.24,0,w,.951,.429,wall)
    f.box(0,.25,0,w,.101,.502,trim)
    ironwork(placed(f,-w/2,0,0,.29),{width:w,height:1.54,rails:[.16,1.19,1.28],colour:iron,spacing:.17})
    f.block(0,0,w,.4,false)
  }
}
// Taunt POX0093714 and POX0089521 (1901). Grass and low hoop edging
// in front of Danby Gate, with a gravel fork and shrubs at the piers.
// The ground over the former Jewish cemetery is kept open.
function grounds(s){
  const grass=points=>parcel(points.map(p=>garden(...p)),lawn)
  grass([[-64,-93.5],[-7,-79.87],[39.59,-66.69],[59,-58],[65,-31],[74,0],
    [74,46],[64,69],[48,70],[10,76],[-58,64],[-62,44]])
  parcel([...gardenBank.slice(1,-1),garden(12,73),garden(54,27),garden(52,-45)],lawn)
  parcel([[1125,432],[1154,458],[1140,507],[1115,491],[1116,464]],pasture)
  for(const [line,width] of botanicRoads.slice(2))path(line,width,gravel)
  path([garden(-21,-60),garden(-12,-58),garden(0,-57.6),garden(12,-58),garden(20,-59)],3.2,gravel)
  for(const k of both){
    const wire={ornament:'#545344'}
    for(const [x,z,n] of [[k*2.24,-60.1,5],[k*2.24,-76,14]]){
      for(let i=0;i<n;i++){
        const f=plot(x+(z< -70?1.14:0),z+i*.765)
        const y=groundLevel(f,0,0)
        for(let j=0;j<6;j++){
          const pt=t=>[0,y-.036+.47*Math.sin(t*pi/6),.765*t/6]
          f.beam(...pt(j),...pt(j+1),.017,wire)
        }
      }
    }
    for(const [x,h] of [[5.03,2.97],[6.47,2.37],[7.23,1.35],[10.843,1.88],[12.33,2.41]])
      shrub(s,...world(...garden(k*x,-56.03-.4*Math.sin(x))),h)
    path([garden(k*8.965,-58.4),garden(k*8.965,-48.4),garden(k*7,-40.9)],1.419,gravel)
  }
  for(const [x,z,h] of [[-48,-77,15],[-21,-70,11],[7.5,-67.6,14.2],[19,-66.4,12.5]])
    tree(s,...world(...garden(x,z)),h,0,true)
  for(const [x,z,h] of [[-55,-83,14],[-34,-72,13],[-5,-69,11],[31,-64.9,10],[49,-56,11]])
    broadleaf(s,...world(...garden(x,z)),h,true)
  // Taunt POX0094018 (1913) and Minn POX0103510 (1890s). Spreading
  // trees frame the inner walk, with open gravel against the gate.
  // Individual stems and crown extents are approximate.
  for(const [x,z,h] of [[-10.6,-44.8,14.8],[9.3,-44.7,15.7],[-23.8,-36.9,13.4],
    [22.7,-36.5,12.7],[-7.8,-36.1,11.3],[11.9,-35.8,10.6]])
    broadleaf(s,...world(...garden(x,z)),h,true)
  river(s)
}

function river(s){
  const rubble=material('rubble','#9f926f'),coping=material('weatheredAshlar','#cabb96')
  for(let i=1;i<gardenBank.length;i++){
    const [a,b]=gardenBank[i-1],[x,z]=gardenBank[i],w=Math.hypot(x-a,z-b)
    const f=site(0,0,(x+a)/2,(z+b)/2,Math.atan2(z-b,x-a)),y=level-f.datum
    f.box(0,y+.48,0,w+.16,2.26,.59,rubble)
    f.box(0,y+.056,-.267,w+.12,.27,.22,'#655d46')
    const n=Math.ceil(w/.87)
    for(let j=0;j<n;j++)f.box((j+.5)*w/n-w/2,y+1.683,0,w/n-.014,.17,.706,coping)
    f.obstacle(0,0,w,.61)
  }
  // POX0560742 shows a break in the far canopy at the bridge, then
  // branches overhanging the water. Species and individual stems inferred.
  for(const [a,b,h] of [[1128,424,9],[1123,434,13],[1119,449,11],[1116,464,12],
    [1117,481,10],[1116,491,8],[1086,515,10],[1042,538,12],[1014,555,9]])
    willow(s,...world(a,b),h)
  for(const [a,b,h] of [[1136,434,14],[1131,446,16],[1124,455,12],[1138,462,15],
    [1126,477,14],[1136,487,11],[1146,495,12],[1102,508,12],[1061,532,14],
    [1086,487,11],[1062,501,10],[1033,516,12]])
    broadleaf(s,...world(a,b),h,true)
  for(const [a,b,h] of [[1123,426,3],[1118,436,4],[1116,446,3],[1115,461,3],
    [1115,476,4],[1115,488,3],[1094,482,2],[1081,496,2.6]])
    shrub(s,...world(a,b),h)
}

function fountain(z,scale){
  const f=plot(0,z),water='#5c8981'
  const profile=[[3.764,-.5],[3.764,.276],[3.843,.312],[3.843,.482],[3.443,.482],[3.443,.256],
    [.484,.256],[.484,.339],[.345,.396],[.199,.579],[.217,.799],[.473,.964],[.797,1.068],[.891,1.198],[.888,1.283],[0,1.283]]
  const rim=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),56),new T.MeshLambertMaterial({color:wall,side:T.DoubleSide}))
  rim.scale.x=scale
  rim.castShadow=rim.receiveShadow=true
  f.add(rim)
  const pond=new T.Mesh(new T.CylinderGeometry(3.452,3.452,.044,56),new T.MeshLambertMaterial({color:water}))
  pond.position.y=.331
  pond.scale.x=scale
  pond.receiveShadow=true;f.add(pond)
  f.cyl(0,1.294,0,.785,.785,.045,water,32)
  f.cyl(0,1.666,0,.02,.049,.75,'#b6d3c8',8)
  for(let i=0;i<8;i++){
    const pt=t=>[Math.sin(i*pi/4)*t*1.144,1.289+2.296*t-3.24*t*t,Math.cos(i*pi/4)*t*1.144]
    for(let j=0;j<8;j++)f.beam(...pt(j/8),...pt((j+1)/8),.018,'#b6d3c8')
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4
    f.obstacle(2.07*scale*Math.sin(a),2.07*Math.cos(a),2.701*scale,3.367,a)
  }
}
function planting(s){
  // Balfour's 1884–88 rectangular systematic beds. The OS gives walks
  // and compartments, not a plant-by-plant record of the collection.
  const pos=[],colors=[],tint=new T.Color()
  let seed=1897
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const leaves=['#70823a','#778a47','#657735','#4e7334','#839047','#69782f','#597144']
  const blooms=['#f7e5ba','#cf6337','#e7c94e','#ad5358','#d9916a','#d2a3bf','#967fac']
  const pick=a=>a[Math.floor(rand()*a.length)]
  const [cx,cz]=world(...garden(0,0)),[bx,bz]=world(...garden(1,0))
  const c=bx-cx,t=bz-cz
  const f=placed(s,cx,cz,-Math.atan2(t,c),0)
  function triangle(col,a,b,d){
    tint.set(col).multiplyScalar(.81+.29*rand())
    for(const [u,y,v] of [a,b,d]){
      pos.push(cx+c*u-t*v,y,cz+t*u+c*v)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  function bed(x,z,w,d){
    f.box(x,-.016,z,w,.152,d,'#6f5237')
    f.box(x,.017,z,w+.087,.056,d+.095,'#a2895f')
    const groups=Math.ceil(w/3.72)
    for(let j=0;j<groups;j++){
      const col=pick(leaves),flower=rand()<.63?pick(blooms):null,h=.288+rand()*.572
      const offset=x-w/2+j*w/groups
      f.box(offset+.264,.256,z-d*.409,.037,.46,.047,'#796448')
      f.box(offset+.264,.478,z-d*.409,.189,.103,.031,'#e7e0cc',0,0,-.374)
      for(let l=0;l<Math.ceil(w/groups*d*5);l++){
        const u=offset+rand()*w/groups,v=z+(rand()-.5)*d*.92,height=h*(.46+rand()*.61),r=.13+rand()*.15
        for(let k=0;k<4;k++){
          const a=rand()*2*pi,sn=Math.sin(a),cs=Math.cos(a)
          triangle(col,[u,.04,v],[u+r*sn,height,v+r*cs],[u+r*cs,.05,v-r*sn])
        }
        if(flower&&rand()<.35){
          const y=height+.063
          triangle(flower,[u-.088,y,v],[u,y-.113,v+.054],[u+.088,y,v])
          triangle(flower,[u,y,v-.088],[u,y-.122,v],[u,y,v+.088])
        }
      }
    }
  }
  for(const [x,w] of [[-44.75,13.37],[-16.01,22.17],[16.175,21.94],[42.061,12.46]]){
    for(const side of both){
      const count=x< -40?6:side<0?7:8
      for(let j=0;j<count;j++){
        const y=side*(8.97+3.927*j)
        const shorten=j===0&&Math.abs(x)<20?5.24:0
        bed(x+Math.sign(x)*shorten/2,y,w-shorten,2.117)
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const plants=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  plants.receiveShadow=true;plants.castShadow=true;s.add(plants)
  // Retain open views through the two axes. The locations of individual
  // specimens and trees flanking the pinetum are approximate.
  for(const [x,z,h] of [[-53.34,-33.211,9.3],[-38.4,-5.289,8.6],[-28.29,6.29,7.39],
    [-26,-6.39,10.37],[-10.42,4.59,8.09],[8.22,-5.02,10.15],[27.876,-4.269,7.45],[36.289,5.496,8.72],
    [49.14,-33.71,8.46],[-52.98,27.18,6.9],[-37.1,43.22,9.48],[-14.69,43.06,10.47],
    [11.15,44.09,8.39],[35.316,45.76,9.86],[49.1,33.96,6.81],
    [-61.53,-44.81,12.331],[-62.453,-33.92,14.723],[-62.16,-14.698,11.573],
    [73.71,21.085,8.14],[73.91,30.28,12.35],[68.57,58.715,8.541],
    [-45.76,71.65,13.844],[-37.73,74.26,12.264],[-24.43,75.3,8.44]])
    tree(s,...world(...garden(x,z)),h)
  // Beds and equipment of the later rock and bog gardens did not yet
  // occupy the meadow south of the lower pool.
  const plinth=plot(0,63.88)
  plinth.box(0,.512,0,1.04,1.143,1.029,wall)
  plinth.box(0,1.125,0,1.243,.152,1.273,trim)
  urn(plinth,0,1.198,0)
  plinth.block(0,0,1.07,1.07)
}
export function botanic(s){
  magdalenBridge()
  gardenEntrances()
  perimeter()
  botanicRanges()
  botanicHouses()
  grounds(s)
  fountain(0,1)
  fountain(59.69,.685)
  planting(s)
}
