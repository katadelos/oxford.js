import {Color} from 'three'
import {costs} from '../../core/inspection.js'
import {retain} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {archPath,section} from '../../architecture/profiles.js'
import {course} from '../../architecture/geometry/moulding.js'
import {distribute,revolve,samples} from '../../architecture/geometry/surfaces.js'
import {carving,flower} from '../../architecture/ornament/relief.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {doorway} from '../../architecture/door.js'
import {knobStation} from '../../architecture/doorLeaf.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {randolphPorch as porch,hotelDoors} from '../../survey/randolph.js'

// Randolph, c.1908. Taunt POX0146869 and POX0146872 show the dark frames,
// the colonnettes in front of the glazing bars and the two name boards.
// POX0146874 (1915) corroborates the dining room and corner bays. Sections
// inferred from surviving work in Street View, Beaumont Street July 2026
// (-V10apjtj43ffPa4iuAi0A, akSsaCxas3vV3Pu3qGOttw), Magdalen Street
// June 2022 (SM0uVGEkxldxtPFWjYF1RA). Paint and polished shaft tints chosen.
const brick=material('brick','#c4a783'),dress=material('ashlar','#dac9a7')
const stone=new Color(dress.tint),lip=new Color('#e4d8bf'),shade=new Color('#a28b6b')
const joint=new Color('#917d63'),warm=new Color('#a76f53'),glass=material('glass','#3d5056')
const wood=new Color('#483931'),bead=new Color('#745443'),leaded=new Color('#51646e')
const rect=(x,b,r,t)=>[[x-r,b],[x-r,t],[x+r,t],[x+r,b]]
const circle=(x,y,r,n=40)=>samples(n,t=>[x+r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t)],true)
const draw=f=>mouldings(f,640)
const trace=f=>stoneTrace(draw(f))
const sweep=(pen,c,path,shape)=>section(path,shape,(...corners)=>pen(c,...corners))

// Shaped glass in the entrance panels.
function sheet(f){
  const pane=masonryFaces(f,glass)
  return stoneTrace((_,...p)=>pane(...p))
}

function bed(f,x,r,y,profile,c=stone){
  course(f,c,[[x-r,y,0],[x+r,y,0]],profile)
}

// The weather falls from the back of the fixed frame. Leave a throat
// under the nose and turn it down beyond the brickwork.
function sill(f,r,y){
  bed(f,0,r,y,[[-.152,-.14],[.048,-.14],[.06,-.126],[.071,-.14],[.098,-.14],
    [.107,-.13],[.107,-.058],[.092,-.043],[-.083,.003],[-.152,.003]])
}

// Each scroll of the capital springs from the astragal and rolls back
// over a smaller leaf. The shafts stop below the spring, at the neck.
function colonnette(f,x,b,y,r,z=0,limestone=false){
  const stations=(origin,mat,profile,creases)=>
    revolve(f,mat,profile.map(([v,a])=>[origin+v*r,a*r]),{x,z,steps:14,creases})
  const foot=b+1.35*r,neck=y-2.89*r
  stations(b,stone,[[0,1.44],[.45,1.44],[.65,1.24],[.78,1.33],[.94,1.28],[1.06,1.05],[1.35,1.02]],[1,2,4])
  revolve(f,limestone?lip:warm,[[foot,1.02*r],[neck,r]],{x,z,steps:16})
  stations(y,stone,[[-2.89,1],[-2.81,1.14],[-2.64,1.14],[-2.55,1],[-2.35,1.02],
    [-1.95,1.13],[-1.03,1.54],[-.67,1.63],[-.51,1.85],[-.31,1.85]],[1,2,3,7,8])
  const g=carving(f,{x,y,z,colour:'#cbb791',size:r})
  for(let i=-2;i<=2;i++){
    const a=i*pi/4
    const p=(u,v,d)=>[u*Math.cos(a)+d*Math.sin(a),v,d*Math.cos(a)-u*Math.sin(a)]
    const leaves=g.child(0,0,0,1,0,i%2?.93:1)
    leaves.skin([[-2.53,1,.14],[-2.05,1.29,.3],[-1.44,1.85,.57],
      [-1.18,2.04,.56],[-1.25,2.14,.39],[-1.42,2.12,.21]].map(([v,d,h])=>
      [-1,-.43,0,.43,1].map(u=>p(h*u,v+.15*u*u,d-.24*Math.abs(u)))))
    for(const k of sides){
      const arm=[p(0,-2.3,1.09),p(.34*k,-1.64,1.64),p(.55*k,-1.04,1.7),p(.45*k,-.79,1.64)]
      leaves.tube(arm,.108,{steps:5})
      leaves.oval(...arm[2],.197,.214,.192,6)
    }
  }
  bed(face(f,0,z),x,1.87*r,y,[[-1.59*r,-.34*r],[1.64*r,-.34*r],[1.87*r,-.22*r],
    [1.87*r,-.045*r],[1.79*r,0]],lip)
}

