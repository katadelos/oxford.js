import {placed,retain} from '../core/placement.js'
import {material,reliefColour} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {brickFace} from '../architecture/masonry/brickwork.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {section} from '../architecture/profiles.js'
import {cap,loft,samples} from '../architecture/geometry/surfaces.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {pitch} from '../architecture/range.js'
import {pitchSection} from '../architecture/roofs/cover.js'
import {flashing} from '../architecture/roofs/rainwater.js'

const sill=2.18,width=2.92,depth=1.98,top=4.69,rise=1.99
const sides=[-1,1],iron=material('iron','#393833'),brass=material('brass','#b39150')
const blue=material('paint','#30404b'),lead=material('lead','#6f7071')
const weatherBar=stockSection('norham-weather-board',[
  [-.5,-.5],[.18,-.5],[.21,-.4],[.29,-.4],[.31,-.5],[.45,-.5],[.5,-.43],
  [.5,.08],[.44,.15],[-.43,.5],[-.5,.5]
])

// W&W p26, the inside of the surviving outer door. One leaf, hinged on
// the left seen from the street. Two little fields follow the pointed
// head above the top rail. Assume the framing shows on both faces.
// Dark paint follows p31. The brasswork and the drip are inferred.
function hallDoor(f){
  const z=-.316,r=.583,spring=3.94,head=4.40
  const outline=openingContour({width:2*r,sill,head,rise:head-spring,pointed:true,steps:24})
  f.part('hall-door',{kind:'entrance',x:0,y:(sill+head)/2,width:2*r,height:head-sill,
    z,sill,paint:blue.tint,leaf:'panelled',leafHeight:head-sill,paired:false,head:'pointed',rise:head-spring})
  const draw=mouldings(f,640),trace=stoneTrace(draw)
  const dark=reliefColour(blue).multiplyScalar(.46),edge=reliefColour(blue).multiplyScalar(1.21)
  const fields=[]
  for(const k of sides){
    for(const [b,t] of [[sill+.19,3.028],[3.224,3.854]])
      fields.push(d=>[[.055+d,b+d],[.055+d,t-d],[.466-d,t-d],[.466-d,b+d]].map(([x,y])=>[x*k,y]))
    // Drop the top edge of each field below the arc, keeping the
    // centre stile wide enough for the mitres on both sides.
    fields.push(d=>{
      const a=.054+d,b=.425-d,y=3.977+d
      const crown=samples(12,t=>{
        const x=a+(b-a)*t
        const i=outline.findIndex(([u])=>u>=x)
        const [u,v]=outline[i-1],[U,V]=outline[i]
        return [x*k,v+(V-v)*(x-u)/(U-u)-.102-d]
      })
      return [[a*k,y],...crown,[b*k,y]]
    })
  }
  trace.plane(blue,z,outline,fields.map(field=>field(0)))
  trace.bevel(dark,outline,z,outline,z-.061)
  trace.plane(dark,z-.061,outline)
  for(const field of fields){
    let a=field(0),v=z
    for(const [d,w,paint] of [[.003,.003,edge],[.006,.012,blue],[.011,.014,edge],
      [.015,.011,blue],[.019,.003,blue],[.023,.003,dark],[.026,-.016,dark]]){
      const b=field(d)
      trace.bevel(paint,a,v,b,z+w)
      a=b;v=z+w
    }
    trace.plane(blue,v,a)
    // Beaded matchboarding. Run the joints only up to the rebated
    // edge, even in the two short tapered fields beneath the arch.
    const [start,...line]=a,end=line.pop()
    for(let i=1;i<4;i++){
      const x=start[0]+(end[0]-start[0])*i/4
      const j=i*(line.length-1)/4,m=Math.floor(j)
      const y=line[m][1]+(line[m+1][1]-line[m][1])*(j-m)
      section([[x,start[1]],[x,y]],[[-.006,v],[-.003,v+.0035],[0,v+.004],[.003,v+.0035],[.006,v]],
        (...p)=>draw(blue,...p))
    }
  }
  // The bead on the fixed case overlaps the edge of the leaf. A thin
  // shadow line remains behind it all the way over the head.
  section(outline,[[-.012,z+.001],[-.012,z+.018],[-.008,z+.023],[-.003,z+.024],
    [.001,z+.021],[.006,z+.027],[.027,z+.027],[.035,z+.019],[.044,z-.021]],(...p)=>draw(blue,...p))
  const p=retain(f,'door-furniture')
  p.box(0,sill+.065,z+.032,1.103,.093,.067,weatherBar(blue))
  p.box(.355,3.12,z+.004,.285,.085,.008,brass)
  p.box(.355,3.12,z+.009,.239,.052,.005,iron)
  p.box(.355,3.122,z+.014,.232,.044,.009,brass,0,0,-.12)
  p.cyl(.355,3.146,z+.016,.005,.005,.232,brass,10,Math.PI/2)
  for(const k of sides)p.cyl(.355+k*.129,3.12,z+.009,.004,.005,.004,brass,8,0,Math.PI/2)
  const x=.518,y=3.324
  p.box(x,y-.056,z+.004,.065,.202,.008,brass)
  p.cyl(x,y-.102,z+.009,.009,.009,.003,iron,10,0,Math.PI/2)
  p.box(x,y-.115,z+.009,.009,.027,.003,iron)
  for(const v of [y+.034,y-.144])p.cyl(x,v,z+.009,.004,.005,.004,brass,8,0,Math.PI/2)
  const rings=[[.008,.029],[.013,.029],[.017,.024],[.017,.014],[.040,.014],
    [.046,.021],[.05,.022],[.052,.019],[.061,.029],[.078,.035],[.093,.032],[.102,.021],[.105,.008]]
  loft(f,brass,rings.map(([d,r])=>samples(20,a=>[x+r*Math.cos(2*Math.PI*a),y+r*Math.sin(2*Math.PI*a),z+d],true)),{caps:true})
}

