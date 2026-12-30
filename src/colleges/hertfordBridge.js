import {site} from '../core/site.js'
import {sides,pi} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {section} from '../architecture/profiles.js'
import {samples,revolve,loft,cap} from '../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {galleryBridge} from '../architecture/masonry/galleryBridge.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {profile} from '../architecture/geometry/moulding.js'
import {bearing,span,seat,end,landing,fall,steps,bed,sill,eave,roof,
  archRise,crown,depth,thickness,ring,archFace,spandrel,bridgeSection} from './hertfordBridgeSection.js'
import {galleryLights,lightAxes} from './hertfordBridgeGlass.js'
import {heraldry} from './hertfordBridgeArms.js'
import {scroll} from '../architecture/ornament/heraldry.js'
import {carving,carvedLeaf,acanthusSpray,flower} from '../architecture/ornament/relief.js'

// Jackson's west elevation no. 7 (1913), Hertford College Magazine
// 2016–17 p.78. Jackson, 16 January 1914, Hertford College Magazine
// May 1914 pp.44–45, S. L. Levy photographs opposite pp.37 and 44.
// Clipsham facing, rubbed brick, Castlehill steps and lead on oak
// are documented. The fleurons follow the standing work in the
// Oxford History view instead of the pointed finial in the drawing.
const stone='#d1ba93',light='#e4d2ac'
const trim=reliefColour(light,'ashlar')

const weather=profile(-.011,-.091).projection(.093).ovolo(.051,.031)
  .fillet(.014).projection(-.006).fillet(.004).projection(.006).fillet(.007)
  .cavetto(.014,.022).drip(.016,.008).projection(.012).fillet(.049).weather(.175,.031)
  .points.map(([z,v])=>[v,z])
const cornice=profile(-.023,-.093).projection(.093).fillet(.029).astragal(.006)
  .projection(-.006).cavetto(.069,.044).fillet(.012).drip(.018,.008)
  .projection(.019).fillet(.071).weather(.17,.005).points.map(([z,v])=>[v,z])

function horizontal(f,x,y,w,points){
  loft(f,trim,sides.map(k=>points.map(([d,h])=>[x+k*w/2,y+h,d])),{smooth:false,caps:true})
}

// At each junction the next arch springs lower. The fluting finishes
// under the lower capital. The inner half of the impost rises again to
// catch the higher arch's label rather than leaving it hanging in air.
function pier(f,k,u,inner,outer){
  const x=k*u,head=eave(outer)-.762,high=eave(inner)-.762
  const base=[[-.106,-.01],[-.106,.073],[-.1,.079]]
  for(let i=-2;i<=2;i++)for(const [d,h] of samples(8,t=>[-.015*Math.cos(pi*t),.079-.012*Math.sin(pi*t)]))
    base.push([i*.038+d,h])
  base.push([.1,.079],[.106,.073],[.106,-.01])
  loft(f,trim,[base.map(([d,z])=>[x+d,sill(x+d)+.023,z]),
    base.map(([d,z])=>[x+d,head-.101,z])],{smooth:false,caps:true,range:530})
  const cap=profile(-.012,-.104).projection(.11).fillet(.016).cavetto(.026,.04)
    .fillet(.01).projection(-.005).fillet(.004).projection(.019).fillet(.034)
    .projection(-.138).points
  horizontal(f,x,head,.292,cap)
  if(inner===outer)return
  const dx=-k*.067
  horizontal(f,x+dx,high,.158,cap)
  const throat=profile(-.007).projection(.099).fillet(.048).projection(-.009)
    .line(-.011,high-head-.156).projection(-.079).points
  horizontal(f,x+dx,head,.132,throat)
}

function column(g){
  const base=profile(.079,6.219).projection(.052).fillet(.026).weather(.014,.006)
    .torus(.006,.014).projection(-.021).scotia(.007,.017).astragal(.011)
    .projection(-.008).fillet(.018)
  const neck=profile(.072,7.761).projection(.008).fillet(.009).astragal(.009)
    .projection(-.008).fillet(.012).cavetto(.048,.123).fillet(.01)
    .projection(.011).fillet(.014).ovolo(.009,.011).fillet(.021)
  const shaft=[...base.points,[.084,6.81],...neck.points].map(([r,h])=>[h,r])
  revolve(g,trim,shaft,{steps:32,creases:[1,2,3,7,base.points.length-1,base.points.length+2,shaft.length-2],range:480,caps:true})
  for(let i=0;i<8;i++){
    const a=pi*i/4,c=Math.cos(a),s=Math.sin(a)
    const leaf=carving(g,{colour:light,range:365,transform:([u,v,w])=>[u*c+w*s,v,w*c-u*s]})
    carvedLeaf(leaf.child(-.012,7.798,.074,.139),{curl:.853})
    if(i%2){
      scroll(leaf.child(0,7.925,.11,.152))
      leaf.oval(0,7.929,.143,.014,.014,.008)
    }else flower(leaf.child(0,7.923,.128,.052),6)
  }
}