// The head belongs to the upper sash. Its lower rail slides in front
// of the inner one. Stop every bar at the actual shaped edge of its leaf.
function sash(f,path,small,fan,arch,clear=false){
  const [[a,b],[,spring]]=path,c=path.at(-1)[0],x=(a+c)/2,r=(c-a)/2
  const t=Math.max(...path.map(v=>v[1])),meeting=b+.49*(t-b),pen=draw(f)
  // A continuous pane behind the two sliding frames keeps the room
  // lighting together. The stone spandrels mask the corners of the head.
  const trim=stoneTrace(pen),plane=-.155
  if(clear){
    clearPane(face(f,0,plane+.13),x,(b+t)/2,2*r-.032,t-b-.032)
    // The inside staff bead, meeting rail and sash fastener show above
    // the half curtain. Close the back of each box against the lining.
    for(const k of sides)f.box(x+k*(r-.017),(b+t)/2,-.176,.035,t-b,.044,wood)
    for(const y of [b+.018,meeting,t-.018])f.box(x,y,-.176,2*r,.041,.045,wood)
    f.box(x,meeting+.024,-.203,.089,.017,.057,material('brass','#c4934a'))
    f.beam(x,meeting+.038,-.213,x+.061,meeting+.042,-.243,.012,'#d6a052')
  }else retain(f,'sash-pane',800).box(x,(b+t)/2,plane-.002,2*r-.032,t-b-.032,.004,glass)
  function bar(p,q,z,gauge){
    const u=gauge/2
    sweep(pen,bead,[p,q],[[-u,plane],[-u,z+.012],[.005-u,z+.017],[u-.005,z+.017],[u,z+.012],[u,plane]])
  }
  function leaf(ring,z,upper){
    const d=Math.min(.04,r*.18)
    const inside=depth=>upper&&arch?[[a+depth,ring[0][1]+depth],...arch(.053+depth),
      [c-depth,ring[0][1]+depth]]:insetContour(ring,depth)
    const rim=inside(d),line=inside(d+.009)
    trim.plane(wood,z,ring,[rim])
    trim.bevel(bead,rim,z,line,z-.012)
    trim.bevel(wood,line,z-.012,line,plane)
    const base=line[0][1],top=Math.max(...line.map(v=>v[1]))
    if(small)bar([x,base],[x,top],z-.025,.022)
    if(small||fan&&upper){
      const y=small?(base+top)/2:spring
      if(y>base&&y<top){
        const j=line.findIndex(p=>p[1]>=y)
        const [o,h]=line[j-1],[v,H]=line[j]
        const left=o+(y-h)*(v-o)/(H-h)
        bar([left,y],[2*x-left,y],z-.025,small?.023:.031)
      }
    }
    if(!upper)trim.bevel(wood,ring,z,ring,z-.03)
    else pen(wood,[a,meeting-.024,z],[c,meeting-.024,z],[c,meeting-.024,z-.039],[a,meeting-.024,z-.039])
  }
  leaf(rect(x,b,r,meeting+.018),-.129,false)
  leaf([[a,meeting-.024],...path.slice(1,-1),[c,meeting-.024]],-.092,true)
}

// Segmental over each sash in the low attic, over both lights together
// above the dining room. Each arc points gently at the central stone.
function lowArch(x,y,r,h){
  return samples(16,t=>{
    const u=2*t-1
    return [x+r*u,y+h*(1-.61*Math.abs(u)-.39*u*u)]
  })
}

function shoulder(x,b,r,t,seat){
  const turn=Math.min(.086,r*.23),drop=(t-seat)*.55
  const flank=k=>[[x+k*r,b],[x+k*r,seat],...samples(7,u=>{
    const a=pi*u*.5
    return [x+k*(r-turn*(1-Math.cos(a))),seat+drop*Math.sin(.91*a)]
  }).slice(1),[x+k*(r-turn),t]]
  return [...flank(-1),...flank(1).reverse()]
}

