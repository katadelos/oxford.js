import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {current} from '../../landscape/v2/season.js'
import {random} from '../../landscape/v2/wood.js'
import {shrub} from '../../landscape/trees.js'
import {face,groundLevel,run,pi,oak,iron,trim,stack,sides,slate} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../../architecture/masonry/deepOpening.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {dryWall} from './duckWalls.js'
import {range,fabric,light,step} from './fulbrookPlots.js'
import {roomWall} from './fulbrookSchool.js'
import {ashlar,stoneRoof,rubble,green,honey} from './burfordStone.js'

// Ground rises very slightly inside the wheel marks in POX0192362.
// Carry the turf over the blended road shoulders and roll it down
// into the gravel, with a rubbed earthen edge. No stone kerb.
function greenTurf(){
  const boundary=[[-25126.05,-6440.42],[-25125.61,-6441.74],[-25124.31,-6442.52],
    [-25117.06,-6443.19],[-25114.46,-6442.73],[-25114.58,-6441.35],
    [-25119.96,-6435.06],[-25123.61,-6426.68],[-25124.54,-6426.44],
    [-25125.17,-6427.85]]
  parcel(boundary,{colour:'#87904b',height:.095*current.growth,priority:24})
  const a=-25121.87,b=-6437.55,f=run(a-.5,b,a+.5,b)
  const draw=mouldings(f,185),blades=mouldings(f,48),rand=random(1913108)
  const root=new Color('#887349'),turf=new Color('#79823e'),tips=new Color('#9f9e58')
  function point(x,z,t){
    const u=(x-a)*t,v=(z-b)*t,r=Math.min(1,Math.max(0,(1-t)*12))
    return [u,groundLevel(f,u,v)+r*(.062+.034*current.growth)-.016,v]
  }
  const rings=[0,.21,.41,.61,.77,.89,.956,.989,1.017]
  let prev
  for(let i=0;i<boundary.length;i++){
    const [x,z]=boundary[i],[X,Z]=boundary[(i+1)%boundary.length]
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.49)
    for(let j=0;j<=n;j++){
      if(i&&j===0)continue
      const u=x+(X-x)*j/n,v=z+(Z-z)*j/n
      const row=rings.map(t=>point(u,v,t))
      if(prev)for(let k=1;k<row.length;k++){
        const colour=k===rings.length-1?root:turf.clone().lerp(tips,.085*rand())
        if(k===1)draw(colour,row[0],row[1],prev[1])
        else draw(colour,prev[k-1],row[k-1],row[k],prev[k])
      }
      prev=row
    }
  }
  // Mown close inside the worn lip. Keep short, folded leaves in
  // small patches, particularly where the ground escapes the wheels.
  for(let i=0;i<boundary.length;i++){
    const [x,z]=boundary[i],[X,Z]=boundary[(i+1)%boundary.length]
    for(let d=rand()*.54;d<1;d+=.086+rand()*.28){
      const radius=.35+rand()*.53
      const [u,,v]=point(x+(X-x)*d,z+(Z-z)*d,radius)
      for(let j=0;j<7;j++){
        const p=u+(rand()-.5)*.618,q=v+(rand()-.5)*.447
        const y=groundLevel(f,p,q)+.04+.034*current.growth
        const a=rand()*2*pi,c=Math.cos(a),s=Math.sin(a)
        const h=current.growth*(.019+rand()*.032)
        const leaf=(l,w,r)=>[p+l*c-w*s,y+r*h,q+l*s+w*c]
        blades(j%3?tips:turf,leaf(0,0,0),leaf(.056,.017,.81),leaf(.114,0,1),leaf(.052,-.018,.75))
      }
    }
  }
}

