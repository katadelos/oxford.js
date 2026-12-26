import {Color} from 'three'
import {site} from '../../core/site.js'
import {face,run,pi,sides,oak,iron} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {oakDoor} from '../../architecture/craft/oak.js'
import {material,masonry} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {battlement,gothicOrder} from '../../architecture/gothic/orders.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {ivy} from '../../landscape/shoots.js'
import {grid} from '../../survey/southRoads.js'
import {parcel,lawn,clay,gravel,path,oval} from '../../landscape/cover.js'
import {churchWall,fabric,rubble,ashlar,weather,edge} from './minsterChurchGothic.js'

// Asthall Manor Farm, 1908. OS SP2811 plot 60. The roof levels come
// from the EA 1 m DSM over the surviving H. Use the plan for its position.
// Taunt POX0091427 (1895) resolves the porch where NHLE 1367680 describes
// a later one. See also Miers, Country Life (2009), on the 1889–99 work,
// removal of the farm ranges and the later west entrance and cloister.
const slate='#756e60',timber='#634631',floor='#aa9c83',lead='#615e54'
const pale=new Color(edge),honey=new Color(ashlar),shade=new Color(weather)
const rect=(x,y,w,h)=>[[x-w/2,y],[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y]]

// Only the floor plates are level. The ground beyond the house rises
// quickly to the west garden, and the barn stands higher again.
function pad(a,b,w,d,level,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  gradeTerrain(a-w-9,b-d-10,a+w+9,b+d+10,(x,z,y)=>{
    const [u,v]=grid(x,z)
    const dist=Math.max(Math.abs((u-a)*c+(v-b)*s)-w,Math.abs((v-b)*c-(u-a)*s)-d)
    const t=Math.min(1,Math.max(0,(dist-2.5)/5))
    return level-64+(y-level+64)*t*t*(3-2*t)
  })
}

function wall(model,id,f,w,h=6.51,rise=0,depth=.47,base=-1.55){
  const p=churchWall(model,id,f,w,h,rise,base,depth)
  p.cut=(x,y,w,h)=>{
    p.pierce(rect(x,y-h/2,w,h))
    return -.16
  }
  p.label=model.label
  if(base<0&&w>4){
    p.moulding({y:.324,from:-w/2+.08,to:w/2-.08,returns:[.16,.16],colour:ashlar,
      profile:[[-.016,-.36],[.062,-.36],[.062,-.014],[.113,.011],[.113,.054],[-.016,.114]]})
  }
  return p
}
function solid(f,from=-f.w/2,to=f.w/2){
  f.obstacle((from+to)/2,-f.depth/2,to-from,f.depth)
}

// Taunt shows a pair of lights on the splay as well as the four on
// the face. Each opening has an ovolo arris on the outer face and a
// square internal fillet. The quarry bed sits behind the narrowest edge.
function light(f,id,x,sill,w,h,n,transom=false,hood=true){
  f.opening({id,kind:'square',x,y:sill+h/2,width:w,height:h,lights:n,bars:transom?1:0},()=>{
    const g=face(f,x,0),b=.114,step=(w-b)/n
    const stone=stoneTrace(mouldings(g,1250)),glass=stoneTrace(glassFaces(g,1250))
    const holes=[],outer=rect(0,sill,w,h),back=-Math.min(f.depth-.046,.288)
    const rows=transom?[[0,h*.561-.008],[h*.561+.008,h]]:[[0,h]]
    for(let i=0;i<n;i++)for(const [bottom,top] of rows){
      const hole=rect(step*(i-(n-1)/2),sill+bottom+.053,step-b+.052,top-bottom-.106)
      const throat=insetContour(hole,.031),bead=insetContour(hole,.018)
      holes.push(hole)
      stone.bevel(pale,hole,-.056,bead,-.069)
      stone.bevel(honey,bead,-.069,throat,-.094)
      stone.bevel(shade,throat,-.094,throat,back+.048)
      stone.bevel(honey,throat,back+.048,hole,back)
      glass.plane(new Color('#465156'),-.152,throat)
      glass.plane(new Color('#bec6bb'),-.157,throat)
      diamondQuarries(g,throat,{z:-.147,pitch:.164,gauge:.012,range:15})
    }
    stone.plane(honey,-.056,outer,holes)
    stone.plane(pale,back,outer,holes)
    const lip=insetContour(outer,.017)
    stone.bevel(honey,outer,back,lip,-f.depth-.014)
    stone.bevel(pale,lip,-f.depth-.014,insetContour(outer,-.057),-f.depth-.016)
    for(const k of sides){
      g.box(k*(w/2+.052),sill+h/2,-.052,.127,h+.176,.173,ashlar)
      g.box(0,sill+h/2+k*(h/2+.052),-.04,w+.278,.116,.203,ashlar)
    }
    if(hood)f.label(g,{spring:sill+h+.113,width:w+.337,drop:.211,stops:false})
  })
}

