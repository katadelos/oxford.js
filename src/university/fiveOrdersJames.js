import {Color} from 'three'
import {placed} from '../core/placement.js'
import {mouldings} from '../architecture/nearby.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'
import {carvedFace} from '../architecture/ornament/sculpture.js'
import {ash,honey,pale,shade} from './schoolsFabric.js'

// Alden (1903) p.9 and Clark, A Bodleian Guide (1906), pl.III, pp.9–10.
// Jackson's recut, ungilt group (Cole, Oxoniensia XXXIII, pp.104–5).
// The poses, books and cut lettering follow Will Pryce's Country Life
// elevation and Oxford GLAM's oblique. Hidden folds and depths inferred.
const {sin,cos,PI}=Math,tau=2*PI,sides=[-1,1]
const light='#e8d7b7',patina='#70816d',recess='#796248'
const taper={steps:5,scale:t=>1-.84*t}

// Carve sections about a moving centre. The crease travels from hip to
// hem, opening over the leg that bears the weight.
function robe(g,sections,folds=0,n=folds?4*folds:10){
  g.skin(sections.map(([y,x,z,w,d,depth=0,turn=0,dip=0])=>samples(n,t=>{
    const a=t*tau,r=depth*cos(folds*a+turn)
    return [x+(w+r)*sin(a),y+dip*sin(a),z+(d+r)*cos(a)]
  },true)),true,true,true)
}

// A single strip per incised stroke. The same cuts turn with the two
// fore-edges of the books and follow the bowed face of the canopy.
const cuts={
  A:'003860 1353',B:'00084867544303 4362614000',C:'6758180701105061',
  D:'000838576562413000',E:'68080060 0343',F:'000868 0343',G:'67581807011050616333',
  H:'0800 0363 6860',I:'3038 1858 1050',L:'080060',M:'0008336860',
  N:'00086068',O:'185867615010010718',P:'00084867654303',Q:'185867615010010718 3250',
  R:'00084867654303 3360',S:'671807053462615001',T:'0868 3830',V:'083068',X:'0860 0068',
  Æ:'003868 1353 383060','.':'3031'
}
function letters(f,text,width,height,project){
  const draw=mouldings(f,90),ink=new Color('#715138'),pitch=width/text.length
  for(const [i,ch] of Array.from(text).entries()){
    if(ch===' ')continue
    const point=(x,y)=>project((i+.5-text.length/2+(x-3)/8)*pitch,(y-4)*height/8)
    for(const line of cuts[ch].split(' ')){
      const xy=line.match(/../g)
      for(let j=1;j<xy.length;j++){
        const [a,b]=Array.from(xy[j-1],Number),[x,y]=Array.from(xy[j],Number)
        const k=.48/Math.hypot(x-a,y-b),u=(b-y)*k,v=(x-a)*k
        draw(ink,point(a-u,b-v),point(x-u,y-v),point(x+u,y+v),point(a+u,b+v))
      }
    }
  }
}

function dedication(f,g,w){
  const lines=[
    'REGNANTE D. IACOBO REGVM DOCTISSIMO',
    'MVNIFICENTISSIMO OPTIMO HÆ MVSIS',
    'EXTRVCTÆ MOLES. CONGESTA BIBLIOTHECA',
    'ET QVÆCVNQVE ADHVC DEERANT AD SPLEN',
    'DOREM ACADEMIÆ FELICITER TENTATA',
    'COEPTA ABSOLVTA. SOLI DEO GLORIA.'
  ]
  g.tint(honey).block(0,.56,-.01,2*w,1.12,.804,.048)
  for(const s of sides)g.block(s*(w-.042),.557,.76,.084,1.114,.082,.014)
  g.block(0,.038,.765,2*w,.076,.08,.014)
  g.block(0,1.048,.776,2*w,.072,.12,.012)
  g.block(0,1.116,-.01,2*w,.088,1.138,.018)
  lines.forEach((line,i)=>letters(f,line,(w-.16)*line.length/18,.096,
    (x,y)=>[x,.916-i*.151+y,.799]))
}

function volume(f,g,s){
  // Both covers turn out towards the court. The king's fingers come up
  // below the left volume, the University's hand under the right.
  const a=.46,x=s*.592,y=2.516,z=1.022
  const b=g.child(x,y,z,1,a)
  b.tint(ash).block(0,0,-.127,.351,.249,.124,.009)
  for(const v of [-.146,0])b.block(0,0,v,.384,.277,.025,.005)
  for(const v of [-.086,-.053])b.tint(shade).block(0,-.126,v,.331,.01,.009)
  const words=['HÆC','HABEO','QVÆ',s<0?'SCRIPSI':'DEDI']
  const turn=a-PI/2
  words.forEach((word,i)=>letters(f,word,.029*word.length,.034,(u,v)=>{
    v+=.078-i*.052
    return [x+u*cos(turn)-v*sin(turn),y+u*sin(turn)+v*cos(turn),z+.029]
  }))
}

