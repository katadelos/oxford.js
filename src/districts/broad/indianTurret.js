import {Color} from 'three'
import {face,pi,sides} from '../../architecture/range.js'
import {samples,loft,revolve} from '../../architecture/geometry/surfaces.js'
import {course} from '../../architecture/geometry/moulding.js'
import {column} from '../../architecture/classical/orders.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {carving,blade,flower,garland} from '../../architecture/ornament/relief.js'
import {scroll} from '../../architecture/ornament/heraldry.js'
import {beastHead,carvedFace,inscription} from '../../architecture/ornament/sculpture.js'
import {ash,stone,trim,honey,iron,lead,lip,cornice,arch} from './indianBays.js'

const {sin,cos}=Math
const bronze=reliefColour('#5b665b','brass'),gold=reliefColour('#bea153','brass')
const glass=new Color('#829191')

// Lower frieze. The two very different animal heads are linked by
// narrow ribbons and separate posies. Curl the ends back into the drum.
function elephant(g){
  g.oval(0,.009,.071,.204,.203,.143,16)
  for(const k of sides){
    g.oval(k*.192,0,.021,.115,.152,.061)
    g.tube(samples(11,t=>[k*(.143+.124*sin(t*pi)),.162-.266*t,.089]),.026)
    g.oval(k*.114,.012,.19,.047,.022,.025)
    g.child(0,0,0,1,0,.41).oval(k*.107,.005,.21,.018,.012,.011)
    g.tube([[k*.093,-.058,.142],[k*.124,-.143,.238],[k*.119,-.128,.337]],.027,{scale:t=>1-.919*t})
  }
  g.tube(samples(22,t=>[.04*sin(pi*t),-.036-.263*sin(t*2.311),.139+.112*t+.039*sin(pi*t)]),
    .082,{steps:10,scale:t=>1-.57*t})
  for(let i=0;i<6;i++)g.tube([[-.055,-.035*i,.216+.017*i],[.034,-.035*i,.239+.017*i],
    [.092,-.035*i,.215+.017*i]],.005)
  for(const k of sides)g.tube([[0,.183,.202],[.151*k,.221,.134],[.224*k,.084,.084]],.023)
  g.oval(0,.214,.174,.034,.061,.043)
}

function frieze(f,r){
  for(let i=0;i<5;i++){
    const a=.289-i*.551,p=face(face(f,0,0,a),0,r-.015)
    const g=carving(p,{y:4.895,colour:honey})
    if(i%2)beastHead(g.child(0,0,.018,.686))
    else elephant(g.child(0,0,.032,.939))
    for(const k of sides){
      scroll(g.child(.285*k,.103,-.024,.446,.71*k),{side:k})
      g.tube(samples(12,t=>[k*(.205+.342*t),.116-.051*t-.146*sin(pi*t),.031-.053*t*t]),.029)
      blade(g.child(.317*k,-.162,.026,.201,k*.412),{veins:false})
      flower(g.child(.479*k,-.086,.021,.157),5)
      flower(g.child(.509*k,-.158,.047,.099),6)
    }
  }
  // On the upper frieze the feet occur at the same stations as the
  // columns above them. The winged busts carry shallow hanging tablets.
  for(let i=0;i<4;i++){
    const a=pi/8-i*pi/4,p=face(face(f,0,0,a),0,r-.013)
    const g=carving(p,{y:12.093,colour:trim})
    carvedFace(g.child(0,.255,.096,.375))
    g.oval(0,-.01,.064,.239,.158,.156)
    for(const k of sides){
      for(let n=0;n<4;n++){
        const x=.166+n*.048
        blade(g.child(k*x,.054,.072,.314-.038*n,-k*(1.047+n*.405)),{veins:false})
      }
      for(let n=0;n<4;n++)g.oval(k*(.163-.039*n),.289+.033*n,.056,.053,.047,.054)
      scroll(g.child(.232*k,-.143,.024,.461,k*.631),{side:k})
    }
    g.block(0,-.501,.014,.126,.619,.071,.012)
    for(const y of [-.812,-.742,-.301])g.block(0,y,.023,y<-.8?.161:.205,.058,.127,.009)
    flower(g.child(0,-.693,.085,.087),6)
    if(i===3)continue
    const q=face(face(f,0,0,a-pi/8),0,r-.023)
    const swag=carving(q,{y:12.18,colour:honey,transform:([u,y,z])=>[(r+z)*sin(u/r),y,(r+z)*cos(u/r)-r]})
    for(let k=0;k<3;k++){
      swag.tube(samples(22,t=>[1.605*(t-.5),-.161-.612*sin(pi*t)-k*.051,.076+.055*sin(pi*t)]),.038-k*.004)
    }
    for(const k of sides)scroll(swag.child(k*.299,-.422,.058,.763,k*.219),{side:k})
    flower(swag.child(0,-.891,.128,.216),8)
    garland(q,{width:1.563,drop:.201,count:11,y:12.774,z:-.097,colour:honey})
  }
}

