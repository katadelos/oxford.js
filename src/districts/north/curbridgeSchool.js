import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,sides,pi,iron,oak,groundLevel,gradedSill} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {material} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {path,parcel,bed,gravel} from '../../landscape/cover.js'
import {openRange,stone,dress,slab,slate,board,apron,store,entry} from './curbridgeRanges.js'
import {dryWall} from './duckWalls.js'

// Between 87 and 91, opposite the post office. Elford photographs
// 20 March 1907 POX0164343–49, plans POX0007470/71, 1911. Use the
// single rear coal store, not the pair on alternate POX0007472.
// 24 ft clear, plan scaled off that dimension. Street View May 2025
// (-17799.65,-2197.98) confirms both lobby pitches and surviving stack.
// Omit the later rear additions, the drive and present hedge.
const source='POX0164343–49 (1907), POX0007470–72 (1911), OS SP3308, EA DSM'
const inferred='Plan scaled from internal 24 ft. Pitch, yard depth, colour and furniture sizes estimated.'
const depth=24*.3048+.82,eaves=3.91,rise=3.54
const brick=material('brick','#915942'),wood='#6e4d36'

// POX0164348 counts five lights on either side of the projecting breast.
function classroomLight(f,id,x,y,w,h,n){
  f.opening({id,kind:'square',x,y,width:w,height:h,lights:n,rows:2},()=>{
    clearPane(f,x,y,w,h)
    for(let i=0;i<=n;i++){
      const u=x+w*(i/n-.5)
      f.box(u,y,-.127,.114,h+.038,.383,dress)
      f.box(u,y,.071,.057,h+.021,.043,'#dfd1b1')
    }
    const rail=y+h*.188
    f.box(x,rail,-.106,w,.128,.313,dress)
    f.box(x,rail,.059,w+.051,.071,.044,'#dac9a7')
    for(const k of sides)f.box(x,y+k*(h/2+.085),-.109,w+.354,.165,.433,dress)
    f.box(x,y-h/2-.124,.096,w+.415,.08,.152,dress,0,0,.12)
  })
}

function lobby(s,k,main){
  const x=k*(s.w/2+1.75),d=4.19,w=3.5,h=2.57
  const q=face(s,x,0)
  const model=building(q,{id:'curbridge/school/'+(k>0?'girls':'boys'),period:1910,width:w,depth:d,
    wall:stone,eaves:h,roof:{rise:1.168,cover:slab},source,inferred})
  q.footprint(0,-d/2,w,d)
  const front=model.elevation('front',q,{skin:true,base:-1})
  entry(front,'lobby-door',0,1.155,2.149,board,'boarded',gradedSill(q,0,1.155,.062),'left')
  for(const side of sides)q.obstacle(side*1.159,-.114,1.161,.23)
  const rear=model.elevation('rear',face(q,0,-d,pi),{skin:true,base:-1})
  rear.opening({id:'small-light',x:0,y:1.741,width:.743,height:.631,kind:'fixed',lights:2,rows:1})
  rear.obstacle(0,-.119,w,.24)
  const end=model.elevation('side',face(q,k*w/2,-d/2,k*pi/2),{width:d,base:-1,skin:true})
  end.obstacle(0,-.126,d,.256)
  // The slope runs away from the classroom gable. Cut the triangle
  // at the intersection of the rake and the lobby door wall.
  for(const f of [front,rear]){
    const sign=f===front?k:-k
    const a=sign*w/2
    const draw=mouldings(f,900)
    for(const z of [0,-.16])draw(new Color('#b6a688'),[-a,h,z],[-a,h+1.168,z],[a,h,z])
    f.beam(-a,h+1.168,.098,a+sign*.18,h-.06,.098,.124,wood)
  }
  const sheet=[[-k*w/2,3.78,.17],[k*(w/2+.19),2.55,.17],
    [k*(w/2+.19),2.55,-d-.14],[-k*w/2,3.78,-d-.14]]
  roofPlanes(q,{faces:[sheet],colour:slab,thickness:.105})
  q.box(k*(w/2+.17),2.486,-d/2,.135,.117,d+.35,iron)
  const u=-k*(depth/2-2.23)
  main.aperture({x:u,width:1.16,base:0,top:2.278,through:true})
  main.part('inner-door',{x:u,y:1.139,kind:'passage',width:1.16,height:2.278})
  main.box(u,2.341,-.179,1.454,.126,.461,oak)
  main.box(u,1.134,-.286,1.108,2.268,.066,{door:'#827258',kind:'panelled',walkThrough:'left'})
  for(const v of sides)main.box(u+.578*v,1.132,-.254,.072,2.267,.412,wood)
  return x
}

