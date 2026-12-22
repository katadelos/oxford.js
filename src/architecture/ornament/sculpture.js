// Freestanding figures and carved heads use +Y up and +Z out.
// The workshop examples are generic motifs, not attributions to a site.
import {statue} from '../../activity/people/statue.js'
import {carving,blade,flower,carvedLeaf} from './relief.js'
import {insetContour} from '../stoneTrace.js'
import {samples} from '../geometry/surfaces.js'

const {sin,cos,PI}=Math,tau=2*PI,sides=[-1,1]

// Strokes on a six by eight stonecutter's grid. Accept surveyed polylines
// for ligatures, punctuation and variant letter forms. The baseline is y.
const roman={
  A:'003860 1353',B:'00084867544303 4362614000',C:'6758180701105061',
  D:'000838576562413000',E:'68080060 0343',F:'000868 0343',G:'67581807011050616333',
  H:'0008 0363 6068',I:'3038 1858 1050',J:'0868 58521001',
  K:'0800 0368 2360',L:'080060',M:'0008336860',N:'00086068',O:'185867615010010718',
  P:'00084867654303',Q:'185867615010010718 3260',R:'00084867654303 3360',
  S:'671807053462615001',T:'0868 3830',U:'080110506168',V:'083068',W:'0810355068',
  X:'0860 0068',Y:'083368 3330',Z:'08680060',
  0:'185867615010010718',1:'173830 1050',2:'0718586765030060',3:'08683463615000',
  4:'50580262',5:'6808045463615000',6:'580701105061635404',7:'086820',
  8:'185867654425070818 4403011050616344',9:'105061671807051464'
}
export function inscription(f,{text,height=.13,advance=.86,glyphs={},...o}){
  const g=carving(f,o),letters=Array.from(text.toUpperCase())
  for(const [i,ch] of letters.entries()){
    if(ch===' ')continue
    if(!glyphs[ch]&&!roman[ch])throw Error('Supply a traced glyph for '+ch)
    const strokes=glyphs[ch]??roman[ch].split(' ').map(line=>line.match(/../g).map(p=>[+p[0],+p[1]]))
    const b=g.child((i-(letters.length-1)/2)*advance*height,0,0,height/8)
    for(const line of strokes)b.tube(line.map(([x,y])=>[x-3,y,.09]),.37,
      {section:[[-1,-.5],[1,-.5],[.44,.5],[-.44,.5]],caps:true})
  }
}

// Sections run from chin to crown. Share the cheek, brow, lips and nose
// with the smaller face under the caryatid's basket.
export {face as carvedFace}
function face(g,{gaze=0,brow=0,smile=0}={}){
  const shadow=g.child(0,0,0,1,0,.59)
  g.skin([[-.38,.064,.086,.139],[-.319,.172,.144,.088],[-.179,.252,.215,.008],
    [.014,.295,.252,0],[.199,.297,.252,-.014],[.338,.217,.212,-.032],[.396,.069,.093,-.03]]
    .map(([y,w,d,z])=>samples(16,t=>[w*sin(t*tau),y,z+d*cos(t*tau)],true)),true,true,true)
  for(const s of sides){
    g.oval(s*.28,-.024,-.008,.062,.102,.056,7)
    g.oval(s*.149,-.087,.166,.112,.096,.052)
    shadow.oval(s*.116,.025,.223,.079,.034,.031)
    g.oval(s*.119,.026,.233,.065,.024,.029)
    shadow.oval(s*.108+gaze,.024,.259,.014,.014,.006,6)
    g.tube([[.013*s,.058+brow,.234],[.086*s,.088+brow*.5,.244],[.155*s,.102,.223],[.231*s,.073,.155]],
      .041,{scale:t=>1-.63*t})
    g.oval(s*.049,-.121,.252,.043,.031,.039,7)
    g.tube([[0,-.199,.226],[.043*s,-.191,.235],[.111*s,-.21,.199]],.022,{scale:t=>1-.74*t})
  }
  g.skin([[.093,.04,.211,.063],[-.081,.044,.25,.087],[-.119,.058,.256,.091],[-.154,.029,.229,.046]]
    .map(([y,w,z,d])=>samples(8,t=>[w*cos(t*tau),y,z+d*sin(t*tau)],true)),true,true,true)
  shadow.tube([[-.108,-.21+smile,.193],[0,-.211,.231],[.108,-.21+smile,.193]],.009)
  g.oval(0,-.229,.208,.086,.021,.034)
}

