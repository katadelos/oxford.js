import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {building} from '../../architecture/building.js'
import {retain} from '../../core/placement.js'
import {court} from './minsterHallCourt.js'
import {site} from '../../core/site.js'
import {face,pi,sides,iron,oak} from '../../architecture/range.js'
import {minsterStand} from './minsterMeadows.js'
import {path,lawn,parcel} from '../../landscape/cover.js'
import {rubble,grey,ashlar,limestone} from './minsterHallStone.js'

// NHLE 1014554 gives 6.2 m internally and 1.2 m thick walls. Its
// approximate total height (5.5 m) conflicts with the marked symmetrical
// EA profile, 6 m at the outer rim and 10.4 m at the apex. Use the latter.
// NHLE 1367756 specifies both slate cones, wooden glover, projecting
// stone eaves and plank door. Door bearing and ironwork are inferred.
function dovecote(){
  const s=site(0,0,-18539.95,-4946.3,.32)
  const count=40,w=8.6*Math.tan(pi/count)
  const circle=(r,i)=>[r*Math.sin(i*2*pi/count),r*Math.cos(i*2*pi/count)]
  const outline=Array.from({length:count},(_,i)=>s.survey(...circle(4.3,i+.5)))
  const model=building(face(s,0,4.3),{id:'minster-lovell/dovecote',period:1905,
    width:8.6,depth:8.6,eaves:5.839,rise:4.542,wall:rubble,outline,
    source:'OS SP3211, NHLE 1014554, 1367756 and EA DSM',
    inferred:'Door bearing and hinge fittings. Height follows EA.'})
  for(let i=2;i<count-1;i++){
    const a=i*2*pi/count,f=face(s,3.7*Math.sin(a),3.7*Math.cos(a),a)
    limestone(f,0,1.457,0,w+.002,5.598,1.2,i%7?rubble:'#b09e80')
    limestone(f,0,4.557,0,w+.002,.602,1.2,'#978c74')
    limestone(f,0,5.319,0,w+.002,.922,1.2,ashlar)
    f.obstacle(0,0,w,1.2)
  }
  s.footprintPolygon(outline.map((_,i)=>circle(4.3,i+.5)))
  s.obstacle(0,0,5.8,5.8)
  // Cut through three staves. Set the leaf behind the chord between
  // their outer arrises. UK Southwest 'Dovecote', 14 February 2020,
  // shows the darker band of weathering below the projecting eaves.
  const [half,z]=circle(4.3,1.5)
  const front=model.elevation('yard',face(s,0,z),{width:half*2})
  front.part('leaf',{kind:'door',x:0,y:.833,width:1.113,height:1.695})
  const door=retain(face(s,0,z-.198),'dovecote-door')
  limestone(front,0,2.971,-.582,2*half+.029,2.57,1.164,rubble)
  limestone(front,0,4.557,-.582,2*half+.029,.602,1.164,'#978c74')
  limestone(front,0,5.319,-.582,2*half+.029,.922,1.164,ashlar)
  for(const k of sides){
    limestone(front,k*(half+.557)/2,.177,-.582,half-.557,3.03,1.164,rubble)
    front.obstacle(k*(half+.557)/2,-.582,half-.557,1.164)
  }
  front.obstacle(0,-.227,1.129,.149)
  door.box(0,1.855,.17,1.695,.351,.247,ashlar)
  door.box(0,.736,.015,1.113,1.967,.062,'#3d352a')
  for(const k of sides){
    for(let i=0;i<7;i++)door.box(.675*k,.012+.257*i,.072,.234,.249,.312,i%3===1?grey:ashlar)
    door.box(k*.523,.769,.071,.086,1.812,.128,oak)
  }
  for(let j=-3;j<=3;j++)door.box(j*.134,.771,.061,.128,1.796,.081,j%2?'#765e41':'#705b40')
  for(const y of [.236,1.392]){
    door.box(-.18,y,.115,.686,.051,.033,iron)
    door.cyl(-.529,y,.14,.032,.032,.146,iron,8)
    door.cyl(.174,y,.143,.045,.045,.029,iron,8,0,pi/2)
    for(const x of [-.431,-.164,.039])door.ball(x,y,.142,.019,.019,.017,'#665d52')
  }
  door.box(.366,.828,.127,.222,.092,.041,iron)
  door.box(0,.025,.254,1.197,.148,.694,grey)
  for(const [y,r,h,c] of [[5.328,4.396,.154,ashlar],[5.49,4.356,.168,grey],[5.638,4.458,.142,ashlar],
    [5.767,4.551,.116,'#635c4d']])s.cyl(0,y,0,r,r,h,c,count)
  const slate=['#665e52','#736b59','#71665a','#645f50']
  function cone(y,bottom,top,h,n,segments){
    const r=(bottom-top)/n,step=h/n
    for(let j=0;j<n;j++){
      const radius=bottom-r*j
      s.cyl(0,y+step*(.5+j),0,radius-r-.032,radius+.036,step+.049,slate[j%4],segments)
    }
  }
  cone(5.839,4.656,.682,3.193,18,count)
  for(const y of [9.023,9.606])s.cyl(0,y,0,.757,.757,.105,oak,12)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    s.box(.621*Math.sin(a),9.309,.621*Math.cos(a),.095,.553,.106,'#665139',a)
  }
  s.cyl(0,9.331,0,.332,.332,.548,'#403a32',12)
  cone(9.664,.929,.088,.642,5,16)
  s.ball(0,10.381,0,.124,.158,.124,grey)
  path([s.point(0,4.222),s.point(0,7.86),[-18543,-4933],[-18547,-4921],[-18548,-4912]],1.17,
    {colour:'#a79573',height:.05,priority:12})
}

