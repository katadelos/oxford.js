import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,sides,pi,pitch,trim,slate,oak,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {spire} from '../../architecture/roofs/crowns.js'
import {buttress} from '../../architecture/gothic/stonework.js'
import {lancet,westTower} from '../north/wolvercot.js'
import {boundary} from '../east/oldHeadingtonFabric.js'
import {path} from '../../landscape/cover.js'

// Berkshire OS 25-inch. Plans and orientations from the village
// groups. The list entries fix the different sections of the churches.
// Roof pitch, individual lights, offsets and tower heights estimated.
const rubble=material('rubble','#baab8c'),dress=material('ashlar','#d4c49e')
const tiles='#817466',lead='#656566'
function range(name,entry,f,width,depth,eaves,rise,cover=tiles,wall=rubble){
  f.w=width
  return streetRange({id:name,source:'NLS OS 25-inch Berkshire, '+entry,period:1910,
    inferred:'Heights, light dimensions, minor divisions and returns',depth,eaves,wall,
    roof:{rise,cover},gableEnds:sides},f)
}
function light(g,x,n,w,h,b=1.52,pattern='panel',bars=0){
  g.opening({id:'light-'+x,x,y:b+h/2,width:w,height:h,kind:n===1?'pointed':'tracery',
    lights:n,rise:Math.min(h*.43,w*.68),pattern,bars})
}
function pier(g,x,height){
  buttress(face(g,x,0),{width:.73,depth:.91,height,stages:2})
  g.obstacle(x,.41,.73,.91)
}
function battlement(f,y,n){
  const step=f.w/n
  f.box(0,y,.01,f.w+.11,.17,.43,dress)
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-f.w/2
    f.box(x,y+.33,0,step*.58,.57,.32,rubble)
    f.box(x,y+.65,0,step*.58+.05,.1,.39,dress)
  }
}

// The inner door stands back from the two cheeks. Keep the path
// open right through the porch to the foot of the door.
function porch(f,x,d,wall=rubble){
  const p=face(f,x,d)
  f.door({id:'porch',kind:'boarded',x,width:1.45,height:2.42,sill:.11,paint:oak})
  for(const k of sides){
    p.box(k*1.38,1.34,-d/2,.45,4.13,d,wall)
    p.obstacle(k*1.38,-d/2,.45,d)
    p.beam(k*1.25,2.35,.1,0,3.68,.1,.24,dress)
    p.box(k*1.25,1.14,.1,.21,2.48,.3,dress)
  }
  pitch(face(p,0,-d/2,pi/2),0,3.38,0,d+.23,3.22,1.94,tiles,wall,[1])
  p.box(0,3.28,-d/2,3.18,.21,d,oak)
  path([p.survey(0,-d+.2),p.survey(0,2)],1.76)
}
function bellcote(p,y){
  p.box(0,y-.16,0,2.03,.32,.88,dress)
  for(const k of sides){
    p.box(k*.689,y+.76,0,.37,1.55,.73,rubble)
    p.beam(k*.689,y+1.43,0,0,y+2.42,0,.38,dress)
    p.beam(k*.89,y+1.48,0,0,y+2.71,0,.15,dress)
  }
  p.cyl(0,y+.95,0,.18,.39,.51,'#5e5849',12)
  p.cyl(0,y+1.38,0,.06,.06,1.2,iron,8,pi/2)
  p.ball(0,y+.57,0,.071,.123,.071,iron)
  p.box(0,y+2.91,0,.115,.84,.14,dress)
  p.box(0,y+3.08,0,.52,.13,.14,dress)
}