function merlons(f,width,y,count){
  f.box(0,y-.084,-.075,width+.12,.143,.364,ashlar)
  battlement(f,{from:[-width/2,y-.025],to:[width/2,y-.025],count,low:.212,high:.519,
    fraction:.56,depth:.22,stone:ashlar,trim:edge})
}
function verge(f,w,h,r){
  for(const k of sides){
    f.beam(0,h+r+.14,.033,k*w/2,h+.112,.033,.173,ashlar)
    f.box(k*(w/2-.109),h-.065,.025,.285,.26,.357,ashlar)
  }
  f.box(0,h+r+.185,0,.237,.232,.259,edge)
  f.ball(0,h+r+.369,0,.102,.137,.102,ashlar)
}
function bay(model,elevation,id){
  const depth=1.12,plan=[[-2.57,0],[-1.45,depth],[1.45,depth],[2.57,0]]
  elevation.footprintPolygon(plan)
  const bay=projection(elevation,plan)
  for(const y of [.38,2.589,3.749,6.058])bay.band(y,ashlar,[[-.031,-.103],[.077,-.103],[.109,-.054],[.109,.012],[-.031,.077]])
  for(const y of [.07,3.19,6.12]){
    const draw=mouldings(elevation,1300)
    for(const h of [y,y-.147])
      draw(new Color(y>6?lead:floor),...plan.map(([x,z])=>[x,h,z]))
  }
  // POX0091427. Both lower bays lack the upper transom. The iron
  // downpipe follows the wall, stepping out over the stone plinth.
  for(const k of sides){
    const x=k*2.659
    downpipe(elevation,{head:false,radius:.052,path:[[x,6.127,.117],[x,.544,.117],
      [x,.412,.211],[x,.165,.211],[x,.104,.367]]})
  }
  for(let i=0;i<3;i++){
    const [a,b]=plan[i],[u,v]=plan[i+1],w=Math.hypot(u-a,v-b)
    const p=wall(model,id+'-'+i,face(elevation,(u+a)/2,(v+b)/2,Math.atan2(b-v,u-a)),w,6.08,0,.34)
    light(p,'tier-0',0,.891,w-.316,1.541,i===1?4:2,false,false)
    light(p,'tier-1',0,3.913,w-.316,1.888,i===1?4:2,true,false)
    solid(p)
    merlons(p,w,6.123,i===1?3:2)
  }
  for(const y of [.07,3.19])elevation.aperture({x:0,width:4.67,base:y,top:y+2.828,part:id})
}

function wing(model,f,k){
  const id=k<0?'south':'north',x=9.05*k
  const front=wall(model,id+'-gable',face(f,x,1.6),8.1,6.51,3.63)
  light(front,'attic',0,7.268,1.609,1.193,3)
  verge(front,8.1,6.51,3.63)
  bay(model,front,id+'-bay')
  solid(front,-4.05,-2.335)
  solid(front,2.335,4.05)
}