// Recess the main rebate, with a stopped hollow and a small fillet
// carried around the corners of the lintel and the curved shoulders.
function reveal(f,path,small,fan,arch,clear){
  const [[a,b]]=path,c=path.at(-1)[0]
  const inset=d=>arch?[[a+d,b+d],...arch(d),[c-d,b+d]]:insetContour(path,d)
  const cut=trace(f),bevel=inset(.024),lipLine=inset(.034)
  const woodLine=inset(.053)
  cut.bevel(lip,path,.012,bevel,-.013)
  cut.bevel(stone,bevel,-.013,lipLine,-.015)
  cut.bevel(shade,lipLine,-.015,woodLine,-.052)
  cut.bevel(stone,woodLine,-.052,woodLine,-.13)
  sash(f,woodLine,small,fan,arch,clear)
}

// Carry the host bond up between the arches. The spandrels over the
// entrance oriels instead belong to a single dressed rectangular slab.
function puncture(f,outline,holes,wall){
  if(wall){
    const fill=masonryFaces(f,wall)
    stoneTrace((_,...p)=>fill(...p)).plane(stone,0,outline,holes)
  }else trace(f).plane(stone,.012,outline,holes)
}

// Radial joints above the carved orders. The arch bricks die into the
// vertical joint shared by a pair, just as the stones do beneath them.
const stock=new Color('#ae8f69'),mortar=new Color('#7b6751')
function archRing(f,path,inner,outer,spacing,colour,clip=p=>p){
  const pen=draw(f),d=colour===stone?.012:.009
  let run=0
  section(path,[[inner,d],[outer,d]],(a,b,c,e)=>{
    const step=Math.hypot(b[0]-a[0],b[1]-a[1])
    // The recessed joint continues over a chord boundary. Give the two
    // shoulders separate normals to catch the light under the arch.
    function line(s){
      const t=(s-run)/step,gap=Math.abs(s-Math.round(s/spacing)*spacing)
      const depth=d-.005*Math.max(0,1-gap/.005)
      const at=(p,q)=>clip([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),depth])
      return [at(a,b),at(e,c)]
    }
    let start=run
    function strip(end){
      if(end<=start+.000001)return
      const [p,q]=line(start),[u,v]=line(end)
      const s=(start+end)/2
      const gap=Math.abs(s-Math.round(s/spacing)*spacing)
      pen(gap>.005?colour:colour===stone?shade:mortar,p,u,v,q)
      start=end
    }
    for(let j=Math.floor(run/spacing);j*spacing<run+step+.005;j++){
      for(const delta of [-.005,0,.005])strip(Math.min(run+step,j*spacing+delta))
    }
    strip(run+step)
    run+=step
  })
}

function roundel(f,x,y,r,z){
  const p=trace(f)
  const outer=circle(x,y,r),throat=circle(x,y,r*.86)
  p.bevel(stone,outer,z,throat,z-.029)
  p.plane(shade,z-.029,throat)
  const bloom=carving(f,{x,y,z:z-.029,size:1.48*r,colour:'#ddc8a4'})
  flower(bloom,5)
}

function lancets(f,r,b,t,n,style,spring,small){
  const segment=style==='segmental',oriel=style==='oriel'
  const pen=draw(f),cap=oriel?t-.107:t-.021
  const pitch=2*r/n,rad=pitch/2-Math.min(.077,pitch*.087)
  const y=spring??t-pitch*(segment?.2:.67)
  // Set out the nested arcs from their common centres. A fixed normal
  // offset at the tip would reverse the last chord on a narrow light.
  const rise=cap-y,R=(rad*rad+rise*rise)/(2*rad)
  const arc=i=>d=>{
    const u=(i-(n-1)/2)*pitch
    return segment?lowArch(u,y,rad-d,rise-d):archPath(u,y,rad-d,Math.sqrt(rise*rise-2*R*d+d*d),true,11)
  }
  const slots=Array.from({length:n},(_,i)=>{
    const u=(i-(n-1)/2)*pitch
    return [[u-rad,b+.018],...arc(i)(0),[u+rad,b+.018]]
  })
  puncture(f,rect(0,b,r,t),slots,oriel?null:brick)
  for(const [i,path] of slots.entries()){
    reveal(f,path,small,!segment,arc(i),style==='narrow'||style==='guest')
    const head=path.slice(1,-1)
    // A shared mitre at each apex. On the grouped heads the two
    // archivolts meet on the abacus instead of overlapping at the foot.
    const q=oriel?.042:pitch/2-rad
    const profile=[[0,.012],[.009,.022],[.023,.022],[.036,.012],[q,.012],[q,-.002]]
    sweep(pen,stone,path,profile)
    if(!oriel){
      const x=pitch*(i-(n-1)/2)
      // Clip the outer ring of voussoirs on the pier axes. Across the
      // apex the two halves meet on the same radial joint as the roll.
      function mitre([u,v,z]){
        return [Math.max(i?x-pitch/2:-Infinity,Math.min(i<n-1?x+pitch/2:Infinity,u)),v,z]
      }
      archRing(f,head,q-.002,q+.138,.317,stone,mitre)
      if(style!=='narrow')archRing(f,head,q+.138,q+.306,.077,stock,mitre)
    }else{
      for(const k of sides)roundel(f,head[0][0]+rad+k*rad*.72,t-.143,rad*.19,.026)
    }
    if(i)colonnette(f,pitch*(i-n/2),b,y,Math.min(.072,pitch*.078))
  }
  if(oriel){
    sweep(pen,stone,rect(0,b,r,t),[[0,.012],[.018,.042],[.047,.05],[.064,.061],[.086,.061],[.086,0]])
  }else for(const k of sides){
    const w=Math.min(.158,pitch*.171)
    f.box(k*(r+w/2),(y+b)/2,-.019,w,y-b,.058,dress)
    bed(f,k*(r+w/2-.034),w/2+.048,y,[[-.04,-.082],[.073,-.082],[.094,-.058],[.094,-.018],[.084,0]])
  }
}

