import {retain} from '../core/placement.js'
import {costs} from '../core/inspection.js'
import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,run,sides,pi,gradedSill,trim} from '../architecture/range.js'
import {section} from '../architecture/profiles.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {samples,sweep,cap,loft,revolve} from '../architecture/geometry/surfaces.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces} from '../architecture/masonry/deepOpening.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {glazedLight} from '../architecture/windows/lights.js'
import {mouldings} from '../architecture/nearby.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {dormer} from '../architecture/roofs/assembly.js'
import {gutter,downpipe,flashing} from '../architecture/roofs/rainwater.js'
import {ivy} from '../landscape/shoots.js'
import {library,chapelPlan} from './stEdmundLibrary.js'
import {morrisGlass,sideGlass} from './stEdmundGlass.js'
import {casement} from './stEdmundCasement.js'

// Julian Munby, Oxford Archaeology, The Hall and Chapel (2016), §§2–4
// and RCHME Oxford pp.100–103. Use the surveyed outside faces. The
// inventory's 33½ × 19¾ ft Hall and 50 × 20½ ft Chapel are *inside*.
const source='OA, The Hall and Chapel (2016), §§2–4 and RCHME appendix. OS inset.'
const wall=material('ashlar','#bfad8d'),slates='#5c5954'
const dress=reliefColour(trim,'ashlar'),warm=reliefColour('#cbb697','ashlar')
const iron=material('iron','#353331'),came=reliefColour('#494740','lead')
const brass=material('brass','#987241')
const rect=(x,y,w,h)=>[[x-w/2,y],[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y]]
const circle=(x,y,r,n=24)=>samples(n,t=>[x+r*Math.sin(t*2*pi),y+r*Math.cos(t*2*pi)],true)
const divisions=n=>Array.from({length:n-1},(_,i)=>(i+1)/n)

// The short springing arc and the flatter crown share their normal at
// the change of radius. Right and left crowns meet in a shallow point.
function fourCentres(x,sill,width,head,rise){
  const a=rise<width*.29?1.31:.8,r=rise*.60,y=head-rise,w=width/2
  const u=w-r+r*Math.cos(a),v=r*Math.sin(a)
  const b=pi-a-2*Math.atan2(rise-v,u),R=u/(Math.cos(a)-Math.cos(b))
  const half=k=>[
    ...samples(7,t=>[w-r+r*Math.cos(t*a),r*Math.sin(t*a)]),
    ...samples(9,t=>[u+R*(Math.cos(a+t*(b-a))-Math.cos(a)),v+R*(Math.sin(a+t*(b-a))-Math.sin(a))]).slice(1,-1)
  ].map(([s,h])=>[x+k*s,y+h])
  return [[x-w,sill],...half(-1),[x,head],...half(1).reverse(),[x+w,sill]]
}

function surround(f,path,shape,colour=dress){
  const draw=mouldings(f,800)
  section(path,shape,(...p)=>draw(colour,...p),points=>cap(draw,colour,points))
}
const label=profile(0,-.008).projection(.054).fillet(.015).cavetto(.04,.038)
  .projection(.016).fillet(.009).line(-.006,.006).line(.006,.006).fillet(.024).weather(.091,.023).projection(-.019).points
// A shallow bed below the nose catches runoff. The weathering returns
// through the full depth of the reveal up to the putty line.
function cill(f,x,y,w){
  course(f,dress,[[x-w/2,y,0],[x+w/2,y,0]],
    profile(-.141,-.119).projection(.203).drip(.018,.009).projection(.024)
      .line(.006,.007).fillet(.066).weather(.007,.007).weather(.163,.039).points)
}

// One pierced web. The hollow starts after a 6 mm fillet and finishes
// against the narrow flat carrying the leading. The small diamonds in
// Webb's tracery cannot take the full size of the main light's mould.
const hollow=[[.006,-.003],[.006,-.011],[.007,-.022],[.011,-.033],
  [.018,-.043],[.027,-.051],[.039,-.057],[.039,-.091],[.045,-.096],[.045,-.121]]
