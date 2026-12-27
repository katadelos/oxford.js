import {carving} from '../architecture/ornament/relief.js'
import {armorialShield} from '../architecture/ornament/heraldry.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {sides,pi} from '../architecture/range.js'
import {ash,honey,pale,shade} from './schoolsFabric.js'

// Schools Quad c.1905. Clark, A Bodleian Guide for Visitors (1906),
// front view and pp.9–10, 21. The arms over the arch were in colour,
// the old weathered supporters from the parapet in the Proscholium.
// RCHME, Oxford pp.1–2 distinguishes the two Stuart achievements.
// The carving follows the Jackson restoration (Cole 1968 pp.104–5).
// Tinctures are estimates from Halling, Geograph 7917317. Retain bare
// stone for the much higher group, including its less legible charges.
const painted={or:'#d1a34f',gules:'#973e2c',azure:'#47668c',argent:'#f0dfc3',ground:'#515963'}
const stone={or:pale,gules:ash,azure:'#a78d6d',argent:honey,ground:'#937a5c'}
const {sin,cos}=Math
const ring=(x,y,r,n=12)=>samples(n,t=>[x+r*sin(t*2*pi),y+r*cos(t*2*pi)],true)
const square=(x,y,w,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+j*h/2])

// The first and fourth quarters are themselves France and England
// quarterly. The small charges on the high stone shield are indistinct.
function blazon(f,pose,p){
  const outline=[[-.5,.51],[.5,.51],[.5,-.29],[.47,-.408],[.375,-.47],
    [0,-.505],[-.375,-.47],[-.47,-.408],[-.5,-.29]]
  function devices(g){
    const gilt=g.tint(p.or)
    for(const d of [-.23,.23]){
      const a=g.child(d,-d,0)
      a.tint(p.gules).block(.112,.116,0,.224,.232,.018)
      a.tint(p.gules).block(-.112,-.111,0,.224,.222,.018)
      if(p===stone)continue
      for(const k of sides){
        const q=a.child(.11*k,-.11*k,.006).tint(p.or)
        for(const [x,y] of [[-.051,.048],[.051,.048],[0,-.05]])
          q.child(x,y,0,.083).slab([[0,.56],[.16,.08],[.46,.25],[.37,-.1],[.1,-.15],
            [.15,-.45],[-.15,-.45],[-.1,-.15],[-.37,-.1],[-.46,.25],[-.16,.08]],0,.12)
        for(const y of [-.072,0,.072])a.child(-.112*k,.113*k+y,.016,.184).tint(p.or)
          .slab([[-.46,.03],[-.38,.145],[.29,.076],[.46,.15],[.33,-.115],[.17,-.07],
            [.03,-.158],[-.067,-.056],[-.38,-.139]],0,.071)
      }
    }
    g.tint(p.gules).slab([[.17,.357],[.255,.39],[.313,.33],[.267,.279],[.374,.31],
      [.345,.405],[.405,.349],[.392,.224],[.292,.193],[.348,.08],[.222,.11],
      [.122,.05],[.093,.121],[.187,.204],[.067,.253],[.061,.314],[.214,.261]],0,.026)
    gilt.tube([[-.36,-.082,.015],[-.275,-.13,.026],[-.117,-.081,.026],
      [-.138,-.39,.024],[-.28,-.33,.024]],.023,{steps:4,loop:true})
    for(let i=0;i<3;i++)gilt.block(-.26+i*.042,-.22,.006,.011,.166+i*.026,.014)
  }
  armorialShield(f,{...pose,outline,colour:p.or,division:'quarterly',
    field:[p.azure,p.or,p.azure,p.azure],charges:[{kind:devices,size:1}]})
}

// Vary the breadth and depth together at each section, with a flat
// back bedded in the panel and a rounded front clear of the carving.
function mass(g,rows){
  const sections=rows.map(([x,y,w,d,z=0])=>[[-1,0],[-.81,.65],[0,1],[.81,.65],[1,0]]
    .map(([u,v])=>[x+u*w,y,z+d*v]))
  g.skin(sections,true,true,true)
}
function strand(g,points,r,end=.45){
  g.tube(points,r,{steps:5,scale:t=>1+(end-1)*t,caps:true})
}
function coronet(g){
  const band=[[-.49,0],[.49,0],[.56,.36],[.367,.24],[.276,.431],[.147,.233],
    [0,.49],[-.147,.233],[-.276,.431],[-.367,.24],[-.56,.36]]
  g.slab(band,0,.158,.028)
  g.block(0,.052,.123,.992,.079,.056,.021)
}

