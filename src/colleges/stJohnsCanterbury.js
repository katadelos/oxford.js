import {Color} from 'three'
import {ivy} from '../landscape/shoots.js'
import {cartouche,crown,headwear,mitre} from '../architecture/ornament/heraldry.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {face,pi,sides} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {facingDepth} from '../core/facade.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {archPath,section,quarterRoll} from '../architecture/profiles.js'
import {profile} from '../architecture/geometry/moulding.js'
import {cap,samples} from '../architecture/geometry/surfaces.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {battlement,gothicOrder} from '../architecture/gothic/orders.js'
import {vault} from '../architecture/gothic/vaults.js'
import {column} from '../architecture/classical/orders.js'
import {pediment,entablature} from '../architecture/classical/portico.js'
import {carving,rosette,festoon,leaf} from '../architecture/ornament/relief.js'
import {stoneVolute} from '../architecture/ornament/scrollwork.js'
import {portraitBust,drapedStatue,posedStatue} from '../architecture/ornament/figureRelief.js'
import {arms,boss,carvedFace} from '../architecture/ornament/sculpture.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'

const source="OHC POX0119103 (1890–1900), POX0064491, POX0108358, POX0096722 (1845 Almanack). UK-2014-Oxford-St John's College 01a, St John's College quad 2, St John's Front Quad, view to NE (Commons). SJC College Buildings 15th–17th centuries and Library Early Morning. Historic England 1183654."
const ash='#cdb890',trim='#e2cea9',edge='#ad946e',marble='#a29987'
const wall=material('ashlar',ash),stone=new Color(ash),cream=new Color(trim)
const bed=8.85,axis=8.9,span=33.8,centre=3.72,pitch=(span/2-centre)/5
// One setting out for the footings, paved recesses and the two walks.
export const cloister={axis,span,centre,pitch,west:51.4,east:87.25,post:1.218}
const drip=profile(-.018,-.084).projection(.107).astragal(.019).fillet(.026)
  .ovolo(.052,.043).projection(.03).fillet(.047).weather(.145,.043).points
const roll=drip.map(([z,u])=>[u,z])
const frame=[[-.011,-.016],[.02,.066],[.043,.072],[.078,.038],[.101,.078],[.128,.078],[.145,-.018]]
function drawLine(f,points,shape=roll){
  const draw=mouldings(f,680)
  section(points,shape,(...q)=>draw(cream,...q))
}
function arch(f,x,spring,r,rise,top,w,depth){
  const curve=archPath(x,spring,r,rise,false,16)
  const path=[...curve,[x+w/2,spring],[x+w/2,top],[x-w/2,top],[x-w/2,spring]]
  const trace=stoneTrace(mouldings(f,1300))
  trace.plane(stone,0,path)
  trace.bevel(stone,path,0,path,-depth)
  trace.plane(stone,-depth,path)
  drawLine(f,curve,frame)
}

