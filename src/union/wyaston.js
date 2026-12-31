import {placed,retain} from '../core/placement.js'
import {face,sides,pi} from '../architecture/range.js'
import {shrub} from '../landscape/trees.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {course} from '../architecture/geometry/moulding.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {scroll,castLeaf,gate,ironBar,spear} from '../architecture/craft/wrought.js'
import {leaf,slate,lead} from './woodward.js'
import {wall,trim,ash,sash,door} from './wyastonJoinery.js'

// Wyaston House of the Oxford Canal Company, rectory in 1909. HE 1046616
// describes two storeys. Oxford Archaeology OXPTLH21 §1.3.1 and the east
// elevation instead give a five-bay three-storey centre and two one-bay
// wings. No college arms or T. Rayson's 1954 Clipsham porch here.
const source='HE 1046616, Oxford Archaeology OXPTLH21 §1.3.1, 25-inch OS, June 2022 New Inn Hall Street, 146.85 228.16 and 150.51 237.53.'
const inferred='Rear and return lights, roof pitch, flues, earlier doorcase. Ironwork adapted from the street pattern without the collegiate emblems. Forecourt shrubs suggested by the later obliques.'
const half=Math.hypot(8.97,16.47)/2,bay=2.542,core=6.227,depth=10.47
const brick=material('brick','#b49173'),pot=material('brick','#aa7151')
const iron=material('iron','#2f3436')

// A projecting fascia and dentil bed return on to the solid end walls
// of the upper block. The lower parapets break for the balusters.
function corona(m,x,z,w,d,y){
  const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2
  const e=retain(m,'cornice')
  const arris=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]]
  course(m,trim,arris,[[-.039,-.341],[.063,-.341],[.083,-.316],[.084,-.29],[.124,-.29],[.135,-.239],[.122,-.17],
    [.174,-.15],[.189,-.091],[.273,-.091],[.293,-.063],[.293,-.021],[.321,.011],[.326,.056],[-.035,.056]],
    {loop:true,caps:false})
  for(let i=0;i<4;i++){
    const [u,,v]=arris[i],[U,,V]=arris[(i+1)%4]
    const n=Math.round(Math.hypot(U-u,V-v)/.167)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      e.box(u+t*(U-u),y-.203,v+t*(V-v),.089,.078,.369,ash,i*pi/2)
    }
  }
}

function balustrade(m,x,y,w){
  const p=retain(placed(m,x,0,0,y),'balusters')
  const light=1.385
  for(const k of sides){
    p.box(k*(w+light)/4,.334,-.128,(w-light)/2,.609,.255,wall)
  }
  p.box(0,.334,-depth+.246,w,.609,.226,wall)
  p.box(0,.082,-.126,w,.08,.283,ash)
  p.box(0,.664,-.126,w+.046,.079,.324,trim)
  const rail=[[-w/2,.722,-.134],[w/2,.722,-.134]]
  course(p,ash,rail,[[-.179,0],[.179,0],[.179,.052],[.114,.07],[-.165,.046]])
  for(let j=-3;j<=3;j++){
    const u=j*(light-.171)/6
    revolve(p,trim,[[.104,.081],[.146,.081],[.171,.067],[.195,.044],[.256,.066],[.316,.071],
      [.376,.057],[.467,.034],[.523,.036],[.551,.057],[.569,.046],[.599,.067],[.637,.067]],{x:u,z:-.139,steps:14})
  }
}

function wing(m,model,k){
  const w=half-core,x=k*(core+w/2),y=7.515,z=-.139,r=half*k
  const east=leaf(m,model,'wing-'+k,[x-w/2,z],[x+w/2,z],y,null,wall)
  sash(east,'fan',0,1.462,1.034,3.589,{round:true,drape:true,tone:2})
  sash(east,'upper',0,1.137,5.038,6.947,{blind:k<0,tone:3})
  east.finish()
  const west=leaf(m,model,'wing-rear-'+k,[x+w/2,-depth],[x-w/2,-depth],y,null,wall)
  for(const [id,lo,top] of [['garden',1.176,3.383],['room',5.056,6.974]])sash(west,id,0,1.171,lo,top,{tone:1})
  west.finish()
  const ends=[[r,z-.384],[r,.384-depth]]
  const side=leaf(m,model,'return-'+k,...k>0?ends:ends.reverse(),y,null,wall)
  for(const [j,axis] of [-2.891,.28,3.167].entries()){
    sash(side,'return-'+j,k*axis,1.157,1.274,3.521,{drape:j===0,tone:j})
    if(j!==1)sash(side,'floor-'+j,k*axis,1.14,5.038,6.948,{tone:j})
    else sash(side,'half-landing',k*axis,1.179,3.92,5.816,{tone:0})
  }
  side.finish()
  downpipe(side,{path:[[k*4.346,7.153,.124],[k*4.346,.127,.124],[k*4.346,.048,.224]]})
  const turn=face(m,0,z)
  const span=depth+z
  balustrade(turn,x,y,w)
  m.box(r-k*.124,y+.336,-(depth-z)/2,.248,.664,span-.257,wall)
  m.box(r-k*.124,y+.681,-(depth-z)/2,.291,.096,span-.12,ash)
  corona(m,x,(z-depth)/2,w,span,y)
  roofPlanes(m,{wings:[{x,z:(z-depth)/2,width:span-.328,depth:w-.102,y:y-.062,rise:.465,hip:1.675,yaw:pi/2}],
    colour:lead,thickness:.154})
}

