import {indexedSurface} from '../../core/indexedSurface.js'
import * as T from 'three'
import {world} from '../../survey/southRoads.js'
import {parcel,surface} from '../cover.js'
import {current} from './season.js'
import {fieldAngle,pastureWave,treatment,workedCycle,workedParcels,coverTypes} from './husbandry.js'

function clip(g,points){
  g.beginPath()
  for(const p of points)g.lineTo(...p)
  g.closePath()
  g.clip('evenodd')
}

// Taunt's view down to Crawley Bridge (POX0091306, 1900) shows dark
// patches under the cattle. Pick out some of the taller remnants
// between bites. Leave long open intervals, even on a large common.
function grazingMarks(points,bounds,material,seed){
  const [l,t,r,d]=bounds
  const colour=new T.Color(material.colour).multiplyScalar(.76)
  let marks
  surface(bounds,{...material,colour:'#'+colour.getHexString(),wash:true},g=>{
    if(!marks){
      marks=new Path2D()
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
      const count=Math.min(2600,(r-l)*(d-t)/12)
      for(let i=0;i<count;i++){
        const x=l+(r-l)*rand(),z=t+(d-t)*rand()
        const rise=pastureWave(x,z)
        if(rise<.79)continue
        const w=rise*(.84+rand()),h=rise*(.51+.42*rand())
        marks.moveTo(x-w,z)
        marks.bezierCurveTo(x-.74*w,z-h,x+.48*w,z-.86*h,x+w,z)
        marks.bezierCurveTo(x+.35*w,z+1.32*h,x-.68*w,z+.72*h,x-w,z)
      }
    }
    clip(g,points)
    g.fill(marks)
  },import.meta.worldCompiler&&['grazing',points,bounds,seed])
}

// Angles are along the work, in survey radians. A named side takes
// precedence over the group direction. At New Mill (OS SP3311–3411,
// 1904) plots 87 and 65 share a field path direction. The little
// closes at the Horseshoe follow the drainage cuts.
export function workedField({points,use,edge,angle,pitch,head,cutDay,priority=use==='orchard'?3:1},cropAngle){
  if(coverTypes[use]){
    const worked=coverTypes[use]
    parcel(points,{...workedCycle(worked,current.day),worked,priority})
    return
  }
  const [a,b]=points[0],hay=use==='hay',grazing=use==='pasture'
  const seed=(Math.imul(Math.round(a*10),73856093)^Math.imul(Math.round(b*10),19349663))>>>0
  const {worked,tone}=treatment(use,hay?seed:seed>>>1,cutDay)
  const {height,colour}=workedCycle(worked,current.day)
  const material={height,colour,priority,worked}
  parcel(points,material)
  if(edge!==undefined){
    const [u,v]=points[edge],[x,z]=points[(edge+1)%points.length]
    angle=Math.atan2(z-v,x-u)
  }
  angle??=(!hay&&!grazing?cropAngle:undefined)??fieldAngle(points)
  const bearing=angle-Math.PI/2
  head??=hay?2.2:3.6+((seed>>>8)%8)*.18
  pitch??=(hay?4.8:3.08)+(seed%11)*.108
  if(!(pitch>0))throw Error('Invalid working pitch at '+a+','+b)
  workedParcels.push({points,use,tone,bearing,head,pitch,priority})

  const c=Math.cos(angle),s=Math.sin(angle)
  let l=Infinity,t=Infinity,r=-Infinity,d=-Infinity
  let u=Infinity,v=Infinity,U=-Infinity,V=-Infinity
  for(const [x,z] of points){
    const p=(x-a)*c+(z-b)*s,q=(z-b)*c-(x-a)*s
    l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);d=Math.max(d,z)
    u=Math.min(u,p);v=Math.min(v,q);U=Math.max(U,p);V=Math.max(V,q)
  }
  const bounds=[l,t,r,d]
  if(grazing)return grazingMarks(points,bounds,material,seed)
  // Broad bouts group the much finer drill lines. A slight drift runs
  // through adjacent passes. Keep the same phase across atlas pages.
  const swath=new T.Color(colour).multiplyScalar(hay?.88:.8)
  surface(bounds,{...material,colour:'#'+swath.getHexString(),wash:true},g=>{
    clip(g,points)
    g.translate(a,b)
    g.rotate(angle)
    g.beginPath()
    for(let y=Math.floor(v/pitch)*pitch;y<V+pitch;y+=pitch){
      const bend=.63*Math.sin(y*.078+seed)
      const spread=pitch*(hay?.14:.18)*(.94+.28*Math.sin(y*.34+seed))
      g.moveTo(u-2,y-spread)
      g.quadraticCurveTo((u+U)*.5,y+bend-spread,U+2,y+.17-.8*spread)
      g.lineTo(U+2,y+.17+.8*spread)
      g.quadraticCurveTo((u+U)*.5,y+bend+spread,u-2,y+spread)
      g.closePath()
    }
    g.fill()
  },import.meta.worldCompiler&&['swath',points,a,b,angle,u,v,U,V,pitch,hay,seed])

  // Sweep each end along the working direction. At an oblique corner
  // the inner edge runs parallel to the hedge but every row stops the
  // same distance short. A side parallel to the work gets just the bank.
  surface(bounds,{colour:hay?'#87894e':'#92814e',height:.076,priority},g=>{
    clip(g,points)
    let [x,z]=points.at(-1)
    const dx=c*head,dz=s*head
    for(const [p,q] of points){
      g.beginPath()
      g.moveTo(x-dx,z-dz)
      g.lineTo(x+dx,z+dz)
      g.lineTo(p+dx,q+dz)
      g.lineTo(p-dx,q-dz)
      g.fill()
      x=p;z=q
    }
  },import.meta.worldCompiler&&['headland',points,c*head,s*head])
  surface(bounds,{colour:'#787f45',height:.225,priority},g=>{
    clip(g,points)
    g.lineWidth=2.2
    g.stroke()
  },import.meta.worldCompiler&&['bank',points])
}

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
  indexedSurface(geo)
  const soil=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
  soil.receiveShadow=true
  scene.add(soil)
}
