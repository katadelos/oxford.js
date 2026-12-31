import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {stockSection,stockLoft} from '../architecture/geometry/stock.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {carving} from '../architecture/ornament/relief.js'
import {ivy} from '../landscape/shoots.js'

const rubble=material('rubble','#b09f80'),ash=material('weatheredAshlar','#c4ad88')
const iron=material('iron','#353430'),oak=material('wood','#403a30')
const ridge=stockSection('parks-garden-ridge',[
  [-.5,-.5],[.5,-.5],[.5,.205],[.426,.352],[0,.5],[-.426,.352],[-.5,.205]])(ash)
const drip=stockSection('parks-garden-drip',[
  [-.5,-.403],[-.492,-.5],[-.456,-.5],[-.45,-.389],[-.43,-.389],[-.425,-.5],
  [.425,-.5],[.43,-.389],[.45,-.389],[.456,-.5],[.492,-.5],[.5,-.403],
  [.5,.262],[.47,.5],[-.47,.5],[-.5,.262]])(ash)
const board=stockSection('parks-gate-boarding',[
  [-.5,-.5],[.5,-.5],[.5,.439],[.466,.5],[-.466,.5],[-.5,.439]])(oak)

function frame(s,[a,b],[A,B]){
  const x=(a+A)/2,z=(b+B)/2
  const f=face(s.level(x,z),x,z,Math.atan2(b-B,A-a))
  f.w=Math.hypot(A-a,B-b)
  return f
}

// Horizontal beds in the tall rubble covering read as stripes of very
// different widths when looking up the slope. The narrow head stones
// bind across the ridge. Recess both ends of each face into the joint.
function stoneSection(name,low,high){
  return stockLoft('parks-wall-'+name,[-.5,-.483,.483,.5].map(x=>{
    const cut=Math.abs(x)===.5?.014:0
    return [[-low+cut,-.5],[low-cut,-.5],[low+.009-cut,-.447],
      [high+.008-cut,.398],[high-.013-cut,.5],[-high+.013+cut,.5],
      [-high-.008+cut,.398],[-low-.009+cut,-.447]].map(([z,y])=>[x,y,z])
  }))
}
const split=stoneSection('split',.49,.48)
const slope=stoneSection('weathering',.49,.335)
const toe=stoneSection('batter',.49,.438)
const cover=stockSection('parks-cap-bed',[[-.5,-.5],[.5,-.5],[.081,.5],[-.081,.5]])(
  material('rubble','#837862'))
const binders=['#b5a387','#aa997d','#baab8e','#ac9b80','#afa083']
const shaded=['#93846b','#95886f','#877c68','#9a9079','#9f9279']
const bond=[.438,.33,.524,.273,.461,.584,.362,.357,.632,.305,.492,.397,.546]
// A split edge, a knocked-off corner and broad bedding faces. Repeat
// the shapes at the opposite face so the header reads through the wall.
const shapes=[
  [[-.48,-.42],[-.36,-.5],[.42,-.48],[.5,-.32],[.46,.45],[.28,.5],[-.42,.472],[-.5,.303]],
  [[-.5,-.35],[-.39,-.462],[.253,-.5],[.5,-.362],[.442,.29],[.36,.49],[-.288,.5],[-.489,.412]],
  [[-.471,-.487],[-.19,-.5],[.39,-.431],[.497,-.19],[.477,.416],[.087,.489],[-.401,.496],[-.499,.15]],
  [[-.486,-.424],[-.236,-.485],[.412,-.495],[.498,-.258],[.499,.4],[.279,.47],[-.334,.5],[-.492,.322]]
]
function fragments(name,batter){
  return shapes.map((shape,i)=>stockLoft('parks-'+name+'-'+i,[-.5,-.458,.458,.5].map(z=>{
    const rim=Math.abs(z)===.5
    return shape.map(([x,y])=>[x*(rim?.943:1),y*(rim?.901:1),z*(1-batter*(y+.5))])
  })))
}
const rough=fragments('rag',.009),roughSlope=fragments('coping',.285)