// The dining-room arch protects a solid tympanum. Beneath it the
// lintels are horizontal and narrow in a little above each carved cap.
function squareHeads(f,r,b,t,n,style,spring,small){
  const dining=style==='dining',bay=style==='bay',dormer=style==='dormer'
  const width=2*r,pitch=width/n,rad=pitch/2-Math.min(.079,pitch*.087)
  const top=t-(dining?.38*r+.085:.065)
  const y=spring??top-(dining||bay?.446:.274)*pitch
  const arch=i=>d=>shoulder(pitch*(i-(n-1)/2),b+.023+d,rad-d,top-d,y).slice(1,-1)
  const holes=Array.from({length:n},(_,i)=>{
    const x=pitch*(i-(n-1)/2)
    return dining||bay?shoulder(x,b+.023,rad,top,y):rect(x,b+.023,rad,top)
  })
  if(dormer){
    const frame=retain(f,'dormer-case')
    trace(f).plane(wood,.012,rect(0,b,r,t),holes)
    for(const hole of holes){
      trace(f).bevel(bead,hole,.012,hole,-.13)
      sash(f,hole,true,false)
    }
    for(let i=0;i<=n;i++){
      const x=pitch*(i-n/2)
      frame.box(x,(b+t)/2,.048,.094,t-b,.106,'#563f2e')
      for(const d of [0,.112,.161])frame.box(x,t-d,.087,.122,.038,.145,'#826049')
    }
    return
  }
  if(dining){
    const arch=lowArch(0,t-.38*r,r,.38*r)
    const mouth=[[-r,b],...arch,[r,b]]
    const fill=masonryFaces(f,brick)
    for(const k of sides)stoneTrace((_,...p)=>fill(...p)).plane(stone,0,
      [[k*r,t],...arch.filter(([u])=>k*u>=0)])
    puncture(f,mouth,holes)
    const profile=[[0,.012],[.01,.043],[.028,.043],[.055,.019],[.08,.016],[.093,.031],
      [.108,.059],[.126,.073],[.148,.073],[.156,.065],[.156,0]]
    sweep(draw(f),stone,[[-r,y],...arch,[r,y]],profile)
    archRing(f,arch,.156,.359,.078,stock)
    for(const k of sides)f.box(k*(r+.073),(y+b)/2,-.009,.146,y-b,.05,dress)
  }else{
    puncture(f,rect(0,b,r,t),holes)
    const p=bay?.084:.127
    sweep(draw(f),stone,rect(0,b,r,t),[[0,.012],[.024,.033],[.039,.033],[.049,.013],[p,.013],[p,0]])
  }
  for(const [i,hole] of holes.entries()){
    reveal(f,hole,small,false,dining||bay?arch(i):undefined,style==='coffee')
    if(i)colonnette(f,pitch*(i-n/2),b,y,Math.min(.071,.077*pitch))
  }
  if(bay||dining)for(const k of sides){
    const x=k*(r-.015)
    bed(f,x,.098,y,[[-.032,-.053],[.049,-.053],[.071,-.034],[.071,0]])
    if(dining)flower(carving(f,{x:x+k*.132,y:y-.024,z:.061,size:.159}),5)
  }
}

