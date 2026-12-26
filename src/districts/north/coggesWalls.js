import {site} from '../../core/site.js'
import {run,face,sides,groundLevel,pi} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {parcel,path,gravel,clay} from '../../landscape/cover.js'
import {churchLane,churchWalk,manorLane,hillLane,meadowWalk,clementsWalk} from '../../survey/cogges.js'
import {mitres} from '../../survey/streetProfile.js'
import {turnpike,barnardGateRoads} from '../../survey/barnardGate.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {fieldFlora} from './coggesFlora.js'

const bed=material('rubble','#afa186'),cap=material('ashlar','#c6b699')
const post='#675039',oak='#866c4c',iron='#434238'
const grit={colour:'#ae9b7a',height:0,priority:18},mud={colour:'#897255',height:.015,priority:16}
const cut={colour:'#89944d',height:.098,priority:8},ditch={colour:'#667447',height:.27,priority:9}

// Elford POX0164259, low store pentice meeting the higher wall at
// the lychgate. Slab coping over projecting throughs on the mortared
// walls. Keep plumb piers independent of the fall along the bed.
export function boundary(points,h=1.16){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/3.1),step=f.w/n
    f.obstacle(0,0,f.w,.426)
    let y=groundLevel(f,-f.w/2,0)
    for(let j=0;j<n;j++){
      const x=step*(j+.5)-f.w/2,Y=groundLevel(f,x+step/2,0)
      const a=Math.atan2(Y-y,step),length=Math.hypot(step,Y-y),top=(y+Y)/2+h
      f.box(x,top-h/2-.267,0,length+.04,h+.46,.417,bed,0,a)
      f.box(x,top-.133,0,length+.02,.081,.45,cap,0,a)
      for(const k of sides)f.box(x,top-.01,k*.124,length+.019,.116,.278,cap,0,a,k*.196)
      y=Y
    }
  }
}

export function rail(points,h=1.08){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.44)
    const x=j=>f.w*(j/n-.5),y=j=>groundLevel(f,x(j),0)
    for(let j=i===1?0:1;j<=n;j++)f.box(x(j),y(j)+h*.37,0,.116,h*1.43,.119,post)
    for(let j=0;j<n;j++)for(const t of [.31,.65,.94])
      f.beam(x(j),y(j)+t*h,.064,x(j+1),y(j+1)+t*h,.064,.081,oak)
    f.obstacle(0,.035,f.w,.175)
  }
}

// A gate is hung along the return, never across a route. Set the
// hinge at the high corner and let the strap run out over the brace.
export function gate(a,b,A,B,angle=pi/2){
  const s=run(a,b,A,B),w=s.w-.32
  for(const k of sides){
    const x=k*s.w/2,y=groundLevel(s,x,0)
    s.box(x,y+.59,0,.236,1.84,.249,post)
    s.box(x,y+1.51,0,.229,.091,.24,oak,0,.19)
    s.obstacle(x,0,.24,.25)
  }
  const f=face(s,-s.w/2+.13,0,angle)
  const y=Math.max(groundLevel(f,0,0),groundLevel(f,w,0))
  for(const x of [.071,w-.071])f.box(x,y+.68,0,.134,1.18,.114,post)
  for(let j=0;j<5;j++)f.box(w/2,y+.191+j*.231,.043,w,j===4?.134:.078,.071,oak)
  f.beam(.123,y+.186,-.045,w-.108,y+1.108,-.045,.091,post)
  for(const v of [.19,1.119]){
    f.box(.24,y+v,.092,.692,.073,.042,iron)
    f.cyl(-.069,y+v,.088,.041,.041,.21,iron,8)
  }
  f.obstacle(w/2,0,w,.13)
  parcel([s.point(-s.w/2-.54,1.98),s.point(s.w/2+.63,1.8),
    s.point(s.w/2-.16,-2.31),s.point(-s.w/2+.11,-2.53)],mud)
}

// Two treads on the rail side of a wicket leave the pedestrian gap
// continuous. F.P. crossings fixed by SP3709, stile construction inferred.
export function stile(a,b,angle){
  const f=site(0,0,a,b,angle)
  for(const [x,h] of [[-.86,1.44],[.87,1.17],[2.19,1.06]]){
    f.box(x,h*.37,0,.138,h*1.38,.146,post)
    f.obstacle(x,0,.14,.146)
  }
  for(const y of [.27,.58,.91])f.box(1.53,y,0,1.34,.084,.073,oak)
  for(const k of sides){
    f.box(1.54,.32,k*.361,1.11,.103,.249,oak)
    for(const j of sides)f.box(1.54+.413*j,.104,k*.361,.094,.391,.091,post)
  }
  f.obstacle(1.53,0,1.35,.95)
  path([f.point(0,-1.94),f.point(0,1.85)],1.31,mud)
}