function foliateHead(g,expression){
  face(g,expression)
  for(let i=-3;i<=3;i++){
    const a=.478*i
    blade(g.child(-.166*sin(a),.185*cos(a),.146,.39,a,.88),{width:.74,lobes:2,curl:.24})
  }
  for(const s of sides){
    g.tube([[s*.083,-.21,.203],[s*.19,-.228,.211],[s*.284,-.141,.197],[s*.332,-.013,.145]],
      .029,{scale:t=>1-.49*t})
    for(let i=0;i<3;i++)blade(g.child(s*(.124+.071*i),-.189+i*.023,.159,
      .367-i*.027,-s*(2.77-.666*i)),{width:.72,curl:.24,lobes:2})
  }
  carvedLeaf(g.child(.024,-.264,.197,.318,PI))
}

export function greenMan(f,o={}){ foliateHead(carving(f,o),o.expression) }

export function boss(f,{mask=false,...o}={}){
  const g=carving(f,o)
  g.oval(0,0,.022,.5,.5,.154,18)
  g.tube(samples(24,t=>[.47*sin(t*tau),.47*cos(t*tau),.07],true),.042,{loop:true})
  if(mask)foliateHead(g.child(0,0,.192,.79),o.expression)
  else flower(g.child(0,0,.14,.87))
}

export function keystone(f,{mask='green',width=.8,depth=.24,...o}={}){
  const g=carving(f,o)
  g.slab([[-.34*width,-.5],[.34*width,-.5],[width/2,.5],[-width/2,.5]],0,depth,.042)
  g.block(0,.468,0,width*1.1,.096,depth+.051,.014)
  if(mask==='green')foliateHead(g.child(0,-.021,depth,.79*width),o.expression)
  else if(mask)face(g.child(0,0,depth,width),o.expression)
}

const heater=[[-.5,.53],[.5,.53],[.483,.061],[.435,-.158],[.33,-.321],[.196,-.451],
  [0,-.57],[-.196,-.451],[-.33,-.321],[-.435,-.158],[-.483,.061]]
// A device may be a motif emitter or measured layers in shield
// coordinates. Keep open counters and drillings in the trace.
function bearing(g,device){
  if(typeof device==='function')return device(g)
  for(const {stations,x=0,y=0,z=0,size=1,angle=0,shade=1} of device)
    g.child(x,y,z,size,angle,shade).contour(stations)
}
function escutcheon(g,{outline=heater,charge,edge=[[0,.029],[.052,0],[.094,.008],[.111,0],[.126,.031]]}){
  g.contour(edge.map(([z,d])=>({z,path:insetContour(outline,d)})))
  if(charge)bearing(g.child(0,0,edge.at(-1)[0]),charge)
}

export function shield(f,o={}){ escutcheon(carving(f,o),o) }

export function coronet(g){
  g.slab([[-.39,0],[.39,0],[.526,.38],[.244,.192],[0,.43],[-.244,.192],[-.526,.38]],0,.137,.016)
  g.block(0,.043,0,.85,.086,.18,.012)
  for(let i=-2;i<=2;i++){
    const x=i*.248,y=i===0?.42:Math.abs(i)===2?.37:.2
    g.oval(x,y,.094,.052,.055,.067)
    if(!(i%2))flower(g.child(x*.75,.118,.131,.14),5)
  }
}
// A demi-lion rising from a twisted wreath. Other devices can share
// the same seat on the helm without changing the shield or mantling.
function demiLion(g){
  g.skin([[0,.25,.11],[.24,.187,.154],[.418,.263,.173],[.534,.119,.093]]
    .map(([y,w,d])=>samples(14,t=>[w*sin(tau*t),y,d*cos(tau*t)],true)),true,true,true)
  beastHead(g.child(0,.613,.081,.77))
  for(const s of sides){
    g.tube([[s*.13,.337,.023],[s*.308,.194,.087],[s*.435,.514,.123]],.083,{scale:t=>1-.35*t})
    for(let j=-1;j<=1;j++){
      const x=s*.435+j*.042
      g.oval(x,.54,.137,.031,.059,.044,7)
      g.tube([[x,.571,.158],[x,.604,.179],[x-s*.021,.616,.21]],.022,{scale:t=>1-.9*t})
    }
  }
}
function wreathCrest(g,device=demiLion){
  bearing(g.child(0,.068,0,.95),device)
  for(const k of sides)g.tube(samples(48,t=>[t-.5,.044+.042*sin(PI*8*t)*k,.043*cos(PI*8*t)*k]),
    .052,{caps:true})
}
export function crest(f,{device,...o}={}){ wreathCrest(carving(f,o),device) }

