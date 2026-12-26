import {site} from '../../core/site.js'
import {face,run,pi,sides,gradedSill} from '../../architecture/range.js'
import {streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {hoodMould} from '../../architecture/hood.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'

// 1913. SP3609, NHLE 1053064, Blair & Steane, Oxoniensia XLVII,
// figs 3B and 13, pp.85–86. Use the post-1859 plan. The short wall
// towards the church was removed; the two buildings share a lawn.
// POX0412552 gives four narrow upper sashes, the lancet BETWEEN
// lower sashes and a change of pitch at the division of the hall.
// The door leaf and rear wall in POX0650608 are later interventions.
const wall=material('rubble','#b9a890'),edge='#d0bfa2',roof='#807462',wood='#634a36'
const source='OS SP3609, NHLE 1053064, POX0412552, Blair & Steane 1982 figs 3B and 13'
const inferred='Rear openings, bay depth, roof junctions and precise extents of the garden plots.'
function range(p,id,width,depth,eaves,rise,cover,finish=wall){
  p.w=width
  return streetRange({id,period:1913,source,inferred,depth,eaves,wall:finish,
    gableEnds:sides,roof:{cover:roof,rise}},p,cover)
}

function mullioned(f,id,x,y,h,n=2,hood=true){
  const w=.588*n+.107*(n-1)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.695
    f.opening({id:id+'-'+i,x:u,y,width:.588,height:h,kind:'sash',lights:1,rows:2,
      trim:material('paint','#dfd7c1'),sill:false})
    if(i)f.box(u-.347,y,.042,.11,h+.118,.162,edge)
  }
  for(const k of sides){
    f.box(x+k*(w/2+.069),y,.023,.139,h+.121,.146,edge)
    f.box(x,y+k*(h/2+.058),.038,w+.263,.124,k<0?.248:.151,edge)
  }
  if(hood)hoodMould(f,{x,radius:w/2+.195,spring:y+h/2+.17,drop:.226,colour:edge,thickness:.102})
}

function oldHouse(p,id){
  const west=range(face(p,-10.256,-.145),id,6.84,7.25,5.68,3.72)
  const hall=range(face(p,-3.418,0),'cogges/priory-hall',6.836,6.079,5.614,3.061)
  const w=west.front
  mullioned(w,'service',1.594,4.74,1.315,1,false)
  mullioned(w,'chamber',-1.67,4.74,1.315,1,false)
  mullioned(w,'parlour',-1.67,2.05,1.509,1)
  historicDoor(w,{id:'passage',x:1.577,width:1.148,height:2.401,head:'square',
    sill:gradedSill(w,1.577,1.148),paint:wood,trim:edge,boards:7})
  hoodMould(w,{x:1.577,spring:2.733,radius:.849,colour:edge})
  const end=west.ends[-1]
  for(const [id,y,n] of [['lower',1.732,4],['upper',4.576,3]]){
    stoneLight(end,id,.172,y,n*.521,1.499,n,1)
    hoodMould(end,{x:.172,spring:y+.89,radius:n*.266+.149,drop:.24,colour:edge})
  }
  const a=hall.front
  for(const x of [-1.682,1.798]){
    mullioned(a,'sash-'+x,x,1.922,1.661,1)
    mullioned(a,'upper-'+x,x,4.591,1.369,1,false)
  }
  a.opening({id:'lancet',x:.129,y:2.656,width:.533,height:2.898,kind:'pointed',
    lights:1,bars:1,rise:.493,trim:material('ashlar',edge)})
  // Lateral flue and projecting double gables on the court side.
  const s=face(p,-10.196,-7.3)
  s.box(0,3.411,0,1.59,8.451,1.104,wall)
  s.obstacle(0,-.256,1.59,.602)
  s.box(0,8.317,0,1.359,1.658,.938,material('brick','#885639'))
  for(const h of [7.603,8.917,9.09])s.box(0,h,0,1.576,.128,1.109,edge)
  for(const x of [-2.33,2.127])mullioned(west.rear,'attic-'+x,x,4.141,1.328,1,false)
  historicDoor(west.rear,{id:'back',x:-1.942,sill:gradedSill(west.rear,-1.942,1.09),width:1.09,
    height:2.111,head:'square',paint:wood,trim:edge})
  for(const k of sides){
    const end=face(p,-3.418+1.694*k,-10.117,pi)
    const rear=range(face(end,1.694,-2.03,pi/2),k<0?'cogges/lobby':'cogges/priest',
      4.06,3.388,4.498,1.916)
    const gable=rear.ends[-1]
    if(k>0)mullioned(gable,'kitchen',0,1.493,1.271,2)
    else historicDoor(gable,{id:'yard',width:1.014,height:2.116,rise:.319,
      sill:gradedSill(gable,0,1.014),paint:wood,trim:edge})
    mullioned(gable,'room',0,3.617,1.089,1,false)
  }
}