// SU4596. Fisher kept the small west tower. Its gabled stair to
// the north-east is independent of the pair of east gables.
function allSaints(){
  const f=run(-5809,9696,-5785.5,9690),source='NHLE 1048354'
  const {front,rear}=range('marcham/all-saints',source,f,f.w,12.2,7.54,2.39,slate,dress)
  for(const g of [front,rear]){
    battlement(g,7.64,14)
    for(let j=-2;j<=2;j++)if(j||g===rear){
      const n=g===front||j===0?3:2
      light(g,j*f.w/5,n,n*.84,4.65,1.72,'panel',1)
    }
  }
  porch(front,0,3.11)
  for(const k of sides){
    const arm=face(f,f.w/2+3.65,k===1?-.32:-6.1)
    const c=range('marcham/'+(k===1?'chancel':'north-chapel'),source,arm,7.3,5.78,5.56,2.54)
    if(k===1)light(c.ends[1],0,3,2.89,4.2,1.33,'geometric')
    else for(const i of [-1,0,1])light(c.ends[1],i*1.07,1,.78,i?3.31:4.14,1.33)
    const side=k===1?c.front:c.rear
    light(side,k*1.37,1,.76,3.29)
    side.door({id:'priest',x:-k*1.29,width:1.12,height:2.23,sill:.13,kind:'boarded'})
  }
  const t=face(f,-f.w/2-2.88,-6.1)
  t.box(0,7.32,0,5.76,16.92,5.76,rubble)
  t.block(0,0,5.76,5.76)
  for(const y of [.5,5.57,10.34,15.81])t.box(0,y,0,6.04,.21,6.04,dress)
  for(let j=0;j<4;j++){
    const g=face(face(t,0,0,j*pi/2),0,2.88)
    lancet(g,0,11.36,.49,2.57,true)
    lancet(g,0,8.68,.11,.92)
    for(const k of sides)if(j!==1)pier(g,k*2.44,9.3)
    if(j===3)lancet(g,0,2.8,.4,1.98)
  }
  const stair=face(t,1.79,-3.84)
  stair.box(0,7.18,0,2.05,16.27,2.11,dress)
  stair.block(0,0,2.05,2.11)
  pitch(stair,0,15.31,0,2.2,2.21,1.42,tiles,dress)
  for(const h of [3.14,6.21,9.29,12.46])stair.box(0,h,-1.064,.15,.99,.055,iron)
  path([[-5805,9702],[-5800,9714],[-5789,9711],[-5766,9705],[-5718,9692]],1.8)
  boundary([[-5816,9665],[-5771,9652],[-5763,9682],[-5748,9679]],1.08)
}

// SU4298. Use the post-fire octagonal tower with the 1893 pyramid,
// distinct from the ogee top in views before the rebuilding.
function stNicholas(){
  const f=run(-8669,7608,-8653,7603),source='NHLE 1368546'
  const nave=range('fyfield/st-nicholas',source,f,f.w,7.52,5.47,3.54)
  porch(nave.front,-4.96,3.27)
  light(nave.front,.31,2,1.64,3.25)
  for(const k of sides)spire(face(f,-4.96+1.44*k,3.32),{y:3.3,radius:.21,height:1.49,sides:4})
  const aisle=range('fyfield/aisle',source,face(f,0,-7.52),f.w,4.36,4.41,2.31)
  for(const k of sides){
    light(aisle.rear,k*4.85,k<0?2:3,2.1,2.62,1.17)
    light(aisle.ends[k],0,3,2.33,2.87,1.07)
  }
  const arm=range('fyfield/transept',source,face(f,5.16,2.31,pi/2),4.62,5.56,5.25,2.76)
  light(arm.ends[-1],0,3,2.4,3.42)
  const c=range('fyfield/chancel',source,face(f,f.w/2+4.98,-.53),9.96,6.48,5.1,2.92)
  light(c.ends[1],0,4,3.52,4.27,1.47,'geometric')
  for(const g of [c.front,c.rear])for(const k of sides)light(g,k*2.47,2,1.67,3.02,1.39,'geometric')
  c.front.door({id:'priest',x:0,width:1.1,height:2.18,sill:.12,kind:'boarded'})
  const t=face(f,-f.w/2-2.73,-3.88)
  t.box(0,2.47,0,5.46,7.57,5.46,rubble)
  t.block(0,0,5.46,5.46)
  t.box(0,6.22,0,5.72,.21,5.72,dress)
  t.cyl(0,10.65,0,2.82,2.82,8.79,rubble,8,0,0,pi/8)
  for(const y of [6.48,10.78,15.04])t.cyl(0,y,0,2.94,2.94,.2,dress,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const g=face(face(t,0,0,j*pi/4),0,2.606)
    lancet(g,0,11.53,.38,2.07,true)
    if(!(j%2))lancet(g,0,8.25,.22,1.29)
  }
  t.cyl(0,17.61,0,.038,2.98,5.13,slate,8,0,0,pi/8)
  t.cyl(0,18.86,0,.033,.04,3.77,iron,7)
  boundary([[-8709,7592],[-8698,7632],[-8658,7618],[-8647,7610]],1.03)
  path([[-8672,7615],[-8684,7646]],1.7)
}

