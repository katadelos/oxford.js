import {placed,retain} from '../core/placement.js'
import {bearing,bedBlock,attach} from '../architecture/geometry/bearings.js'
import {figureRelief,posedStatue,seatedStatue} from '../architecture/ornament/figureRelief.js'
import {blade,carving} from '../architecture/ornament/relief.js'
import {samples,revolve} from '../architecture/geometry/surfaces.js'
import {Color} from 'three'

// W. G. Nicholl, 1845–46. POX0110097 (1885), St Giles from the south,
// and H. W. Taunt, 1920, POX0110075 / CC50/00337, looking west.
// Left to right, Oxford History, Inscriptions, Taylorian Building. The
// transcription gives only two French authors. Line breaks and the depth
// of the engraving are unknown. Read the light dress and dark shoulders
// in Street View SinPW57DrUge1rbw7SMtjA (March 2026) as weathered stone,
// not two materials. Use the same pale stone throughout in 1898.
// The outer figures carry the tall attributes. Italy's raised flared head,
// Spain's slender pointed staff, Germany's hand at her cheek and raised
// knee survive in that view. The forms beside the hips, France's bundle,
// hair and reverse of the mantles are interpreted.
const carvingStone='#e6d9bc',plinth='#d5c3a1',pi=Math.PI
const languages=[
  {name:'italian',inscription:'DANTE   GUICCIARDINI   TASSO',look:-.39,yaw:-.075,
    hands:[[-.594,1.473,.183],[.218,.849,.157]],step:.067,hem:.235,gather:.117,shift:.036},
  {name:'french',inscription:'MOLIÈRE   MONTESQUIEU',look:.208,yaw:.12,
    hands:[[-.207,.859,.213],[.178,1.014,.161]],step:-.03,hem:.46,gather:-.133,shift:-.047},
  {name:'german',inscription:'GOETHE   HERDER   SCHILLER',look:.114,yaw:.092,
    hands:[[-.038,1.511,.124],[-.127,1.123,.304]],step:.204,hem:.251,gather:.176,shift:-.022},
  {name:'spanish',inscription:'CALDERÓN   CERVANTES   MARIANA',look:.338,yaw:.184,
    hands:[[-.253,.737,.063],[.514,1.421,.171]],step:.113,hem:.225,gather:.162,shift:-.036}
]

function himation({step,hem,gather,shift},i){
  return ({joint,loft,oval,surface})=>{
    joint(0,.93)
    // Fine pleats keep their vertical fall down to the plinth. Only
    // Germany steps up far enough to lift the fold clear of the shin.
    loft([[0,.231,.182],[.027,.243,.18],[.24,.214,.17],[.504,.201,.163],
      [.718,.201,.141],[.91,.179,.142],[1.04,.143,.119],[1.202,.192,.146],
      [1.33,.219,.123],[1.399,.173,.093],[1.467,.064,.063,.014]],'white',81,(p,a,j)=>{
      const knee=Math.exp(-((p[1]-.5)**2)/.096)*Math.max(0,Math.cos(a-.54))
      const fold=.022*Math.cos(9*a+.12*j)*(1-.047*j)
      p[0]+=fold*Math.sin(a)
      p[2]+=Math.abs(step)*knee+.021*Math.sin(a)*j/10+fold*Math.cos(a)
    })
    joint(0,1)
    loft([[0,.209,.169],[0,.249,.209],[.06,.224,.193],[.21,.227,.194],[.31,.241,.211],
      [.53,.217,.178],[.6,.224,.203],[.793,.205,.166],[.88,.211,.18],[1,.155,.126]],'white',78,(p,a,j)=>{
      const t=p[1],v=Math.max(0,Math.cos(a-.61)),s=Math.sin(a)
      const fold=.013*Math.sin((8+i)*a+.27*j)+.019*Math.sin(2.21*j-1.7*a)
      p[1]=hem+t*(1.134-hem)+(1-t)*(.081+gather*s-.108*Math.cos(a))
      p[0]+=fold*s-shift*.6*t
      p[2]+=fold*Math.cos(a)+v*Math.abs(step)*(1-t*t)
    })
    // The two free panels hang from different shoulders.
    const k=i===0||i===2?-1:1
    joint(0,.85)
    loft([[.137,.064,.084,-.098],[.154,.091,.13,-.092],[.46,.071,.136,-.103],
      [.832,.096,.135,-.067],[1.12,.065,.129,-.021],[1.331,.068,.078],[1.392,.047,.049]],
      'white',40,(p,a,j)=>{
        p[0]+=k*(.221-.047*j/6)+.022*Math.sin(4*a+.38*j)
        p[1]+=.075*Math.cos(a)*(1-j/6)
      })
    joint(0,1)
    surface(16,9,(u,v)=>{
      const a=(u-.5)*pi,x=k*.208*Math.sin(a),d=Math.cos(a)
      return [x,1.343-v*.251-.114*(1-u)-.061*d,
        (.125+.067*Math.sin(pi*v)+.016*Math.cos(5*pi*v-2*a))*d,'white']
    })
    for(const j of [-1,1])oval('white',j*.191,1.312,.014,.067,.082,.098,20,10)
    oval('white',k*.164,1.361,.087,.045,.041,.037)
    joint(3,.92)
    for(let j=0;j<8;j++){
      const a=(j-3.5)*.501
      oval('white',.091*Math.sin(a),1.684-.053*Math.abs(a),.083*Math.cos(a),
        .038,.046,.033,12,9)
    }
    oval('white',0,1.613,-.096,.105,.098,.082,16,9)
  }
}

