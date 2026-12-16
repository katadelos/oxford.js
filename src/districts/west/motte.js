import * as T from 'three'
import {relief} from '../../data/heights.js'
import {world} from '../../survey/southRoads.js'
import {surveyPoint} from '../../landscape/terrain.js'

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
  const top=12.1-surveyPoint(...world(-35,299))[2]
  s.cyl(-35,top+.37,299,2.15,2.22,1.5,'#cbbb9e',6)
  s.cyl(-35,top+1.16,299,2.25,2.25,.16,'#dacdb3',6)
  s.cyl(-35,top+1.25,299,1.55,1.55,.07,'#373332',6)
}