const stoneBed=stockSection('norham-porch-impost',[
  [-.5,-.5],[.12,-.5],[.13,-.37],[.26,-.34],[.35,-.18],[.35,-.07],[.46,-.07],[.5,.02],
  [.5,.34],[.44,.41],[-.08,.5],[-.5,.5]
])

// Lay the rubbed bricks radially, with a 6 mm recess for mortar.
// The sweep supplies matching arrises on either side of the apex.
export function brickArch(draw,path,inside,outside,z,clay){
  const joint=material('render','#99816a')
  section(path,[[inside,0],[inside,z-.006],[outside,z-.006],[outside,0]],(...p)=>draw(joint,...p))
  section(path,[[inside,z],[outside,z]],(a,b,c,d)=>{
    const ease=(p,q)=>p.map((u,i)=>u+.052*(q[i]-u))
    const face=[ease(a,b),ease(b,a),ease(c,d),ease(d,c)]
    brickFace(draw,clay,face,face.map(([x,y])=>[x,y,z-.006]))
  })
}

// Follow the springers through the brick hood. The stone arch inside
// it has a second, narrower order returning to the door stop (p32).
function arch(front,{wall,stone,red}){
  const spring=3.94
  const cut=(w,h)=>openingContour({width:w,sill,head:spring+h,rise:h,pointed:true,steps:24})
  const outer=cut(1.57,.655),inner=cut(1.174,.46)
  const {draw}=wallOpening(front,{id:'pointed-head',width,top,base:sill,depth:.37,front:wall,
    lining:stone,layers:[{depth:0,cut:outer},{depth:.055,cut:cut(1.46,.60)},
      {depth:.11,cut:cut(1.46,.60)},{depth:.167,cut:cut(1.34,.543)},
      {depth:.194,cut:cut(1.34,.543)},{depth:.242,cut:inner},{depth:.37,cut:inner}]})
  section(outer,[[0,0],[0,.022],[.011,.034],[.036,.034],[.04,.03],[.045,.03],
    [.05,.044],[.055,.047],[.065,.047],[.073,.04],[.078,.023],[.098,.023],[.1,0]],(...p)=>draw(stone,...p))
  const head=outer.slice(1,-1)
  section(head,[[.098,0],[.098,.027],[.18,.027],[.187,.017],[.187,0]],(...p)=>draw(stone,...p))
  brickArch(draw,head,.187,.347,.049,red)
  for(const k of sides){
    const h=(spring-sill)/5
    for(let i=0;i<5;i++){
      const w=i%2?.107:.187
      front.box(k*(.88+w/2),sill+(i+.5)*h,.008,w,h-.005,.036,stone)
    }
    front.box(k*.962,sill+.127,.028,.405,.254,.159,stoneBed(stone))
    front.box(k*1.044,spring-.046,.046,.555,.108,.189,stoneBed(stone))
  }
  hallDoor(front)
}