function lead(f,path,depth=-.128){
  const edge=insetContour(path,.026)
  trace(f).bevel(stone,path,-.027,edge,depth)
  stoneTrace(glassFaces(f,640)).plane(leaded,depth,edge)
  diamondQuarries(f,edge,{z:depth+.008,gauge:.008,pitch:.158})
}

// The long stair light is divided by two blind bosses. Above them the
// cusps of the large lower opening part for two narrow spandrels and a
// pierced eye with a clear triangular pane above its head.
function stair(f,r,b,t){
  const y=t-2.14*r,arch=archPath(0,y,r,t-y,true,15)
  const mouth=[[-r,b],...arch,[r,b]],cut=trace(f)
  const fill=masonryFaces(f,brick)
  for(const k of sides)stoneTrace((_,...p)=>fill(...p)).plane(stone,0,
    [[k*r,t],...arch.filter(([u])=>k*u>=0)])
  sweep(draw(f),stone,mouth,[[-.055,-.027],[-.018,.017],[.017,.028],[.041,.028],[.061,.012],
    [.089,.025],[.104,.073],[.117,.079],[.146,.071],[.146,0]])
  const a=r-.055,d=b+(t-b)*.343
  const lower=shoulder(0,b+.08,a-.052,d-.187,d-.434)
  function shape(points){return points.map(([u,v])=>[u*a,y+v*a])}
  const point=[[0,1.018],[.18,.886],[.32,.703],[.365,.541],[.352,.418],[.562,.428],
    [.71,.346],[.843,.169],[.904,-.07]]
  const upper=[[-.904*a,d+.19],...shape(point.map(([u,v])=>[-u,v])).reverse(),
    ...shape(point.slice(1)),[.904*a,d+.19]]
  const eye=shape([[-.46,1.32],[-.302,1.337],[-.225,1.503],[0,1.556],[.225,1.503],
    [.302,1.337],[.46,1.32],[.267,1.235],[.16,1.103],[0,1.093],[-.16,1.103],[-.267,1.235]])
  const crown=shape([[-.41,1.534],[0,1.994],[.41,1.534],[0,1.699]])
  const spandrels=sides.map(k=>shape([[.23,.974],[.625,1.227],[.832,.564],[.477,.542],[.403,.775]]
    .map(([u,v])=>[u*k,v])))
  const holes=[lower,upper,eye,crown,...spandrels]
  const recess=insetContour(mouth,.05)
  cut.plane(stone,-.027,recess,holes)
  for(const hole of holes){
    const edge=insetContour(hole,.026)
    cut.bevel(stone,hole,-.027,edge,-.128)
    diamondQuarries(f,edge,{z:-.119,gauge:.008,pitch:.158})
  }
  // One clear protective sheet behind the tracery. The paired lower
  // bosses obscure it, but the top eye looks through to Beaumont Street.
  clearPane(f,0,(b+t)/2,2*r,t-b)
  // The surviving stained stair light is described by Iceni §4.11.
  // The coloured quarries here are conjectural. Centre each between
  // four cames, with the two saddle bars passing through clear rows.
  const pane=glassFaces(f,640),amber=new Color('#d99431'),ruby=new Color('#a63832')
  for(const row of [89,103,119,127,141,149]){
    const h=row*.079
    for(const i of [-2,0,2]){
      const x=i*.158
      pane(i?amber:ruby,[x,h-.074,-.124],[x+.074,h,-.124],[x,h+.074,-.124],[x-.074,h,-.124])
    }
  }
  for(const k of sides){
    const x=k*a*.463
    const rim=circle(x,d,.34*a),back=circle(x,d,.29*a)
    cut.bevel(lip,rim,.004,back,-.024)
    cut.plane(shade,-.024,back)
    flower(carving(f,{x,y:d,z:-.021,size:.53*a}),5)
  }
  const iron=retain(f,'stair-saddle')
  const bar=(y,u)=>iron.box(0,y,-.114,u,.022,.029,'#3f4140')
  bar((b+d-.17)/2,2*a-.099)
  bar((d+y+.19)/2,1.805*a)
}

function rose(f,r,b,t){
  const y=(b+t)/2,a=Math.min(r,(t-b)/2)-.014,outer=circle(0,y,a,64)
  puncture(f,rect(0,b,r,t),[outer],brick)
  const p=trace(f),throat=circle(0,y,.831*a,64)
  p.bevel(lip,outer,.003,circle(0,y,.95*a,64),.036)
  p.bevel(stone,circle(0,y,.95*a,64),.036,throat,-.027)
  const eye=circle(0,y,.278*a,26),holes=[eye]
  for(let i=0;i<8;i++){
    const angle=i*pi/4
    const leaf=[[0,.326],[-.153,.441],[-.204,.57],[-.184,.665],[-.108,.75],[0,.787],
      [.108,.75],[.184,.665],[.204,.57],[.153,.441]]
    holes.push(leaf.map(([u,v])=>[a*(u*Math.cos(angle)-v*Math.sin(angle)),y+a*(u*Math.sin(angle)+v*Math.cos(angle))]))
  }
  p.plane(stone,-.027,throat,holes)
  for(const hole of holes)lead(f,hole)
}