// Break joints between adjacent beds. A large binder can span two
// courses. On its neighbours a few thin packing stones bring the bed
// back to level, some set across the grain of the work below.
function field(place,width,y,h,course){
  let x=-width/2
  for(let i=course*5;x<width/2-.001;i++){
    const len=bond[i%bond.length]*.84
    const w=width/2-x<len+.176?width/2-x:len
    function block(u,b,l,t,j){
      const shape=rough[(i+course+j)%rough.length]
      const tint=binders[(i+2*course+j)%binders.length]
      const d=[.572,.56,.579,.586,.568,.561,.582][(i+j)%7]
      place(u+l/2,b+t/2,l-.004,t-.003,d,shape(material('rubble',tint)))
    }
    const gap=[.56,.384,0,.592,.529,0,.43,.472,.634,0,.461][(i+course)%11]
    if(!gap)block(x,y,w,h,0)
    else{
      const lower=h*gap
      block(x,y,w,lower,0)
      if(w>.374){
        const split=w*(i%2?.56:.414)
        block(x,y+lower,split,h-lower,1)
        block(x+split,y+lower,w-split,h-lower,2)
      }else block(x,y+lower,w,h-lower,1)
    }
    x+=w
  }
}
function lift(place,w,y,h,d,index,shape,colours){
  let x=-w/2
  for(let i=index*3;x<w/2-.001;i++){
    const width=bond[i%bond.length]*(shape===slope?.765:1)
    const len=w/2-x<width+.191?w/2-x:width
    const tone=colours[(i+index)%colours.length]
    const depth=d+[.006,.015,0,.009,.019,.002,.008][i%7]
    const piece=shape===slope?roughSlope[(i+index)%4]:shape
    place(x+len/2,y+h/2,len-.005,h-.004,depth,piece(material('rubble',tone)))
    x+=len
  }
}
function incline(f,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle)
  return (x,y,w,h,d,tint)=>f.box(x*c-y*s,x*s+y*c,0,w,h,d,tint,0,angle)
}
// POX0411085–88 and March 2026, Warden's garden. Unlike the thinner
// pitched caps inside Trinity, these rise almost a metre. The dark,
// hard weathering courses come out above a thin stone drip. Carry them
// across the head of the little door. The gauge, batter and overlaps
// of the individual stones are estimated from the surviving faces.
function coping(place,b,w,h=.716){
  const n=Math.max(1,Math.round(w/.756)),dx=w/n
  place(0,b+.038,w+.016,.076,.638,drip)
  const base=b+.076
  place(0,base+h/2,w+.017,h,.56,cover)
  let low=base
  for(const [i,fraction] of [.328,.572,.808,1].entries()){
    const top=base+h*fraction
    lift(place,w,low,top-low,.613*(1-.815*(low-base)/h),i,slope,shaded)
    low=top
  }
  place(0,low-.008,w+.019,.052,.127,ash)
  for(let i=0;i<n;i++)place(dx*(i+.5)-w/2,low+.037,dx-.006,.092,.19,ridge)
}

// Carry a continuous rake from each survey station to the next. The
// lengths belong to the bed, so that the arrises meet across changes
// in ground level. Patches are stationed on that same broken line.
export function parksBoundary(s,from,to,patches=[],b=2.36,turns=[]){
  const line=[from,...turns,to],spans=[]
  let total=0
  for(let i=1;i<line.length;i++){
    const f=frame(s,line[i-1],line[i]),n=Math.ceil(f.w/12)
    for(let j=0;j<n;j++){
      const a=f.w*(j/n-.5),c=a+f.w/n
      const head=t=>groundLevel(f,t,0)+b+(line[i-1][2]??0)*(.5-t/f.w)+(line[i][2]??0)*(.5+t/f.w)
      const lo=head(a),hi=head(c)
      const m=face(f,(a+c)/2,0),angle=Math.atan2(hi-lo,c-a)
      const width=Math.hypot(c-a,hi-lo),height=(lo+hi)/2
      const bed=incline(m,angle)
      const place=(x,y,w,h,d,col)=>bed(x+height*Math.sin(angle),y,w,h,d,col)
      place(0,(height-1)/2,width+.043,height+1,.529,rubble)
      m.obstacle(0,0,c-a,.575)
      // Darken and widen the foot before the coursing draws in. The
      // broader stones above the foot include shorter through binders.
      const foot=height-b
      lift(place,width,foot-.192,.327,.669,1,toe,shaded)
      lift(place,width,foot+.135,.285,.617,2,toe,shaded)
      let y=foot+.42
      const levels=[.329,.402,.312,.386,.361,.257]
      const unit=(b-.42)/levels.reduce((sum,h)=>sum+h,0)
      for(const [k,gauge] of levels.entries()){
        const h=gauge*unit
        field(place,width,y,h,k)
        y+=h
      }
      const rise=b<2.2?.657:.716
      coping(place,height,width,rise)
      spans.push({f:m,offset:total,w:c-a,lo,hi,rise})
      total+=c-a
    }
  }
  for(const [fraction,length,drop] of patches){
    const u=total*fraction
    const span=spans.find(p=>p.offset+p.w>=u)
    const {f,offset,w,lo,hi,rise}=span,t=(u-offset)/w,y=lo+(hi-lo)*t
    ivy(face(f,w*(t-.5),0),[[0,y-drop/2,.293,length*.56,drop/2+.123],[0,y+.187,.274,length,.248],
      [-length*.23,y+.66*rise,.169,length*.78,.213],[length*.11,y+rise+.02,.078,length*.65,.16]])
  }
}