function web(f,outer,cuts,fit){
  const trace=stoneTrace(mouldings(f,1600))
  trace.plane(warm,0,outer,cuts)
  for(const [i,cut] of cuts.entries()){
    // Keep the four pointed corners on rays from the eye of the
    // spandrel. A full-sized parallel mitre folds over at their tips.
    const centre=axis=>cut.reduce((a,p)=>a+p[axis],0)/cut.length
    const x=centre(0),y=centre(1)
    const inset=d=>i<6?insetContour(cut,d):cut.map(([u,v])=>[u+3*d*(x-u),v+3*d*(y-v)])
    let prev=cut,z=0
    for(const [d,depth] of hollow){
      const next=inset(d)
      trace.bevel(dress,prev,z,next,depth)
      prev=next
      z=depth
    }
    const inner=inset(.056)
    trace.bevel(came,prev,z,inner,-.134)
    trace.bevel(came,inner,-.134,inner,-.142)
    fit(inner,i)
  }
}

function saddle(f,x,y,width){
  f.box(x,y,-.105,width,.021,.026,iron)
  // Folded copper ties pass from the lead joint round the iron.
  for(const k of sides){
    const a=x+k*width*.25
    sweep(f,brass,[[a,y-.016,-.138],[a,y-.013,-.09],[a,y+.013,-.09],[a,y+.016,-.138]],
      [[-.003,-.002],[.003,-.002],[.003,.002],[-.003,.002]],{up:[1,0,0],closed:true,range:90})
  }
}

// OA §§3.1.1, 3.1.14. The transom is solid between two pairs of
// separate rebates. Fix the outer casements shut for the 1914 view.
function hallLight(host,x,id){
  const f=retain(costs?costs.part(host,id):host,id)
  const sill=2.12,head=5.91,w=1.54
  const cuts=sides.flatMap(k=>{
    const u=x+k*.36
    return [rect(u,sill+.054,.644,1.50),fourCentres(u,3.755,.644,5.687,.25)]
  })
  f.opening({id,x,y:(sill+head)/2,width:w,height:head-sill,kind:'tracery',lights:2,bars:1,rise:.31},()=>{
    web(f,rect(x,sill,w,head-sill),cuts,(edge,i)=>{
      const n=i%2?8:6
      glazedLight(f,edge,-.142,{glass:'#596766',grid:{rows:divisions(n),columns:divisions(4),gauge:.008}},640)
      const [a,b]=edge[0],c=edge.at(-1)[0],height=Math.max(...edge.map(p=>p[1]))-b
      for(let j=2;j<n;j+=2)saddle(f,(a+c)/2,b+j*height/n,c-a+.032)
      if(id!=='middle'&&i%2){
        for(const u of [a,c]){
          f.box(u,b+.802,-.107,.021,1.604,.036,iron)
          f.cyl(u,b+.74,-.084,.016,.016,.074,iron,12)
        }
        f.box((a+c)/2,b+.005,-.107,c-a,.021,.036,iron)
      }
    })
  })
  // The outer hood stops on the springers. Hollow the jambs to the sill.
  const cut=fourCentres(x,sill,w-.056,head,.30)
  surround(f,cut,[[0,-.003],[0,.032],[.017,.032],[.021,.024],[.036,.014],
    [.058,.009],[.069,.009],[.069,.026],[.094,.026],[.106,-.004]])
  const crown=cut.slice(1,-1)
  surround(f,[[x-w/2+.028,5.488],...crown,[x+w/2-.028,5.488]],label)
  cill(f,x,sill,w+.211)
}