// On the east walk Charles looks along the passage to Henrietta Maria.
// The shell behind each bronze opens like a fan into a double order.
function royal(f,east){
  f.part('frontispiece',{kind:'relief',x:0,y:6.37,width:7.44,height:12.74,projection:1.1})
  f.box(0,9.672,-.184,7.404,1.739,.41,wall)
  for(const k of sides){
    const x=k*2.51
    f.box(x,5.86,.115,2.02,9.65,.286,wall)
    for(const [y,h,z,w] of [[-.6,1.49,.94,1.23],[4.68,1.33,.88,1.38],[6.01,1.13,.75,1.02]]){
      f.box(x,y+h/2,z/2,w,h,z,wall)
      entablature(f,{width:w+.062,path:[[x-w/2,y+h-.202,0],[x+w/2,y+h-.202,0]],
        height:.202,depth:z,colour:trim})
    }
    f.obstacle(x,.47,1.23,.94,0)
    festoon(f,{x,y:.688,z:.951,width:.93,drop:.227,size:.87,colour:trim})
    boss(f,{x,y:5.317,z:.883,size:.914,mask:true,colour:trim})
    for(const j of sides)leaf(f,{x:x+j*.246,y:6.21,z:.761,size:.614,angle:j*.23,colour:trim})
    for(const [y,h,r,z,order] of [[.89,3.12,.19,.624,'doric'],[7.14,2.9,.166,.501,'ionic']])
      column(f,{x,z,y,height:h,radius:r,pair:.53,order,flutes:order==='ionic'?22:0,colour:order==='doric'?marble:ash,trim})
  }
  entablature(f,{width:7.44,y:4.01,depth:.844,height:.67,colour:trim,dentils:.178})
  entablature(f,{width:7.44,y:10.04,depth:.758,height:.59,colour:trim,modillions:.348})
  pediment(f,{y:10.63,z:.714,width:6.12,rise:1.606,depth:.74,round:true,colour:trim,stonework:ash})
  // Retain the quartering and mitred silhouette. Devices within the
  // individual quarters are indistinct on the period photograph.
  cartouche(f,{x:0,y:11.511,z:.79,size:1.28,colour:trim,division:'quarterly',
    field:[trim,ash],charges:[{kind:'pale',width:.039},{kind:'fess',width:.039}]})
  crown(carving(f,{x:0,y:12.524,z:.798,size:.421,colour:trim}),{arches:true})
  cartouche(f,{x:0,y:5.427,z:.274,size:.996,colour:trim,crest:mitre})
  for(const k of sides){
    festoon(f,{x:k*1.041,y:11.686,z:.722,width:.772,drop:.441,colour:trim})
    for(let i=0;i<3;i++)carvedFace(carving(f,{x:k*(.926+i*.791),y:10.343,z:.786,size:.318,colour:trim}))
  }
  for(const k of sides){
    leaf(f,{x:k*1.49,y:10.76,z:.69,size:.685,angle:-k*.61,colour:trim})
    column(f,{x:k*.867,y:6.81,z:.42,height:2.46,radius:.104,order:'ionic',colour:ash,trim})
    f.box(k*.86,6.484,.39,.32,.652,.78,wall)
  }
  const niche=[[-.671,6.782],...archPath(0,8.451,.671,.662,false,20),[.671,6.782]]
  stoneTrace(mouldings(f,840)).plane(new Color('#75664d'),.042,niche)
  drawLine(face(f,0,.154),niche,frame)
  const draw=mouldings(f,540)
  for(let j=0;j<21;j++){
    const a=i=>[.65*Math.cos(i*pi/21),8.451+.65*Math.sin(i*pi/21),.202]
    const lip=a(j+.5)
    lip[2]=.27
    for(const i of [j,j+1])draw(j%2?cream:stone,[0,8.451,.06],a(i),lip)
  }
  f.box(0,6.584,.375,1.458,.452,.713,wall)
  entablature(f,{width:2.254,y:6.49,depth:.797,height:.32,colour:trim})
  pediment(f,{width:2.123,y:9.28,z:.674,depth:.681,rise:.443,colour:trim,stonework:ash})
  const statue=east?posedStatue:drapedStatue
  const bronze='#394942'
  const sitter=statue(f,{x:0,y:6.81,z:.447,height:2.071,lady:!east,bow:.096,colour:bronze,step:.14,twist:-.12,
    dress:east?armour:undefined,
    hands:east?[[-.296,1.119,.21],[.239,.963,.189]]:[[.013,1.018,.208],[-.099,1.18,.197]]})
  if(east){
    headwear(f,sitter,g=>crown(g,{arches:true}),{size:.238,colour:bronze})
    ironBar(f,[sitter.hands[0],[-.194,6.841,.573]],{colour:bronze,width:.038,depth:.044})
  }
  // The hanging light is set out from the keystone below Laud's arms.
  const iron='#443d34'
  ironBar(f,[[0,3.89,.023],[0,3.89,.441],[0,3.658,.441]],{colour:iron,up:[1,0,0]})
  f.cyl(0,3.417,.441,.18,.114,.296,{gas:'#f6e6c6'},4,0,0,pi/4)
  f.cyl(0,3.617,.441,.04,.217,.112,iron,4,0,0,pi/4)
  f.cyl(0,3.243,.441,.137,.119,.053,iron,4,0,0,pi/4)
  for(const j of sides)for(const k of sides)
    ironBar(f,[[j*.085,3.239,.441+k*.085],[j*.131,3.584,.441+k*.131]],{colour:iron,width:.018,depth:.018})
}