function lion(g,p){
  const a=g.tint(p.or)
  // Outward foot takes the weight. The other leg folds back at the
  // hock, leaving a notch of dark ground beneath the haunch.
  mass(a,[[-.40,.133,.041,.045],[-.402,.201,.075,.11],[-.394,.25,.055,.089],
    [-.366,.322,.062,.105],[-.338,.37,.086,.125],[-.32,.426,.07,.109],[-.31,.463,.04,.08]])
  strand(a,[[-.41,.201,.046],[-.46,.133,.069],[-.482,.032,.081]],.043,.54)
  strand(a,[[-.348,.214,.034],[-.324,.125,.061],[-.279,.101,.079],[-.254,.107,.084]],.051,.41)
  strand(a,[[-.43,.19,.022],[-.49,.185,.045],[-.455,.267,.059],[-.477,.356,.041],
    [-.451,.414,.04],[-.424,.393,.056],[-.456,.318,.075]],.016,.76)
  a.slab([[-.465,.399],[-.438,.358],[-.415,.403],[-.408,.343],[-.449,.304]],.065,.027,.006)
  strand(a,[[-.305,.359,.033],[-.226,.401,.033],[-.179,.434,.066]],.038,.46)
  strand(a,[[-.348,.377,.095],[-.274,.318,.139],[-.217,.273,.127]],.037,.53)
  for(const [x,y,z] of [[-.473,.035,.078],[-.257,.106,.085],[-.219,.268,.136]])
    for(let i=-1;i<=1;i++)strand(a,[[x+.012*i,y,z],[x+.014+.018*i,y-.013,z+.015],
      [x+.016+.018*i,y-.032,z+.01]],.014,.47)
  for(let i=0;i<5;i++){
    const x=-.39+.023*i
    strand(a,[[x,.47,.059],[x-.031,.436,.094],[x-.033,.39+.009*i,.111],
      [x-.016,.372+.009*i,.124]],.027,.16)
  }
  mass(a,[[-.294,.441,.035,.079,.041],[-.3,.479,.068,.114,.043],
    [-.314,.531,.064,.101,.037],[-.318,.552,.046,.076,.031]])
  a.slab([[-.34,.477],[-.311,.519],[-.257,.512],[-.23,.492],[-.244,.465],[-.289,.458]],.132,.045,.01)
  const cut=g.tint(shade)
  cut.slab([[-.239,.492],[-.249,.502],[-.265,.499],[-.252,.484]],.176,.006)
  cut.block(-.302,.515,.147,.021,.011,.01)
  cut.block(-.279,.457,.146,.055,.011,.012)
  a.child(-.354,.4,.117,.144,-.32).block(0,0,-.034,1,.137,.12,.029)
  for(let i=0;i<3;i++)
    strand(a,[[-.41,.354-.027*i,.058],[-.37,.34-.027*i,.103],[-.333,.33-.027*i,.093]],.009)
  coronet(a.child(-.318,.538,.096,.106,.19))
}

