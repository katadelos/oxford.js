import {Color} from 'three'
import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {run,face,gradedSill,stack,pi,sides,iron,slate} from '../../architecture/range.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {parcel,path,lawn,clay} from '../../landscape/cover.js'
import {broadleaf,willow} from '../../landscape/trees.js'
import {attic,rails} from './astonLanes.js'
import {range,light,paving,shed,rubble,dress,stoneSlates,washed,boards} from './standlakeFabric.js'
import {churchPlots,yardWall} from './standlakeEnd.js'
import {stGiles} from './standlakeGiles.js'

// NHLE 1053147 and OS 25-inch, SP3987703490. Tuckwell's low front
// outshut between the two older gables. Earlier casements inferred
// under the surviving left labels, before the C20 replacement sets.
function rectory(s){
  const root=run(-11136.41,3000.66,-11123.83,3017.41)
  const data={period:1910,source:'OS 25-inch SP3903, NHLE 1053147',
    inferred:'Reconstructed hall and parlour casements, rear joinery and flue positions.',
    gableEnds:sides}
  const hall=face(root,0,-1.18)
  hall.w=8.52
  const {model,rear}=streetRange({...data,id:'standlake/rectory-hall',eaves:4.18,depth:7.37,
    wall:washed,roof:{rise:3.32,cover:stoneSlates}},hall,attic([2.01,6.51],1.638,1.177))
  const f=model.elevation('outshut',root,{width:8.54,base:-.91,top:3.071,skin:true,wall:rubble})
  f.box(0,1.041,-.689,8.52,4.054,1.045,rubble)
  f.box(0,3.218,-.584,8.562,.196,1.541,stoneSlates,0,0,.286)
  f.block(0,-.583,8.54,1.166)
  f.door({id:'hall-door',x:-1.68,width:1.788,height:2.449,paired:true,kind:'panelled',sill:gradedSill(f,-1.68,1.788)})
  light(f,'hall',2.071,1.562,1.89,1.432,3)
  for(const k of sides){
    const x=7.354*k,d=k<0?16.34:10.764
    light(rear,'garden-'+k,k*2.25,1.643,1.153,1.697,2,'sash')
    f.box(k<0?-1.68:2.071,k<0?2.638:2.388,.048,2.259,.196,.181,dress)
    const wing=face(root,x+3.094,-d/2,pi/2)
    wing.w=d
    const {front,rear:back,ends}=streetRange({...data,id:'standlake/rectory-'+(k<0?'parlour':'chamber'),
      depth:6.188,eaves:5.834,wall:rubble,roof:{rise:3.142,cover:stoneSlates}},wing)
    const end=ends[-1],side=k<0?back:front
    end.cyl(0,9.212,0,.027,.316,.632,dress,4,0,0,pi/4)
    if(k>0){
      light(end,'tripartite',0,1.576,2.266,1.821,3,'sash')
      light(end,'solar',0,4.419,1.436,1.745,2,'sash')
      light(end,'attic',0,6.928,1.177,1.056)
    }else for(const y of [1.618,4.399]){
      light(end,'parlour-'+y,0,y,2.057,1.619,3,'square')
      end.box(0,y+.976,.117,2.449,.129,.262,dress)
      for(const j of sides)end.box(j*1.169,y+.799,.091,.115,.366,.193,dress)
    }
    stack(wing,0,8.471,-3.091,3,rubble)
    for(let j=0;j<3;j++){
      const u=(j-1)*d/3
      light(side,'upper-'+j,u,4.428,1.584,1.449,k<0?j+2:2,'square')
      if(j!==1)light(side,'lower-'+j,u,1.572,1.637,1.489,2,'square')
    }
    ends[1].door({id:'garden',x:-.971,sill:gradedSill(ends[1],-.971,.996),width:.996,height:2.17,kind:'boarded'})
    light(ends[1],'bedroom',0,4.451,1.254,1.64,2,'sash')
  }
  yardWall([[-11118,3019],[-11133,3026],[-11124,3046]],1.47)
  parcel([[-11148,2990],[-11125,2989],[-11065,3055],[-11084,3067],[-11138,3042]],lawn)
  path([[-11141,3007],root.survey(-1.68,.11)],2.748)
  // POX0200392, 1890–1900: long waterside walk, pollarded opposite
  // bank. Keep the path between the trunks and the river.
  const bank=[[-11143,2965],[-11134,2984],[-11108,3016],[-11075,3051]]
  path(bank,1.26)
  path([[-11114,3002],[-11126,2995],[-11133,2985]],1.132)
  for(const [a,b] of [[-11148,2963],[-11144,2974],[-11138,2986],[-11116,3012],[-11111,3022],
    [-11100,3034],[-11092,3043],[-11080,3050]])broadleaf(s,a,b,12.93)
  willow(s,-11134,2979,9.652)
}

