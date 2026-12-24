import {Color} from 'three'
import {building} from '../architecture/building.js'
import {run,face,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {facingDepth as skin} from '../core/facade.js'
import {stoneLight} from '../architecture/stoneRange.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {openingContour,wallOpening,glassFaces,piercedOrder} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {hoodMould} from '../architecture/hood.js'
import {bearing,attach} from '../architecture/geometry/bearings.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {headwear,crown,mitre} from '../architecture/ornament/heraldry.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {rosette} from '../architecture/ornament/relief.js'
import {divide} from '../architecture/geometry/settingOut.js'
import {profile} from '../architecture/geometry/moulding.js'
import {loft} from '../architecture/geometry/surfaces.js'
import {roofFootprint,roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {roofOnPlan} from '../architecture/roofs/planRoof.js'
import {leadRoof} from '../architecture/roofs/leadRoof.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {parcel,surround,gravel,lawn} from '../landscape/cover.js'

// Oxford History, The High, All Souls College, 1834 engraving and 2026
// photograph. The two founders named in the 1791 directory stand either
// side of the chamber light. The smaller eastern gate belongs to No 32.
// Commons, Front Quad of All Souls College June 2023, Front Quadrangle,
// All Souls College, View of the South Quadrangle of All Souls College,
// Oxford: lawn, labels, projecting stair, five exposed chapel bays.
const ash='#bfa986',stone='#d4c19f',pale='#e1cfaf',shadow='#947e60',slate='#676462'
const wall=material('ashlar',ash),tint=new Color(stone),paint=new Color(ash)
const record={period:1901,wall,base:-1.32,
  source:'OS 25-inch, EA DSM. Oxford History, All Souls College (1834, 2026). Commons, Front Quad of All Souls College June 2023.',
  inferred:'Court and Catte opening axes, chimney sections, dormer spacing, carved dress and eastern room depth.'}
const depth=8.28,eaves=9.22,tower=15.46
const ledge=profile(-.01).projection(.159).fillet(.052).ovolo(.058,.064).fillet(.079).weather(.179,.071).points
const drip=profile(-.01).projection(.127).fillet(.057).cavetto(.076,.074).fillet(.061).weather(.151,.064).points

function light(f,id,x,y,w,h,n){
  stoneLight(f,id,x,y,w,h,n,0)
  hoodMould(f,{x,spring:y+h/2+.129,radius:w/2+.146,drop:.317,thickness:.105,colour:stone})
}
function chamber(f,id,x,base,head,width,count){
  registerWindow(f,{id,x,base,width,groups:[count],glass:'#50595a',
    rows:[{head,rise:.263,pointed:true,pitch:.172}],colours:{pale,bed:stone,deep:shadow}})
}
function battlements(f,width,y,count,bed=true){
  if(bed){
    f.box(0,y+.181,-.12,width,.47,.405,wall)
    f.box(0,y+.445,-.12,width,.091,.51,stone)
  }
  const step=width/(count-.5)
  for(const x of divide(-width/2+step/4,width/2-step/4,count-1)){
    f.box(x,y+.736,-.12,step/2,.511,.407,wall)
    f.box(x,y+1.027,-.12,step/2+.065,.113,.52,pale)
  }
}
function founder(f,k){
  const x=k*2.032,y=5.647
  f.part(k<0?'chichele':'henry-vi',{x,y:y+1.273,width:1.25,height:3.327,kind:'statue'})
  const cut=openingContour({width:1.09,sill:y,head:y+2.736,rise:.642,pointed:true})
  f.cut(x,y+1.31,1.41,3.02)
  const g=face(f,x,.074)
  wallOpening(g,{width:1.41,base:y-.2,top:y+2.82,depth:.219,
    layers:[{depth:0,cut},{depth:.197,cut}],front:tint,blindColour:new Color(shadow)})
  hoodMould(g,{spring:y+2.102,radius:.587,rise:.703,pointed:true,drop:2.09,colour:pale})
  f.box(x,y-.352,.227,1.036,.47,.618,stone)
  const cap=bearing({id:'niche-'+k,x,y,z:.245,width:1.35,depth:.822})
  f.box(x,cap.y-.094,cap.z,cap.width,.188,cap.depth,pale)
  const foot=attach(cap,{id:k<0?'chichele':'henry-vi',z:-.008,height:1.996,
    width:.656,depth:.508,yaw:-k*.113,inset:.035})
  const archbishop=k<0
  const statue=drapedStatue(f,{...foot,colour:pale,range:440,
    look:-k*.115,bow:archbishop?.09:.043,twist:-k*.143,step:k*.051,shift:k*.029,
    cope:archbishop?1.213:.864,folds:archbishop?10:8,
    hands:archbishop?[[-.188,1.038,.196],[.136,1.288,.243]]:[[-.118,1.171,.225],[.179,.932,.167]]})
  headwear(f,statue,archbishop?mitre:crown,{colour:pale,range:440})
  for(const j of sides){
    g.box(j*.618,y+1.357,.16,.133,2.803,.277,pale)
    g.cyl(j*.618,y+3.048,.16,.016,.136,.666,pale,6)
  }
  for(const [h,r,R] of [[2.57,.73,.59],[2.708,.634,.734],[2.865,.715,.669]])
    g.cyl(0,y+h,.151,R,r,.157,stone,8)
  g.cyl(0,y+3.264,.145,.115,.648,.665,pale,8)
}
function gate(f){
  const w=f.w,b=building(f,{...record,id:'all-souls/high-gate',width:w,depth,eaves:tower})
  const radius=1.57,spring=2.96,rise=1.12,base=4.662
  b.part('passage',{kind:'passage',x:0,y:(spring+rise)/2,width:2*radius,height:spring+rise,spring,rise})
  const arris=d=>openingContour({width:2*(radius+d),sill:-1.32,head:spring+rise+d,rise:rise+d,pointed:true})
  const mould=[[0,.327],[.082,.252],[.128,.252],[.189,.143],[.249,.143],[.318,0]]
  const layers=[...mould,...mould.slice().reverse().map(([z,d])=>[depth-z,d])]
  wallOpening(f,{width:w,base:-1.32,top:base,depth,layers:layers.map(([z,d])=>({depth:z,cut:arris(d)})),
    front:paint,back:paint,lining:tint})
  for(const k of sides){
    f.block(k*(w/2+radius)/2,-depth/2,w/2-radius,depth)
    // Open oak leaves against the jambs, clear of the through line.
    const leaf=face(f,k*(radius-.069),-1.235,-k*pi/2)
    leaf.box(0,1.447,0,1.556,3.098,.087,'#543726')
    for(const x of divide(-.709,.709,9))leaf.box(x,1.46,.054,.121,3.072,.031,'#63422b')
    for(const y of [.351,1.486,2.69])leaf.box(0,y,.081,1.553,.071,.036,'#433937')
  }
  for(const z of [-.429,-depth/2,-depth+.429])
    hoodMould(face(f,0,z),{spring,radius:radius+.022,rise,pointed:true,drop:spring+.18,colour:stone})
  f.box(0,(base+tower)/2,-depth/2,w-2*skin,tower-base,depth-2*skin,wall)
  for(let i=0;i<4;i++){
    const front=i===0,rear=i===2,width=i%2?depth-2*skin:w
    const frame=face(f,i%2?(i===1?1:-1)*w/2:0,i%2?-depth/2:rear?-depth:0,i*pi/2)
    const a=b.elevation(['street','east','court','west'][i],frame,{width,base,skin:true})
    if(front||rear){
      hoodMould(a,{spring,radius:radius+.411,rise:rise+.416,pointed:true,drop:spring+.23,colour:pale})
      hoodMould(a,{spring:4.573,radius:2.071,drop:1.618,colour:stone})
      for(const k of sides){
        shield(a,{x:k*1.673,y:4.128,z:.044,size:.382,colour:pale})
        if(front)founder(a,k)
      }
      chamber(a,'chamber',0,5.597,8.033,1.708,2)
      if(rear)chamber(a,'upper',0,10.97,13.735,2.617,3)
      else{
        for(const k of sides)for(const y of [10.117,13.124])light(a,'lancet-'+k+'-'+y,k*1.808,y,.566,1.776,1)
        chamber(a,'upper',0,10.592,13.538,1.393,2)
      }
      for(const y of [9.022,11.719])a.moulding({y,profile:drip,colour:stone})
    }
    a.moulding({y:tower-.284,profile:ledge,colour:pale,from:-(i%2?depth:w)/2,to:(i%2?depth:w)/2,mitres:[1,1]})
    battlements(a,width,tower,i%2?6:5)
    for(const x of divide(-width/2+.319,width/2-.319,4))rosette(a,{x,y:tower-.324,z:.174,size:.269,colour:stone})
  }
  for(const k of sides){
    f.cyl(k*(w/2-.218),10.124,.028,.317,.317,10.926,stone,8)
    for(const y of [9.112,12.238,15.372])f.cyl(k*(w/2-.218),y,.028,.381,.389,.168,pale,8)
  }
  leadRoof(f,{support:roofFootprint({z:-depth/2,width:w,depth}),y:tower+.012,
    edges:Array(4).fill({depth:.325,gutter:.236}),rolls:{across:0}})
  f.cyl(-1.143,tower+2.037,-2.149,.032,.056,4.26,'#d8c7ac',8)
}

export function allSoulsFront(ground){
  const high=run(642.89,236.46,690.57,225.95)
  const centre=14.76-high.w/2
  const g=face(high,centre,0)
  g.w=6.66
  const origin=face(high,-high.w/2,0)
  gate(g)
  for(const [left,right] of [[0,11.43],[18.09,high.w]]){
    const s=face(high,(left+right-high.w)/2,0)
    s.w=right-left
    highHouse(s,left===0,origin)
  }
  rooms(origin,true)
  rooms(origin,false)
  paving(origin)
}

// Three-light middle face and narrow canted returns. The cill and head
// turn on the same planes as the rebate, over a spreading stone corbel.
function oriel(model,f,x,id){
  const g=face(f,x,0),base=5.069,top=7.982
  const plan=[[-1.322,0],[-.926,.784],[.926,.784],[1.322,0]]
  const bay=facetedBay(model,g,{id,plan,front:1,base,top,wall})
  for(const [i,s] of bay.leaves.entries())chamber(s,'light',0,base+.176,top-.193,i===1?1.74:.674,i===1?3:1)
  const corbel=[[3.368,.419],[3.719,.655],[3.772,.716],[3.864,.719],[3.899,.673],[4.044,.826],
    [4.101,.899],[4.19,.917],[4.267,1],[4.334,1],[4.391,.962],[4.992,.962],[5.069,1]]
  loft(g,tint,corbel.map(([y,t])=>plan.map(([x,z])=>[x*t,y,z*t])),{smooth:false,caps:true})
  for(const y of [base-.066,top-.166])bay.band(y,tint,drip)
  for(const k of sides)g.box(k*.92,6.516,.779,.107,2.767,.162,pale)
  battlements(face(g,0,.868),1.963,top,4)
}

function courses(f,h,around=[]){
  for(const y of [.731,4.144,h-.274])f.moulding({y,profile:y<2?drip:ledge,colour:stone,
    stopAt:around,returns:[.036,.036]})
}

// The slopes of each cross-gable and its parent meet on
// a shared valley. Small dormers use the same pitch to cut the slate.
function roof(f,group,h,d,rise,{gables=[],dormers=[],stacks=[],skew=0,outlets}){
  const plan=roofFootprint({width:f.w,depth:d,z:-d/2})
  plan[3][0]-=skew
  const gable={pitch:Infinity,close:false}
  // Keep the ridge on the same surveyed line where the rear channel
  // shortens the pitch. Its coping carries the individual merlons.
  const rear=outlets?{depth:.312,gutter:.261,eaves:h+.131,parapet:.347,
    pitch:(rise-.131)/(d/2-.312-.261),stone,outlets}:{}
  const wings=[],openings=[]
  for(const [x,w] of gables){
    const g=face(f,x,.011)
    wings.push({x,z:-d/4,width:d/2+.167,depth:w,y:h,rise,yaw:pi/2})
    const cut=[[-w/2,h],[0,h+rise],[w/2,h]]
    const holes=sides.map(k=>openingContour({x:k*.317,width:.537,sill:h+.133,head:h+1.628,rise:.206,pointed:true}))
    piercedOrder(stoneTrace(mouldings(g,1600)),{cut,holes,depth:0,thickness:.142,
      colour:paint,glaze:stoneTrace(glassFaces(g,900))})
    hoodMould(g,{spring:h+1.782,radius:.768,drop:.299,colour:stone})
    for(const k of sides){
      g.beam(k*w/2,h+.059,.121,0,h+rise+.108,.121,.199,stone)
      g.cyl(k*.077,h+rise+.144,.119,.079,.121,.286,stone,6)
    }
  }
  for(const x of dormers)
    openings.push(dormer(f,{x,y:h,z:0,pitch:2*rise/d,opening:1.649,lift:1.424,rise:.865,colour:paint}))
  for(const x of stacks){
    const ridge=h+rise
    if(gables.length){
      // Paired octagonal shafts emerge separately from the weathering.
      const z=-d/2
      f.box(x,ridge-.459,z,1.181,1.291,.846,wall)
      f.box(x,ridge+.197,z,1.239,.143,.918,stone)
      for(const k of sides){
        const u=x+k*.284
        f.cyl(u,ridge+1.114,z,.303,.303,1.738,stone,8)
        for(const y of [.369,1.811,1.964])f.cyl(u,ridge+y,z,.339,.351,.116,pale,8)
        f.cyl(u,ridge+2.051,z,.211,.227,.111,'#554837',8)
        f.cyl(u,ridge+2.117,z,.154,.154,.032,'#29261f',8)
      }
      openings.push({plan:roofFootprint({x,z,width:1.181,depth:.846})})
    }else openings.push(roofStack(f,{x,z:-d/2,width:1.138,depth:.723,flues:2,base:h+.89,
      shoulder:ridge-.179,sill:ridge+.187,top:ridge+1.648,colour:paint}))
  }
  // Test the actual dormer and stack cuts on the pitch. A rectangular
  // bound would include the empty triangles either side of each ridge.
  if(f.solid)for(const [i,{plan}] of openings.entries()){
    const n=plan.length,ring=plan.map((_,j)=>j)
    const id=i<dormers.length?'dormer-'+i:'stack-'+(i-dormers.length)
    f.solid(id,{group,vertices:[h,h+rise].flatMap(y=>plan.map(([x,z])=>[x,y,z])),
      faces:[ring,ring.map(j=>j+n),...ring.map(j=>{
        const k=(j+1)%n
        return [j,k,k+n,j+n]
      })]})
  }
  roofOnPlan(f,{plan,y:h,pitch:2*rise/d,edges:[{},gable,rear,gable],
    wings,openings,clearance:.084,thickness:.132,colour:slate})
}

function highHouse(f,west,origin){
  const w=f.w,h=eaves
  const b=building(f,{...record,id:west?'all-souls/high-west':'all-souls/high-east',width:w,depth,eaves:h})
  f.box(0,(h+record.base)/2,-depth/2,w,h-record.base,depth-2*skin,wall)
  f.block(0,-depth/2,w,depth)
  const street=b.elevation('front',f,{skin:true})
  const rear=b.elevation('rear',face(f,0,-depth,pi),{skin:true})
  const bay=(west?3.37:1.871)-w/2
  const apertures=west?[[1.286,1],[5.396,1],[7.847,2],[10.268,1]]:
    [[4.626,1],[6.199,1],[8.875,2],[11.647,1],[14.27,2],[16.835,1],
      [19.616,2],[22.891,2],[25.951,2]]
  for(const [i,[x,n]] of apertures.entries())
    light(street,'lower-'+i,x-w/2,2.481,n===1?.58:1.314,1.741,n)
  const upper=west?[[5.565,1],[7.888,2],[10.199,2]]:
    [[4.507,2],[7.184,1],[9.822,2],[12.689,1],[15.372,2],[18.341,2],[21.415,2],[24.479,2],[27.468,1]]
  for(const [i,[x,n]] of upper.entries())light(street,'upper-'+i,x-w/2,6.491,n===1?.649:1.41,2.019,n)
  const bays=west?[bay]:[bay,w/2-1.464]
  for(const [i,x] of bays.entries())oriel(b,street,x,i?'wardens-oriel':'oriel')
  courses(street,h,bays.map((x,i)=>({x:x+(i?.081:0),width:i?2.808:2.646,y:5.369,height:4.14})))
  for(const [i,u] of divide(-w/2+1.603,w/2-1.603,west?2:8).entries()){
    if(!west&&u>-1.4&&u<5.8||west&&u>-.3)continue
    light(rear,'lower-'+i,u,2.304,1.382,1.821,2)
    light(rear,'upper-'+i,u,6.237,1.412,2.037,2)
  }
  courses(rear,h)
  const at=xs=>xs.map(x=>x-w/2)
  const gables=west?[[bay,6.672]]:[[10.343-w/2,6.08]]
  const dormers=at(west?[7.927,10.129]:[1.739,4.738,14.712,19.341,24.481,28.522])
  const stacks=at(west?[1.163,8.941]:[3.249,6.307,16.887,21.882,26.304])
  roof(f,west?'high-west':'high-east',h,depth,3.42,{gables,dormers,stacks,skew:west?1.086:0})
  for(const x of at(west?[6.664]:[5.562,17.374,26.873]))
    downpipe(face(street,x,.133),{path:[[0,h-.576,.159],[0,.38,.159],[0,.203,.317]]})
  const edges=[-w/2,...dormers.flatMap(x=>[x-.895,x+.895]),...gables.flatMap(([x,d])=>[x-d/2,x+d/2]),w/2].sort((a,b)=>a-b)
  for(let i=0;i<edges.length;i+=2){
    const a=edges[i],d=edges[i+1]-a
    if(d>.59)battlements(face(f,a+d/2,0),d,h,Math.max(2,Math.round(d/1.29)))
  }
  battlements(face(f,0,-depth,pi),w,h,Math.round(w/1.317))
  if(west)returnGable(b,span(origin,[-1.078,-8.219],[0,0]))
}

// All plan stations are relative to the Catte Street corner, parallel
// to the High. Set out each return on its own wall line. The Catte
// corner opens beyond a right angle. On the east the outside wall
// fixes the run, and the fifth chapel bay sets the inside face.
function span(origin,[x,z],[u,v]){
  const s=face(origin,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
  s.w=Math.hypot(u-x,v-z)
  return s
}

function returnGable(b,f){
  const w=f.w,h=eaves
  const g=b.elevation('catte-gable',f,{width:w,skin:true})
  f.box(0,(record.base+h)/2,-.727,w,h-record.base,1.154,wall)
  f.block(0,-.627,w,1.254)
  light(g,'ground',w/2-1.624,2.423,1.178,1.791,2)
  for(const [i,x] of [-2.456,-.774].entries())light(g,'upper-'+i,x,6.456,.635,1.828,1)
  courses(g,h)
  const tri=[[-w/2,h],[0,h+3.421],[w/2,h]]
  const holes=sides.map(k=>openingContour({x:k*.359,width:.585,sill:h+.393,head:h+1.946,rise:.195,pointed:true}))
  piercedOrder(stoneTrace(mouldings(g,1200)),{cut:tri,holes,depth:0,thickness:.144,colour:paint,
    glaze:stoneTrace(glassFaces(g,640))})
  hoodMould(g,{spring:h+2.101,radius:.827,drop:.367,colour:stone})
  for(const k of sides)g.beam(0,h+3.498,.027,k*w/2,h+.058,.027,.182,pale)
}

function stair(f,id,x){
  f.door({id,x,width:1.163,height:2.29,sill:.123,kind:'boarded',paint:'#57412e',trim:stone})
  hoodMould(f,{x,spring:2.671,radius:.883,drop:.493,colour:stone})
  const g=face(f,x,.052)
  g.box(0,.087,.172,1.647,.123,.532,stone)
  g.box(0,3.034,.141,.109,.332,.358,'#3e3932')
  g.box(0,2.966,.405,.192,.269,.192,material('glass','#c3b998'))
  for(const y of [2.822,3.094])g.box(0,y,.405,.26,.048,.26,'#3e3932')
  g.cyl(0,3.19,.405,.019,.198,.172,'#3e3932',4)
}

function rooms(origin,west){
  const f=west?span(origin,[-5.244,-39.76],[-1.078,-8.219]):
    span(origin,[34.96,-8.139],[33.149,-47.865])
  const d=west?6.53:6.114,h=west?8.61:8.85,rise=west?2.91:2.99,w=f.w
  const b=building(f,{...record,id:'all-souls/'+(west?'catte':'east-range'),width:w,depth:d,eaves:h})
  f.box(0,(h+record.base)/2,-d/2,w,h-record.base,d-2*skin,wall)
  f.block(0,-d/2,w,d)
  const outside=b.elevation(west?'catte':'outer',f,{skin:true})
  const court=b.elevation('court',face(f,0,-d,pi),{skin:true})
  const n=west?9:11
  for(const [i,x] of divide(-w/2+1.612,w/2-1.612,n-1).entries()){
    const door=west?[1,5].includes(i):[2,6,9].includes(i)
    if(!west||i!==n-1){
      if(door)stair(court,'stair-'+i,x)
      else light(court,'ground-'+i,x,2.276,1.336,1.698,2)
      light(court,'chamber-'+i,x,6.113,i%3===2?.696:1.524,1.892,i%3===2?1:2)
    }
    light(outside,'lower-'+i,x,2.203,i%4===1?.635:1.296,1.632,i%4===1?1:2)
    light(outside,'upper-'+i,x,6.116,1.493,1.904,2)
  }
  const gap=(w-3.224)/(n-1),post=(n===9?2.5:3.5)*gap+1.612
  const outlets=[-w/2+.446,-w/2+post,w/2-post,w/2-.446]
  for(const a of [outside,court]){
    courses(a,h)
    for(const x of outlets)
      downpipe(face(a,x,.116),{path:[[0,h-(a===court?.395:.616),.163],[0,.278,.163],[0,.143,.257]]})
  }
  battlements(face(f,0,-d,pi),w,h,Math.round(w/1.177),false)
  const dormers=divide(-w/2+2.413,w/2-2.413,west?7:9)
  roof(f,west?'catte':'east-range',h,d,rise,{dormers,outlets,stacks:dormers.slice(1).filter((_,i)=>i%2===0)
    .map(x=>x-(dormers[1]-dormers[0])/2)})
  for(const k of west?[-1]:sides)f.gable(k*(w/2-.093),h,-d/2,.187,rise,d,wall)
  if(west){
    // Fill the splay from the square end of the Catte rooms to the
    // straight back of the High range. Keep the court corner closed
    // down to the paving, and take the end of the ridge into the slate.
    const corner=[[0,-8.248],[5.43,-8.248],[5.39,-9.104]]
    loft(origin,paint,[record.base,h].map(y=>corner.map(([x,z])=>[x,y,z])),
      {caps:true,smooth:false,range:1200})
    origin.footprintPolygon(corner)
    origin.obstacle(4.21,-8.622,2.37,.741)
    const end=w/2,apex=h+rise
    const valley=(y,z)=>{
      const target=-depth+Math.max(0,y-eaves)*depth/(2*3.42)
      return [end+Math.max(.016,(target-f.point(end,z)[1])/Math.sin(origin.yaw-f.yaw)),y,z]
    }
    roofPlanes(f,{faces:sides.map(k=>[[end,h,(k-1)*d/2],[end,apex,-d/2],
      valley(apex,-d/2),valley(h,(k-1)*d/2)]),colour:slate,thickness:.1})
    // At the foot of the ante-chapel the last stair projects on to
    // the walk. Keep the upper opening directly above its arched door.
    const x=w/2-1.619
    const g=face(court,x,1.137)
    const cut=openingContour({width:1.392,sill:.128,head:2.851,rise:.557,pointed:true})
    wallOpening(g,{width:3.028,top:4.236,base:-.581,depth:1.173,front:paint,
      layers:[{depth:0,cut},{depth:.177,cut}],blindColour:new Color('#493326')})
    hoodMould(g,{spring:3.068,radius:.867,drop:.518,colour:stone})
    g.box(0,.062,.181,1.672,.144,.579,stone)
    g.box(0,4.208,-.56,3.162,.197,1.408,stone)
    g.box(0,6.494,-.646,3.028,4.443,1.004,wall)
    const stairFront=b.elevation('stair-turret',g,{width:3.028,base:4.25,top:h,skin:true})
    light(stairFront,'lamp',0,6.113,.755,1.574,1)
    battlements(g,3.028,h,3)
    g.box(0,h,-.624,3.026,.178,1.219,slate)
    g.block(0,-.532,3.028,1.194)
  }
}

// The O.S. court is skewed relative to the High. The lawn leaves
// paved walks around all four ranges and a narrow transverse path.
function paving(origin){
  const plan=points=>points.map(p=>origin.survey(...p))
  parcel(plan([[4.9,-7.95],[29.5,-7.95],[27.57,-47.64],[1.07,-45.49]]),surround)
  parcel(plan([[13.16,.16],[16.36,.16],[16.36,-8.46],[13.16,-8.46]]),gravel)
  parcel(plan([[7.369,-10.997],[26.021,-10.997],[24.616,-44.148],[3.917,-42.719]]),lawn)
  parcel(plan([[4.483,-36.672],[24.97,-37.844],[24.97,-38.537],[4.392,-37.41]]),gravel)
}