export function arms(f,{size=1,charge,outline,crest=coronet,...o}={}){
  const g=carving(f,{...o,size})
  for(const s of sides){
    const p=samples(15,t=>[s*(.177+.457*sin(PI*t)),.47-.9*t,.031+.035*sin(tau*t)])
    g.tube(p,.042)
    for(let j=2;j<=12;j+=2){
      const [x,y,z]=p[j]
      carvedLeaf(g.child(x,y,z,.256,-s*(.47+j*.085)),{veins:false})
    }
  }
  escutcheon(g.child(0,0,.041),{outline,charge})
  if(crest)bearing(g.child(0,.513,.046,.782),crest)
}

function beastHead(g){
  const dark=g.child(0,0,0,1,0,.47)
  g.oval(0,.028,0,.315,.285,.239,14)
  for(const s of sides){
    g.oval(.277*s,.216,-.004,.085,.121,.068)
    dark.oval(.277*s,.221,.041,.048,.072,.037)
    dark.oval(.144*s,.067,.202,.076,.048,.031)
    g.oval(.143*s,.066,.216,.044,.033,.024)
    dark.oval(.135*s,.064,.238,.014,.021,.008,6)
    g.tube([[.051*s,.081,.228],[.157*s,.147,.201],[.282*s,.128,.079]],.041)
    g.oval(.097*s,-.072,.222,.128,.084,.112)
    for(let j=0;j<3;j++)g.tube([[s*.202,.024-j*.05,.125],[s*.32,-.06-j*.08,.116],
      [s*(.351-.031*j),-.238-j*.077,.109]],.071,{scale:t=>1-.91*t})
  }
  dark.oval(0,-.005,.314,.089,.051,.056,8)
}

// Hollow barrel passes from the wall to the lip, sloping down away
// from the stone. Below the snout leave a clear, dark mouth.
export function gargoyle(f,{length=1.22,...o}={}){
  const g=carving(f,o),head=g.child(0,-.061*length,length)
  // Tie the jaw and fangs to the fall of the bore at the outlet.
  beastHead(head.child(0,.154,0))
  const dark=g.child(0,0,0,1,0,.39)
  const bore=(z,w,h)=>samples(14,t=>[w*cos(tau*t),-.19-.061*z+h*sin(tau*t),z],true)
  const lip=length+.39
  dark.skin([bore(0,.101,.063),bore(lip,.101,.063)],true)
  g.skin([bore(0,.101,.063),bore(0,.21,.148),bore(length,.213,.175),
    bore(length+.212,.181,.19),bore(lip-.04,.161,.128),bore(lip,.138,.091),bore(lip,.101,.063)],true)
  for(const s of sides){
    head.tube([[.171*s,.29,0],[.241*s,.47,-.074],[.206*s,.592,-.173]],.082,{scale:t=>1-.955*t})
    head.tube([[.123*s,.041,.264],[.117*s,-.139,.287]],.036,{scale:t=>1-.92*t})
    g.tube([[s*.16,-.264,.024],[s*.257,-.421,.312],[s*.23,-.28-.061*length,length-.16]],
      .109,{scale:t=>1-.24*t})
    for(let i=-1;i<=1;i++)head.oval(.211*s+i*.049,-.305,-.099,.032,.055,.131,7)
    // Pinions fold back beside the drain. A raised spar divides
    // each scallop of the web and returns into the shoulder.
    function wing(t,u){
      const rise=.18+.46*sin(PI*t*.76)-.098*(1-cos(tau*3*t))
      return [s*(.115+.214*u+.049*sin(PI*t)), -.184+u*rise, (1-t)*(length-.12)]
    }
    g.skin(samples(24,t=>samples(4,u=>wing(t,u))))
    g.tube(samples(24,t=>wing(t,1)),.021)
    for(let j=0;j<=3;j++)g.tube(samples(6,u=>wing(j/3*(.45+.55*u),u)),.035,{scale:t=>1-.48*t})
  }
  const jaw=[[.173,.104,.127],[.194,-.13,.139],[.16,-.242,.253],[.102,-.308,.352]]
  head.tube([...jaw,[0,-.331,.363],...jaw.reverse().map(([x,y,z])=>[-x,y,z])],.048)
}

