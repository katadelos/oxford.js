import * as T from 'three'
import {fieldTree,plantForm,sprays,timber} from '../trees.js'
import {random} from './wood.js'

// Oxford University, 'Hedgelaying at Harcourt Arboretum' and the
// Wychwood Forest Trust, Witney, describe the Midland method locally.
// OWLS River Meadowlands CW/6 records hawthorn, including gappy old lines.
// The OS locates boundaries. The c.1900 state of each cut is inferred.
const kinds={
  hawthorn:{tint:0x778b40,blade:17},
  blackthorn:{tint:0x566932,blade:13},
  hazel:{tint:0x829044,blade:23},
  box:{tint:0x556f32,blade:16,evergreen:true},
  yew:{tint:0x324a2b,blade:15,evergreen:true}
}
const forms=new Map(),materials=new Map()
const v=(x,y,z)=>new T.Vector3(x,y,z)
const widthOf={laid:.88,trimmed:1.13,overgrown:1.72,formal:.34}
const thorn={hawthorn:.78,blackthorn:.16,hazel:.06}

// A spray is a handful of forked twigs. Its centre sits on the parent
// shoot. The leaf midribs run from the attachment point to the sunlit tip.
function twigs(name,blade,rand){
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
      if(name==='yew'||name==='box'){
        for(const side of [-1,1])leaf(x,y,a+side*(.82+.48*rand()))
      }else leaf(x,y,a+(j%2?1:-1)*(.65+.66*rand()))
      if(n>5&&(j===2||j===5))shoot(x,y,a+(j===2?1:-1)*.81,5,8.4)
    }
  }
  // The cut face must admit daylight between sprays, particularly
  // where the pleachers rise to the binders. Leave the outer forks thin.
  const shoots=name==='yew'?36:name==='box'?24:14
  for(let i=0;i<shoots;i++)shoot(128,128,2.4*i+.27*rand(),8+Math.floor(rand()*3),8.3+rand()*3.8)
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=2
  return map
}

