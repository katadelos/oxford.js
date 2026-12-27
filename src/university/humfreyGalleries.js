import {Color} from 'three'
import {mobile} from '../core/device.js'
import {retain} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {revolve,samples,sweep} from '../architecture/geometry/surfaces.js'
import {patch,repeatRelief} from '../architecture/nearby.js'
import {deck,galleryLevel as y,libraryLevel} from './libraryPlan.js'
import {press} from './humfreyStalls.js'

const right=pi/2,oak='#68412a',dark='#41281c',walnut='#523221',edge='#955e38'
const wood=new Color(oak),lip=new Color(edge),shade=new Color(walnut)
const cap=profile(0,0).projection(.07).ovolo(.045,.042).fillet(.024).projection(.028).fillet(.036).points
const rail=[[-.058,0],[.058,0],[.058,.043],[.078,.058],[.078,.097],[.055,.114],
  [-.055,.114],[-.078,.097],[-.078,.058],[-.058,.043]]

// Clark, Guide (1906), pp.35–38 & 52–54. RCHME Arts End SE and Selden
// NW. Slender colonnette in Arts, broad turned vase at Selden. Posts
// stand on the column axes, so the wide last bay takes more balusters.
function balustrade(g,z,axes,selden,turns){
  const left=axes[0],right=axes.at(-1),finials=retain(g,'selden-newels')
  for(const [i,x] of axes.entries()){
    g.box(x,y+.536,z,.144,1.072,.159,oak)
    if(selden){
      g.box(x,y+1.048,z,.202,.068,.204,edge)
      finials.ball(x,y+1.164,z,.105,.107,.105,walnut)
    }
    if(!i)continue
    const width=x-axes[i-1],count=Math.round(width/(selden?.207:.172))
    for(let j=1;j<count;j++){
      const [u,v]=g.survey(x-width*j/count,z)
      turns.push({x:u,z:v,y})
    }
  }
  g.box((left+right)/2,y+.071,z,right-left,.13,.155,walnut)
  course(g,wood,[[left,y+.92,z],[right,y+.92,z]],rail,{range:54})
}

function columns(g,z,axes,selden,supports){
  for(const a of axes){
    g.box(a,.302,z,.202,.603,.208,walnut)
    g.box(a,.087,z,.254,.174,.259,oak)
    g.box(a,.618,z,.257,.085,.266,edge)
    g.box(a,2.439,z,.271,.077,.288,edge)
    const [u,v]=g.survey(a,z)
    supports.push({x:u,z:v})
  }
  for(let i=1;i<axes.length;i++){
    const a=axes[i-1],b=axes[i],w=b-a,x=(a+b)/2
    if(selden){
      const path=samples(mobile?9:14,t=>[x-w/2*Math.cos(t*pi),2.456+.367*Math.sin(t*pi),z])
      sweep(g,wood,path,[[-.048,-.118],[-.048,.118],[.067,.118],[.067,-.118]],
        {up:[0,0,1],closed:true,range:54})
      for(const k of sides){
        const back=path.map(([u,h])=>[u,h,z+k*.082])
        patch(g,54)(shade,[back,back.map(([u,,v])=>[u,2.91,v])])
      }
      g.box(x,2.919,z+.122,w*.57,.219,.051,edge)
      g.box(x,2.919,z+.158,w*.57-.067,.153,.021,dark)
    }
    g.box(x,.462,z-.073,w-.17,.062,.302,oak)
    g.box(x,.808,.624,w-.018,.071,.416,edge)
    for(const k of sides){
      const u=x+k*(w/2-.222)
      g.beam(u,.405,.465,u,.779,.791,.081,walnut)
      g.box(u,.194,z-.083,.057,.409,.231,walnut)
    }
    if(!selden){
      g.box(x,.956,z,w,.065,.115,edge)
      for(let j=1;j<6;j++)g.cyl(a+j*w/6,.704,z,.021,.028,.418,walnut,5)
    }
  }
}