// OA §3.1.3. Three fielded panels to each leaf. The upper pair follow
// the actual underside of the arch, with a narrow joint down the centre.
function screens(host,x){
  const id='screens',f=retain(costs?costs.part(host,id):host,'panelled-door')
  const grade=gradedSill(f,x,1.78,0,.49),sill=grade+.50,r=.622
  const spring=sill+1.992,head=spring+.274
  const edge=fourCentres(x,sill,2*r,head,head-spring)
  f.aperture({x,width:2*r+.198,base:sill-.026,top:head+.18,part:id})
  f.part(id,{kind:'entrance',x,y:(head+sill)/2,width:2*r,height:head-sill,sill})
  const draw=mouldings(f,800),trace=stoneTrace(draw)
  trace.plane(warm,0,rect(x,sill-.026,2*r+.198,head+.206-sill),[edge])
  trace.bevel(dress,edge,0,edge,-.145)
  const oak=reliefColour('#443023','wood'),board=reliefColour('#563c2a','wood')
  trace.plane(oak,-.145,edge)
  surround(f,edge,[[0,0],[0,.042],[.014,.042],[.018,.037],[.024,.027],[.035,.015],
    [.048,.009],[.063,.008],[.063,.02],[.082,.02],[.082,-.014]])
  const ear=r+.101
  surround(f,[[x-ear,sill],[x-ear,spring+.168],[x-ear-.093,spring+.168],[x-ear-.093,head+.121],
    [x+ear+.093,head+.121],[x+ear+.093,spring+.168],[x+ear,spring+.168],[x+ear,sill]],
    [[0,-.022],[0,.036],[.009,.046],[.024,.046],[.032,.039],[.041,.029],[.054,.024],[.063,.024],[.063,-.016]])
  stoneBed(f,{arris:.006}).block([[x-.072,head-.043],[x+.072,head-.043],
    [x+.114,head+.196],[x-.114,head+.196]],.097,.164,dress)
  for(const k of sides){
    const u=x+k*(r+.069)
    course(f,dress,[[u-.103,spring,0],[u+.103,spring,0]],
      profile(-.018,-.057).projection(.088).ovolo(.034,.035).fillet(.012).projection(.018).fillet(.043).weather(.101,.02).points)
    const a=x+k*r/2
    // At the inside stile crop the curve short of the apex. Interpolate
    // heights on the arch so the field returns normally at both stiles.
    const apex=(edge.length-1)/2
    const half=k<0?edge.slice(1,apex+1):edge.slice(apex,-1).reverse()
    function arch(inset){
      const bottom=sill+1.368+inset,w=r-.166-2*inset
      const arc=samples(12,t=>{
        const u=a+k*(.5-t)*w
        const j=half.findIndex(([v])=>k*(v-u)<=0)
        const [v,b]=half[j-1],[q,h]=half[j]
        return [u,b+(u-v)*(h-b)/(q-v)-.092-inset]
      })
      if(k>0)arc.reverse()
      return [[a-w/2,bottom],...arc,[a+w/2,bottom]]
    }
    const panels=[rect(a,sill+.121,r-.166,.592),rect(a,sill+.813,r-.166,.395),arch(0)]
    for(const panel of panels){
      const field=panel.length===4?insetContour(panel,.064):arch(.064)
      trace.bevel(board,panel,-.144,field,-.118)
      trace.plane(board,-.118,field)
      sweep(f,oak,panel.map(p=>[...p,-.141]),[[0,0],[0,.023],[.004,.023],[.007,.019],
        [.009,.012],[.015,.009],[.019,.012],[.024,.012],[.024,-.004]],{loop:true,closed:true,up:[0,0,1],range:185})
    }
    f.box(x+k*.013,(head+sill)/2,-.133,.021,head-sill,.026,oak)
    f.box(a,sill+.071,-.122,r-.016,.043,.045,board)
  }
  // Fit the lock between the meeting bead and the fielded border.
  // A pierced backplate exposes the dark mortise behind the keyway.
  const latch=x+.053,centre=sill+1.027
  const plate=[[0,-.102],[-.021,-.093],[-.024,-.086],[-.024,.086],[-.021,.093],[0,.102],
    [.021,.093],[.024,.086],[.024,-.086],[.021,-.093]].map(([a,b])=>[latch+a,centre+b])
  const key=[[latch-.006,centre-.056],...samples(14,t=>{
    const q=(t-.5)*1.646*pi
    return [latch+.009*Math.sin(q),centre-.031+.009*Math.cos(q)]
  }),[latch+.006,centre-.056]]
  trace.plane(iron,-.132,plate,[key])
  for(const ring of [plate,key])trace.bevel(iron,ring,-.132,ring,-.145)
  trace.plane(reliefColour('#181512','wood'),-.144,key)
  for(const dy of [-.081,.081]){
    f.cyl(latch,centre+dy,-.132,.006,.006,.005,brass,12,0,pi/2)
    f.box(latch,centre+dy,-.129,.008,.0016,.002,iron)
  }
  const knob=(z,r)=>circle(latch,centre+.032,r,24).map(p=>[...p,z])
  loft(f,brass,[knob(-.133,.02),knob(-.124,.02),knob(-.119,.014),knob(-.108,.011),
    knob(-.089,.011),knob(-.085,.015),knob(-.081,.015),knob(-.078,.013)],{smooth:false})
  const bulb=samples(16,t=>{
    const a=(t-.5)*.88*pi
    return knob(-.046+.033*Math.sin(a),.038*Math.cos(a))
  })
  loft(f,brass,[knob(-.078,.013),...bulb],{caps:true})
  // Step heights are inferred. Return the stone risers beneath each
  // nosing, including the back edge of the tread in the doorway.
  for(let i=0;i<3;i++){
    const h=i===2?.176:.162,z=.645-i*.24,a=.89-i*.018
    const y=grade+i*.162
    if(!i)f.box(x,y-.029,z/2-.07,a*2,.058,z+.14,wall)
    course(f,warm,[[x-a,y,z],[x+a,y,z]],
      [[-.814+i*.24,-.013],[0,-.013],[0,h-.042],[.023,h-.036],[.031,h-.027],
        [.031,h-.007],[.024,h],[-.814+i*.24,h]])
  }
}