function unicorn(g,p){
  const a=g.tint(p.argent),b=g.tint(p.or)
  mass(a,[[.39,.127,.042,.062],[.39,.172,.078,.126],[.382,.238,.06,.088],
    [.35,.309,.065,.112],[.334,.368,.076,.122],[.313,.421,.056,.099],[.313,.452,.039,.084]])
  strand(a,[[.415,.191,.096],[.423,.15,.104],[.46,.094,.095],[.444,.043,.092]],.039,.43)
  strand(a,[[.37,.184,.043],[.298,.12,.045],[.237,.079,.057]],.033,.38)
  strand(a,[[.449,.211,.021],[.49,.152,.05],[.48,.101,.056],[.506,.05,.041]],.021,1.34)
  strand(a,[[.313,.346,.04],[.272,.361,.039],[.203,.404,.063]],.037,.43)
  strand(a,[[.357,.334,.095],[.315,.291,.146],[.241,.253,.133],[.197,.199,.13]],.037,.38)
  for(const [x,y,z] of [[.44,.037,.099],[.228,.077,.062],[.193,.198,.133],[.196,.402,.066]])
    b.child(x,y,z,.039,-.76).block(0,-.293,-.35,.87,1.07,.72,.14)
  for(let i=0;i<4;i++)
    strand(a,[[.332,.483-i*.023,.049],[.376,.459-i*.02,.064],[.37,.441-i*.019,.056]],.014,.34)
  // The cheek rises to a single backward pointing ear. The horn cuts
  // across the folds of mantling and finishes against the helmet.
  a.slab([[.351,.435],[.33,.502],[.29,.555],[.293,.5],[.259,.511],[.206,.481],
    [.156,.443],[.167,.419],[.219,.414],[.278,.443],[.306,.407]],.053,.081,.014)
  a.slab([[.168,.422],[.224,.441],[.249,.371],[.216,.407]],.079,.042,.004)
  g.tint(shade).block(.253,.466,.135,.019,.009,.006)
  g.tint(shade).block(.18,.438,.132,.015,.008,.005)
  strand(b,[[.262,.491,.13],[.158,.558,.157],[.066,.624,.174]],.018,.085)
  coronet(b.child(.338,.365,.123,.134,.165))
  strand(b,[[.312,.404,.125],[.27,.369,.126],[.286,.329,.14],[.375,.37,.14],
    [.403,.311,.116],[.323,.264,.135],[.328,.169,.128],[.347,.107,.065],
    [.392,.089,.055],[.406,.059,.055],[.372,.05,.055],[.355,.071,.055],[.372,.097,.055]],.0075,.94)
}

function helm(g,p){
  const metal=g.tint(p.or)
  for(const k of sides){
    const fold=[[.017,.628],[.157,.654],[.279,.758],[.365,.784],[.446,.77],[.491,.707],
      [.477,.582],[.428,.55],[.342,.553],[.39,.584],[.446,.64],[.387,.649],
      [.294,.604],[.335,.674],[.207,.632],[.136,.594],[.033,.589]]
    metal.slab(fold.map(([x,y])=>[x*k,y]),.002,.07,.006)
    strand(metal,[[.083*k,.612,.055],[.218*k,.688,.098],[.348*k,.773,.069],
      [.43*k,.738,.093],[.441*k,.669,.05],[.358*k,.637,.087]],.024,.23)
    g.tint(p.argent).slab([[0,.56],[.13*k,.56],[.206*k,.59],[.182*k,.543],
      [.242*k,.514],[.135*k,.512],[.189*k,.479],[.081*k,.502],[.05*k,.466]],.008,.034,.008)
  }
  mass(g.tint(p.gules),[[0,.49,.05,.081],[0,.55,.075,.142],[0,.647,.068,.129],[0,.686,.041,.11]])
  for(let i=-2;i<=2;i++)strand(metal,[[.024*i,.54,.128],[.026*i,.582,.149],[.023*i,.626,.14]],.009,.91)
  g.tint(p.argent).slab([[-.102,.609],[-.081,.706],[.081,.706],[.102,.609],[0,.627]],.11,.04,.008)
  coronet(metal.child(0,.411,.087,.234))
  metal.slab([[-.081,.705],[-.066,.733],[-.078,.784],[-.059,.82],[-.019,.818],
    [.002,.794],[.056,.799],[.093,.768],[.085,.706],[.066,.705],[.049,.745],
    [.021,.717],[.011,.749],[-.028,.74],[-.044,.704]],.023,.097,.009)
  strand(metal,[[.075,.765,.053],[.106,.793,.043],[.094,.817,.046],[.029,.817,.051]],.011)
}

