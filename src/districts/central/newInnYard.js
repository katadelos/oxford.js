import {Color,Mesh,MeshLambertMaterial,PlaneGeometry} from 'three'
import {building} from '../../architecture/building.js'
import {timber as chamfered} from '../../architecture/craft/timber.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {brickHead,face,groundLevel,pi,pitch,sides} from '../../architecture/range.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {placed,retain} from '../../core/placement.js'
import {setts} from '../../landscape/sett.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {angle,world} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {yardPoint,stableWidth as width,stableYaw,stallPitch,tieRing} from '../../survey/newInnYard.js'

const brick=material('brick','#975840'),stone=material('weatheredAshlar','#b59f7e')
const timber=material('wood','#755037'),oak=material('wood','#533c2c'),lime=material('render','#dfd0b6')
const iron=material('iron','#343634'),brass=material('brass','#bb8c42'),leather='#462e22'
const half=width/2,depth=5.16,eaves=4.91,rise=2.07,cover=material('slate','#565958')

const lining=stockSection('new-inn/lining',[[-.5,-.5],[.366,-.5],[.5,-.471],[.5,.271],
  [.445,.301],[.445,.328],[.5,.357],[.5,.474],[.367,.5],[-.5,.5]])

// Under the rooms at No. 108. Keep the wheel guards out against the
// jambs. The court lies nearly 20 cm lower than the street mouth.
export function newInnPassage(gate,w){
  const f=retain(gate,'soffit')
  const boards=lining(lime)
  for(let i=0;i<26;i++)f.box((i-12.5)*.153,3.633,-5,10,.153,.041,boards,pi/2,0,pi/2)
  for(let i=0;i<=8;i++){
    const z=-.1-i*1.225
    chamfered(f,[-w/2,3.594,z],[w/2,3.594,z],{width:.075,depth:.18,chamfer:.008,colour:timber})
  }
  for(const k of sides){
    const x=k*(w/2-.121)
    f.box(x,3.557,-5,.17,.184,10,oak)
    for(const z of [-.18,-9.82]){
      const y=groundLevel(f,x,z)
      chamfered(f,[x,-.22,z],[x,3.5,z],{width:.18,depth:.254,chamfer:.016,colour:oak})
      chamfered(f,[x,2.99,z],[x-k*.59,3.58,z],{width:.125,depth:.131,chamfer:.008,colour:timber})
      for(const v of [-1,1]){
        f.cyl(x-k*.049,3.044,z+v*.134,.016,.019,.016,iron,6,0,pi/2)
        f.cyl(x-k*.548,3.556,z+v*.074,.014,.014,.018,iron,8,0,pi/2)
      }
      revolve(f,iron,[[-.042,.157],[.034,.157],[.044,.143],[.067,.139],
        [.073,.133],[.459,.091],[.479,.107],[.486,.114],[.518,.114],
        [.527,.097],[.545,.099],[.582,.076],[.602,.041],[.606,.012]]
        .map(([h,r])=>[y+h,r]),{x,z,steps:20,caps:true})
      for(const h of [.124,.459])f.cyl(x,y+h,z,.146-h*.107,.146-h*.107,.009,iron,20)
      f.obstacle(x,z,.31,.31)
    }
  }
}

