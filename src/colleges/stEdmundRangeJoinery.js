import {Color} from 'three'
import {face,gradedSill,sides} from '../architecture/range.js'
import {material,reliefColour,boardColour} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {section,archPath} from '../architecture/profiles.js'
import {cap,loft,revolve,sweep,samples} from '../architecture/geometry/surfaces.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {arcSteps} from '../architecture/geometry/curves.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {glassFaces,openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {retain} from '../core/placement.js'

const stone=reliefColour('#d5c19b','ashlar'),soffit=reliefColour('#b19b79','ashlar')
const white=reliefColour('#d4ccaf','paint'),iron=reliefColour('#39332a','iron')
const brass=reliefColour('#a38349','brass')
const rectangle=(x,y,u,v)=>[[x,y],[x,v],[u,v],[u,y]]
const pitch=.518
const glazing=reliefColour('#809292')

// RCHME, Oxford pp.100–103, N range. Choose where the short radius
// gives way to the crown. Its tangent and the point at the top fix
// the large centre. Every offset reduces both radii about these same
// centres. Only the final angle at the meeting of the two halves moves.
function fourCentres(w,spring,rise,r,a){
  const u=w-r+r*Math.cos(a),v=r*Math.sin(a)
  const b=Math.PI-a-2*Math.atan2(rise-v,u),R=u/(Math.cos(a)-Math.cos(b))
  const dx=u-R*Math.cos(a),dy=v-R*Math.sin(a)
  const n=arcSteps(r,a,.0004),m=arcSteps(R,b-a,.0004)
  return d=>{
    const end=Math.acos(-dx/(R-d))
    const arc=samples(n,t=>[w-r+(r-d)*Math.cos(t*a),spring+(r-d)*Math.sin(t*a)])
    const crown=samples(m,t=>{
      const k=a+t*(end-a)
      return [dx+(R-d)*Math.cos(k),spring+dy+(R-d)*Math.sin(k)]
    })
    const half=[...arc,...crown.slice(1,-1)]
    return [...half.map(([x,y])=>[-x,y]),[0,crown.at(-1)[1]],...half.reverse()]
  }
}

// Oxford College Archives, St Edmund Hall group (st_edmund_hall.jpg,
// undated). The small panes on the cottage and the court continue up
// into the head. Two columns, four tiers on the cottage. Five tiers on
// the taller north lights (compare Geograph 7389876). The sections,
// iron pivots and paint are reconstructions; the mitres meet the same
// curve at the stone, the fixed bead and the moving casement.
function chamberLight(f,height,tiers,pointed=false){
  const draw=mouldings(f,800),frame=stoneTrace(draw)
  const radius=.216,rise=.161,steps=arcSteps(radius,Math.PI/2,.0005)
  const curve=pointed&&fourCentres(radius,height-.052-rise,rise,.118,.94)
  const rim=d=>pointed?[[d-radius,.043+d],...curve(d),[radius-d,.043+d]]:
    openingContour({width:2*(radius-d),sill:.043+d,head:height-.052-d,rise:rise-d,steps})
  const cut=rim(0),front=.055
  frame.plane(stone,front,rectangle(-pitch/2,0,pitch/2,height),[cut])
  let path=cut,z=front
  function fold(points,colour){
    for(const [offset,depth] of points){
      const next=rim(offset)
      frame.bevel(colour,path,z,next,depth)
      path=next
      z=depth
    }
  }
  fold([[.004,.051],[.004,.045],[.012,.045],[.012,.041],[.019,.038],[.028,.029],
    [.034,.014],[.035,.001]],stone)
  fold([[.035,-.049],[.041,-.056],[.041,-.091]],soffit)
  fold([[.045,-.087],[.051,-.087],[.055,-.091],[.055,-.101],[.058,-.101],
    [.058,-.094],[.061,-.091],[.077,-.091],[.08,-.094],[.08,-.108],[.087,-.119]],white)
  stoneTrace(glassFaces(f,800)).plane(glazing,z,path)
  const h=path[path.length>>1][1],y=path[0][1],w=-path[0][0]
  // A 7 mm flat between two putty bevels. Each cross rail is scribed
  // into the side of the upright rather than running through its face.
  const bar=[[-.011,z-.001],[-.005,z+.011],[-.0035,z+.013],[.0035,z+.013],[.005,z+.011],[.011,z-.001]]
  const rail=points=>section(points,bar,(...p)=>draw(white,...p))
  rail([[0,y],[0,h]])
  for(let i=1;i<tiers;i++){
    const v=y+(h-y)*i/tiers
    for(const k of sides)rail([[k*.004,v],[k*w,v]])
  }
  const x=-w-.025
  for(const v of [y+.11,h-.19]){
    const barrel=[[v-.034,.005],[v-.031,.008],[v-.005,.008],[v-.004,.006],
        [v+.004,.006],[v+.005,.008],[v+.031,.008],[v+.034,.005]]
    revolve(f,iron,barrel,{x,z:-.084,steps:8,range:185,caps:true})
  }
}

const nose=profile(-.063,-.122).projection(.168).drip(.016,.009)
  .projection(.031).line(.005,.005).fillet(.061).line(-.005,.005).weather(.098,.051).points

// The label dies into a short outward return. Its hollow and the
// narrow underside fillet turn down both sides, including the stops.
function label(f,x,head,w,drop){
  const dx=w/2+.149,y=head+.108,v=y-drop
  const rail=[[x-dx-.128,v],[x-dx,v],[x-dx,y],[x+dx,y],[x+dx,v],[x+dx+.128,v]]
  const draw=mouldings(f,640)
  const shape=[[-.035,-.007],[-.035,.086],[-.027,.095],[-.011,.099],[-.002,.111],
    [.002,.136],[.008,.138],[.008,.155],[.042,.155],[.047,.15],[.077,-.007]]
  section(rail,shape,(...p)=>draw(stone,...p),p=>cap(draw,stone,p))
}

function dressLights(f,x,base,height,width,hood){
  const frame=stoneBed(f,{joint:.008,arris:.004})
  const head=base+height
  for(const k of sides){
    const jamb=(a,b)=>rectangle(x+k*width/2,a,x+k*(width/2+.124),b)
    frame.bed(jamb(base,head),.055,.11)
    const n=Math.ceil(height/.51)
    for(let i=0;i<n;i++)frame.stone(jamb(base+i*height/n,base+(i+1)*height/n),.055,.11)
  }
  frame.block(rectangle(x-width/2-.124,head,x+width/2+.124,head+.104),.056,.117,stone)
  const span=width/2+.159
  course(f,stone,[[x-span,base,0],[x+span,base,0]],nose)
  if(hood)label(f,x,head,width,.292)
}

export function chambers(f,base,height,stations,hood=false,tiers=5){
  const places=[],arched=[]
  for(const [id,x,lights,pointed] of stations){
    const width=pitch*lights
    f.opening({id,x,width,height,y:base+height/2,kind:'tracery',lights,rise:.161,bars:0},()=>{
      const row=pointed?arched:places
      for(let i=0;i<lights;i++)row.push({x:x+pitch*(i-(lights-1)/2),y:base})
      dressLights(f,x,base,height,width,hood)
    })
  }
  repeatRelief(f,places,g=>chamberLight(g,height,tiers))
  repeatRelief(f,arched,g=>chamberLight(g,height,tiers,true))
}

// Cut the dormer front right to the spring of the triangular gable,
// with a much deeper solid apron than the chambers in the wall below.
export function atticFront(g,base,lift,lights){
  const height=lift-.393,width=lights*pitch
  g.opening({id:'lights',kind:'tracery',width,height,x:0,y:base+.32+height/2,lights,rise:.161,bars:0},()=>{
    repeatRelief(g,Array.from({length:lights},(_,i)=>({x:pitch*(i-(lights-1)/2),y:base+.32})),
      f=>chamberLight(f,height,4))
  })
  course(g,stone,[[-width/2-.06,base+.32,0],[width/2+.06,base+.32,0]],nose)
  label(g,0,base+lift-.073,width,.188)
}

// Scribe every board to the actual four-centred or elliptical head.
// Keep the timber bed behind the V joints. Ironwork inferred from local
// battened oak leaves, not resolved in the dark stair mouths of the plate.
function boarded(g,y,head){
  const draw=mouldings(g,380),grain=boardColour('#583e2d',([x,y])=>[y,x])
  const width=1.076/7
  for(let i=-3;i<=3;i++){
    const x=i*width,a=x-width/2+.0015,b=x+width/2-.0015
    const top=u=>{
      const j=head.findIndex(([p])=>p>=u),[l,h]=head[j-1],[r,t]=head[j]
      return h+(t-h)*(u-l)/(r-l)
    }
    const board=(l,r)=>[[l,y+.012],[l,top(l)],...head.filter(([p])=>p>l&&p<r),[r,top(r)],[r,y+.012]]
    const p=board(a+.003,b-.003)
    stoneTrace(draw).plane(grain,-.166,p)
    for(const [u,v] of [[a,a+.003],[b,b-.003]]){
      draw(grain,[u,y+.012,-.17],[v,y+.012,-.166],[v,top(v),-.166],[u,top(u),-.17])
      draw(grain,[u,y+.012,-.191],[u,y+.012,-.17],[u,top(u),-.17],[u,top(u),-.191])
    }
  }
  for(const v of [y+.359,y+1.661]){
    const outline=[[-.523,.033],[-.438,.033],[-.146,.021],[.03,.018],[.061,.036],[.092,.018],[.108,0]]
    const strap=[...outline,...outline.slice(0,-1).reverse().map(([x,h])=>[x,-h])]
    loft(g,iron,[-.167,-.158].map(z=>strap.map(([x,h])=>[x,v+h,z])),{smooth:false,caps:true})
    g.cyl(-.519,v,-.144,.022,.022,.136,iron,14)
    for(const k of sides)g.cyl(-.519,v+k*.062,-.144,.026,.026,.012,iron,14)
    for(const x of [-.444,-.269,-.109,.061])g.ball(x,v,-.158,.012,.012,.007,iron)
  }
  const x=.329,h=y+1.038
  g.box(x,h-.042,-.163,.077,.183,.009,iron)
  for(const k of sides)g.cyl(x,h-.042+k*.079,-.157,.0045,.0045,.004,brass,8,0,Math.PI/2)
  g.box(x,h-.09,-.156,.009,.021,.005,'#1b1512')
  g.cyl(x,h-.076,-.156,.008,.008,.005,'#1b1512',12,0,Math.PI/2)
  // Turned neck, rose and grip run perpendicular to the oak.
  const turned=[[-.159,.031],[-.151,.031],[-.148,.027],[-.148,.021],[-.144,.019],[-.138,.013],
    [-.112,.013],[-.11,.018],[-.105,.02],[-.101,.02],[-.099,.018],[-.095,.023],[-.089,.031],
    [-.081,.035],[-.07,.036],[-.061,.033],[-.054,.026],[-.048,.015],[-.047,.006]]
  const rings=turned.map(([z,r])=>Array.from({length:24},(_,j)=>{
    const a=j*Math.PI/12
    return [x+r*Math.cos(a),h+r*Math.sin(a),z]
  }))
  loft(g,brass,rings,{caps:true})
  const weather=profile(-.167,.014).projection(.023).drip(.009,.004).projection(.009)
    .line(.004,.005).fillet(.029).weather(.045,.021).points
  course(g,boardColour('#583e2d',([x,y])=>[x,y]),[[-.534,y,0],[.534,y,0]],weather)
}

export function entry(f,id,x,blocked=false){
  const width=1.57,sill=gradedSill(f,x,width,.14),top=sill+2.35
  const g=retain(face(f,x,.052),id),cottage=id==='cottage'
  f.aperture({part:id,x,width,base:sill,top})
  f.part(id,{kind:blocked?'recess':'entrance',x,y:sill+1.175,width,height:2.35,sill})
  const curve=cottage?d=>archPath(0,top-.435,.595-d,.265-d,false,18):
    fourCentres(.595,top-.435,.265,.15,1.22)
  const cut=d=>[[-.595+d,sill],...curve(d),[.595-d,sill]]
  const layers=[[0,0],[.004,.004],[.004,.016],[.011,.021],[.016,.031],[.033,.039],[.041,.047],
    [.041,.056],[.05,.065],[.05,.17],[.053,.175],[.053,.192]].map(([d,depth])=>({cut:cut(d),depth}))
  wallOpening(g,{base:sill,width,top,depth:.21,front:stone,lining:stone,layers,
    blindColour:new Color(blocked?'#b5a487':'#33261c')})
  // Recess the bedding joints outside the continuous moulding. Keep
  // the separate springers tangent to the jambs on the curved cut.
  const blocks=stoneBed(g,{joint:.007,arris:.003})
  for(const k of sides){
    const courses=5,h=(top-.435-sill)/courses
    for(let i=0;i<courses;i++)
      blocks.stone(rectangle(k*.595,sill+i*h,k*width/2,sill+(i+1)*h),.008,.027)
  }
  const capstone=curve(0),middle=capstone.length>>1
  for(const k of sides){
    const edge=capstone.slice(0,middle+1).map(([a,v])=>[-k*a,v])
    blocks.stone([...edge,[0,top],[k*width/2,top],[k*width/2,edge[0][1]]],.008,.027,stone)
  }
  if(blocked){
    const trace=stoneTrace(mouldings(g,380))
    const infill=material('weatheredAshlar','#c2af91')
    trace.plane(infill,-.164,cut(.053))
    const masonry=stoneBed(g,{joint:.009,arris:.003})
    for(let i=0;i<7;i++){
      const v=sill+i*.267,split=i%2?.127:-.191
      for(const k of sides)masonry.stone(rectangle(split,v,k*.54,v+.267),-.155,.029,infill)
    }
    g.box(0,sill+1.36,-.156,.13,.57,.018,iron)
    for(const k of sides)g.cyl(0,sill+1.36+k*.241,-.145,.009,.009,.009,iron,8,0,Math.PI/2)
  }else boarded(g,sill,curve(.053))
  if(cottage)label(f,x,top,width-.278,.199)
  const t=width/2+.051
  course(g,stone,[[-t,sill,0],[t,sill,0]],[[-.181,-.186],[.228,-.186],[.228,-.054],
    [.246,-.054],[.253,-.046],[.253,-.016],[.246,-.009],[-.081,0]])
  return top
}

// The high square lantern, its narrow stalk and the vent are visible
// above the cottage doorway in the archive group and New's 1917 sketch.
// Gibson pl. XII shows the pale cap through ivy. Bracket depth inferred.
export function cottageLantern(f,x,top){
  const g=retain(face(f,x,.417),'cottage-lantern'),y=top+.269
  g.box(0,top+.015,-.366,.085,.149,.109,iron)
  g.beam(0,top,-.363,0,top,0,.03,iron)
  g.beam(0,top,0,0,y,0,.031,iron)
  const square=(h,r)=>sides.flatMap(k=>[[k*r,y+h,k*r],[k*r,y+h,-k*r]])
  const ring=(levels,paint=iron)=>loft(g,paint,levels.map(([v,r])=>square(v,r)),{smooth:false,caps:true})
  const low=square(0,.13),high=square(.361,.181)
  g.cyl(0,y+.18,0,.181*Math.SQRT2,.13*Math.SQRT2,.361,{gas:'#eed4a1'},4,0,0,Math.PI/4)
  for(let i=0;i<4;i++)sweep(g,iron,[low[i],high[i]],rectangle(-.008,-.008,.008,.008),{up:[0,0,1],closed:true})
  ring([[-.03,.149],[.008,.149],[.014,.143]])
  ring([[.352,.188],[.364,.188],[.364,.21],[.371,.21],[.379,.204],[.496,.071]])
  revolve(g,iron,[[.494,.072],[.503,.072],[.505,.059],[.553,.059],[.565,.094],[.574,.094],[.599,.015]]
    .map(([h,r])=>[h+y,r]),{caps:true,steps:16,creases:[1,2,3,4,5]})
}