const eaves=10.35,rise=3.23,depth=7.73,pitch=rise/(depth/2)
const lip=[[-.192,-.105],[.074,-.105],[.082,-.096],[.082,.007],[.072,.018],[-.192,.018]]
// Large attic windows belong to the stone wall below. The eastern
// three include the old bell recess, with a lower sill to the pair.
export function garret(f,x,width,id,bell=false){
  const a=width/2,top=eaves+1.734,peak=top+1.411
  const g=f.elevation(id,face(f,x,0),{width,base:eaves,top,skin:true})
  if(bell){
    casement(g,'pair',.317,eaves+.775,1.18,1.45,2)
    casement(g,'former-bell',-.716,eaves+.848,.546,1.293,1,{hood:false})
  }else casement(g,'three',0,eaves+.802,width-.824,1.398,3)
  const draw=mouldings(g,1600),run=(top-eaves)/pitch,end=(peak-eaves)/pitch
  draw(warm,[-a,top,0],[a,top,0],[0,peak,0])
  const faces=[]
  for(const u of [-a,a]){
    draw(warm,[u,eaves,0],[u,top,0],[u,top,-run])
    faces.push([[u,top,.063],[u,top,-run],[0,peak,-end],[0,peak,.063]])
    const foot=face(g,u,0,Math.sign(u)*pi/2)
    flashing(foot,{path:[[0,eaves,.002],[Math.sign(u)*run,top,.002]],width:.107,step:.24})
  }
  roofPlanes(g,{faces,thickness:.063,colour:slates})
  surround(g,[[-a-.05,top-.051],[0,peak],[a+.05,top-.051]],lip.map(([z,d])=>[d,z]))
  return {plan:[[-a,0],[a,0],[a,-run],[0,-end],[-a,-run]].map(([u,z])=>[x+u,z]),upstand:.036}
}