function offset(line,width){
  const normals=mitres(line)
  return line.map(([x,z,...rest],i)=>{
    const d=width(...rest)
    return [x+normals[i][0]*d,z+normals[i][1]*d]
  })
}
function shoulder(line,side,outer,colour){
  const a=offset(line,w=>side*(w/2-.19)),b=offset(line,outer)
  parcel([...a,...b.reverse()],colour)
}
// The roadside cover atlas is coarse here. Give the grass at the
// toe of each surveyed bank its own graded section. End at the paths,
// the two cart yards and the broad opening at the guide post.
function turnpikeVerge(flora,road,side){
  const gaps=side<0?[[-13823,-13799],[-13765,-13746],[-13588,-13570],[-13468,-13382]]:
    [[-13890,-13882],[-13813,-13803],[-13499,-13459],[-13354,-13326]]
  const bank=(w,n,s)=>side>0?s:n
  const width=row=>bank(...row.slice(2))-row[2]/2-.32
  const toe=offset(road,(w,n,s)=>side*(w/2+.51*(bank(w,n,s)-w/2)))
  for(let i=1;i<toe.length;i++){
    const [a,b]=toe[i-1],[u,v]=toe[i],w=width(road[i-1]),W=width(road[i])
    const point=x=>[x,b+(v-b)*(x-a)/(u-a)]
    const span=x=>w+(W-w)*(x-a)/(u-a)
    let x=a
    function strip(end){
      if(end-x<3)return
      const p=point(x),q=point(end)
      flora.verge(p,q,span(x),span(end),side)
      flora.margin([p,q],i>14?'meadow':'brome',i>11?.53:.41,2.16,span(x)*.46)
    }
    for(const [start,end] of gaps){
      if(end<=x||start>=u)continue
      strip(start)
      x=end
    }
    strip(u)
  }
}
function tracks(line){
  for(const k of sides)path(offset(line,()=>k*.76),.39,mud)
}

// Follow the actual offsets to the hedge rather than painting a raised
// footway. The double dotted line on 264 continues past a grass drain.
// The turnpike hedges themselves come from barnardGateFields.
export function coggesMargins(g){
  const flora=fieldFlora()
  for(const [first,last] of [[0,10],[10,14],[14,26]]){
    const run=churchLane.slice(first,last+1)
    shoulder(run,-1,(w,l)=>-l,first===14?grit:cut)
    shoulder(run,1,(w,l,r)=>r,cut)
  }
  path(churchWalk,1.24,grit)
  // SP3609/264. A grass strip separates the double dotted path from
  // the metalling. The slight hollow and management of the bank are
  // inferred. Stop both banks short of the opening into 135.
  const low=offset(churchLane.slice(14,17),w=>w/2+2.43)
  low[2]=[-14663,-3296]
  const high=offset(churchLane.slice(16,25),w=>w/2+2.39)
  high[0]=[-14657,-3302]
  farmlandV2(g,{parcels:[],paths:[],boundaries:[
    {id:'lower-grip',points:low,gaps:[],kind:'ditch'},
    {id:'upper-grip',points:high,gaps:[],kind:'ditch'},
    {id:'meadow-thorn',points:[[-14738,-3216],[-14694,-3257],[-14656,-3296]],
      gaps:[],management:'laid',species:{hawthorn:6,blackthorn:2,hazel:1}},
    {id:'hill-thorn',points:[[-14653,-3299],[-14631,-3320],[-14588,-3355],[-14556,-3383]],
      gaps:[],management:'trimmed',species:{hawthorn:6,hazel:1}}
  ]})
  gate(-14656,-3296,-14653,-3299,-pi+.18)
  path([[-14664,-3303],[-14654.5,-3297.5],[-14651,-3294]],2.89,mud)
  flora.margin(low,'sedge',.43,1.02,.67)
  flora.margin(high,'meadow',.41,1.74,.83)
  flora.margin(offset(churchLane.slice(10,18),(w,l)=>-l+.27),'brome',.44,2.7,.37)
  path(manorLane.map(([a,b])=>[a,b]),3.22,clay)
  tracks(manorLane)
  tracks(hillLane.slice(6))
  for(const line of [meadowWalk,clementsWalk])path(line,1.29,grit)
  const road=turnpike.slice(0,20)
  for(const side of sides)turnpikeVerge(flora,road,side)
  shoulder(road,-1,(w,n)=>-n+.31,cut)
  shoulder(road,1,(w,n,s)=>s-.32,cut)
  for(const [i,j,k] of [[2,6,-1],[3,7,1],[10,13,1],[14,18,1],[17,19,-1]]){
    const line=offset(road.slice(i,j+1),(w,n,s)=>k<0?.79-n:s-.79)
    path(line,.93,ditch)
    flora.margin(line,'brome',.51,3.71,.81)
  }
  const [line,,,sections]=barnardGateRoads[1]
  const lane=line.map((p,i)=>[...p,sections[i].width])
  for(const k of sides){
    shoulder(lane,k,w=>k*(w/2+1.81),cut)
    const lip=offset(lane.slice(1,7),w=>k*(w/2+1.45))
    path(lip,.74,ditch)
    flora.margin(lip,'meadow',.47,2.64,.59)
  }
  flora.finish()
  stile(-13886,-3221,.38)
  stile(-13808,-3188,.41)
  path([[-13886,-3221],[-13886,-3226]],1.73,gravel)
  path([[-13808,-3188],[-13811,-3197]],1.41,gravel)
  parcel([[-14770,-3210],[-14753,-3222],[-14742,-3227],[-14748,-3213],[-14748,-3206],[-14759,-3213]],grit)
  parcel([[-14842,-3177],[-14822,-3186],[-14820,-3178],[-14825,-3168],[-14830,-3175]],grit)
}
