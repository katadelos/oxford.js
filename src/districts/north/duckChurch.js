import {dryWall as boundary} from './duckWalls.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {face,pi,sides,pitch} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material,masonry} from '../../architecture/materials.js'
import {hoodMould} from '../../architecture/hood.js'
import {portals} from '../../architecture/portal.js'
import {archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {stoneGate} from './ducklington.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164',iron='#373633'
const wall=material('rubble',stone),dress=material('ashlar',trim)
const glass=material('glass','#39464c'),shade=material('paint','#29282a')

// OS SP3507, EA 1 m DSM/DTM near SP35908 07588. The north elevation
// follows Picture Oxon POX0087806 (undated), including the gabled
// porch, boarded outer door and the break in the hood string.
// POX0023549 (May 1939) shows the diagonal niche and gable. POX0164545
// (October 1904) and POX0191364 place the tower above the school and pond.
function fabric(f,id,width,depth,eaves){
  return building(f,{id:'ducklington/church-'+id,width,depth,eaves,base:-1,wall,
    period:'1913',source:'OS SP3507, NHLE 1183324, Picture Oxon POX0087806 and POX0023549',
    inferred:'Bay spacing, tracery details, porch dimensions and colours'})
}

function range(s,id,w,d,h,rise){
  const model=fabric(s,id,w,d,h)
  s.block(0,-d/2,w,d)
  s.box(0,(h-1)/2,-d/2,w-.32,h+1,d-.32,wall)
  if(rise)pitch(s,0,h,-d/2,w,d,rise,slab,stone)
  const fronts=[]
  for(const [name,x,z,a,width] of [['south',0,0,0,w],['east',w/2,-d/2,pi/2,d-.32],
    ['north',0,-d,pi,w],['west',-w/2,-d/2,-pi/2,d-.32]]){
    const f=model.elevation(name,face(s,x,z,a),{width,skin:true})
    f.course({y:.19,height:.85,depth:.18,material:wall})
    f.course({y:.65,height:.13,depth:.26,material:dress})
    fronts.push(f)
  }
  return fronts
}

function light(f,id,x,base,width,height,lights,rise,pattern,pane=glass){
  const kind=rise?(lights===1?'pointed':'tracery'):'square'
  f.opening({id,kind,x,y:base+height/2,width,height,lights,rise,pattern,bars:0,glass:pane,trim:dress})
}

// POX0023549: the two trefoiled lights turn inwards around a
// central leaf, with smaller returns to the outer arch. The lobes
// are schematic at the resolution of the surviving photograph.
const northHead={
  lightRise:.39,
  paths:sides.flatMap(k=>[
    [[0,0],[.02,.16],[.09,.28],[.23,.36],[.38,.38],[.5,.39]],
    [[.5,.39],[.475,.46],[.414,.51],[.306,.55],[.225,.61]],
    [[0,.78],[.015,.84],[.065,.89],[.12,.92]]
  ].map(path=>path.map(([x,y])=>[k*x,y]))),
  roundels:[[0,.61,.225,.176,4]]
}

function decorated(f,xs,w,n){
  const rise=w*.56,spring=5.3-rise
  for(const x of xs){
    light(f,'flowing-'+x,x,1.34,w,3.96,n,rise,n===2?northHead:undefined)
    hoodMould(f,{x,spring,radius:w/2+.115,rise:rise+.13,pointed:true,colour:trim})
  }
  f.course({y:spring,height:.135,depth:.205,material:dress})
}

function buttress(f,id){
  const p=fabric(f,'buttress-'+id,.79,.94,4.57)
  const front=p.elevation('niche',f,{skin:true,base:1.52})
  masonry(f,0,.29,-.47,.87,2.46,.99,stone)
  f.box(0,3.045,-.55,.79,3.05,.78,wall)
  f.box(0,1.58,-.42,.92,.14,1.11,trim,0,0,.21)
  light(front,'statue',0,1.92,.43,2.38,1,.29,undefined,material('paint','#786852'))
  f.box(0,1.94,.064,.55,.13,.25,trim)
  pitch(face(f,0,-.47,pi/2),0,4.57,0,.94,.79,.55,slab,stone)
  f.block(0,-.47,.87,.99)
}

function tower(f){
  const fronts=range(face(f,0,2.595),'tower',5.08,5.19,13.69)
  for(const y of [9.22,12.93,13.69])f.box(0,y,0,5.34,.17,5.45,trim)
  fronts.forEach((front,i)=>{
    for(let u=-1.5;u<=1.5;u++){
      front.box(u*1.49,14.01,-.107,.654,.596,.425,wall)
      front.box(u*1.49,14.36,-.107,.77,.114,.51,trim)
    }
    const x=i===0?-.72:0
    light(front,'belfry',x,10.14,1.14,1.89,2,.51,'y',shade)
    for(const k of sides){
      for(let j=0;j<7;j++)front.box(x+k*.277,10.24+j*.173,-.053,.412,.087,.114,slab,0,0,.37)
      for(let j=0;j<25;j++){
        const w=j%2?.53:.35
        front.box(k*((i%2?2.595:2.54)-w/2),(j+.5)*.506,.009,w,.493,.064,j%4?stone:honey)
      }
    }
  })
  light(fronts[3],'west',0,1.49,2.06,3.16,3,0)
  const [stair]=range(face(f,1.69,3.375),'turret',1.69,.78,11.15)
  for(const y of [3.88,7.39])light(stair,'slit-'+y,0,y-.44,.18,.88,1,0,undefined,shade)
  f.box(1.69,11.37,2.98,1.87,.17,1.38,slab,0,0,.75)
  const vane=face(f,-2.26,2.34)
  vane.cyl(0,15.06,0,.064,.235,1.39,honey,8)
  vane.cyl(0,16.06,0,.029,.047,1.47,iron,8)
  vane.ball(0,15.82,0,.092,.094,.091,'#b9904e')
  for(const a of [0,pi/2])vane.box(0,16.057,0,1.22,.047,.048,iron,a)
  vane.box(0,16.49,0,1.36,.053,.058,iron)
  for(const k of sides){
    vane.beam(.37,16.49+.132*k,0,.69,16.49,0,.072,iron)
    vane.beam(-.69,16.49+.156*k,0,-.38,16.49,0,.086,iron)
  }
}

// Close the spandrels to the same arch that defines the opening. The
// south porch has a low arched lintel rather than the north shaft order.
function porch(s,north,d){
  const h=north?3.2:2.69,r=north?.78:.82,spring=1.96,rise=north?1.04:.46
  const model=fabric(s,north?'north-porch':'south-porch',3.38,d,h)
  const f=model.elevation('entrance',s)
  f.block(0,-d/2,3.38,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,3.38,1.89,slab,stone)
  for(const j of sides){
    f.beam(j*1.76,h,.13,0,h+1.99,.13,.151,trim)
    f.box(j*(1.69+r)/2,(h-1)/2,-d/2,1.69-r,h+1,d,wall)
  }
  f.box(0,(h-1)/2,-(d+.2)/2,2*r,h+1,d-.2,wall)
  f.box(0,(h+spring+rise)/2,-.1,2*r,h-spring-rise,.2,wall)
  const quad=mouldings(f),paint=new T.Color(stone)
  const head=archPath(0,spring,r,rise,north,12)
  for(let i=1;i<head.length;i++){
    const [x,y]=head[i-1],[u,v]=head[i]
    quad(paint,[x,y,0],[u,v,0],[u,spring+rise,0],[x,spring+rise,0])
  }
  if(north){
    portals({stone:trim,trim:honey})(f,{id:'plank-door',width:2*r,height:spring+rise,spring})
    for(const j of sides){
      f.cyl(j*1.09,.99,.23,.102,.102,1.98,honey,9)
      for(const y of [.16,1.88,2])f.cyl(j*1.09,y,.23,.162,.187,.126,trim,9)
    }
    f.box(0,h+2.18,0,.135,.78,.16,trim)
    f.box(0,h+2.31,0,.54,.136,.16,trim)
  }else{
    f.part('plank-door',{kind:'entrance',x:0,y:(spring+rise)/2,width:2*r,height:spring+rise})
    hoodMould(f,{spring,radius:r+.1,rise:rise+.1,drop:2,thickness:.2,colour:trim})
    for(let j=-5;j<=5;j++){
      const top=spring+rise*Math.sqrt(1-(j/5.5)**2)
      f.box(j*2*r/11,top/2,-.106,2*r/11-.005,top,.149,material('wood','#56402c'))
    }
    for(const y of [.55,1.65])f.box(-.128,y,-.009,1.238,.085,.056,iron)
    f.ball(.542,1.02,.012,.059,.123,.066,iron)
  }
}

export function church(g){
  const f=site(0,0,-15106.35,-1089.85,.300)
  tower(f)
  range(face(f,10.29,3.17),'nave',15.5,6.34,6.11,2.93)
  const [south,east,north]=range(face(f,23.11,2.895),'chancel',10.14,5.79,5.26,2.76)
  light(east,'perpendicular',0,1.16,2.98,3.92,4,1.38,'panel')
  for(const x of [-3.32,0,3.32])light(north,'lancet-'+x,x,1.46,.68,2.84,1,.71)
  light(south,'plate',-3.17,1.34,1.86,3.15,3,.92,'geometric')
  for(const x of [-.79,3.54])light(south,'lancet-'+x,x,1.53,.64,2.7,1,.67)
  const depth=south.cut(1.47,1.06,1.07,2.12)
  south.part('priest-door',{kind:'entrance',x:1.47,y:1.06,width:1.07,height:2.12,leaf:'boarded',leafHeight:2.12,depth})
  south.box(1.47,1.06,-.087,1.07,2.12,.12,material('wood','#56402c'))
  hoodMould(south,{x:1.47,spring:2.16,radius:.605,drop:2.16,colour:trim})

  const [,ne,n,nw]=range(face(f,10.29,-3.17),'north-aisle',15.5,5.89,5.63,2.65)
  decorated(ne,[0],3.04,4)
  decorated(nw,[0],2.43,3)
  decorated(n,[-5.99,-2.53,5.62],1.63,2)
  for(const x of [-4.17,-.96,3.66])buttress(face(n,x,.91),x)
  for(const j of sides)buttress(face(n,j*8.24,.49,j*pi/4),j>0?'west':'east')
  porch(face(n,1.33,3.45),true,3.45)

  const [s,se,,sw]=range(face(f,10.29,7.96),'south-aisle',15.5,4.79,5.63,2.65)
  for(const end of [se,sw])light(end,'three-light',0,1.23,2.15,3.95,3,1.16,'intersecting')
  for(const x of [-6.51,6.63])light(s,'lancet-'+x,x,1.83,.48,2.27,1,.46)
  light(s,'cinquefoil',2.96,1.74,2.21,2.28,3,0)
  hoodMould(s,{x:2.96,spring:4.13,radius:1.24,drop:.39,colour:trim})
  porch(face(s,-1.34,3.69),false,3.69)
  churchyard(g,f)
}

// OS dotted walk to the southern wall. WODC pp.3–5, 7–8, nos.
// 18/80–87. Use the catalogue distances from the fabric for the
// listed monuments. Remaining stones, gate piers and growth inferred.
function churchyard(g,f){
  // The west entrance and bend around the tower are inferred from the approaches.
  const west=[[-15127.4,-1074],[-15116.6,-1091],[-15109.8,-1100.5],[-15102,-1111.3]]
  const east=[[-15100,-1111.5],[-15088,-1104],[-15079,-1096.5],[-15063.75,-1082],
    [-15078,-1070.4],[-15089.83,-1057.23],[-15099.99,-1047.18]]
  parcel([...west,...east],lawn)
  boundary([west[0],[-15117.5,-1089.6]])
  stoneGate(-15117.5,-1089.6,-15115.6,-1092.4)
  boundary([[-15115.6,-1092.4],west[2],[-15103.8,-1108.8]])
  stoneGate(-15103.8,-1108.8,...west[3])
  // OS SP3507: the Manor House forms the south-east boundary here.
  // Return the wall from the last pier to the back of the house.
  boundary([west[3],...east.slice(0,-1)])
  boundary([east.at(-1),[-15101.6,-1048.8]])
  stoneGate(-15101.6,-1048.8,-15104,-1051.2)
  boundary([[-15104,-1051.2],west[0]])
  path([f.point(8.96,-12.51),[-15095,-1100.5],[-15102.8,-1110.1],[-15105,-1112]],1.54)
  path([[-15119,-1093],west[1],[-15112,-1087],[-15109,-1082],
    [-15104,-1076],[-15102,-1074]],1.33)
  path([f.point(8.95,11.65),[-15102,-1074],[-15102.8,-1050],[-15107,-1045.8]],1.46)
  // C14 cross slab (NHLE 1052421) and six limestone chests. Ballow
  // and Kelly have panelled sides, the 1718/1731 chest reeded ends.
  const slab=site(0,0,...f.point(14.3,-10.42),.300)
  slab.box(0,.033,0,1.84,.146,.667,stone)
  slab.box(0,.119,0,1.48,.032,.092,trim)
  slab.box(-.44,.119,0,.089,.032,.47,trim)
  for(const [x,z,kind] of [[24.3,11.4,0],[21.7,8.95,0],[11.91,9.74,2],
    [3.62,13.69,1],[1.88,16.09,1],[3.29,26.14,0]]){
    const p=site(0,0,...f.point(x,z),.300)
    masonry(p,0,.476,0,1.76,.837,.814,stone)
    for(const y of [.157,.883])p.box(0,y,0,1.91,.121,.959,honey)
    for(const y of [.055,.991])p.box(0,y,0,2.01,.104,1.031,trim)
    if(kind)for(const k of sides){
      p.box(0,.521,.419*k,1.23,.57,.074,trim)
      p.box(0,.521,.443*k,1.11,.456,.049,stone)
      for(const j of sides){
        p.box(j*.756,.521,k*.419,.172,.604,.066,honey)
        if(kind===2)for(let i=-1;i<=1;i++)p.cyl(j*.756+i*.06,.521,k*.452,.031,.031,.612,trim,6)
      }
    }
    p.obstacle(0,0,2.01,1.03)
  }
  // Paired stones adjoining the path (NHLE 1052423), the second
  // dated 1696 beneath a scrolled pediment.
  for(const [x,z,high] of [[-15099.7,-1068.2,false],[-15099.7,-1067.1,true]]){
    const p=site(0,0,x,z,.300-pi/2)
    p.box(0,.434,0,.74,1.21,.164,stone)
    if(high){
      p.box(0,.555,.089,.581,.746,.056,honey)
      p.box(0,.555,.119,.502,.668,.033,stone)
      for(const k of sides)p.beam(k*.39,1.03,0,k*.132,1.249,0,.133,honey)
      p.ball(0,1.119,.043,.122,.163,.108,trim)
    }else p.cyl(0,1.016,0,.37,.37,.164,stone,14,0,pi/2)
    p.obstacle(0,0,.74,.18)
  }
  for(const [x,z,n] of [[-15119,-1080,5],[-15115,-1078,7],[-15098,-1074,5],
    [-15093,-1075,7],[-15088,-1072,4],[-15085,-1076,5],[-15079,-1077,4],[-15074,-1081,3]]){
    for(let i=0;i<n;i++){
      const p=site(0,0,x+.23*Math.sin(i+x),z+1.67*i,.300)
      const h=.76+.13*((i-z)%5),w=.296+.03*Math.cos(x+i)
      p.box(0,h/2-.14,0,.178,h+.28,2*w,honey)
      if(i%3)p.cyl(0,h,0,w,w,.176,honey,14,pi/2)
      else p.box(0,h,0,.203,.089,2*w+.095,trim)
      p.obstacle(0,0,.178,2*w)
    }
  }
  for(const [x,z,h] of [[-15112.4,-1096,7.41],[-15118,-1085,6.32],[-15114,-1072,5.76],
    [-15082,-1070,6.91],[-15077,-1091,5.41]])tree(g,x,z,h,0,true)
  broadleaf(g,-15108,-1069,5.55,true)
  broadleaf(g,-15067,-1082,8.15)
}
