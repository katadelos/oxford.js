// Eastern boundary of Chequers yard. Kemp Hall, 130A High Street,
// 1911 (Kemp Hall Press). NHLE 1145872, Taunt POX0136291, 1896,
// Minn POX0101119, 1897. Both views pre-date the 1930 restoration.
// Work from the south quoin: two oriels, one little one, then the
// two already joined at the north end. Three returns to the jetty
// are particularly legible in the edge of Taunt's excavation view.
// Gable pitches, light widths behind the shed, colours and positions
// of west stacks inferred. The press machinery is not reconstructed.
import {face,pi,sides,gradedSill,stack} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {rect,ledge,band} from './townHallBlueMasonry.js'
import {yardPoint} from '../../survey/chequersKitchen.js'
import {turned,black,brass} from '../north/lambCabinet.js'

const rubble=material('rubble','#b9aa91'),plinth=material('ashlar','#b5a182')
const oak=material('wood','#5f4835'),lead=material('lead','#646262')
const ochre=material('render','#e1d3b6'),cream=material('paint','#c3ad8b')
const tile=material('tile','#925742'),brick=material('brick','#98563c')
const cornice=[[-.05,-.101],[.029,-.101],[.029,-.076],[.063,-.068],[.063,-.045],
  [.081,-.03],[.093,-.03],[.094,-.011],[.117,-.011],[.117,.029],[-.05,.029]]
const bead=[[0,-.064],[0,-.009],[.009,.005],[.022,.008],[.034,.002],[.039,-.013],
  [.046,-.013],[.046,.01],[.053,.017],[.067,.017],[.074,.01],[.074,-.061]]

function light(f,x,b,t,w,n,bar){
  const d=(w-.074)/n
  for(let i=0;i<=n;i++){
    const u=x+d*(i-n/2)
    f.box(u,(b+t)/2,-.026,.073,t-b,.126,oak)
    f.box(u,(b+t)/2,.044,.052,t-b,.024,cream)
    f.box(u,(b+t)/2,.058,.031,t-b,.012,oak)
  }
  for(const y of [b+.042,t-.042,...(bar?[bar]:[])]){
    f.box(x,y,-.028,w,.081,.152,oak)
    f.box(x,y,.053,w,.027,.021,cream)
  }
  for(let i=0;i<n;i++){
    const u=x+d*(i+.5-n/2)
    for(const [s,r] of bar?[[b+.078,bar-.036],[bar+.036,t-.078]]:[[b+.078,t-.078]]){
      const path=rect(u,d-.058,s,r)
      band(f,[...path,path[0]],[[0,-.037],[0,.001],[.009,.013],[.018,.012],[.023,.006],[.023,-.031]],oak)
      glazedLight(f,path,-.041,{glass:'#505858',grid:{columns:[.333,.667],
        rows:Array.from({length:Math.floor((r-s)/.218)},(_,j)=>(j+1)/(Math.floor((r-s)/.218)+1)),gauge:.008}},395)
    }
  }
  ledge(f,x,b,w+.086,0,cornice,oak)
}

function casement(f,id,x,w,b,t,n,bar){
  f.opening({id,x,y:(b+t)/2,width:w,height:t-b,kind:'square',lights:n,bars:bar?1:0},()=>{
    light(face(f,0,-.038),x,b,t,w,n,bar)
  })
}

function oriel(f,id,x,w,b,t,n,offset,bar){
  f.opening({id,x,y:(b+t)/2,width:w-.12,height:t-b,kind:'square',lights:n,bars:bar?1:0},()=>{
    const z=offset+.368
    f.box(x,b-.051,z/2,w+.093,.113,z+.065,oak)
    f.box(x,t+.051,z/2,w+.087,.109,z+.079,oak)
    f.box(x,t+.128,z/2,w+.151,.045,z+.124,lead,0,0,.103)
    light(face(f,x,z),0,b,t,w,n,bar)
    for(const k of sides){
      light(face(f,x+k*w/2,z-.188,k*pi/2),0,b,t,.375,1,bar)
      const u=x+k*(w*.5-.236)
      f.box(u,b-.303,offset+.036,.124,.532,.078,oak)
      const edge=[[.045,.089],[.338,.089],[.359,.112],[.356,.164],[.321,.207],[.251,.197],
        [.217,.152],[.171,.156],[.161,.203],[.193,.277],[.197,.37],[.157,.466],
        [.086,.509],[.051,.494],[.045,.461],[.081,.436],[.081,.384],[.044,.357]]
      loft(f,reliefColour(oak),sides.map(s=>edge.map(([d,h])=>[u+s*.052,b-h,offset+d])),
        {smooth:false,range:410,caps:true})
      for(const s of sides)f.cyl(u+s*.057,b-.157,offset+.303,.027,.027,.021,cream,12,pi/2)
      f.ball(u,b-.552,offset+.061,.022,.021,.018,black)
    }
  })
}

