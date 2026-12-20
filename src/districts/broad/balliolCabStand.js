import * as T from 'three'
import {broadShelter} from '../../survey/castleSurvey.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'

// Oxford History, Broad Street, Cabmen’s Shelter (detail_cabstand,
// cabmans_shelter2 and cabmens_colour_cropped). The wheels, canted ends,
// seven lights, overlights and folded roof are visible in the enlargements.
// The 25-inch north sheet gives the kerbs but no permanent building here.
const {width,depth}=broadShelter
const half=width/2,side=half-.39,end=depth/2-.41
const eaves=2.48,rise=1.01,base=.16
const wall=material('wood','#75877d'),trim=material('paint','#a3afa0')
const seam={ornament:'#47504d'},rail={ornament:'#98a89c'}
const glass=material('glass','#344143'),iron='#302e29'

function lights(f,n){
  const w=f.w-.075
  f.opening({id:'lights',kind:'fixed',x:0,y:1.697,width:w,height:1.34,lights:n,rows:1,glass,trim,sill:trim})
  // The upper ventilators are much shorter than the panes below.
  f.box(0,2.031,-.017,w,.052,.107,rail)
  const spacing=(w-.18)/n
  for(let i=1;i<n;i++){
    const x=(i-n/2)*spacing
    f.box(x,1.694,-.016,.05,1.32,.112,rail)
    f.box(x,.56,.017,.049,.793,.062,rail)
  }
  for(const y of [.212,.592])f.box(0,y,.014,f.w,.065,.065,rail)
}

function roof(s){
  // Each clipped corner folds onto the end of the ridge. Keep all
  // eight sheet faces in one draw and put the raised seams in the batch.
  const vertices=[],peak=eaves+rise,edge=depth/2+.078
  function sheet(a,b,c,d){
    // Wind every sheet towards the sky. A double-sided shadow caster
    // here would project its own seams across the shallow metal roof.
    const up=(b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2])
    if(up)vertices.push(...a,...b,...c)
    else vertices.push(...a,...c,...b)
    if(d){
      if(up)vertices.push(...a,...c,...d)
      else vertices.push(...a,...d,...c)
    }
  }
  for(const k of sides){
    const ridge=[k*side,peak,0]
    sheet([-side,peak,0],[side,peak,0],[side,eaves,k*edge],[-side,eaves,k*edge])
    sheet(ridge,[k*(half+.076),eaves,-end],[k*(half+.076),eaves,end])
    for(const j of sides){
      const shoulder=[k*side,eaves,j*edge],corner=[k*(half+.076),eaves,j*end]
      sheet(ridge,shoulder,corner)
      s.beam(...ridge,...corner,.034,seam)
    }
    for(let i=-3;i<=3;i++){
      const x=side*i/3
      s.beam(x,peak,0,x,eaves,k*edge,.032,seam)
    }
    // Open weather hoods over the dark throat of the roof vents.
    const g=face(s,0,k*edge*.5,k>0?0:pi)
    g.box(0,eaves+.51,.015,.386,.275,.048,iron,0,0,-pi/4)
    g.box(0,eaves+.59,.081,.436,.045,.348,seam,0,0,.37)
    const h=face(s,k*(half-.14),0,k*pi/2)
    h.gable(0,eaves+.38,.043,.155,.253,.38,iron,pi/2)
    for(const j of sides)h.beam(j*.209,eaves+.371,.13,0,eaves+.654,.13,.041,seam)
  }
  s.box(0,peak,0,2*side+.045,.046,.069,seam)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.computeVertexNormals()
  const cover=new T.Mesh(geometry,new T.MeshLambertMaterial({color:'#838a83'}))
  cover.castShadow=cover.receiveShadow=true
  s.add(cover)
}

function runningGear(s){
  s.box(0,.172,0,2*side,.164,depth,wall)
  s.box(0,.17,0,width,.16,2*end,wall)
  for(const x of [-side+.036,side*.54]){
    s.cyl(x,.146,0,.039,.039,depth+.15,iron,8,0,pi/2)
    for(const k of sides){
      const f=face(s,x,k*(depth/2+.049),k>0?0:pi)
      f.cyl(0,.146,0,.143,.143,.062,{ornament:iron},12,0,pi/2)
      f.cyl(0,.146,.032,.108,.108,.012,{ornament:wall.tint},12,0,pi/2)
      for(let i=0;i<3;i++)f.box(0,.146,.045,.259,.019,.023,seam,0,i*pi/3)
      f.cyl(0,.146,.059,.038,.038,.054,{ornament:iron},8,0,pi/2)
    }
  }
}

export function balliolCabStand(s){
  const {a,b,yaw}=broadShelter
  const p=placed(s.level(a,b),a,b,yaw,0),front=face(p,0,depth/2)
  const model=building(front,{
    id:'broad-street/balliol-cab-stand',period:1905,width,depth,wall,base,eaves,storeys:1,
    roof:{kind:'hipped',rise,cover:material('iron','#838a83')},
    source:'Oxford Chronicle, 25 July 1885. Oxford History, Broad Street, Cabmen’s Shelter and Valentine’s Balliol postcard (1905). OS 25-inch north sheet.',
    inferred:'Movable shelter. Position by the Balliol east wing, size, east door, rear panels and paint from postcard sightlines and tinting.'
  })
  p.block(0,0,width,depth)
  runningGear(p)
  model.part('chassis',{kind:'wheels',x:0,y:.146,width,height:.292,depth})
  function elevation(id,frame,w){
    const f=model.elevation(id,frame,{width:w,skin:true})
    f.box(0,eaves-.061,.012,w,.122,.153,wall)
    f.box(0,eaves-.112,.075,w,.032,.057,rail)
    f.box(-w/2,.5*(base+eaves),0,.082,eaves-base,.087,rail)
    f.box(0,base,0,w,.104,.144,wall)
    return f
  }
  lights(elevation('front',front,2*side),7)
  lights(elevation('rear',face(p,0,-depth/2,pi),2*side),7)
  for(const k of sides){
    const id=k>0?'east':'west'
    const g=elevation(id,face(p,k*half,0,k*pi/2),2*end)
    if(k>0)g.door({id:'entry',kind:'glazed',x:0,width:.804,height:1.91,sill:.205,
      fanlight:'square',fanHeight:.276,paint:wall,trim})
    else lights(g,2)
    for(const j of sides){
      const yaw=Math.atan2(k*(depth/2-end),j*(half-side))
      const q=face(p,k*(half+side)/2,j*(depth/2+end)/2,yaw)
      lights(elevation(id+(j>0?'-south':'-north'),q,Math.hypot(half-side,depth/2-end)),1)
    }
  }
  roof(p)
}