// Continue the setts to the two workshops. Narrow courses at the stable
// mouths take the fall from the flags down to the gully below each pipe.
function yard(f){
  const surface=new PlaneGeometry(48,17.5,96,35)
  surface.rotateX(-pi/2)
  surface.translate(1.5,0,3.75)
  const {position,uv}=surface.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)
    position.setY(i,groundLevel(f,x,z)+.031)
    uv.setXY(i,z/4,x/4)
  }
  surface.computeVertexNormals()
  const stones=new Mesh(surface,new MeshLambertMaterial({map:setts(),color:'#e8d7c0'}))
  stones.receiveShadow=true
  f.add(stones)
  // Only register the clear standing room. The setts run on under the
  // office, the posts of the link and the water butt.
  function standing(l,r,a,b){
    layFlag(...world(...f.survey((l+r)/2,(a+b)/2)),f.yaw-angle,r-l,b-a,0,[f.survey(l,a),f.survey(r,a)],.031)
  }
  standing(-16.5,16.5,1.14,11.43)
  standing(-22.07,-16.5,.62,7.23)
  standing(16.5,20.87,.02,3.55)
  standing(16.5,20.87,4.01,11.36)
  standing(16.95,20.87,3.55,4.01)
  standing(20.87,23.26,4.78,9.88)
  pavedApron(f,-half,.265,width,.875,42,1,.049,.044)
  for(const k of sides){
    const x=k*(half-.36),y=groundLevel(f,x,.26)
    downpipe(f,{radius:.049,head:false,path:[[x,4.8,.192],[x,4.6,.095],[x,y+.194,.095],[x,y+.087,.31]]})
    f.box(x,y+.054,.244,.334,.018,.366,iron)
    for(let j=-3;j<=3;j++)f.box(x+j*.044,y+.071,.246,.021,.018,.31,'#6e6961')
  }
  gutter(f,{path:[[-half,4.789,.159],[0,4.838,.159],[half,4.789,.159]]})
}

// Keep the ends of the staves showing above the top hoop.
function water(f,x,z,r,h){
  const y=groundLevel(f,x,z)+.028
  const n=18
  const shape={x,z,steps:n,faceted:true}
  revolve(f,timber,[[y,r*.88],[y+h,r],[y+h,r*.927],[y+h*.7,r*.89]],shape)
  for(let j=0;j<n;j++){
    const a=j*2*pi/n,g=face(f,x,z,a)
    g.beam(0,y,r*.88,0,y+h,r,.008,oak)
  }
  for(const t of [.14,.61,.89]){
    const v=y+h*t,b=r*(.88+.12*t)+.008
    revolve(f,iron,[[v,b-.014],[v,b],[v+h*.055,b+.004],[v+h*.055,b-.017]],shape)
    f.box(x,y+h*(t+.027),z+b,.052,.045,.014,iron)
    f.cyl(x,y+h*(t+.027),z+b+.008,.009,.01,.012,'#857763',7,0,pi/2)
  }
  f.cyl(x,y+h-.047,z,r*.95,r*.95,.012,'#78908f',n)
  f.obstacle(x,z,r*2.15,r*2.15)
}

function stableDoors(f,x){
  const h=3.04,low=Math.max(...sides.map(k=>groundLevel(f,x+k*1.72,-1)))+.116
  f.aperture({x,width:3.76,base:-.44,top:3.3})
  f.box(x,3.17,-.129,4.09,.26,.368,oak)
  f.box(x,3.064,.056,3.79,.056,.056,timber)
  const g=retain(face(f,x,0),'folded-leaves'),boards=lining(timber)
  for(const k of sides){
    chamfered(g,[k*1.8,-.39,-.15],[k*1.8,h,-.15],{width:.16,depth:.337,chamfer:.011,colour:timber})
    g.box(k*1.745,(h-.39)/2,.02,.06,h+.39,.048,oak)
    // The upper leaf can be opened over the lower one. Both fold
    // inwards on pintles fixed to the same post.
    const a=k*1.696
    for(const [bottom,top] of [[low,1.405],[1.417,3.008]]){
      const y=(bottom+top)/2
      for(let i=0;i<10;i++)g.box(a,y,-.433-i*.17,top-bottom,.169,.063,boards,-k*pi/2,pi/2)
      for(const z of [-.401,-1.998])g.box(a-k*.053,y,z,.056,top-bottom,.094,oak)
      g.beam(a-k*.054,bottom+.166,-.456,a-k*.054,top-.166,-1.944,.068,oak)
      for(const v of [bottom+.131,top-.131]){
        g.box(a-k*.067,v,-1.2,.07,.088,1.496,oak)
        g.box(a-k*.108,v,-.794,.022,.059,.939,iron)
        g.cyl(a-k*.052,v,-.332,.026,.026,.172,iron)
        for(const h of [-.072,.072])g.cyl(a-k*.052,v+h,-.332,.031,.031,.019,iron,12)
        g.box(a+.036*k,v,-.324,.191,.113,.039,iron)
        for(const j of [-1,1])g.cyl(a+.089*k,v+.032*j,-.348,.009,.013,.014,iron,6,0,pi/2)
        for(let i=0;i<3;i++)g.cyl(a-k*.126,v,-.538-i*.318,.011,.016,.023,iron,7,pi/2)
      }
    }
    g.box(a-k*.116,1.233,-1.954,.045,.128,.132,iron)
    g.cyl(a-k*.149,1.241,-1.97,.022,.022,.167,iron,8,0,pi/2)
    for(const z of [-2.012,-1.917])g.box(a-k*.143,1.241,z,.059,.069,.018,iron)
    g.cyl(a-k*.149,1.183,-1.947,.009,.012,.12,iron,10)
    g.ball(a-k*.149,1.122,-1.947,.021,.021,.021,brass)
    f.obstacle(x+k*1.76,-1.017,.395,2.11)
  }
}

