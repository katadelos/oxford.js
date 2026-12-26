import * as T from 'three'
import {face,pi,sides,iron,gilt} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {carving} from '../../architecture/ornament/relief.js'
import {archPath} from '../../architecture/profiles.js'
import {retain} from '../../core/placement.js'
import {tomb,reredos,font} from './minsterChurchCarving.js'
import {ashlar,edge,weather,order,archHead} from './minsterChurchGothic.js'

const wood='#66422e',dark='#482e20',light='#875639',pale='#d9ceb6',green='#3b623d'

// Taunt POX0115995, Packer POX0194950 and A. Hamilton Thompson,
// Ground Plan of the English Parish Church (1911). Detached piers
// with small arches *diagonally* to the four re-entrant angles. Leave
// the shortcuts under these arches entirely open. The pier section,
// the short arch spans and the likenesses of the stops are inferred.
function head(f,i){
  const g=carving(f,{colour:ashlar,range:58}),dark=g.tint(weather)
  g.block(0,.161,-.075,.234,.092,.177,.018)
  g.oval(0,0,.039,.113,.158,.122,7)
  dark.oval(0,.078,.012,.134,.101,.125,7)
  for(const k of sides){
    dark.oval(k*.048,.017,.145,.028,.012,.015,5)
    dark.oval(k*.104,.004,.016,.034,.078,.063,5)
  }
  g.oval(0,-.004,.156,.024,.042,.036,5)
  dark.block(0,-.059,.141,.058,.012,.014)
  if(i===0)g.block(0,.123,-.048,.262,.069,.175,.022)
  if(i===1)dark.oval(0,-.101,.063,.081,.111,.068,6)
}

function rose(f,x,y,z,size){
  for(let j=0;j<6;j++)f.ball(x+size*.58*Math.cos(j*pi/3),y,z+size*.58*Math.sin(j*pi/3),
    size*.444,size*.337,size*.451,ashlar)
  f.ball(x,y-.17*size,z,size*.494,size*.439,size*.495,edge)
}

