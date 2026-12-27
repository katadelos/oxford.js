import {face,pi,sides} from '../architecture/range.js'
import {samples,sweepSections} from '../architecture/geometry/surfaces.js'
import {retain} from '../core/placement.js'
import {surfaces} from './sheldonianFabric.js'

// c.1905. Clark's Bodleian Guide (1906), pp.35,46–50, Gibson's Some
// Oxford Libraries (1914), pl. III, RCHME Oxford (1939), Duke Humfrey
// looking E, Arts End SE and Selden NW. In the medieval room each
// alternate press shares an axis with a later purlin brace.
// Oxford Tree-Ring Laboratory, Bodleian Library (VAG record 1100).
const timber='#503220',arris='#895c36',shadow='#362318',stone='#cdb58e'
const right=pi/2

// The painted faces travel round the bow. The stopped ends enter the
// post at the foot and the underside of the tie at the head.
function painted(f,art,path,height,depth,period){
  const h=height/2,d=depth/2,c=.032
  if(path[0][0]>path.at(-1)[0])path.reverse()
  const {rows}=sweepSections(path,[[-h,-d],[h-c,-d],[h,-d+c],[h,d-c],[h-c,d],[-h,d]],{up:[0,0,1]})
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],u=(i-1)%period/period
    art.scroll(f,[a[1],b[1],b[0],a[0]],u,u+1/period)
    art.scroll(f,[a[4],b[4],b[5],a[5]],u,u+1/period)
    // A straight tie needs the repeats only on its painted cheeks.
    if(period===1&&i>1)continue
    const end=period===1?rows.at(-1):b
    for(const j of [1,2,3,5]){
      const k=(j+1)%6
      art.wood(f,[a[j],end[j],end[k],a[k]],j===1||j===3)
    }
  }
}

// The ribs run through several panels. Keep the splayed section and
// carry the narrow central reed on its soffit in the same oak strip.
function reed(f,art,a,b,w,d){
  const {rows:[p,q]}=sweepSections([a,b],[[-w,.027],[-w,-d*.71],[-w*.61,-d],
    [w*.61,-d],[w,-d*.71],[w,.027]])
  for(let j=1;j<p.length;j++){
    const strip=[p[j-1],q[j-1],q[j],p[j]]
    if(j===3)art.reed(f,strip)
    else art.wood(f,strip,j===2||j===4)
  }
}

function boss(f,art,x,y,z,slope){
  const ring=(r,h)=>sides.flatMap(k=>sides.map(i=>[x+k*i*r,y+h+k*r*slope,z+k*r]))
  const foot=ring(.114,-.091),shield=ring(.091,-.162)
  art.boss(f,shield)
  for(let j=0;j<4;j++){
    const n=(j+1)%4
    art.wood(f,[foot[j],foot[n],shield[n],shield[j]],true)
  }
}

function boards(f,art,length,r,bays,seat,rise,arts){
  const p=length/(4*bays),n=arts?3:4,ridge=seat+rise
  const y=z=>ridge-rise*Math.abs(z/r)
  for(const k of sides){
    // Oak backing and the wall plate meet behind the painted soffit.
    f.box(0,seat+rise/2+.079,k*r/2,length,.149,Math.hypot(r,rise),timber,0,0,k*Math.atan(rise/r))
    f.box(0,seat-.102,k*(r-.091),length,.221,.184,timber)
    f.box(0,seat-.198,k*(r-.11),length,.052,.246,arris)
    const step=k*r/n
    for(let j=0;j<n;j++){
      const z=step*j
      if(j||k>0)reed(f,art,[-length/2,y(z),z],[length/2,y(z),z],!j||j===2?.102:.067,.118)
      for(let i=0;i<4*bays;i++){
        const a=-length/2+p*i
        // Read from the aisle. Both pages turn at the ridge.
        art.shield(f,k>0?a+p:a,y(z+step),z+step,-k*p,-step,y(z)-y(z+step),arts,i+j)
        if(i%4&&(j||k>0))boss(f,art,a,y(z),z,j?-k*rise/r:0)
      }
    }
  }
  for(let i=0;i<=4*bays;i++){
    const cross=face(f,-length/2+i*p,0,right)
    for(const k of sides)reed(cross,art,[0,ridge,0],[k*r,seat,0],i%4?.067:.114,.117)
  }
}

// RCHME identifies heads and shield-bearing angels as well as plain
// bearings. The individual positions and shortened carving are inferred.
function corbel(f,carving,k,r,y,angel,plain){
  const x=k*(r-.139)
  f.box(x,y-.039,0,.339,.106,.373,stone)
  const at=(w,h,p)=>{
    const [a,b]=f.survey(k*(r-p),w)
    return [a,y+h,b]
  }
  const ring=(h,w,d)=>[at(-w,h,-.01),at(-w,h,d*.71),at(-w*.62,h,d),at(w*.62,h,d),at(w,h,d*.71),at(w,h,-.01)]
  function tier(a,b,tint){
    for(let i=1;i<a.length;i++)carving.face(tint,a[i-1],a[i],b[i],b[i-1])
  }
  const a=ring(-.083,.169,.292),b=ring(-.146,.139,.26),c=ring(plain?-.259:-.366,.094,.136)
  tier(a,b,'#baa07b');tier(b,c,'#af956e')
  carving.face(stone,...c)
  if(plain)return
  const forehead=ring(-.16,.106,.353),jaw=ring(-.266,.08,.309)
  tier(ring(-.088,.133,.292),forehead,stone)
  tier(forehead,jaw,'#d2ba92')
  tier(jaw,ring(-.292,.057,.196),stone)
  const nose=at(0,-.223,.389)
  for(const j of sides){
    carving.face(stone,at(0,-.155,.35),nose,at(j*.033,-.227,.322))
    if(!angel)continue
    carving.face(stone,at(j*.068,-.275,.26),at(j*.184,-.134,.241),at(j*.154,-.31,.196),at(j*.055,-.43,.119))
    carving.face('#a68b63',at(j*.184,-.134,.241),at(j*.168,-.16,.04),at(j*.154,-.31,.196))
    carving.face('#b59a72',at(j*.084,-.287,.29),at(j*.084,-.309,.169),at(0,-.474,.134))
  }
  if(angel){
    carving.face(stone,at(-.084,-.287,.29),at(.084,-.287,.29),at(0,-.474,.134))
    carving.face('#a78b65',at(-.084,-.287,.29),at(.084,-.287,.29),at(.084,-.299,.172),at(-.084,-.299,.172))
  }
}