// Board, tongue, ledges and heel straps share the open or closed
// leaf's coordinate system. The screws through the strap follow it
// all the way to the pin when viewed edge-on from the garden.
export function boardedGate(f,x,k,width,top,open=false){
  const hinge=face(f,x,open?-.481:0,open?k*pi/2:0)
  const n=Math.round(width/.146),pitch=width/n
  const base=.081,h=top-base,z=open?.042:.007
  hinge.obstacle(k*width/2,z,width,.113)
  hinge.box(k*width/2,h/2+base,z,width-.012,h,.054,oak)
  for(let i=0;i<n;i++){
    const u=k*pitch*(i+.5)
    hinge.box(u,h/2+base,z,h,pitch-.004,.083,board,0,pi/2)
    for(const v of [base+.232,top-.231])hinge.ball(u,v,z+.044,.008,.008,.004,iron)
  }
  hinge.box(k*width/2,top+.012,z,width-.004,.034,.117,oak)
  hinge.beam(.129*k,base+.286,z-.083,(width-.129)*k,top-.287,z-.083,.083,oak)
  for(const y of [base+.226,top-.225]){
    hinge.box(k*width/2,y,z-.081,width-.024,.151,.079,oak)
    hinge.box(k*width*.333,y,z-.128,width*.668,.061,.014,iron)
    hinge.cyl(0,y,z-.124,.025,.025,.162,iron,12)
    hinge.cyl(0,y-.11,z-.124,.023,.023,.064,iron,12)
    hinge.box(-k*.041,y-.141,z-.124,.133,.023,.027,iron)
    for(let i=1;i<5;i++)hinge.ball(k*width*.141*i,y,z-.138,.011,.011,.008,iron)
  }
  if(k>0){
    const u=width-.126,g=carving(hinge,{x:u,y:1.074,z:z+.047,colour:iron,range:90})
    g.block(0,0,-.009,.094,.157,.017,.005)
    g.oval(0,.016,.043,.029,.028,.027)
    g.tube(Array.from({length:20},(_,i)=>[.057*Math.sin(i*pi/10),.06*Math.cos(i*pi/10)-.031,.051]),
      .006,{loop:true})
    for(const v of [-.053,.057])g.oval(0,v,.009,.006,.006,.003)
  }
}

function wicket(s,from,to){
  const f=frame(s,from,to),b=2.432,w=1.156
  const sill=Math.max(groundLevel(f,-w/2),groundLevel(f,w/2))+.055
  f.box(0,sill-.142,0,w,.284,.648,ash)
  for(const k of sides){
    const side=(f.w-w)/2,u=k*w/2
    f.box(u+side*k/2,(b-1)/2,0,side,b+1,.54,rubble)
    f.obstacle(u+side*k/2,0,side,.54)
    const bed=stoneBed(f,{joint:.006,arris:.005,range:380})
    for(let i=0;i<8;i++){
      const y=sill+(b-sill)*i/8,t=y+(b-sill)/8,x=u+k*(i%2?.254:.366)
      bed.stone([[u,y],[x,y],[x,t],[u,t]],.284,.568,ash)
    }
  }
  const g=face(f,-w/2+.009,0)
  g.box(w/2,b-.112,0,w,.224,.443,oak)
  boardedGate(g,0,1,w-.017,b-.183)
  coping(incline(f),b,f.w)
}