export function randolphLight(f,id,x,sillY,width,height,style,n=1,spring,small=false){
  if(costs)f=costs.part(f,id)
  const r=width/2,b=sillY,t=b+height
  const pointed=style==='lancet'||style==='guest'||style==='narrow'||style==='oriel'
  const segment=style==='segmental'
  const traceried=style==='stair'||style==='rose'
  const rise=spring!=null?t-spring:pointed?.67*width/n:segment?.2*width/n:style==='stair'?2.14*r:0
  small||=segment||style==='attic'||style==='dormer'
  const kind=traceried?'tracery':pointed?'pointed':segment?'segmental':'sash'
  f.opening({id,x,y:b+height/2,width,height,kind,lights:n,rows:small?4:2,bars:0,rise,sill:false},()=>{
    const g=face(f,x,0)
    if(style==='rose')return rose(g,r,b,t)
    if(style==='stair')stair(g,r,b,t)
    else if(pointed||segment)lancets(g,r,b,t,n,style,spring,small)
    else squareHeads(g,r,b,t,n,style,spring,small)
    if(style!=='dormer')sill(g,r+(style==='bay'||style==='oriel'?.086:.155),b)
  })
}

// Two concentric orders of dog-tooth, the inner cut into four small
// leaves. Start a half tooth from the mitre so the points turn together.
function toothCourse(f,arch,offset,depth,carved){
  const pen=mouldings(f)
  const stations=[]
  section(arch,[[offset,0],[offset+.01,0]],(a,b)=>{
    if(!stations.length)stations.push(a)
    stations.push(b)
  })
  for(const k of sides){
    const run=stations.filter(([u])=>u*k>=-1e-6)
    distribute(run,{count:carved?24:27,margin:.074},({point:[x,y],tangent:[u,v]})=>{
      const pos=(a,b,d)=>[x+a*u-b*v,y+a*v+b*u,depth+d]
      const tip=pos(0,0,carved?.071:.064)
      for(let i=0;i<4;i++){
        const a=i*pi/2
        const at=(l,d=0)=>pos(.05*(Math.cos(a)-l*Math.sin(a)),.05*(Math.sin(a)+l*Math.cos(a)),d)
        if(!carved)pen(lip,at(-1),at(1),tip)
        else{
          const mid=at(0,.023),heart=pos(.024*Math.cos(a),.024*Math.sin(a),.06)
          for(const j of sides){
            const corner=at(j),rib=at(.76*j,.026)
            pen(lip,mid,heart,rib)
            pen(stone,corner,rib,heart,tip)
            pen(shade,mid,at(0),corner,rib)
          }
        }
      }
    })
  }
}

// Both spandrels have sunk circular badges. The knotted strokes are
// traced as relief, without assigning a meaning to the monograms.
function badge(f,x,y,hand){
  const p=trace(f),ring=r=>circle(x,y,r)
  p.bevel(stone,ring(.358),.003,ring(.33),.058)
  p.plane(lip,.058,ring(.33),[ring(.291)])
  p.bevel(stone,ring(.291),.058,ring(.268),.015)
  p.plane(joint,.015,ring(.268))
  const g=carving(f,{x,y,z:.021,colour:'#e4d8bf'})
  const stroke=path=>g.tube(path,.021,{section:[[-1,0],[-.86,.79],[.8,.79],[1,0],[1,-.4],[-1,-.4]],caps:true})
  if(hand<0){
    stroke([[-.091,-.181,.006],[-.091,.105,.006],[-.047,.151,.02],[.045,.156,.03],
      [.093,.117,.036],[.106,.053,.026],[.052,.007,.01],[-.062,.007,.012],[.023,-.076,.026],[.144,-.128,.041]])
    stroke([[.133,.177,.026],[-.064,.183,.018],[-.141,.14,.02],[-.181,.052,.022],
      [-.17,-.052,.03],[-.106,-.12,.044],[-.033,-.15,.032],[.089,-.15,.01],[.148,-.093,.003],[.146,-.048,.01]])
  }else for(let i=0;i<4;i++){
    const a=i*pi/2
    const strokeAt=(u,v,d)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a),d]
    stroke([strokeAt(-.09,-.09,.014),strokeAt(.086,.092,.042),strokeAt(.075,.15,.029),
      strokeAt(0,.205,.014),strokeAt(-.078,.157,.018),strokeAt(-.096,.097,.038)])
  }
  for(const k of sides)flower(g.child(k*.207,.006,0,.092),4)
}

