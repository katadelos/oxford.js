import * as T from 'three'
import {canopyMaterial} from './treeMaterials.js'
import {random} from './wood.js'

// Oxford University, 'Hedgelaying at Harcourt Arboretum' and the
// Wychwood Forest Trust, Witney, describe the Midland method locally.
// OWLS River Meadowlands CW/6 records hawthorn, including gappy old lines.
// The OS locates boundaries. The c.1900 state of each cut is inferred.
export const kinds={
  hawthorn:{tint:0x778b40,blade:17},
  blackthorn:{tint:0x566932,blade:13},
  maple:{tint:0x87923e,blade:21},
  hazel:{tint:0x829044,blade:23},
  // Assume the closely clipped villa privet retains its winter screen.
  privet:{tint:0x4a6234,blade:19,evergreen:true},
  box:{tint:0x556f32,blade:16,evergreen:true},
  yew:{tint:0x324a2b,blade:15,evergreen:true}
}
const materials=new Map()

// A spray is a handful of forked twigs. Its centre sits on the parent
// shoot. The leaf midribs run from the attachment point to the sunlit tip.
function twigs(species,rand){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d')
  let name=species
  function leaf(x,y,a){
    const size=kinds[name].blade*(.71+.5*rand()),tone=150+100*rand()
    g.save()
    g.translate(x,y)
    g.rotate(a)
    g.scale(size,size)
    for(const sign of [-1,1]){
      const light=tone*(sign<0?.83:1)
      g.beginPath()
      g.moveTo(0,0)
      if(name==='hawthorn'){
        for(const [u,v] of [[.16,.27],[.49,.38],[.44,.49],[.21,.5],
          [.43,.69],[.34,.76],[.15,.68],[.13,.9],[0,1]])g.lineTo(sign*u,v)
      }else if(name==='maple'){
        for(const [u,v] of [[.26,.11],[.49,.22],[.37,.33],[.34,.45],
          [.53,.57],[.45,.72],[.2,.65],[.15,.88],[0,1]])g.lineTo(sign*u,v)
      }else if(name==='yew'){
        g.quadraticCurveTo(sign*.11,.54,0,1)
      }else if(name==='box'){
        g.bezierCurveTo(sign*.28,.12,sign*.42,1,0,1)
      }else if(name==='hazel'){
        g.bezierCurveTo(sign*.55,-.13,sign*.59,.57,sign*.21,.79)
        g.lineTo(0,1)
      }else g.bezierCurveTo(sign*.28,.28,sign*.41,.84,0,1)
      g.fillStyle='rgb('+light+','+light+','+light+')'
      g.fill()
    }
    g.strokeStyle='#f2ecbd99'
    g.lineWidth=.053
    g.beginPath()
    g.moveTo(0,0)
    g.lineTo(0,.86)
    g.stroke()
    g.restore()
  }
  function shoot(x,y,a,n,step){
    for(let j=0;j<n;j++){
      a+=.55*(rand()-.5)
      g.beginPath()
      g.moveTo(x,y)
      x-=step*Math.sin(a)
      y+=step*Math.cos(a)
      g.lineTo(x,y)
      g.lineWidth=2.6-1.6*j/n
      g.strokeStyle='#8b7752'
      g.stroke()
      if(name==='yew'||name==='box'||name==='maple'||name==='privet'){
        for(const side of [-1,1])leaf(x,y,a+side*(.82+.48*rand()))
      }else leaf(x,y,a+(j%2?1:-1)*(.65+.66*rand()))
      if(n>5&&(j===2||j===5))shoot(x,y,a+(j===2?1:-1)*.81,5,8.4)
    }
  }
  // The cut face must admit daylight between sprays, particularly
  // where the pleachers rise to the binders. Leave the outer forks thin.
  const shoots=name==='yew'?36:name==='box'?24:name==='maple'?9:name==='blackthorn'?21:14
  for(let i=0;i<shoots;i++){
    if(species==='mixed')name=i===3?'maple':i===11?'hazel':i%4?'hawthorn':'blackthorn'
    shoot(128,128,2.4*i+.27*rand(),8+Math.floor(rand()*3),8.3+rand()*3.8)
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=2
  return map
}

export function foliage(name){
  if(materials.has(name))return materials.get(name)
  const {blade,evergreen}=name==='mixed'?kinds.hawthorn:kinds[name]
  // Even the last mip has to pass in summer. Blackthorn's small blades
  // cover about 29% of the texture, hawthorn about 34%.
  const material=canopyMaterial(twigs(name,random(773*blade)),!evergreen,evergreen||name==='blackthorn'?.26:.3)
  materials.set(name,material)
  return material
}