// Warden's garden, 1904. Two distinct breaks in the enclosure.
// March 2026 panoramas looking east from the Trinity and St John's
// sides. The long coping bridges the small wicket. At the gardeners'
// house the leaves stand between piers and carry no coping.
export function wadhamBoundary(s){
  const cottage=[509.34,-136.91]
  const south=[482.79,-203.21],door=[503.5,-153],a=frame(s,south,door),b=frame(s,door,cottage)
  const left=a.survey(a.w/2-1.17,0),right=b.survey(1.17-b.w/2,0)
  parksBoundary(s,south,left,[[.063,2.393,.375],[.21,1.553,.252],[.43,2.165,1.854],
    [.46,1.473,.548],[.634,1.672,.253],[.891,1.216,.559]],2.432,
    [[487.134,-193,.058],[493.412,-177,.026],[499.773,-161,-.028]])
  wicket(s,left,right)
  parksBoundary(s,right,cottage,[[.089,1.106,.661],[.56,1.287,.349]],2.432,[[506.389,-145,.018]])

  const end=[480.03,-223.94],bend=[475.42,-230.2]
  const axis=frame(s,bend,end),g=face(axis,axis.w/2-4.76,0)
  const joint=axis.survey(axis.w/2-4.76,0)
  parksBoundary(s,bend,joint,[[.32,.79,.516]],2.127)
  for(const [x,w] of [[.166,.332],[3.464,.335],[4.651,.218]]){
    g.box(x,.879,0,w,3.082,.523,rubble)
    g.box(x,2.463,0,w+.051,.086,.603,drip)
    g.obstacle(x,0,w,.523)
  }
  for(const k of sides)boardedGate(g,1.815-k*1.476,k,1.472,2.378)
  boardedGate(g,3.641,1,.892,2.217)
  g.box(4.087,2.313,0,.912,.171,.504,ash)
  parksBoundary(s,[469.85,-242.6],bend,[[.122,.683,.399]],2.127)
  parksBoundary(s,[463,-245],[469.85,-242.6],[[.509,1.364,.45]],2.127)
}

// OS north, side passage beyond Staircase 9. Hold the northern pier
// against the blank south gable. The OS range south of the passage
// sits much farther forward than the reconstructed Holywell inn.
// The return to its gable, pier caps and folded leaves are inferred.
export function sideEntrance(s){
  const f=face(s.level(547.32,-55.04),547.32,-55.04,.35-pi/2)
  for(const k of sides){
    const q=face(f,k*1.961,0)
    q.obstacle(0,0,.664,.666)
    q.box(0,1.15,0,.608,2.511,.606,rubble)
    for(let j=0;j<8;j++)q.box(0,.14+j*.299,0,.647,.293,.646,split(ash))
    q.box(0,.016,0,.746,.392,.75,ash)
    q.box(0,.241,0,.726,.069,.741,drip)
    q.box(0,2.437,0,.803,.127,.804,drip)
    q.box(0,2.538,0,.718,.075,.731,ash)
    q.box(0,2.637,0,.691,.124,.712,slope(ash))
    boardedGate(f,k*1.603,-k,1.592,2.235,true)
    // The pin of the folded leaf is just behind the rear arris.
    for(const y of [.307,2.01])q.box(-k*.359,y,-.383,.158,.066,.241,iron)
  }
  const a=f.survey(2.191,0),b=[551.786,-46.821]
  for(const wall of [frame(s,a,b),frame(s,b,[556.36,-48.301])]){
    wall.box(0,.733,0,wall.w+.18,2.65,.468,rubble)
    wall.box(0,2.109,0,wall.w+.24,.106,.53,drip)
    const n=Math.ceil(wall.w/.582),pitch=wall.w/n
    for(let i=0;i<n;i++)wall.box((i+.5-n/2)*pitch,2.214,0,pitch-.006,.109,.541,slope(ash))
    wall.obstacle(0,0,wall.w,.469)
  }
}

// St John's, west forecourt. POX0064460 shows the exposed ragstone
// below the massive, almost flat weathering. POX0108679 gives the
// taller square bond stones breaking the line of the cap at intervals.
const weathering=stockSection('johns-west-cap',[
  [-.5,-.41],[-.481,-.5],[.481,-.5],[.5,-.41],[.5,-.318],
  [.367,.423],[.302,.5],[-.302,.5],[-.367,.423],[-.5,-.318]])(ash)

export function forecourtWall(p,[x,z],[X,Z]){
  const f=face(p,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  const w=Math.hypot(X-x,Z-z),bays=Math.round(w/6.46)
  f.obstacle(0,0,w,.597)
  for(let i=0;i<bays;i++){
    const a=w*(i/bays-.5),b=a+w/bays,m=face(f,(a+b)/2,0)
    const low=groundLevel(f,a,0),high=groundLevel(f,b,0)
    const angle=Math.atan2(high-low,b-a),length=Math.hypot(high-low,b-a)
    const base=(low+high)/2,bed=incline(m,angle)
    const place=(x,y,w,h,d,col)=>bed(x,y+base,w,h,d,col)
    place(0,.222,length+.004,1.094,.533,rubble)
    let y=-.163
    for(const [j,h] of [.192,.187,.203,.168,.182].entries()){
      field(place,length,y,h,j+i)
      y+=h
    }
    const n=Math.round(length/.83),dx=length/n
    for(let j=0;j<n;j++)place(dx*(j+.5)-length/2,y+.158,dx-.005,.316,.661,weathering)
    if(i){
      f.box(a,low+1.022,0,.301,.264,.442,ash)
      f.box(a,low+1.157,0,.331,.044,.467,drip)
    }
  }
}
