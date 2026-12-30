import {carving,blade,flower} from '../architecture/ornament/relief.js'
import {armorialShield,crown,helmet,mitre,mantling} from '../architecture/ornament/heraldry.js'
import {inscription,carvedFace,coronet} from '../architecture/ornament/sculpture.js'
import {drapedStatue,posedStatue} from '../architecture/ornament/figureRelief.js'
import {ovalFrame,stoneVolute} from '../architecture/ornament/scrollwork.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {both,pi} from './sheldonianFabric.js'
import {pale,stone,honey,grey} from './sheldonianStone.js'

// RCHME, An Inventory of the Historical Monuments in the City of
// Oxford (1939), Sheldonian Theatre, Exterior. Wilson's Imperial
// Gazetteer (1870–72), Oxford; Moore, Historical Handbook, p.138.
// Keep the three figures missing in the refaced building. Stances,
// allocation of the two side niches and details of costume conjectural.
const {sin,cos}=Math
const marble='#e2d4bb',gilt='#c29953'
const ellipse=(x,y)=>samples(36,t=>[x*cos(2*pi*t),y*sin(2*pi*t)],true)

// Cuirass, hanging strips and the gathered edge of a cloak. The tongue
// of each sandal follows the forward foot rather than the centre line.
function armour({joint,loft,oval,line,surface}){
  for(const k of both){
    const x=.103*k,z=k<0?.078:-.037
    joint(0,.96)
    loft([[.023,.051,.075,z,x],[.147,.044,.051,z,x],[.243,.056,.068,z-.01,x],
      [.321,.065,.071,z-.008,x],[.451,.058,.063,z+.043,x],[.512,.069,.089,z+.045,x],
      [.654,.083,.102,z+.011,x],[.847,.105,.141,0,x]],'white',16)
    oval('white',x,.044,z+.071,.059,.043,.146)
    for(let j=0;j<3;j++)line('white',.013,[[x-.039,.132+.04*j,z+.033],
      [x,.113+.04*j,z+.063],[x+.05,.143+.04*j,z+.034]])
  }
  joint(0,1)
  loft([[.577,.231,.199],[.683,.235,.201],[.809,.218,.177],[.898,.169,.151],
    [.972,.169,.129],[1.077,.152,.132],[1.26,.211,.163,.029],[1.332,.21,.139,.021],
    [1.407,.156,.091],[1.449,.066,.057]],'white',32)
  for(let j=0;j<19;j++){
    const a=2*pi*j/19
    surface(4,3,(u,v)=>{
      const b=a+.302*(u-.5),r=.178+.05*v+.016*sin(pi*u)
      return [r*sin(b),.9-.329*v-.023*sin(pi*u),r*cos(b)+.017,'white']
    })
  }
  joint(0,.85)
  loft([[.91,.183,.159],[.938,.187,.166],[.982,.182,.156],[1.005,.169,.14]],'white')
  surface(34,9,(u,v)=>{
    const a=pi*(.399+1.19*u),d=.172+.167*v+.028*cos(12*pi*u+.67*v)
    return [d*sin(a),1.377-1.357*v+.033*cos(3*pi*u)*v,d*.787*cos(a)-.073,'white']
  })
  for(let j=0;j<4;j++)line('white',.032,[[.184,1.373,.056],[.128,1.311-j*.027,.162],
    [-.012,1.223-j*.027,.201],[-.124,1.176-j*.028,.148],[-.184,1.162-j*.027,.047]])
  oval('white',.173,1.357,.111,.058,.058,.035)
}

export function figure(f,role,y,z,height){
  const cleric=role==='sheldon',king=role==='charles'
  const hands=cleric?[[-.129,1.067,.203],[.097,1.086,.196]]:
    king?[[-.287,.981,.253],[.163,1.114,.216]]:[[-.086,1.211,.214],[.281,.844,.18]]
  const pose={x:0,y,z,height,hands,range:640,detail:1,colour:marble,
    look:king?.064:cleric?.218:-.18,bow:king?.105:.041,twist:.087,step:.052}
  const statue=cleric?drapedStatue(f,{...pose,folds:11,cope:1.22}):
    posedStatue(f,{...pose,dress:armour})
  const g=carving(f,{colour:marble,range:185,transform:statue.onHead,scale:statue.scale})
  if(cleric){
    const [[x,v,d],[u,w,a]]=statue.hands
    const book=carving(f,{x:(x+u)/2,y:(v+w)/2,z:(d+a)/2,colour:pale,range:380,angle:.121})
    book.block(0,0,0,.32,.39,.091,.019)
    for(const s of both)book.block(0,0,.045+s*.051,.34,.401,.016,.006)
    for(const k of both)g.block(k*.034,1.397,.147,.061,.117,.026,.005)
  }else{
    for(const k of both)for(let j=0;j<6;j++){
      const x=k*(.099+.006*sin(j)),d=.073-.032*j
      g.tube([[x*.6,1.688,d],[x,1.642,d],[x*.867,1.551,d-.023],
        [x*1.209,1.492,d],[x,1.443,d-.031],[x*1.331,1.412,d]],
        .021,{steps:6,scale:t=>1-.68*t})
    }
    const [x,v,d]=statue.hands[king?0:1]
    const arm=carving(f,{x,y:v,z:d,colour:honey,range:380})
    arm.tube([[.076,-.526,.049],[0,0,0],[-.026,.163,-.016]],.023,{steps:8,caps:true})
    arm.oval(-.026,.163,-.016,.041,.038,.041,9)
  }
}