export function manor(){
  pad(-22330.8,-4890.05,9.7,13.1,99.55)
  pad(-22333.7,-4872,6,4,99.55)
  pad(-22330.6,-4906,4.42,2.55,99.55)
  const f=site(0,0,-22323,-4890.05,-pi/2)
  const outline=[[-13.1,1.6],[-5,1.6],[-5,0],[-1.77,0],[-1.77,2.88],[1.77,2.88],[1.77,0],[5,0],[5,1.6],
    [13.1,1.6],[13.1,-3.185],[18.42,-3.185],[18.42,-12.087],[13.1,-12.087],[13.1,-17.4],[5,-17.4],
    [5,-8.6],[-5,-8.6],[-5,-17.4],[-13.1,-17.4],[-13.1,-16.72],[-21.32,-16.72],[-21.32,-10.4],
    [-19.32,-10.4],[-19.32,-5.94],[-13.1,-5.94]]
  const model=building(f,{id:'asthall/manor',outline:outline.map(p=>f.survey(...p)),width:26.2,depth:20.28,eaves:6.51,wall:fabric,period:1908,
    source:'OS SP2811 60, Taunt POX0091427, POX0069838, NHLE 1367680',
    inferred:'Service accommodation, hall partitions, window sections and stack positions'})
  const order=gothicOrder(f,{trim:ashlar})
  model.label=order.label
  hall(model,f)
  for(const k of sides){wing(model,f,k);rear(model,f,k)}
  returns(model,f)
  roofs(f)
  porch(model,f)
  barn(order)
  order.finish()
  grounds()
}

function entry(f,id,x,w,h){
  f.aperture({x,width:w,base:.043,top:h,part:id})
  f.part(id,{kind:'passage',x,y:h/2,width:w,height:h})
  for(const k of sides)f.box(x+k*(w/2+.077),h/2,-.106,.175,h,.318,ashlar)
  f.box(x,h+.071,-.115,w+.418,.173,.36,ashlar)
  f.box(x,.045,-.162,w+.157,.093,.862,ashlar)
  const leaf=face(f,x-w/2+.044,-f.depth-w/2,pi/2)
  if(id==='entry')oakDoor(leaf,{width:w-.038,height:h-.047})
  else{
    for(let i=0;i<8;i++)leaf.box(w*((i+.5)/8-.5),h/2,0,w/8-.013,h-.054,.072,timber)
    for(const y of [.271,h-.334])leaf.box(0,y,.038,w*.91,.075,.037,iron)
  }
  solid(f,-f.w/2,x-w/2)
  solid(f,x+w/2,f.w/2)
  f.obstacle(x-w/2+.035,-f.depth-w/2,.088,w)
}

// The low-centred arch is on the south return. The drive can go
// straight past the church-facing window and round the grass island.
function porch(model,f){
  const front=wall(model,'porch',face(f,0,2.88),3.54,2.788,0,.36)
  light(front,'porch-light',0,.852,2.054,1.548,3,false,false)
  solid(front)
  merlons(front,3.54,2.897,3)
  const south=wall(model,'porch-entrance',face(f,-1.77,1.44,-pi/2),2.88,2.788,0,.36)
  south.pierce(openingContour({width:1.86,sill:.035,head:2.42,rise:.271}))
  south.part('arch',{kind:'passage',x:0,y:1.21,width:1.86,height:2.42})
  for(const k of sides){
    south.box(k*1.03,.961,-.075,.22,2.45,.351,ashlar)
    south.box(k*1.069,2.11,-.044,.31,.109,.39,edge)
    solid(south,k<0?-1.44:.93,k<0?-.93:1.44)
    merlons(face(f,k*1.77,1.44,k*pi/2),2.88,2.897,3)
  }
  model.label(south,{spring:2.149,width:1.91,rise:.282,pointed:false,drop:.064})
  const north=wall(model,'porch-return',face(f,1.77,1.44,pi/2),2.88,2.788,0,.36)
  light(north,'side-light',0,.892,1.42,1.474,2,false,false)
  solid(north)
  f.box(0,2.775,1.44,3.516,.17,2.877,lead)
  f.box(0,-.037,1.44,3.542,.214,2.88,floor)
  f.footprint(0,1.44,3.54,2.88)
}