function vicarage(p,id){
  const w=14.92,d=9.821,h=6.714,r=4.307
  const s=face(p,w/2,.712)
  const axes=[-4.913,0,4.913]
  const stacks=sides.map(k=>({x:k*6.832,z:-d/2,width:1.139,depth:1.273}))
  const house=range(s,id,w,d,h,r,f=>{
    roofPlanes(f,{colour:roof,thickness:.131,
      wings:[{width:w+.174,depth:d+.283,y:h,z:-d/2,rise:r},
        ...axes.map(x=>({x,z:-1.896,y:h,width:4.028,depth:4.574,rise:2.866,yaw:pi/2}))],
      openings:stacks.map(at=>({plan:roofFootprint(at)}))})
  },material('rubble','#c7b699'))
  const {front,rear}=house
  for(const [i,x] of axes.entries()){
    const g=face(s,x,0)
    gableFace(g,{width:4.47,base:h,eaves:h,rise:2.822,wall})
    const end=house.model.elevation('gable-'+i,g,{width:4.47,base:h,top:h+2.822})
    for(const k of sides)g.beam(k*2.32,h,.114,0,h+2.98,.114,.172,edge)
    mullioned(end,'attic',0,7.629,1.118,2,false)
    mullioned(front,'upper-'+i,x,4.739,1.893)
    mullioned(rear,'upper-'+i,x,4.703,1.77)
    if(i!==2)mullioned(front,'lower-'+i,x,1.812,1.991)
    if(i!==1)mullioned(rear,'lower-'+i,x,1.78,1.937)
  }
  for(const k of sides){
    for(let i=0;i<16;i++)s.box(k*(w/2-.24),.232+i*.403,.014,i%2?.451:.669,.383,.106,edge)
    if(k===1)for(const x of [-2.354,2.098])for(const y of [1.81,4.702])
      mullioned(house.ends[k],'room-'+x+'-'+y,x,y,1.726)
  }
  front.bay({id:'study',x:axes[2],width:3.94,frontWidth:2.025,projection:1.201,
    lights:3,returnLights:1,base:-.919,top:3.089,tiers:[{y:1.759,height:2.047}],
    surround:material('ashlar',edge),trim:'#e1d8bf',courses:[.417,3.089]})
  front.obstacle(axes[2],.545,3.542,1.177)
  historicDoor(rear,{id:'entrance',width:1.382,sill:gradedSill(rear,0,1.382),height:2.719,
    rise:.611,hardware:'scroll',paint:wood,boards:9,trim:edge})
  hoodMould(rear,{spring:2.194,radius:.864,rise:.82,pointed:true,colour:edge})
  for(const {x,z,width,depth} of stacks){
    s.box(x,10.569,z,width,3.871,depth,wall)
    for(const y of [11.886,12.308,12.486])s.box(x,y,z,width+.162,.131,depth+.169,edge)
    for(const k of sides)for(const j of sides)s.cyl(x+k*.262,12.81,z+j*.269,.114,.164,.579,'#956d55',9)
  }
  return rear.survey(0,.121)
}

export function coggesPriory(){
  const p=site(0,0,-14911.48,-3148.873,-.514)
  oldHouse(p,'cogges/priory')
  const entry=vicarage(p,'cogges/vicarage')
  // Small detached buildings on the two hatched footprints. Fittings
  // are conjectural. The well had been capped by this date (p.85).
  const west=run(-14928.94,-3162.45,-14924.69,-3164.68)
  const east=run(-14917.23,-3171.557,-14910.026,-3175.36)
  for(const [s,id,d] of [[west,'cogges/priory-store',5.338],[east,'cogges/priory-stable',3.826]]){
    const a=range(s,id,s.w,d,3.055,1.878)
    a.front.door({id:'yard',x:-.624,width:1.889,height:2.243,kind:'boarded',paired:true,
      sill:gradedSill(s,-.624,1.889),paint:wood,trim:'#847057'})
    a.front.opening({id:'fixed',x:s.w/2-.741,y:1.717,width:.796,height:.91,kind:'fixed',lights:2,rows:2})
    a.ends[1].door({id:'loft',x:0,width:.905,height:.926,sill:3.073,kind:'boarded',paint:wood,trim:wood})
  }
  parcel([[-14933,-3167],[-14926,-3140],[-14905,-3132],[-14892,-3141],[-14899,-3165]],lawn)
  parcel([[-14931,-3166],[-14906,-3180],[-14899,-3173],[-14923,-3158]],gravel)
  path([[-14932,-3176],[-14927.95,-3172.7],[-14917,-3166],[-14908,-3167],entry],2.63)
  path([p.survey(-8.679,0),[-14913,-3141],[-14906,-3136]],1.28)
  for(let i=0;i<4;i++){
    const x=-14928+1.339*i
    path([[x,-3155],[x+1.438,-3151.575]],1.07,{colour:i%2?'#747c45':'#846442',height:i%2?.221:0,priority:5})
  }
}