function vault(s,model){
  const r=1.191,h=3.854,rise=1.749,shaft=1.551,half=.36
  const core=face(s,-shaft-half,0,-pi/2)
  const crossing=model.elevation('crossing',core,{width:5.85,top:8.13})
  crossing.part('nave-arch',{kind:'passage',x:0,y:(h+rise)/2,width:2*r,height:h+rise})
  // The web follows the same circular section as the four orders.
  // Each diagonal rib springs from its own attached shaft.
  const shell=[],faces=[],n=16,curve=archPath(0,h,r,rise,true,12).slice(12)
  function height(x,z){
    const m=Math.min(Math.abs(x),Math.abs(z)),i=Math.max(1,curve.findIndex(([u])=>u>=m-1e-8))
    const [a,b]=curve[i-1],[u,v]=curve[i]
    return b+(v-b)*(m-a)/(u-a)+.36*(1-Math.max(Math.abs(x),Math.abs(z))/r)
  }
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const x=r*(2*i/n-1),z=r*(2*j/n-1),k=i*(n+1)+j
    shell.push(x,height(x,z)+.047,z)
    if(i*j)faces.push(k,k-n-1,k-1,k-1,k-n-1,k-n-2)
  }
  const web=new T.BufferGeometry()
  web.setAttribute('position',new T.Float32BufferAttribute(shell,3))
  web.setIndex(faces)
  web.computeVertexNormals()
  const mesh=new T.Mesh(web,new T.MeshLambertMaterial({color:'#c5b89f',side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  s.add(mesh)
  for(let j=0;j<4;j++){
    const arm=face(s,0,0,j*pi/2),p=face(arm,0,shaft+half)
    archHead(p,r,shaft+half,h,rise,8.23,2*half)
    const pier=face(arm,shaft,shaft)
    masonry(pier,0,h/2,0,.72,h,.72,ashlar,0,'ashlar')
    pier.obstacle(0,0,.977,.977)
    for(const [y,w,t] of [[.178,.977,.222],[.335,.928,.097],[.448,.817,.166],[3.73,.785,.11],[3.82,.854,.084]])
      pier.box(0,y,0,w,t,w,edge)
    for(const z of [.019,-.192,-.528,-.739]){
      for(const k of sides){
        p.cyl(k*r,h/2,z,.078,.096,h,pale,10)
        for(const y of [.391,.483,h-.131,h-.041])p.cyl(k*r,y,z,.116,.119,.083,edge,10)
      }
      order(p,0,h,r,rise,z,.151,pale)
    }
    const diagonal=face(arm,2.417,2.417,-pi/4)
    const side=face(diagonal,0,.248)
    archHead(side,.783,.805,h,1.019,8.246,.496)
    for(const k of sides){
      const label=face(diagonal,0,k*.248,k<0?pi:0)
      order(label,0,h,.778,1.019,.003,.118,edge)
      for(const q of sides){
        const i=(q>0?j:j+1)%4
        model.repeat(label,q*.772,h-.16,.011,['stop',i],g=>head(g,i))
      }
    }
    for(const k of [0,1])for(let i=1;i<curve.length;i++){
      const a=curve[i-1][0],b=curve[i][0]
      arm.beam(k*a,height(k*a,a)-.046,a,k*b,height(k*b,b)-.046,b,.109,edge)
    }
    rose(arm,0,height(0,r)-.052,r,.137)
  }
  rose(s,0,height(0,0)-.074,0,.246)
}

function pew(p,w){
  p.box(0,.498,0,w,.088,.355,wood)
  if(w>2.5)p.box(0,.275,0,.084,.484,.373,wood)
  p.box(0,.686,-.178,w,.637,.069,dark)
  p.box(0,1.029,-.17,w+.035,.073,.112,light)
  for(const k of sides){
    p.box(k*w/2,.529,0,.075,.976,.49,wood)
    p.ball(k*w/2,.997,-.141,.057,.157,.163,wood)
    p.box(k*w/2,1.15,-.184,.061,.24,.059,dark)
    for(const q of sides)p.beam(k*w/2,1.159,-.183,k*w/2,1.232,-.183+q*.083,.059,wood)
  }
}

// Pitch and number of pews inferred from the 126 places in Kelly's
// 1891 description. Keep the north-door cross passage open.
function seating(s){
  // Aisle and choir. Narrow green textile between the seats with
  // red tile borders around the tower piers (Salmon 1625149, 1630345).
  // Extent and colour before the later reordering are approximate.
  s.box(.02,.079,0,6.308,.023,5.938,'#914e36')
  for(let j=-10;j<=10;j++){
    s.box(.018,.092,j*.28,6.298,.006,.016,'#ae7757')
    s.box(.018+j*.293,.092,0,.015,.006,5.937,'#ae7757')
  }
  s.box(-.982,.099,0,22.896,.035,1.387,'#60703b')
  for(const k of sides)s.box(-.982,.118,k*.635,22.897,.006,.032,'#9c995e')
  for(const k of sides){
    const start=-10.567,n=6
    for(let i=0;i<n;i++)pew(face(s,start+i*.81,k*1.782,pi/2),1.917)
    s.obstacle(start+(n-1)*.405,k*1.782,(n-1)*.81+.5,1.995)
    pew(face(s,6.58,k*2.113,k>0?pi:0),5.408)
    s.obstacle(6.58,k*2.113,5.49,.55)
    s.box(6.58,.467,k*1.308,5.466,.821,.086,wood)
    s.box(6.58,.915,k*1.299,5.54,.098,.316,light,0,0,-k*.27)
    for(let i=0;i<10;i++){
      const x=4.112+i*.55
      s.box(x,.503,k*1.251,.073,.757,.085,light)
      s.box(x+.21,.517,k*1.249,.304,.503,.049,dark)
    }
    s.obstacle(6.58,k*1.308,5.47,.211)
  }
  for(const z of [-6.724,-5.761,-4.804]){
    pew(face(s,0,z,0),3.582)
    s.obstacle(0,z,3.62,.53)
  }
  font(s)
  // Stone pulpit beside the north respond of the chancel arch.
  const p=face(s,2.56,-1.274)
  for(const [y,r,h] of [[.184,.741,.228],[.612,.61,.64],[.945,.72,.106],[1.436,.66,.883],[1.888,.731,.136]])
    p.cyl(0,y,0,r,r,h,pale,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const f=face(p,0,0,j*pi/4)
    for(const k of sides)f.box(k*.176,1.424,.617,.051,.757,.073,ashlar)
    f.box(0,1.402,.614,.248,.39,.028,weather)
    order(f,0,1.58,.14,.142,.641,.047,ashlar,4)
  }
  p.obstacle(0,0,1.281,1.281)
}

// Geograph 3687803/3687828. Five sculptural bays on Pearson's 1876
// Caen stone reredos. Figure relief and textile colours indicative.
function sanctuary(s){
  const f=retain(face(s,14.284,0,-pi/2),'minster-sanctuary')
  f.box(0,.163,1.925,5.816,.18,3.849,'#8c5540')
  f.box(0,.265,1.86,2.86,.038,3.72,'#617344')
  f.box(0,.779,.974,2.878,1.037,.931,green)
  f.box(0,1.295,.971,2.963,.054,.998,'#ede2cb')
  f.obstacle(0,.966,2.941,.994)
  f.box(0,.773,1.449,.052,.64,.027,gilt)
  f.box(0,.882,1.449,.421,.049,.028,gilt)
  for(const k of sides){
    f.cyl(k*1.062,1.568,1.008,.043,.074,.495,gilt,9)
    f.cyl(k*1.062,1.968,1.008,.031,.031,.313,pale,8)
    f.box(k*1.625,1.063,3.603,2.41,.075,.106,wood)
    for(const x of [.534,1.788,2.738])f.box(x*k,.646,3.603,.04,.84,.057,iron)
    f.obstacle(k*1.625,3.603,2.41,.106)
  }
  f.box(0,.786,.119,4.319,1.075,.239,ashlar)
  reredos(f)
  // The sedilia are beneath the south sanctuary window. A raised
  // board and bossed ribs cover only the altar bay (NHLE 1053434).
  f.box(2.632,.421,1.994,.558,.362,2.183,ashlar)
  f.box(2.628,.617,1.994,.606,.095,2.216,pale)
  f.obstacle(2.632,1.994,.604,2.211)
  for(const k of sides){
    f.box(k*1.43,7.31,1.698,4.14,.105,3.37,wood,0,k*-.814)
    for(const z of [.273,1.315,2.345,3.378]){
      f.beam(0,8.823,z,k*2.886,5.663,z,.128,dark)
      for(const a of [.91,1.884])rose(f,k*a,8.735-1.095*a,z,.134)
    }
    for(const a of [.91,1.884])f.box(k*a,8.846-1.095*a,1.84,.107,.102,3.29,light,0,k*-.814)
  }
  // Pipe case against the north wall.
  f.box(-2.527,1.272,6.062,.734,2.327,2.536,dark)
  f.box(-2.527,3.501,6.062,.942,2.249,2.741,wood)
  f.obstacle(-2.527,6.062,.897,2.738)
  for(let i=-8;i<=8;i++){
    const h=1.484+.647*Math.abs(i/8)
    f.cyl(-2.031,2.465+h/2,6.062+.146*i,.061,.061,h,'#9b9787',8)
  }
}

export function fittings(s,model){
  const interior=retain(s,'minster-kenelm')
  vault(interior,model)
  seating(interior)
  sanctuary(interior)
  tomb(s,model)
}