function head(f,x,y,z,size,yaw,nod){
  const g=carving(f,{colour:light,size,range:185,transform:([a,b,c])=>{
    const v=b*cos(nod)-c*sin(nod),d=c*cos(nod)+b*sin(nod)
    return [x+a*cos(yaw)+d*sin(yaw),y+v,z+d*cos(yaw)-a*sin(yaw)]
  }})
  carvedFace(g)
  return g
}

function portrait(f){
  const g=head(f,0,3.061,.713,.516,-.04,.096)
  const hair=g.tint(honey)
  for(const s of sides){
    hair.tube([[0,-.158,.289],[s*.079,-.15,.292],[s*.178,-.211,.238],
      [s*.215,-.181,.188]],.044,taper)
    hair.tube([[s*.169,-.21,.16],[s*.141,-.332,.184],[s*.049,-.438,.186]],.071,taper)
    for(let i=0;i<3;i++)hair.tube([[s*.236,.24,.11-i*.09],[s*.337,.11,.101-i*.09],
      [s*.299,.019,.086-i*.098],[s*.336,-.139,.091-i*.121],
      [s*.261,-.235,.127-i*.116]],.065,taper)
  }
  robe(hair,[[-.465,0,.173,.036,.043],[-.333,0,.184,.156,.071],
    [-.26,0,.178,.124,.073]],5)
  // Crown hoop, open crosses and bowed ribs meeting under the orb.
  robe(g,[[.171,0,0,.319,.282],[.2,0,0,.355,.315],[.217,0,0,.327,.297],
    [.305,0,0,.347,.305],[.333,0,0,.381,.331]],0,16)
  for(let i=0;i<8;i++){
    const a=i*PI/4,p=(r,h)=>[r*sin(a),h,r*cos(a)]
    g.tube([p(.313,.306),p(.376,.408),p(.362,.481)],.048,{steps:5,caps:true})
    const [x,y,z]=p(.372,.418)
    g.tube([[x-.099*cos(a),y,z+.099*sin(a)],[x+.099*cos(a),y,z-.099*sin(a)]],
      .036,{steps:4,caps:true})
    if(!(i%2))g.tube([p(.349,.408),p(.29,.492),p(.139,.506),p(.013,.491)],.031)
  }
  robe(g,[[.478,0,0,.042,.04],[.562,0,0,.078,.078],[.62,0,0,.041,.04]],0,7)
  g.block(0,.66,-.016,.036,.137,.036)
  g.block(0,.675,-.016,.114,.038,.036)
}

function fingers(g,x,y,z,angle){
  const hand=g.child(x,y,z,1,angle)
  robe(hand,[[-.07,0,-.041,.067,.047],[-.022,0,0,.089,.046],[.023,0,.016,.08,.048]],0,7)
  for(let i=-1.5;i<=1.5;i++)hand.tube([[i*.036,-.024,.019],
    [i*.038,.029,.053],[i*.033,.103-.012*Math.abs(i),.038]],.021,
    {steps:4,scale:t=>1-.42*t,caps:true})
  hand.tube([[.057,-.038,-.029],[.099,.036,-.003],[.081,.091,.009]],.027,taper)
}

// A knife cut standing out of the folded garment. Keep the two slopes
// unequal: seen from below it is the hollow on one side that reads.
function pleat(g,line){
  g.skin(line.map(([x,y,z,r])=>[[-1,0],[-.31,.88],[.05,1],[.29,.86],[.63,.02]]
    .map(([u,v])=>[x+r*u,y,z+r*v])),false,false)
}

