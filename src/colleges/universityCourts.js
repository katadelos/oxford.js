import {Color} from 'three'
import {stoneBalustrade} from '../architecture/balustrade.js'
import {hoodMould} from '../architecture/hood.js'
import {dormer,roofStack} from '../architecture/roofs/assembly.js'
import {crossGable,gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {run,face,pi,sides,ash,lead,trim,stone,gradedSill} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {projection,stoneLight,streetRange} from '../architecture/stoneRange.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {section,archPath} from '../architecture/profiles.js'
import {profile} from '../architecture/geometry/moulding.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {vault} from '../architecture/gothic/vaults.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {ivy} from '../landscape/shoots.js'
import {light as paired} from './universityStreet.js'

const wall=material('ashlar',ash),cover=material('lead',lead),dress=new Color(trim),honey=new Color(ash)
const drip=profile(-.014,-.085).projection(.094).ovolo(.081,.06).fillet(.061).weather(.18,.06).points
const roll=[[0,-.04],[0,.057],[.029,.113],[.069,.148],[.101,.144],[.134,.071],[.148,-.08]]
const source='OS 25-inch east sheet. W. Carr, University College (1902), pp.142, 144 and 170. Geograph 8153276, 8154119, 8154132. Commons Univ. Coll. Front Quad W. Range.'
const record=(id,inferred)=>({id:'university-college/'+id,period:1900,wall,source,inferred})

// The cornice rises in short steps above the pairs. Carry the drip
// across the intervening panels, including those below a chimney.
function label(f,axes,y,half){
  const draw=mouldings(f,450),path=[[-f.w/2,y]]
  for(const x of axes)path.push([x-half,y],[x-half,y+.32],[x+half,y+.32],[x+half,y])
  path.push([f.w/2,y])
  section(path,roll,draw.bind(null,dress))
}

function scroll(f,x,i,step){
  const g=face(f,x,0),draw=mouldings(g,700),trace=stoneTrace(draw)
  const u=Math.min(1.31,step*.435)
  const edge=[[u,9.98],[u,10.18],[u*.96,10.39],[u*.85,10.62],[u*.61,10.87],
    [u*.44,11.05],[u*.33,11.25],[u*.25,11.52]]
  const path=[...edge.map(([a,y])=>[-a,y]),...edge.slice().reverse()]
  const outline=[[-u,9.42],...path,[u,9.42]]
  trace.plane(honey,0,outline)
  trace.bevel(honey,outline,0,outline,-.32)
  section(path,roll,draw.bind(null,dress))
  const crown=archPath(0,11.6,.356,.316,false,10)
  trace.plane(honey,0,crown)
  trace.bevel(honey,crown,0,crown,-.304)
  section(crown,roll,draw.bind(null,dress))
  g.box(0,11.56,-.054,.99,.14,.504,trim)
  g.cyl(0,11.743,.028,.115,.115,.081,stone,16,0,pi/2)
  // Short cross pitches meet the long lead roof behind the scroll.
  for(const k of sides)g.box(k*u*.5,10.083,-1.21,Math.hypot(u,1.42),.103,2.04,
    cover,0,-k*Math.atan2(1.42,u))
  f.part('scroll-'+i,{kind:'gable',x,y:10.73,width:u*2,height:2.62})
}

function entry(f,x,id){
  const sill=gradedSill(f,x,1.32)
  f.door({id,x,sill,width:1.26,height:2.35,paint:'#423630',kind:'boarded',trim})
  const g=face(f,x,0),draw=mouldings(g)
  const path=[[-.73,sill],[-.73,2.58],[.73,2.58],[.73,sill]]
  section(path,roll,draw.bind(null,dress))
  g.box(0,2.913,.064,1.27,.49,.18,wall)
  shield(g,{y:2.92,z:.17,size:.389,colour:'#943c30',charge:p=>{
    for(const [a,b] of [[-.23,.226],[.23,.226],[0,-.184]])
      p.child(a,b,.012,.126).oval(0,0,.04,.91,.83,.39)
  }})
  g.box(0,sill-.062,.192,1.67,.132,.546,stone)
}

// An open entry has no continuous backing or collision across its width.
// Both mouths of the walk use the same spring and clear opening.
function passage(f,x,depth){
  const g=face(f,x,0)
  f.cut(x,1.05,2.46,4.1)
  f.part('walk',{kind:'passage',x,y:1.36,width:1.82,height:2.72,depth,spring:2.21,rise:.51})
  const layers=[[0,2.1],[.084,1.98],[.131,1.98],[.206,1.82],[.36,1.82]].map(([d,w])=>
    ({depth:d,cut:openingContour({width:w,sill:-1,head:2.72+(w-1.82)/2,rise:.51})}))
  wallOpening(g,{width:2.46,base:-1,top:3.1,depth:.36,layers,front:honey,back:honey,lining:dress})
  for(const k of sides){
    g.box(k*1.071,.61,-depth/4-.18,.322,3.22,depth/2-.36,wall)
    g.box(k*1.097,2.202,.049,.325,.136,.302,trim)
  }
  hoodMould(g,{spring:2.21,radius:1.088,rise:.693,drop:.25,thickness:.114,colour:trim})
  g.box(0,3.057,.016,2.54,.137,.32,trim)
}

function court(name,from,to,d,n,doors,walk,stacks){
  const s=run(...from,...to),w=s.w,step=w/n,h=9.43
  const centre=name==='great-return',west=name==='west-return',lane=name==='east-return'
  const b=building(s,{...record(name,'Chimney depths, sleeping rooms, stair shields and exact passage sections.'),
    width:w,depth:d,eaves:h,roof:{rise:2.964,cover}})
  const x=i=>(i+.5-n/2)*step,u=x(walk)
  const offset=centre?3.05:0
  const rear=face(s,offset/2,-d,pi)
  const front=b.elevation('front',s,{base:-1,skin:true})
  const back=b.elevation('rear',rear,{width:w-offset,base:-1,skin:true})
  // The north-east corner is taken by the deeper Radcliffe street range.
  function mass(a,z,width,depth){
    const centre=a+width/2
    s.box(centre,4.215,z-depth/2,width,10.43,depth-.32,wall)
    s.block(centre,z-depth/2,width,depth)
  }
  if(offset){
    mass(-w/2,0,offset,4.64)
    s.box(-w/2+offset/2,4.215,-4.56,offset,10.43,.16,wall)
    s.box(-w/2+offset,4.215,-6.1,.15,10.43,3,wall)
  }
  if(walk!=null){
    mass(-w/2+offset,0,u-1.23+w/2-offset,d)
    mass(u+1.23,0,w/2-u-1.23,d)
    s.box(u,6.083,-d/2,2.46,6.694,d-.32,wall)
    for(const k of sides)s.block(u+k*1.07,-d/2,.32,d)
    vault(face(s,u,-d/2),{style:'barrel',width:1.82,depth:d-.68,y:2.21,rise:.51,colour:ash})
    passage(front,u,d)
    passage(back,offset/2-u,d)
  }else mass(-w/2,0,w,d)
  const openings=stacks.map(i=>roofStack(s,{x:x(i),z:-d/2,width:1.32,depth:.87,flues:3,
    base:9.18,shoulder:11.01,sill:12.32,top:13.93,pots:false}))
  roofPlanes(s,{wings:[{width:w,depth:d,z:-d/2,y:h,rise:2.964}],openings,colour:cover,thickness:.09})
  for(const [j,f] of [front,back].entries()){
    const axes=[],heads=[]
    const positions=Array.from({length:n},(_,i)=>[i,j?offset/2-x(i):x(i)])
    for(const [i,a] of j?positions.reverse():positions){
      if(Math.abs(a)>f.w/2-1.18)continue
      const blind=j&&centre&&stacks.includes(i)
      const stair=(!j&&doors.includes(i))||(j&&west&&i===5)
      if(!blind){
        axes.push(a)
        if(i!==walk){
          if(stair)entry(f,a,'stair-'+i)
          else if(j&&west&&i<5)paired(f,'garden-'+i,a,1.76,1.58,3.03)
          else paired(f,'lower-'+i,a,2.205,1.64,2.14)
        }
        paired(f,'upper-'+i,a,5.56,1.64,2.14)
        if(!(lane&&j)){
          const p=projection(b,(j?'back-':'front-')+i,face(f,a,.219),
            {width:1.89,base:7.54,top:10.035,depth:.219,wall})
          paired(p,'attic',0,8.942,1.63,2.06)
          scroll(f,a,i,step)
          heads.push(a)
        }
      }
      if(blind)f.box(a,9.81,-.23,1.49,1.08,.55,wall)
    }
    label(f,axes,3.062,1.023)
    label(f,axes,6.416,1.023)
    if(heads.length)label(f,heads,9.882,1.027)
    for(const y of [.76,3.77,7.42])f.moulding({y,profile:drip,colour:trim,stopAt:walk==null?[]:['walk']})
    f.moulding({y:.145,profile:[[-.022,-.57],[.104,-.57],[.104,.57],[-.022,.57]],colour:stone,stopAt:walk==null?[]:['walk']})
    for(const a of [-.306,.306]){
      const v=Math.round(n*(.5+a))*step-w/2
      if(Math.abs(v)>f.w/2-.33)continue
      downpipe(f,{path:[[v,10.31,.31],[v,9.59,.31],[v,9.27,.242],[v,.29,.242],[v,.12,.38]]})
    }
  }
  if(centre||lane){
    const q=lane?front:back
    ivy(q,[[-.33*q.w,1.93,.19,.36,1.62],[-.27*q.w,3.36,.213,2.65,.54],
      [.31*q.w,1.87,.22,.32,1.55],[.27*q.w,3.61,.22,2.26,.39]])
  }
  if(lane){
    const end=b.elevation('south',face(s,w/2,-d/2,pi/2),{width:d,top:12.43})
    gableFace(end,{width:d,base:h,eaves:h,rise:2.964,wall})
    for(const k of sides)end.beam(k*d/2,h,.046,0,12.39,.046,.193,trim)
    stoneLight(end,'loft',0,10.24,1.33,1.48,2)
  }
}

export function universityCourts(){
  masters()
  kitchen()
  court('west-return',[716.64,284.558],[715.24,254.436],8.35,10,[1,4,7],9,[1,4,7])
  court('east-return',[781.68,255.77],[779.11,280.2],6.37,10,[0,6],null,[2,5,8])
  court('great-return',[744.84,253.26],[746.55,283.71],7.84,10,[2,7],5,[2,5,8])
}

// Bodley and Garner, 1877–79. The garden has two different bays, one
// with a balcony under a carved gable, the other with a bowed hood.
// Univ, College Buildings: Master's Lodgings, photographs 1 and 2.
// Logic Lane, Google Street View Aug 2024, 786.24/307.18.
function masters(){
  const slate=material('slate','#635e56')
  const {front:f,rear,ends}=streetRange({
    ...record('garden','Rear window spacing, gable depths, exact carvings, end lights and roof valleys.'),
    source:'OS 25-inch, Univ College Buildings: Master’s Lodgings, garden and gable photographs. Logic Lane Aug 2024.',
    from:[772.39,291.87],to:[769.38,317.52],depth:11.34,eaves:7.84,gableEnds:sides,
    roof:{rise:4.71,cover:slate}})
  const axes=[-10.24,-5.4,-.43,4.92,10.19]
  for(const [i,x] of axes.entries()){
    const feature=i===1||i===3
    if(feature){
      f.bay({id:'bay-'+i,x,width:4.11,frontWidth:i===1?2.19:2.82,projection:1.24,
        base:-.82,top:7.79,lights:3,returnLights:1,joinery:'square',bars:1,rows:8,
        tiers:[{y:2.11,height:2.81},{y:5.76,height:2.69}],surround:wall,trim,courses:[.47,3.71,7.41]})
      f.block(x,.585,3.47,1.23)
    }else{
      for(const [j,y] of [2.13,5.74].entries())stoneLight(f,'garden-'+i+'-'+j,x,y,3.32,2.57,4,1)
    }
    const attic=crossGable(f,'attic-'+i,{x,width:4.49,eaves:8.47,rise:i===1?3.81:3.36,depth:5.51,
      wall,cover:slate,z:.12,base:7.81})
    stoneLight(attic,'casements',0,8.83,1.92,1.91,3,0)
    const peak=i===1?12.28:11.83
    attic.cyl(0,peak+.14,.03,.083,.14,.43,trim,8)
    attic.ball(0,peak+.411,.03,.121,.17,.121,trim)
    if(i===1){
      stoneBalustrade(attic,{stations:[-1.67,1.67],z:1.05,bed:()=>7.72,stone:wall,cap:trim,pierWidth:.236,collision:false})
      for(const k of sides){
        attic.box(k*1.67,8.66,.49,.14,.13,1.13,trim)
        attic.box(k*1.156,9.19,.104,.22,2.74,.25,trim)
        attic.cyl(k*1.156,10.63,.11,.074,.19,.485,trim,4)
      }
      hoodMould(attic,{spring:9.91,radius:.896,rise:.396,drop:.14})
      shield(attic,{y:10.93,z:.132,size:.73,colour:trim})
    }
    if(i===3){
      const path=archPath(0,7.74,1.57,.92,false,18)
      section(path,[[0,.06],[0,1.49],[.091,1.49],[.091,.06]],mouldings(attic).bind(null,new Color(lead)))
    }
    if(i<4)downpipe(f,{path:[[x+2.4,7.82,.31],[x+2.4,7.34,.25],[x+2.4,.213,.25]]})
  }
  for(const y of [.43,3.73,7.56])f.moulding({y,profile:drip,colour:trim})
  for(const [i,x] of [-9.88,-4.62,.16,5.23,10.14].entries()){
    if(i===3)rear.door({id:'lane-door',x,width:1.29,height:2.55,kind:'boarded'})
    else stoneLight(rear,'room-'+i,x,2.41,i===2?3.38:2.43,1.87,i===2?5:3,0)
    stoneLight(rear,'chamber-'+i,x,5.67,2.29,2.14,3)
    if(i===1||i===3)downpipe(rear,{path:[[x+1.87,7.81,.29],[x+1.87,7.51,.21],[x+1.87,.15,.21]]})
  }
  for(const k of sides){
    const g=ends[k]
    for(const x of [-2.61,2.61])for(const y of [2.16,5.67])
      stoneLight(g,'room-'+x+'-'+y,x,y,2.64,2.29,3)
    stoneLight(g,'loft',0,9.07,1.73,1.99,3,0)
    g.beam(0,12.65,.03,k*5.73,7.86,.03,.225,trim)
    g.beam(0,12.65,.03,-k*5.73,7.86,.03,.225,trim)
    roofStack(f,{x:k*8.21,z:-6.17,base:7.82,shoulder:9.15,sill:12.59,top:14.04,pots:false})
  }
}

// Carr, plate facing p.130, and Minn POX0143941: the former library
// seen over the Master's garden, with a steep roof and tall stacks.
function kitchen(){
  const slate=material('slate','#615c56'),eaves=7.26
  const {front,rear,ends}=streetRange({...record('annexe','Service side, stacks, dormer cheeks and stair door.'),
    source:'OS 25-inch, Carr 1902 facing p.130, Oxfordshire History Centre POX0143941.',
    from:[722.252,295.021],to:[721.256,321.991],depth:8.728,eaves,gableEnds:sides,
    roof:{rise:3.781,cover:slate}},undefined,(f,{width,depth,rise})=>{
    const openings=[]
    for(const k of sides){
      openings.push(roofStack(f,{x:k*9.91,z:-4.41,width:1.29,depth:.91,base:7.3,
        shoulder:8.7,sill:11.32,top:13.09,flues:2,pots:false}))
      const g=face(f,0,-depth,pi)
      const d=dormer(g,{x:k*3.87,z:-.96,y:eaves+.96*rise*2/depth,pitch:rise*2/depth,
        opening:1.56,lift:1.29,rise:.72})
      openings.push({...d,plan:d.plan.map(([x,z])=>[-x,-depth-z])})
    }
    roofPlanes(f,{wings:[{width,depth,y:eaves,z:-depth/2,rise}],colour:slate,openings,thickness:.091})
  })
  for(const f of [front,rear]){
    for(let i=-3;i<=3;i++){
      const x=i*3.61
      if(f===front&&i===1)entry(f,x,'service')
      else stoneLight(f,'room-'+i,x,1.82,1.746,2.12,2)
      stoneLight(f,'upper-'+i,x,5.16,2.09,2.179,3)
    }
    for(const y of [.48,3.41,7.02])f.moulding({y,profile:drip,colour:trim})
  }
  for(const k of sides){
    const g=ends[k]
    for(const y of [2.11,5.24,8.44])stoneLight(g,'end-'+y,0,y,2.44,1.95,3)
    for(const j of sides)g.beam(0,11.07,.02,j*4.41,7.28,.02,.193,trim)
  }
  ivy(rear,[[-8,2.86,.21,.64,2.21],[-6.77,4.17,.23,1.93,.45]])
}