function partition(f,x){
  const g=retain(face(f,x,0),'loose-box-division')
  g.box(0,.574,-2.54,.103,1.85,4.59,oak)
  for(const k of sides){
    for(let i=0;i<20;i++)g.box(k*.058,.672,-.37-i*.228,.027,1.53,.222,timber)
    for(const y of [.268,1.407])g.box(k*.067,y,-2.54,.043,.095,4.58,oak)
  }
  for(const z of [-.404,-2.29,-4.717]){
    g.cyl(0,1.18,z,.067,.079,2.616,iron)
    for(const y of [1.47,2.394])g.cyl(0,y,z,.092,.092,.073,iron)
    g.ball(0,2.514,z,.087,.083,.087,brass)
  }
  for(const y of [1.514,2.387])g.box(0,y,-2.55,.1,.069,4.5,iron)
  for(let j=1;j<34;j++)g.cyl(0,1.947,-.398-j*.127,.015,.015,.831,iron,7)
  f.obstacle(x,-2.55,.18,4.59)
}

// Light and air above the manger. Keep the glazed portion behind
// the iron guard. The unglazed vent alongside opens in the reveal.
function airLight(inside,back,x){
  const g=retain(face(inside,x,0),'manger-light')
  const b=2.047,t=2.762,w=1.481
  inside.aperture({x,width:w,base:b,top:t})
  back.opening({id:'light-'+Math.round(3-x/stallPitch),x:.168-x,y:(b+t)/2,
    kind:'fixed',width:w-.336,height:t-b,lights:3,rows:2,trim:timber,sill:false})
  back.aperture({x:-x-(w-.336)/2,width:.336,base:b,top:t})
  brickHead(back,-x,t,w,brick)
  const vent=w/2-.168
  for(const k of sides)g.box(vent+k*.152,(b+t)/2,-.164,.032,t-b,.301,oak)
  for(let i=0;i<5;i++)g.box(vent,b+.081+i*.137,-.18,.307,.027,.195,timber,0,0,.623)
  g.box(0,b-.032,-.142,w+.126,.066,.446,stone)
  g.box(0,t+.047,-.068,w+.229,.119,.218,oak)
  for(const y of [b+.033,t-.033]){
    g.box(0,y,.048,w+.181,.047,.028,iron)
    for(const k of sides){
      g.box(k*.788,y,.018,.089,.106,.039,iron)
      for(const a of sides)g.cyl(k*.788,y+a*.036,.048,.009,.012,.03,iron,6,0,pi/2)
    }
  }
  for(let i=-6;i<=6;i++)g.cyl(i*.114,(b+t)/2,.048,.011,.011,t-b-.032,iron,8)
}