// The photographed flight rises out of a hedge. Keep the full ten
// rises to the model's ground and the short going to clear the gate.
// At the landing the horizontal saddle breaks onto a raking bed. Two
// throats under each cap keep the brick faces dry on both sides.
const nosing=stockSection('norham-tread',[
  [-.5,-.5],[.320,-.5],[.341,-.394],[.371,-.394],[.39,-.5],[.455,-.5],
  [.492,-.424],[.5,-.327],[.5,.302],[.491,.381],[.469,.422],[-.5,.5]
])
function stair(front,{wall,stone}){
  const landing=.44,count=10,tread=.216,run=(count-1)*tread+landing
  front.part('front-steps',{kind:'stair',x:0,y:sill/2,z:run/2,width:2.61,height:sill,depth:run})
  front.block(0,run/2,2.61,run)
  const p=retain(front,'front-steps',380)
  for(let i=0;i<count;i++){
    const y=sill*(count-i)/count,end=landing+i*tread,start=i?end-tread:0
    p.box(0,(y-.602)/2,(start+end)/2,2.22,y+.398,end-start,stone)
    p.box(0,y-.051,(start+end+.034)/2,2.22,.102,end-start+.034,nosing(stone))
  }
  const saddle=[[-.124,-.044],[-.119,-.038],[0,0],[.119,-.038],[.124,-.044],[.124,-.142],
    [.118,-.148],[.105,-.148],[.102,-.139],[.097,-.139],[.094,-.148]]
  const profile=[...saddle,...saddle.slice(5).reverse().map(([x,y])=>[-x,y])]
  const stations=[[0,sill+.59],[landing,sill+.59],[run,sill/count+.59]]
  const lay=masonryFaces(front,wall)
  for(const k of sides){
    const x=k*1.195,a=x-.089,b=x+.089
    for(let i=1;i<stations.length;i++){
      const [u,y]=stations[i-1],[v,t]=stations[i]
      const l=[a,y-.148,u],r=[b,y-.148,u],L=[a,t-.148,v],R=[b,t-.148,v]
      lay(l,[a,-.5,u],[a,-.5,v],L)
      lay(r,R,[b,-.5,v],[b,-.5,u])
      lay(l,L,R,r)
      if(i===2)lay(L,[a,-.5,v],[b,-.5,v],R)
      const ring=(z,h,d=0)=>profile.map(([w,q])=>[x+w*(1-d),h+q-d*.12,z])
      const rings=[ring(u,y)]
      const n=i===1?1:4
      for(let j=1;j<n;j++)for(const d of [-.006,-.002,.002,.006]){
        const f=j/n+d/(v-u)
        rings.push(ring(u+(v-u)*f,y+(t-y)*f,Math.abs(d)<.004?.024:0))
      }
      rings.push(ring(v,t))
      loft(front,stone,rings,{smooth:false,caps:i===2})
    }
  }
}