// POX0146869 resolves three lines on each black board. The narrow
// returned labels on the impost lie immediately above the boards.
function nameBoard(f,x,y){
  const paint='#26242a',gilt='#ecdbaa'
  const board=retain(f,'porch-nameboards')
  board.box(x,y,.036,.659,.806,.088,'#6d5638')
  board.box(x,y,.085,.632,.777,.023,paint)
  for(const [text,v,h,compression] of [['THE',.166,.124,.79],['RANDOLPH',-.056,.126,.56],['HOTEL',-.278,.122,.82]])
    inscription(f,{text,x,y:y+v,z:.097,height:h,advance:1.04,colour:gilt,
      transform:([u,v,d])=>[x+(u-x)*compression,v,d]})
}

function turret(f,x){
  f=retain(f,'porch-turret')
  f.box(x,5.488,-.142,.46,2.746,.452,brick)
  for(const y of [4.026,4.277,4.528]){
    const u=y-4.026
    f.box(x,y,.089-u*.107,.466,.243,.144-u*.078,dress)
    f.box(x,y+.124,.112-u*.107,.481,.048,.125-u*.061,dress,0,0,.37)
  }
  f.box(x,6.721,-.142,.469,.229,.458,dress)
  f.box(x,6.858,-.142,.52,.067,.514,'#716a5d')
  f.box(x,6.919,-.142,.487,.058,.478,dress)
}

function entranceArch(f,arch,y,r,w){
  const pen=draw(f)
  sweep(pen,stone,arch,[[0,-.156],[0,.037],[.026,.065],[.046,.065],[.057,.044],
    [.072,.008],[.189,.008],[.204,.028],[.214,.05],[.233,.053],[.257,.033],[.276,.019],
    [.299,.014],[.426,.014],[.44,.055],[.465,.069],[.483,.061],[.492,0]])
  toothCourse(f,arch,.131,.012,true)
  toothCourse(f,arch,.36,.016,false)
  archRing(f,arch,.491,.698,.078,stock)
  for(const k of sides){
    const x=k*(r+.091),edge=w/2
    const plinth=face(f,k*(edge+r)/2,0)
    plinth.box(0,-.084,-.042,edge-r,.717,.338,'#a09077')
    bed(plinth,0,(edge-r)/2,.521,[[-.019,-.25],[.119,-.25],[.119,-.187],[.052,0]],shade)
    colonnette(f,x,.28,y,.125,-.012,true)
    f.box(k*(r+.09),1.285,-.017,.225,2.148,.128,dress)
    bed(f,k*(edge+r)/2,(edge-r)/2,y,[[-.021,-.182],[.135,-.182],[.151,-.157],[.149,-.143],
      [.179,-.13],[.19,-.113],[.185,-.093],[.153,-.078],[.151,-.06],[.194,-.047],[.195,-.012],[.177,0]])
    const stop=carving(f,{x:k*(r+.36),y:y+.127,z:.05,size:.266,colour:'#cbb898'})
    flower(stop,6)
    badge(f,k*(edge-.858),y+1.935,k)
    nameBoard(f,k*(r+.663),y-.797)
    turret(f,k*(edge-.23))
  }
}

