import {placed} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {sides} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {material} from '../architecture/materials.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {section} from '../architecture/profiles.js'
import {carving} from '../architecture/ornament/relief.js'
import {roundel} from '../architecture/gothic/tracery.js'
import {arc,sample} from '../architecture/geometry/sketch.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {cap} from '../architecture/geometry/surfaces.js'

const stone=material('ashlar','#c7b28e'),dress=material('ashlar','#dfcca6'),shade=material('ashlar','#968266')
const oak=material('wood','#563925'),oil=material('wood','#714831')
const hood=profile(-.02,-.018,.0006).projection(.115).drip(.019,.008).projection(.035)
  .fillet(.015).projection(-.005).fillet(.005).projection(.005).fillet(.037).weather(.093,.061).projection(-.056).points

// Tangent arcs. Choose the springer's radius and where it gives up
// the curve to the long arc. At the oak door constrain the long arc's
// centre to the middle line so the two halves meet without a point.
function head(r,y,h,flat=false){
  const s=h*.44
  const a=flat?Math.acos(2*(r-s)*(h-s)/((r-s)**2+(h-s)**2)):1.025
  const x=r-s+s*Math.cos(a),v=s*Math.sin(a)
  const R=(x*x+(h-v)**2)/(2*(x*Math.cos(a)-(h-v)*Math.sin(a)))
  const X=x-R*Math.cos(a),Y=y+v-R*Math.sin(a)
  const b=Math.atan2(y+h-Y,-X)
  const half=sample([arc([r-s,y],s,0,a),arc([X,Y],R,a,b-a)],.0006)
  return [...half.slice(0,-1).map(([x,y])=>[-x,y]),...half.reverse()]
}

function dressArch(f,curve,foot,square,foil){
  const r=curve[0][0]*-1,spring=curve[0][1],top=curve[(curve.length-1)/2][1]
  const draw=mouldings(f,970),trace=stoneTrace(draw)
  const path=[[-r,foot],...curve,[r,foot]]
  const cut=[[0,-.031],[0,.044],[.008,.056],[.024,.069],[.033,.068],[.041,.059],
    [.045,.043],[.055,.028],[.07,.021],[.081,.022],[.091,.03],[.101,.057],
    [.107,.057],[.107,.052],[.111,.052],[.111,.057],[.13,.089],[.15,.096],[.166,.092],[.19,.056],[.19,-.01]]
  section(path,cut,(...q)=>draw(dress,...q),p=>cap(draw,dress,p))
  const n=(curve.length-1)/2
  for(const k of sides){
    const points=curve.slice(0,n+1).map(([x,y])=>[-k*x,y])
    trace.plane(stone,0,[...points,[k*r,top]])
    if(!square)continue
    // The quatrefoil is blind. Its bed runs back into the masonry of
    // the spandrel, clear of the moulded arch at the narrow end.
    const end=r+.186
    const spandrel=[...points,[0,top+.172],[k*end,top+.172],[k*end,spring]]
    const radius=Math.min(.123,r*.101)
    const hole=roundel(k*(r+.014),top+.03,radius,4)
    trace.plane(stone,.018,spandrel,foil?[hole]:[])
    if(foil){
      const eye=insetContour(hole,.011)
      trace.bevel(dress,hole,.018,eye,.005)
      trace.plane(shade,.005,eye)
    }
  }
  if(!square)return
  const b=r+.184
  section([[-b,spring-.042],[-b,top+.163],[b,top+.163],[b,spring-.042]],
    hood.map(([d,h])=>[h,d]),(...q)=>draw(dress,...q),p=>cap(draw,dress,p))
  for(const k of sides){
    const x=k*(b+.046)
    course(f,stone,[[x-.11,spring-.135,0],[x+.11,spring-.135,0]],
      [[-.009,0],[.095,0],[.168,.048],[.168,.082],[.151,.103],[-.009,.103]])
  }
}

