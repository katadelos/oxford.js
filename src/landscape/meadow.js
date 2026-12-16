import * as T from 'three'
import {placed} from '../core/placement.js'
import {tree as plant} from './trees.js'
import {broad,newWalk,bankWalk} from '../survey/southRoads.js'
import {millStream,inChannel} from '../water/waterways.js'

export function meadow(s){
  let seed=1897
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const iron='#3e4037'
  function along(line,offset,step,fn){
    let next=step*.5
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len
      for(;next<len;next+=step)fn(a+next*u-offset*v,b+next*v+offset*u,u,v)
      next-=len
    }
  }
  function tree(x,z,h){
    if(!inChannel(x,z))plant(s,x,z,h)
  }
  for(const side of [-1,1]){
    along(newWalk,side*6.5,13.6,(x,z)=>{if(z>645)tree(x,z,13+rand()*6)})
    along(broad,side*9,16.3,(x,z)=>{if(x>690)tree(x,z,13+rand()*8)})
  }
  // OS 25-inch, plots 18.355 and 1.689. The two avenues split at
  // the gate. The north row resumes beyond the end of the east wing.
  // The older 1873–74 sheet (Insall pl. 2.8) also leaves the front open.
  for(const [x,z] of [[524,626],[532,626],[543,623],[553,622],[575,622],[589,621],[601,621],[609,620],[623,618],[634,618],[647,618],[657,617],[668,617],[684,616],
    [555,636],[572,635],[580,634],[592,633],[604,633],[622,632],[637,631],[651,630],[670,630],[686,629],
    [621,610],[632,609],[643,608],[654,608],[665,607],[678,606]]){
    tree(x,z,13+rand()*6)
  }
  along(bankWalk,-4,8.3,(x,z)=>{if(rand()>.29)tree(x,z,7+rand()*9)})
  // The OS shows an open field below the city wall. The trees run around
  // the eastern boundary and curve west along the north edge of Broad Walk.
  along([[947,501],[950,530],[938,551],[887,569],[837,582],[770,594],[680,600]],0,8.35,(x,z)=>tree(x,z,11+rand()*10))
  // Trill Mill Stream. The cart track turns between the outbuildings
  // and the thatched barn (Insall pl. 2.8, OS 25-inch college sheet).
  barn(s)
  for(const [x,z] of [[531,678],[543,682],[546,699],[545,714],[526,720]])tree(x,z,10+rand()*5)
  // The industrial plots abut the western bank. Keep the willows on the
  // meadow side, clear of the schools approach and the landing.
  along(millStream,-6.2,14,(x,z)=>{if(z>699&&z<932&&Math.abs(z-771)>7)tree(x,z,9+rand()*8)})
  for(let i=0;i<53;i++)tree(1073+rand()*52,600+rand()*425,12+rand()*10)
  // Willows along the far bank, in broken groups with gaps for landings.
  along([[514,1038],[602,1111],[703,1199],[825,1280]],0,9,(x,z)=>{
    if(rand()>.24)tree(x,z+rand()*18,10+rand()*11)
  })
  along([[925,549],[880,561],[832,575],[768,587],[692,595]],0,10,(x,z)=>tree(x,z,8+rand()*8))
  for(const [x,z,h] of [[583,504,15],[590,519,13],[578,565,17],[599,557,12],[501,451,12],[530,461,14],[566,459,13]])tree(x,z,h)
  // Tapered reed clumps and rough grass follow the two low banks.
  along(millStream,-3.4,1.5,reeds)
  along([[446,923],[470,926],[494,943],[515,962],[540,978],[566,996],[589,1027],[606,1044],[694,1114],[744,1151]],0,1.1,reeds)
  along([[954,580],[934,621],[902,680],[908,715],[941,736],[958,760],[954,817],[971,865],[1008,953],[1047,1016]],0,1.15,reeds)
  function reeds(x,z){
    if(rand()<.36)return
    const size=.35+rand()*.52
    for(let j=0;j<13;j++){
      const u=x+rand()*1.44-.72,v=z+rand()*1.5-.75
      const h=size*(.45+rand()*.69)
      s.cyl(u,h*.36,v,.003,.047,h,['#737136','#75774a','#96904d','#625d36'][j%4],4,(rand()-.5)*.7,(rand()-.5)*.74)
    }
  }
  function railing(line,offset){
    let prev
    along(line,offset,3.2,(x,z)=>{
      s.cyl(x,.59,z,.032,.041,1.22,iron,6)
      if(prev)for(const y of [.4,.75,1.11])s.beam(prev[0],y,prev[1],x,y,z,.037,iron)
      prev=[x,z]
    })
  }
  railing([[575,638],[894,628],[888,675],[900,734],[939,792],[946,870],[1021,1000],[1020,1119],[872,1140],[797,1113],[610,1005],[601,922],[592,806],[582,699],[575,638]],0)
  const western=[[555,642],[511,646],[524,678],[545,686],[544,715],[528,720],[527,762],[510,821],[518,889],[512,934],[570,976],[584,981],[571,807],[555,638]]
  railing(western,0)
  // A few square metres of grazed pasture repeated with different
  // orientations. The taller tussocks collect beside the iron fences.
  const tufts=[],colors=[]
  function blade(x,z,h,w,c){
    const a=rand()*Math.PI,dx=w*Math.cos(a),dz=w*Math.sin(a)
    tufts.push(x-dx,-.025,z-dz,x+dx,-.025,z+dz,x+.42*h,h,z+.16*h)
    colors.push(c.r*.38,c.g*.38,c.b*.38,c.r*.56,c.g*.56,c.b*.56,c.r,c.g,c.b)
  }
  for(let i=0;i<62;i++){
    const x=rand()*4-2,z=rand()*4-2
    const grass=new T.Color(['#999449','#aaa253','#7a8343','#b1af65','#6d783c'][i%5])
    for(let j=0;j<6;j++)blade(x+rand()*.2,z+rand()*.2,.07+rand()*.19,.026,grass)
    if(i%9===0)blade(x+.13,z+.13,.29,.018,new T.Color('#ffda61'))
  }
  const grass=new T.BufferGeometry()
  grass.setAttribute('position',new T.Float32BufferAttribute(tufts,3))
  grass.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const up=new Float32Array(tufts.length)
  for(let i=1;i<up.length;i+=3)up[i]=1
  grass.setAttribute('normal',new T.BufferAttribute(up,3))
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const pose=new T.Object3D()
  const eastern=[[577,640],[890,638],[902,722],[931,791],[939,880],[1018,1012],[1010,1116],[869,1136],[802,1107],[614,982],[594,806]]
  function pasture(x,z){
    const paddock=x<565+.091*(z-638)?western:eastern
    let inside=false
    for(let i=0,j=paddock.length-1;i<paddock.length;j=i++){
      const [a,b]=paddock[i],[c,d]=paddock[j]
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
    }
    return inside
  }
  for(let x=504;x<1025;x+=64)for(let z=630;z<1135;z+=64){
    const patch=new T.InstancedMesh(grass,mat,256)
    patch.count=0
    for(let i=0;i<256;i++){
      const u=x+i%16*4+rand(),v=z+Math.floor(i/16)*4+rand()
      if(!pasture(u,v))continue
      pose.position.set(u,0,v)
      pose.rotation.y=rand()*Math.PI*2
      pose.scale.y=.49+rand()*.53+.21*Math.cos(u*.22+v*.17)
      pose.updateMatrix()
      patch.setMatrixAt(patch.count++,pose.matrix)
    }
    if(patch.count){
      patch.receiveShadow=true
      patch.computeBoundingSphere()
      patch.boundingSphere.radius+=10
      const lod=new T.LOD()
      lod.position.copy(patch.boundingSphere.center)
      patch.position.copy(lod.position).negate()
      lod.addLevel(patch,0)
      lod.addLevel(new T.Object3D(),112)
      s.add(lod)
    }
  }
  // Grazing shorthorns. Body, withers, dewlap, split leg and horn profiles.
  for(let i=0;i<22;i++){
    const x=625+rand()*195,z=701+rand()*228,a=rand()*6.28
    const hide=['#9d4f2f','#743721','#653a27','#e1d5b7'][i%4],pale='#d9c9ac'
    const P=(u,h,v)=>[x+u*Math.cos(a)+v*Math.sin(a),h,z-u*Math.sin(a)+v*Math.cos(a)]
    const ball=(u,h,v,w,H,d,c)=>s.ball(...P(u,h,v),w,H,d,c)
    function ell(u,h,v,w,H,d,c){
      for(let j=-1;j<=1;j++)ball(u+j*w*.45,h,v,d,H,d,c)
    }
    ell(0,1,0,1.24,.48,.42,hide)
    const grazing=i%4!==1,y=grazing?.5:1.31
    s.beam(...P(.54,1.21,0),...P(1.11,y,0),.42,hide)
    ball(1.12,y,0,.24,.28,.24,hide);ball(1.26,y-.216,0,.177,.124,.16,pale)
    for(const d of [-1,1]){
      s.beam(...P(1.12,y+.13,d*.17),...P(1.15,y+.25,d*.39),.05,pale)
      ball(1.24,y+.046,d*.18,.031,.031,.031,'#32241d')
      for(const u of [-.61,.63]){
        s.beam(...P(u,1,d*.21),...P(u-.07,.4,d*.22),.164,hide)
        s.beam(...P(u-.07,.4,d*.22),...P(u,.06,d*.22),.092,pale)
        ball(u,.06,d*.22,.087,.077,.073,'#453b30')
      }
    }
    s.beam(...P(-.93,1.24,0),...P(-1.05,.36,.21),.043,hide)
  }
}