// Geograph 8191794. The broad chimney shoulder breaks the court eaves,
// above the sloping trace of the old flue on the pier below. Keep its
// head on the wall and return the flashing along both cheeks.
function hallFlue(host){
  const f=retain(host,'hall-flue'),x=-3.68,a=1.56,d=.904
  const p=-4.56
  const beds=stoneBed(f,{joint:.006,arris:.004})
  const station=y=>p-Math.max(0,y-6.038)*.648
  function slab(y,b){
    const block=[[station(y)-.193,y],[station(b)-.193,b],[station(b)+.193,b],[station(y)+.193,y]]
    beds.bed(block,.168,.22)
    beds.stone(block,.168,.22,warm)
  }
  for(let i=0;i<16;i++)slab(.09+i*.37175,.09+(i+1)*.37175)
  for(let i=0;i<4;i++)slab(6.038+i*.30,6.338+i*.30)
  const g=face(f,x,0)
  g.box(0,11.131,-.331,2*a,2.036,d,wall)
  const ring=(y,w,b=.115)=>[[-w,y,b],[w,y,b],[w,y,-.783],[-w,y,-.783]]
  loft(g,warm,[ring(12.149,a),ring(12.272,a),ring(12.902,.774),ring(13.046,.727),
    ring(13.296,.591),ring(13.321,.647,.163),ring(13.408,.647,.163),ring(13.443,.56)],{smooth:false,caps:true})
  g.box(0,14.236,-.334,1.12,1.588,.898,wall)
  for(const k of sides){
    const h=face(g,a*k,0,k*pi/2)
    flashing(h,{path:[[0,eaves,.005],[k*.783,eaves+.783*pitch,.005]],step:.195,width:.127})
  }
  course(g,dress,[[-.56,15.03,.115],[.56,15.03,.115],[.56,15.03,-.783],[-.56,15.03,-.783]],
    profile(-.018,-.157).projection(.084).fillet(.023).projection(-.011).ovolo(.066,.077)
      .projection(.021).fillet(.121).weather(.132,.049).points,{loop:true,caps:false})
  g.box(0,15.078,-.334,1.16,.132,.932,warm)
  for(const u of [-.355,0,.355]){
    revolve(g,warm,[[15.14,.158],[15.202,.158],[15.243,.136],[15.52,.124],
      [15.534,.142],[15.57,.142],[15.57,.103],[15.181,.103]],{x:u,z:-.334,steps:24,creases:[1,2,3,4,5,6]})
    g.cyl(u,15.182,-.334,.104,.104,.009,'#372e26',24)
  }
  return {plan:[[x-a,.12],[x+a,.12],[x+a,-.783],[x-a,-.783]],upstand:.057}
}

export function belt(f,y,h,depth,mitres,options={}){
  const z=depth/2+.033
  f.moulding({y,mitres,colour:dress,profile:profile(-.01,-h/2).projection(z-.052)
    .ovolo(.026,.025).projection(.012).drip(.014,.007).projection(.01)
    .fillet(h-.063).weather(.044,.038).projection(-z+.034).points,...options})
}