// The dark board lining stops below the road sill, then rises behind
// the teaching boards. POX0164345–47 also show a glazed cupboard and
// two sizes of suspended lamp. Finishes and book colours conjectural.
function lining(f,l,r,h){
  const x=(l+r)/2,w=r-l
  f.box(x,h/2-.136,-.427,w,h+.272,.052,'#64503d')
  f.box(x,h,-.436,w,.062,.092,wood)
  const draw=mouldings(f,48),joint=new Color('#3a3027')
  for(let u=l+.124;u<r-.016;u+=.124){
    draw(joint,[u,-.05,-.457],[u+.007,-.05,-.457],[u+.007,h,-.457],[u,h,-.457])
  }
}

function lamp(s,x,z,y,r){
  const f=face(s,x,z),ring=[],draw=mouldings(f,48),black=new Color(iron)
  for(let j=0;j<=24;j++){
    const t=Math.PI*2*j/24
    ring.push([r*Math.sin(t),y+r*1.29*Math.cos(t)])
  }
  for(let j=1;j<ring.length;j++){
    const point=([a,b],k)=>[a*k,y+(b-y)*k,0]
    const a=ring[j-1],b=ring[j]
    draw(black,point(a,.966),point(a,1.024),point(b,1.024),point(b,.966))
  }
  const top=y+1.29*r
  f.cyl(0,(top+3.93)/2,0,.014,.014,3.93-top,iron,6)
  f.cyl(0,y+.36*r,0,.19*r,.9*r,.45*r,'#cec7ac',16)
  f.cyl(0,y+.14*r,0,.93*r,.93*r,.033,iron,16)
  f.ball(0,y-.36*r,0,.24*r,.55*r,.24*r,'#eadcb8')
  f.ball(0,y-.92*r,0,.48*r,.24*r,.48*r,iron)
}

function room(s){
  // POX0164345–47. Bare ties, suspended lamps, two blocks of desks
  // facing the road lights and the stove between them.
  for(let i=-2;i<=2;i++){
    const x=i*2.411
    s.box(x,3.91,-depth/2,.173,.212,depth-.54,oak)
    for(const k of sides){
      s.beam(x,3.83,-depth/2+k*3.87,x,7.24,-depth/2,.153,oak)
      s.beam(x,3.99,-depth/2+k*2.39,x,5.19,-depth/2+k*1.24,.107,oak)
    }
  }
  for(let i=-9;i<=9;i++)if(i%4)for(const k of sides)
    s.beam(i*.603,3.86,-depth/2+k*3.88,i*.603,7.27,-depth/2,.082,wood)
  lining(s,-s.w/2+.41,s.w/2-.41,1.055)
  lining(face(s,0,-depth,pi),-s.w/2+.41,s.w/2-.41,1.363)
  lamp(s,0,-depth/2,3.046,.316)
  for(const k of sides){
    lamp(s,k*4.822,-3.72,3.032,.227)
    for(let i=0;i<4;i++){
      const z=-3.684-i*.962,u=k*3.638
      s.box(u,.766,z,4.19,.079,.409,wood,0,0,-.109)
      s.box(u,.416,z-.436,4.14,.081,.267,wood)
      for(const j of [-1,0,1])s.box(u+j*1.876,.344,z-.138,.081,.672,.61,oak)
    }
    s.obstacle(k*3.638,-5.287,4.183,3.712)
    s.box(k*4.834,.881,-.892,1.81,.087,.764,wood)
    s.box(k*4.834,.434,-.904,1.72,.83,.687,oak)
    s.obstacle(k*4.834,-.89,1.81,.83)
    s.box(k*3.417,1.942,-depth+.44,3.61,1.233,.068,'#343c36')
    s.box(k*3.417,1.297,-depth+.51,3.73,.103,.217,wood)
  }
  const press=face(s,-s.w/2+.47,-5.23,-pi/2)
  press.box(0,.882,-.22,1.548,2.203,.44,wood)
  press.box(0,1.47,-.477,1.427,.933,.076,'#27251e')
  for(let j=0;j<3;j++){
    const y=1.036+.295*j
    press.box(0,y,-.535,1.418,.047,.093,oak)
    for(let i=0;i<8-j;i++)press.box(-.604+i*.142,y+.109,-.521,.121,.191-.024*(i%3),.04,
      ['#816345','#6f7351','#975b45','#52564e'][(i+j)%4])
  }
  for(const k of sides){
    press.box(k*.363,.521,-.453,.708,.935,.053,board)
    press.box(k*.352,1.496,-.545,.042,.869,.086,wood)
  }
  press.obstacle(0,-.269,1.553,.544)
  s.cyl(0,.576,-.971,.438,.481,1.052,iron,12)
  s.cyl(0,1.107,-.971,.471,.47,.066,'#272927',12)
  s.cyl(0,1.758,-.971,.098,.098,1.286,iron,8)
  s.cyl(0,2.338,-.543,.1,.1,.931,iron,8,0,pi/2)
  s.obstacle(0,-.891,.992,1.024)
}