export function lion(f,o={}){
  const g=carving(f,o)
  g.oval(0,.442,-.061,.247,.41,.314,12)
  g.oval(0,.735,.049,.236,.298,.213)
  for(const s of sides){
    g.oval(.208*s,.281,-.125,.159,.217,.234)
    g.tube([[.151*s,.61,.164],[.139*s,.37,.248],[.161*s,.108,.281]],.083,{scale:t=>1-.41*t})
    for(const z of [-.087,.296]){
      const x=s*(z<0?.276:.159)
      g.oval(x,.072,z,.103,.073,.128)
      for(let j=-1;j<=1;j++)g.oval(x+j*.057,.039,z+.102,.036,.039,.054,7)
    }
  }
  beastHead(g.child(0,1,.146,.871))
  g.tube([[.179,.203,-.263],[.355,.135,-.248],[.442,.317,-.27],[.412,.582,-.261],
    [.461,.711,-.251],[.542,.747,-.229]],.034)
  g.oval(.544,.73,-.224,.056,.092,.047)
  for(let j=-4;j<=4;j++){
    const a=.29*j,x=.273*sin(a)
    g.tube([[x,.989,.126],[x*1.12,.897,.226*cos(a)],[x,.63+.141*Math.abs(a),.32*cos(a)]],
      .078,{scale:t=>1-.88*t})
  }
}

// Height includes plinth, folded peplos, load-bearing basket and abacus.
// Arm stations are shoulder, elbow, wrist and palm in the standing frame.
export function caryatid(f,{height=3,arm=[[.173,1.354,.004],[.361,1.583,.116],
    [.249,1.822,.126],[.191,1.86,.089]],...o}={}){
  const g=carving(f,{...o,size:height/2})
  g.block(0,.044,-.26,.602,.088,.52,.014)
  function drape(rows,pleats,fold){
    g.skin(rows.map(([y,w,d,x=0,z=0])=>samples(pleats*4,t=>{
      const a=tau*t,r=1+fold*(cos(a*pleats)+.28*cos(a*pleats*2))
      return [x+r*w*sin(a),y,z+r*d*cos(a)]
    },true)),true,true,true)
  }
  drape([[.111,.216,.183],[.247,.193,.166],[.543,.172,.154,.018,.014],
    [.882,.191,.153,-.017],[1.063,.151,.119,-.018],[1.253,.172,.135,0,.014],
    [1.36,.184,.104],[1.412,.096,.091]],16,.079)
  drape([[.926,.201,.161,-.02],[1.103,.153,.136,-.013],[1.184,.146,.123]],14,.065)
  g.oval(0,1.46,0,.079,.145,.083)
  g.oval(0,1.585,-.046,.128,.184,.108)
  face(g.child(0,1.594,.034,.385))
  for(const s of sides){
    g.oval(s*.079,.116,.111,.069,.03,.119)
    g.tube(arm.map(([x,y,z])=>[s*x,y,z]),.061,{scale:t=>1-.466*t,steps:9})
    const [x,y,z]=arm.at(-1)
    g.oval(s*x,y,z,.053,.028,.049)
    g.oval(s*arm[1][0],arm[1][1],arm[1][2],.044,.044,.045,8)
    for(let i=0;i<4;i++){
      g.tube([[s*(.112-i*.025),1.736,.047],[s*.114,1.61,.074-i*.022],
        [s*(.108+i*.012),1.484,.011-i*.016],[s*.123,1.362,.081]],.021)
      g.tube([[.173*s,1.385,.057],[.116*s,1.32-i*.024,.13],[0,1.277-i*.033,.15]],.012)
    }
  }
  drape([[1.741,.126,.126],[1.773,.148,.148],[1.808,.137,.137],[1.887,.21,.21]],16,.037)
  g.block(0,1.899,-.246,.492,.046,.492,.007)
  g.block(0,1.961,-.28,.56,.078,.56,.008)
}

export function sculptureSample(f,{style}){
  if(style==='mask')keystone(f,{y:.8,size:1.5,expression:{brow:-.041,gaze:.009,smile:-.031}})
  else if(style==='crest')crest(f,{y:.075})
  else if(style==='boss')boss(f,{y:.56,mask:true})
  else if(style==='floral')boss(f,{y:.56})
  else if(style==='arms'){
    arms(f,{y:1.206,size:1.41,charge:g=>{
      g.slab([[-.339,-.082],[0,.176],[.339,-.082],[.308,-.182],[0,.048],[-.308,-.182]],0,.049,.009)
      for(const [x,y] of [[-.24,.295],[.24,.295],[0,-.256]])flower(g.child(x,y,0,.276,0,.78),5)
    }})
    carving(f).block(0,.225,0,1.358,.257,.121,.021)
    inscription(f,{text:'MDCCCC',height:.15,y:.15,z:.121,colour:'#a38d6c'})
  }else if(style==='gargoyle')gargoyle(f,{y:.75})
  else if(style==='lion')lion(f,{size:1.23})
  else if(style==='caryatid')caryatid(f,{height:3.17})
  else if(style==='statue')statue(f,'anne',0,0,0,2.95)
  else throw Error('Unknown sculpture '+style)
}