// Clark, p.35, records four restored Arts stairs. Two western lattices
// show in the old view (pl. VIII). The exact runs and goings are inferred.
function climb(g,length,w,selden){
  const n=17,going=length/n,rise=y/n,half=w/2-.284
  for(let i=0;i<n;i++){
    const h=(i+1)*rise,z=-going*i
    g.box(0,h-rise/2,z-going/2,w,rise,going,oak)
    g.box(0,h-.026,z,w,.052,.053,edge)
    deck(...g.survey(-half,z),...g.survey(half,z-going),libraryLevel+h)
  }
  g.obstacle(0,-length/2-.115,w+.058,length-.23)
  for(const a of sides){
    const x=a*(w/2-.056)
    g.beam(x,.065,0,x,y+.065,-length,.118,walnut)
    course(g,lip,[[x,.926,0],[x,y+.926,-length]],rail,{range:54})
    for(const [z,h] of [[0,0],[-length,y]]){
      g.box(x,h+.492,z,.111,1.144,.115,walnut)
      g.box(x,h+1.055,z,.146,.068,.148,edge)
    }
    if(selden)continue
    // Slatted side screen. Look through it to the descending handrail.
    g.box(a*w/2,.269,-length/2,.055,.538,length,walnut)
    const grille=face(g,a*(w/2+.037),-length/2,a*right)
    for(let i=0;i<=7;i++){
      const h=Math.max(3.068,.961+y*i/7)
      grille.box(a*length*(i/7-.5),(h+.516)/2,0,.047,h-.516,.048,oak)
    }
    for(let i=0;i<8;i++)grille.box(0,.551+i*.357,.012,length,.047,.056,edge)
  }
  g.box(0,y/2-.118,-length/2,w-.02,.121,Math.hypot(y,length),walnut,0,0,Math.atan2(y,length))
}

// The ends stop short of the stairs. Above the string, there must be
// neither overhead deck nor projecting case across the last ten treads.
function wing(f,art,k,west,selden,turns,supports){
  const x=selden?(west?-41:-32.96):(west?-5.04:.37)
  const d=selden?1.53:1.245,side=west?1:-1
  const near=selden?(west?2.07:2.735):(west?2.69:3.24)
  const far=selden?13.625:(west?12.49:10.455)
  const from=selden?near:west?near+2.48:near
  const to=selden?far:west?far:far-2.48
  const z=(from+to)/2,w=to-from
  const g=face(f,x,k*z,side*right),hand=-k*side
  const stations=selden?[from,from+1.83,from+3.65,from+5.48,from+7.27,12.29]:
    [from,from+w/3,from+2*w/3,to]
  const axes=stations.map(a=>hand*(a-z)).sort((a,b)=>a-b)
  const front=d-.091
  g.box(0,y-.159,d/2,w,.318,d,walnut)
  g.box(0,y-.171,d,w,.132,.066,oak)
  course(g,lip,[[-w/2,y-.116,d],[w/2,y-.116,d]],cap,{range:54})
  columns(g,front,axes,selden,supports)
  balustrade(g,front,axes,selden,turns)
  const n=Math.round(w/.73)
  for(let i=0;i<n;i++){
    const u=w*(i/n-.5),step=w/n
    if(!selden)art.stars(g,u,y-.326,.404,step,d-.432,i)
    g.box(u,y-.337,d/2,.046,.056,d,oak)
  }
  const wall=face(g,0,.27)
  press(wall,art,w,.092,2.564,6)
  press(wall,art,w,y+.071,selden?2.646:2.418,8)
  g.obstacle(0,(d-.018)/2,w,d-.018)
  const inner=x+side*.635,outer=x+side*(d-.408)
  deck(inner,k*(from+.035),outer,k*(to-.24),libraryLevel+y)
  if(selden){
    if(west)balustrade(face(f,x+d/2,k*near,k>0?pi:0),0,[-.69,.67],true,turns)
    return
  }
  const end=west?far:near
  balustrade(face(f,x+side*d/2,k*end),0,[-.529,.529],false,turns)
  const start=west?near:far,dir=west?k:-k
  const passage=face(f,x+side*d/2,k*start,dir>0?pi:0)
  climb(passage,2.48,d-.079,false)
  deck(inner,k*start+dir*2.46,outer,k*start+dir*2.74,libraryLevel+y)
  // The portraits stand proud of the rail. The frames return behind
  // each canvas and can be seen from above on the way up.
  const count=Math.round(w/1.24),pitch=w/count
  for(let j=0;j<count;j++){
    const u=pitch*(j+.5)-w/2
    g.box(u,3.483,d+.106,pitch-.06,1.391,.085,dark)
    art.portrait(g,u,2.806,d+.152,pitch-.082,1.35,j+(west?1:0)+(k>0?2:0))
  }
}