// SU4399. Pugin's bellcote is on the west gable, directly over
// the central buttress. The porch looks obliquely down the fork.
function stLawrence(){
  const f=run(-7455,7262,-7442,7254),source='NHLE 1048405'
  const nave=range('tubney/st-lawrence',source,f,f.w,7.11,5.08,3.97)
  const step=f.w/4
  for(const g of [nave.front,nave.rear])for(let i=0;i<4;i++){
    if(i||g===nave.rear)light(g,(i-1.5)*step,i%2?2:1,i%2?1.37:.66,2.95,1.28,'geometric')
    if(i)pier(g,(i-2)*step,4.48)
  }
  porch(nave.front,-1.5*step,2.75)
  pier(nave.ends[-1],0,8.18)
  bellcote(face(nave.ends[-1],0,.03),8.83)
  const c=range('tubney/chancel',source,face(f,f.w/2+3.42,-.68),6.84,5.72,4.44,3.72)
  for(const k of sides)light(c.front,k*1.74,1,.73,2.61,1.17)
  light(c.ends[1],0,3,2.65,3.65,1.29,'geometric')
  const v=range('tubney/vestry',source,face(f,f.w/2+2.44,-6.4),4.88,3.47,3.2,1.94)
  light(v.rear,0,2,1.17,1.69,1.05)
  v.ends[1].door({id:'vestry',x:0,kind:'boarded',width:1.14,height:2.22,sill:.1})
  path([[-7451,7266],[-7444,7276],[-7438,7292]],1.65)
}

// SP4600. Clacy's red stone, five-bay nave, east bell and polygonal
// sanctuary are read separately from the grey stone farm next door.
function stHelen(){
  const f=run(-4263,6099,-4244,6103),source='NHLE 1368572',red=material('rubble','#a57457')
  const n=range('dry-sandford/st-helen',source,f,f.w,7.95,5.61,4.12,tiles,red)
  const bay=f.w/5
  for(const g of [n.front,n.rear])for(let i=0;i<5;i++){
    const x=(i-2)*bay
    if(i===4)for(const k of sides)light(g,x+k*.55,1,.69,3.24)
    else if(i||g===n.rear)light(g,x,1,.72,3.24)
    if(i)pier(g,x-bay/2,4.97)
  }
  for(const i of [-1,0,1])light(n.ends[-1],i*1.2,1,.81,i?3.61:4.48)
  porch(n.front,-2*bay,2.91,red)
  bellcote(face(n.ends[1],0,0),9.46)
  const c=range('dry-sandford/chancel',source,face(f,f.w/2+3.38,-1.07),6.76,5.81,4.65,3.05,tiles,red)
  for(const k of sides)light(c.front,k*1.79,1,.74,2.78,1.23)
  c.front.door({id:'priest',x:0,width:1.08,height:2.29,sill:.13,kind:'boarded'})
  const a=face(f,f.w/2+6.76,-3.975)
  a.cyl(0,1.79,0,3.06,3.06,5.74,red,10)
  a.cyl(0,6.18,0,.01,3.24,3.06,tiles,10)
  a.obstacle(1.36,0,2.78,5.79)
  for(let i=-2;i<=2;i++)lancet(face(face(a,0,0,pi/2+i*pi/5),0,2.91),0,1.23,.32,2.27)
  range('dry-sandford/vestry',source,face(f,f.w/2+2.46,-6.88),4.92,4.76,3.51,2.41,tiles,red)
}