// Charles stands with one boot advanced beneath the breastplate.
function armour({joint,loft}){
  joint(0,.94)
  for(const k of sides){
    const boot=k<0?.064:-.037
    loft([[0,.075,.124,boot+.043],[.056,.072,.132,boot+.044],[.141,.054,.065,boot],[.298,.074,.081,boot],
      [.442,.066,.077,boot],[.491,.079,.102,boot],[.537,.072,.093,boot],[.763,.105,.107],[.878,.106,.107]]
      .map(([y,a,b,d])=>[y,a,b,d??0,k*(.13-.037*y)]),'white',26)
  }
  loft([[.66,.22,.148],[.697,.22,.149],[.874,.158,.131],[.915,.173,.138],
    [1,.152,.129],[1.209,.193,.169,.018],[1.353,.222,.146],[1.407,.147,.094],[1.438,.078,.078]],'white',42)
  loft([[.973,.17,.143],[1.033,.172,.153],[1.106,.17,.148]],'white',44,
    p=>{p[1]+=.096*p[0]})
  loft([[1.369,.096,.097],[1.398,.142,.123],[1.427,.073,.076]],'white',19)

}

// The upper label is a single stepped course, carried down between
// adjacent lights. Its low horizontal stretch meets the next jamb.
function hoods(f,xs,y,r=.86){
  const path=[[-f.w/2,y]]
  for(const x of xs)path.push([x-r,y],[x-r,y+.403],[x+r,y+.403],[x+r,y])
  path.push([f.w/2,y])
  drawLine(f,path)
}
function parapet(f,count,mitres=[0,0],low=.596,high=1.28){
  f.moulding({y:bed,profile:drip,colour:trim,mitres})
  battlement(f,{from:[-f.w/2,bed],to:[f.w/2,bed],count,low,high,stone:ash,trim:edge})
}
function lights(order,f,id,x,y,w,h,n=2,bars=1){
  const step=w/n
  f.opening({id,x,y,width:w,height:h,kind:'square',rows:4,lights:n,bars,trim:wall,sill:wall})
  // Small segmental heads above the individual lights, flat transoms.
  order.repeat(f,x,y,0,['library',w,h,n],g=>{
    const trace=stoneTrace(mouldings(g,720))
    for(let i=0;i<n;i++){
      const u=step*(i+.5-n/2),r=step/2-.032
      const arc=archPath(u,h/2-.235,r,.183,false,8)
      const plate=[...arc,[u+r,h/2+.033],[u-r,h/2+.033]]
      trace.plane(cream,.007,plate)
      trace.bevel(stone,plate,.007,plate,-.111)
      drawLine(g,arc,[[0,-.089],[0,.015],[.032,.041],[.062,.041],[.09,.014]])
    }
  })
}