function hall(model,f){
  const front=wall(model,'east',f,10)
  entry(front,'entry',0,1.458,2.382)
  ivy(front,[[-1.516,4.81,.084,.217,1.613],[1.434,4.817,.097,.217,1.807],
    [1.825,3.164,.069,.56,.408],[4.796,3.155,.089,.348,2.819]])
  light(front,'landing',0,4.044,1.674,1.477,3)
  for(const k of sides){
    for(const y of [.938,3.947])light(front,'room-'+k+'-'+y,k*3.332,y,2.443,1.803,4,true)
    const gable=wall(model,'little-gable-'+k,face(f,k*3.314,0),4.31,6.51,2.46,.382,6.51)
    light(gable,'attic',0,6.798,1.509,1.007,3)
    verge(gable,4.31,6.51,2.46)
    f.cyl(k*4.893,3.154,1.645,.064,.064,6.458,lead,8)
  }
  const garden=wall(model,'garden',face(f,0,-8.6,pi),10)
  for(const [x,w,n] of [[-3.61,1.47,2],[.49,1.851,3],[3.318,1.173,2]])
    for(const y of [.896,4.037])light(garden,'room-'+x+'-'+y,x,y,w,1.439,n)
  solid(garden)
  f.footprint(0,-4.3,10,8.6)
  f.box(0,-.07,-4.3,10,.28,8.6,floor)
  for(const y of [3.096,6.177])f.box(0,y,-4.3,10,.188,8.45,timber)
  for(const x of [-3.447,-1.697,0,1.697,3.447])f.box(x,2.892,-4.3,.181,.221,8.33,oak)
  // Miers records two sitting rooms before Redesdale re-opened the
  // hall. The partition, its doors and the table placement are estimates.
  for(const [x,w] of [[0,2.2],[-4.05,1.9],[4.05,1.9]]){
    f.box(x,1.539,-3.61,w,2.995,.136,'#c1b299')
    f.obstacle(x,-3.61,w,.14)
  }
  f.box(0,2.692,-3.61,9.9,.624,.143,oak)
  for(const x of [-3.14,3.14]){
    f.box(x,.858,-6.43,1.07,.098,1.937,timber)
    for(const k of sides)for(const j of sides)f.box(x+k*.413,.437,-6.43+j*.81,.09,.763,.09,oak)
    f.obstacle(x,-6.43,1.052,1.917)
  }
  const attic=wall(model,'east-dormer',face(f,0,-.562),1.682,8.113,0,.264,6.81)
  light(attic,'attic',0,7.029,1.132,.894,2,false,false)
  for(const k of sides)f.box(.749*k,7.61,-1.27,.174,1.084,1.426,oak)
}

function rear(model,f,k){
  const id=k<0?'south':'north',x=9.05*k
  const end=wall(model,id+'-garden',face(f,x,-17.4,pi),8.1,6.51,3.63)
  verge(end,8.1,6.51,3.63)
  solid(end)
  // POX0170650 retains the shade cast by the climbers on the west.
  ivy(end,[[-2.714,3.039,.049,.796,2.816],[2.418,2.93,.09,.738,2.864],
    [-1.348,6.186,.029,.87,.364],[.528,3.341,.063,.744,.271]])
  light(end,'attic',0,7.14,1.58,1.124,3)
  for(const y of [.886,3.908])light(end,'room-'+y,0,y,2.707,1.864,4,true)
  for(const [name,z,w] of [['cheek',.8,1.6],['court',-13,8.8]]){
    const side=wall(model,id+'-'+name,face(f,5*k,z,-k*pi/2),w)
    solid(side)
    if(name==='court')for(const y of [.977,4.103])for(const u of [-1.97,1.87])
      light(side,'room-'+u+'-'+y,u,y,1.42,1.32,2)
  }
  f.footprint(x,-7.9,8.1,19)
  f.box(x,-.07,-7.9,8.08,.28,18.98,floor)
  for(const y of [3.096,6.177])f.box(x,y,-7.9,7.85,.188,18.69,timber)
  const partition=face(f,5*k,-4.3,pi/2)
  for(const [u,w] of [[-3.3,2],[1.642,5.316]]){
    partition.box(u,2.97,0,w,6.55,.31,'#c8baa2')
    partition.obstacle(u,0,w,.31)
  }
  partition.box(-1.658,4.32,0,1.29,4.036,.308,timber)
  for(const i of [-3.1,-.5,2.9])f.box(x,2.921,i-7.9,7.78,.182,.234,oak)
  const hearth=face(f,8.92*k,-12.041)
  hearth.box(0,1.37,-.2,2.837,3.44,.54,'#b2a68d')
  hearth.box(0,.712,.102,1.811,1.301,.088,'#372e27')
  hearth.box(0,1.566,.174,2.47,.344,.373,ashlar)
  for(const j of sides)hearth.box(j*1.032,.767,.145,.237,1.447,.349,ashlar)
  hearth.obstacle(0,0,2.8,.84)
}