export function language(f,seat,i){
  const l=languages[i],id=l.name,g=retain(f,id,380)
  const cap=bearing({...seat,id:id+'-die'})
  const plate=bedBlock(g,cap,{id:id+'-plinth',width:1.24,depth:1.18,height:.184},plinth)
  g.sign(l.inscription,seat.x,seat.y+.092,seat.z+.598,1.192,.134,plinth,'#8f7e64')
  const bed=bedBlock(g,plate,{id:id+'-socle',width:1.151,depth:1.065,height:.083},carvingStone)
  const foot=attach(bed,{id,height:2.49,width:.82,depth:.713,yaw:l.yaw})
  const h=placed(g,foot.x,foot.z,0,foot.y)
  const statue=posedStatue(h,{x:0,y:0,z:0,height:foot.height,lady:true,yaw:l.yaw,
    stance:{shift:l.shift,bend:i===2?.058:-.018},look:l.look,bow:i===2?.124:0,
    hands:l.hands,colour:carvingStone,dress:himation(l,i),range:380})
  const [a,b]=statue.hands
  const stone=carving(h,{colour:carvingStone,range:380})
  const brow=statue.onHead
  // The three open headbands and the high pointed crest over Spain
  // are read in silhouette in Taunt. The number of leaves is uncertain.
  const radius=i===3?.101:.109
  const circlet=(d,y)=>samples(16,t=>brow([d*Math.cos(tau*t),y,d*Math.sin(tau*t)]),true)
  stone.skin([circlet(.097,1.649),circlet(radius,1.705)],true,true,true)
  const points=[5,7,4,5][i]
  for(let j=0;j<points;j++){
    const angle=pi*(j/(points-1)-.5)
    const point=(a,y,r)=>brow([r*Math.sin(a),y,r*Math.cos(a)])
    stone.skin([[1.695,.302],[i===3?1.791:1.751,i===0?.24:.056]].map(([y,w])=>
      [[-w,radius],[w,radius],[w,radius-.028],[-w,radius-.028]].map(([da,r])=>point(angle+da,y,r))
    ),true,false,true)
  }
  if(i===0||i===3){
    const k=i===0?-1:1
    const folds=samples(7,t=>samples(8,u=>{
      const v=.119+u*(.279-.098*t)
      return statue.onPanel([k*v,1.355-.1*u-t*(.318+.141*u)+.027*Math.sin(4*pi*u),
        .018+u*.093+.059*Math.cos(5*pi*u+t)],true)
    }))
    stone.skin(folds)
    stone.tube(folds.at(-1),.017,{steps:5})
  }
  if(i===0){
    const [x,y,z]=a
    stone.tube([[x+.026,y-.234,z-.025],a,[x-.07,y+.214,z+.023]],.036,{steps:7})
    stone.oval(x-.055,y+.185,z,.078,.041,.073)
    stone.oval(x-.081,y+.252,z,.077,.084,.072)
  }else if(i===1){
    const [x,y,z]=b
    stone.tube([[x-.129,y+.093,z],[x+.043,y-.032,z],[x+.093,y-.16,z-.04]],.071,{steps:7,caps:true})
    const [u,v,d]=a
    stone.skin(samples(5,t=>samples(7,j=>[u-.091+j*.172+.056*t,v+.031-.391*t+.078*j,
      d+.077*Math.sin(5*pi*j+.55*t)-.124*t])))
  }else if(i===2){
    h.box(.309,.549,-.046,.223,1.098,.34,plinth)
    h.box(.309,1.109,-.046,.303,.082,.417,carvingStone)
    // The cloak comes over the near shoulder and down across the
    // supporting forearm. Leave the hand clear under the opposite elbow.
    stone.skin(samples(8,t=>samples(8,u=>statue.onPanel([
      .197+.093*Math.sin(pi*t)-u*(.056+.209*t),
      1.385-.325*t+.057*u-.102*u*u,
      .116+.101*u+.047*Math.sin(4*pi*t+u)+.073*t],true))))
  }else{
    const [x,y,z]=b
    const brass=stone.tint('#72745d')
    brass.tube([[.525,0,.117],b,[x+.034,y+.334,z]],.021,{steps:6})
    brass.oval(x+.034,y+.352,z,.046,.113,.043)
    h.box(-.397,.561,-.036,.205,1.122,.349,plinth)
    h.box(-.397,1.114,-.036,.252,.086,.397,carvingStone)
  }
}