function lap(g,s){
  const leg=g.child(s*.291,0,0),advance=s<0?.061:0
  const shoe=leg.child(0,1.314,advance)
  // Squared welt, low instep and a transverse tie, turned outwards.
  const sole=[[-.096,.782],[.09,.778],[.156,1.076],[.131,1.123],[.019,1.157],[-.057,1.102]]
  shoe.tint(ash).skin([0,.038].map(y=>sole.map(([x,z])=>[s*x,y,z])),true,false,true)
  shoe.skin([[.036,1,0],[.086,.967,.019],[.126,.739,-.018],[.236,.658,-.066]]
    .map(([y,k,d])=>sole.map(([x,z])=>[s*x*k,y,.931+(z-.931)*k+d])),true,true,true)
  shoe.tint(honey).tube([[-s*.066,.112,1.058],[s*.047,.143,1.043],
    [s*.137,.091,1.039]],.022,{steps:4})
  // The hem doubles back under itself, leaving a narrow shadow above
  // each shoe. A deep central fold crosses the king's right knee.
  const cloth=[[1.469,s*.017,.848,.172,.162,.031],[1.476,s*.038,.866,.257,.24,.062,.25],
    [1.549,s*.021,.846,.257,.245,.05,.69,-.025*s],[1.657,s*.032,.816,.212,.243,.036,.863],
    [1.921,0,.826,.219,.266,.026,1.402],[2.151,-s*.016,.859,.184,.212,.017,.74],
    [2.229,-s*.021,.879,.067,.078]]
  robe(leg,cloth,6)
  pleat(leg,[[-.028*s,2.194,.914,.024],[-.088*s,2.11,1.008,.085],
    [-.079*s,1.766,1.052,.074],[-.031*s,1.576,1.086,.081],[.041*s,1.505,1.102,.064],
    [.058*s,1.462,1.061,.038]])
  pleat(leg,[[.044*s,2.174,.972,.012],[.088*s,2.079,1.006,.077],
    [.116*s,1.819,1.01,.081],[.164*s,1.612,.998,.063],[.214*s,1.543,1.035,.041],
    [.226*s,1.522,.993,.013]])
}

function king(f,g){
  g.tint(ash).block(0,1.613,.126,.896,.608,.635,.039)
  g.tint(ash).slab([[-.529,1.395],[.529,1.395],[.529,2.417],[.411,2.54],
    [.296,2.561],[.238,2.672],[-.238,2.672],[-.296,2.561],[-.411,2.54],[-.529,2.417]],.089,.274,.041)
  robe(g,[[1.88,0,.659,.407,.319,.024],[2.135,0,.61,.378,.27,.017],
    [2.405,0,.567,.336,.219,.02],[2.631,0,.582,.417,.238,.009],
    [2.783,0,.607,.323,.175],[2.853,0,.652,.127,.109],[2.984,0,.671,.112,.113]],6)
  for(const s of sides){
    lap(g,s)
    g.tint(honey).block(.494*s,1.933,.432,.139,.656,.463,.035)
    // Lion-mask terminals of the throne.
    const mask=g.child(s*.517,2.18,.913)
    robe(mask,[[ -.159,0,0,.036,.038],[-.085,0,.013,.092,.068],
      [.062,0,0,.109,.109],[.13,0,-.027,.082,.067]],0,8)
    mask.tint(shade).tube([[-.069,0,.081],[0,.015,.108],[.073,0,.082]],.024)
    mask.tube([[0,.071,.089],[0,-.022,.138],[0,-.056,.096]],.044)
    g.tube([[s*.299,2.581,.573],[s*.449,2.468,.653],
      [s*.5,2.378,.803],[s*.539,2.34,.979]],.136,{steps:9,scale:t=>1-.45*t})
    fingers(g,s*.55,2.346,1.009,s*.317)
    volume(f,g,s)
    // Turned-back mantle over the shoulders, and the collar of the order.
    g.skin(samples(6,t=>{
      const a=t*1.662
      return [[s*.133*sin(a),2.808,.62+.177*cos(a)],[s*.337*sin(a),2.689,.623+.256*cos(a)],
        [s*.431*sin(a),2.587-.083*sin(2*a),.612+.289*cos(a)],
        [s*.418*sin(a),2.604-.084*sin(2*a),.606+.247*cos(a)]]
    }))
    g.tint(honey).tube(samples(8,t=>[s*.363*sin(1.61*t),2.661+.036*t,.62+.286*cos(1.61*t)]),.028)
    pleat(g,[[.141*s,2.623,.827,.065],[.188*s,2.53,.819,.099],
      [.272*s,2.448,.747,.078],[.304*s,2.312,.716,.021]])
    g.tube([[.342*s,2.684,.641],[.334*s,2.642,.824],[.191*s,2.53,.911],
      [.044*s,2.542,.931]],.026)
    g.tube([[s*.055,2.556,.855],[s*.056,2.296,.816],[s*.01,2.159,.914]],.018)
  }
  robe(g,[[1.368,-.054,.918,.047,.079,.015],[1.472,-.061,.894,.112,.192,.032],
    [1.812,.012,.78,.099,.249,.033,2.11],[2.029,-.068,.76,.134,.261,.04,1.21],
    [2.246,-.182,.712,.158,.151,.024]],4)
  pleat(g,[[-.133,2.177,.896,.061],[-.012,2.039,1.006,.069],
    [.022,1.853,1.01,.093],[-.014,1.631,1.019,.1],[-.073,1.478,1.052,.102],
    [-.058,1.405,1.012,.041]])
  g.oval(0,2.528,.917,.087,.089,.033,8)
  g.tint(honey).tube(samples(10,t=>[.065*sin(tau*t),2.528+.066*cos(tau*t),.948],true),
    .012,{steps:4,loop:true})
  for(let j=0;j<4;j++)g.tint(honey).block(0,2.391-j*.067,.793+j*.022,.087,.04,.057,.012)
  // Starched ruff with a folded lower edge.
  robe(g,[[2.716,0,.653,.154,.126],[2.764,0,.662,.241,.207,.017],
    [2.838,0,.661,.268,.227,.023],[2.847,0,.661,.131,.143]],15,36)
  portrait(f)
}