function loop(f,x,y,z,w,h,r,c){
  const point=i=>[x+w*Math.sin(i*pi/10),y+h*Math.cos(i*pi/10),z]
  for(let i=0;i<20;i++)f.beam(...point(i),...point(i+1),r,c)
}

function tack(f,x,y){
  const g=retain(face(f,x,.126),'harness-peg')
  g.box(0,y,-.03,.247,.31,.192,oak)
  g.cyl(0,y,.099,.04,.037,.163,timber,8,0,pi/2)
  g.cyl(0,y,.185,.051,.054,.025,iron,8,0,pi/2)
  loop(g,0,y-.331,.106,.212,.366,.098,leather)
  loop(g,0,y-.331,.161,.217,.371,.032,iron)
  for(const k of sides){
    g.ball(k*.116,y-.016,.174,.035,.041,.038,brass)
    g.beam(k*.211,y-.38,.169,k*.122,y-1.08,.132,.032,leather)
    g.box(k*.144,y-.924,.147,.05,.072,.031,brass)
    g.box(k*.144,y-.924,.164,.029,.044,.013,leather)
  }
}

function lantern(f,x){
  const g=retain(face(f,x,0),'lantern')
  g.box(0,2.95,.034,.107,.357,.043,iron)
  g.box(0,3.098,.258,.038,.05,.461,iron)
  g.beam(0,2.808,.044,0,3.082,.391,.025,iron)
  g.cyl(0,2.959,.453,.045,.045,.255,iron,8)
  g.cyl(0,2.836,.453,.064,.219,.118,iron,4,0,0,pi/4)
  f.cyl(x,2.611,.453,.183,.123,.347,{gas:'#ffdfa9'},4,0,0,pi/4)
  for(const k of sides)for(const l of sides)
    g.beam(k*.087,2.439,.453+l*.087,k*.129,2.78,.453+l*.129,.015,iron)
  g.cyl(0,2.428,.453,.14,.112,.053,iron,4,0,0,pi/4)
  g.ball(0,2.396,.453,.037,.05,.037,brass)
}

// Loose straw banks against the boards. Leave the scraped strip at
// the door and a shallow hollow where the horse has been standing.
const straw=['#ae8140','#cfaa62','#bd924e','#d5b577','#f0cf81'].map(c=>new Color(c))
function litter(f,x,z,w,d,height,seed,bedding=false){
  const draw=mouldings(f,90)
  const base=(a,b)=>bedding?groundLevel(f,a,b)+.06:height
  const top=(a,b)=>{
    const u=(a-x)/w,v=(b-z)/d
    if(!bedding)return height+.083*(1-v*v)
    const bank=Math.max(0,Math.min(1,(1-u*u)*3,(1-v*v)*4))
    return base(a,b)+bank*(.012+.132*u*u+.026*v*v)
  }
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const point=(i,j)=>{
    const edge=i===0||j===0||i===20||j===16
    const a=x+w*((i+rand()*.72)/10-1),b=z+d*((j+rand()*.79)/8-1)
    return [a,edge&&bedding?base(a,b)-.033:top(a,b)+rand()*.025,b]
  }
  let row
  for(let j=0;j<=16;j++){
    const next=Array.from({length:21},(_,i)=>point(i,j))
    if(j)for(let i=1;i<=20;i++)draw(straw[Math.floor(rand()*3)],row[i-1],next[i-1],next[i],row[i])
    row=next
  }
  for(let i=0;i<(bedding?730:165);i++){
    const a=x+w*(rand()*2-1),b=z+d*(rand()*2-1)
    const y=top(a,b)+.023+rand()*.014,q=rand()*pi
    const r=.052+rand()*.105,s=Math.sin(q),c=Math.cos(q)
    draw(straw[Math.floor(rand()*5)],[a-r*c,y-.023,b-r*s],[a-s*.008,y+.008,b+c*.008],
      [a+r*c,y-.014,b+r*s],[a+s*.008,y,b-c*.008])
  }
}

