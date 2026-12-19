import * as T from 'three'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {arch,face,sides} from '../central/highSouthStone.js'

// OS 25-inch SP 518 118 and SP 522 120. The 190.3 and 189 ft
// benchmarks are beside the crossings. Interpolate the approaches to
// the banks independently. Crown heights relative to the marks inferred.
const crossings=[
  {a:850,b:-5392,angle:-.625,end:18,span:10.8,half:1.58,level:-5.6},
  {a:1294,b:-5556,angle:-.29,end:9,span:5,half:.84,level:-6.03}
]
export const sparseyViews=[
  ['Sparsey Bridge',837,-5383,54,3],
  ['Sparsey footbridge',1286,-5554,73,2]
]
function bank(p,end){
  return heightAt(...world(p.a+end*Math.cos(p.angle),p.b+end*Math.sin(p.angle)))+.04
}
export function sparseyDeck(a,b){
  for(const p of crossings){
    const u=a-p.a,v=b-p.b
    if(Math.abs(u)>p.end+1||Math.abs(v)>p.end+1)continue
    const c=Math.cos(p.angle),s=Math.sin(p.angle),x=u*c+v*s
    if(Math.abs(x)>p.end||Math.abs(v*c-u*s)>p.half)continue
    const t=Math.max(0,(Math.abs(x)-p.span)/(p.end-p.span))
    const y=t?p.level+t*(bank(p,Math.sign(x)*p.end)-p.level):p.level
    return Math.max(y,heightAt(...world(a,b)))
  }
  return null
}

const rubble='#aa9c82',cap='#c6b99c',timber='#725940',plank='#957a58'

// Taunt, 1906, HE BB72/06204 and BB72/06205 (captions only):
// cattle crossing two arches. Segmental masonry, cutwaters and timber
// fencing are interpretations. Keep both water passages fully open.
function arches(f,y){
  const section=new T.Shape()
  section.moveTo(-4.35,y-.15)
  for(let i=0;i<=24;i++){
    const t=Math.PI*i/24
    section.lineTo(-4.35*Math.cos(t),y-1.56+.99*Math.sin(t))
  }
  section.lineTo(4.35,y-.15)
  section.closePath()
  const vault=new T.ExtrudeGeometry(section,{depth:3.16,bevelEnabled:false})
  const stone=new T.MeshLambertMaterial({color:rubble})
  f.box(0,y-1.57,0,1.4,2.82,3.16,rubble)
  for(const k of sides){
    const barrel=new T.Mesh(vault,stone)
    barrel.position.set(k*5.05,0,-1.58)
    barrel.receiveShadow=barrel.castShadow=true
    f.add(barrel)
    f.box(k*10.1,y-1.57,0,1.4,2.82,3.16,rubble)
    f.box(0,y-1.82,k*1.56,.98,2.28,.98,rubble,Math.PI/4)
    f.box(0,y-.63,k*1.56,1.06,.16,1.06,cap,Math.PI/4)
    const side=face(f,0,k*1.58,k<0?Math.PI:0)
    for(const x of [-5.05,5.05]){
      arch(side,x,y-1.54,4.38,1.09,.028,.22,cap)
      side.box(x,y-.42,.06,.44,.41,.21,cap)
    }
    side.box(0,y-.13,0,21.65,.27,.26,cap)
  }
}

// The eastern FP crosses a narrower channel. Post positions and the
// bracing of the timber trestle are conjectural.
function trestle(f,y){
  for(let j=-24;j<=24;j++)f.box(j*.204,y-.05,0,.196,.1,1.68,j%3?plank:'#8b7053')
  for(const k of sides){
    f.box(0,y-.23,k*.58,10.2,.27,.2,timber)
    for(const x of [-4.8,0,4.8]){
      f.box(x,y-1.41,k*.55,.23,2.32,.23,timber)
      f.beam(x,y-1.22,k*.55,x,y-.39,-k*.55,.105,timber)
    }
    for(const j of sides)f.beam(0,y-1.42,k*.56,j*1.54,y-.28,k*.56,.17,timber)
  }
}

export function sparsey(){
  for(const p of crossings){
    const f=site(0,0,p.a,p.b,p.angle),y=p.level-f.height
    const main=p===crossings[0],surface=main?'#ab9776':plank
    if(main){
      arches(f,y)
      f.box(0,y-.085,0,2*p.span,.17,2*p.half,surface)
    }else trestle(f,y)
    for(const k of sides){
      const h=bank(p,k*p.end)-f.height,d=p.end-p.span
      const slope=k*Math.atan2(h-y,d)
      f.box(k*(p.span+d/2),(y+h)/2-.091,0,Math.hypot(d,h-y)+.05,.18,p.half*2,surface,0,slope)
      const z=k*(p.half-.09),n=main?12:6
      for(let i=0;i<=n;i++){
        const x=p.span*(2*i/n-1)
        f.box(x,y+.42,z,.14,1.39,.14,timber)
        f.box(x,y+1.11,z,.17,.057,.17,plank)
      }
      for(const h of [.5,1.01])f.box(0,y+h,z,2*p.span+.17,.105,.098,timber)
      f.obstacle(0,z,2*p.span,.15)
    }
  }
}
