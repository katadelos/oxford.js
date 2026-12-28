import * as T from 'three'
import {withSite} from '../../core/site.js'
import {plantForm} from '../trees.js'
import {sprays,timber} from './treeGeometry.js'
import {random} from './wood.js'
import {kinds,foliage} from './hedgeLeaves.js'
import {fieldHedges} from './fieldHedges.js'

const forms=new Map()
const v=(x,y,z)=>new T.Vector3(x,y,z)

// A plot can belong to the High Street workshop or a rotated district.
// Its boundary and existing obstacle are always set out on the survey.
export function gardenHedge(points,height,width){
  withSite(null,(_,site)=>fieldHedges(site,[{points,height,width,management:'trimmed',obstacle:false}]))
}

// A slice along the line, not a crown. Normals follow the face and
// shoulder of the hedge, so the sun does not pick out each repeat.
function brushwork(draw,far){
  const g=sprays(.4,.5,draw,!far)
  const {position:p,normal:n,twigOffset:d}=g.attributes
  for(let i=0;i<p.count;i++){
    // A few tips can overlap adjacent brush, but never close a gate.
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    const end=Math.max(-.97,Math.min(.97,x))
    p.setX(i,end)
    d.setX(i,d.getX(i)+end-x)
    const a=.13*Math.sin(x*9+z*8+y*4)
    const normal=v(a,.15+Math.max(0,y-.53)*2.35,z*2.4).normalize()
    n.setXYZ(i,normal.x,normal.y,normal.z)
  }
  return g
}

// Cut sides and a slightly battered shoulder below a level shear line.
// Evergreen edging has no exposed stake work or winter loss of cover.
function clipped(variant,far){
  const rand=random(17+variant*241)
  const {limb,sweep,finish}=timber()
  const count=far?4:10
  const leaves=brushwork(add=>{
    for(let i=0;i<count;i++){
      const x=1.8*((i+.5)/count-.5)
      const base=v(x,-.119,0),tip=v(x+.055*rand(),.81,.025*rand())
      limb(base,tip,.045,.018,4)
      const r=far?.49:.235,h=far?.48:.27
      for(const side of [-1,1]){
        const shoot=[base.clone().lerp(tip,.167)]
        const m=far?2:4
        for(let j=0;j<m;j++){
          const y=.19+j*.55/(m-1),z=side*(.405-.106*y)
          const p=v(x+.05*(rand()-.5),y,z)
          shoot.push(p)
          add(p.x,y,z,r,h,rand()*.56-.28,.48*(rand()-.5),.97+.17*rand())
        }
        const end=v(x,.92+.019*rand(),side*.19)
        if(!far)sweep([...shoot,end],[.017,.014,.012,.009,.006,.002],3)
        add(end.x,end.y,end.z,r,.36,rand()*.24-.12,1.57+.16*(rand()-.5),1.16)
      }
      const fork=base.clone().lerp(tip,.65)
      add(fork.x,fork.y,fork.z,r,.5,1.55,.04,.77)
    }
  },far)
  return {wood:finish(),leaves}
}

function section(name,variant){
  const key=name+variant
  if(!forms.has(key)){
    const material=foliage(name)
    forms.set(key,{...clipped(variant,false),material,distant:clipped(variant,true),farMaterial:material,
      patchSize:32,farDistance:78})
  }
  return forms.get(key)
}

// Options specify a weighted shrub mix, the management of the entire run,
// and which side carries the brush (+1 = south along an eastbound line).
export function laidHedge(scene,points,height,options={}){
  const {management='trimmed',brush=1,width=.34,species='box',obstacle=true}=options
  if(management!=='formal'){
    fieldHedges(scene,[{...options,points,height,management}])
    return
  }
  const mix=Object.entries(typeof species==='string'?{[species]:1}:species)
  if(!(width>0&&height>0)||!mix.length||
     mix.some(([name,w])=>!kinds[name]||!(w>0)))throw Error('Invalid hedge section')
  const weight=mix.reduce((sum,[,w])=>sum+w,0)
  const [u,v]=points[0],last=points.at(-1),closed=u===last[0]&&v===last[1]
  const rand=random(Math.imul(u,73856093)^Math.imul(v,19349663))
  // Thread the two faces of clipped box together at each mitre.
  function overlap(i){
    const previous=points[i-1]??(closed&&points.at(-2))
    const next=points[i+1]??(closed&&points[1])
    if(!previous||!next)return 0
    const [a,b]=points[i]
    const turn=Math.atan2(next[1]-b,next[0]-a)-Math.atan2(b-previous[1],a-previous[0])
    return width*.43*Math.min(1,Math.abs(Math.tan(.5*turn)))
  }
  let name,remaining=0
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,z]=points[j],angle=Math.atan2(z-b,x-a)
    const length=Math.hypot(x-a,z-b)
    if(!length)throw Error('Empty hedge span')
    if(obstacle)scene.obstacle((a+x)/2,(b+z)/2,length,width,-angle)
    const begin=-overlap(j-1),end=length+overlap(j)
    const count=Math.max(1,Math.round((end-begin)/.65)),step=(end-begin)/count
    for(let i=0;i<count;i++){
      const t=(begin+(i+.5)*step)/length,A=a+(x-a)*t,B=b+(z-b)*t
      if(remaining--<=0){
        let value=rand()*weight
        name=mix.find(([,w])=>(value-=w)<=0)[0]
        remaining=Math.floor(rand()*3)
      }
      const variant=Math.floor(rand()*3)
      const shape=section(name,variant)
      const matrix=new T.Matrix4().makeRotationY(-angle+(brush<0?Math.PI:0))
      matrix.scale(new T.Vector3(step/1.8,height,width))
      matrix.setPosition(A,0,B)
      const tone=new T.Color(kinds[name].tint).multiplyScalar(.84+.27*rand())
      plantForm(scene,A,B,height,shape,matrix,new T.Color(0x69523d),tone)
    }
  }
}