// The two apparently similar gables are a masonry vestibule and an
// open canopy. Cut the flashing against the slates at each wall.
export function porchRoof(f,w,d,y,h,{slate,stone},open=false){
  const r=w/2,{thickness,fall,reach}=pitchSection(w,h)
  const peak=y+h+thickness/2,out=.078,run=r+reach
  const roof=placed(f,0,(out-d)/2,-Math.PI/2,0)
  pitch(roof,0,y,0,d+out,w,h,slate,stone,[])
  flashing(f,{path:[[-run,peak-run*fall,-d],[0,peak,-d],[run,peak-run*fall,-d]],width:.105,colour:lead})
  if(open){
    const draw=mouldings(f,640),paint=material('paint','#74664f')
    const path=[[-run,y-reach*fall],[0,y+h],[run,y-reach*fall]]
    const fascia=[[-.114,.043],[-.114,.137],[-.108,.146],[-.096,.146],[-.093,.141],
      [-.088,.141],[-.085,.146],[.029,.146],[.034,.14],[.047,.14],[.047,.055]]
    section(path,fascia,(...v)=>draw(paint,...v),v=>cap(draw,paint,v))
    section(path,[[.047,.115],[.047,.164],[.052,.17],[.079,.17],[.079,.09]],(...v)=>draw(slate,...v),
      v=>cap(draw,slate,v))
    return
  }
  const draw=mouldings(f,640)
  const edge=[[-.124,.012],[-.124,.122],[-.118,.128],[-.096,.132],[-.094,.139],[-.094,.154],
    [-.09,.159],[-.084,.159],[-.078,.154],[-.078,.15],[-.072,.15],[-.063,.185],
    [-.057,.189],[.056,.189],[.061,.184],[.063,.15],[.066,.124],[.066,-.025]]
  const path=[[-run,y-reach*fall],[0,y+h],[run,y-reach*fall]]
  section(path,edge,(...v)=>draw(stone,...v),v=>cap(draw,stone,v))
  f.cyl(0,peak+.091,.076,.032,.041,.093,lead,16)
  f.ball(0,peak+.143,.076,.054,.054,.054,lead)
  for(const k of sides){
    const side=placed(f,k*r,-d/2,k*Math.PI/2,0)
    side.box(-k*.064,y-.109,.016,d+.128,.165,.271,stoneBed(stone))
    side.box(-k*.064,y-.226,-.006,d+.128,.086,.191,stoneBed(stone))
  }
}

export function porch(villa,f,detail){
  const {wall,stone}=detail
  const p=placed(f,1.86,depth,0,0)
  p.block(0,-depth/2,width,depth)
  const front=villa.elevation('vestibule',p,{width,top,base:sill})
  f.abut(front,{base:-1,top})
  p.box(0,(sill-1.102)/2,-depth/2,width,sill+.898,depth,wall)
  p.box(0,sill-.051,-(depth+.37)/2,width-.32,.102,depth-.37,stone)
  p.box(0,sill-.051,-.185,2.22,.102,.37,stone)
  // Codd's plan (p25) shows paired side lights, and a second door
  // inside. Keep the vestibule hollow behind both lights and the leaf.
  for(const side of sides){
    const q=placed(p,side*width/2,-(depth+.37)/2,side*Math.PI/2,0)
    q.box(0,sill-.051,-.057,depth-.37,.102,.206,stoneBed(stone))
    p.box(side*1.308,sill-.051,-.162,.396,.102,.416,stoneBed(stone))
    const face=villa.elevation(side<0?'vestibule-east':'vestibule-west',q,
      {width:depth-.37,base:sill,top,skin:true})
    for(const k of sides)face.opening({id:k<0?'left':'right',x:k*.32,y:3.65,
      width:.49,height:1.28,kind:'sash',lights:1,rows:2,sill:false})
    for(const x of [-.633,0,.633])q.box(x,3.65,-.038,.147,1.28,.198,stone)
    for(const [h,height] of [[4.37,.16],[2.946,.128]])
      q.box(0,h,-.022,1.416,height,.262,stoneBed(stone))
  }
  const gable=masonryFaces(p,wall)
  gable([-width/2,top,0],[width/2,top,0],[0,top+rise,0])
  p.box(0,top-.015,-(depth+.37)/2,width-.32,.03,depth-.37,stone)
  arch(front,detail)
  porchRoof(front,width,depth,top,rise,detail)
  // Pale disc on p25, labelled light on p32. Rim, opal lens and
  // warm illumination in the evening are inferred.
  const lamp=retain(front,'porch-light')
  lamp.cyl(0,5.366,.035,.171,.171,.082,iron,32,0,Math.PI/2)
  lamp.cyl(0,5.366,.083,.174,.179,.015,lead,32,0,Math.PI/2)
  front.ball(0,5.366,.088,.147,.147,.073,{gas:'#f6e6c6'})
  for(const k of sides)lamp.cyl(k*.16,5.366,.092,.006,.007,.006,brass,8,0,Math.PI/2)
  stair(front,detail)
}
