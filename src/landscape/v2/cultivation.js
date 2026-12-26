import * as T from 'three'
import {world} from '../../survey/southRoads.js'

// A spade-cut lip followed by loose soil rising slightly towards the middle.
// Heights are local offsets. The normal ground displacement seats both the
// plants and the lip on the same slope, even across a terrain triangle.
export function cultivatedBeds(scene,beds){
  const positions=[],colors=[],indices=[]
  const loam=new T.Color(0x63442f),edge=new T.Color(0x392a1c)
  function stations(length){
    const n=Math.ceil((length-.22)/.23)
    const list=[0,.029]
    for(let i=0;i<=n;i++)list.push(.11+(length-.22)*i/n)
    return [...list,length-.029,length]
  }
  for(const {points,w,d,soilHeight} of beds){
    const [p,q,,r]=points,us=stations(w),vs=stations(d)
    for(const [j,v] of vs.entries())for(const [i,u] of us.entries()){
      const at=axis=>p[axis]+(q[axis]-p[axis])*u/w+(r[axis]-p[axis])*v/d
      const [x,z]=world(at(0),at(1)),k=positions.length/3
      const bank=Math.min(u,v,w-u,d-v)
      const seed=Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663)
      const fleck=((Math.imul(seed^(seed>>>16),0x7feb352d)>>>8)/16777216)-.5
      const rise=Math.min(1,bank/.54)
      const y=bank<.005?-.028:soilHeight+rise*(.018+fleck*.024)
      positions.push(x,y,z)
      const c=bank<.04?edge:loam
      const light=.8+.36*rise+.59*fleck+.08*Math.sin(x*4-z)
      colors.push(c.r*light,c.g*light,c.b*light)
      if(i&&j)indices.push(k-us.length-1,k-1,k,k-us.length-1,k,k-us.length)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const soil=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
  soil.receiveShadow=true
  scene.add(soil)
}