function achievement(f,y,z,size,p){
  const g=carving(f,{y,z,size,colour:p.or})
  const ground=g.tint(p.ground)
  ground.block(0,.414,-.06,1.078,.87,.064)
  ground.block(0,.275,0,.256,.25,.057)
  helm(g,p)
  // On the parapet the shield is held close between both beasts.
  // The lower panel spreads them apart around a buckled blue Garter.
  if(p===stone){
    blazon(f,{y:y+.258*size,z:z+.05*size,size:.347*size},p)
    lion(g.child(.033,0,0),p)
    unicorn(g.child(-.033,0,0),p)
    for(const k of sides)
      g.slab([[0,.087],[.201*k,.063],[.355*k,.084],[.426*k,.004],[.123*k,.009]],0,.084,.021)
    return
  }
  const belt=g.tint(p.azure),cy=.276
  const garter=[.168,.232].map(r=>ring(0,cy,r,24))
  belt.contour([0,.069].map(z=>({z,path:garter[1],holes:[garter[0]]})))
  for(const circle of garter)g.tube(circle.map(([u,v])=>[u,v,.069]),.005,{loop:true,steps:4})
  belt.block(.003,.023,.004,.069,.123,.055)
  belt.child(0,.042,.066,1,-.315).block(0,0,0,.245,.064,.022)
  g.child(-.112,.089,.082,1,-.62).tube(square(0,0,.082,.078).map(([x,y])=>[x,y,0]),.011,{steps:5,loop:true})
  g.block(-.11,.094,.082,.009,.056,.018)
  for(const [x,v] of [[-.033,.045],[.012,.031],[.011,.075]])
    g.tube(ring(x,v,.01,7).map(([u,h])=>[u,h,.089]),.0025,{steps:3,loop:true})
  // Each foot actually rests on a little projecting blue stone.
  for(const [x,v] of [[-.469,.006],[-.246,.062],[.216,.03],[.44,.005]])
    mass(ground,[[x,v-.028,.013,.032],[x,v,.036,.081],[x,v+.023,.028,.077]])
  blazon(f,{y:y+cy*size,z:z+.045*size,size:.279*size},p)
  lion(g,p)
  unicorn(g,p)
}

// One broad oval boss to a pair of Doric bases. The smaller fret
// between them breaks into TWO rows, the little tablets alternating
// with the much narrower clasps. Returns of the straps inferred.
export function strapMask(f,x,y,z,w,h){
  const g=carving(f,{transform:([u,v,d])=>[x+u*w,y+v*h,z+d*h],colour:honey})
  const strap=g.tint(pale)
  const band=[[-1,-1],[1,-1],[1,.54],[.65,1],[-.65,1],[-1,.54]]
  for(const k of sides){
    const path=[[0,.26],[.23,.26],[.26,.344],[.21,.412],[.124,.39],[.124,.337],
      [.327,.336],[.402,.23],[.327,.12],[.36,.01],[.451,-.04],[.432,-.124],
      [.282,-.163],[.26,-.312],[.378,-.356],[.365,-.43],[.145,-.402],[.154,-.33],[0,-.335]]
    strap.tube(path.map(([u,v],i)=>[u*k,v,.036+.018*sin(i*pi/4)]),.036,
      {section:band,scale:t=>.91+.22*sin(t*4*pi)})
    g.slab([[.28*k,.09],[.426*k,.19],[.449*k,.408],[.368*k,.354],
      [.317*k,.262],[.308*k,.19]],-.009,.069,.017)
  }
  g.block(0,.004,-.012,.495,.307,.058,.019)
  for(const k of sides)strap.block(0,.139*k,.033,.604,.055,.041,.012)
  const boss=ring(0,0,.134,12).map(([u,v])=>[.806*u,v])
  strap.slab(boss,.036,.068,.033)
  g.slab([[-.098,.32],[-.082,.431],[0,.489],[.081,.431],[.102,.32],[0,.176]],-.006,.093,.034)
  g.block(0,-.351,.021,.136,.187,.079,.031)
  // Turn the clasp round the exposed cheek to meet the recessed fret.
  const side=Math.sign(x)
  fret(carving(f,{colour:honey,range:90,transform:([u,v,d])=>
    [x-side*(w/2+h*d),y+v*h,z-.301+u*.56]}))
}