function console(f,x){
  // A squared die behind a descending leaf. Roll the two edges back
  // under the stone so the shaft is borne when seen from below.
  const cut=profile(-.017).projection(.083).fillet(.054).ovolo(.065,.133)
    .fillet(.162).cavetto(.061,.092).fillet(.032).projection(-.209)
  horizontal(f,x,5.636,.209,cut.points)
  horizontal(f,x,6.098,.289,profile(-.022).projection(.228).ovolo(.081,.033)
    .fillet(.017).projection(-.006).fillet(.006).projection(.009)
    .fillet(.057).weather(.312,.011).points)
  const g=carving(f,{x,y:6.089,z:.187,colour:light,angle:pi,range:410})
  for(const i of [-1,0,1]){
    const h=i?.325:.424
    carvedLeaf(g.child(i*.043,0,0,h,-i*.111),{stations:[
      [0,.046,.014],[.184,.117,.074],[.241,.075,.106],[.41,.139,.099],
      [.47,.087,.106],[.652,.134,.087],[.756,.081,.042],[.936,.1,-.081],[.979,.034,-.15]]})
  }
  for(const k of sides)scroll(g.child(k*.079,.298,-.061,.169),{side:k})
}

function pediment(f,draw){
  const surface=stoneTrace(draw)
  for(const k of sides){
    const path=samples(20,t=>[k*(.137+1.378*t),9.027-.639*t*t*(3-2*t)])
    // The stone screen stands ahead of the lead. Scribe its lower
    // edge around the arched light and close the return over the wing.
    const lower=samples(10,t=>[k*.565*Math.sin(t*1.143),8.072+.565*Math.cos(t*1.143)])
    const block=[...lower,[k*1.402,8.304],[k*1.402,8.358],...path.slice().reverse(),[0,9.027]]
    surface.plane(trim,.209,block)
    surface.bevel(trim,block,.209,block,-.096)
    surface.plane(trim,-.096,block)
    const lip=profile(.166,-.066).projection(.064).fillet(.022).ogee(.054,.041)
      .fillet(.012).drip(.016,.009).projection(.022).fillet(.051).weather(.326,.032)
    section(k<0?path.reverse():path,lip.points.map(([z,v])=>[v,z]),
      (...p)=>draw(trim,...p),ring=>cap(draw,trim,ring))
    scroll(carving(f,{x:k*.339,y:8.769,z:.179,size:.901,colour:light,range:460}),{side:k})
    const bed=profile(-.026).projection(.306).fillet(.021).ovolo(.022,.021)
      .fillet(.008).projection(-.011).fillet(.021).projection(.024).fillet(.024)
      .projection(-.331)
    horizontal(f,k*.933,7.978,1.014,bed.points)
    const upper=profile(-.014).projection(.253).fillet(.079).ovolo(.009,.023)
      .fillet(.013).cavetto(.058,.049).drip(.016,.01).projection(.015)
      .fillet(.059).weather(.337,.047)
    horizontal(f,k*.999,8.071,.879,upper.points)
  }
  const stem=carving(f,{y:8.657,z:.12,colour:light,range:600})
  stem.slab([[-.065,-.015],[-.108,.383],[.108,.383],[.065,-.015]],-.15,.302,.012)
  stem.block(0,.398,-.173,.304,.083,.379,.012)
  stem.block(0,.451,-.139,.232,.041,.333,.009)
  acanthusSpray(stem.child(0,.453,.002,.43),{spread:.501})
  for(const k of sides)carvedLeaf(stem.child(k*.038,.452,.024,.413,-k*.891))
}

function front(f,west){
  archFace(f)
  spandrel(f)
  const draw=mouldings(f,720),columns=[]
  section([-end,-landing,landing,end].map(x=>[x,sill(x)]),weather,(...p)=>draw(trim,...p))
  for(const k of sides){
    const runs=k<0?[-end,-landing]:[landing,end]
    section(runs.map(x=>[x,eave(x)-.111]),cornice,(...p)=>draw(trim,...p))
    const [a,b,c]=lightAxes(west,k)
    pier(f,k,(a+b)/2,a,b)
    pier(f,k,(b+c)/2,b,c)
    // The eastern arris at the north abutment has only a thin return.
    if(west||k<0)pier(f,k,4.987,c,c)
    for(const u of [.578,1.286]){
      const x=k*u
      columns.push({x,z:.126})
      console(f,x)
    }
  }
  repeatRelief(f,columns,column)
  pediment(f,draw)
  heraldry(f,west)
}

export function hertfordBridge(){
  // Preserve the January 1914 crossing between (607.68,35.10) and
  // (609.30,45.25). Local +Z looks west towards Catte Street.
  const s=site(0,0,608.49,40.175,bearing)
  const {arch}=galleryBridge(s,{id:'hertford/bridge',period:1914,span,depth,seat,thickness,
    source:'Jackson west elevation no. 7 (1913), Hertford College Magazine May 1914 pp.44–45, Oxford History Hertford Bridge, OS 25-inch, EA DSM.',
    inferred:'Skew springers, risers, handrails, glass sections, oak framing, east ornament, heraldic charges and drapery.',
    wall:material('ashlar',stone),lining:light,rise:archRise,crown,landing,fall,
    level:bed,steps,tread:'#71685f',bricks:['#985039','#a45a43','#954532','#a44e35'],
    ring,roof,lights:galleryLights,decorate:front})
  bridgeSection(s,arch)
}