function oldHall(datum){
  const w=13.9,d=depth,e=eaves,s=face(datum,w/2-Math.hypot(31.84,7.94)/2,0)
  const b=building(s,{id:'st-edmund-hall/old-hall',period:1914,width:w,depth:d,eaves:e,wall,base:-1,
    source:source+' Taunt POX0096069 (Aug 1907), Blackall (Victorian Web 1), Geograph 8191794, Commons St Edmund Hall Front Quad in June 2021.',
    inferred:'Cellar still lit on lane. Attic heights, flue rake, pot count, door fittings, risers and fine sections inferred.'})
  s.block(0,-d/2,w,d)
  s.box(.08,(e-1)/2,-d/2,w-.16,e+1,d-.32,wall)
  const lane=b.elevation('front',s,{skin:true})
  const court=b.elevation('court',face(s,0,-d,pi),{skin:true})
  const north=b.elevation('churchyard',face(s,-w/2,-d/2,-pi/2),{width:d,skin:true})
  const upper=(f,x,id,n=2,y=8.21,height=1.72)=>{
    const width=n*.54+.12
    const sash=f===lane&&id==='lower-1'
    casement(f,id,x,y,width,height,n,{split:true,hood:y<7||f===north,meeting:sash?3:0})
  }
  for(const [i,x] of [-5.54,-2.96,.11,2.87,5.86].entries())
    upper(lane,x,'chamber-'+i,i%2?2:3)
  // Omit the little square vent by the gateway (Queen's Lane, July
  // 2022). OA §§3.1.1–5 describe modern services in this cellar. Its
  // grille is undated and cannot be distinguished in Blackall.
  // The second pair by the buttery may be a later insertion. Retain
  // it as drawn by Blackall and indicated by New (OA §3.2).
  for(const [i,x] of [-5.54,-2.96].entries()){
    upper(lane,x,'lower-'+i,i?2:3,4.38,1.8)
    upper(lane,x,'cellar-'+i,2,1.68,1.4)
  }
  upper(north,.48,'buttery',2,4.28,1.65)
  upper(north,.48,'hearne',2)
  ivy(north,[[-2.56,5.21,.07,.962,5.58],[-1.17,7.16,.08,.421,3.81],
    [1.62,5.725,.072,.26,4.494],[-.621,10.611,.074,1.92,1.226]])
  for(const [i,x] of [-5.83,-3.31,-1.23].entries()){
    hallLight(court,x,i===1?'middle':'table-'+i)
    upper(court,x,'vault-'+i,2,1.19,.896)
  }
  for(const [i,x] of [-6.12,-4.56,-2.97,-1.36,.72].entries())
    upper(court,x,'chamber-'+i,i===4?1:2)
  upper(court,.71,'over-door',2,4.83,1.23)
  screens(court,.71)
  for(const f of [lane,court,north]){
    const mitres=[f===court?0:1,f===lane?0:1]
    for(const [y,height,span] of [[.38,.31,.16],[.57,.1,.24],[6.16,.18,.22],[9.22,.18,.22],[10.18,.19,.22]])
      belt(f,y,height,span,mitres,f===court&&y>10?{around:[{x:-3.68,width:3.12,projection:.121}]}:{})
    if(f===north)continue
    const runs=f===lane?[[-w/2,-5.65],[-2.65,.22],[3.44,w/2]]:
      [[-w/2,-5.24],[-2.12,-.202],[2.06,w/2]]
    for(const [a,b] of runs)gutter(f,{path:[[a,e-.027,.019],[b,e-.027,.019]]})
    const x=f===lane?-1.89:-.268
    downpipe(retain(f,'hall-outlet'),{path:[[x,e-.38,.212],[x,9.02,.212],[x,8.91,.112],
      [x,6.424,.112],[x,6.305,.218],[x,6.008,.218],[x,5.887,.112],[x,.913,.112],
      [x,.754,.226],[x,.239,.226],[x,.148,.331]]})
  }
  const masks=[]
  function mask(f,m){
    if(f===court)m.plan=m.plan.map(([x,z])=>[-x,-d-z])
    masks.push(m)
  }
  mask(lane,garret(lane,-4.15,3,'garret-north'))
  mask(lane,garret(lane,1.83,3.22,'garret-south'))
  mask(court,garret(court,.70,2.72,'garret-bell',true))
  for(const [f,x,width] of [[lane,-1.19,1.25],[court,-6.04,1.21]])
    mask(f,dormer(f,{x,y:e+.244,z:-.244/pitch,pitch,opening:width,lift:1.12,rise:.59,lights:2,headRise:0}))
  mask(court,hallFlue(court))
  roofPlanes(s,{wings:[{width:w,depth:d,rise,y:e,z:-d/2}],colour:slates,thickness:.092,openings:masks})
  s.gable(-w/2+.1,e,-d/2,.2,rise,d,wall)
  surround(north,[[-d/2-.04,e],[0,e+rise+.036],[d/2+.04,e]],lip.map(([z,h])=>[h,z]))
}

export function hall(ground){
  oldHall(site(0,0,840.01,196.06,Math.atan2(31.84,-7.94)))
  const east=face(run(883.27,187.79,880.99,207.45),7.25-Math.hypot(2.28,19.66)/2,0)
  library(east)
  chapelRange(face(east,chapelPlan.x,chapelPlan.z,chapelPlan.yaw))
}

