import {costs} from '../core/inspection.js'
import {material,reliefColour} from '../architecture/materials.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {mouldings} from '../architecture/nearby.js'
import {section,archPath} from '../architecture/profiles.js'
import {sides} from '../architecture/range.js'
import {cubicPath} from '../architecture/geometry/curves.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {cuspedHead,traceryLayout,roundel} from '../architecture/gothic/tracery.js'

const bath=material('ashlar','#d6c59f'),trim=material('ashlar','#e1cfad')
const lead=reliefColour('#615c56','lead'),bed=reliefColour('#988b79','ashlar')
const border=reliefColour('#80735c'),grisaille=reliefColour('#424955')
const hood=[[-.018,-.012],[-.018,.062],[-.004,.08],[.004,.08],[.004,.075],[.009,.075],
  [.009,.08],[.024,.089],[.04,.122],[.067,.143],[.092,.143],[.1,.135],[.136,.036],[.136,-.015]]

// POX0079683 shows the drip returning over each end of the sill. Its
// underside, the throat behind the nose and the quirk are choices.
const sill=profile(-.144,-.151,.0006).projection(.267).drip(.026,.012).projection(.039)
  .ovolo(.013,.014).fillet(.014).projection(-.005).fillet(.004).projection(.005)
  .fillet(.048).weather(.201,.057).projection(-.144).points
function cill(f,x,y,width){
  course(f,trim,[[x-width/2,y,0],[x+width/2,y,0]],sill)
}

// Set each plane out from the same scribed mouth. A 5 mm raised edge
// runs back into the hollow before the glazing check. Diminish the
// entire profile at the pinched tips instead of clipping the eyes shut.
function cutwork(g,{width,height,rise,spring,holes},wall){
  const r=width/2,head=rise?archPath(0,spring,r,rise,true,22):[[-r,height],[r,height]]
  const rim=[[-r,0],...head,[r,0]]
  const draw=mouldings(g,1150),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(g,1151))
  trace.plane(bath,.022,rim,holes.map(h=>h.mouth))
  if(rise)for(const k of sides)trace.plane(wall,0,[...head.filter(([x])=>k*x>=0),[k*r,height]])
  section(rim,[[-.013,.015],[-.013,.042],[.006,.067],[.022,.067],[.024,.062],[.03,.062],
    [.033,.067],[.047,.067],[.06,.048],[.069,.036],[.081,.032],[.105,.032],[.105,-.016]],
    (...p)=>draw(trim,...p))
  for(const {mouth,glass=grisaille,maxBevel,borderWidth=0} of holes){
    const lip=insetContour(mouth,maxBevel)
    const contour=t=>mouth.map(([x,y],i)=>[x+t*(lip[i][0]-x),y+t*(lip[i][1]-y)])
    let last=mouth,z=.022
    for(const [t,d,c] of [[.42,.004,trim],[.42,-.001,bed],[.33,-.008,bath],[.4,-.025,bath],
      [.71,-.046,bath],[.71,-.102,bath],[.85,-.107,bed],[1,-.125,lead],[1,-.133,lead]]){
      const next=contour(t)
      trace.bevel(c,last,z,next,d)
      last=next
      z=d
    }
    if(borderWidth){
      const xs=last.map(p=>p[0]),ys=last.map(p=>p[1])
      const a=Math.min(...xs)+borderWidth,b=Math.max(...xs)-borderWidth
      const base=Math.min(...ys)+borderWidth,top=Math.max(...ys)-.38
      const field=[[a,base],[a,top],[b,top],[b,base]]
      glaze.plane(border,z,last,[field])
      glaze.plane(glass,z,field)
      trace.bevel(lead,field,z+.005,insetContour(field,.008),z+.007)
    }else glaze.plane(glass,z,last)
  }
}