function fame(f,g){
  // One folded wing occupies the strip between the shifting hem and jamb.
  const wing=g.tint(honey)
  robe(wing,[[2.164,-2.129,.301,.031,.038],[2.446,-2.023,.336,.142,.1],
    [2.626,-1.91,.384,.23,.118],[2.82,-1.906,.392,.227,.138],
    [2.928,-2.016,.389,.122,.108],[2.97,-2.027,.373,.055,.067]])
  for(let i=0;i<7;i++){
    const x=-2.199+.068*i
    const feather=g.tint(i%2?light:pale)
    robe(feather,[[2.02+i*.089,x-.016,.311+.019*i,.015,.021],
      [2.259+i*.065,x,.395+.012*i,.047,.039],[2.532+i*.025,x+.024,.449+.01*i,.061,.049],
      [2.763,x+.086,.465,.039,.028]],0,6)
    g.tube([[x+.129,2.889-.007*i,.413],[x+.066,2.778,.508],[x+.017,2.654,.507]],.052,taper)
  }

  // Wind drives the skirt towards the foot braced against the left edge.
  robe(g,[[1.368,-1.615,.566,.367,.211,.046],
    [1.51,-1.607,.569,.341,.231,.037,-.53,.022],
    [1.812,-1.491,.579,.339,.224,.042,-1.377,.071],
    [2.11,-1.455,.558,.281,.235,.035,-2.112,.033],
    [2.38,-1.48,.554,.221,.187,.019,-1.981],
    [2.62,-1.488,.586,.287,.237,.014,-2.3],
    [2.816,-1.539,.564,.317,.208,.014,-2.524],
    [2.933,-1.582,.589,.161,.126],
    [3.071,-1.612,.633,.109,.107]],7)
  robe(g,[[1.362,-1.911,.726,.116,.161],[1.426,-1.892,.713,.112,.134],
    [1.483,-1.863,.667,.096,.108],[1.548,-1.838,.569,.051,.062]])
  pleat(g,[[-1.34,2.441,.63,.057],[-1.381,2.149,.742,.124],[-1.523,1.875,.742,.128],
    [-1.719,1.669,.682,.107],[-1.884,1.541,.566,.031]])
  pleat(g,[[-1.373,2.398,.669,.029],[-1.265,2.094,.693,.092],
    [-1.381,1.775,.738,.11],[-1.531,1.369,.743,.071]])
  pleat(g,[[-1.69,2.857,.693,.055],[-1.534,2.754,.801,.088],
    [-1.489,2.522,.765,.066],[-1.508,2.303,.743,.019]])
  const face=head(f,-1.622,3.16,.607,.483,.837,-.256)
  for(const s of sides)for(let j=0;j<3;j++){
    const k=.157*j
    face.tint(honey).tube([[s*.161,.326,.15-k],[s*.284,.272,.194-k],
      [s*.329,.148,.132-k],[s*.306,-.037,.11-k],[s*.367,-.182,.112-k],
      [s*.322,-.364,.068-k],[s*.462,-.532,.09-k]],.079,{scale:t=>1-.639*t})
  }
  robe(face,[[.168,0,-.067,.301,.233],[.266,0,-.036,.345,.316,.033],
    [.389,0,-.04,.26,.214,.021],[.427,0,-.041,.074,.116]],6)

  g.tube([[-1.698,2.786,.629],[-1.587,2.579,.726],[-1.442,2.494,.867],
    [-1.192,2.478,.93],[-.883,2.451,.953]],.132,{steps:9,scale:t=>1-.54*t})
  robe(g,[[2.392,-1.597,.753,.09,.064],[2.484,-1.557,.762,.137,.152,.024],
    [2.631,-1.643,.723,.152,.157,.015],[2.762,-1.661,.6,.145,.178]],5)
  fingers(g,-.849,2.461,.985,-1.414)

  // The other sleeve hangs open below the arm that holds the trumpet.
  robe(g,[[1.929,-1.189,.503,.034,.033],[2.122,-1.207,.554,.102,.081,.023],
    [2.422,-1.199,.551,.116,.107,.019],[2.648,-1.163,.597,.121,.114,.014],
    [2.705,-1.177,.594,.094,.086]],4)
  g.tube([[-1.346,2.753,.58],[-1.118,2.648,.62],[-1.086,2.809,.698],
    [-1.095,2.988,.87]],.117,{steps:8,scale:t=>1-.57*t})
  fingers(g,-1.074,2.912,.912,.346)
  const horn=g.tint(patina)
  const mouth=[-1.521,3.09,.696],lip=[-.864,2.851,1.071]
  const bell=(t,r)=>samples(10,k=>{
    const a=k*tau
    return mouth.map((d,i)=>d+t*(lip[i]-d)+r*([.393,.919,0][i]*sin(a)+
      [-.45,.19,.878][i]*cos(a)))
  },true)
  horn.skin([bell(0,.017),bell(.823,.022),bell(.942,.041),
    bell(.991,.096),bell(1,.098),bell(1,.074),bell(.899,.013)],true)
}

