import {sides,pi} from '../architecture/range.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {inscription,carvedFace} from '../architecture/ornament/sculpture.js'
import {armorialShield,scroll} from '../architecture/ornament/heraldry.js'
import {acanthusSpray,carving,carvedLeaf} from '../architecture/ornament/relief.js'

const light='#e4d2ac'

function hart(g){
  g.slab([[-.31,.146],[-.138,.119],[0,.151],[.138,.119],[.31,.146],[.163,-.087],
    [.096,-.372],[0,-.45],[-.096,-.372],[-.163,-.087]],0,.121,.018)
  for(const k of sides){
    g.tube([[k*.12,.12,.085],[k*.186,.244,.064],[k*.343,.292,.049],[k*.395,.446,.025]],
      .036,{steps:5,scale:t=>1-t*.79})
    g.tube([[k*.208,.24,.061],[k*.17,.422,.031]],.026,{steps:4,scale:t=>1-t*.86})
    g.oval(k*.101,-.039,.135,.034,.023,.022,6)
  }
}

// Impaled arms. The Jeune side has the walking stag between four
// estoiles (Fox-Davies, Armorial Families, Jeune). On the other side
// only the two stags' heads read securely in the photograph.
function estoile(g){
  g.slab(samples(24,(t,i)=>{
    const r=[.49,.23,.14,.23][i%4],a=t*2*pi+(i%2?.141:0)
    return [r*Math.cos(a),r*Math.sin(a)]
  },true),0,.091,.022)
}

function stag(g){
  g.oval(.054,.074,.058,.337,.152,.105)
  g.oval(.244,.084,.034,.139,.18,.101)
  g.tube([[-.177,.032,.04],[-.214,.22,.061],[-.239,.294,.047]],.099,{scale:t=>1-.43*t})
  g.slab([[-.184,.35],[-.271,.343],[-.403,.234],[-.352,.176],[-.177,.242]],.009,.122,.022)
  for(const j of sides){
    g.tube([[-.237,.335,.062],[-.218+j*.034,.427,.081],[-.159+j*.076,.491,.052]],
      .026,{scale:t=>1-.72*t})
    const d=j*.045
    g.tube([[.223+d,.052,.06],[.208+d,-.097,.043],[.297+d,-.163,.064],
      [.277+d,-.304,.045],[.229+d,-.323,.054]],.058,{scale:t=>1-.64*t})
  }
  for(const p of [[[-.144,-.021,.07],[-.156,-.18,.061],[-.114,-.334,.041],[-.168,-.36,.044]],
    [[-.214,.035,.079],[-.353,-.052,.051],[-.393,-.179,.069],[-.444,-.2,.063]]])
    g.tube(p,.045,{scale:t=>1-.48*t})
}

function bear(g){
  // Burke, General Armory, Baring. Form the muzzle and ring
  // separately so that the stone is cut through beneath the jaw.
  g.slab([[-.41,.134],[-.25,.181],[-.186,.298],[.035,.342],[.231,.239],[.286,.067],
    [.385,-.347],[-.088,-.346],[-.116,-.155],[-.333,-.149],[-.446,-.014]],0,.17,.041)
  g.oval(.133,.305,.116,.084,.101,.053)
  g.oval(-.125,.162,.166,.048,.027,.026)
  g.tube([[-.237,.175,.132],[-.191,.08,.175],[-.223,-.138,.158]],.046)
  g.tube(samples(16,t=>[-.303+.086*Math.cos(2*pi*t),-.21+.086*Math.sin(2*pi*t),.12],true),.019,{loop:true})
}