// Elford plans 6 Sept 1905 POX0579869–70. 60 by 18 ft and 30 by
// 15 ft clear. The infants' door faces the lane. Two quite different
// gables in POX0579871–72, 75 (13 Sept) and desks in POX0579876.
function school(id){
  const g=site(0,0,-11180.08,3029.37,-1.176),base=-1
  const b=building(g,{id,period:1910,width:19.04,eaves:4.34,depth:6.246,wall:rubble,base,
    source:'POX0579869, POX0579870, POX0579871–72, POX0579875–76. OS 25-inch 193.',
    inferred:'Plan thickness, sill levels, stove positions and yard gates estimated.',
    outline:[[-9.52,-6.246],[9.52,-6.246],[9.52,2.863],[3.391,2.863],[3.391,9.779],
      [-9.52,9.779]].map(p=>g.survey(...p)),roof:{rise:2.463,cover:stoneSlates}})
  const plane=(name,f,width,top,rise=0)=>{
    if(rise)gableFace(f,{width,eaves:top,rise,base,wall:rubble})
    return b.elevation(name,f,{width,top:top+rise,skin:!rise})
  }
  const sash=(f,id,x,y,w,h,n)=>{
    light(f,id,x,y,w,h,n,'sash')
    for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,-.151,.059,h,.047,'#e0d5bb')
    f.box(x,y,-.151,w,.063,.061,'#e0d5bb')
    f.box(x,y-h/2,-.19,w+.13,.083,.193,dress)
  }
  const door=(f,x,width,id='door')=>{
    const sill=gradedSill(f,x,width,.068)
    f.door({id,x,width,height:2.129,kind:'boarded',paint:'#434034',sill,walkThrough:'left'})
    f.box(x,sill-.14,.06,width+.149,.271,.462,dress)
  }
  const seat=(x,z,length)=>{
    g.box(x,.682,z,length,.082,.349,boards)
    g.box(x,.394,z-.375,length,.074,.216,boards)
    for(const k of sides)g.box(x+k*(length/2-.183),.247,z-.13,.107,.825,.624,boards)
    g.obstacle(x,z-.125,length,.613)
  }
  const wall=(x,z,w,d)=>g.obstacle(x,z,w,d)
  g.footprint(0,-3.123,19.04,6.246)
  g.footprint(.76,4.89,5.262,9.778)
  paving(g,-9.46,-6.18,18.92,6.18,'#987954')
  paving(g,-1.856,0,5.191,9.71,'#927052')
  paving(g,-6.107,0,4.25,3.136,'#977857')
  paving(g,3.335,0,6.14,3.136,'#977857')
  const rear=plane('playground',face(g,0,-6.246,pi),19.04,4.34)
  const front=plane('school',g,19.04,4.34)
  for(const k of sides){
    const end=plane(k<0?'girls':'boys',face(g,k*9.52,-3.123,k*pi/2),6.246,4.34,2.463)
    sash(end,'three',0,2.23,2.272,2.492,3)
    light(end,'upper',0,5.364,.616,1.072,1,'sash')
    wall(k*9.414,-3.123,.208,6.246)
    g.cyl(k*8.463,.958,-.869,.287,.342,1.897,iron,12)
    g.cyl(k*8.463,3.411,-.869,.072,.089,3.678,iron,8)
    wall(k*8.463,-.869,.682,.682)
  }
  for(const z of [-4.747,-3.587,-2.427])for(const x of [-6.946,-3.543,.291,4.058,7.374])
    seat(x,z,2.464)
  for(const x of [-6.717,-2.489,1.657,5.963])sash(rear,'yard-'+x,x,2.704,1.346,1.883,2)
  wall(0,-6.139,19.04,.207)
  door(front,-7.416,1.076,'girls')
  door(front,1.77,1.106,'infants')
  door(front,4.713,1.061,'boys')
  for(const [lo,hi] of [[-9.52,-7.954],[-6.878,1.217],[2.323,4.182],[5.244,9.52]])
    wall((lo+hi)/2,-.106,hi-lo,.212)
  for(let i=-2;i<=2;i++){
    const x=i*3.551
    g.box(x,4.062,-3.117,.135,.154,6.222,boards)
    for(const k of sides)g.beam(x,4.151,-3.123+k*3.027,x,6.62,-3.123,.129,boards)
  }
  const end=plane('infants',face(g,.76,9.779),5.262,4.224,2.364)
  door(end,0,1.227)
  sash(end,'upper',0,3.652,2.113,2.303,3)
  for(const k of sides){
    light(end,'narrow-'+k,k*1.641,1.554,.582,1.681,1,'fixed')
    wall(.76+k*1.628,9.667,2.016,.224)
    const side=plane('infants-'+k,face(g,.76+2.631*k,4.889,k*pi/2),9.779,4.224)
    wall(.76+2.528*k,4.889,.206,9.779)
    if(k>0)for(const u of [-2.831,.021])light(side,'light-'+u,u,2.581,1.524,1.754,2,'casement')
    for(const z of [3.247,4.435,5.623,6.811])seat(.76+k*1.351,z,1.447)
  }
  roofPlanes(g,{wings:[{z:-3.123,width:19.329,depth:6.547,y:4.226,rise:2.636},
    {x:.76,z:3.447,width:12.924,depth:5.521,y:4.13,rise:2.504,yaw:pi/2}],
    colour:'#806f5b',thickness:.125})
  const line=(x,X,z)=>[...g.survey(x,z),...g.survey(X,z)]
  const h=range('standlake/school-house',line(-9.52,-1.871,9.774),6.51,5.06,2.53,rubble,stoneSlates,
    {source:'POX0579869–70, POX0200471, OS 25-inch 193'})
  for(const x of [-2.52,2.434]){
    light(h.front,'bed-'+x,x,3.969,1.156,1.334)
    light(h.front,'front-'+x,x,1.539,1.277,1.368)
  }
  h.front.door({id:'door',x:-.189,width:.961,height:2.036,kind:'panelled',sill:gradedSill(h,-.189,.961)})
  stack(h,-2.759,7.012,-3.245,4,rubble)
  // Cloakrooms nest under the two taller roofs.
  for(const [x,X] of [[-6.17,-1.871],[3.391,9.52]]){
    const p=plane('lobby-'+x,face(g,(x+X)/2,3.2),X-x,2.689)
    light(p,'cloak',0,1.616,1.266,1.141)
    if(x<0)p.obstacle(0,-.133,X-x,.264)
    const side=plane('yard-'+x,face(g,x<0?x:X,1.6,x<0?-pi/2:pi/2),3.2,2.689,1.173)
    if(x>0){
      side.obstacle(0,-.1,3.2,.21)
      door(p,-1.734,.983)
      p.obstacle(-2.645,-.133,.817,.266)
      p.obstacle(.903,-.133,4.282,.266)
    }else{
      door(side,.365,.951)
      side.obstacle(-.851,-.112,1.481,.224)
      side.obstacle(1.219,-.112,.748,.224)
    }
    roofPlanes(g,{wings:[{x:(x+X)/2,z:1.6,width:X-x+.058,depth:3.411,y:2.611,rise:1.284}],
      colour:stoneSlates,thickness:.112})
  }
  g.box(-9.66,2.894,1.151,.146,7.221,.154,boards)
  g.box(-9.66,6.627,1.151,.89,.089,.841,slate)
  g.cyl(-9.66,6.103,1.151,.145,.273,.465,iron,12)
  for(const k of sides)g.box(-9.66+k*.356,6.18,1.151,.064,.89,.079,boards)
  // Gates to both playgrounds. The outbuildings split the rear yard.
  for(const [x,X] of [[-13.7,-7.45],[-4.08,-.572],[2.058,12.64]])rails(line(x,X,10.814),1.219)
  path([g.survey(.76,9.78),g.survey(.76,12.2),[-11160.7,3031]],1.597)
  parcel([[-11171,3015],[-11165,3029],[-11172,3045],[-11209,3022],[-11203,3008]],clay)
  yardWall([[-11166,3016],[-11198,3008],[-11208,3021.5],[-11176,3044],g.survey(-13.7,10.814)],.937)
  shed('standlake/closets',line(-2.66,3.041,-11.811),3.051,2.176)
  yardWall([g.survey(0,-6.246),g.survey(0,-11.84)],1.737)
}