// Early C19 thatched barn. OS footprint and the surviving ridge in EA
// DSM and Earth (534,701). West doors and braces are interpretive.
// Omit both recent end extensions (Purcell, Christ Church Visitor Centre).
function barn(ground){
  const b=placed(ground.level(537,700),537,700,Math.PI/2-.113,0)
  const {box,beam,block,gable}=b,oak='#5b412c',reed='#8a7455'
  box(0,1.26,0,25,4.36,7.77,'#9f8565')
  block(0,0,25,7.77)
  for(const e of [-1,1]){
    gable(e*12.35,3.44,0,.31,4.29,7.77,'#a18a69')
    box(0,5.54,e*2.01,25.88,.45,6.25,reed,0,0,e*.826)
    for(let j=0;j<9;j++){
      const t=j/9
      box(0,3.29+4.47*t,e*(4.33-t*4.1),25.91,.16,.23,j%2?'#756346':'#7d674f',0,0,e*.826)
    }
    box(0,.33,e*3.89,25,.83,.24,'#827463')
    for(let j=-6;j<=6;j++)box(j*2.02,1.96,e*3.9,.145,2.71,.138,oak)
    for(const y of [.9,3.09])box(0,y,e*3.89,25,.163,.19,oak)
    for(const u of [-7,0,7]){
      for(let j=-6;j<=6;j++)box(u+.226*j,1.54,e*3.99,.221,3.1,.13,j%2?oak:'#654d37')
      for(const k of [-1,1]){
        beam(u+1.38*k,.31,e*4.09,u,2.74,e*4.09,.104,'#947456')
        for(const y of [.31,2.74])box(u+.71*k,y,e*4.1,1.39,.128,.12,'#7a5a40')
      }
    }
  }
  box(0,7.83,0,26,.39,.64,'#776347')
}
