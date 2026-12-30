import {holywell} from './indianHolywell.js'
import {turret} from './indianTurret.js'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {facade} from '../../core/facade.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {pipeSocket,pipeShoe} from '../../architecture/roofs/eavesIron.js'
import {samples,sweep} from '../../architecture/geometry/surfaces.js'
import {carving,flower} from '../../architecture/ornament/relief.js'
import {ash,stone,iron,ledge,lip,cornice,windowGroup,oriel,entrance} from './indianBays.js'

// Basil Champneys' Indian Institute, 1905. The sheet in POX0077360
// has both stages, POX0079370 only the first. Five oriels with
// quadrant ends down Catte Street, an entirely different order on
// Holywell. The upper part of the later block repeats the first two.
const source='OS north plate, EA composite 1 m DSM. Picture Oxon POX0077360, POX0079370 (1890), POX0555528, POX0125869. Oxford History, Old Indian Institute, Kelly 1900. NHLE 1369355. Street View bqgXP5qjFgrnMR8SiONfDw, V9F3-eUzzurQvqX3OkAarQ and 6mffW3fTdMKsoMzoxlMf8Q (April 2026), cvsX-rQzUd57U_O9dxo9Hg and 23s4azWDPh-cyeeni8idgg (June 2022).'
const inferred='Rear lights, return at 45, doors, hidden roof junctions and finish inferred. Sculpture and profiles reconstructed from street views.'
const width=Math.hypot(8.21,22.32),half=width/2,depth=19.52,eaves=14.036,base=-1.16
// No. 45 shares this direction only along the back. Its street front
// meets us 2.012 m in from the square. Keep that splay to the turret.
const right=-9.87854,offset=right+half,northWidth=Math.hypot(offset,depth)
const slate=material('slate','#646876'),stackStone=material('weatheredAshlar','#cab490')
const brick=material('brick','#9f6b57')
const tx=-9.682,tz=-1.801,r=2.284
const skew=Math.atan2(offset,depth)
const edge=t=>[tx+r*Math.sin(t),tz+r*Math.cos(t)]
const angle=Math.acos(((tx+half)*Math.cos(skew)+tz*Math.sin(skew))/r)
const begin=-pi/2-skew-angle,finish=Math.acos(-tz/r)
const outline=[[half,0],[half,-depth],[right,-depth],
  ...samples(19,t=>edge(begin+(finish-begin)*t))]

function pipe(f,x,foot=0,kick=0){
  const y=13.042,z=.146,r=.066,a=x+kick
  const line=[[a,foot+.238,z],...(kick?[[a,3.163,z],[x,3.872,z]]:[]),[x,y,z]]
  sweep(f,reliefColour(iron),line,samples(16,t=>[r*Math.cos(t*2*pi),r*Math.sin(t*2*pi)],true),
    {up:[0,0,1],closed:true,caps:true,smooth:true})
  pipeShoe(f,a,foot+.203,z,r,iron)
  for(const u of [.559,2.981,3.894,6.412,8.967,11.439,12.77])pipeSocket(f,u<3.16?a:x,u,z,r,iron)
  f.box(x,13.012,z,.443,.232,.29,iron)
  for(const v of [12.914,13.083])f.box(x,v,z,.516,.033,.335,iron)
  const g=carving(f,{x,y:13.017,z:.279,colour:'#444645'})
  for(const k of sides){
    g.block(k*.232,0,-.017,.134,.142,.058,.012)
    g.oval(k*.232,0,.041,.028,.028,.014)
  }
  flower(g.child(0,0,.011,.157),6)
}
function crown(f){
  ledge(f,0,13.078,f.w+.117,cornice)
  ledge(f,0,13.947,f.w+.131,lip)
  f.box(0,14.074,-.147,f.w+.062,.045,.433,stone)
}

function broad(f){
  const pitch=4.011,door=-6.097
  for(let i=0;i<5;i++){
    const x=door+i*pitch
    if(!i)entrance(f,x)
    else windowGroup(f,'reading-'+i,x,2.251,2.683,2.434,{lights:4,paired:true,levels:[3.604]})
    oriel(f,i,x)
    windowGroup(f,'attic-'+i,x,11.283,1.833,1.117,{lights:3})
    if(i>0){
      f.cyl(x-.5*pitch,13.504,.022,.138,.138,.079,iron,24,0,pi/2)
      f.cyl(x-.5*pitch,13.504,.065,.027,.036,.031,iron,6,0,pi/2)
    }
  }
  for(const [a,b] of [[-9.336,door-1.321],[door+1.321,half]]){
    const w=b-a
    f.box((a+b)/2,.138,.028,w,.593,.105,ash)
    ledge(f,(a+b)/2,.421,w)
    ledge(f,(a+b)/2,1.331,w,lip.map(([u,v])=>[u*.602,v*.675]))
  }
  for(const x of [-7.927,-.084,11.689])pipe(f,x,.017,x< -7?-.441:0)
}

