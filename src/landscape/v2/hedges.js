import * as T from 'three'
import {withSite} from '../../core/site.js'
import {plantForm} from '../trees.js'
import {sprays,timber} from './treeGeometry.js'
import {random} from './wood.js'
import {kinds,foliage,hedgeUv} from './hedgeLeaves.js'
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
function brushwork(draw,far,tall){
  const g=sprays(.4,.5,draw,!far)
  const {position:p,normal:n,twigOffset:d,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    // A few tips can overlap adjacent brush, but never close a gate.
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    const stop=x-d.getX(i)
    hedgeUv(uv,i,stop,y-d.getY(i),z-d.getZ(i))
    const end=Math.max(-.97,Math.min(.97,x))
    p.setX(i,end)
    d.setX(i,d.getX(i)+end-x)
    if(tall){
      const cut=Math.min(1.006,Math.max(.012,y))
      p.setY(i,cut)
      d.setY(i,d.getY(i)+cut-y)
    }
    const a=.13*Math.sin(x*9+z*8+y*4)
    const normal=v(Math.abs(stop)>.89?stop:a,.15+Math.max(0,y-.53)*2.35,z*2.4).normalize()
    n.setXYZ(i,normal.x,normal.y,normal.z)
  }
  return g
}

// Cut sides and a slightly battered shoulder below a level shear line.
// Evergreen edging has no exposed stake work or winter loss of cover.
function clipped(variant,far,tall,ends){
  const rand=random(17+variant*241)
  const {limb,sweep,finish}=timber()
  const count=far?4:tall?7:10
  const leaves=brushwork(add=>{
    for(let i=0;i<count;i++){
      const x=1.8*((i+.5)/count-.5)
      const base=v(x,-.119,0),tip=v(x+.055*rand(),.81,.025*rand())
      limb(base,tip,.045,.018,4)
      // A tall yew screen has successive tiers of short horizontal
      // laterals. Keep the sprays on those branches at a garden scale.
      // Each stool spans about 65 cm but the screen at the Manor is
      // 4.5 m high. Carry a 30 cm fan in both axes of the cut face.
      const r=tall?(far?.68:.429):far?.49:.235
      const h=tall?(far?.061:.036):far?.48:.27
      for(const side of [-1,1]){
        const shoot=[base.clone().lerp(tip,.167)]
        const m=tall?(far?10:21):far?2:4
        for(let j=0;j<m;j++){
          const y=tall?.037+(j+.76*(rand()-.5))*.932/(m-1):.19+j*.55/(m-1)
          const z=side*(tall?.419-.064*y+.113*(rand()-.5):.405-.106*y)
          const p=v(x+(tall?.18:.05)*(rand()-.5),y,z)
          if(tall){
            if(!far)limb(base.clone().lerp(tip,Math.min(1,(y+.071)/.929)),p,.016,.002,4)
          }else shoot.push(p)
          add(p.x,y,z,r,h,(rand()-.5)*(tall?.42:.56),.48*(rand()-.5),tall?1.18+.83*rand():.97+.17*rand())
        }
        const end=v(x,(tall?.947:.92)+.019*rand(),side*.19)
        if(!far&&!tall)sweep([...shoot,end],[.017,.014,.012,.009,.006,.002],3)
        if(!far&&tall)limb(tip,end,.018,.004,4)
        add(end.x,end.y,end.z,r,tall?.28:.36,rand()*.24-.12,1.57+.16*(rand()-.5),1.16)
      }
      const fork=base.clone().lerp(tip,.65)
      if(!tall)add(fork.x,fork.y,fork.z,r,.5,1.55,.04,.77)
    }
    // The shears turn the foliage across each exposed stop.
    if(tall)for(const side of [-1,1]){
      if(!(ends&(side<0?1:2)))continue
      const rows=far?7:14
      for(let i=0;i<rows;i++)for(const z of [-.31,-.105,.105,.31]){
        const y=(i+.26+.5*rand())/rows
        add(side*(.93+.04*rand()),y,z,.214,.89/rows,
          1.57+.17*(rand()-.5),.19*(rand()-.5),1.39+.46*rand())
      }
    }
  },far,tall)
  return {wood:finish(),leaves}
}

function section(name,variant,tall,ends){
  const key=name+variant+(tall?'t'+ends:'')
  if(!forms.has(key)){
    const material=foliage(name)
    forms.set(key,{...clipped(variant,false,tall,ends),material,distant:clipped(variant,true,tall,ends),farMaterial:material,
      species:name,patchSize:32,farDistance:115})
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
      const tall=name==='yew'&&height>3
      const start=tall&&i===0&&begin===0,stop=tall&&i===count-1&&end===length
      // Turn one finished end about the centre of the last stool.
      const ends=start&&stop?3:start||stop?1:0
      const shape=section(name,ends?0:variant,tall,ends)
      const matrix=new T.Matrix4().makeRotationY(-angle+((ends?stop:brush<0)?Math.PI:0))
      matrix.scale(new T.Vector3(step/1.8,height,width))
      matrix.setPosition(A,0,B)
      const tone=new T.Color(kinds[name].tint).multiplyScalar(.84+.27*rand())
      plantForm(scene,A,B,height,shape,matrix,new T.Color(tall?0x443728:0x69523d),tone)
    }
  }
}