// Whiffen's figures in the Jenkins close-up (Oxford History, Bridge
// across New College Lane). Follow the diagonal from the bent legs to
// the clasp below the shield. The two wings sit behind and turn up
// against the arch. Drapery and feather divisions are reconstructed.
function supporter(f,k){
  const g=carving(f,{y:5.42,colour:light,range:360,transform:([x,y,z])=>[x*k,y,z]})
  // Set the upturned face and the curls on the same inclined plane.
  const head=carving(f,{colour:light,range:360,size:.272,angle:-.084,
    transform:([u,v,w])=>{
      const d=w*Math.cos(.27)-v*Math.sin(.27)
      return [k*(.324+u*Math.cos(.625)-d*Math.sin(.625)),5.447+v*Math.cos(.27)+w*Math.sin(.27),
        .237+u*Math.sin(.625)+d*Math.cos(.625)]
    }})
  carvedFace(head,{gaze:-.024,brow:.014})
  for(let i=0;i<11;i++){
    const a=pi*(i/10*1.276-.154)
    const curl=head.child(.291*Math.cos(a),.354*Math.sin(a),.075,.397,a)
    curl.oval(0,0,-.13,.244,.243,.25)
    scroll(curl,{side:i%2?1:-1})
  }
  // The neck runs down behind the rolled edge of the robe.
  g.tube([[.309,.011,.196],[.344,-.067,.208],[.41,-.102,.206]],.061,{steps:10})
  // Pleated robe gathers on the diagonal, then opens over the thigh.
  const cloth=[[.357,-.062,.061,.064],[.373,-.083,.097,.08],[.415,-.154,.126,.11],
    [.441,-.204,.105,.094],[.459,-.218,.102,.098],[.474,-.223,.119,.107],
    [.483,-.235,.116,.107],[.514,-.257,.133,.123],[.545,-.28,.14,.125],[.568,-.294,.119,.09]]
  g.skin(cloth.map(([u,v,w,d],i)=>samples(44,t=>{
    const a=2*pi*t,pleat=.012*Math.cos(7*a+.458*i)
    const s=Math.sin(a)*(w+pleat)
    return [u+.798*s,v+.602*s,.185+(d+pleat)*Math.cos(a)]
  },true)),true,true,true)
  for(const j of sides){
    const u=.675+j*.059,v=-.261+j*.041
    g.oval(u+.032,v-.037,.212,.06,.058,.048)
    g.tube([[.548,-.287,.167],[u,v,.213],[u+.047,v-.051,.204],
      [u-.022,v-.113,.19],[u-.027,v-.147,.199]],.055,{scale:t=>1-.6*t,steps:11})
    g.oval(u-.06,v-.149,.198,.061,.025,.022)
  }
  // One hand reaches over the edge, the other turns under it.
  for(const [x,y,z,elbow] of [[.114,.138,.259,[.165,-.028,.186]],[.036,-.016,.326,[.234,-.176,.324]]]){
    const shoulder=[.359,-.093,z-.055]
    g.oval(...shoulder,.057,.053,.055,12)
    const bend=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t)
    const arm=samples(10,t=>bend(bend(shoulder,elbow,t),bend(elbow,[x,y,z],t),t))
    g.tube(arm,.047,{steps:12,scale:t=>1-.415*t+.101*Math.sin(4*pi*t)})
    g.oval(x,y,z,.033,.039,.039)
    for(let i=-1;i<=2;i++)g.tube([[x-.009+i*.012,y+.008,z+.027],
      [x-.036+i*.011,y+.044,z+.015],[x-.042+i*.011,y+.051,z-.004]],.0074,{steps:6})
  }
  g.oval(.517,-.051,.072,.151,.143,.097)
  for(let i=0;i<6;i++){
    const u=.747-i*.018,v=.181-i*.054
    const quill=samples(9,t=>[.411+t*(u-.411)+.039*Math.sin(t*pi),
      -.084+t*(v+.084)-.079*Math.sin(t*pi),.108+.049*Math.sin(t*pi)])
    g.tube(quill,.034,{steps:8,scale:t=>1-.866*t**3})
    g.tube(quill.map(([u,v,w],j)=>[u,v,w+.032*(1-.866*(j/9)**3)]),.005,{steps:5,scale:t=>1-.877*t})
  }
  for(const [x,y,h,a] of [[.568,-.339,.331,-.875],[.635,-.342,.29,-.531],[.531,-.36,.326,-.248]])
    carvedLeaf(g.child(x,y,.075,h,a),{curl:.758})
  scroll(g.child(.379,-.317,.126,.607,pi),{side:1})
}

