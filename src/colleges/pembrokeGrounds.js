import {gravel,lawn,parcel,bed} from '../landscape/cover.js'
import {shrub,tree} from '../landscape/trees.js'
import {ivy} from '../landscape/shoots.js'
import {placed} from '../core/placement.js'
import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {carving} from '../architecture/ornament/relief.js'
import {layFlag} from '../survey/streetProfile.js'
import {layPaving,channel,pavingColours} from '../survey/flagstones.js'
import {world,angle} from '../survey/southRoads.js'
import {buff,ash} from './pembrokeFabric.js'

// Follow the same local grade as the stones in the two vaulted spaces.
// Lengths outside the passage and flag joints are reconstruction choices.
const corner=(p,x,z,h)=>[x,groundLevel(p,x,z)+h,z]
function apron(p,width,n){
  const slabs=[],rows=3,d=.536,h=.036
  for(let j=0;j<rows;j++){
    const z=j*d,top=z+d,line=[p.survey(-width/2,z+d/2),p.survey(width/2,z+d/2)]
    for(let i=0;i<n+j%2;i++){
      const a=Math.max(0,i-j%2/2),b=Math.min(n,i+1-j%2/2)
      const x=width*(a/n-.5),u=width*(b/n-.5)
      slabs.push(...corner(p,u,top,h),...corner(p,x,top,h),...corner(p,x,z,h),...corner(p,u,z,h),
        (j*3+i*5)%8)
      layFlag(...world(...p.survey((x+u)/2,z+d/2)),p.yaw-angle,u-x,d,0,line,h)
    }
  }
  layPaving(p,slabs)
}

export function landings(gate,crossing){
  for(const k of sides){
    apron(face(gate,0,k*3.94,k<0?pi:0),2.4,3)
    apron(face(crossing,0,k*2.77,k<0?pi:0),2.86,4)
  }
}

// Taunt POX0095946 and 95780 (1899) show a thin dark run round a
// pale surface, with transverse joints on the outside. Pembroke College
// Oxford, Architectural History p.7 dates turf here to c.1930. Interpret
// the line as a shallow stone drain. Keep the square corners of 1875.
function oldQuad(s){
  const p=placed(s.level(328.59,539.56),328.59,539.56,-.13,0)
  parcel([[312.83,525.91],[346.42,530.58],[344.61,551.98],[311.11,547.21]],
    {...gravel,colour:'#c2ad8b'})
  bed(p,0,0,23.47,12.78,{...gravel,colour:'#cebb9b',priority:21})
  const a=23.47/2,b=12.78/2
  for(const k of sides){
    edge(face(p,0,k*b,k<0?pi:0),a)
    edge(face(p,k*a,0,k*pi/2),b)
  }
  function edge(f,half){
    const data=[]
    for(const [z,d,h,pitch] of [[0,.132,.019,.308],[.132,.473,.031,.828]]){
      const n=Math.round(2*half/pitch),line=[f.survey(-half,z+d/2),f.survey(half,z+d/2)]
      // A mitred corner flag is wider across the outer edge.
      const station=(i,out)=>i===0?-half-out:i===n?half+out:half*(2*i/n-1)
      for(let i=0;i<n;i++){
        const x=station(i,z),u=station(i+1,z),X=station(i,z+d),U=station(i+1,z+d)
        data.push(...corner(f,U,z+d,h),...corner(f,X,z+d,h),...corner(f,x,z,h),...corner(f,u,z,h),
          z?i%8:pavingColours.indexOf(channel))
        layFlag(...world(...f.survey((x+u+X+U)/4,z+d/2)),f.yaw-angle,(u-x+U-X)/2,d,0,line,h)
      }
    }
    layPaving(f,data)
  }
}

// Low, light-coloured clumps by the library window in POX0095713.
// POX0076368 suggests warmer flowers at the edge. Planting and
// colours are indicative. Leave the slender basement lights clear.
function borders(s){
  const f=placed(s.level(301,522),301,522,-pi/2-.051,0)
  const stem=carving(f,{colour:'#49612f',range:90})
  const petals=['#eae2c8','#bd594e','#ecd7ad'].map(colour=>carving(f,{colour,range:90}))
  for(let i=-10;i<=10;i++){
    const x=i*.545,z=Math.abs(i)<6?.649:.321
    const h=[.29,.417,.351,.443,.315][(i+10)%5]
    shrub(s,...f.survey(x,z),h)
    for(let j=0;j<5;j++){
      const u=x+.18*Math.cos(2.4*j),v=z+.16*Math.sin(2.4*j),y=groundLevel(f,x,z)
      const b=y+h*(.874+.043*j)
      stem.tube([[x,y+.046,z],[u,b,v]],.003,{steps:5})
      const flower=petals[Math.abs(i)%3]
      for(let k=0;k<5;k++){
        const t=2*pi*k/5+j
        flower.oval(u+.018*Math.cos(t),b+.004*Math.sin(t),v+.018*Math.sin(t),.015,.008,.015,5)
      }
      petals[2].oval(u,b+.004,v,.011,.009,.011,6)
    }
  }
  for(const [x,z,h] of [[301.75,516.89,1.21],[301.37,517.78,.93],[301.39,526.51,1.42],
    [302.07,527.57,.97],[258.61,540.09,1.18],[260.37,540.14,.64],[283.5,541.8,.84],
    [285.27,542.1,1.247],[287.16,542.2,.936]])shrub(s,x,z,h)
}