// POX0141812 (Taunt, September 1908) and POX0104364. A pair of
// quatrefoils at the forks, then two falling tails about the pendant.
// The side eyes die into the underside of the arch. The little inner
// piercings and exact curvature are read from POX0079683, not measured.
function nave(){
  const holes=[]
  for(const i of [-1,0,1]){
    const x=i*.914
    holes.push({mouth:[[x-.399,.124],...cuspedHead(x,2.852,.399,.36,5),[x+.399,.124]],
      glass:reliefColour(['#554b48','#394654','#564945'][1+i]),maxBevel:.036,borderWidth:.049})
  }
  for(const k of sides){
    const cut=(path,maxBevel)=>holes.push({mouth:path.map(([x,y])=>[k*x,y]),maxBevel})
    cut([[.051,3.355],...cuspedHead(.224,4.035,.173,.237),
      ...cubicPath([.397,3.826],[[[.397,3.586],[.21,3.47],[.051,3.355]]]).slice(0,-1)],.022)
    cut([[.495,3.752],...cuspedHead(.665,3.864,.17,.165),
      ...cubicPath([.835,3.725],[[[.835,3.551],[.972,3.417],[1.12,3.282]]]),
      ...cubicPath([.998,3.308],[[[.672,3.376],[.495,3.534],[.495,3.752]]]).slice(0,-1)],.016)
    cut([...cubicPath([1.122,3.39],[[[1.025,3.49],[.935,3.602],[.942,3.718]]]),
      ...cubicPath([1.031,3.637],[[[1.095,3.562],[1.127,3.477],[1.122,3.39]]]).slice(0,-1)],.009)
    cut([[.345,3.52],[.437,3.627],[.486,3.508],[.428,3.475]],.008)
    holes.push({mouth:roundel(k*.457,3.301,.157,4),maxBevel:.015})
  }
  return {width:2.86,height:4.53,spring:3.05,rise:1.48,holes}
}

// Read the saddle irons across the full bay, but set them into each
// cheek separately. Bent ties fasten the came behind the bar, not in
// front of the stone. Bar and tie sections are inferred.
function irons(g,centre,r,start,pitch,east){
  const l=centre-r,h=centre+r
  for(let i=1;i<=8;i++){
    const y=start+i*pitch,b=east&&i===4?.048:.027
    ironBar(g,[[l,y,-.087],[h,y,-.087]],{width:b,depth:.03})
    for(const k of sides){
      const x=centre+k*r*.55
      ironBar(g,[[x,y-.032,-.131],[x,y-b/2-.004,-.068],
        [x,y+b/2+.004,-.068],[x,y+.032,-.131]],{up:[1,0,0],width:.003,depth:.007,colour:'#8a7259'})
    }
  }
  // Van Linge, POX0104368 and RCHME 1939. Carry the borders, inscription
  // panels and two registers at the east. No legible text or scenes
  // inferred from the reverse. Glass hues and border widths approximate.
  const levels=east?[.292,.361,1.96,2.025,3.393]:[.32,.389,.543,2.39,2.5]
  for(const y of levels)
    ironBar(g,[[l+.046,y,-.125],[h-.046,y,-.125]],{width:.009,depth:.008,colour:lead})
  for(const k of sides){
    const x=centre+k*(r-.101)
    ironBar(g,[[x,.16,-.126],[x,east?3.415:2.852,-.126]],{width:.008,depth:.006,colour:lead})
  }
}

export function chapelLight(order,f,x,id,east=false){
  if(costs)f=costs.part(f,id)
  const sill=east?2.34:3.13,n=east?6:3
  const lights=east&&Array.from({length:n},(_,i)=>({tiers:[
    {head:3.83,cusps:5,rise:.33,glass:reliefColour(['#554441','#424955','#615345'][i%3])},
    {lights:[{},{}],mullion:.077}]}))
  const layout=east?traceryLayout({width:4.38,height:6.52,rise:2.36,design:{lights,mullion:.127}}):nave()
  const {width,height,rise,spring}=layout
  f.opening({id,x,y:sill+height/2,width,height,rise,kind:'tracery',lights:n,bars:east?1:0},(_,wall)=>{
    order.repeat(f,x,sill,0,['van-linge',east,wall.tint],g=>{
      if(east)for(const h of layout.holes)if(h.glass){
        h.maxBevel=.034
        h.borderWidth=.031
      }
      cutwork(g,layout,wall)
      const pitch=east?(width-.236+.127)/6:.914
      for(let i=0;i<n;i++)irons(g,(i-(n-1)/2)*pitch,east?(pitch-.127)/2:.399,east?.13:.098,east?.414:.327,east)
    })
  })
  order.label(f,{x,spring:sill+spring,width:width+.21,rise:rise+.105,profile:hood,
    drop:east?.25:0,stops:east})
  cill(f,x,sill,width+.41)
}

