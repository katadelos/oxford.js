import * as T from 'three'
import {face,pi,sides,iron,gilt} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {ashlar,edge,weather,order,archHead} from './minsterChurchGothic.js'

const wood='#66422e',dark='#482e20',light='#875639',pale='#d9ceb6',green='#3b623d'

// NHLE 1053434 and John Salmon, Geograph 1625149, 1626942, 1630345.
// Four moulded orders on bundled shafts. The web is divided on the
// diagonal ribs and rises to the central rose. The exact rib profile
// and the sight lines of the small squints are reconstructed.
function vault(s){
  const r=1.942,h=3.946,rise=2.22
  const shell=[],faces=[],n=16
  const height=(x,z)=>h+rise*Math.sqrt(Math.max(0,1-Math.min(Math.abs(x),Math.abs(z))/r))+
    .38*(1-Math.max(Math.abs(x),Math.abs(z))/r)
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
    const arm=face(s,0,0,j*pi/2),p=face(arm,0,3.188)
    archHead(p,r,3.182,h,rise,8.38,1.255)
    for(const k of sides){
      masonry(p,k*2.59,h/2,-.628,1.274,h,1.253,ashlar,0,'ashlar')
      p.obstacle(k*2.59,-.628,1.274,1.253)
      for(const y of [.152,.349,3.812,3.93])p.box(k*2.551,y,-.618,1.403,.145,1.381,edge)
    }
    for(const z of [.031,-.186,-1.067,-1.289]){
      for(const k of sides){
        p.cyl(k*r,h/2,z,.112,.142,h,pale,12)
        for(const y of [.32,.438,h-.188,h-.048])p.cyl(k*r,y,z,.174,.168,.113,edge,12)
      }
      order(p,0,h,r,rise,z,.207,pale,10)
    }
    for(const k of [0,1])for(let i=0;i<10;i++){
      const a=r*(1-(i/10)**2),b=r*(1-((i+1)/10)**2)
      arm.beam(k*a,height(k*a,a)-.053,a,k*b,height(k*b,b)-.053,b,.137,edge)
    }
    arm.ball(0,height(0,r)-.063,r,.154,.137,.155,weather)
    if(j===1)for(const k of sides){
      p.box(k*2.586,1.794,.02,.344,1.39,.042,'#625841')
      order(p,k*2.586,2.474,.177,.184,.037,.068,weather,5)
      p.box(k*2.586,1.105,.092,.559,.125,.24,pale)
    }
  }
  for(let i=0;i<8;i++)s.ball(.172*Math.sin(i*pi/4),6.454,.172*Math.cos(i*pi/4),.129,.108,.129,ashlar)
  s.ball(0,6.381,0,.137,.15,.137,weather)
}