// OS plot 134. The dotted, reed-marked Fish Pond beside the tower is
// marsh. The meadow covers the kitchen and stables foundations exposed
// by the later excavations. Neither the service range nor a lake stood
// here at the date modelled.
function marsh(){
  const ground={colour:'#687145',height:.38,priority:2}
  const blades=['#828245','#6a7339','#9b9448'].map(c=>new Color(c))
  parcel([[-18549,-4799],[-18543,-4805],[-18522,-4811],[-18502,-4816],
    [-18498,-4805],[-18495,-4793],[-18501,-4782],[-18515,-4784],[-18524,-4791],
    [-18533,-4793],[-18546,-4795]],ground)
  for(const [a,b,n] of [[-18546,-4799,8],[-18538,-4804,8],[-18526.65,-4806.41,10],[-18524,-4794,6],
    [-18516,-4801,4],[-18513,-4788,7],[-18510,-4810,5],[-18506,-4795,6]]){
    for(let i=0;i<n;i++){
      const f=retain(site(0,0,a+i*.756,b+1.08*Math.sin(i*2.734),i*1.681),'rushes')
      const h=.731+.221*Math.sin(i*3.973)
      const draw=mouldings(f)
      for(let j=0;j<11;j++){
        const angle=j*2.4,s=Math.sin(angle),c=Math.cos(angle),height=h*(.78+.17*c)
        const point=(length,y,w)=>[length*c-s*w,y,length*s+c*w]
        const l=point(.229,height*.713,-.046),r=point(.229,height*.713,.046)
        draw(blades[j%3],point(.084,-.161,-.029),point(.084,-.161,.029),r,l)
        draw(blades[(j+1)%3],l,r,point(.427,height,0))
      }
      f.cyl(0,.41*h,0,.015,.018,h*1.367,'#878044',5)
      f.cyl(0,h,0,.038,.046,.203,'#71502f',6)
    }
  }
}

export function grounds(g,s){
  court(g,s)
  dovecote()
  marsh()
  // Open grass between the ruined wings, taller trees in the west meadow.
  parcel([s.point(-26,1),s.point(18,-7),s.point(33,20),s.point(30,41),s.point(-21,41)],lawn)
  // F.J. Hall POX0119129–33 (1890–1900) and POX0071287–90
  // (1900–03) show a bright court framed by dense trees at the west.
  // Keep the measured centres. Crown species and coppice inferred.
  minsterStand(g,[
    [...s.point(-31.359,12.896),13.87,'ash'],[...s.point(-28.33,17.462),8.451,'maple'],
    [...s.point(-28.61,30.84),12.223,'alder'],[...s.point(-26.975,34.52),7.713,'willow'],
    [...s.point(-25.64,38.894),4.883,'hazel']
  ])
  // Emery III p.118 describes decorative cobbles of uncertain date.
  // A broken diamond border is inferred. Ground paint follows the ramp.
  const worn={colour:'#98856a',height:0,priority:18}
  const light={colour:'#beae91',height:0,priority:19}
  path([s.point(14.01,-9.649),s.point(14.01,11.26)],2.236,worn)
  path([s.point(14.01,10.33),s.point(14.024,13.832),s.point(13.232,15.327)],1.334,
    {colour:'#a59974',height:.04,priority:16})
  for(const k of sides){
    path([s.point(14.01+k*.981,-9.16),s.point(14.01+k*.981,.41)],.22,light)
    for(let j=0;j<5;j++){
      const z=-9.065+j*1.817
      path([s.point(14.01,z),s.point(14.01+k*.745,z+.907),s.point(14.01,z+1.816)],.176,light)
    }
  }
}
