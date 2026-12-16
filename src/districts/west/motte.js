import * as T from 'three'
import {relief} from '../../data/heights.js'
import {world} from '../../survey/southRoads.js'
import {surveyPoint} from '../../landscape/terrain.js'
import {tree} from '../../landscape/trees.js'
import {placed} from '../../core/placement.js'

// Keep the measured slope independent of the smoothed plinth under the castle.
// Feather its foot into the surrounding yards and stop short of New Road.
export function motte(s){
  const data=atob(relief)
  const geometry=new T.PlaneGeometry(79,79,79,79)
  geometry.rotateX(-Math.PI/2)
  const vertices=geometry.attributes.position,colors=[]
  const shade=new T.Color('#777e40'),grass=new T.Color('#abb064')
  const contour=[]
  for(let i=0;i<vertices.count;i++){
    const a=vertices.getX(i)-32,b=vertices.getZ(i)+302
    const base=surveyPoint(...world(a,b))[2]
    const surface=data.charCodeAt(i)/10-9
    const r=Math.hypot(a+32,b-302)
    const h=T.MathUtils.lerp(surface-base,-.65,T.MathUtils.smoothstep(r,29,35))
    vertices.setXYZ(i,a,h,b)
    const noise=Math.sin(a*127.1+b*311.7)*43758.5453
    const t=.31+.11*Math.cos(a*.22+Math.sin(b*.34))+.22*(noise-Math.floor(noise))
    const color=shade.clone().lerp(grass,t)
    colors.push(color.r,color.g,color.b)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const mound=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}))
  mound.castShadow=mound.receiveShadow=true
  s.add(mound)
  // Trace the foot of the slope along the one-metre rows.
  const east=[]
  for(let j=0;j<80;j++){
    let left=80,right=-1
    for(let i=0;i<80;i++)if(vertices.getY(80*j+i)>.45){
      left=Math.min(left,i);right=i
    }
    if(right<left)continue
    const x=left-72,z=j+262.5,w=right-left+1
    contour.push([x,z]);east.push([x+w,z])
    s.block(x+w/2,z,w,1,false)
  }
  s.footprints.push(contour.concat(east.reverse()))
  // NHLE 1007730: fragments of a decagonal keep on the 23 m summit.
  // The hexagonal well chamber is below ground. POX0582104 shows the
  // descent on the south side and a winding path near the upper rim.
  function elevation(x,z){
    const u=x+71.5,v=z-262.5,i=Math.floor(u)+80*Math.floor(v)
    const row=j=>T.MathUtils.lerp(vertices.getY(j),vertices.getY(j+1),u%1)
    return T.MathUtils.lerp(row(i),row(i+80),v%1)
  }
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    if(i===3||i===8)continue
    for(let j=-2;j<=2;j++){
      const x=-35+8.8*Math.sin(a)+1.06*j*Math.cos(a)
      const z=299+8.8*Math.cos(a)-1.06*j*Math.sin(a)
      const y=elevation(x,z)+.083*Math.sin(7*i+j)
      s.box(x,y-.19,z,1.01,.61,1.06,j%2?'#a4997c':'#b3a687',a)
    }
  }
  const hatch=placed(s,-34.36,303,.441,elevation(-34.36,303))
  for(const k of [-1,1]){
    hatch.box(k*1.03,-.16,0,.44,1.45,3.86,'#bba888')
    hatch.box(k*1.03,.591,0,.526,.129,3.89,'#d0bda1')
  }
  hatch.box(0,.276,0,1.69,.19,3.67,'#62503d')
  for(let j=-3;j<=3;j++)hatch.box(0,.385,j*.51,1.69,.035,.066,'#342e29')
  // New Road c.1910, County Hall commemorative collection, OCC.
  // Trees on the shoulder and crest. Species and sizes inferred.
  const levels=new Map()
  for(const [x,z,h] of [[-54,292,9],[-57,301,10],[-51,312,9],[-46,321,8],
    [-37,320,11],[-16,313,6],[-13,302,7],[-12,293,11],[-22,291,9],
    [-29,290,8],[-40,289,10],[-49,279,9],[-28,281,9],[-60,312,8],
    [-42,303,6],[-46,295,10],[-19,286,7],[-34,282,8],[-30,324,6]]){
    const y=Math.max(0,Math.floor(elevation(x,z)*2)/2)
    if(!levels.has(y))levels.set(y,placed(s,0,0,0,y))
    tree(levels.get(y),x,z,h,1907)
  }
}