function gallery(order,f,east){
  const spring=2.445
  const xs=[]
  // Bletchingdon marble before the Portland stone renewals of 1905.
  for(const k of sides){
    const r=cloister.post,width=centre-r
    f.box(k*(r+width/2),spring/2-.38,-.313,width,spring+.76,.626,wall)
    f.obstacle(k*(r+width/2),-.252,width,.75,0)
    for(let j=0;j<=5;j++){
      const x=k*(centre+j*pitch)
      f.box(x,-.366,-.204,.697,.538,.679,wall)
      column(f,{x,z:-.204,radius:.204,order:'tuscan',y:-.097,height:spring+.097,colour:marble,trim})
      if(j>0&&j<5){
        f.obstacle(x,-.204,.563,.563,0)
        const inward=k*(east?-1:1)
        portraitBust(f,{x,y:3.568,z:.116,scale:1.046,lady:true,look:inward*(.46-j*.145),bow:.06*j,
          colour:trim,range:380})
        for(const s of sides)leaf(f,{x:x+s*.282,y:3.331,z:.044,angle:-s*.38,size:.456,colour:trim})
      }
      if(j===5)break
      const u=x+k*pitch/2
      xs.push(u)
      arch(f,u,spring,pitch/2-.118,1.212,4.07,pitch,.436)
      lights(order,f,'pair-'+k+'-'+j,u,5.711,1.203,1.825)
      boss(f,{x:u,y:3.816,z:.11,size:.233,colour:trim})
      for(const v of [x,u])carvedFace(carving(f,{x:v,y:7.921,z:.164,size:j===2&&v===u?.564:.358,colour:ash}))
      order.repeat(f,u,4.33,.207,['frieze'],g=>{
        for(let m=-2;m<=2;m++){
          rosette(g,{x:m*.481,size:.179,colour:trim})
          for(const s of sides)leaf(g,{x:m*.481+.073*s,y:-.06,size:.167,angle:-s*1.17,colour:trim})
        }
      })
    }
  }
  arch(f,0,spring,1.218,1.224,4.07,centre*2,.626)
  f.part('passage',{kind:'passage',x:0,y:1.836,width:2.436,height:3.672,depth:.626})
  entablature(f,{y:4.07,width:f.w,depth:.187,height:.558,colour:ash})
  hoods(f,xs.sort((a,b)=>a-b),6.385)
  f.moulding({y:7.926,profile:drip,colour:trim,mitres:[-1,-1]})
  parapet(f,25,[-1,-1])
  royal(f,east)
}

// POX0108358. A narrow cheek at either end of the four lights, then a
// second row of small arches below the transom. The pierced passage
// comes directly under the middle bay, with a shallower corbel there.
function oriel(f,id,x,central){
  const g=face(f,x,0),base=central?4.18:3.573,sill=4.922,top=7.957
  const plan=[[-1.731,0],[-1.122,.812],[1.122,.812],[1.731,0]]
  const ring=(y,d)=>plan.map(([u,z])=>[u+Math.sign(u)*(z?.5:1.25)*d,y,z?z+d:0])
  const sweep=profiledSupport(g,ring,780),draw=mouldings(g,780)
  f.part(id,{kind:'bay',x,y:(top+base)/2,width:3.462,height:top-base,projection:.812})
  for(const y of [base,sill,6.642,top])sweep(cream,drip.map(([d,h])=>[y+h,d]))
  sweep(stone,quarterRoll([base-(central?.169:.429),-.545],[base,0],7))
  cap(draw,stone,ring(base-(central?.169:.429),-.545))
  cap(draw,new Color(edge),ring(top+.073,0))
  for(let i=0;i<3;i++){
    const [a,b]=plan[i],[u,v]=plan[i+1],w=Math.hypot(a-u,b-v)
    const h=f.elevation(id+'-'+i,face(g,(a+u)/2,(b+v)/2,Math.atan2(b-v,u-a)),
      {width:w,base,top,skin:true})
    const n=i===1?4:1
    for(let j=0;j<n;j++){
      const q=(j+.5-n/2)*(w-.086)/n
      for(const [k,y,height] of [[0,5.81,1.53],[1,7.271,1.181]])
        h.opening({id:'casement-'+j+'-'+k,x:q,y,width:(w-.088)/n-.057,height,kind:'segmental',
          lights:1,rows:k?3:4,rise:.139,bars:0,sill:false})
    }
    if(!central)festoon(h,{x:0,y:4.506,z:.056,width:w*.804,drop:.332,colour:trim})
    else rosette(h,{y:4.559,z:.019,size:.429,colour:trim})

    boss(h,{y:8.071,z:.084,size:.427,mask:true,colour:trim})
  }
}
function garden(order,f){
  parapet(f,Math.round(f.w/1.41))
  f.moulding({y:8.012,profile:drip,colour:trim})
  for(const [i,x] of [-9.47,0,9.47].entries())oriel(f,'oriel-'+i,x,i===1)
  for(const k of sides){
    for(const x of [4.721,14.191])lights(order,f,'library-'+k+'-'+x,k*x,6.438,1.57,2.891,3)
    for(const x of [5.189,9.47,14.2])lights(order,f,'lower-'+k+'-'+x,k*x,1.996,1.313,1.725)
    ivy(f,[[k*3.06,3.67,.054,1.055,3.888],[k*6.48,4.23,.067,1.08,4.34],
      [k*12.379,3.021,.064,1.12,3.36],[k*13.07,6.832,.078,.742,1.56]])
  }
  pediment(f,{width:3.141,y:3.754,z:.312,depth:.341,rise:.501,colour:trim})
}