function foliage(name){
  if(materials.has(name))return materials.get(name)
  const {blade,evergreen}=kinds[name]
  const material=fieldTree.foliage.clone()
  material.map=twigs(name,blade,random(773*blade))
  material.defines={...fieldTree.foliage.defines,LANDSCAPE_V2:1,DECIDUOUS:Number(!evergreen)}
  material.alphaTest=evergreen?.26:.41
  materials.set(name,material)
  return material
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

// One 1.80 m length of hedging, with four stakes 18 inches apart.
// Coordinates run along the hedge. Hedge height and overall width are
// unit dimensions. The rough side faces +z into the grazing field.
function midland(management,variant,far){
  const fresh=management==='laid',wild=management==='overgrown'
  const rand=random(74668+variant*177)
  const {sweep,limb,finish}=timber()
  const lacing=fresh?.89:wild?.48:.69
  const edge=x=>Math.max(-.89,Math.min(.89,x))
  const crown=x=>1+(wild?.18:.047)*Math.sin(x*4.6+variant*1.4)
  // The irregular stools precede the stake line. All sections meet the
  // same four slanting pleachers at the seam, even as the cut varies.
  const stave=i=>-.675+.45*i
  const heels=[-.74,-.14,.12,.61].map(x=>x+.13*(rand()-.5))
  const heel=i=>i<0?heels[i+4]-1.8:heels[i]
  function spine(i,x){
    // Irregular root positions, common heights where stems cross the
    // section plane. The two halves meet even between different variants.
    const joint=(.9-stave(i<0?i+4:i))/1.8
    const t=i<0?joint+(1-joint)*(x+.9)/(heel(i)+2.7):joint*(x-heel(i))/(.9-heel(i))
    const arc=Math.sin((x+.9)*Math.PI/1.8)
    // Bent stems rise unevenly to the binders, pressed in towards
    // the stakes. Break the circular rhythm of fence rails in winter.
    const phase=i*2.88+variant*3
    return v(x,.066+(lacing-.066)*t+arc*(.049*Math.sin(7*t+phase)+.021*Math.cos(17*t+phase)),
      -.11+.083*t+.029*Math.sin(t*2*Math.PI)+arc*.06*Math.sin(5*t+phase))
  }
  for(let i=-4;i<4;i++){
    const start=Math.max(0,(-.9-heel(i))/1.8),end=Math.min(1,(.9-heel(i))/1.8)
    const steps=Math.ceil((end-start)*(far?3:10))
    const path=[],r=[]
    for(let j=0;j<=steps;j++){
      const t=start+(end-start)*j/steps
      path.push(spine(i,heel(i)+1.8*t))
      r.push((.031-.023*t)*(.89+.22*rand()))
    }
    if(i>=0){
      const foot=path[0].clone()
      path.unshift(v(foot.x-.025,-.08,foot.z))
      r.unshift(.044)
      // Retained stool and new shoots spring beside the partial cut.
      if(!far)for(let j=0;j<3;j++){
        const elbow=foot.clone().add(v(rand()*.09-.05,.07+.19*rand(),.1*rand()))
        // Opposing basal shoots fill low holes between the laid stems.
        const tip=v(edge(elbow.x+.64*rand()-.5),elbow.y+.06+.35*rand(),.48*rand()-.18)
        sweep([foot,elbow,tip],[.018,.012,.004],3)
        const low=foot.clone().lerp(elbow,.47)
        const spur=v(edge(low.x-.39+.23*j),low.y+.22-.064*j,low.z+.13*j)
        limb(low,spur,.01,.0045,3)
        for(let k=0;k<3;k++){
          const p=elbow.clone().lerp(tip,.31*k)
          limb(p,v(edge(p.x+.42*rand()-.28),p.y+.22*rand(),p.z+.27*rand()-.1),.005,.0015,3)
        }
      }
    }
    sweep(path,r,far?3:5)
  }
  if(!wild){
    for(let i=0;i<4;i++){
      const x=stave(i),tip=v(x,lacing+.05+.023*rand(),.013)
      sweep([v(x+.075*rand()-.05,-.08,.013),tip],[.026,.021],far?3:6)
    }
    // Hazel binders cross between stakes. At a stake they pass on
    // opposite sides. The phase and height agree at every repeat.
    if(far)limb(v(-.9,lacing,.013),v(.9,lacing,.013),.022,.022,3)
    else for(const sign of [-1,1]){
      const path=[]
      for(let j=0;j<=24;j++){
        const a=j*Math.PI/6
        path.push(v(-.9+1.8*j/24,lacing+.014*sign*Math.cos(a),.013+.034*sign*Math.sin(a)))
      }
      sweep(path,path.map(()=>.012),4)
    }
  }
  const leaves=brushwork(add=>{
    // In winter keep a thorny lattice, especially on the stock side.
    // A recently laid length shows the heathering and the cut faces.
    const n=far?6:14
    for(let j=0;j<n;j++){
      const x=1.8*((j+.18+.64*rand())/n-.5)
      for(const side of [-1,1]){
        const rank=side===1?1:fresh?.31:wild?.84:.62
        const i=heels.filter(u=>u<=x).length-1-Math.floor(rand()*3)
        const start=spine(i,x)
        const reach=(.18+.16*rand())*rank
        const z=side*reach
        const escape=wild&&rand()<.25?.15+.24*rand():0
        const top=(crown(x)-.22+escape)*(.66+.34*rand())*(fresh&&side<0?.65:1)
        const knee=v(edge(x+.15*rand()),start.y+.39*(top-start.y),z*.72)
        const tip=v(edge(x+.36*rand()-.08),top,z*.67)
        if(far){
          // Retain crossing rods above and below the cut when the last
          // leaves fall. Otherwise the distant line reads as a fence.
          const fork=v(edge(x-.41*side),top+.11,-z*.62)
          sweep([start,knee,tip],[.017,.012,.005],3)
          limb(knee,fork,.011,.005,3)
        }else sweep([start,knee,tip],[.009,.006,.002],3)
        const outer=v(edge(x-.13+.34*rand()),.15+.16*rand(),z)
        if(!far){
          limb(knee,outer,.008,.0025,3)
          for(let k=0;k<3;k++){
            const p=knee.clone().lerp(tip,(k+.4)/3)
            const q=v(edge(p.x+.32*rand()-.15),p.y+.06+.12*rand(),p.z+.13*side*rand())
            limb(p,q,.006,.002,3)
            const fork=p.clone().lerp(q,.42)
            limb(fork,v(edge(p.x+.15-.27*rand()),q.y+.08*rand(),p.z+.15*side),.003,.0013,3)
            add(q.x,q.y,q.z,.13+.07*rand(),.135,rand()*2.5,rand()-.4,.84+.4*rand())
          }
        }
        const r=far?.41:.19+.045*rand(),h=far?.35:.155+.06*rand(),light=.89+.53*rand()
        add(tip.x,tip.y,tip.z,r,h,rand()-.5,rand()-.4,light)
        add(outer.x,outer.y,outer.z,r,h,rand()-.5,rand()-.6,.83*light)
        if(!far&&(!fresh||side>0))add(x,.19+.16*rand(),z,.19,.2,rand()*1.8,rand()-.4,.97*light)
        if(!fresh||side>0){
          add(knee.x,knee.y,knee.z,r,h,1.4+rand(),rand()-.6,.82*light)
          const y=crown(x)-(far?.23:.15)+.075*(rand()-.5)
          add(x,y,z*.55,r,h,rand()-.5,1.1+.88*rand(),light)
          if(!far){
            add(x,y,z*.75,.17,.155,rand()*2.2,rand()-.5,light)
            if(rand()<(wild?.71:fresh?.43:.14)){
              const end=v(edge(x+.29*rand()-.08),y+.1+rand()*.18,z+.09*side)
              limb(tip,end,.006,.002,3)
              add(end.x,end.y,end.z,.094,.09,rand()*2.4,rand()-.5,light*1.12)
            }
          }
        }
      }
    }
  },far)
  return {wood:finish(),leaves}
}

// Cut sides and a slightly battered shoulder below a level shear line.
// Evergreen edging has no exposed stake work or winter loss of cover.
function clipped(variant,far){
  const rand=random(17+variant*241)
  const {limb,finish}=timber()
  const count=far?4:10
  const leaves=brushwork(add=>{
    for(let i=0;i<count;i++){
      const x=1.8*((i+.5)/count-.5)
      const base=v(x,-.04,0),tip=v(x+.055*rand(),.81,.025*rand())
      limb(base,tip,.045,.018,4)
      const r=far?.49:.235,h=far?.48:.27
      for(const side of [-1,1]){
        const p=v(x,.53,side*.34)
        if(!far)limb(base.clone().lerp(tip,.42),p,.017,.008,3)
        const m=far?2:4
        for(let j=0;j<m;j++){
          const y=.21+j*.53/(m-1)
          add(x+.04*rand(),y,side*(.41-.09*y),r,h,rand()*.43-.215,.38*(rand()-.5),.97+.17*rand())
        }
        add(x,.92+.019*rand(),side*.19,r,.36,rand()*.24-.12,1.57+.16*(rand()-.5),1.16)
      }
      add(x,.5,0,r,.52,1.55,.04,.77)
    }
  },far)
  return {wood:finish(),leaves}
}

function section(name,management,variant){
  const key=name+management+variant
  if(!forms.has(key)){
    const make=far=>management==='formal'?clipped(variant,far):midland(management,variant,far)
    const material=foliage(name)
    forms.set(key,{...make(false),material,distant:make(true),farMaterial:material,
      patchSize:32,farDistance:78})
  }
  return forms.get(key)
}

// Options specify a weighted shrub mix, the management of the entire run,
// and which side carries the brush (+1 = south along an eastbound line).
export function laidHedge(scene,points,height,{management='trimmed',brush=1,width=widthOf[management],
  species=management==='formal'?'box':thorn,obstacle=true}={}){
  const formal=management==='formal'
  const mix=Object.entries(typeof species==='string'?{[species]:1}:species)
  if(!widthOf[management]||!(width>0&&height>0)||!mix.length||
     mix.some(([name,w])=>!kinds[name]||!(w>0)))throw Error('Invalid hedge section')
  const weight=mix.reduce((sum,[,w])=>sum+w,0)
  const [u,v]=points[0],last=points.at(-1),closed=u===last[0]&&v===last[1]
  const rand=random(Math.imul(u,73856093)^Math.imul(v,19349663))
  // Half-angle of the mitre. A straight continuation keeps all the
  // binders in phase. At a corner thread the two brushes together.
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
    const count=Math.max(1,Math.round((end-begin)/(formal?.65:1.8))),step=(end-begin)/count
    for(let i=0;i<count;i++){
      const t=(begin+(i+.5)*step)/length,A=a+(x-a)*t,B=b+(z-b)*t
      if(remaining--<=0){
        let value=rand()*weight
        name=mix.find(([,w])=>(value-=w)<=0)[0]
        remaining=Math.floor(rand()*3)
      }
      const variant=Math.floor(rand()*3)
      const shape=section(name,management,variant)
      const matrix=new T.Matrix4().makeRotationY(-angle+(brush<0?Math.PI:0))
      matrix.scale(new T.Vector3(step/1.8,height,width))
      matrix.setPosition(A,0,B)
      const tone=new T.Color(kinds[name].tint).multiplyScalar(.84+.27*rand())
      plantForm(scene,A,B,height,shape,matrix,new T.Color(0x69523d),tone)
    }
  }
}