function vestibule(f,r,b,spring,arch,z,side){
  // The rear screen closes the pointed barrel. The side door has only
  // one order of stone in front of its tall glazed transom.
  const pen=draw(f),outline=[[-r,b],...arch,[r,b]]
  sweep(pen,stone,outline,[[0,z],[0,side?-.027:-.15]])
  const doorTop=side?2.89:b+hotelDoors.height,span=side?2*r-.106:hotelDoors.width
  const opening=rect(0,b+.044,span/2,doorTop)

  const q=trace(f)
  const border=insetContour(outline,.044)
  q.plane(wood,z,outline,[border])
  q.bevel(bead,border,z,border,z-.033)
  // Sidelights merge into the fan. Follow the arch right across the
  // screen so the upper corners have no concealed rectangular pane.
  if(side)sheet(f).plane(glass,z-.034,[...border,...opening.slice().reverse()])
  else{
    const pane=face(f,0,z+.096),top=arch[arch.length>>1][1]
    clearPane(pane,0,(doorTop+top)/2,2*r,top-doorTop)
    for(const k of sides)clearPane(pane,k*(r+span/2)/2,(b+doorTop)/2,r-span/2,doorTop-b)
  }
  doorway({box:f.box},{id:'leaves',z,width:span,height:doorTop-b,sill:b,paint:'#493125',
    trim:'#613f2d',kind:side?'panelled':'clear',paired:true,walkThrough:side?false:'both'})
  if(!side)for(const k of sides){
    // The fixed pair folds inward at the stops. Glaze the actual open
    // leaves, including a reflecting face in each direction.
    const w=span/2-.012,h=doorTop-b-.009
    const leaf=face(f,k*(span/2-.006),z-w/2,-k*pi/2)
    leaf.obstacle(0,0,w,.06)
    leaf.obstacle(-k*w*(knobStation('clear')-.5),.069,.072,.078)
    for(const a of sides)clearPane(face(leaf,0,.13*a,a<0?pi:0),0,b+.005+1.5725*h/2.15,.636*w,.809*h/2.15)
  }
  const radius=(r*r+(arch[arch.length>>1][1]-spring)**2)/(2*r)
  for(const k of sides){
    const x=k*r*.333
    const y=spring+Math.sqrt(radius**2-(radius-r+Math.abs(x))**2)-.059
    sweep(pen,bead,[[x,doorTop],[x,y]],[[-.021,z-.034],[-.021,z+.014],[.021,z+.014],[.021,z-.034]])
    if(!side)for(const level of [1.02,doorTop]){
      const a=span/2,u=level<spring?r:r-radius+Math.sqrt(radius**2-(level-spring)**2)
      sweep(pen,wood,[[k*a,level],[k*u,level]],[[-.04,z-.034],[-.04,z+.019],[.04,z+.019],[.04,z-.034]])
    }
  }
  if(side){
    sweep(pen,stone,outline,[[0,-.027],[0,.015],[.032,.042],[.058,.045],[.087,.016],[.189,.016],[.189,0]])
    bed(f,0,r+.168,b,[[-.14,-.847],[.188,-.847],[.188,-.051],[.212,-.038],[.212,-.016],[.193,0]],shade)
  }
}

export function randolphDoor(f,id,x,width,height,depth){
  if(costs)f=costs.part(f,id)
  const side=depth==='magdalen',r=width/2,b=side?.18:porch.sill+porch.treads.length*porch.rise
  const y=side?4.08:2.36,z=side?-.104:porch.screen-depth
  const base=side?b:porch.sill
  const cut=f.aperture({x,width,base,top:height,part:id,through:!side})
  f.part(id,{kind:'entrance',x,y:(base+height)/2,width,height:height-base,sill:b,depth:cut,z,paired:true,
    ...(!side?{leaf:'clear',walkThrough:'both',leafHeight:hotelDoors.height}:{})})
  const g=face(f,x,0),arch=archPath(0,y,r,height-y,true,22)
  const fill=masonryFaces(g,brick)
  for(const k of sides)stoneTrace((_,...p)=>fill(...p)).plane(stone,0,
    [[k*r,height],...arch.filter(([u])=>k*u>=0)])
  vestibule(g,r,b,y,arch,z,side)
  if(side)return
  entranceArch(g,arch,y,r,f.w)
  for(const [i,nose] of porch.treads.entries()){
    const top=porch.sill+(i+1)*porch.rise,back=porch.treads[i+1]??z-.12
    bed(g,0,r,top,[[back,-top-.1],[nose-.022,-top-.1],[nose-.022,-.04],
      [nose,-.029],[nose,-.011],[nose-.012,0]],i===porch.treads.length-1?stone:new Color('#b8a789'))
  }
}

// The end blocks share one masonry section on each side of the oriel.
// These same measurements set out the isolated workshop cuts.
export function randolphDetail(f,id,x){
  if(id==='entrance')randolphDoor(f,id,x,porch.width,4.52,porch.depth)
  else if(id==='stair')randolphLight(f,id,x,6.657,1.134,6.682,'stair')
  else if(id==='rose')randolphLight(f,id,x,20.317,1.236,1.236,'rose')
  else if(id==='dining-left'||id==='dining-right')randolphLight(f,id,x,1.18,1.974,3.997,'dining',2,4.28)
  else if(id==='first-left'||id==='first-right')randolphLight(f,id,x,6.674,1.078,2.888,'lancet',1,8.57)
  else throw Error('Unknown Randolph opening '+id)
}