// The flutes run out at the bottom of the shell. Use sections of an
// ellipsoid so a side view reads the soffit and the depth behind the head.
export function shell(f,y,z,r,base,depth){
  const g=carving(f,{y,z,colour:honey,range:800})
  const point=(a,t,d=0)=>[r*cos(a)*cos(t),r*sin(t),-(depth-d)*sin(a)*cos(t)]
  g.skin([[0,base-y],[0,0]].map(([,v])=>samples(32,t=>{
    const [x,,z]=point(pi*t,0)
    return [x,v,z]
  })))
  g.skin(samples(16,t=>samples(36,u=>point(u*pi,t*pi*.4998))))
  for(let j=0;j<=16;j++){
    const a=j*pi/16
    const path=samples(12,t=>point(a,t*pi*.492,.008))
    g.tint(stone).tube(path,.033,{steps:7,scale:t=>1-.86*t})
  }
}

export function mask(f,style){
  const g=carving(f,{y:6.544,z:.176,colour:grey,size:.395,range:380})
  carvedFace(g,{brow:style===1?.036:-.02,smile:style===2?.04:-.022})
  for(const s of both){
    for(let i=0;i<3;i++){
      const x=s*(.193+.051*i),v=.288-.086*i
      g.tube([[x*.5,.35,.097],[x,v+.051,.138],[x*1.13,v,.133],[x,v-.091,.142]],
        .054,{scale:t=>1-.47*t})
      if(style)blade(g.child(s*(.066+i*.059),-.251+i*.041,.137,.296,-s*(2.88-i*.363)),
        {veins:false,width:.59,lobes:style})
    }
  }
  if(!style)flower(g.child(0,.319,.135,.192),6)
}

function stuart(g){
  // Quarter I and IV each contain a second quartering. Keep the
  // chequer, opposed lions and the strings stretching under the harp.
  const red='#873e31',blue='#405872',gold=g.tint(gilt)
  for(const k of both){
    const q=g.child(k*.171,-k*.194,.012)
    for(const s of both){
      const p=q.child(-s*.071,s*.086,.018)
      p.tint(red).block(0,0,-.019,.141,.168,.021)
      for(const y of [-.056,0,.056]){
        p.tint(gilt).slab([[-.054,y],[-.041,y+.016],[.029,y+.008],[.052,y+.025],
          [.048,y-.008],[.018,y-.017],[-.018,y-.009],[-.053,y-.016]],0,.014)
      }
      for(const [x,y] of [[-.031,.037],[.03,.038],[0,-.029]])
        q.child(s*.071+x,-s*.086+y,.012,.049).tint(gilt).slab([[0,.6],[.118,.174],
          [.519,.253],[.196,-.072],[.216,-.312],[0,-.192],[-.216,-.312],
          [-.196,-.072],[-.519,.253],[-.118,.174]],0,.17)
    }
  }
  g.tint(red).slab([[.129,.292],[.205,.321],[.243,.29],[.208,.218],[.267,.219],
    [.29,.299],[.324,.264],[.303,.15],[.253,.103],[.276,.049],[.182,.064],
    [.093,.049],[.086,.091],[.141,.183],[.056,.198],[.041,.245],[.129,.212]],0,.027)
  g.tint(blue).oval(-.213,-.175,0,.123,.096,.009)
  gold.tube([[-.301,-.069,.013],[-.205,-.125,.013],[-.092,-.067,.013],
    [-.117,-.338,.013],[-.258,-.24,.013]],.024,{loop:true})
  for(let i=0;i<5;i++)gold.block(-.247+i*.026,-.168-i*.009,.013,.011,.117+i*.023,.017)
}