function university(f,g){
  // The bent knee reaches towards the throne. The material pulled tight
  // around it is followed all the way to the pool beyond the heels.
  robe(g,[[1.425,1.605,.511,.575,.298,.041,.72],
    [1.521,1.603,.507,.534,.304,.038,1.2,-.06],
    [1.69,1.454,.494,.373,.317,.035,1.819,-.042],
    [1.982,1.451,.485,.27,.252,.027,2.754],
    [2.204,1.449,.491,.216,.196,.02,3.159],
    [2.388,1.458,.528,.256,.213,.017,3.448],
    [2.593,1.418,.527,.251,.171,.018],
    [2.75,1.383,.531,.112,.106]],7)
  for(let i=0;i<3;i++){
    const a=i*.127
    g.tube([[1.578-a,2.229,.622+a*.53],[1.623-a,1.834,.699+a*.44],
      [1.823-a,1.636,.702+a*.462],[2.112-a,1.531,.667+a*.43],
      [2.171-a,1.479,.609+a*.31]],.064,taper)
  }
  head(f,1.373,2.866,.55,.473,-.79,-.143)
  // Turn the whole opening with her head, keeping the cheeks clear
  // in profile. The two selvedges climb to the same fold over the brow.
  const hood=[[3.083,.036],[3.055,.131],[2.978,.176],[2.864,.191],
    [2.714,.221],[2.587,.339]].map(([y,r],i)=>samples(16,t=>{
      const a=.25+(4.2+.017*i*i)*t,d=r+.004*i*cos(a*8)
      return [1.396+d*sin(a),y+.004*i*cos(a*6),.54+1.15*d*cos(a)]
    }))
  g.skin(hood)
  g.tube([...hood.map(row=>row[0]).reverse(),...hood.map(row=>row.at(-1))],.027)
  g.tube(hood.at(-1),.019)
  g.tube([[1.286,2.487,.475],[1.112,2.272,.519],[.964,2.304,.767],
    [.816,2.426,.923]],.111,{steps:8,scale:t=>1-.56*t})
  fingers(g,.799,2.448,.943,.811)
  g.tube([[1.602,2.526,.51],[1.663,2.358,.73],[1.539,2.298,.824],
    [1.184,2.261,.858]],.129,{steps:8,scale:t=>1-.52*t})
  fingers(g,1.156,2.263,.874,1.614)
  g.tube([[1.673,2.522,.69],[1.722,2.378,.733],[1.683,2.241,.759],
    [1.633,2.183,.693],[1.644,2.097,.713]],.048,taper)
}

function throneFoot(g){
  // Little shield-bearing lions stand on the tablet lip, below the king.
  const lion=g.tint(honey)
  robe(lion,[[1.16,0,.776,.099,.138],[1.299,0,.781,.127,.146],
    [1.562,0,.794,.11,.126],[1.663,0,.781,.117,.119],
    [1.756,0,.813,.098,.094,.017],[1.827,0,.786,.037,.052]],5,12)
  for(const s of sides){
    g.tube([[s*.076,1.524,.838],[s*.132,1.448,.846],[s*.094,1.195,.861]],.038)
    g.tube([[s*.069,1.607,.837],[s*.128,1.514,.953],[s*.054,1.544,.997]],.039)
    lion.tube([[s*.079,1.741,.803],[s*.074,1.793,.809]],.029,taper)
  }
  g.slab([[-.125,1.562],[.125,1.562],[.094,1.345],[0,1.22],[-.094,1.345]],
    .893,.086,.014)
  g.tint(recess).tube([[-.063,1.746,.886],[0,1.709,.923],[.062,1.746,.887]],.017)
  robe(g,[[1.628,0,.891,.036,.038],[1.685,0,.901,.072,.059],[1.706,0,.906,.051,.047]],0,7)
}