export function stairLight(order,f,id,x,y,width,height){
  if(costs)f=costs.part(f,id)
  const r=width/2-.082,sill=y-height/2
  f.opening({id,x,y,width,height,rise:0,lights:1,bars:0,kind:'tracery'},(_,wall)=>{
    order.repeat(f,x,sill,0,['cinquefoil',width,height],g=>{
      const mouth=[[-r,.085],...cuspedHead(0,height-.353,r,.275,5),[r,.085]]
      cutwork(g,{width,height,rise:0,holes:[{mouth,maxBevel:.026}]},wall)
      for(let j=1;j<=4;j++){
        const t=.095+(height-.45)*j/5
        ironBar(g,[[-r,t,-.102],[r,t,-.102]],{width:.014,depth:.016})
      }
    })
  })
  cill(f,x,sill,width+.22)
  order.label(f,{x,spring:sill+height+.086,width:width+.184,drop:.174,stops:false,profile:hood})
}

// The paired and grouped chambers in POX0079683 and the surviving
// sequence on the east side use narrow metal casements behind stone
// uprights. Choose a 7 mm lead flange and a hinged outer light.
export function chamberWindow(order,f,id,x,y,n,width,height,sash=false,label=true){
  if(costs)f=costs.part(f,id)
  f.opening({id,x,y,width,height,kind:sash?'sash':'square',lights:sash?3:n,rows:sash?6:5,bars:0,
    trim:sash?material('paint','#b6a78d'):trim})
  const top=y+height/2,sill=y-height/2
  if(height>1&&label){
    order.label(f,{x,spring:top+.078,width:width+.153,drop:.212,stops:false,profile:hood})
    for(const k of sides){
      const u=x+k*(width/2+.138)
      course(f,trim,[[u-.092,top-.19,0],[u+.092,top-.19,0]],
        [[-.01,0],[.093,0],[.14,.037],[.14,.056],[.129,.061],[-.01,.061]])
    }
  }
  order.repeat(f,x,sill,0,['chamber',width,height,n,sash],g=>{
    const draw=mouldings(g,380)
    if(sash){
      const r=width/2
      section([[-r,.014],[-r,height],[r,height],[r,.014]],
        [[-.002,-.028],[-.002,.005],[.005,.018],[.012,.019],[.016,.013],[.016,.009],
          [.02,.009],[.025,.018],[.042,.032],[.066,.033],[.083,-.008]],(...p)=>draw(bath,...p))
      return
    }
    const span=width/n,a=span/2-.06,h=height-.054
    const iron=reliefColour('#444039','iron')
    for(let i=0;i<n;i++){
      const x=span*(i-(n-1)/2),l=x-a,r=x+a
      const frame=[[l,.038],[l,h],[r,h],[r,.038],[l,.038]]
      const bead=[[-.017,-.128],[-.014,-.119],[-.012,-.116],[-.012,-.097],
        [-.008,-.093],[.005,-.093],[.009,-.1],[.009,-.126]]
      section(frame,bead,(...p)=>draw(iron,...p))
      const rows=height>1?5:2
      for(let j=1;j<rows;j++){
        const v=.038+j*(h-.038)/rows
        section([[l+.012,v],[r-.012,v]],[[-.006,-.126],[-.0035,-.118],[.0035,-.118],
          [.006,-.126]],(...p)=>draw(lead,...p))
      }
      if(i>0||height<1)continue
      for(const v of [.237,h-.207]){
        for(const [y,z] of [[-.05,-.024],[-.022,.022],[.024,.05]]){
          section([[l,v+y],[l,v+z]],[[-.008,-.094],[-.008,-.085],[-.005,-.082],
            [0,-.08],[.005,-.082],[.008,-.085],[.008,-.094]],(...p)=>draw(iron,...p))
        }
        ironBar(g,[[l,v,-.09],[l+.046,v,-.09]],{width:.021,depth:.008})
      }
    }
  })
}
