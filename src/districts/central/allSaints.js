import {roofPlanes,roofField} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {course} from '../../architecture/geometry/moulding.js'
import {Color} from 'three'
import {building} from '../../architecture/building.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {wallOpening,openingContour,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {churchyard} from './allSaintsYard.js'
import {panel} from '../../architecture/craft/oak.js'
import {column,acanthus} from '../../architecture/classical/orders.js'
import {entablature,coffers,pediment,porchSteps,sill} from '../../architecture/classical/portico.js'
import {stairApproach} from '../../architecture/circulation/approach.js'
import {stoneBalustrade} from '../../architecture/balustrade.js'
import {allSaintsTower} from './allSaintsTower.js'

const ash='#cdbb98',fine='#e1cfae',bed='#ae9876',oak='#493123'
const wall=material('ashlar',ash),dress=material('ashlar',fine)
const pale=new Color(fine),stone=new Color(ash),pane=new Color('#48565d')
const lead=new Color('#898880'),iron='#343433',pi=Math.PI,sides=[-1,1]
const width=23.15,depth=14.12

// Five lights east of the portico, read back from the coupled corner
// pilasters. Oxford History 2018 south-east photograph and High panorama
// July 2026: straight saddle bars below a radiating head. The positions
// of the fine cames and the two steps in the rebate are estimates.
function light(f,id,x,base,top,w,r=w/2,vent=false){
  const g=placed(f,x,0,0,0),spring=top-r
  f.opening({id,x,y:(base+top)/2,width:w,height:top-base,kind:'segmental',rise:r},()=>{
    const contour=d=>openingContour({width:w-2*d,sill:base+d,head:top-d,rise:r-d})
    const layers=[[0,.012],[.11,.012],[.135,.046],[.23,.046],[.255,.076],[.31,.076]]
      .map(([depth,d])=>({depth,cut:contour(d)}))
    const {last,trace}=wallOpening(g,{width:w,top,base,depth:.31,layers,front:stone,lining:stone,range:6400})
    stoneTrace(glassFaces(g,6400)).plane(vent?new Color('#252422'):pane,-.31,last.cut)
    const a=w/2-.076,b=base+.076,h=spring-b
    const draw=mouldings(g,185)
    function came(u,v,X,Y,t=.016){
      const scale=t/(2*Math.hypot(u-X,v-Y)),i=(Y-v)*scale,j=(u-X)*scale
      draw(lead,[u-i,v-j,-.302],[u+i,v+j,-.302],[X+i,Y+j,-.302],[X-i,Y-j,-.302])
    }
    const n=vent?6:14
    for(let i=1;i<n;i++){
      const u=a*(2*i/n-1)
      came(u,b,u,spring+(r-.076)*Math.sqrt(1-(u/a)**2),vent?.036:.014)
    }
    for(let j=1;j<h/.204;j++)came(-a,b+j*.204,a,b+j*.204)
    const bars=retain(g,id)
    for(let j=1;j<=Math.ceil(h/1.12);j++)bars.box(0,b+h*j/Math.ceil(h/1.12),-.277,2*a,.043,.04,iron)
    if(!vent){
      for(let i=1;i<8;i++)came(0,spring,a*Math.cos(pi*i/8),spring+(r-.076)*Math.sin(pi*i/8),.033)
      for(let i=0;i<24;i++){
        const u=pi*i/24,v=pi*(i+1)/24
        came(.52*a*Math.cos(u),spring+.52*(r-.076)*Math.sin(u),
          .52*a*Math.cos(v),spring+.52*(r-.076)*Math.sin(v),.028)
      }
    }
    const key=[[-.088,top-.012],[.088,top-.012],[.164,top+.43],[-.164,top+.43]]
    trace.plane(pale,.085,key)
    trace.bevel(stone,key,.085,key,0)
  })
  sill(g,{y:base-.14,width:w+.22,height:.14,projection:.22,style:'georgian',colour:fine})
}