function pipe(f,x){
  downpipe(f,{path:[[x,9.32,.189],[x,8.69,.26],[x,4.69,.26],[x,4.23,.27],[x,.34,.27],[x,.21,.424]]})
}
function scrolledDoor(f,x,open=false){
  const g=face(f,x,0),y=open?3.816:2.952
  if(!open)f.door({id:'door-'+x,x,height:2.626,width:1.401,fanHeight:.073,kind:'boarded',paint:'#493129'})
  const w=open?1.39:.859
  entablature(g,{width:2*w+.51,y:y-.222,depth:.274,height:.25,colour:trim})
  for(const k of sides){
    g.box(k*w,-.303,.124,.394,.512,.391,wall)
    column(g,{x:k*w,z:.125,y:-.047,height:y-.195,radius:.115,order:'doric',trim,colour:ash,pilaster:true})
    const h=carving(g,{x:k*.34,y:y+.311,z:.256,size:.315,colour:trim})
    stoneVolute(h,k)
    drawLine(g,samples(12,t=>[k*(1.07-.968*t),y+.118+.685*t*t]))
  }
  boss(g,{y:y+.739,z:.269,size:.331,colour:trim})
}
function frontQuad(f){
  parapet(f,25,[0,0],1.3,2)
  f.moulding({y:4.631,profile:drip,colour:trim})
  f.moulding({y:.574,profile:drip,colour:edge,stopAt:[{x:6.0,width:3.117}]})
  for(const [i,x] of [-16.238,-13.53,-10.722,-7.926,-5.092,-2.388,.392,3.128,6,8.761,11.519,14.334,16.86].entries()){
    for(const k of [0,1]){
      if(!k&&i===8)continue
      if(!k&&(i===3||i===7||i===11)){scrolledDoor(f,x);continue}
      const h=k?2.267:2.203,y=k?6.544:2.44,w=i===8?1.65:1.275
      f.opening({id:'sash-'+k+'-'+i,x,y,width:w,height:h,kind:'sash',lights:i===8?4:3,rows:6})
      drawLine(f,[[-1,0],[-1,1],[1,1],[1,0]].map(([a,b])=>[x+a*(w/2+.138),y+h/2-.216+b*.39]))
    }
  }
  for(const x of [-11.968,-6.516,4.617,12.839])pipe(f,x)
  scrolledDoor(f,6,true)
  arms(f,{x:-2.388,y:9.796,z:.084,size:.74,colour:trim})
}

function model(f,id,width,depth){
  return building(f,{id:'st-johns/canterbury/'+id,width,depth,wall,eaves:bed,period:1898,source,
    inferred:'Bay depths, crest relief and busts, obscured apertures, service elevations, stacks and vault curve.'})
}