function central(m,model){
  const y=10.224
  const east=leaf(m,model,'front',[-core,0],[core,0],y,null,wall)
  const rear=leaf(m,model,'rear',[core,-depth],[-core,-depth],y,null,wall)
  for(let j=-2;j<=2;j++){
    const x=j*bay
    if(j===0){
      door(east,'rectory',0,1.881,.286,3.615)
      door(rear,'garden',0,1.547,.248,3.137)
      sash(rear,'stair',0,1.352,3.832,6.196,{round:true})
    }else{
      sash(east,'ground-'+j,x,1.466,1.034,3.589,{round:true,drape:true,tone:Math.abs(j)})
      sash(rear,'study-'+j,x,1.178,1.148,3.434,{tone:3,drape:true})
      sash(rear,'high-'+j,x,1.168,4.818,6.912,{tone:2})
    }
    sash(east,'upper-'+j,x,1.183,4.979,7.013,{tone:(j+2)%3,drape:Math.abs(j)===2})
    sash(east,'attic-'+j,x,1.139,8.227,9.363,{rows:1,tone:j===0?3:0})
    sash(rear,'attic-'+j,x,1.113,8.227,9.363,{rows:1,tone:1})
  }
  east.finish()
  rear.finish()
  for(const k of sides){
    const a=core*k
    m.box(a-.191*k,4.68,-depth/2,.381,11.08,depth-.73,wall)
    m.box(a-.094*k,10.369,-depth/2,.188,.313,depth,ash)
    m.box(0,10.368,k===1?-.094:-depth+.094,2*core-.36,.318,.188,wall)
    const pipe=retain(k===1?east:rear,'leaders')
    downpipe(pipe,{path:[[core-.092,9.821,.129],[core-.092,4.627,.129],[core-.092,4.523,.227],
      [core-.092,4.081,.227],[core-.092,3.928,.138],[core-.092,.332,.138],[core-.092,.211,.243]]})
  }
  corona(m,0,-depth/2,2*core,depth,y)
  const openings=[]
  for(const k of sides)for(const z of [-2.38,-8.057]){
    const x=k*5.543
    const plan=[[-.365,.727],[.365,.727],[.365,-.727],[-.365,-.727]].map(([u,v])=>[x+u,z+v])
    openings.push({plan,apron:.123,upstand:.187})
    const f=retain(face(m,x,z,pi/2),'stack')
    f.box(0,11.252,0,1.45,3.858,.729,brick)
    for(const [h,w,d] of [[12.864,1.52,.814],[13.096,1.643,.919],[13.194,1.574,.869]])
      f.box(0,h,0,w,.121,d,ash)
    for(let j=-1;j<=1;j++){
      const a=.452*j
      revolve(f,pot,[[13.219,.168],[13.302,.166],[13.373,.141],[13.751,.113],[13.774,.139],[13.831,.139],
        [13.853,.123],[13.853,.098],[13.544,.089]],{x:a,steps:14})
      f.cyl(a,13.572,0,.091,.092,.061,iron,12)
      f.flue(a,13.866,0)
    }
  }
  roofPlanes(m,{wings:[{z:-depth/2,width:12.183,depth:10.21,y:10.157,rise:2.86,hip:2.458}],
    colour:slate,thickness:.137,openings})
}

function stringCourse(m){
  const front=[[-half,-.144],[-core,-.144],[-core,0],[core,0],[core,-.144],[half,-.144]]
  // The high landing sashes break the string at the back and both
  // returns. End each run at its own reveal.
  const centre=(-.139-depth)/2-.28
  for(const path of [
    [[-half,centre+.59],...front,[half,centre+.59]],
    [[half,centre-.59],[half,-depth],[.677,-depth]],
    [[-.677,-depth],[-half,-depth],[-half,centre-.59]]
  ])course(m,trim,path.map(([x,z])=>[x,4.225,z]),[[-.024,-.165],[.079,-.165],[.099,-.131],[.099,.119],
    [.117,.142],[.117,.167],[-.024,.167]])
  const foot=[[-1.064,-depth],[-half,-depth],...front,[half,-depth],[1.064,-depth]]
  for(const run of [foot.slice(0,5).concat([[-1.244,0]]),[[1.244,0],...foot.slice(5)]]){
    course(m,ash,run.map(([x,z])=>[x,.751,z]),[[-.022,-.244],[.076,-.244],[.09,-.176],[.09,-.059],[.034,0],[-.022,0]])
  }
}

