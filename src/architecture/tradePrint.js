import {BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {indexedSurface} from '../core/indexedSurface.js'
import {nearby} from './nearby.js'
import {tradePaper} from './tradePaint.js'

// Cell, number of impressions, cell span. Larger plates occupy two
// rows each. A narrow unprinted margin protects the edges of the cuts.
const plates={
  landscape:[0,4,2],
  book:[16,4],portrait:[20,2],music:[22,2],
  stationery:[24,2],card:[26,2],ledger:[28,2],collection:[30,1],sausage:[31,1],
  chemist:[32,4],tea:[36,2],preserve:[38,2],
  wine:[40,2],paint:[42,2],textile:[44,4],
  bread:[48,2],fish:[50,1],lavender:[51,1],produce:[52,2],cheese:[54,1],clark:[55,1],
  spine:[56,2],milton:[58,2],carpet:[60,2],paper:[62,2]
}

function impressions({vertices,colours:uv,indices}){
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  indexedSurface(g)
  const mesh=new Mesh(g,new MeshLambertMaterial())
  mesh.userData.maxRange=95
  tradePaper(mesh)
  return mesh
}

// Point at the centre of the printed face, +z towards the customer.
// The label on a jar measures along the cylinder, not across its chord.
export function tradePrint(f,kind,x,y,z,w,h,n=0,{pitch=0,roll=0,radius=0,incline=0}={}){
  const [first,count,span=1]=plates[kind],tile=first+Math.abs(n)%count*span
  const {vertices,colours:uv,indices,pose}=nearby(f,'trade print',impressions)
  const point=new Vector3(),steps=radius?Math.ceil(w/radius/.18):1
  const c=Math.cos(pitch),s=Math.sin(pitch),a=Math.cos(roll),b=Math.sin(roll)
  const bleed=5/256
  for(let j=0;j<=steps;j++){
    const t=j/steps,u=w*(t-.5),v=radius?radius*Math.sin(u/radius):u
    const d=radius?radius*(Math.cos(u/radius)-1):0
    const i=vertices.length/3
    for(const k of [0,1]){
      const r=h*(k-.5),p=a*v-b*r,q=b*v+a*r
      point.set(x+p,y+c*q-s*d+p*incline,z+s*q+c*d).applyMatrix4(pose).toArray(vertices,vertices.length)
      uv.push((tile%8+bleed+t*(span-2*bleed))/8,
        1-(Math.floor(tile/8)+bleed+(1-k)*(span-2*bleed))/8)
    }
    if(j)indices.push(i-2,i,i+1,i-2,i+1,i-1)
  }
}