function principal(f,art,carving,r,seat,rise,arts,middle){
  const tie=seat-.322,top=tie-.284
  const spring=arts?(middle?6.361:6.125):3.633
  const n=arts?8:16
  const bow=i=>{
    const a=1.25*(i*2-1)
    return [Math.sin(a)/Math.sin(1.25)*(r-.126),top-(top-spring)*(1-Math.cos(a))/(1-Math.cos(1.25)),0]
  }
  painted(f,art,samples(n,bow),.258,.207,4)
  painted(f,art,samples(n/2,i=>[(2*i-1)*r,tie,0]),.324,.289,1)
  for(const k of sides){
    const h=tie+.135-spring
    f.box(k*(r-.13),spring+h/2,0,.231,h,.223,timber)
    // The east light rises into the centre bay at Arts End. Its two
    // neighbours spring higher, leaving the spandrels to bear the ends.
    corbel(f,carving,k,r,spring,arts?middle&&k>0:true,arts&&(!middle||k<0))
    if(!arts){
      const [x,y]=bow(.873)
      f.box(k*x,(y+top)/2,0,.138,top-y+.202,.138,timber)
    }
    f.beam(0,seat+rise-.14,0,k*r,seat-.13,0,.22,timber)
  }
  const base=tie+.131,h=seat+rise-base-.061
  f.box(0,base+h/2,0,.235,h,.248,timber)
  f.box(0,base+.091,0,.291,.103,.278,arris)
  f.box(0,tie,0,.238,.242,.321,timber)
  for(const k of sides){
    const z=k*.161
    art.boss(f,[[-.115,tie-.111,z],[.115,tie-.111,z],[.115,tie+.119,z],[-.115,tie+.119,z]])
  }
}

// Intermediate braces do not run across the aisle. The open centre
// between them lets one read all four boards up to the ridge.
function intermediate(f,art,carving,r,seat,rise){
  const spring=3.576,head=seat+rise/2-.151
  for(const k of sides){
    const heel=k*(r-.13),h=seat-.124-spring
    f.box(heel,spring+h/2,0,.19,h,.187,timber)
    corbel(f,carving,k,r,spring,false,false)
    const brace=t=>[heel+(k*r/2-heel)*t,spring+(head-spring)*t*(1.55-.55*t),0]
    painted(f,art,samples(6,brace),.196,.164,2)
    const [x,y]=brace(.326),u=seat+rise*(1-Math.abs(x)/r)-.07
    f.box(x,(y+u)/2,0,.098,u-y,.119,timber)
  }
}

function roof(f,art,carving,length,r,bays,seat,rise,arts){
  boards(f,art,length,r,bays,seat,rise,arts)
  for(let i=1;i<2*bays;i++){
    const x=length*(i-bays)/(bays*2),g=face(f,x,0,right)
    if(i%2===0)principal(g,art,carving,r,seat,rise,arts,Math.abs(x)<3)
    else if(!arts)intermediate(g,art,carving,r,seat,rise)
  }
  // The stone cornice is interrupted above the east window.
  for(const k of sides){
    const lengthOfRun=arts&&k>0?length/2-3.17:length
    const offsets=arts&&k>0?[-(length-lengthOfRun)/2,(length-lengthOfRun)/2]:[0]
    for(const x of offsets){
      f.box(x,seat-.302,k*(r-.072),lengthOfRun,.193,.159,stone)
      f.box(x,seat-.253,k*(r-.105),lengthOfRun,.049,.222,'#e2cda3')
      f.box(x,seat-.39,k*(r-.095),lengthOfRun,.052,.192,'#b89a72')
    }
  }
}

// Selden has a much quieter flat ceiling of plain boards and deep
// square coffers. The count down the long axis is estimated from pitch.
function selden(f,art){
  const y=6.703,w=8.04,d=27.25
  f.box(0,y+.069,0,w,.139,d,'#805638')
  for(let i=0;i<=24;i++){
    const z=d*(i/24-.5)
    reed(f,art,[-w/2,y,z],[w/2,y,z],.087,.204)
  }
  const g=face(f,0,0,right)
  for(let j=0;j<=7;j++){
    const x=w*(j/7-.5)
    reed(g,art,[-d/2,y,x],[d/2,y,x],.082,.186)
  }
  for(const k of sides){
    f.box(k*(w/2-.076),y-.169,0,.179,.177,d,timber)
    f.box(k*(w/2-.086),y-.217,0,.219,.058,d,arris)
    f.box(0,y-.174,k*(d/2-.071),w,.149,.159,shadow)
  }
}

export function humfreyCeiling(f,art){
  const carving=surfaces(),room=retain(f,'humfrey-roof')
  roof(face(room,-19.1,0),art,carving,26,4.75,5,6.08,1.14,false)
  roof(face(room,-2.335,0,right),art,carving,26.7,2.705,7,7.022,.641,true)
  selden(face(room,-36.98,0),art)
  carving.finish(f)
}