// The pedestals carry two separate plinths each. Steps finish inside
// their noses, leaving a continuous pavement past the outer columns.
function portico(a,x,north){
  const p=placed(a,x,0,0,0),front=north?2.12:2.78
  const axis=front-.5,base=1.63
  a.aperture({x,width:1.94,base:1.44,top:5.24,part:'portico'})
  a.part('portico',{kind:'entrance',x,y:3.34,width:1.94,height:3.8,sill:1.44})
  p.box(0,3.34,-.152,1.98,3.84,.075,oak)
  for(const k of sides){
    for(const u of [.25,.71])for(const [y,h] of [[1.49,.84],[2.33,1.24],[3.57,1.11],[4.68,.51]])
      panel(placed(p,k*u,-.082,0,y),{width:.457,height:h,colour:oak})
    const hardware=retain(p,'door')
    hardware.box(k*.125,2.72,.004,.088,.244,.045,'#805f35')
    hardware.ball(k*.125,2.72,.048,.047,.047,.061,'#bb9454')
  }
  porchSteps(p,stairApproach({width:2.24,rise:1.44,count:8,tread:north?.195:.255,front}),{colour:bed,trim:ash})
  const places=[]
  for(const k of sides){
    const u=k*1.86
    p.box(u,.53,front/2,1.48,1.94,front,wall)
    p.obstacle(u,front/2,1.48,front)
    p.box(u,1.395,front/2,1.54,.19,front+.08,dress)
    p.box(u,1.56,front/2,1.6,.14,front+.14,wall)
    for(const j of sides)places.push({x:u+j*.37,z:axis})
    p.box(k*1.104,3.37,.116,.226,3.86,.285,dress)
    p.box(k*1.124,5.16,.163,.32,.28,.36,wall)
  }
  repeatRelief(p,places,g=>column(g,{y:base,height:9.25-base,radius:.257,order:'corinthian',drums:8,colour:ash,trim:fine}),
    g=>column(g,{y:base,height:9.25-base,radius:.257,distant:true,order:'corinthian',colour:ash}))
  // Shallow segment over the leaves, triangular pediment above the order.
  p.box(0,5.365,.14,2.63,.196,.41,dress)
  pediment(p,{y:5.48,z:.28,width:2.58,depth:.3,rise:.46,round:true,colour:fine,stonework:ash})
  coffers(p,{width:5.04,depth:axis,columns:8,rows:3,y:9.25,colour:fine})
  p.box(0,9.99,axis/2,5.06,1.34,axis,wall)
  entablature(retain(p,'porch'),{path:[[-2.19,9.25,0],[-2.19,9.25,axis-.23],[2.19,9.25,axis-.23],[2.19,9.25,0]],
    height:1.4,depth:.62,dentils:.174,colour:fine})
  p.gable(0,10.65,axis/2,axis,1.29,5.46,wall,pi/2)
  pediment(p,{y:10.64,width:5.62,z:axis+.47,depth:.62,rise:1.33,colour:fine,stonework:ash})
  for(const k of sides)p.box(k*1.395,11.33,(axis+.45)/2,3.12,.075,axis+.45,'#777575',0,-k*.442)
  // Closed church. The city walker samples terrain here, so the stair
  // is a solid projection and the public route turns around its foot.
  p.obstacle(0,front/2,2.24,front)
  p.footprint(0,front/2,5.2,front)
}

function pilasters(a,axes){
  // Repeat only the carved work. Each pair has a common projecting
  // die, carried down to the rusticated basement.
  const places=[]
  for(const x of axes){
    a.box(x,.51,.068,1.29,2.04,.29,wall)
    a.box(x,1.505,.127,1.37,.18,.36,dress)
    for(const k of sides)places.push({x:x+k*.327,z:.038})
    a.box(x,12.18,.068,1.09,3.16,.258,wall)
    for(const k of sides)a.box(x+k*.445,12.17,.183,.123,3.13,.105,dress)
    a.box(x,10.81,.141,1.21,.18,.32,dress)
  }
  // Only the exposed face and two returns of each capital are carved.
  // Six leaves in two ranks on a splayed bell with curled corner tips.
  for(const {x} of places){
    a.box(x,5.288,.095,.449,6.99,.35,wall)
    for(const [y,w,h,d] of [[1.68,.605,.17,.398],[1.79,.532,.078,.36],
      [8.775,.492,.09,.37],[8.969,.48,.307,.366],[9.182,.627,.136,.467]]){
      a.box(x,y,.089,w,h,d,dress)
    }
  }
  repeatRelief(a,places,g=>{
    for(const k of [-1,0,1]){
      acanthus(placed(g,k*.159,0,0,0),{y:8.8,radius:.22,width:.169,height:.231,colour:fine})
      acanthus(placed(g,k*.183,0,0,0),{y:8.929,radius:.221,width:.189,height:.211,angle:k*.32,colour:fine})
    }
  })
}
function apron(a,x,w){
  a.box(x,2.46,.015,w,1.21,.07,wall)
  for(const k of sides){
    a.box(x+k*(w/2-.034),2.46,.061,.068,1.21,.094,dress)
    a.box(x,2.46+k*.568,.061,w,.074,.094,dress)
  }
}