// The tracery changed in 1865, replacing a four-over-four arrangement
// (OA §2.5.2). Follow the interstices between the circular edges, not
// the apparent ellipses of the photograph viewed from below.
function morris(host){
  const f=retain(costs?costs.part(host,'morris'):host,'morris-saddle-bars')
  const sill=1.97,head=7.42,width=3.57
  const cuts=[openingContour({sill:2.04,width:1.08,head:5.84,rise:.44,steps:18})]
  for(const k of sides)cuts.push(openingContour({x:k*1.176,sill:2.04,width:.91,head:5.71,rise:.402,steps:18}))
  const circles=[[0,6.623,.697],[-1.197,6.251,.399],[1.197,6.251,.399]]
  for(const [x,y,r] of circles)cuts.push(circle(x,y,r,64))
  const spandrel=(k,points)=>points.flatMap(([x,y],i)=>{
    const [u,v]=points[(i+1)%points.length]
    return samples(9,t=>{
      const bow=.27*t*(1-t)
      return [k*(x+t*(u-x)-bow*(v-y)),y+t*(v-y)+bow*(u-x)]
    },true)
  })
  for(const k of sides){
    cuts.push(spandrel(k,[[.437,5.913],[.647,5.771],[.88,5.885],[.702,6.071]]))
    cuts.push(spandrel(k,[[.766,6.739],[1.007,6.714],[1.27,6.772],[.872,7.008]]))
  }
  const h=head-sill
  f.opening({id:'morris',x:0,y:sill+h/2,width,height:h,kind:'tracery',lights:3,bars:0,rise:1.7},()=>{
    web(f,rect(0,sill,width,h),cuts,(edge,i)=>{
      morrisGlass(f,edge,i)
      if(i<3){
        const [a,b]=edge[0],c=edge.at(-1)[0],top=Math.max(...edge.map(p=>p[1]))
        // Divide at changes of scene and bands of grisaille in Yates.
        const rows=i?[601,719,835,933,1035,1151,1268,1373,1477]:[592,730,873,1006,1129,1227,1439]
        for(const v of rows)saddle(f,(a+c)/2,b+(top-b)*(1490-v)/(1490-(i?495:468)),c-a+.024)
      }
    })
    const r=circles[0][2]-.044,y=circles[0][1]
    for(const k of sides){
      const dx=k*.338,dy=k*.368
      saddle(f,0,y+dy,2*Math.sqrt(r*r-dy*dy))
      f.box(dx,y,-.081,.019,2*Math.sqrt(r*r-dx*dx),.022,iron)
    }
  })
  const edge=openingContour({sill,width:3.53,head,rise:1.7,steps:32})
  surround(f,edge,[[0,-.011],[0,.022],[.013,.027],[.021,.025],[.024,.019],[.029,.018],[.04,.018],
    [.052,.026],[.059,.039],[.059,.052],[.064,.055],[.091,.055],[.104,.047],[.123,.02],[.128,-.011]])
  cill(f,0,sill,width+.36)
}

// The four side windows stand on aprons down to the plat-band.
// RCHME p.102 records two transomed lights apiece. Retain the north
// west opening before the organ chamber cost it both stone divisions.
function sideLight(host,x,k){
  const id=x>0?'right':'left'
  const f=retain(costs?costs.part(host,id):host,id)
  const w=1.432,y=3.37,h=3.51
  const cuts=sides.flatMap(side=>[rect(x+side*.34,y+.054,.600,1.412),rect(x+side*.34,y+1.583,.600,1.871)])
  f.opening({id,kind:'square',x,y:y+h/2,width:w,height:h,lights:2,bars:1},()=>{
    web(f,rect(x,y,w,h),cuts,(edge,i)=>{
      const [a,b]=edge[0],c=edge.at(-1)[0]
      sideGlass(f,edge,(i<2?0:1)+(x*k>0?2:0),i%2)
      for(const v of [.333,.667])saddle(f,(a+c)/2,b+(edge[1][1]-b)*v,c-a+.026)
    })
  })
  surround(f,rect(x,y,w,h),[[0,-.038],[0,.034],[.014,.034],[.026,.029],[.039,.014],
    [.052,.014],[.052,.042],[.061,.042],[.064,.037],[.069,.037],[.072,.042],
    [.088,.042],[.105,.05],[.117,.065],[.117,.087],[.152,.087],[.157,.081],[.157,-.017]])
  cill(f,x,y,w+.427)
  const panel=rect(x,2.389,w+.217,.87)
  f.box(x,2.819,.012,w+.220,.887,.067,wall)
  sweep(f,warm,panel.map(p=>[...p,0]),[[0,-.016],[0,.073],[-.021,.073],[-.037,.062],
    [-.068,.047],[-.094,.046],[-.094,-.016]],{closed:true,loop:true,up:[0,0,1]})
}