function door(f,x){
  const sill=gradedSill(f,x,1.207,.139)
  f.door({id:'entrance',x,width:1.101,height:2.217,sill,kind:'panelled',paint:oak,trim:oak})
  const g=face(f,x,.103)
  g.box(0,sill-.136,.112,1.26,.271,.365,plinth)
  g.box(0,sill+2.164,-.019,1.263,.365,.087,oak)
  const half=[[-.505,1.983],[-.499,2.029],[-.481,2.068],[-.46,2.093],[-.422,2.116],
    [-.313,2.166],[-.146,2.231],[0,2.267]]
  const top=[[-.505,0],...half,...half.toReversed().slice(1).map(([u,v])=>[-u,v]),[.505,0]]
  band(face(g,0,.056),top.map(([u,y])=>[u,y+sill]),bead,cream)
  for(const k of sides){
    inscription(g,{text:k<0?'16':'37',x:k*.407,y:sill+2.23,z:.068,height:.093,advance:.951,colour:cream})
    const x=.688*k
    g.box(x,2.336,.181,.119,.128,.446,oak)
    g.beam(x,2.068,.008,x,2.339,.366,.084,oak)
    turned(g,x,2.019,.364,cream,[[0,.019],[.037,.042],[.063,.032],[.11,.027],[.143,.055],
      [.169,.057],[.205,.033],[.257,.051],[.277,.082],[.329,.079]])
    g.ball(x,2.267,.413,.012,.012,.009,brass)
  }
  g.box(0,2.513,.187,1.734,.112,.558,oak)
  g.box(0,2.591,.201,1.804,.061,.618,lead,0,0,.096)
  ledge(g,0,2.537,1.798,.431,cornice,cream)
}

export function kempHall(){
  const eaves=6.032,depth=5.478,half=9.56
  const site={id:'high-street/130a',period:1911,from:yardPoint(-26.42,12.826),
    to:yardPoint(-7.3,12.826),eaves,depth,wall:ochre,gableWall:rubble,
    roof:{kind:'pitched',cover:tile,rise:2.68},gableEnds:sides,eavesTrim:false,
    source:'NHLE 1145872. Taunt 1896 POX0136291 and Minn 1897 POX0101119. Oxford History, The High 130A.',
    inferred:'West stacks, width and spacing, materials, joinery and northern return.'}
  const east=[[-7.76,3.579,2.307],[-3.978,3.912,2.396],[-.224,3.492,2.294],
    [3.711,4.083,2.431],[7.639,3.667,2.367]].map(([x,width,rise],i)=>joinedGable(site,
      {id:'attic-'+i,x,z:.343,width,rise,coping:oak}))
  const west=[-7.219,-2.594,2.203,6.985].map((x,i)=>joinedGable({...site,wall:rubble},
    {id:'court-'+i,x,width:i===3?4.508:4.422,rise:2.125,coping:plinth}))
  site.roof.crossings=[...east.map(g=>g.wing),...west.map(({wing:w})=>({...w,x:-w.x,z:-depth-w.z}))]
  const {front:f,rear:r,left,right}=streetRange(site)
  // Jetty joist ends carried by a continuous projecting beam. The
  // second floor advances again beyond the first row of windows.
  const z=.196
  f.box(0,3.061,z/2,half*2,.682,z,ochre)
  f.box(0,5.757,z/2,half*2,.541,z,ochre)
  f.box(0,5.929,.169,half*2,.208,.347,oak)
  ledge(f,0,5.939,half*2+.131,.32,cornice,cream)
  f.course({y:.084,z:.013,height:1.204,depth:.112,material:plinth})
  for(let i=0;i<34;i++)f.box((i-16.5)*.566,2.711,.106,.108,.158,.274,oak)
  ledge(f,0,2.78,half*2+.088,.179,cornice,oak)
  for(const [a,b] of [[-half,.214],[1.45,half]])ledge(f,(a+b)/2,.762,b-a,.073,cornice,plinth)
  const windows=[[-8.56,1.782,3],[-5.349,4.16,7],[-1.633,2.352,4],
    [3.92,3.691,6],[7.746,2.821,5]]
  for(const [i,[x,w,n]] of windows.entries()){
    casement(f,'press-'+i,x,w,1.142,2.584,n,1.952)
    if(i!==2){
      f.box(x,.417,.077,1.053,.432,.046,black)
      for(let j=-2;j<=2;j++)f.box(x+.204*j,.417,.11,.026,.43,.044,oak)
      f.box(x,.642,.108,1.17,.076,.143,plinth)
    }
  }
  door(f,.832)
  let a=-half
  const fronts=[[-7.76,2.68,4],[-3.978,2.834,4],[-.224,1.319,2],[5.385,7.404,11]]
  for(const [i,[x,w,n]] of fronts.entries()){
    const l=x-w/2,b=x+w/2
    f.box((a+l)/2,4.445,z/2,l-a,2.091,z,ochre)
    oriel(f,'oriel-'+i,x,w,3.412,5.497,n,z,4.365)
    a=b
  }
  f.box((a+half)/2,4.445,z/2,half-a,2.091,z,ochre)
  for(const [i,g] of east.entries()){
    const p=g.build(f),n=[2,3,2,4,3][i]
    if(i===2)oriel(p,'box',0,1.118,6.172,7.291,n,0,6.882)
    else casement(p,'light',0,n*.454,6.127,7.212,n)
  }
  r.box(0,2.504,.05,half*2,7.045,.101,rubble)
  for(const [i,g] of west.entries()){
    const p=g.build(r)
    if(i===0||i===3)casement(p,'west',0,1.18,6.125,7.196,3)
    const x=g.wing.x+(i%2?-1.042:1.064),n=i===1?3:2
    r.box(x,6.74,-.211,n*.388+.17,2.982,.76,brick)
    for(let j=0;j<4;j++)r.box(x,4.998+j*.072,.092+j*.008,n*.388+.11+.024*j,.071,.08+.018*j,plinth)
    stack(f,-x,8.138,-depth+.211,n,brick)
  }
  casement(left,'rooms',-.291,1.768,3.519,5.238,3,4.434)
  casement(left,'attic',0,1.769,6.164,7.21,3)
  casement(right,'north',.351,1.528,3.48,5.136,3,4.231)
  casement(right,'attic',0,1.138,6.14,7.114,2)
  eavesGutter(f,half*2,5.973,.477)
  for(const x of [-9.422,9.414]){
    f.box(x,2.635,.116,.074,5.34,.384,ochre)
    fallPipe(f,x,5.973,.139,.477,.334)
  }
}