// Ashmolean, Ancient Greece around the Museum, p.1. The identifying
// feature in the pediment is the way the two winged torsos grow out of
// the acanthus. See also Gunnis, Nicholl no. 35 and the close photograph
// Geograph 8035834 (details only). Scale from the cornice and shield.
const band='#efe1c8',sides=[-1,1],tau=2*pi
function arms(g){
  const centre=g.child(0,.643,0)
  centre.oval(0,0,.049,.494,.55,.18,28)
  const ring=samples(32,t=>[.483*Math.sin(tau*t),.531*Math.cos(tau*t),.193],true)
  centre.tube(ring,.061,{loop:true})
  for(let i=0;i<32;i++){
    const [x,y]=ring[i]
    centre.child(x,y,.208,1,-i*tau/32).oval(.035,0,0,.082,.045,.047,6)
  }
  for(const k of sides){
    const page=centre.child(k*.112,.034,.188,1,k*.066)
    page.block(0,0,0,.223,.243,.071,.012)
    page.block(0,.005,.059,.198,.23,.023,.007)
    for(let j=-1;j<=1;j++)page.block(0,.055*j,.082,.151,.009,.008)
    g.tube([[0,.096,.164],[k*.192,.06,.219],[k*.349,.156,.171],[k*.234,.181,.152],[0,.096,.221]],.038)
  }
  for(const [x,y] of [[-.156,.248],[.156,.248],[0,-.254]]){
    const coronet=centre.child(x,y,.174)
    coronet.slab([[-.091,-.046],[.091,-.046],[.107,.057],[.054,.005],[0,.084],
      [-.047,.006],[-.108,.056]],0,.083,.008)
    coronet.block(0,-.046,.066,.179,.024,.023)
  }
  // Six outspread staves behind the arms, framed in a scalloped arch.
  for(const k of sides)for(let i=0;i<3;i++){
    const end=[k*(.225+.149*i),1.574-.142*i,.083]
    g.tube([[0,1.091,.094],end],.038)
    g.oval(...end,.059,.063,.046,7)
  }
  const arch=samples(16,t=>[.89*Math.cos(t*pi),.853+.994*Math.sin(t*pi),.047])
  g.tube(arch,.051)
  for(const p of arch)g.oval(...p,.064,.062,.064,7)
  g.tube([[0,1.115,.122],[0,1.737,.105]],.041)
  for(const k of sides)g.oval(k*.077,1.71,.106,.086,.047,.052,7)
}