// Oxford Archaeology, 4A Merton Street (Oxoniensia 71, pp.338–9)
// records iron rings set in timber. Project the eye beyond the lip to
// let the weight on the end of the rope run free (Reading Museum H46).
function manger(f,x,seed){
  const g=retain(face(f,x,0),'manger'),y=groundLevel(f,x,-3.64)
  for(const k of sides){
    const a=k*tieRing.u
    g.box(a,y+.414,-3.73,.145,1.07,.141,oak)
    g.box(a,y+.746,-4.1,.082,.251,1.18,timber)
    g.beam(a,y+.274,-3.749,a,y+.689,-4.256,.08,timber)
  }
  g.box(0,y+.597,-4.111,1.29,.065,1.198,oak)
  g.box(0,y+.723,-3.537,1.32,.253,.078,timber)
  g.box(0,y+.841,-3.55,1.45,.047,.16,oak)
  g.box(-tieRing.u,y+.967,-3.708,.135,.237,.127,timber)
  const eye=groundLevel(f,x-tieRing.u,tieRing.f)+.062+tieRing.y
  g.box(-tieRing.u,eye-.041,-3.637,.077,.149,.018,iron)
  g.box(-tieRing.u,eye,-3.54,.026,.028,.197,iron)
  const ring=Array.from({length:9},(_,i)=>[eye+.008*Math.sin(pi*i/4),.056+.008*Math.cos(pi*i/4)])
  revolve(g,iron,ring,{x:-tieRing.u,z:tieRing.f,steps:20,range:185})
  litter(f,x,-4.038,.61,.478,y+.834,seed)
  f.obstacle(x,-4.166,1.484,1.388)
}

function loft(f,x){
  const hatch=x===0,w=hatch?1.69:1.41
  const bottom=hatch?3.32:3.472,top=4.578
  f.aperture({x,width:w,base:bottom,top})
  const g=retain(face(f,x,0),'hay-loft')
  for(const k of sides)g.box(k*(w/2-.044),(bottom+top)/2,-.052,.09,top-bottom,.185,timber)
  g.box(0,bottom,-.01,w+.12,.087,.337,stone)
  g.box(0,top,-.046,w+.253,.128,.218,oak)
  if(!hatch){
    for(let j=0;j<6;j++)g.box(0,bottom+.128+j*.157,-.036,w-.14,.045,.205,oak,0,0,.702)
    return
  }
  // One shutter is folded back. The sheave is braced back to the
  // jamb so that the open half remains clear for the trusses.
  for(const k of sides){
    const a=k<0?-.403:1.219
    for(let i=-3;i<=3;i++)g.box(a+i*.111,3.94,k*.071,.107,1.16,.064,timber)
    for(const y of [3.535,4.367]){
      g.box(a,y,k*.071+.044,.762,.079,.042,oak)
      g.box(a,y,k*.071+.074,.722,.045,.028,iron)
      g.cyl(k*.81,y,.052,.026,.028,.164,iron)
    }
  }
  g.box(.306,4.626,.184,.128,.151,1.65,oak)
  g.beam(.797,4.075,.024,.306,4.57,.652,.079,timber)
  g.cyl(.306,4.441,.89,.13,.13,.069,iron,12,pi/2)
  for(const k of sides){
    g.box(.306+k*.054,4.509,.89,.024,.263,.083,iron)
    g.beam(.306,4.39,.89+k*.127,.306,3.39,.89+k*.127,.016,'#a78d68')
    g.beam(.306,3.39,.89+k*.127,.306,3.294,.89,.016,'#a78d68')
  }
  for(let i=0;i<4;i++){
    const a=.427-(i%2)*.713,y=3.536+Math.floor(i/2)*.368
    g.box(a,y,-.612,.684,.354,.893,'#b69454')
    for(const k of sides)g.box(a+k*.183,y,-.612,.024,.364,.908,'#826130')
    for(let j=-8;j<9;j++)g.beam(a-.304,y+j*.018,-.155,a+.305,y+j*.018+.014,-.16,.012,j%2?'#cba659':'#d9bc78')
  }
}