function fret(g){
  g.tint(pale).block(0,0,.028,.461,.074,.064,.014)
  for(const k of sides){
    const turn=g.child(0,0,0,1,k>0?0:pi)
    const strap=turn.tint(pale)
    turn.block(.036,.163,-.008,.437,.206,.063,.028)
    turn.block(.018,.162,.048,.135,.128,.052,.025)
    turn.block(.274,.14,-.004,.092,.227,.105,.023)
    turn.slab([[.249,.251],[.247,.415],[.336,.442],[.432,.41],[.487,.31],
      [.434,.215],[.437,.111],[.355,.055],[.351,.173],[.377,.294],[.339,.346]],
      -.013,.097,.017)
    const path=[[-.291,.061],[-.31,.176],[-.243,.295],[-.109,.301],[-.077,.383],
      [.061,.408],[.136,.322],[.066,.256],[.012,.304],[.038,.353]]
    turn.tube(path.map(([u,v],i)=>[u,v,.064-.032*cos(i*.96)]),
      .031,{steps:5,caps:true})
    strap.block(.023,.283,.026,.544,.063,.057,.014)
    strap.block(.381,.015,.022,.067,.23,.061,.011)
  }
}

export function lowerArms(f,bottom,top,halfWidth){
  const h=top-bottom,y=bottom+h/2
  const s=h*.976,r=.609*s,span=(halfWidth-r)/2
  const g=carving(f,{y:bottom,colour:ash})
  g.block(0,h/2,-.025,2*halfWidth,h,.322)
  for(const k of sides){
    g.tint(pale).block(0,h*(.5+k*.465),.295,halfWidth*2,h*.07,.173,.022)
    for(let i=0;i<2;i++)fret(carving(f,{colour:honey,transform:([u,v,d])=>
      [k*(r+span*(i+.5+u)),y+v*h,.297+d*h]}))
  }
  achievement(f,bottom+.087*h,.341,s,painted)
  const rim=g.tint(honey).child(0,.087*h,.286,s)
  for(const k of sides){
    rim.block(.571*k,.407,0,.094,.905,.182,.014)
    // Running scroll turns into the egg-and-dart head at the corner.
    const braid=samples(36,t=>[k*(.568+.028*sin(t*9*pi)),.843-.87*t,.182])
    rim.tint(pale).skin(braid.map(([x,y,z])=>[[x-.016,y,z-.002],[x,y,z+.023],[x+.016,y,z-.002]]))
  }
  rim.block(0,.86,0,1.231,.104,.196,.019)
  for(let i=-3;i<=3;i++){
    const egg=rim.child(.143*i,.822,.085)
    egg.skin([[0,.021,.038],[.036,.057,.083],[.072,.029,.057]].map(([v,w,d])=>
      [[-w,v,0],[0,v,d],[w,v,0]]))
  }
}

// Clark (1906), pl.II. Arabesques follow the two legs of each
// spandrel. The shield at the viewer's right is intentionally blank.
export function spandrel(f,x,y,z,size,university){
  const g=carving(f,{x,y,z,size,colour:honey})
  const side=university?1:-1
  const leaves=[[.24,.08],[.395,.227],[.53,.156],[.672,.262],[.766,.214],
    [.863,.302],[1.133,.41],[.879,.429],[.791,.376],[.707,.419],[.551,.372],
    [.613,.308],[.467,.364],[.305,.294]]
  for(const vertical of [false,true]){
    const axis=([u,v])=>vertical?[-side*v,-u]:[side*u,v]
    g.slab(leaves.map(axis),-.036,.108,.024)
    for(let i=0;i<3;i++){
      const [a,b]=axis([.406+i*.238,.241+.055*i])
      g.tint(pale).slab(ring(a,b,.089-.016*i,7),.046,.077,.032)
    }
  }
  for(const k of sides){
    const r=g.child(0,0,0,1,k<0?0:pi)
    r.slab([[-.43,.091],[-.478,.323],[-.361,.442],[-.222,.389],[-.206,.294],[-.07,.317],
      [0,.466],[.139,.407],[.209,.258],[.396,.327],[.434,.203],[.311,.009],
      [.416,-.066],[.313,-.132],[.19,-.071],[-.206,.003]],-.036,.123+.006*k,.023)
  }
  function book(q){
    for(const k of sides){
      q.tint(pale).slab([[0,.152],[.162*k,.189],[.319*k,.136],[.319*k,-.123],
        [.18*k,-.101],[0,-.149]],.003,.072,.014)
      for(const j of sides)q.tint(ash).block(.146*k,.018+.058*j,.068,.174,.019,.017)
      coronet(q.child(.244*k,.244,.01,.177))
    }
    coronet(q.child(0,-.359,.016,.18))
  }
  armorialShield(f,{x,y,z:z+.059*size,size:size*.518,colour:university?ash:pale,
    charges:university?[{kind:book,size:1}]:[]})
}