function niche(g,h,w){
  const bed=g.tint(honey),back=g.tint(recess)
  // Three blind arches turn into a shallow half-round recess. Keep the
  // floor of the niche forward of the swept robe and the shoe tips.
  const section=(a,y,d=0)=>[.915*sin(a),y,.506-.476*cos(a)+d]
  const path=(y,d)=>samples(21,t=>section(PI*(t-.5),y,d))
  back.skin([path(1.156),path(h+.012)])
  for(let i=0;i<4;i++){
    const a=(i/3-.5)*PI,[x,,z]=section(a,0,.049)
    robe(g.tint(shade),[[1.173,x,z,.065,.065],[h-.85,x,z,.053,.053],
      [h-.825,x,z,.081,.081],[h-.767,x,z,.058,.058],[h-.738,x,z,.088,.088]],0,8)
    if(i<3){
      const arc=samples(10,t=>section(a+PI/6*(1-cos(PI*t)),h-.754+.413*sin(t*PI),.05))
      g.tint(shade).tube(arc,.032,{steps:5})
    }
  }
  g.tint(ash).block(0,1.237,.131,1.221,.154,1.075,.015)
  for(const s of sides){
    const rib=g.child(s*.755,0,0)
    throneFoot(rib)
    const field=bed.child(s*(w+.884)/2,0,0)
    field.block(0,.5*(h+.806),-.022,w-.88,h-1.498,.209,.018)
    field.block(0,h-.184,-.013,w-.88,.411,.191)
    bed.block(s*.907,h/2+.415,.187,.063,h-1.437,.333)
    bed.block(s*(w-.041),h/2+.34,.17,.082,h-1.585,.173,.013)
    const steps=[[w-.045,h-.476],[w-.169,h-.476],[w-.169,h-.394],
      [w-.35,h-.394],[w-.35,h-.329],[1.049,h-.329],[1.049,h-.038],[.904,h-.038]]
    for(const [offset,z] of [[0,.339],[.061,.287]])
      g.tube(steps.map(([x,y])=>[s*x,y+offset,z]),.039,
        {section:[[-1,-1],[1,-1],[1,1],[-1,1]],caps:true})

    // Small obelisks centred above the two receivers.
    const cap=g.child(1.597*s,h-.302,.62)
    cap.block(0,-.031,-.478,.42,.105,.679,.014)
    cap.block(0,-.115,-.465,.217,.083,.59,.011)
    cap.block(0,-.177,-.465,.136,.064,.491,.01)
    const seat=[[-.198,.019],[.198,.019],[.104,.253],[-.104,.253]]
    const bore=samples(8,t=>[.089*cos(PI*t),.089+.074*sin(PI*t)])
    cap.contour([-.139,.137].map(z=>({path:seat,holes:[bore],z})))
    cap.block(0,.264,-.135,.233,.056,.269,.009)
    cap.skin([.293,.714].map((y,i)=>{
      const r=i?.011:.064
      return [[-r,y,-r],[r,y,-r],[r,y,r],[-r,y,r]]
    }),true,false,true)
  }
  robe(g,[[1.153,-1.57,.536,.541,.467],[1.363,-1.57,.536,.541,.467]],0,18)
  g.block(1.581,1.292,.16,1.184,.265,.853,.022)
}

function canopy(f,g,h){
  // Centre of the rib fan on the seat axis, inside the front edge.
  // The flanking cornice stops either side of this drum.
  const rim=(r,y,a)=>[r*sin(a),h+y,.501+r*cos(a)]
  const arc=(r,y)=>samples(24,t=>rim(r,y,PI*(t-.5)))
  const lip=[[.887,-.314],[.933,-.309],[.936,-.277],[.898,-.26],[.897,-.067],
    [.956,-.021],[.957,.021],[.911,.034],[.919,.083],[.823,.108]]
  const c=g.tint(honey)
  c.block(0,h+.4,-.01,2.12,.88,.519)
  c.block(0,h+.706,.488,2.12,.116,.173,.018)
  g.block(0,h+.796,.48,2.12,.088,.29,.013)
  for(let i=1;i<lip.length;i++)g.skin([arc(...lip[i-1]),arc(...lip[i])])
  g.tint(ash).skin([arc(.827,.103),arc(.692,.369),arc(.342,.563),arc(.019,.665)])
  const shell=g.tint(shade)
  // Compress the rear half of each rib into the depth of the niche.
  const underside=(r,y,a)=>[r*sin(a),h+y,.501+r*cos(a)*(cos(a)<0?.53:1)]
  shell.skin([[.892,-.31],[.776,-.212],[.514,-.132],[.103,-.089]]
    .map(([r,y])=>samples(32,t=>underside(r,y,t*tau),true)),true)
  for(let i=0;i<24;i++){
    const a=tau*i/24
    shell.tube([[.129,-.106],[.514,-.141],[.785,-.228],[.884,-.315]]
      .map(([r,y])=>underside(r,y,a)),.019,{steps:4})
  }
  robe(shell,[[h-.352,0,.528,.029,.029],[h-.281,0,.528,.112,.108,.014],
    [h-.194,0,.528,.096,.096],[h-.139,0,.528,.165,.165,.023],[h-.049,0,.528,.164,.165]],8,16)
  letters(f,'BEATI PACIFICI',1.389,.093,(u,v)=>rim(.902,v-.156,u/.902))

  // The weathering retreats between seven projecting diamond points.
  for(let i=-3;i<=3;i++){
    const a=i*.463
    const station=(y,w)=>samples(4,t=>rim(.856,y,a).map((p,j)=>
      p+[w*sin(t*tau+a),0,w*cos(t*tau+a)][j]),true)
    g.skin([[.023,.096],[.316,.075],[.341,.101],[.478,.006]]
      .map(([y,w])=>station(y,w)),true,false,true)
  }
}