// Looking into the fork from the north-east in POX0594456 (before
// 1918). Three small roof lights, the arched timber hood breaking
// through a low paling, a second garden door on the left and beyond
// it the much higher bay. POX0192362 confirms the return towards
// Burford but shows the memorial of 1922 (Fulbrook News June 2023).
export function fulbrookGreen(s){
  const {front:f,rear,ends}=range('fulbrook/corner-cottage',[-25131.84,-6421.37,-25135.29,-6439.02],
    6.14,2.964,2.52,{attic:[-3.05,1.37,5.68],tint:honey,
      evidence:'OS SP2512 and POX0594456, POX0192362',estimate:'Depth of hood, end elevation and rear'})
  for(const x of [-4.813,.405,6.996])light(f,'casement-'+x,x,1.466,1.52,1.31,'c')
  step(f,'left',-7.41,.954,oak)
  const head=step(f,'paired',3.394,1.57,'#756857',2.025)
  const hood=face(f,3.394,0)
  roofPlanes(hood,{colour:stoneRoof,wings:[{width:1.59,depth:2.64,y:head-.044,z:.683,rise:1.012,yaw:pi/2}],thickness:.114})
  const draw=mouldings(hood,185),c=new Color(oak)
  section(archPath(0,head-.25,1.113,.686,false),[[0,1.237],[0,1.354],[.116,1.354],[.132,1.243]],(...p)=>draw(c,...p))
  const brace=retain(hood,'fulbrook-hood')
  brace.box(0,head+.667,1.29,.097,.62,.092,oak)
  brace.box(0,head+.666,1.307,.694,.092,.081,oak)
  for(const k of sides){
    brace.beam(k*.713,head+.36,1.31,k*.188,head+.767,1.31,.059,oak)
    brace.box(k*1.126,head/2,1.29,.129,head,.137,oak)
    brace.beam(k*1.307,head-.14,1.41,0,head+.924,1.41,.122,oak)
    hood.obstacle(k*1.126,1.29,.16,.16)
    stack(f,k*8.31,5.239,-3.07,k>0?2:3,rubble)
  }
  light(ends[1],'attic',0,3.789,.824,.986)
  light(ends[1],'street',-1.17,1.31,1.17,1.19)
  for(const [a,b] of [[-6.74,2.28],[4.51,8.83]]){
    const p=face(f,(a+b)/2,1.41),w=b-a,n=Math.ceil(w/.135)
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5),y=groundLevel(p,x)
      p.box(x,y+.412,0,.078,1.011,.05,oak)
      p.box(x,y+.928,0,.056,.056,.05,oak,0,pi/4)
    }
    const left=groundLevel(p,-w/2),right=groundLevel(p,w/2)
    for(const y of [.22,.716])p.beam(-w/2,left+y,-.039,w/2,right+y,-.039,.073,oak)
    p.obstacle(0,0,w,.11)
  }

  step(rear,'garden',-1.89,.912,oak,1.94)
  for(const x of [-5.49,1.24,6.51])light(rear,'garden-'+x,x,1.396,1.01,1.07)
  const tall=range('fulbrook/green-bay',[-25131.41,-6414.69,-25132.64,-6421.08],10.34,6.71,2.21,
    {tint:honey,cover:slate,evidence:'POX0594456, POX0192362, OS SP2512'})
  const h=tall.front
  h.bay({id:'two-storey',x:-1.133,width:3.29,frontWidth:2.465,projection:.721,lights:3,
    returnLights:1,rows:3,columns:1,base:-1.05,joinery:'casement',
    tiers:[{y:1.78,height:1.92},{y:4.786,height:1.85}],roof:{ridge:[[0,5.97,0]],out:.106,colour:slate}})
  h.obstacle(-1.133,.36,3.21,.72)
  step(h,'door',2.13,1.052,green,2.318,'panelled')
  light(h,'upper',2.13,4.74,1.21,1.73,'s')
  for(const x of [-3.41,.19,3.34])light(tall.ends[-1],'return-'+x,x,4.741,1.189,1.62,'s')
  step(tall.rear,'service',1.536)
  light(tall.rear,'kitchen',-1.366,1.573,1.24,1.28)
  for(const x of [-1.366,1.536])light(tall.rear,'chamber-'+x,x,4.56,1.014,1.48,'s')
  stack(h,-2.991,8.535,-5.17,3,honey)
  dryWall([[-25132.7,-6413.9],[-25129.35,-6413.8],[-25128.93,-6417.46]],.72)
  dryWall([[-25129.51,-6419.35],[-25130.7,-6424.91],[-25131.56,-6424.75]],.61)
  for(const [x,z,h] of [[-25129.95,-6415.48,1.7],[-25131.07,-6422.02,2.23],
    [-25132.9,-6429.54,1.17],[-25133.21,-6430.57,1.58],[-25134.4,-6436.7,1.364]])
    shrub(s,x,z,h)
  greenTurf()
}