function returns(model,f){
  // The projection to the north parlour is on the Edwardian plan.
  // The French light at the opposite end is visible in POX0091427.
  const south=wall(model,'south',face(f,-13.1,-7.9,-pi/2),19)
  light(south,'french',7.187,.119,1.339,2.326,2)
  light(south,'chamber',7.187,3.989,1.339,1.413,2)
  for(const x of [-7.365,-4.11,.324])for(const y of [.922,4.031])
    light(south,'casement-'+x+'-'+y,x,y,1.52,1.429,2)
  gutter(south,{path:[[-9.506,6.421,.057],[9.506,6.393,.057]],colour:new Color(lead)})
  solid(south)
  const north=wall(model,'north',face(f,13.1,-7.9,pi/2),19)
  for(const x of [-7.394,6.772])for(const y of [.895,4.013])light(north,'casement-'+x+'-'+y,x,y,1.701,1.431,3)
  entry(north,'parlour',-.383,1.443,2.309)
  const end=wall(model,'billiard-room',face(f,18.42,-7.636,pi/2),8.902,6.44,3.629)
  verge(end,8.902,6.44,3.629)
  light(end,'attic',0,7.114,1.434,1.313,2)
  light(end,'upper',0,4.01,2.452,1.61,4)
  light(end,'lower',0,.874,2.697,1.82,4,true)
  solid(end)
  for(const k of sides){
    const side=wall(model,'billiard-'+k,face(f,15.76,-7.636+4.451*k,k<0?pi:0),5.32,6.44)
    for(const y of [.922,4.031])light(side,'lights-'+y,0,y,1.703,1.367,3)
    solid(side)
  }
  f.footprint(15.76,-7.636,5.32,8.902)
  f.box(15.76,-.07,-7.636,5.32,.28,8.88,floor)
  f.box(15.76,3.097,-7.636,5.3,.186,8.55,timber)
  // Projecting service ranges. POX0170650 shows the stepped parapet
  // past the end gable. Door positions and division uncertain.
  for(const [x,z,w,d] of [[-17.21,-13.56,8.22,6.32],[-16.21,-8.17,6.22,4.46]]){
    const p=wall(model,'service-'+x,face(f,x-w/2,z,-pi/2),d,3.37,0,.393)
    entry(p,'yard-door',.64,1.181,2.12)
    light(p,'wash',-1.237,1.029,1.231,1.094,2)
    merlons(p,d,3.426,Math.round(d/1.27))
    const k=x< -17?-1:1
    const side=wall(model,'service-side-'+k,face(f,x,z+k*d/2,k<0?pi:0),w,3.37,0,.393)
    for(const u of [-1.48,1.48])light(side,'side-'+u,u,.946,1.437,1.163,2)
    solid(side)
    merlons(side,w,3.426,Math.round(w/1.32))
    f.box(x,3.329,z,w,.18,d,lead)
    f.box(x,-.091,z,w,.3,d,floor)
    f.footprint(x,z,w,d)
  }
  masonry(f,-20.32,1.258,-10.41,2.01,4.29,.414,rubble)
  f.obstacle(-20.32,-10.41,2.01,.414)
}