// POX0103541 from the east: a solid attic panel over the end
// pilasters and a narrow return. The portico bay has no nave window.
const axes=[-10.98,-6.94,-3.37,.20,3.77,7.34,10.91]
function flank(a,k){
  pilasters(a,axes.map(x=>k*x))
  for(let j=0;j<6;j++){
    const x=k*(axes[j]+axes[j+1])/2
    if(!j)portico(a,x,k<0)
    else{
      light(a,'nave-'+j,x,3.34,8.58,1.92)
      apron(a,x,1.87)
      light(a,'crypt-'+j,x,.32,1.14,.85,.18,true)
    }
    light(a,'attic-'+j,x,11.19,13.12,1.57,.37)
  }
  for(const [y,h,d] of [[.16,.17,.36],[1.42,.155,.39],[1.56,.08,.47],[9.09,.091,.165]]){
    a.course({y,height:h,depth:d,material:dress})
  }
  gutter(a,{path:[[-11.24,14.31,-.64],[11.24,14.31,-.64]],parapet:true})
  stoneBalustrade(a,{stations:axes.map(x=>k*x).sort((a,b)=>a-b),bed:()=>14.2,z:-.08,
    stone:wall,cap:dress,pierWidth:.85,spacing:.329,collision:false})
}

function ends(church,f){
  const east=church.elevation('east',placed(f,width/2,0,pi/2,0),{width:depth,skin:true})
  const west=church.elevation('west',placed(f,-width/2,0,-pi/2,0),{width:depth,skin:true})
  for(const a of [east,west]){
    const stations=[-6.38,-4.86,-1.62,1.62,4.86,6.38]
    pilasters(a,a===east?stations:[-6.38,-4.86,4.86,6.38])
    for(const y of [.16,1.42,1.56,9.09])a.course({y,height:.135,depth:.36,material:dress})
    // Stop the end rail at the matching corner dies on the long fronts.
    const runs=a===east?[stations.slice(1,-1)]:[[-4.86,-3.34],[3.34,4.86]]
    for(const run of runs)stoneBalustrade(a,{stations:run,bed:()=>14.2,z:-.08,
      stone:wall,cap:dress,pierWidth:.85,spacing:.327,collision:false})
    for(const k of sides){
      a.box(k*5.765,14.81,-.08,1.16,1.22,.63,wall)
      a.box(k*5.765,15.46,-.08,1.24,.17,.78,dress)
      downpipe(retain(a,'rainwater'),{path:[[k*5.62,13.48,.29],[k*5.62,11,.29],[k*5.62,10.72,.71],
        [k*5.62,9.17,.71],[k*5.62,8.86,.29],[k*5.62,.31,.29],[k*5.62,.19,.47]]})
    }
  }
  for(const [j,x] of [-3.24,0,3.24].entries()){
    light(east,'chancel-'+j,x,3.06,8.58,1.84)
    apron(east,x,1.76)
    light(east,'attic-'+j,x,11.19,13.12,1.55,.37)
  }
}

// Earth (50 m plan centred 480,265 and 265 degree oblique) shows
// hipped ends and a change of pitch. Omit the library roof glazing.
// EA composite section gives a ridge at 18.34 m above the terrain.
function roof(f){
  const rectangle=(x,y,z)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]
  const eaves=rectangle(11.16,14.38,6.55),breaks=rectangle(8.57,17.13,3.95)
  const faces=[]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    faces.push(...roofField([eaves[i],eaves[j],breaks[j],breaks[i]]))
  }
  roofPlanes(f,{faces,wings:[{width:17.14,depth:7.9,y:17.13,rise:1.21}],colour:'#777977',thickness:.09})
  for(const k of sides)f.gable(k*8.55,17.11,0,.12,1.22,7.92,'#797975')
  f.box(0,14.22,0,width,.17,depth,wall)
  const route=y=>[[-11.575,y,0],...rectangle(11.575,y,7.06),[-11.575,y,0]]
  entablature(retain(f,'nave'),{path:route(9.25),height:1.4,depth:.365,dentils:.19,colour:fine})
  course(f,pale,route(13.64),[[0,0],[.23,0],[.23,.104],[.36,.15],[.36,.21],[.5,.25],[.5,.39],[.385,.43],[.34,.56]])
}

export function allSaints(s){
  const tower=placed(s.level(468,270),467.82,269.96,.214,0)
  const f=placed(tower,14.4,0,0,0)
  const church=building(placed(f,0,depth/2,0,0),{id:'high-street/all-saints',period:1907,
    width,depth,eaves:14.2,base:-.91,wall,roof:{kind:'pitched',rise:4.14},
    source:'OS 25-inch, EA DSM, Taunt POX0101602 (1907), Minn POX0109264 (1911), Oxford History All Saints 1834 and 2018.',
    inferred:'Window sections, inaccessible returns and grave positions.'})
  churchyard(s)
  f.block(0,0,width,depth)
  for(const k of sides)flank(church.elevation(k>0?'street':'north',placed(f,0,k*7.06,k>0?0:pi,0),{skin:true}),k)
  ends(church,f)
  roof(f)
  allSaintsTower(s,church)
}