function strapwork(g){
  g.tint(ash).block(0,.44,-.012,5,.88,.33)
  const scroll=g.tint(honey)
  for(const t of sides)for(const s of sides){
    const rail=(x,y,z=.378)=>[s*x,.44+t*y,z]
    for(const [x,d] of [[.588,-1],[1.972,1]]){
      const path=samples(12,u=>{
        const a=2.64*PI*u,r=.151-.131*u
        return rail(x+d*r*cos(a),.212+r*sin(a))
      })
      path.unshift(rail(x+d*.171,-.003))
      scroll.tube(path,.039,{section:[[-1,-1.61],[1,-1.61],[1,.56],[.69,1],[-.69,1],[-1,.56]]})
      g.tube([rail(x-d*.043,.343),rail(x-d*.249,.303),rail(x-d*.327,.231),
        rail(1.22,.254)],.032,{steps:5})
    }
    g.tube([rail(2.5,.303),rail(2.388,.296),rail(2.217,.15),
      rail(2.111,.16)],.034,{steps:5})
    g.tube([rail(.076,.287),rail(.288,.29),rail(.351,.141),rail(.466,.133)],
      .033,{steps:5})
    for(let j=0;j<3;j++){
      const x=2.125+.079*j
      g.tube([rail(x,.004),rail(x+.081,.046),rail(x+.143,.124)],.043,taper)
    }
  }
  for(const s of sides){
    for(const x of [.471,2.11])g.block(s*x,.44,.308,.151,.088,.147,.017)
    g.block(s*1.1,.049,.269,.58,.098,.576,.019)
  }
  robe(g,[[0,0,.657,.27,.221],[.058,0,.657,.217,.204],
    [.136,0,.657,.178,.171],[.216,0,.657,.243,.217,.029],
    [.296,0,.657,.323,.273,.035],[.33,0,.657,.273,.26],
    [.363,0,.657,.351,.298],[.399,0,.657,.346,.298]],9,24)
}