function roofs(f){
  const wings=[{width:18.1,z:-4.3,y:6.513,rise:3.677,depth:8.774},
    {x:13.762,width:9.555,z:-7.636,y:6.443,rise:3.633,depth:9.098},
    {yaw:pi/2,width:2.856,z:-1.917,y:8.11,rise:.679,depth:1.929,hip:[.888,0]}]
  const openings=[]
  for(const k of sides){
    wings.push({x:k*9.05,z:-7.9,width:19.21,depth:8.33,yaw:pi/2,y:6.514,rise:3.677},
      {x:k*3.314,z:-1.977,width:4.15,depth:4.381,yaw:pi/2,y:6.515,rise:2.493})
    for(const [x,z,w,d,h] of [[k*12.418,-3.515,1.268,1.103,10.778],[k*8.947,-12.25,.817,1.558,11.447],[k*5.286,-4.31,.891,1.063,11.61]]){
      openings.push({plan:roofFootprint({x,z,width:w,depth:d}),apron:.129,upstand:.177})
      masonry(f,x,(h+6.11)/2,z,w,h-6.11,d,rubble)
      for(const [y,t,q] of [[h-.468,.092,.107],[h-.186,.217,.165],[h-.017,.122,.246]])f.box(x,y,z,w+q,t,d+q,ashlar)
      for(const j of sides)f.cyl(x+j*w*.212,h+.095,z,.138,.163,.137,weather,9)
      f.flue(x,h+.224,z)
    }
  }
  roofPlanes(f,{wings,openings,colour:slate,flashing:'#988a70',thickness:.159})
}

// The isolated barn is the pre-1920 predecessor of the ballroom. Keep
// the little projection on its yard side. The opposed threshing doors,
// ventilation slits and collar heights are inferred from its span.
function barn(order){
  pad(-22334.72,-4837.59,13.55,3.05,100.84,.273)
  const s=run(-22348.6,-4838.3,-22322.5,-4831)
  const d=6.1,h=4.619,r=2.864,w=s.w
  const model=building(s,{id:'asthall/manor-barn',width:w,depth:d,eaves:h,wall:fabric,period:1908,
    source:'OS SP2811, Miers, Country Life (2009)',inferred:'Doors, trusses and use of SW outshot'})
  model.label=order.label
  s.footprint(0,-d/2,w,d)
  s.box(0,-.074,-d/2,w,.232,d,'#998568')
  roofPlanes(s,{wings:[{width:w+.18,z:-3.05,y:h,depth:d+.244,rise:r}],thickness:.16,colour:slate})
  for(const k of sides){
    const f=wall(model,k>0?'yard':'back',face(s,0,k>0?0:-d,k>0?0:pi),w,h)
    const width=3.531
    f.aperture({x:0,width,base:0,top:3.892,part:'cart'})
    f.part('cart',{kind:'passage',x:0,y:1.946,width,height:3.892})
    f.box(0,3.99,-.153,4.243,.23,.552,timber)
    for(const j of sides){
      const leaf=face(f,j*(width*.734+.061),.149)
      for(let i=0;i<11;i++)leaf.box((i-5)*.157,1.95,0,.151,3.792,.092,i%3?timber:'#745439')
      for(const y of [.446,1.831,3.542])leaf.box(0,y,.066,1.736,.137,.094,oak)
      leaf.beam(j*.72,.473,.058,-j*.712,1.813,.058,.111,oak)
      leaf.beam(j*.72,1.892,.058,-j*.712,3.505,.058,.111,oak)
      for(const y of [.392,3.496])leaf.box(-j*.314,y,.123,.993,.091,.054,iron)
      f.box(j*1.827,1.87,-.11,.178,4.015,.408,timber)
      if(j<0)solid(f,-w/2,-1.763)
      else solid(f,1.763,w/2)
      for(const x of [5.43,7.76,10.45,12.217]){
        if(k>0&&j<0&&x>6)continue
        f.aperture({x:j*x,width:.117,base:2.228,top:3.311})
        f.box(j*x,3.383,.01,.374,.138,.113,ashlar)
      }
    }
    const end=wall(model,'end-'+k,face(s,k*w/2,-d/2,k*pi/2),d,h,r)
    solid(end)
    verge(end,d,h,r)
    light(end,'loft',0,4.573,1.093,1.324,2,false,false)
  }
  for(const x of [-10.52,-6.418,-2.257,2.257,6.418,10.52]){
    s.box(x,h-.116,-d/2,.191,.248,d-.25,timber)
    s.box(x,h+1.478,-d/2,.154,.123,2.767,timber)
    for(const k of sides){
      s.beam(x,h-.132,-d/2+k*2.882,x,h+r-.207,-d/2,.165,oak)
      s.beam(x,h-1.106,-d/2+k*2.569,x,h-.113,-d/2+k*1.782,.146,timber)
    }
  }
  // Narrow outshot, full bearing against the western part of the barn.
  const p=wall(model,'outshot',face(s,-9.282,2.675),8.367,2.376,0,.321)
  entry(p,'stable',2.693,1.262,2.027)
  for(const x of [-2.48,.177])light(p,'casement-'+x,x,.914,1.04,.863,2,false,false)
  s.box(-9.282,2.921,1.31,8.571,.161,3.15,material('slate',slate),0,0,.373)
  s.box(-9.282,-.081,1.338,8.367,.236,2.671,'#9f8d72')
  s.footprint(-9.282,1.34,8.367,2.68)
  for(const k of sides){
    const x=-9.282+k*4.026
    masonry(s,x,.918,1.315,.317,2.95,2.669,rubble)
    s.obstacle(x,1.315,.317,2.669)
    for(let i=0;i<9;i++)s.box(x,2.364+.058*i,2.486-i*.288,.169,.131+.115*i,.29,timber)
  }
  // Cart rest, fodder and a boarded manger under the tie beams.
  for(const x of [-9.61,9.87]){
    for(const k of sides)s.box(x,.614,-5.022+k*.32,5.34,.425,.079,oak,0,0,-k*.34)
    for(let i=-2;i<=2;i++)s.box(x+i*1.21,.302,-5.022,.124,.61,.613,timber)
    s.obstacle(x,-5.022,5.34,.757)
    for(let i=0;i<4;i++)s.ball(x+(i-1.5)*1.289,.689,-5.022,.717,.241,.327,'#aa945e')
  }
}