// POX0095680 looks along the broad gravel walk towards Hayward's stair.
// The opposite view, POX0095713, gives the direction of mowing. Stop the
// west and east walks clear of the stair foot and the library splays.
function chapelQuad(s){
  parcel([[255.97,509.63],[310,509.01],[309,545.61],[255.46,541.13]],
    {...gravel,colour:'#bca783'})
  const p=placed(s,281.74,525.63,-.026,0)
  bed(p,0,0,34.24,23.38,{...lawn,colour:'#708746',priority:21})
  const swath=23.38/20
  for(let i=0;i<20;i+=2)bed(p,0,(i-9.5)*swath,34.24,swath,{...lawn,colour:'#94a55b',priority:21})
  // Flower borders on the building side of the paths in both views.
  const soil={colour:'#796044',height:0,priority:22}
  for(const corners of [
    [[302.96,515.71],[302.23,528.16],[300.83,528.14],[300.09,527.36],
      [299.88,519.91],[300.43,516.23]],
    [[257.1,539.4],[288.86,541.47],[289.7,543.2],[257.1,540.87]]
  ])parcel(corners,soil)
  borders(s)
  for(const [x,z,h] of [[262,540,6.7],[284,540.5,5.4],[243,520,9.12]])tree(s,x,z,h)
}

const rubble=material('rubble','#a89473'),dressed=reliefColour('#b7a483','ashlar')
const halfCap=profile(0,0).projection(.242).drip(.019,.008).projection(.04)
  .fillet(.072).weather(.064,.047).weather(.237,.043).points
const coping=[...halfCap.slice(1),...halfCap.slice(1,-1).reverse().map(([z,h])=>[-z,h])]

// POX0089629 (Taunt, 1907). The sequence of leaning wheel guards,
// exposed rubble beds and trailing growth leads to the college buildings.
// OS 25-inch, double rule between the hall and chapel. Wall thickness,
// height, individual stones and guard spacing estimated from the street.
const guard=stockLoft('pembroke-wheel-stone',[-.5,-.436,.436,.5].map(x=>{
  const arris=Math.abs(x)>.44?.038:0
  return [[x,-.5,-.5],[x,-.5,.5-arris],[x,.218,.228-arris],[x,.453-arris,-.023],
    [x,.5-arris,-.233],[x,.5-arris,-.5]]
}))(rubble)
const tones=['#a69780','#baab8d','#ad9b7d','#b5a083','#a99779'].map(c=>reliefColour(c,'rubble'))
function rubbleFace(p,base,top,left,right){
  // Deeply bedded stones with a smaller packing course immediately
  // below the heavy lift. Set the longer tail across every other joint.
  const {stone}=stoneBed(p,{joint:.013,arris:.009,palette:tones,range:380})
  const bond=[.51,.376,.627,.329,.447,.561,.372,.736,.316]
  let y=base
  for(let j=0;y<top;j++){
    const gauge=[.233,.196,.147,.256,.178,.14,.219][j%7]
    const h=y+gauge>top-.104?top-y:gauge
    let x=left
    for(let i=0;x<right;i++){
      const w=bond[(i+2*j+Math.floor(i/7))%bond.length],X=x+w>right-.174?right:x+w
      // Pieces of split stone take up a full lift under a longer binder.
      const n=h>.217&&w<.49&&(i+j)%3!==2?2:1
      for(let r=0;r<n;r++){
        const b=y+r*h/n,t=b+h/n
        const cut=Math.min(.028+.008*((i+j)%4),(X-x)*.131,(t-b)*.254)
        const c=(i+j+r)%2?cut:.014
        stone([[x,b+c],[x+cut,b],[X-.052,b+.006],[X,b+.023],[X-.004,t-.016],
          [X-cut,t],[x+c,t-.004],[x+.003,t-cut]],.018+.008*((i+3*j+r)%4),.115,tones[(2*i+j+r)%5])
      }
      x=X
    }
    y+=h
  }
}

