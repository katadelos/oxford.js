import * as T from 'three'
import {fieldTree,plantForm,sprays,timber} from '../trees.js'
import {run} from '../../architecture/range.js'

// OS identifies the line. Assume a laid thorn hedge with patches of hazel.
// Each surviving stool carries an oblique pleacher and younger regrowth.
const species=[
  {name:'hawthorn',tint:0x778b40,blade:15,height:1},
  {name:'blackthorn',tint:0x566932,blade:12,height:.89},
  {name:'hazel',tint:0x829044,blade:22,height:1.16}
]
const forms=new Map()
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// A spray is a handful of forked twigs. Its centre sits on the parent
// shoot. The leaf midribs run from the attachment point to the sunlit tip.
function twigs({name,blade},rand){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d')
  function leaf(x,y,a){
    const size=blade*(.71+.5*rand()),tone=150+100*rand()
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
      leaf(x,y,a+(j%2?1:-1)*(.65+.66*rand()))
      if(n>5&&(j===2||j===5))shoot(x,y,a+(j===2?1:-1)*.81,5,8.4)
    }
  }
  for(let i=0;i<22;i++)shoot(128,128,2.4*i+.27*rand(),9,8.2+rand()*3.4)
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=2
  return map
}

const far=fieldTree.foliage.clone()
far.defines={...fieldTree.foliage.defines,LANDSCAPE_V2:1,DECIDUOUS:1}
function stool(kind){
  if(forms.has(kind))return forms.get(kind)
  const rand=random(773*kind.blade)
  const material=fieldTree.foliage.clone()
  material.map=twigs(kind,rand)
  material.defines={...far.defines}
  material.alphaTest=.29
  const {sweep,limb,finish}=timber()
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  const heel=v(0,.11,0),elbow=v(.38,.3,-.06)
  sweep([v(-.04,-.12,0),heel,elbow,v(.86,.45,.08)],[.06,.045,.025,.013],5)
  const leaves=sprays(.41,.57,add=>{
    // Low side sprays close the interior. New shoots reach beyond the cut.
    for(let j=0;j<8;j++){
      const a=j*2.4,dx=Math.cos(a),dz=Math.sin(a),r=.27+.18*rand()
      const start=j===0?elbow:heel
      const knee=v(dx*.21,.3+.19*rand(),dz*.21)
      const tip=v(dx*r,.66+.33*rand(),dz*r*.74)
      sweep([start,knee,tip],[.019,.013,.004],3)
      for(const side of [-1,1]){
        const origin=knee.clone().lerp(tip,.16+.37*rand())
        const end=origin.clone().add(v(.18*side*dz,.11+.17*rand(),-.13*side*dx))
        limb(origin,end,.008,.002,3)
        add(end.x,end.y,end.z,.275,.26,a+rand(),1.6*rand()-.8,.87+.34*rand())
      }
      add(knee.x,knee.y,knee.z,.32,.28,a,.61*rand(),.82)
      for(let i=0;i<3;i++){
        const p=tip.clone().lerp(knee,.17*i)
        add(p.x,p.y,p.z,.21+.07*rand(),.22,a+i*2.4,2.8*rand()-1.4,.91+.29*rand())
      }
    }
  })
  const form={wood:finish(),leaves,material,farMaterial:far,width:.46,low:.12,
    diameter:.054,patchSize:48,farDistance:105}
  forms.set(kind,form)
  return form
}

export function laidHedge(scene,points,height){
  let station=0
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[x,z]=points[j],f=run(a,b,x,z)
    f.obstacle(0,0,f.w,1.14)
    const count=Math.ceil(f.w/.86),bearing=Math.atan2(z-b,x-a)
    const rand=random(Math.imul(a,73856093)^Math.imul(b,19349663))
    for(let i=0;i<count;i++){
      const t=(i+.5+.21*(rand()-.5))/count,s=station+f.w*t
      const kind=species[Math.sin(.59*s+a)+.44*rand()>1.23?2:Math.sin(1.02*s+b)>.53?1:0]
      const h=height*kind.height*(.86+.21*rand()+.09*Math.sin(.37*s+b))*(rand()<.048?1.27:1)
      const v=.14*(rand()-.5),A=a+(x-a)*t-v*Math.sin(bearing),B=b+(z-b)*t+v*Math.cos(bearing)
      // Taper the two ends against the gateposts, including the long laid stem.
      const end=i===count-1||!i
      const matrix=new T.Matrix4().makeRotationY(-bearing+.34*(rand()-.5))
      matrix.scale(new T.Vector3(end?.44:1.03+.22*rand(),h,.93+.16*rand()))
      matrix.setPosition(A,0,B)
      const tone=new T.Color(kind.tint).multiplyScalar(.74+.49*rand())
      plantForm(scene,A,B,h,stool(kind),matrix,new T.Color(0x715438),tone)
    }
    station+=f.w
  }
}