// SP4900. After the 1902 repair. The north tower rises well back
// from the road. At the west end seven short facets wrap the porch.
function stLeonard(){
  const f=run(-1448,5980,-1433,5975),source='NHLE 1182736'
  const n=range('sunningwell/st-leonard',source,f,f.w,7.4,6.1,1.34,lead)
  for(const x of [-5.35,-.63])light(n.front,x,3,2.07,3.17)
  for(const x of [1.21,5.65])light(n.rear,x,3,2.07,3.17)
  const c=range('sunningwell/chancel',source,face(f,f.w/2+4.33,-.87),8.66,5.66,5.04,2.74)
  for(const g of [c.front,c.rear])for(const k of sides)light(g,k*2.23,2,1.53,2.96)
  light(c.ends[1],0,3,2.75,3.64)
  const t=range('sunningwell/transept',source,face(f,5.07,2.68,pi/2),5.36,5.67,5.73,1.62,lead)
  light(t.ends[-1],0,3,2.14,3.35)
  westTower(face(f,4.83,-10.21),5.64,15.52)
  const west=face(f,-f.w/2-2,-3.7,-pi/2)
  west.cyl(0,1.65,0,2.56,2.56,5.21,rubble,7,0,0,pi/7)
  west.block(0,0,4.26,4.26)
  for(let i=-3;i<=3;i++){
    const p=face(face(west,0,0,i*2*pi/7),0,2.31)
    p.cyl(1.11,1.94,.12,.139,.172,3.29,dress,10)
    p.box(1.11,3.59,.12,.48,.19,.48,dress)
    if(i)lancet(p,0,1.02,.52,1.72)
    else p.box(0,1.26,.026,1.48,2.53,.17,oak)
    p.box(0,3.84,.13,2.42,.28,.38,dress)
    p.box(0,4.19,.13,2.49,.12,.54,dress)
  }
}

// SU4898. Oxfordshire Historic Churches Trust, Shippon St Mary
// Magdalene. Scott's north porch and small crocketed spire, 1855.
function stMary(){
  const f=run(-2933,8493,-2918,8488),source='OHCT, Shippon St Mary Magdalene'
  const n=range('shippon/st-mary',source,f,f.w,8.82,5.37,4.37)
  for(const x of [-5.46,-1.89,1.89,5.46])light(n.front,x,2,1.47,3.42,1.16,'geometric')
  for(const x of [-5.46,-1.89,1.89])light(n.rear,x,2,1.47,3.42,1.16,'geometric')
  porch(n.rear,5.46,2.94)
  const c=range('shippon/chancel',source,face(f,f.w/2+3.37,-1.06),6.74,6.7,4.67,3.66)
  light(c.ends[1],0,3,2.86,3.77,1.31,'geometric')
  const t=face(f,-f.w/2-1.43,-4.41)
  t.box(0,5,0,2.86,12.4,2.86,rubble)
  t.block(0,0,2.86,2.86)
  for(let j=0;j<4;j++)lancet(face(face(t,0,0,j*pi/2),0,1.43),0,8.74,.41,1.32,true)
  spire(t,{radius:1.56,y:11.14,height:7.59,crockets:6,broach:true})
  boundary([[-2950,8481],[-2941,8510],[-2899,8499],[-2909,8456]],1.01)
}

export function marchamChurches(){
  allSaints()
  stNicholas()
  stLawrence()
  stHelen()
  stLeonard()
  stMary()
}