function virtue(g,id){
  // Peace on Justice's right, Plenty on her left. Carry the sash in
  // opposite directions and part Plenty's robe over her advanced knee.
  const hand=id||-1
  robe(g,[[0,0,0,.169,.134,.021],[.046,0,0,.173,.123,.021,.39],
    [.269,-.022,.012,.143,.125,.021,1.318,.044*hand],
    [.476,.009,0,.14,.109,.017,1.922],
    [.676,.009,0,.107,.094,.009],
    [.761,.002,0,.134,.104,.008],[.848,0,0,.14,.089],
    [.902,0,.013,.061,.052],[.966,0,.013,.048,.052]],5)
  pleat(g,[[.073*hand,.684,.056,.061],[.093*hand,.519,.107,.067],
    [.018*hand,.316,.131,.071],[-.072*hand,.112,.136,.042],
    [-.092*hand,.012,.112,.032]])
  g.tube([[-hand*.106,.864,.047],[0,.786,.114],[hand*.146,.728,.054],
    [hand*.176,.598,.063],[hand*.103,.371,.136],[-hand*.069,.254,.106]],.032,taper)
  robe(g,[[.911,0,.071,.021,.04],[.938,0,.057,.052,.06],[.976,0,.033,.072,.081],
    [1.002,0,.027,.075,.077],[1.041,0,.028,.076,.085],[1.08,0,.02,.055,.064],
    [1.099,0,.02,.032,.034]],0,12)
  g.tube([[0,1.024,.103],[0,.972,.132],[0,.962,.104]],.013,{steps:6})
  g.tint(shade).tube([[-.025,.944,.113],[0,.945,.123],[.025,.944,.113]],.004)
  g.tube([[-.017,.938,.11],[0,.935,.118],[.017,.938,.11]],.006)
  robe(g.tint(honey),[[1.031,0,.009,.083,.092,.004],[1.071,0,.012,.085,.085,.008],
    [1.094,0,.013,.044,.048,.006]],6,15)
  for(const s of sides){
    for(const d of [0,.052])g.tint(honey).tube([[0,1.082,.047-d],[s*.047,1.067,.079-d],
      [s*.068,1.046,.066-d],[s*.086,.997,.036-d],[s*.074,.958,.047-d],
      [s*.093,.93,.055-d],[s*.079,.899,.034-d],[s*.105,.874,.038-d]],.021,{steps:5,scale:t=>1-.52*t})
    if(id){
      g.tube([[s*.005,1.015,.109],[s*.044,1.024,.101],[s*.066,1.006,.073]],.011,taper)
      g.tint(shade).tube([[s*.014,.997,.109],[s*.033,.995,.111],[s*.054,.997,.093]],.006,{steps:4})
    }
    if(id>=0){
      const handY=id?.589:.784
      g.tube([[s*.124,.81,.028],[s*.161,.689,.092],
        [s*.112,.647,.159],[s*.127,handY,.19]],.051,{scale:t=>1-.431*t})
      robe(g,[[handY-.032,s*.13,.193,.023,.027],[handY,s*.13,.201,.039,.032],
        [handY+.027,s*.128,.211,.031,.025]],0,7)
    }
  }
  if(id===0){
    // Blindfold, raised sword, and two suspended pans. The central
    // bearing and both hanging points belong to the same balance.
    robe(g.tint(ash),[[.993,0,.039,.092,.079],[1.043,0,.039,.097,.076]],0,9)
    const metal=g.tint(patina)
    metal.slab([[-.136,.692],[-.153,1.206],[-.128,1.302],
      [-.105,1.206],[-.118,.692]],.184,.024,.006)
    metal.block(-.129,.847,.17,.118,.024,.051)
    metal.tube([[.137,.721,.197],[.137,.91,.197]],.011)
    metal.tube([[-.017,.858,.196],[.137,.883,.196],[.291,.858,.196]],.01)
    for(const x of [-.017,.291]){
      for(const s of sides)metal.tube([[x,.855,.196],[x+s*.058,.696,.196]],.006,{steps:4})
      robe(metal,[[.657,x,.196,.018,.018],[.695,x,.196,.069,.064],[.701,x,.196,.07,.066]],0,8)
    }
  }else if(id<0){
    g.tube([[-.123,.817,.016],[-.153,.674,.05],[-.177,.513,.066]],.039)
    g.tube([[.112,.8,.034],[.163,.705,.065],[.122,.653,.158],[-.083,.68,.161]],.044)
    for(const s of sides){
      const bird=g.child(s*.044,.686,.167,.96,s*.188)
      robe(bird,[[0,0,0,.032,.032],[.047,0,.005,.043,.043],
        [.107,-.008,0,.021,.024],[.129,-.009,0,.015,.014]],0,6)
      bird.tube([[0,.051,.03],[s*.074,.02,.031],[s*.089,-.024,.021]],.016,taper)
    }
  }else{
    robe(g,[[.389,.199,.163,.015,.017],[.422,.133,.184,.044,.039],
      [.513,.092,.173,.067,.077,.013],[.582,.013,.179,.098,.083,.013],
      [.648,-.072,.154,.103,.085,.009],[.721,-.117,.107,.116,.104]],4,12)
    for(let i=0;i<5;i++){
      const a=tau*i/5
      g.tint(honey).oval(-.118+.083*cos(a),.724+.042*sin(a),.118+.067*sin(a),.039,.042,.038,5)
    }
    g.tube([[-.069,.69,.184],[.053,.543,.211],[.157,.394,.166],
      [.057,.229,.171],[.08,.144,.134]],.044,taper)
  }
}

export function kingsPanel(f,bottom,top,halfWidth){
  const panel=placed(f,0,0,0,bottom),h=top-bottom
  const g=carving(panel,{colour:pale})
  dedication(panel,g,halfWidth)
  niche(g,h,halfWidth)
  const figures=g.tint(light)
  king(panel,figures)
  fame(panel,figures)
  university(panel,figures)
  canopy(panel,g,h)
  const parapet=g.child(0,h+.84,0)
  strapwork(parapet)
  for(const s of sides)virtue(parapet.child(1.1*s,.098,.624,1.068),s)
  virtue(parapet.child(0,.398,.667,1.281),0)
}