function foil(x,y,w,h,broad=false){
  // Rounded lobes and a sharp cusp at the meeting of each pair.
  const arc=broad?[[.331,-.331],[.616,-.438],[.885,-.312],[1,0],[.885,.312],[.616,.438]]
    :[[.334,-.334],[.824,-.374],[1,0],[.824,.374]]
  return sides.flatMap(k=>[...arc.map(([u,v])=>[x+k*w*u,y+k*h*v]),
    ...arc.map(([u,v])=>[x-k*w*v,y+k*h*u])])
}

// Henry Minn POX0145325 (1890), Taunt POX0105058 (1915), RCHME pl.54.
// Separate the two registers with a narrow web, drilled right through.
export function parapet(f,y,halfWidth){
  const g=carving(f,{y,colour:honey,range:380})
  const inner=.248,span=halfWidth+.045-inner,count=halfWidth>3.9?4:5
  for(const k of sides){
    const mid=k*(inner+span/2)
    const pitch=(span-.094)/count,path=square(mid,.689,span,1.218)
    g.contour([[-.147,0],[.105,0],[.143,.025]].map(([z,b])=>{
      const holes=[]
      for(let i=0;i<count;i++)for(const v of [.408,.97])
        holes.push(foil(mid+pitch*(i-(count-1)/2),v,pitch*.405+b,.222+b))
      return {path,z,holes}
    }))
    g.tint(ash).block(mid,.061,-.166,span,.122,.332,.024)
    g.tint(pale).block(mid,1.335,-.185,span,.121,.37,.024)
    g.block(mid,1.41,-.131,span,.059,.262,.014)
  }
}

// The roll dwindles as it reaches the eye of the scroll.
function roll(g,x,y,z,r,k=1,a=0){
  const path=samples(13,t=>{
    const b=a+t*2.46*pi,d=r*(1-.91*t)
    return [x+k*d*cos(b),y+d*sin(b),z]
  })
  g.tube(path,r*.213,{steps:4,scale:t=>1-.43*t,caps:true})
}
function needle(g,x,y,height){
  const stem=g.child(x,y,0,height)
  stem.block(0,.067,-.24,.292,.14,.473,.029)
  stem.skin([[.1,.143],[.24,.099],[.737,.05],[.808,.076],[.87,.065],[1,.031]]
    .map(([v,r])=>square(0,0,r*2,r*2).map(([u,z])=>[u,v,z])),true,false,true)
}

function shoulder(g,k){
  const a=g.tint(ash)
  const apertures=[[1.258,1.185,.153,.329],[1.567,1.185,.344,.531],
    [1.916,1.185,.16,.328],[1.56,.668,.319,.145]]
  a.contour([[-.167,.01],[.16,0],[.212,.038]].map(([z,b])=>({
    path:square(1.57*k,1.061,1.128,1.152),z,
    holes:apertures.map(([x,y,w,h])=>square(k*x,y,w+b,h+b))
  })))
  for(const x of [1.227,1.926]){
    roll(g,x*k,.753,.221,.202,k,pi*.34)
    g.tint(pale).block(x*k,1.483,.207,.123,.076,.054,.015)
  }
  g.block(1.565*k,.849,.161,.372,.107,.117,.017)
  // Turn the scroll head back on itself, leaving the sky visible
  // between it and the arcade below.
  g.block(1.161*k,1.923,-.185,.314,.722,.37,.054)
  g.block(1.981*k,1.806,-.154,.289,.465,.304,.041)
  const arc=[[1.124,2.064],[1.267,2.29],[1.451,2.406],[1.656,2.394],
    [1.784,2.288],[1.81,2.069],[1.929,1.903],[2.063,1.858]]
  a.tube(arc.map(([u,v])=>[k*u,v,0]),.104,
    {section:[[-1,-1.4],[1,-1.4],[1,1.59],[-1,1.59]]})
  for(const [x,v,r,turn] of [[1.216,1.914,.198,.75],[1.408,2.214,.264,.92]]){
    g.slab(ring(k*x,v,r,12),-.159,.352,.029)
    roll(g.tint(pale),k*x,v,.208,r*.878,k,turn*pi)
  }
  g.block(2.296*k,1.399,-.219,.33,.208,.412,.042)
  for(const [x,v,h] of [[1.09,2.27,.651],[1.951,2.014,.801],[2.361,1.476,.65]])
    needle(g,k*x,v,h)
}