// RCHME, Front Quad south range and chapel passage. The garden end
// alone has the traceried square hood. The widths and lines of the
// existing OS crossings are preserved. Lining and beds inferred.
export function coveredWay(s,front,back,{axis=0,depth,eaves,small=false}){
  const r=small?.81:1.33,spring=small?1.959:2.036,top=small?2.376:2.911
  const arch=head(r,spring,top-spring),width=2*r,half=front.w/2
  for(const [a,b] of [[-half,axis-r],[axis+r,half]]){
    const k=a===-half?-1:1
    s.box((a+b+k*facingDepth)/2,(eaves-1)/2,-depth/2,b-a-facingDepth,eaves+1,depth-2*facingDepth,stone)
    s.box(axis+k*(r+facingDepth/2),(eaves+spring)/2,-depth/2,facingDepth,eaves-spring,depth-2*facingDepth,stone)
    s.block((a+b)/2,-depth/2,b-a,depth)
  }
  s.box(axis,(eaves+top)/2,-depth/2,width,eaves-top,depth-2*facingDepth,stone)
  for(const [i,f] of [front,back].entries()){
    const x=i?-axis:axis,id=small?'passage':i?'exit':'quad-arch'
    f.aperture({part:id,x,width,top})
    f.part(id,{x,y:top/2,z:-depth/2,width,height:top,spring,depth,kind:'passage',
      courseContour:[[-r-.19,-1],[-r-.19,top+.27],[r+.19,top+.27],[r+.19,-1]]})
    dressArch(placed(f,x,0,0,0),arch,-.81,i>0||!small,i>0)
  }
  const g=placed(front,axis,0,0,0),draw=mouldings(g,860)
  // Vault and jamb lining in the clear between the two mouths.
  section(arch,[[0,0],[0,-depth]],(...p)=>draw(shade,...p))
  for(const k of sides){
    const x=k*r
    // Stagger the beds along the reveal. Recessed joints stay in
    // the stone, clear of the surveyed through width.
    const n=small?9:7,pitch=depth/n
    const h=(spring+.914)/9
    for(let j=0;j<9;j++){
      const y=spring-(j+.5)*h
      for(let i=0;i<n+j%2;i++){
        const l=Math.max(0,(i-j%2*.5)*pitch),u=Math.min(depth,(i+1-j%2*.5)*pitch)
        const a=-l-.003,b=-u+.003,c=y-h/2+.003,d=y+h/2-.003
        const point=(u,v,w=0)=>[x+k*w,v,u]
        draw(stone,point(a,c),point(a,d),point(b,d),point(b,c))
        for(const [z,Z] of [[a,a+.003],[b,b-.003]])
          draw(shade,point(z,c),point(z,d),point(Z,d+.003,.006),point(Z,c-.003,.006))
        for(const [t,T] of [[c,c-.003],[d,d+.003]])
          draw(stone,point(a,t),point(b,t),point(b-.003,T,.006),point(a+.003,T,.006))
      }
    }
  }
  for(const z of [-.32,.32-depth]){
    section(arch,[[0,z+.034],[-.019,z+.01],[-.019,z+.004],[-.014,z+.004],[-.014,z],
      [-.019,z],[-.019,z-.01],[0,z-.034]],(...p)=>draw(dress,...p),p=>cap(draw,dress,p))
  }
}