export function newInnStables(s){
  const origin=yardPoint(0,0)
  // Viewed from the yard, local +X runs west towards the office.
  const frame=placed(s.level(...origin),...origin,stableYaw,0)
  const model=building(frame,{id:'new-inn-yard/stables',period:1907,width,depth,eaves,wall:brick,
    roof:{kind:'pitched',rise,cover},storeys:2,
    source:'Kelly’s Oxfordshire 1907 p.302 (Taylor & Co.). Oxford Heritage Walks 6 p.55 (south stables). OS 1876 in Graham fig.5 and OS 25-inch city inset (yard).',
    inferred:'Seven loose boxes, loft, fixtures and paving. Tether fittings after 4A Merton Street.'})
  const f=model.elevation('court',frame,{base:-.44,skin:true})
  const rear=model.elevation('rear',face(frame,0,-depth,pi),{base:-.562,skin:true})
  const inside=model.elevation('mangers',face(frame,0,-depth+.32),{base:-.562,skin:true,wall:lime})
  f.footprint(0,-depth/2,width,depth)
  pitch(f,0,eaves,-depth/2,width,depth,rise,cover,brick)
  const liningBoards=lining(timber)
  for(let i=-82;i<=82;i++)f.box(i*.193,.358,-4.817,1.53,.193,.061,liningBoards,0,pi/2)
  f.box(0,1.135,-4.796,width-.603,.053,.098,oak)
  f.obstacle(0,-4.98,width,.36)
  f.box(0,3.278,-2.51,width,.101,4.882,timber)
  for(const k of sides){
    const x=k*(half-.159)
    f.box(x,2.17,-2.508,.318,5.48,4.727,brick)
    f.obstacle(x,-2.502,.318,4.691)
    f.box(0,4.781,k>0?.016:-5.162,width+.019,.13,.205,oak)
  }
  for(let i=-3;i<=4;i++){
    const end=i===-3||i===4
    const v=(i-.5)*stallPitch,w=.71+(end?half-3.5*stallPitch:0)
    const a=v+Math.sign(v)*(w-.71)/2
    f.box(a,1.269,-.248,w,3.484,.177,brick)
    f.box(a,.072,-.136,w+.044,1.05,.38,stone)
    f.obstacle(a,-.135,w+.044,.38)
    if(end)continue
    partition(f,v)
    if(i===-1||i===3)lantern(f,v)
    if(i===1||i===-2)tack(f,v,2.109)
    else{
      f.box(v,1.38,.041,.197,.227,.093,oak)
      f.cyl(v,1.38,.102,.026,.026,.042,iron,9,0,pi/2)
      loop(f,v,1.321,.112,.066,.072,.019,iron)
    }
  }
  for(let i=0;i<7;i++){
    const x=(3-i)*stallPitch
    f.part('box-'+(i+1),{kind:'loose-box',x,y:1.52,width:3.76,height:3.04})
    stableDoors(f,x)
    loft(f,x)
    airLight(inside,rear,x)
    for(let j=-3;j<=3;j++)f.box(x+j*stallPitch/7,3.14,-2.52,.103,.19,4.781,oak)
    pavedApron(f,x-1.51,-3.45,3.02,3.715,4,5,.062,.049)
    manger(f,x,i+15)
    litter(f,x,-2.035,1.568,1.454,0,i+26,true)
    if(i%2===0)water(f,x+1.367,-4.112,.247,.376)
  }
  yard(f)
  water(f,21.55,3,.494,.828)
}