function grounds(){
  parcel([[-22345,-4926],[-22341,-4950],[-22312,-4930],[-22312.5,-4915.5],
    [-22311,-4887],[-22302,-4869],[-22286,-4852],[-22298,-4801],[-22351,-4823],
    [-22352,-4842],[-22344,-4868]],lawn)
  parcel([[-22348,-4839],[-22322,-4831],[-22326,-4812],[-22348,-4821]],clay)
  parcel([[-22349,-4845],[-22343,-4857],[-22335,-4855],[-22329,-4869],
    [-22323,-4869],[-22327,-4840]],{colour:'#a49871',height:.041,priority:10})
  path([[-22321,-4808],[-22320,-4816],[-22316,-4823],[-22315,-4830]],2.876)
  path([[-22320,-4816],[-22329,-4818],[-22335.55,-4834.65],[-22333.91,-4840.53],
    [-22331,-4852],[-22332,-4864],[-22332,-4872]],2.421)
  path([[-22332,-4864],[-22336,-4864],[-22335.92,-4869]],1.769)
  // SP2811 shows a continuous oval north of the house. Taunt looks
  // along its east approach past the shallow porch.
  path([[-22306,-4801],[-22308,-4808],[-22314,-4819],[-22317,-4831],[-22316,-4845],
    [-22315.5,-4861],[-22315.5,-4882],[-22316,-4898],[-22316,-4916],
    [-22318,-4922],[-22322,-4925],[-22328,-4926.8],[-22334,-4926],
    [-22338,-4923],[-22340,-4919],[-22339.7,-4915],[-22337,-4912],[-22332,-4911],
    [-22326,-4911.2],[-22321,-4912.4],[-22316,-4916]],3.482)
  path([[-22316,-4898],[-22319,-4900]],2.432)
  path([[-22315.5,-4882],[-22319,-4887],[-22321.56,-4887.5],[-22321.56,-4889.7]],2.8)
  path([[-22316,-4908],[-22312.1,-4908.8]],1.426)
  oval(-22318,-4887,3.275,3.45,.26,gravel)
  oval(-22328.8,-4919,8.365,4.58,-.09,{colour:'#80934c',height:.058,priority:5})
  // The side walk fits the narrow slot between the house and the
  // west garden boundary. No later parterre or service cloister.
  path([[-22339,-4913],[-22342,-4907],[-22342,-4884],[-22342,-4870],[-22337,-4863]],1.427)
  path([[-22342,-4890],[-22333,-4890]],1.286)
}