function drum(f,r){
  // Carry the curve down to the flags. A cylindrical instance reserves
  // its enclosing square in the paving survey. Cut the stone to the
  // batter of the plinth instead, with opposed chords for the walk.
  const foot=r+.064,half=pi/36
  for(let i=0;i<18;i++)f.obstacle(0,0,2*foot*cos(half),2*foot*sin(half),i*2*half)
  revolve(f,reliefColour(stone),[[-.433,r+.074],[.321,r+.052],[.335,r+.046],
    [.341,r+.033]],{steps:108,creases:[1,2],caps:true,range:1600})
  // Staggered bed joints. The mortar is recessed about 7 mm, so that
  // along Holywell the light catches the lower arris of each block.
  revolve(f,reliefColour(ash),[[.312,r-.012],[12.996,r-.012]],{steps:96,caps:true,range:3200})
  const rows=36,low=.352,pitch=(13.11-low)/rows,n=19
  const palette=['#d1b992','#d6be96','#d5bc94','#d4bd97','#d2b890'].map(c=>reliefColour(c,'ashlar'))
  for(let j=0;j<rows;j++)for(let i=-7;i<=2;i++){
    const offset=i-(j%2)/2,y=low+j*pitch
    const colour=palette[((11*j+i*7)%5+5)%5]
    const arc=samples(7,t=>(offset+t)*2*pi/n+.0011*(1-2*t))
    loft(f,colour,arc.map(a=>[[r-.039,y],[r-.006,y],[r,y+.006],[r,y+pitch-.01],
      [r-.006,y+pitch-.004],[r-.039,y+pitch-.004]].map(([d,v])=>[d*sin(a),v,d*cos(a)])),
      {closed:true,caps:true,smooth:false})
  }
  for(const [h,section] of [[.312,lip],[5.139,cornice],[12.849,cornice]]){
    revolve(f,trim,section.map(([d,v])=>[h+v,r+d]),{steps:96})
  }
  frieze(f,r)
}

function lantern(f){
  const R=1.719,w=2*R*Math.tan(pi/8),b=14.331,spring=15.592,r=.463
  for(let i=0;i<8;i++){
    const a=i*pi/4
    const p=face(face(f,0,0,a),0,R)
    // Bed course, projecting die under each pillar, and a broken
    // entablature. The roof rim follows all sixteen little returns.
    p.box(0,13.531,-.021,w+.04,1.103,.574,ash)
    p.box(0,13.61,.266,w-.368,.601,.064,stone)
    p.box(0,16.483,-.123,w+.064,.929,.415,stone)
    const path=[[-w/2-.194,0,.412],[-w/2+.293,0,.412],[-w/2+.293,0,.164],
      [w/2-.293,0,.164],[w/2-.293,0,.412],[w/2+.194,0,.412]]
    for(const [y,section] of [[12.984,cornice],[13.911,lip],[14.037,lip],[16.231,lip],[16.611,cornice],[16.841,lip]]){
      const d=y<14.1?.079:0
      course(p,trim,path.map(([u,,z])=>[u,y,z+d]),section)
    }
    for(const k of sides)p.box(k*(r+w/2)/2,15.108,-.13,w/2-r+.029,2.09,.281,ash)
    p.box(0,14.153,-.118,w,.375,.371,stone)
    const arc=arch(p,b,r,spring,0,-.254)
    const glassFace=glassFaces(p,640),z=-.167
    const mid=[0,spring,z]
    for(let j=1;j<arc.length;j++)glassFace(glass,mid,[...arc[j-1].slice(0,2),z],[...arc[j].slice(0,2),z])
    for(const k of sides){
      glassFace(glass,[k*r,b,z],[k*r,spring,z],mid,[0,b,z])
      p.box(k*r/2,14.957,z+.016,.007,1.26,.008,lead)
      p.box(k*(r-.013),14.952,z+.026,.029,1.26,.067,iron)
    }
    for(let j=1;j<6;j++)p.box(0,b+j*.204,z+.011,.916,.009,.009,lead)
    p.box(0,14.967,-.092,.102,1.307,.145,stone)
    p.box(0,spring,-.094,.923,.077,.137,stone)
    p.box(0,15.798,z+.014,.007,.462,.012,lead)
    p.box(0,15.796,z+.014,.816,.009,.012,lead)
    const q=face(f,0,0,a+pi/8)
    q.box(0,13.611,2.042,.582,.926,.618,ash)
    q.box(0,14.123,2.043,.603,.169,.596,stone)
    q.box(0,16.546,2.037,.551,.661,.543,ash)
    column(q,{z:2.043,y:14.207,height:2.028,radius:.164,order:'ionic',drums:3,colour:honey,trim})
  }
  f.cyl(0,13.292,0,1.808,2.11,.609,ash,8,0,0,pi/8)
  f.cyl(0,16.911,0,2.123,2.214,.148,stone,8,0,0,pi/8)
}