// RCHME, south wall. POX0411151 gives the break in material and
// the dressed jambs either side of the square-headed lights.
export function brewerWall(f,lights){
  const a=f.w/2
  const sill=2.18-.143
  rubbleFace(f,-.574,sill,-a,a)
  let start=-a
  for(const {x,width,top} of lights){
    const r=width/2+.142
    rubbleFace(f,sill,3.696,start,x-r)
    rubbleFace(f,top+.251,3.696,x-r,x+r)
    for(const k of sides){
      // Deep jamb stones bridge the joint to the rubble beside them.
      const u=x+k*(r-.071),h=(top-sill)/5
      for(let j=0;j<5;j++)f.box(u,sill+(j+.5)*h,.002,.142,h-.005,.067,dressed)
    }
    start=x+r
  }
  rubbleFace(f,sill,3.696,start,a)
}

function cityWall(p){
  const d=2.35,a=p.w/2,top=3.82
  p.box(0,top/2-.87,-d/2,p.w,top+1.74,d,rubble)
  p.block(0,-d/2,p.w,d)
  // A splayed return against the hall's blind end. The wall and hall
  // are on different bearings. The gap widens towards the lawn.
  const joint=[[-a,-d],[-a+9.38,-d],[-a+9.38,-3.035],[-a,-2.394]]
  loft(p,dressed,[-1.35,top].map(y=>joint.map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  p.obstacle(-a+4.69,-d-.167,9.38,.44)
  p.footprintPolygon(joint)
  rubbleFace(p,-.68,top,-a,a)
  const crown=profile(-d-.039,.015).fillet(.078).projection(.173)
    .line(d/2-.134,.178).line(d/2+.023,-.178).projection(.112).fillet(-.078).points
  course(p,dressed,[[-a,top-.037,0],[a,top-.037,0]],crown)
  for(let i=0;i<15;i++){
    const x=-a+1.06+i*2.657,y=groundLevel(p,x,.284)
    p.box(x,y+.174,.226,.31,.631,.556,guard)
    p.obstacle(x,.217,.307,.529)
  }
  const drain=[],n=Math.round(p.w/.32),line=[p.survey(-a,.69),p.survey(a,.69)]
  for(let i=0;i<n;i++){
    const x=p.w*i/n-a,u=x+p.w/n
    drain.push(...corner(p,u,.787,.019),...corner(p,x,.787,.019),...corner(p,x,.593,.019),
      ...corner(p,u,.593,.019),pavingColours.indexOf(channel))
    layFlag(...world(...p.survey((x+u)/2,.69)),p.yaw-angle,u-x,.194,0,line,.019)
  }
  layPaving(p,drain)
  parcel([[247.74,542.78],[289.57,545.39],[307,551.47],[349.45,557.28],[349.45,559.73],
    [341,559],[310,556],[267,552],[247.5,550.89]],
    {...gravel,colour:'#ad9e84'})
  const sprays=[]
  for(let i=0;i<8;i++)sprays.push([p.w*((i+.5)/8-.5),top-.319,.138,2.718,i%3===0?1.036:.798])
  ivy(p,sprays)
  const back=face(p,0,-d,pi)
  ivy(back,[[ -9.213,2.249,.09,3.276,2.087],[2.39,2.096,.089,5.839,2.251],
    [11.937,2.2,.117,3.14,2.051]])
}

// East garden enclosure, 1875 OS. Keep the west ends embedded in the
// old ranges and the other ends on the inherited neighbouring bounds.
function gardenWall(p){
  const h=2.873
  p.box(0,h/2-.56,0,p.w,h+1.12,.44,rubble)
  p.block(0,0,p.w,.44)
  const n=Math.ceil(p.w/.768)
  for(let j=0;j<n;j++){
    const x=p.w*(j/n-.5)
    course(p,dressed,[[x+.003,h-.007,0],[x+p.w/n-.003,h-.007,0]],coping)
  }
  for(const k of sides){
    const x=k*(p.w/2-.269)
    p.box(x,1.069,0,.531,3.817,.585,material('ashlar',buff))
    p.box(x,3.011,0,.649,.113,.686,ash)
    p.box(x,3.122,0,.513,.135,.584,buff)
  }
}

export function grounds(s,axis){
  // PMB/N/1/1 (4) and PMB/N/1/2 show hard standing right up to the
  // plinths and the Master's steps. Assume compacted gravel to the setts.
  parcel([[319.96,502.18],[319.17,520.64],[352.47,525.45],[352.96,521.61],
    [347.8,521.01],[329.67,517.95],[327.98,516.79],[324.05,506.31],[324.05,502.36]],
    {...gravel,colour:'#ada08c'})
  oldQuad(s)
  chapelQuad(s)
  cityWall(axis(s,247.74,542.78,289.57,545.39))
  gardenWall(axis(s,352.03,526.72,360.1,527.87))
  gardenWall(axis(s,349.12,553.94,380,556))
}