export function curbridgeSchool(){
  const s=run(-17787.04,-2177.37,-17798.72,-2185.02)
  const hall=openRange(s,'curbridge/school',depth,eaves,rise,source,inferred,f=>{
    roofPlanes(f,{wings:[{width:s.w+.276,depth:depth+.424,z:-depth/2,y:eaves-.122,rise:rise+.17}],
      openings:[{plan:roofFootprint({x:0,z:.107,width:1.19,depth:1.099})}],colour:slab,thickness:.114})
  })
  const yards=[]
  for(const k of sides){
    classroomLight(hall.front,'bank-'+k,k*4.205,2.227,3.43,2.245,5)
    const g=hall.ends[k]
    classroomLight(g,'upper',0,4.913,1.882,1.349,3)
    const centre=-k*(depth/2-2.23)
    lining(g,-depth/2+.41,centre-.611,1.363)
    lining(g,centre+.611,depth/2-.41,1.363)
    yards.push(lobby(s,k,g))
    for(const v of sides)g.beam(v*(depth/2+.147),3.845,.081,0,7.47,.081,.16,wood)
    hall.front.box(k*3.934,3.717,.19,6.779,.123,.145,iron)
  }
  hall.finish()
  s.box(0,1.443,.309,2.324,4.61,.82,stone)
  s.box(0,3.771,.317,2.48,.16,.93,dress)
  for(let i=0;i<5;i++)s.box(0,3.928+i*.146,.286,2.22-.253*i,.149,.781,stone)
  s.box(0,5.622,.276,.741,2.214,.732,brick)
  for(const [y,w] of [[6.671,.874],[6.822,.953],[6.943,.866]])s.box(0,y,.276,w,.144,w,brick)
  s.obstacle(0,.315,2.36,.862)
  room(s)
  bed(s,0,-depth/2,s.w,depth,{...gravel,colour:'#8b7359'})
  // Splayed eastern line and two separate gates on the block plan.
  const p=(x,z)=>s.survey(x,z),edge=4.157
  const yard=[p(-14.1,edge),p(13.17,edge),p(13.17,-34.8),p(-6.64,-34.8)]
  parcel(yard,{...gravel,colour:'#9e8b6d',priority:4})
  dryWall([yard[0],yard[3],yard[2],yard[1]],1.28)
  dryWall([p(0,-10.83),p(0,-34.8)],1.024)
  dryWall([p(-7.838,edge),p(7.838,edge)],1.232)
  for(const x of yards){
    const k=Math.sign(x)
    dryWall([p(x+k*.899,edge),k>0?yard[1]:yard[0]],1.23)
    path([p(x,8.919),p(x,edge),p(x,0)],1.627,apron)
    path([p(x,edge),p(k*11.81,1.5),p(k*11.42,-5.18),p(k*7.4,-12.63)],1.17,apron)
    for(const v of sides){
      const u=x+v*.81,y=groundLevel(s,u,edge)
      s.box(u,y+.47,edge,.137,1.579,.138,oak)
      s.box(u,y+.925,edge,.173,.083,.167,iron)
    }
    const frame=face(s,x+k*.746,edge,k*pi/2)
    for(const y of [.21,.894])frame.box(k*.71,y,0,1.42,.108,.078,oak)
    for(let j=0;j<11;j++)frame.box(k*(.068+j*.129),.632,0,.088,1.136,.049,board)
    frame.obstacle(k*.71,0,1.42,.091)
    store('school/office-'+(k>0?'west':'east'),[...p(k*4.853-1.398,-32.64),...p(k*4.853+1.398,-32.64)],
      1.74,2.301,.678,[[-.657,.713],[.657,.713]],[],slate)
  }
  // Open shelter and single coal store against the blank rear wall.
  const rear=hall.rear
  rear.box(0,2.721,1.261,7.62,.127,2.99,slate,0,0,.38)
  rear.box(0,2.101,2.596,7.56,.174,.162,wood)
  for(const x of [-3.69,-1.867,1.867,3.69]){
    rear.box(x,.764,2.596,.165,2.81,.166,wood)
    rear.obstacle(x,2.596,.17,.17)
    rear.beam(x,1.64,2.596,x,2.392,1.724,.103,wood)
  }
  rear.box(0,.694,1.31,3.524,2.951,2.476,stone)
  rear.obstacle(0,1.31,3.524,2.476)
  rear.box(.771,1.02,2.57,1.101,1.95,.077,oak)
}