// The surveyed walk is a little deeper on the west. Keep the landings
// in the two end ranges at their original levels and leave both walks open.
function loggia(p,order,east){
  const k=east?-1:1,walk=east?3.05:3.6,depth=east?3.9:8.8
  const g=face(p,east?cloister.east:cloister.west,axis,k*pi/2),d=depth+walk
  const b=model(g,east?'east':'west',span,d)
  const f=b.elevation('front',g,{skin:true,base:4.07})
  const back=b.elevation('walk',face(g,0,-walk),{base:-1,top:4.07,skin:true,wall:material('ashlar','#af9671')})
  const width=east?span:35.8,offset=east?0:6
  const rear=b.elevation(east?'garden':'quad',face(g,offset,-d,pi),{width,base:-1,skin:true})
  const r=1.321,w=span/2-r
  for(const j of sides){
    const x=j*(r+w/2)
    g.box(x,1.495,-walk-depth/2,w,5.15,depth-2*facingDepth,wall)
    g.block(x,-walk-depth/2,w,depth)
  }
  g.box(0,(4.07+bed)/2,-d/2,span,bed-4.07,d-2*facingDepth,wall)
  g.box(0,4.019,-walk/2,span,.102,walk,trim)
  for(const [h,x] of [[back,0],[rear,offset]]){
    h.cut(x,1.585,2*r,4.97)
    h.part('threshold',{kind:'passage',x,y:1.85,width:2*r,height:3.7,depth})
    arch(h,x,2.398,1.219,1.234,4.07,2*r,.28)
    for(const j of sides)h.box(x+j*1.27,.81,-.142,.102,3.178,.284,wall)
    drawLine(h,[[x-1.218,-.51],...archPath(x,2.398,1.219,1.234,false,16),[x+1.218,-.51]],frame)
  }
  const bays=east?1:3
  for(let i=0;i<bays;i++)vault(face(g,0,-walk-(i+.5)*depth/bays),
    {style:'fan',width:2*r,depth:depth/bays,y:2.393,rise:1.629,ribWidth:.082,count:5,colour:ash,trim})
  gallery(order,f,east)
  if(east)garden(order,rear)
  else{
    frontQuad(rear)
    for(const [lo,hi] of [[-15,-8],[25.8,29]]){
      const length=hi-lo,cut=lo>0?facingDepth:0
      p.box(43.4+facingDepth/2,bed/2-.51,(lo+hi-cut)/2,8.8-facingDepth,bed+1.02,length-cut,wall)
      p.block(43.4,(lo+hi)/2,8.8,length)
    }
    const end=b.elevation('return',face(p,43.4,29),{width:8.8,base:-1,skin:true})
    for(const x of [-2.211,1.717])for(const j of [0,1])
      lights(order,end,'room-'+j+'-'+x,x,2.26+4.11*j,1.347,2.104)
    parapet(end,6)
    end.moulding({y:4.191,profile:drip,colour:trim})
  }
  for(const j of sides){
    back.door({id:'walk-'+j,x:j*14.792,width:1.176,height:2.459,kind:'boarded',paint:'#453325'})
    pediment(back,{x:j*14.792,y:2.76,z:.252,width:1.706,rise:.344,depth:.261,colour:trim})
  }
}