// The near torch cuts across the feathers, the farther arm rests
// against the shield's upper rim.
function genius(f,g,k){
  const pose=[[-.262,.89,.21],[.68,1.426,.151]]
  const person=figureRelief(f,{x:.916*k,y:1.26,z:.198,scale:1.033,
    look:-k*.587,yaw:-k*.211,hands:k===-1?pose:pose.toReversed().map(([x,y,z])=>[-x,y,z]),
    compression:.71,colour:band,range:380,bed:.004,
    dress({joint,loft}){
      joint(0,1)
      loft([[.42,.247,.192],[.61,.191,.156],[.775,.164,.137],[1.037,.139,.116],
        [1.249,.18,.132],[1.331,.202,.129],[1.409,.116,.085],[1.463,.068,.064,.011]],
        'white',36)
    }})
  const grip=person.hands[k<0?0:1]
  const tip=[k*1.642,1.072,.274]
  g.tube([[k*1.051,.238,.18],grip,tip],.032,{steps:6})
  const torch=g.child(...tip,1,-k*.567)
  torch.oval(0,.022,0,.078,.066,.064)
  torch.oval(0,.113,-.01,.055,.122,.053)
  // Two ranks of feathers, one wing turning behind the neck.
  for(const side of sides){
    const x=.927*k,dx=side*k
    const span=side===1?.479:.204,drop=side===1?.62:.31
    const wing=(u,t)=>[x+dx*(.095+t*(span+.193*u)+.058*Math.sin(pi*t)),
      1.128-.197*u+.19*Math.sin(pi*t)+.052*t-drop*t*u,.175-.082*u-.047*t]
    g.skin(samples(5,t=>samples(8,u=>wing(u,t))))
    for(let j=0;j<8;j++){
      const path=samples(7,t=>wing(j/7,t))
      g.tube(path,.037,{steps:4,scale:t=>.43+.643*Math.sin(t*pi)})
    }
  }
  for(let j=-2;j<=2;j++)
    blade(g.child(.925*k,.062,.32,.372+.054*Math.abs(j),.508*j),{lobes:2,curl:-.057,width:.665,veins:false})
}

function foliage(g,k){
  const edge=g.child(0,0,.014)
  const curve=(x,y,r,w)=>{
    const path=samples(25,t=>{
      const a=pi*(2.83*t-.527),s=r*(1-.91*t)
      return [k*(x+s*Math.cos(a)),y+s*Math.sin(a),.053+.034*Math.sin(pi*t)]
    })
    edge.tube(path,w,{scale:t=>1-.576*t})
  }
  curve(1.873,1.022,.227,.055)
  curve(2.788,.482,.39,.078)
  curve(3.854,.457,.398,.067)
  curve(4.833,.217,.214,.049)
  edge.tube([[k*.819,.194,.15],[k*1.18,.102,.14],[k*1.451,.074,.146],[k*1.836,.146,.144],
    [k*2.01,.24,.141],[k*2.147,.526,.122],[k*2.39,.701,.085],[k*2.711,.766,.071],
    [k*3.022,.715,.071],[k*3.299,.432,.075],
    [k*3.54,.13,.079],[k*4.344,.138,.086],[k*5.46,.07,.039]],.082,{scale:t=>1-.72*t})
  for(const [x,y,s,a] of [[.636,.08,.572,-.595],[.872,.034,.595,-1.03],
    [1.296,.032,.693,-1.379],[1.568,.113,.933,-.638],[2.046,.213,.629,-.203],
    [2.816,.117,.637,-.95],[3.43,.131,.56,-.113],[4.198,.109,.691,-1.403]]){
    blade(edge.child(k*x,y,.085,s,k*a),{width:.437,curl:.127,lobes:3,veins:false})
    blade(edge.child(k*x,y,.063,s*.8,k*(a+.421)),{width:.451,curl:.161,lobes:2,veins:false})
  }
  for(let j=0;j<10;j++){
    const a=.18+j*.122
    const path=samples(5,t=>{
      const u=.68*Math.sin(a)*t*t,v=.739*t*Math.cos(a)
      return [k*(1.447+u+.132*t),.918+v,.061+.051*Math.sin(pi*t)]
    })
    edge.tube(path,.05,{steps:5,scale:t=>.196+.813*Math.sin(pi*t)})
  }
}