// Tiller, Oxoniensia 71 (2006) plate X. 1866. A triplet of narrow
// panes under each pointed arch, dark headers turning the corner. The
// later image is used for the envelope, not for the roadside or notices.
function methodist(id){
  const g=run(-11145.6,3169.34,-11144.63,3163.4)
  const brick=material('brick','#a56543'),base=-.853,w=g.w,d=10.744,h=4.868,r=3.315
  const b=building(g,{id,period:1910,source:'OS 25-inch, Tiller Oxoniensia 2006 plate X',
    inferred:'Seat layout, gate, rear and north windows',width:w,depth:d,base,eaves:h,wall:brick,
    roof:{rise:r,cover:slate}})
  g.footprint(0,-d/2,w,d)
  const front=face(g,0,0)
  gableFace(front,{width:w,base,eaves:h,rise:r,wall:brick})
  const f=b.elevation('gable',front,{top:h+r})
  const sill=gradedSill(f,0,1.252)
  f.door({id:'chapel',x:0,sill,width:1.252,height:2.189,kind:'boarded',walkThrough:'left',paint:'#563526'})
  const spring=sill+2.189,head=archPath(0,spring,.626,1.02,true)
  f.aperture({part:'door-head',width:1.252,base:spring,top:spring+1.02})
  const draw=mouldings(f,700),trace=stoneTrace(draw)
  trace.plane(new Color('#573828'),-.056,head)
  const window=(a,x)=>{
    a.opening({id:'light-'+x,x,y:2.788,width:.812,height:2.839,kind:'pointed',rise:.659,
      lights:1,bars:0,rows:8,trim:material('paint','#e3ded0')})
    for(const k of sides)a.box(x+k*.133,2.653,-.051,.033,2.512,.042,'#e5ded1')
  }
  for(const k of sides){
    trace.plane(new Color(brick.tint),0,[...head.filter(([x])=>x*k>=0),[k*.626,spring+1.02]])
    f.obstacle(k*(w+1.252)/4,-.11,(w-1.252)/2,.224)
    window(f,k*1.861)
    const side=b.elevation('return-'+k,face(g,k*w/2,-d/2,k*pi/2),{skin:true,width:d})
    for(const x of [-2.39,2.39])window(side,x)
    side.obstacle(0,-.111,d,.222)
    for(let i=0;i<8;i++){
      const z=-1.846-i*.915
      g.box(k*1.608,.465,z,1.867,.112,.411,boards)
      g.box(k*1.608,.45,z+.209,1.867,.927,.082,boards)
    }
    g.obstacle(k*1.608,-5.013,1.867,6.895)
    rails([...g.survey(k*.926,1.425),...g.survey(k*w/2,1.425)])
  }
  section(head,[[0,-.133],[0,.019],[.102,.063],[.212,.012],[.212,-.018]],(...p)=>draw(new Color('#b27751'),...p))
  for(const y of [4.206,6.174]){
    f.box(0,y,.023,.606,.523,.149,dress)
    if(y>5)f.gable(0,y+.24,.024,.152,.319,.612,dress,pi/2)
  }
  bondRun([{f}],{pattern:['ddD'],palette:{d:'#774e38'},
    beds:Array.from({length:13},(_,i)=>.426+i*.322),reveal:.035})
  paving(g,-w/2+.074,.1-d,w-.148,d-.193,'#936f55')
  f.box(0,.722,.157-d,w-.24,3.172,.313,brick)
  f.box(0,3.52,.157-d,w-.24,2.89,.313,brick)
  f.gable(0,h,.157-d,.314,r,w,brick,pi/2)
  f.obstacle(0,.157-d,w,.314)
  roofPlanes(g,{wings:[{z:-d/2,y:h-.062,width:d+.21,depth:w+.212,rise:r+.135,yaw:pi/2}],
    colour:slate,thickness:.108})
  path([g.survey(0,.05),[-11138,3167]],1.631)
}

export function churchEnd(s){
  stGiles(s,'standlake/st-giles')
  rectory(s)
  school('standlake/school')
  methodist('standlake/primitive-chapel')
  churchPlots(s,'standlake/')
}