// Kelly's Oxfordshire p.96, OS 109 and Fulbrook News June 2023 p.6.
// Wesleyan, 1861, lost in the 1957 widening. No secure front view.
// Keep the previous paired lancets and oculus as a local estimate,
// omit lettering and keep a single small room behind the front.
export function fulbrookChapel(){
  const f=run(-25173.54,-6438.92,-25165.81,-6441.03),w=f.w,d=6.18
  const model=building(f,{id:'fulbrook/chapel',period:1913,source:'OS SP2512 plot 109, Kelly p.96',
    inferred:'Lancets, oculus, seating and finishes',eaves:4.44,depth:d,width:w,wall:fabric(honey),roof:{rise:2.79,cover:slate}})
  f.footprint(0,-d/2,w,d)
  const front=roomWall(model,'front',f,w,4.44,2.79)
  roomWall(model,'back',face(f,0,-d,pi),w,4.44,2.79)
  roofPlanes(f,{wings:[{y:4.35,z:-d/2,width:d+.38,depth:w+.31,rise:2.91,yaw:pi/2}],colour:slate,thickness:.13})
  const stone=new Color(ashlar),glass=new Color('#879899')
  function lancet(g,x){
    const width=1.083,h=2.767
    g.opening({id:'lancet-'+x,kind:'pointed',x,y:2.403,width,height:h,rise:.661,lights:1},()=>{
      const u=face(g,x,0),draw=mouldings(u,420),trace=stoneTrace(draw)
      const cut=openingContour({width:width-.206,sill:1.086,head:3.683,rise:.658,pointed:true})
      trace.plane(stone,.026,[[-.5415,1.019],[-.5415,3.787],[.5415,3.787],[.5415,1.019]],[cut])
      trace.bevel(stone,cut,.026,cut,-.212)
      stoneTrace(glassFaces(u,420)).plane(glass,-.221,cut)
      section(cut,[[0,0],[0,.045],[.039,.083],[.078,.053],[.081,0]],(...p)=>draw(stone,...p))
      u.box(0,.974,.021,width+.18,.112,.28,trim)
      for(const y of [1.667,2.264,2.853])u.box(0,y,-.19,width-.197,.028,.027,iron)
    })
  }
  const sill=groundLevel(front,0)+.083
  front.door({id:'entry',x:0,width:1.432,sill,height:2.46,paint:green,kind:'boarded',paired:true,walkThrough:'left'})
  front.box(0,sill-.14,0,1.61,.28,.69,trim)
  const arch=archPath(0,sill+2.339,.828,.639,false),draw=mouldings(f,420)
  section(arch,[[0,-.024],[0,.081],[.074,.137],[.197,.104],[.201,-.018]],(...p)=>draw(stone,...p))
  const rim=Array.from({length:32},(_,i)=>[.394*Math.cos(pi*i/16),5.423+.394*Math.sin(pi*i/16)])
  front.opening({kind:'fixed',id:'round',x:0,y:5.423,width:1.046,height:1.046,lights:1},()=>{
    const t=stoneTrace(draw)
    t.plane(stone,.031,[[-.523,4.9],[-.523,5.946],[.523,5.946],[.523,4.9]],[rim])
    t.bevel(stone,rim,.031,rim,-.16)
    stoneTrace(glassFaces(f,420)).plane(glass,-.163,rim)
  })
  f.box(0,sill-.12,-d/2,w-.63,.24,d-.58,'#937653')
  for(const k of sides){
    lancet(front,k*2.325)
    const side=roomWall(model,k<0?'west':'east',face(f,k*w/2,-d/2,k*pi/2),d,4.44)
    for(const x of [-1.41,1.41])lancet(side,x)
    for(const z of [-1.48,-2.41,-3.34,-4.27]){
      f.box(k*2.14,sill+.451,z,2.31,.096,.387,oak)
      f.box(k*2.14,sill+.696,z+.2,2.31,.58,.067,oak)
      for(const j of sides)f.box(k*2.14+j*1.09,sill+.416,z,.081,.841,.497,oak)
    }
    f.obstacle(k*2.14,-2.86,2.33,3.33)
  }
  path([front.survey(0,0),front.survey(0,3.8)],1.61,gravel)
}