function pew(p,w){
  p.box(0,.498,0,w,.088,.355,wood)
  p.box(0,.686,-.178,w,.637,.069,dark)
  p.box(0,1.029,-.17,w+.035,.073,.112,light)
  for(const k of sides){
    p.box(k*w/2,.545,0,.075,.944,.49,wood)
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
    const n=k>0?9:6
    for(let i=0;i<n;i++)pew(face(s,-11.082+i*.83,k*1.782,pi/2),1.917)
    s.obstacle(-11.082+(n-1)*.415,k*1.782,(n-1)*.83+.5,1.995)
    pew(face(s,6.58,k*2.113,k>0?pi:0),5.408)
    s.obstacle(6.58,k*2.113,5.49,.55)
    s.box(6.58,.498,k*1.308,5.466,.759,.086,wood)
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
  // Octagonal bowl and traceried stem just inside the west end.
  const font=face(s,-11.789,-1.71)
  for(const [y,r,R,h] of [[.19,.71,.76,.232],[.372,.546,.608,.144],[.601,.322,.353,.42],
    [.845,.575,.312,.21],[1.064,.575,.575,.293],[1.245,.596,.592,.093]])
    font.cyl(0,y,0,r,R,h,ashlar,8,0,0,pi/8)
  font.cyl(0,1.294,0,.443,.443,.013,weather,16)
  for(let i=0;i<8;i++){
    const f=face(font,0,0,i*pi/4)
    for(const k of sides){
      f.cyl(k*.066,1.077,.54,.059,.059,.018,weather,8,0,pi/2)
      f.cyl(0,1.077+k*.066,.54,.057,.057,.018,weather,8,0,pi/2)
    }
    f.box(.109,.618,.317,.044,.386,.06,edge)
  }
  font.obstacle(0,0,1.358,1.375)
  // Stone pulpit beside the north respond of the chancel arch.
  const p=face(s,1.188,-1.474)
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
  const f=face(s,14.284,0,-pi/2)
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
  f.box(0,1.579,.13,4.379,1.36,.207,ashlar)
  f.box(0,2.289,.214,4.531,.133,.375,edge)
  for(let j=-2;j<=2;j++){
    const x=j*.834
    f.box(x,1.813,.249,.694,.801,.061,weather)
    f.box(x-.419,1.792,.284,.097,.961,.139,pale)
    order(f,x,2.008,.34,.254,.308,.075,pale,5)
    for(const k of sides){
      f.cyl(x+k*.128,1.722,.346,.074,.124,.475,pale,8)
      f.ball(x+k*.128,2.009,.342,.071,.089,.089,edge)
    }
  }
  // Pipe case against the north wall.
  f.box(2.527,1.272,6.062,.734,2.327,2.536,dark)
  f.box(2.527,3.501,6.062,.942,2.249,2.741,wood)
  f.obstacle(2.527,6.062,.897,2.738)
  for(let i=-8;i<=8;i++){
    const h=1.484+.647*Math.abs(i/8)
    f.cyl(2.031,2.465+h/2,6.062+.146*i,.061,.061,h,'#9b9787',8)
  }
}

// South transept, Geograph 3688584 and Church Monuments Society,
// The Lovell Tomb (2010). The deceased is probably William, 7th
// Baron Lovell. The shields stand for the coloured armorial panels.
function tomb(s){
  const f=face(s,.032,5.851)
  f.box(0,.177,0,2.872,.214,1.386,weather)
  f.box(0,.607,0,2.643,.847,1.166,pale)
  f.box(0,1.046,0,2.773,.139,1.291,ashlar)
  f.box(0,1.142,0,2.836,.093,1.36,edge)
  f.obstacle(0,0,2.917,1.411)
  for(const k of sides){
    const panel=face(f,0,k*.59,k<0?pi:0)
    for(let i=-3;i<=3;i++){
      const x=i*.356
      panel.box(x,.612,.007,.284,.527,.039,ashlar)
      order(panel,x,.777,.153,.14,.043,.044,edge,4)
      panel.box(x-.17,.612,.036,.041,.688,.072,edge)
      if(i%2){
        panel.box(x,.644,.065,.197,.206,.023,i===1?'#914130':'#3b486b')
        panel.box(x,.644,.085,.029,.185,.018,gilt)
        panel.box(x,.652,.086,.188,.033,.018,gilt)
      }else{
        panel.cyl(x,.572,.085,.059,.097,.321,pale,7)
        panel.ball(x,.79,.084,.051,.072,.057,edge)
      }
    }
  }
  f.ball(-1.044,1.278,0,.252,.137,.257,ashlar)
  f.ball(-.966,1.441,0,.171,.143,.134,pale)
  f.ball(-.532,1.349,0,.341,.17,.259,pale)
  f.ball(-.142,1.32,0,.203,.137,.225,ashlar)
  for(const k of sides){
    f.ball(.27,1.318,k*.124,.391,.124,.115,pale)
    f.ball(.775,1.317,k*.121,.311,.091,.092,pale)
    f.ball(1.046,1.38,k*.121,.091,.162,.072,pale)
    f.beam(-.744,1.363,k*.223,-.434,1.351,k*.245,.121,ashlar)
    f.beam(-.434,1.351,k*.245,-.638,1.604,k*.044,.118,pale)
    f.ball(-.66,1.627,k*.039,.104,.062,.047,pale)
  }
  f.beam(-.277,1.373,-.276,.904,1.258,-.32,.068,ashlar)
  f.ball(1.197,1.274,0,.126,.136,.229,ashlar)
  f.ball(1.216,1.372,-.158,.119,.117,.116,weather)
}

export function fittings(s){
  vault(s)
  seating(s)
  sanctuary(s)
  tomb(s)
}