function see(g){
  // Canterbury pall beside the Sheldon chevron. Arms as in The Blazon
  // of Episcopacy, Canterbury, Gilbert Sheldon (1663), p.25 of the scan.
  const light=g.tint('#e2d8c2'),red=g.tint('#884c38')
  light.slab([[-.386,.209],[-.275,.276],[-.18,.064],[-.102,.293],[-.028,.251],
    [-.127,-.022],[-.132,-.321],[-.236,-.318],[-.227,-.047]],0,.022)
  for(const y of [-.239,-.102,.039]){
    g.block(-.177,y,.024,.018,.088,.014)
    g.block(-.177,y+.005,.024,.069,.015,.014)
  }
  red.slab([[.013,-.123],[.205,.103],[.411,-.134],[.336,-.211],[.209,-.064],
    [.013,-.277]],0,.029)
  red.block(.104,.258,0,.156,.186,.028)
  flower(red.tint(gilt).child(.105,.261,.031,.131),5)
  for(const [x,y] of [[.08,-.131],[.209,.021],[.339,-.116]]){
    light.oval(x,y,.037,.046,.018,.009,6)
    light.oval(x-.026,y+.017,.044,.012,.019,.009,6)
  }
}
export function arms(f,y,z,size,royal){
  const g=carving(f,{y,z,size,colour:stone,range:380})
  g.oval(0,0,-.086,.607,.701,.304,26)
  mantling(g.child(0,0,.178,.986))
  ovalFrame(g.child(0,0,.179),.586,.68,.137)
  armorialShield(f,{y,z:z+.235*size,size,colour:gilt,outline:ellipse(.45,.535),
    division:royal?'quarterly':'pale',field:royal?['#365578',gilt,'#365578','#365578']:['#415672','#dfceb1'],
    charges:[{kind:royal?stuart:see,size:1}]})
  for(let i=0;i<28;i++){
    const a=2*pi*i/28
    g.tint(gilt).oval(.462*sin(a),.556*cos(a),.347,.019,.021,.021,6)
  }
  if(royal)crown(g.child(0,.547,.193,.368).tint(gilt),{arches:true})
  else mitre(g.child(0,.565,.19,.34))
  for(const k of both)blade(g.child(k*.29,-.39,.202,.467,k*2.664),
    {veins:false,width:.43,curl:.28,lobes:3})
}

// Reliefs in the entablature. Historic subjects are known collectively.
// Distribution of the badges and the detail of the charges are estimated.
export function tablet(f,kind){
  const g=carving(f,{y:12.471,z:.216,colour:honey,range:380})
  g.oval(0,0,-.011,.221,.299,.118,14)
  ovalFrame(g,.224,.268,.086)
  const badge=g.tint(pale)
  if(kind==='GS'||kind==='CR'){
    for(const [i,ch] of Array.from(kind).entries())
      inscription(f,{x:(i-.5)*.074,text:ch,y:12.363+i*.044,z:.332,height:.176,colour:grey})
    if(kind==='CR')coronet(badge.child(0,.141,.114,.176))
  }else if(kind==='book'){
    for(const k of both){
      badge.block(k*.054,0,.093,.105,.116,.037,.006)
      coronet(badge.child(k*.062,.083,.101,.082))
    }
    coronet(badge.child(0,-.134,.101,.083))
  }else if(kind==='pall'){
    badge.slab([[-.1,.104],[-.061,.138],[0,.027],[.068,.136],[.112,.098],[.026,-.012],
      [.026,-.148],[-.027,-.148],[-.027,-.011]],.104,.034)
  }else flower(badge.child(0,0,.105,.236),5)
  for(const k of both){
    stoneVolute(g.child(k*.174,.143,.025,.074),-k)
    blade(g.child(k*.211,.035,.044,.293,k*2.838),{veins:false,curl:.157,lobes:2})
  }
  g.block(0,-.291,0,.119,.127,.088,.007)
}

// Fruit and leaf clusters hang from the same cord as the two drops.
// Vary the pitch along the sag instead of lining the leaves up in plan.
export function festoon(g,x,y,w,h,count,d=.138){
  const point=t=>[x+(t-.5)*w,y-h*4*t*(1-t),.07+.037*sin(pi*t)]
  g.tube(samples(24,point),d*.48,{steps:7})
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,[u,v,z]=point(t),s=i%2?1:-1
    const q=g.child(u,v,z,d*(.69+.411*sin(pi*t)),Math.atan2((8*t-4)*h,w))
    q.oval(0,0,.09,.66,.67,.66,8)
    blade(q.child(.146,-s*.097,.379,1.254,s*1.084),{width:.752,curl:.245,lobes:2,veins:false})
    for(let j=-1;j<=1;j++)q.oval(j*.286,s*(.33-.13*Math.abs(j)),.654,.185,.211,.195,6)
  }
}

export function trophies(g,k){
  // Helmet and breastplate to the left, sword across the cuirass to
  // the right, under the capital of the two winged figures.
  for(let i=-2;i<=2;i++)g.tube([[0,-.131,.041],[.142*i,.455,.047]],.019,{caps:true})
  for(const s of both)blade(g.child(s*.041,.166,.066,.369,s*.782),{veins:false})
  if(k<0)helmet(g.child(.01,.085,.113,.373,.103))
  else{
    g.slab([[-.224,.224],[-.135,.273],[0,.131],[.144,.281],[.239,.196],
      [.161,-.12],[.264,-.341],[-.247,-.361],[-.124,-.094]],.067,.129,.021)
    for(let i=-3;i<=3;i++)g.tube([[.041*i,-.082,.205],[.071*i,-.319,.231]],.023)
    g.tube([[-.227,-.327,.228],[.238,.237,.224]],.027)
    g.tube([[.109,.218,.248],[.231,.111,.248]],.023)
  }
  const cherub=g.child(0,.675,.145,.334)
  carvedFace(cherub,{brow:.018,smile:.026})
  for(const s of both)for(let i=0;i<3;i++)blade(cherub.child(s*.05,-.013,.074,.746+s*.085,
    s*(1.023-i*.223)),{width:.247,lobes:2,veins:false})
}