function flank(p,order,south){
  const k=south?-1:1,z=south?25.8:-8,d=south?9.2:7
  const g=face(p,71,z,south?pi:0),b=model(g,south?'south':'north',46.4,d)
  g.box(-k*facingDepth/2,bed/2-.55,-d/2,46.4-facingDepth,bed+1.1,d-2*facingDepth,wall)
  g.block(0,-d/2,46.4,d)
  const f=b.elevation('front',face(g,-k*1.675,0),{width:35.85,skin:true,base:-1})
  // Return the cut wall right up to the two galleries.
  for(const [x,w] of [[-21.4,3.6],[19.725,6.95]])g.box(k*x,bed/2-.55,-facingDepth/2,w,bed+1.1,facingDepth,wall)
  const xs=samples(south?10:9,t=>(t-.5)*32.49)
  for(const [j,x] of xs.entries()){
    lights(order,f,'study-'+j,x,5.757,1.287,1.861)
    if(j===1||j===5||j===xs.length-2)scrolledDoor(f,x)
    else lights(order,f,'lower-'+j,x,2.1,1.302,1.792)
  }
  hoods(f,xs,6.424)
  f.moulding({y:7.926,profile:drip,colour:trim,mitres:[-1,-1]})
  f.moulding({y:4.414,profile:drip,colour:trim})
  f.moulding({y:.567,profile:drip,colour:edge})
  for(const i of [2,6])pipe(f,(xs[i]+xs[i+1])/2)
  parapet(f,26,[-1,-1])
  const rear=b.elevation('rear',face(g,0,-d,pi),{skin:true,base:-1})
  for(let i=0;i<12;i++){
    const x=(i-5.5)*3.811
    if(south&&x< -11.07&&x> -21.6||!south&&x>20.7)continue
    for(const j of [0,1])lights(order,rear,'rear-'+j+'-'+i,x,2.24+j*3.826,1.49,2.066)
  }
  parapet(rear,32,south?[0,1]:[1,0])
  rear.moulding({y:4.191,profile:drip,colour:trim})
  const end=b.elevation('garden',face(p,94.2,z-k*d/2,pi/2),{width:d,base:-1,skin:true})
  parapet(end,south?6:5,south?[1,0]:[0,1])
  oriel(end,'oriel',0,false)
  lights(order,end,'chamber',0,1.956,1.424,1.784)
  for(const j of sides)ivy(end,[[j*2.47,3.567,.061,.726,3.867]])
  g.gable(k*23.102,bed,-d/2,.191,south?3.39:3.14,d,wall)
}

export function johnsCanterbury(p){
  const order=gothicOrder(p,{stone:ash,trim,edge})
  for(const far of [false,true]){
    loggia(p,order,far)
    flank(p,order,far)
  }
  const g=face(p,54.65,50.3),b=model(g,'wing',10.5,15.3)
  g.box(0,bed/2-.51,-7.65-facingDepth/2,10.5-2*facingDepth,bed+1.02,15.3-facingDepth,wall)
  g.block(0,-7.65,10.5,15.3)
  for(const k of [-1,0,1]){
    const f=b.elevation(k?k===1?'east':'west':'front',face(g,k*5.25,k?-7.65:0,k*pi/2),
      {width:k?15.3:10.5,base:-1,skin:true})
    for(let i=k?-1.5:-1;i<2;i++)for(const j of [0,1])lights(order,f,'wing-'+j+'-'+i,i*3.56,2.24+j*3.921,1.48,2.12)
    const mitres=[k===-1?0:1,k===1?0:1]
    parapet(f,k?11:7,mitres)
    f.moulding({y:4.454,profile:drip,colour:trim,mitres})
  }
  order.finish()
  const openings=[]
  for(const [x,z,n] of [[45.2,-5,3],[45.2,14,1],[45.2,22,3],[56,-11.5,2],[72,-11.5,3],[85,-11.5,2],[55,42,2]]){
    const mask=roofStack(p,{x,z,base:bed,shoulder:11.8,sill:12.51,top:13.512,width:n*.763,depth:.648,
      yaw:x<50?0:pi/2,flues:n,arcaded:true,pots:false,colour:stone})
    openings.push({...mask,upstand:.127})
  }
  // Terminate the returning roofs on the crossing ridges. The south
  // library continues past the west return over the short exposed flank.
  const wings=[[45.2,7,44,12.4,3.741,pi/2,4.063],[90.725,9.45,41.9,6.95,3.027,pi/2],
    [69.7,-11.5,49,7,3.14,0,[3.6,0]],[71,30.4,46.4,9.2,3.39,0,[4.61,0]],
    [54.65,40.35,19.9,10.5,3.335,pi/2]]
    .map(([x,z,width,depth,rise,yaw,hip])=>({x,y:bed,z,width,depth,rise,yaw,hip}))
  roofPlanes(p,{wings,openings,colour:'#655e53',thickness:.082})
  g.gable(0,bed,-.113,.226,3.335,10.5,wall,pi/2)
}