function chapelRange(f){
  const {width:w,depth:d,eaves:e,rise}=chapelPlan
  const b=building(f,{id:'st-edmund-hall/chapel',width:w,depth:d,base:-1,eaves:e,period:1914,wall,
    source:source+' SEH, Yates, An Introduction to the College Chapel and The Morris Window (2019), New Loggan (1917).',
    inferred:'Eaves, pitch, side stations, profiles and iron sizes. Reduced glass cartoons, side colours conjectural. All four side windows before 1931.'})
  f.block(0,-d/2,w,d)
  f.box(0,(e-1)/2,-(d+.16)/2,w-.32,e+1,d-.16,wall)
  const end=b.elevation('east',f,{skin:true})
  morris(end)
  f.gable(0,e,-.106,.212,rise,w,wall,pi/2)
  // The two pitches are cut together with the library roof in library().
  surround(end,[[-w/2-.093,e],[0,e+rise+.062],[w/2+.093,e]],
    [[-.087,-.235],[-.087,.074],[-.059,.102],[-.035,.102],[-.031,.098],[-.027,.102],
      [-.021,.124],[.045,.124],[.076,.073],[.076,-.235]])
  for(const k of sides){
    const side=b.elevation(k>0?'north':'south',face(f,k*w/2,-d/2,k*pi/2),{width:d,skin:true})
    for(const x of [-2.22,2.22])sideLight(side,x,k)
    // Meet the skew back of the ante-chapel in plan. The library
    // roofer takes the flashing from its eaves (9.74) upwards.
    const skew=pi-chapelPlan.yaw,bearing=u=>(chapelPlan.z+5.67-u*Math.sin(skew))/Math.cos(skew)
    const a=k*w/2,t=a*(1-(9.74-e)/rise)
    flashing(f,{path:[[a,e,bearing(a)],[t,9.74,bearing(t)]],width:.123,step:.182})
    const stop=k*(-bearing(a)-d/2)
    gutter(side,{path:[[-k*d/2,e,.019],[stop,e,.019]].sort((a,b)=>a[0]-b[0])})
    const x=k*(-d/2+.493)
    downpipe(retain(side,'chapel-outlet'),{path:[[x,e-.395,.211],[x,7.57,.211],
      [x,7.421,.118],[x,2.571,.118],[x,2.444,.218],[x,2.194,.218],[x,2.095,.118],
      [x,.807,.118],[x,.661,.203],[x,.31,.203],[x,.16,.364]]})
    for(const g of [side,...(k===1?[end]:[])]){
      const mitres=g===end?[1,1]:k===1?[1,0]:[0,1]
      belt(g,.48,.25,.18,mitres)
      belt(g,2.32,.146,.204,mitres,g===end?{clearance:.119}:{})
      g.moulding({y:e,mitres,colour:warm,profile:profile(-.013,-.381)
        .projection(.094).fillet(.037).astragal(.011).projection(-.014).fillet(.048)
        .cavetto(.041,.063).projection(.013).fillet(.012).ovolo(.044,.047)
        .projection(.013).drip(.016,.009).projection(.032).fillet(.071)
        .weather(.037,.031).projection(-.202).points})
    }
  }
}