// Selden End. The two stairs are sunk into the flanks of the arch.
// Clark plate IX shows small prints on the returns and narrow doors.
// Potter's two stairs in the blocked western windows came much later.
function seldenStair(f,art,k,turns){
  const g=face(f,-30.84,k*2.051,right),run=2.84
  climb(g,run,1.22,true)
  deck(-33.68,k*1.74,-34.056,k*2.8,libraryLevel+y)
  // The landing above the panelled cupboard is open on the gallery
  // side only. The newel on the other side guards the arch reveal.
  g.box(0,y-.12,-3.244,1.368,.24,.81,oak)
  g.box(0,1.506,-2.71,1.25,3.012,.162,dark)
  g.box(0,1.55,-3.589,1.344,3.11,.147,walnut)
  g.obstacle(0,-3.101,1.338,1.08)
  for(const h of [.844,2.204]){
    g.box(0,h,-3.673,1.153,1.264,.085,oak)
    g.box(0,h,-3.723,1.026,1.133,.054,walnut)
    for(const a of sides)g.box(a*.534,h,-3.761,.044,.972,.033,'#ab8548')
  }
  const print=face(g,0,-3.755,pi)
  print.box(0,2.126,0,.611,.783,.067,dark)
  art.portrait(print,0,1.764,.035,.558,.722,k>0?1:3)
  g.box(0,3.085,-3.62,1.429,.135,.38,edge)
  g.box(k*.639,y+.5,-3.193,.106,1,.836,walnut)
  g.box(k*.639,y+1,-3.193,.161,.096,.875,edge)
  balustrade(face(g,0,-3.559),0,[-.63,.63],true,turns)
  for(const a of sides){
    g.box(a*.63,1.577,-1.399,.105,3.154,2.804,walnut)
    g.box(a*.63,3.494,-.613,.099,.696,1.23,oak)
    g.box(a*.63,3.914,-1.673,.099,1.536,.894,walnut)
    g.box(a*.63,1.551,.069,.123,3.102,.191,dark)
    g.box(a*.63,.271,.097,.187,.542,.223,oak)
    g.box(a*.57,2.711,.129,.146,.392,.186,edge)
    g.beam(a*.755,3.142,.159,0,3.536,.159,.114,edge)
    const leaf=face(g,a*.547,-.276,-a*right)
    leaf.box(0,1.167,0,.582,2.334,.077,walnut)
    for(const h of [.406,1.158,1.91])leaf.box(0,h,.046,.465,.623,.038,oak)
    leaf.ball(a*.195,1.144,.079,.038,.038,.051,'#a98043')
  }
  g.box(k*.639,3.713,-2.475,.106,1.244,.722,walnut)
  g.box(0,2.713,0,1.288,.721,.139,walnut)
  g.box(0,3.094,.072,1.538,.145,.358,oak)
  g.gable(0,3.135,.016,.227,.407,1.51,walnut,right)
  art.portrait(g,0,2.452,.084,.435,.51,k>0?1:2)
  g.box(0,3.862,-.63,1.377,.151,1.26,oak)
  g.box(0,4.289,-1.685,1.319,.109,1.316,oak,0,0,.761)
  for(const a of sides){
    const side=face(g,a*.641,-.608,a*right)
    for(const h of [.647,1.96,3.157]){
      side.box(0,h,.041,1.082,1.056,.051,oak)
      side.box(0,h,.071,.956,.941,.018,walnut)
    }
  }
}

export function galleries(f,art,selden){
  const turns=[],supports=[]
  for(const k of sides){
    for(const west of [false,true])wing(f,art,k,west,selden,turns,supports)
    if(!selden)continue
    seldenStair(f,art,k,turns)
    // Books return across the solid cheeks of the window (RCHME NW).
    // The 4.76 m opening and the landing in front of it stay clear.
    for(const x of [-39.976,-33.9])
      press(face(f,x,13.355*k,k>0?pi:0),art,1.19,y+.071,2.646,8)
    // The crossing is between the two last newels, not a rail running
    // all the way along each side with no opening at the turn.
    const bridge=face(f,-36.98,12.29*k,k>0?pi:0)
    bridge.box(0,y-.113,-.615,4.98,.226,1.23,oak)
    bridge.box(0,y-.186,.062,4.981,.057,.095,edge)
    balustrade(bridge,0,[-2.49,-.83,.83,2.49],true,turns)
    deck(-40.28,k*12.64,-33.63,k*13.044,libraryLevel+y)
  }
  // The square post and rail keep their full breadth on touch. Sample
  // the narrow baluster at its extrema and share the turning across
  // both sides of the room, the two bridges and the stair heads.
  const vase=mobile?[[.126,.068],[.234,.04],[.416,.096],[.68,.039],[.779,.069],[.93,.062]]:
    [[.126,.064],[.226,.064],[.269,.031],[.396,.088],[.475,.082],
      [.671,.036],[.74,.066],[.807,.042],[.854,.063],[.93,.063]]
  const slim=mobile?[[.126,.053],[.235,.036],[.816,.032],[.929,.054]]:
    [[.124,.054],[.201,.054],[.241,.035],[.811,.029],[.867,.057],[.93,.057]]
  repeatRelief(f,turns,p=>revolve(p,wood,selden?vase:slim,{steps:mobile?4:5,range:54}))
  repeatRelief(f,supports,p=>revolve(p,wood,[[.65,.119],[.704,.119],[.733,.084],
    [.78,.103],[.823,.089],[2.241,.069],[2.291,.091],[2.351,.085],[2.415,.129]],
    {steps:mobile?6:8,range:54}))
}