// Terminal panels around the gate return in two pairs of scrolls.
// The crest above each pivot has a little palmette on the centre bar.
function crest(p,y){
  const g=placed(p,0,0,0,y)
  g.box(0,0,0,.539,.046,.099,iron)
  g.box(0,.201,0,.029,.425,.036,iron)
  for(const k of sides){
    scroll(g,{x:k*.142,y:.122,radius:.119,hand:k,start:pi/2,to:[0,.316,0],colour:iron})
    scroll(g,{x:k*.058,y:.353,radius:.051,hand:-k,start:-pi/2,to:[0,.293,0],colour:iron})
    castLeaf(g,{x:0,y:.407,length:.114,width:.055,angle:k*.723,colour:iron})
  }
  spear(g,{y:.434,height:.163,colour:iron})
}

function railing(s,A,B,{entry=false,church=false,plain=false}={}){
  const [x,z]=A,[X,Z]=B,w=Math.hypot(X-x,Z-z),u=(x+X)/2,v=(z+Z)/2
  const splay=Math.atan2(z-Z,X-x)
  const f=retain(placed(s.level(u,v),u,v,splay,0),'rectory-rail')
  if(entry){
    for(const k of sides){
      const end=face(f,k*w/2,0)
      for(const d of sides)end.box(d*.199,.821,0,.057,1.766,.069,iron)
      end.box(0,.813,0,.044,1.703,.049,iron)
      for(const y of [.509,1.197])for(const d of sides)
        scroll(end,{x:.094*d,y,radius:.081,hand:d,start:-pi/2,to:[0,y-.168,0],colour:iron})
      end.obstacle(0,0,.445,.122)
      crest(end,1.719)
    }
    gate(f,{width:w-.484,height:2.051,open:pi/2,spacing:.154,colour:iron})
    for(const k of sides)f.obstacle(k*(w-.484)/2,w/4,.092,(w-.473)/2)
    return
  }
  const h=plain?.793:church?.417:.246
  f.box(0,(h-.622)/2,0,w,h+.622,.296,ash)
  f.box(0,h,0,w,.106,.343,trim)
  f.block(0,0,w,.301)
  if(plain)return
  const count=Math.ceil(w/.152),high=church?1.947:1.337
  for(const y of [h+.071,h+.161,high-.184])f.box(0,y,0,w,.033,.047,iron)
  const accented=w>7?Math.floor(count*.5):-10
  for(let i=0;i<count;i++){
    if(Math.abs(i-accented)<2)continue
    const x=w*((i+.5)/count-.5)
    const y=high+(i%11===0?.103:0)
    f.box(x,(y+h)/2,0,.021,y-h,.023,iron)
    f.cyl(x,y,0,.004,.026,.143,iron,6)
    f.cyl(x,y-.077,0,.023,.021,.064,iron,6)
  }
  if(accented>0){
    const p=face(f,w*((accented+.5)/count-.5),0)
    for(const k of sides){
      scroll(p,{x:k*.148,y:high-.121,radius:.137,start:-pi/2,hand:-k,to:[0,high+.123,0],colour:iron})
      for(const j of sides){
        const y=(h+high)/2+j*.188
        scroll(p,{x:k*.14,y,radius:.129,start:k>0?0:pi,hand:k*j,to:[k*.284,(h+high)/2,0],colour:iron})
      }
      ironBar(p,[[k*.217,h+.183,.01],[-k*.213,high-.194,.01]],{width:.026,colour:iron})
    }
  }
}

function gates(s){
  const north=[136.01,223.44],left=[139.44,232.19],right=[140.77,235.95],south=[144.05,244.5]
  const rail=(a,b,settings)=>railing(s,a,b,settings)
  rail([125.891,223.442],[134,221])
  rail([134,221],north)
  rail(north,left)
  rail(left,right,{entry:true})
  rail(right,south)
  rail([134.354,244.092],south,{plain:true})
  rail([145,246],[149.1,257.4],{church:true})
  rail([149.1,257.4],[149.8,260],{entry:true})
  rail([149.8,260],[151.7,265.6],{church:true})
}

export function wyaston(s){
  const m=placed(s.level(130.085,235.815),130.085,235.815,pi-Math.atan2(16.47,8.97),0)
  const model=building(m,{id:'new-inn-hall-street/wyaston',width:2*half,depth,wall,eaves:10.224,roof:{rise:2.86},
    period:1909,source,inferred})
  m.block(0,-depth/2,2*half,depth)
  central(m,model)
  for(const k of sides)wing(m,model,k)
  stringCourse(m)
  gates(s)
  // Plants between the window wells, with the sills, door and the
  // court gates clear. The garden could change between tenancies.
  for(const k of sides)for(const [x,z,h] of [
    [1.901,.831,.766],[3.588,.614,.883],[4.037,.91,1.072],
    [4.46,.687,.749],[6.196,.971,1.248],[6.79,1.313,.768],[7.167,.801,.574]
  ])shrub(s,...m.survey(x*k,z),h)
  for(const [x,z,h] of [[137.621,229.245,.977],[137.571,228.7,1.048],[137.365,228.111,1.23],
    [137.042,227.049,1.138],[136.581,226.235,.989],[136.097,225.763,1.361],[136.32,225.15,1.218],
    [141.828,241.986,.919],[142.204,242.379,1.113],[142.488,243.033,1.249]])shrub(s,x,z,h)
}