function roof(f,south){
  // EA peaks near (570.5,-11.5), (576.5,-10.5), (579.5,6.5).
  // The Holywell ridge runs back at right angles to the long slope.
  // POX0555528, POX0125869 show twin gables from the south in
  // the gap opened by the printers' demolition. The back one is brick
  // and has a single little opening under its apex.
  const seat=13.97,rise=2.554,far=half-.084
  const a=[-half+.176,seat,-.167],b=[right+.169,seat,-19.357]
  const c=[-6.446,seat+rise,-4.965],d=[-5.447,seat+rise,-14.56]
  const A=[far,seat,a[2]],B=[far,seat,b[2]],C=[far,c[1],c[2]],D=[far,d[1],d[2]]
  const V=[far,seat,-9.7625],v=[-1.149,seat,-9.7625]
  roofPlanes(f,{colour:slate,thickness:.098,faces:[[a,b,c],[b,c,d],[c,d,v],
    [a,c,C,A],[v,c,C,V],[v,d,D,V],[b,d,D,B]]})
  for(const [x,wall] of [[-4.8,brick],[4.795,ash]]){
    const p=face(south,x,wall===brick?.009:0)
    gableFace(p,{width:9.614,base:eaves,eaves,rise:rise-.013,wall,thickness:.289})
    if(wall===brick){
      p.cut(0,seat+1.683,.408,.679)
      p.box(0,seat+1.693,-.224,.424,.691,.169,iron)
      ledge(p,0,seat+1.269,.559,lip)
      p.box(0,seat+2.087,0,.631,.127,.153,stone)
      for(const k of sides)p.box(k*.224,seat+1.691,0,.054,.76,.101,stackStone)
    }
    for(const k of sides)p.beam(4.807*k,seat+.048,.013,0,seat+rise+.093,.013,.113,stackStone)
  }
  for(const [x,z,h,yaw] of [[-10.988,-4.577,18.083,-pi/2-skew],
    [-8.564,-9.856,18.74,0],[11.436,-4.978,18.563,pi/2],[9.92,-16.85,17.421,0]]){
    const p=face(f,x,z,yaw)
    p.box(0,(13.98+h)/2,0,1.042,h-13.98,.762,stackStone)
    for(const [v,w,d] of [[h-1.689,1.188,.92],[h-.248,1.151,.879],[h-.033,1.295,.996]])
      p.box(0,v,0,w,.132,d,stone)
    for(const k of sides){
      const q=face(p,0,k*.381,k>0?0:pi)
      for(const j of sides){
        q.box(j*.4,h-.878,.024,.141,1.355,.117,ash)
        q.box(j*.33,h-.796,.079,.026,1.039,.039,stone)
      }
      ledge(q,0,h-.186,1.211,lip,.053)
      ledge(q,0,h-1.816,1.122,lip,.054)
      p.box(k*.274,h+.096,0,.463,.178,.715,ash)
      p.box(k*.274,h+.186,0,.302,.009,.519,iron)
    }
    p.flue(0,h+.182,0)
  }
}

function backRooms(rear,south){
  // No. 45 hides the north end of the yard elevation.
  for(const [i,x] of [-7.31,-4.156,-1.002].entries()){
    windowGroup(rear,'library-'+i,x,6.671,1.831,2.878,{lights:3,levels:[8.375]})
    windowGroup(rear,'room-'+i,x,2.098,1.36,2.368,{levels:[3.438]})
    windowGroup(rear,'upper-'+i,x,11.252,1.521,1.171)
  }
  ledge(rear,0,5.282,rear.w)
  ledge(rear,0,10.281,rear.w)
  crown(rear)
  pipe(rear,-8.663)
  const w=south.w/2
  // Cut the brick outer skin at the same stations as the wall behind.
  const skin=face(south,-w/2,.009)
  const holes=facade(skin,w,eaves,base,brick,.22)
  for(const [x,b] of [[-6.478,2.245],[-1.861,9.514]]){
    holes(x+w/2,b+1.171,1.326,2.342)
    windowGroup(south,'yard-'+b,x,b,1.326,2.342,{levels:[b+1.27]})
  }
}
export function indianInstitute(){
  const f=site(0,0,570.205,.94,Math.atan2(22.32,8.21))
  const model=building(f,{id:'broad-street/indian-institute',period:1905,width,depth,base,eaves,wall:ash,source,inferred,
    outline:outline.map(p=>f.survey(...p)),roof:{kind:'gabled',rise:2.554,cover:slate}})
  function wall(name,x,z,yaw,w){
    const g=model.elevation(name,face(f,x,z,yaw),{width:w})
    g.cut=facade(g,w,eaves,base,ash,.401)
    return g
  }
  const front=wall('front',0,0,0,width)
  const north=wall('holywell',(right-half)/2,-depth/2,-pi/2-skew,northWidth)
  const rear=wall('rear',(right+half)/2,-depth,pi,half-right)
  const south=wall('south',half,-depth/2,pi/2,depth)
  front.cut((tx-half)/2,(eaves+base)/2,half+tx,eaves-base)
  north.cut(northWidth/2-.876,(eaves+base)/2,1.752,eaves-base)
  const line=face(front,(half+tx)/2,0)
  line.w=half-tx
  crown(line)
  f.footprintPolygon(outline)
  f.obstacle((half+right)/2,-depth/2,half-right,depth)
  north.obstacle(-.88,-.981,northWidth-2.029,1.959)
  for(const y of [.041,5.716,10.523,13.902]){
    f.box(.996,y,-depth/2,21.381,.176,depth-.394,'#735f48')
    north.box(-.967,y,-1.147,northWidth-2.412,.171,1.96,'#735f48')
  }
  turret(face(f,tx,tz),r)
  holywell(north,pipe)
  broad(front)
  backRooms(rear,south)
  roof(f,south)
}
