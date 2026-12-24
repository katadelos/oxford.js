import {Color,Shape,ShapeGeometry,Mesh,MeshLambertMaterial,DoubleSide} from 'three'
import {building} from '../building.js'
import {face,sides,pi} from '../range.js'
import {mouldings} from '../nearby.js'
import {samples} from '../geometry/surfaces.js'
import {section} from '../profiles.js'
import {stoneTrace,insetContour} from '../stoneTrace.js'
import {roofPlanes} from '../roofs/roofPlanes.js'
import {leadRolls} from '../roofs/leadwork.js'

// The span is the distance between the centres of the two bearings.
// Allow extra length at skew abutments without moving the springing.
// Nothing below the intrados is part of the footprint or collision map.
export function galleryBridge(s,{id,source,period,inferred,span,depth,seat,wall,lining,
    thickness,ring,bricks,rise,crown,landing,fall,level,steps,tread,roof,lights,decorate}){
  const half=span/2,end=half+seat,d=depth/2,inside=d-thickness
  const radius=(half*half+rise*rise)/(2*rise)
  if(!(half>landing&&landing>0&&half>rise&&rise>0&&radius>end&&inside>0&&steps>=1))
    throw Error('Invalid gallery span on '+id)
  const angle=Math.asin(end/radius),centre=crown-radius
  const arch=x=>centre+Math.sqrt(radius*radius-x*x)
  const floor=x=>level-fall*Math.max(0,Math.abs(x)-landing)
  const rail=[[-end,floor(end)],[-landing,level],[landing,level],[end,floor(end)]]
  if(rail.some(([x,y])=>y<=arch(x)))throw Error('Deck cuts bridge arch on '+id)
  const front=face(s,0,d),top=Math.max(...roof.map(p=>p[1]))
  const model=building(front,{id,source,period,inferred,width:span,depth,wall,eaves:top,base:arch(end)})
  const soffit=model.part('barrel',{kind:'passage',x:0,y:crown/2,z:-d,width:span,depth,
    height:crown,spring:crown-rise,rise})
  const at=t=>[radius*Math.sin(t),centre+radius*Math.cos(t)]
  const count=2*Math.ceil(radius*angle/.234),intrados=samples(count,t=>at((2*t-1)*angle))
  const draw=mouldings(s,920)
  const stone=new Color(wall.tint),inner=new Color(lining),mortar=new Color('#bd9976')
  const brick=bricks.map(c=>new Color(c)),border=d-ring.bed
  // The bonded beds follow the arc by distance. Clip the half-bricks
  // against the same two end planes, with mortar behind every joint.
  const point=(i,z,offset=0)=>{
    const a=angle*(2*i/count-1)
    return [(radius+offset)*Math.sin(a),centre+(radius+offset)*Math.cos(a),z]
  }
  const rows=Math.round(border*2/.111),pitch=border*2/rows
  for(let i=0;i<count;i++){
    for(const k of sides)draw(stone,point(i,k*border),point(i+1,k*border),point(i+1,k*d),point(i,k*d))
    draw(mortar,point(i,-border),point(i+1,-border),point(i+1,border),point(i,border))
  }
  for(let j=0;j<rows;j++){
    const z=-border+j*pitch+.003,Z=z+pitch-.006
    for(let i=-(j%2)*.5;i<count;i++){
      const a=Math.max(i+.015,0),b=Math.min(i+.985,count)
      draw(brick[(Math.floor(i+1)*7+j*j+Math.floor(i+1)*j)%brick.length],
        point(a,z,-.007),point(a,Z,-.007),point(b,Z,-.007),point(b,z,-.007))
    }
  }
  // Solid web below the stairs. The treads remain visible through both
  // pierced walls, including the undersides of the sloping end lights.
  for(let j=1;j<rail.length;j++){
    const a=rail[j-1],b=rail[j]
    draw(inner,[...a,-inside],[...b,-inside],[...b,inside],[...a,inside])
  }
  const run=(end-landing)/steps
  s.box(0,level+.034,0,landing*2,.073,inside*2,tread)
  for(const k of sides)for(let i=0;i<steps;i++){
    const x=landing+i*run,h=fall*run+.073
    s.box(k*(x+run/2),floor(x)+.07-h/2,0,run,h,inside*2,tread)
  }
  const panes=new MeshLambertMaterial({color:'#607589',side:DoubleSide,transparent:true,opacity:.48,depthWrite:false})
  for(const k of sides){
    const f=model.elevation(k>0?'west':'east',face(s,0,k*d,k>0?0:pi))
    const surface=stoneTrace(mouldings(f,1200)),openings=[],shapes=[]
    const lightsOnFace=lights(f,k>0)
    for(const {id,x,width,cut,rise=0,glaze} of lightsOnFace){
      const sill=Math.min(...cut.map(p=>p[1])),head=Math.max(...cut.map(p=>p[1]))
      const throat=insetContour(cut,.055),sheet=new Shape()
      f.opening({id,x,width,y:(sill+head)/2,height:head-sill,lights:1,bars:0,
        kind:rise?'segmental':'square',rise},()=>{
        surface.bevel(inner,cut,0,throat,-.057)
        surface.bevel(stone,throat,-.057,throat,-thickness)
        throat.forEach(([u,v],i)=>i?sheet.lineTo(u,v):sheet.moveTo(u,v))
        sheet.closePath()
        glaze(f,throat,-thickness/2)
      })
      shapes.push(sheet)
      openings.push(cut)
    }
    const pane=new Mesh(new ShapeGeometry(shapes),panes)
    pane.position.z=-thickness/2
    f.add(pane)
    surface.plane(stone,0,[...intrados,...roof.slice().reverse()],openings)
    surface.plane(inner,-thickness,[...rail,...roof.slice().reverse()],openings.map(o=>insetContour(o,.055)))
    const draw=mouldings(f,920)
    section(intrados,ring.profile,(...q)=>draw(inner,...q))
    for(let i=1;i<ring.stones;i++){
      const a=angle*(2*i/ring.stones-1)
      const edge=(offset,v,z)=>[(radius+v)*Math.sin(a+offset),centre+(radius+v)*Math.cos(a+offset),z+.003]
      for(let j=1;j<ring.profile.length;j++){
        const p=ring.profile[j-1],q=ring.profile[j]
        draw(ring.joint,edge(-.00069,...p),edge(.00069,...p),edge(.00069,...q),edge(-.00069,...q))
      }
    }
    decorate(f,k>0)
  }
  const faces=[]
  for(let i=1;i<roof.length;i++){
    const [x,y]=roof[i-1],[u,h]=roof[i],w=d+.179
    faces.push([[x,y+.099,w],[u,h+.099,w],[u,h+.099,-w],[x,y+.099,-w]])
  }
  const cover=roofPlanes(s,{faces,colour:'#605e5a',lining:'#594331',thickness:.135})
  leadRolls(s,cover,{spacing:.612,radius:.021})
  return {model,soffit,floor,arch}
}