// Apollo's raised silhouette is visible through the watermark on
// POX0109909 (1880). The undated POX0594278 cuts off at the apex.
// Geograph 8035834. The raised hand is empty. Apollo's right knee
// sits above the left and his mantle falls into the space between
// the two feet. The back of the seat is an inference.
function apollo(f){
  const s=1.457,y=.443*s
  const g=retain(f,'apollo',380)
  g.box(0,.041,0,1.108,.082,1.16,carvingStone)
  g.box(0,.076+y/2,-.081,.716,y,.666,carvingStone)
  const body=seatedStatue(g,{x:0,y:y+.082,z:-.226,height:1.73*s,legs:[
    {thigh:.112,shin:-.245},{thigh:.006,shin:.007}],colour:band,
    hands:[[-.263,1.808,.099],[.266,.834,.264]],look:.073,bow:-.01,folds:8,range:640})
  const curls=carving(g,{colour:'#decfb2',range:380})
  for(let i=0;i<11;i++){
    const a=(i-5)*.487
    curls.oval(...body.onHead([.103*Math.sin(a),1.676-.048*Math.abs(a),.096*Math.cos(a)]),
      .049,.052,.049,7)
  }
  for(const k of sides){
    curls.oval(...body.onPanel([k*.177,1.341,0]),.113,.121,.129)
    curls.skin(samples(7,t=>samples(7,u=>[k*(.301+.041*Math.sin(5*pi*u+3*t)+.094*t),
      .885-.736*t+.054*Math.cos(2*pi*u),-.288+.754*u-.189*t])))
    const ankle=body.ankles[(k+1)/2]
    if(k<0)g.box(ankle[0],.128,ankle[2]+.069,.212,.096,.398,carvingStone)
  }
  curls.skin(samples(10,t=>samples(12,u=>{
    const fold=.026*Math.sin(5*pi*t+u*3)
    return [u*.622-.311,.97-.264*t-.156*Math.sin(pi*u)-.068*u,
      .324+(.234+fold)*Math.sin(pi*u)**.46]
  })))
}

function hydria(f){
  revolve(f,new Color(carvingStone),[[0,.143],[.059,.142],[.115,.082],[.182,.088],
    [.205,.142],[.266,.185],[.402,.272],[.698,.332],[.767,.331],[.786,.35],
    [.89,.33],[.94,.295],[.943,.212],[.968,.193],[.999,.208],[1.051,.084],
    [1.123,.053],[1.159,.021]],{steps:48,creases:[1,3,8,9,11,12,14],caps:true,
    radius:(r,a,h)=>h>=.266&&h<=.767?r+.023*Math.cos(16*a):r})
  const handles=carving(f,{colour:band})
  for(const k of sides)handles.tube([[k*.259,.697,0],[k*.347,.846,0],
    [k*.346,1.013,0],[k*.287,1.043,0],[k*.246,.988,0],[k*.316,.929,0]],.031)
}

export function pedimentSculpture(g){
  const bed=placed(g,0,5.568,0,14.58)
  const relief=carving(bed,{colour:band,range:380})
  arms(relief)
  for(const k of sides){
    foliage(relief,k)
    genius(bed,relief,k)
    g.box(k*6.286,14.869,5.629,.806,.361,.773,carvingStone)
    hydria(placed(g,k*6.286,5.629,0,15.0495))
  }
  g.box(0,17.063,5.549,1.224,.442,1.245,carvingStone)
  apollo(placed(g,0,5.549,0,17.284))
}