// RCHME, chapel fittings. Scribe the last of the five rows around
// the three-centred head. Board counts, lock and grip are choices.
export function oakEntry(f,{id,x,width,height,sill,chapel}){
  const r=width/2,crown=height-sill,spring=crown-(chapel?.431:.36)
  const arch=head(r,spring,crown-spring,chapel)
  f.aperture({x,width,base:sill,top:height})
  f.part(id,{kind:'entrance',leaf:'panelled',leafHeight:crown,x,y:sill+crown/2,z:-.129,
    width,height:crown,sill,depth:-.12,rows:5})
  const g=placed(f,x,0,0,sill)
  dressArch(g,arch,0,true,!chapel)
  const outline=[[-r,0],...arch,[r,0]]
  const trace=stoneTrace(mouldings(g,710))
  trace.bevel(dress,outline,-.03,outline,-.143)
  trace.plane(oak,-.132,outline)
  const at=u=>{
    const i=arch.findIndex(([v])=>v>=u)
    const [x,y]=arch[i-1],[X,Y]=arch[i]
    return y+(Y-y)*(u-x)/(X-x)
  }
  const cols=chapel?6:4,rows=chapel?5:4
  for(let i=0;i<cols;i++){
    const pitch=(width-.108)/cols,l=-r+.054+i*pitch+.022,u=l+pitch-.044
    for(let j=0;j<rows;j++){
      const y=.104+j*spring/rows
      const edge=[l,...(j===rows-1?arch.filter(([x])=>x>l&&x<u).map(([x])=>x):[]),u]
      const field=d=>[[l+d,y+d],...edge.map(x=>{
        const p=x+d*(1-2*(x-l)/(u-l))
        return [p,(j===rows-1?at(p)-.062:(j+1)*spring/rows+.022)-d]
      }),[u-d,y+d]]
      let last=field(0),z=-.132
      for(const [d,t,c] of [[.005,-.116,oil],[.01,-.109,oil],[.016,-.109,oak],[.02,-.118,oak],
        [.024,-.118,oil],[.032,-.095,oak]]){
        const next=field(d)
        trace.bevel(c,last,z,next,t)
        last=next
        z=t
      }
      trace.plane(oak,z,last)
    }
  }
  const brass=carving(g,{x:r-.165,y:1.05,z:-.095,colour:material('brass','#947142')})
  brass.block(0,0,-.043,.076,.268,.055,.007)
  for(const k of sides)brass.oval(0,k*.094,.018,.032,.032,.018)
  brass.tube([[0,-.094,.018],[0,-.094,.057],[0,-.083,.071],[0,.083,.071],
    [0,.094,.057],[0,.094,.018]],.012,{steps:10})
}

// RCHME Oxford, Front Quadrangle S range. POX0423116 helps locate
// the small reliefs between the larger sashes. Clark, Lincoln (1898),
// describes Beckington's beacon in a tun. Relief, framing and the
// folds of the three shield-bearers are interpretations at this scale.
export function rebus(f,x){
  const g=carving(f,{x,y:5.63,z:.012,colour:stone})
  g.block(0,0,-.026,.542,.697,.082,.014)
  g.child(0,0,.057,1,0,.73).block(0,0,-.001,.455,.613,.009)
  const c=g.child(0,0,.069)
  c.slab([[-.104,-.238],[-.119,-.169],[-.104,-.084],[.102,-.084],[.119,-.169],[.104,-.238]],0,.037,.009)
  for(const t of [-.219,-.108])c.block(0,t,.037,.226,.016,.01,.002)
  for(const k of sides){
    c.tube([[.035*k,-.22,.037],[.04*k,-.168,.042],[.035*k,-.108,.037]],.005)
    c.tube([[0,-.072,.016],[.073*k,.064,.028],[.073*k,.133,.03]],.014)
  }
  c.block(0,.018,0,.042,.217,.056,.005)
  c.block(0,.138,0,.196,.032,.048,.006)
  for(const k of [-1,0,1])
    c.slab([[k*.046-.022,.152],[k*.046-.029,.205],[k*.05+.011,.262],[k*.046+.018,.197],[k*.046+.02,.152]],0,.036,.006)
}

export function angel(f,x){
  const g=carving(f,{x,y:5.69,colour:stone})
  g.block(0,0,-.021,.425,.484,.103,.009)
  g.oval(0,.046,.109,.191,.137,.083)
  g.oval(0,.168,.131,.082,.097,.076)
  g.oval(0,.157,.203,.012,.023,.013)
  for(const k of sides){
    for(let i=0;i<4;i++)g.tube([[k*.085,.015,.126],[k*(.174+.029*i),.095,.103],
      [k*(.264+.023*i),.265-.046*i,.059]],.03,{scale:t=>1-.72*t})
    g.oval(k*.055,.221,.148,.047,.044,.053)
    g.tube([[k*.105,.09,.138],[k*.179,.007,.149],[k*.118,-.016,.237]],.044)
    g.oval(k*.118,-.016,.251,.035,.045,.026)
  }
  g.slab([[-.13,.038],[.13,.038],[.113,-.105],[.073,-.178],[0,-.22],[-.073,-.178],[-.113,-.105]],.131,.102,.009)
}