function shell(g){
  const path=[[0,3.48],[.146,3.275],[.352,3.114],[.521,2.992],[.678,2.726],
    [.911,2.591],[.984,2.358]]
  const outline=path.concat(path.slice(1).reverse().map(([u,v])=>[-u,v]))
  g.slab(outline,-.23,.43,.04)
  for(const k of sides){
    g.tint(pale).tube(path.map(([u,v])=>[k*u,v,.197]),.053,{steps:5,caps:true})
    roll(g,k*.432,2.506,.227,.191,k,pi*.23)
  }
  const fan=samples(12,t=>[.364*cos(pi*t),2.555+.419*sin(pi*t)])
  g.tint(shade).slab(fan,.191,.017)
  for(let i=0;i<10;i++){
    const a=(i+.5)*pi/10
    const rib=(r,v,z)=>[r*.37*cos(a+v),2.512+r*.422*sin(a+v),z]
    g.skin([.18,.8,1].map(r=>[rib(r,-.127,.204),rib(r,0,.27),rib(r,.127,.204)]))
  }
  g.block(0,2.493,.169,.421,.089,.156,.024)
  const finial=[[3.394,.087],[3.506,.128],[3.573,.075],[3.727,.082],[3.847,.136],
    [4.018,.081],[4.253,.035],[4.304,.065],[4.37,.025]]
  g.skin(finial.map(([v,r])=>ring(0,0,r,6).map(([x,z])=>[x,v,z])),true,false,true)
}

// Counted from Clark pl.III and Alden (1903) p.9. The two pierced
// shoulders, ear scrolls and central scallop survive in Geograph
// 792584 and 7389304. Fore-and-aft relief depths estimated.
export function crest(f,y,halfWidth){
  const g=carving(f,{y,z:.37,colour:honey,range:380})
  // Fit clear of the shoulder on the inside. The stair takes up
  // the outer opening on the north. On the south the rail must
  // continue all the way to the square shaft behind the end ornament.
  const edge=2.36
  for(const k of sides){
    const span=halfWidth+(k<0?0:.212)-edge,mid=k*(edge+span/2)
    g.contour([[-.481,0],[-.241,0],[-.195,.027]].map(([z,d])=>({
      path:square(mid,.739,span,1.26),z,
      holes:(k<0?[-1]:sides).map(i=>foil(k*(edge+.394*(2+i)),.804,.267+d,.308+d,true))
    })))
    g.tint(pale).block(k*(edge+.788),.798,-.205,.081,1.076,.064,.021)
    g.block(mid,1.381,-.529,span,.17,.391,.025)
    g.block(mid,.126,-.494,span,.252,.324,.029)
    g.block(2.251*k,.703,-.41,.296,1.414,.59,.034)
    // A ring between two small volutes sits in front of the open rail.
    g.block(3.486*k,.074,-.301,.541,.158,.517,.022)
    const eye=g.child(3.486*k,.494,.083)
    eye.contour([-.124,.103].map(z=>({path:ring(0,0,.229,12),holes:[ring(0,0,.101,12)],z})))
    eye.block(0,-.271,-.287,.408,.266,.427,.032)
    for(const i of sides)roll(eye,.211*i,.055,.039,.167,i,.21)
    needle(eye,0,.201,.516)
    shoulder(g,k)
  }
  g.block(0,.27,-.273,4.409,.54,.541,.047)
  for(const k of sides){
    for(const [u,v] of [[.357,1],[.753,-1],[1.352,1],[1.804,-1]])
      roll(g.tint(pale),k*u,.281,.269,.202,k*v,pi*.82)
    g.block(k*.951,1.438,-.261,.173,1.887,.553,.025)
  }
  g.tint(ash).block(0,1.411,-.221,1.835,1.836,.31)
  g.block(0,.595,-.261,2.078,.155,.557,.029)
  g.tint(pale).block(0,2.307,-.296,2.161,.181,.599,.037)
  achievement(f,y+.721,.541,1.609,stone)
  shell(g)
}