function tablet(f,k){
  const x=k*.938
  const g=carving(f,{x,y:5.823,colour:light,range:310})
  g.block(0,0,-.006,.421,.466,.093,.011)
  g.block(0,.005,.078,.382,.409,.013,.004)
  const line=(text,y,height)=>inscription(f,{text,x,y,height,z:.091,colour:'#8f795c',range:168})
  line(k<0?'HENRICVS':'A D',5.883,k<0?.05:.071)
  line(k<0?'BOYD':'1913',5.799,.061)
  if(k<0)line('PRINCIPALIS',5.735,.036)
}

function lily(g){
  for(const k of [-1,0,1]){
    const a=g.child(0,-.014,0,1,-k*.61)
    a.slab([[-.036,0],[-.139,.23],[0,.416],[.139,.23],[.036,0]],.002,.107,.016)
  }
  g.block(0,-.178,.001,.059,.382,.089)
}

function endShield(f,k){
  const x=k*4.515,y=4.514,angle=-k*.216
  const back=carving(f,{x,y,z:.019,angle,colour:light,range:350})
  back.block(0,0,-.036,.41,.402,.092,.022)
  for(const j of sides){
    scroll(back.child(.218*j,.141,.021,.436,-.212*j),{side:j})
    carvedLeaf(back.child(.081*j,-.244,.016,.293,-.419*j),{curl:.53})
  }
  // Magdalen's lozenges and the three lilies on the chief.
  const lozenge=g=>g.slab([[-.489,0],[0,.679],[.489,0],[0,-.679]],.001,.067,.012)
  const charges=k<0?[{kind:hart,size:.819}]:[-1,0,1].map(i=>({kind:lily,x:i*.266,y:.287,size:.249}))
  if(k>0)for(const [y,xs] of [[.053,[-.273,0,.273]],[-.136,[-.137,.137]],[-.324,[0]]])
    for(const x of xs)charges.push({kind:lozenge,x,y,size:.243})
  armorialShield(f,{x,y,z:.05,angle,size:.398,range:350,colour:light,charges})
}

export function heraldry(f,west){
  f.part('arms',{kind:'cartouche',x:0,y:5.618,z:.168,width:1.741,height:1.199,depth:.333})
  const g=carving(f,{y:5.823,z:.127,colour:light,range:380})
  g.block(0,0,-.144,.564,.611,.172,.031)
  const charges=west?[{kind:stag,x:-.206,y:.013,size:.443},
    ...[[-.343,.362],[-.109,.355],[-.303,-.169],[-.111,-.29]].map(([x,y])=>({kind:estoile,x,y,size:.155})),
    {kind:hart,x:.121,y:.232,size:.242},{kind:hart,x:.271,y:-.153,size:.216},{kind:'pale',width:.019}]:
    [{kind:bear,y:.297,size:.411},{kind:'fess',width:.221}]
  armorialShield(f,{y:5.797,z:.174,size:.477,colour:light,range:350,charges})
  if(west){
    g.block(.102,-.028,.115,.201,.008,.019)
    g.block(.108,.017,.115,.008,.392,.019)
    g.block(0,.247,.029,.335,.051,.109,.008)
    for(let i=-2;i<=2;i++){
      g.block(i*.072,.283,.06,.021,.053,.063,.005)
      g.oval(i*.072,.312,.089,.036,.036,.038,10)
    }
  }
  for(const k of sides){
    scroll(g.child(.279*k,.126,.042,.437,pi*.457),{side:k})
    scroll(g.child(.241*k,-.17,.011,.431,pi),{side:k})
    acanthusSpray(g.child(.253*k,-.151,.023,.215,-k*.309))
    if(!west)continue
    supporter(f,k)
    tablet(f,k)
    endShield(f,k)
  }
  acanthusSpray(g.child(0,-.151,.057,west?.452:.319,pi))
  if(west){
    g.tube([[0,-.522,.106],[0,-.412,.151],[0,-.317,.123]],.061)
    for(const k of sides)scroll(g.child(k*.147,-.573,.025,.686,pi),{side:k})
  }
}