function vane(f){
  // Elephant weathercock, POX0030201. Keep air under the belly and
  // behind the lifted trunk when silhouetted against the sky.
  const alloy=material('iron','#515953')
  f.cyl(0,19.968,0,.029,.118,2.532,alloy,12)
  f.cyl(0,19.434,0,.064,.146,1.107,stone,12)
  f.ball(0,18.814,0,.167,.185,.167,alloy)
  for(const angle of [0,pi/2]){
    const p=face(f,0,0,angle),g=carving(p,{y:20.479,colour:bronze,range:640})
    p.box(0,20.592,0,1.152,.022,.026,alloy)
    for(const k of sides){
      scroll(g.child(.141*k,-.235,-.028,.594,k*.586),{side:k})
      g.tube([[0,.241,.016],[k*.244,.113,.016],[k*.188,-.174,.016],[k*.055,-.347,.016]],.018)
      const text=angle===0?(k===1?'S':'N'):(k===1?'E':'W')
      inscription(p,{text,x:k*.548,y:20.608,z:0,height:.182,colour:bronze,range:640})
    }
  }
  const g=carving(f,{y:21.162,z:-.018,colour:gold,range:800})
  g.slab([[-.324,0],[-.311,.034],[-.302,.148],[-.281,.246],[-.216,.304],[-.091,.33],
    [.075,.323],[.142,.286],[.193,.302],[.254,.281],[.291,.224],[.288,.147],[.24,.119],
    [.166,.119],[.14,.081],[.16,.012],[.091,.012],[.058,.107],[-.158,.106],[-.195,.042],[-.241,.004]],
    0,.037,.004)
  g.tube([[.269,.184,.019],[.329,.074,.021],[.397,.112,.022],[.421,.24,.02],[.383,.277,.02]],.032,
    {steps:9,scale:t=>1-.626*t})
  g.tube([[-.258,.254,.022],[-.352,.189,.022],[-.411,.058,.023]],.012)
  g.oval(.245,.233,.039,.013,.012,.008)
  g.oval(.153,.206,.042,.057,.063,.013)
  // Oxford History's side view makes the howdah clear, including
  // the strip of sky under its canopy.
  g.block(-.071,.331,.001,.179,.044,.029,.004)
  for(const k of sides)g.block(-.071+.067*k,.393,.002,.014,.095,.026)
  g.slab([[-.187,.438],[-.152,.465],[-.071,.496],[.017,.465],[.048,.438]],0,.036)
  g.oval(-.072,.509,.017,.014,.024,.018)
  g.block(0,-.018,0,.729,.033,.048)
}

export function turret(f,r){
  drum(f,r)
  lantern(f)
  const profile=[[16.949,1.861],[17.07,1.873],[17.143,1.774],[17.24,1.652],[17.437,1.539],
    [17.778,1.457],[17.924,1.396],[18.018,1.312],[18.064,1.183],[18.117,1.146],[18.254,1.09],
    [18.384,.958],[18.47,.752],[18.637,.286],[18.683,.083]]
  revolve(f,honey,profile,{steps:56,creases:[1,8],caps:true})
  for(const i of [1,8])revolve(f,trim,lip.map(([d,y])=>[profile[i][0]+y,profile[i][1]+d]),{steps:56})
  vane(f)
}
