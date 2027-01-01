// Taunt, POX0105789 (1907). The lower glazed courses go round the
// corner and stop at the deep door. Above the paired leaves the bars
// carry right up to the intrados. The lamp is to the left, off axis.
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {frame,pipe,turned} from '../north/lambCabinet.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {rise} from '../../survey/royalBlenheim.js'

const dark=material('wood','#48261e'),wine=material('paint','#572720')
const ivory=material('paint','#eee0bf'),stone=material('ashlar','#d3bd98')
const black=material('iron','#272826'),gold=material('brass','#c29451')
const inside=material('render','#ecd9ab'),oak=material('wood','#805034')
const reds=['#713228','#81382c','#8a4131','#793129'].map(c=>material('paint',c))
const tile=stockSection('blenheim-glazed',[[.29,-.5],[.5,-.46],[.5,.46],[.29,.5],[-.5,.5],[-.5,-.5]])
const sill=1.296,rail=rise+2.206,spring=2.765,crown=3.104

function screw(p,x,y,z){
  p.cyl(x,y,z,.005,.006,.003,gold,12,0,pi/2)
  p.box(x,y,z+.0018,.009,.0014,.0008,black,0,.47)
}

function dado(f,l,r){
  const w=r-l,n=Math.round(w/.212),u=w/n
  f.box((l+r)/2,.593,.003,w,1.22,.015,'#8e7463')
  for(let j=0;j<12;j++)for(let i=0;i<n+j%2;i++){
    const x=l+(i+.5-j%2*.5)*u,a=Math.max(l,x-u/2),b=Math.min(r,x+u/2)
    f.box((a+b)/2,.052+.1*j,.019,b-a-.005,.095,.022,tile(reds[(i+3*j+Math.floor(i/4))%4]))
  }
  course(f,reliefColour(stone),[[l,1.204,0],[r,1.204,0]],
    profile(-.027).projection(.086).ovolo(.01,.016).fillet(.035).weather(.059,.016).points)
}

function lantern(f){
  const p=face(f,-1.147,0)
  p.box(0,3.992,.176,.094,.774,.084,black)
  for(const y of [3.666,3.995,4.321]){
    p.cyl(0,y,.219,.023,.023,.024,gold,6,0,pi/2)
    p.cyl(0,y,.236,.013,.013,.015,black,6,0,pi/2)
  }
  p.box(0,4.162,.627,.039,.041,.914,black)
  p.beam(0,3.73,.158,0,4.15,.977,.026,black)
  for(const k of sides){
    const curl=samples(33,t=>{
      const a=t*pi*2.36,r=.216-.185*t
      return [k*.019,4.162+r*Math.sin(a),.627+r*Math.cos(a)]
    })
    pipe(p,curl,.012,black,[1,0,0])
    p.beam(k*.019,4.162,.429,k*.019,4.264,.199,.017,black)
  }
  const q=face(p,0,1.039,pi/4)
  turned(q,0,3.785,0,black,[[0,.09],[.032,.116],[.043,.081],[.111,.062],[.116,.089],
    [.137,.089],[.148,.051],[.238,.032],[.26,.044],[.27,.032],[.38,.014]])
  q.cyl(0,3.432,0,.298,.159,.492,{gas:'#ffdb95'},4)
  q.cyl(0,3.745,0,.089,.362,.143,black,4)
  q.cyl(0,3.681,0,.366,.366,.021,black,4)
  q.cyl(0,3.177,0,.182,.133,.042,black,4)
  for(let j=0;j<4;j++){
    const a=face(q,0,0,j*pi/2)
    a.beam(0,3.175,.162,0,3.679,.302,.024,black)
    a.beam(0,3.694,.337,0,3.821,.082,.013,gold)
    a.beam(0,3.176,.163,0,3.008,.067,.012,black)
  }
  turned(q,0,2.899,0,black,[[0,.022],[.033,.04],[.068,.036],[.092,.072],[.113,.071],[.125,.046],[.263,.063]])
}

// A segment struck from below the transom. Each rubbed brick has
// two radial beds. The pale pointing is left behind their arrises.
function fan(p,w){
  const a=w/2,h=crown-spring,R=(a*a+h*h)/(2*h),theta=Math.asin(a/R)
  const y=crown-R
  const arc=(x,d=0)=>y+Math.sqrt((R+d)**2-x*x)
  const xyz=(t,r,z)=>[Math.sin(t)*(R+r),y+Math.cos(t)*(R+r),z]
  const colour=reliefColour('#ad5037','brick'),joint=reliefColour('#a3836a','brick')
  const ring=(i,l,r,z)=>[xyz(i,l,-.169),xyz(i,l,z),xyz(i,r,z),xyz(i,r,-.169)]
  loft(p,joint,samples(36,t=>ring((2*t-1)*theta,0,.209,.006)),{smooth:false,caps:true,range:380})
  for(let j=-7;j<=7;j++){
    const t=theta*2*j/15,b=theta/15-.003/R
    loft(p,colour,[ring(t-b,0,.207,.016),ring(t+b,0,.207,.016)],{smooth:false,caps:true,range:185})
  }
  // Fill both corners behind the arch with the same curve on the
  // inside of the wall. Continue the moulded stop over the spring.
  for(const k of sides){
    const path=samples(19,t=>[k*a*t,arc(a*t)-.002])
    path.push([k*a,crown+.01],[0,crown+.01])
    loft(p,reliefColour(inside),[-.321,-.16].map(z=>path.map(([x,y])=>[x,y,z])),
      {caps:true,smooth:false,range:185})
    p.box(k*(a-.027),(spring+rail)/2,-.116,.056,spring-rail,.133,ivory)
    p.box(k*(a+.041),spring-.051,.018,.202,.094,.116,stone)
    p.box(k*(a+.041),spring-.014,.037,.222,.021,.121,ivory)
  }
  for(const d of [-.032,-.055])pipe(p,samples(36,t=>xyz((2*t-1)*theta,d,-.093)),d===-.032?.032:.009,ivory,[0,0,1])
  const cols=Math.round(w/.183)
  for(let i=1;i<cols;i++){
    const x=w*(i/cols-.5),t=arc(x,-.027)
    p.box(x,(t+rail)/2,-.124,.022,t-rail,.047,ivory)
    p.box(x,(t+rail)/2,-.098,.009,t-rail,.006,stone)
  }
  for(const v of [rail+.19,rail+.369,rail+.548]){
    const l=v<spring?a:Math.sqrt((R-.033)**2-(v-y)**2)
    p.box(0,v,-.124,l*2,.022,.045,ivory)
  }
  p.box(0,rail+.031,-.119,w,.064,.152,ivory)
}

function window(f,id,x,w,door=false){
  const b=door?rail:sill,p=face(f,x,0)
  f.opening({id,kind:'segmental',width:w,height:crown-b,x,y:(b+crown)/2,lights:2,rows:3,rise:crown-spring},()=>{
    for(const k of sides)clearPane(face(p,0,-.13+k*.131,k<0?pi:0),0,(b+crown)/2,w,crown-b)
    fan(p,w)
    if(door)return
    course(p,reliefColour(stone),[[-w/2-.09,b,0],[w/2+.09,b,0]],
      profile(-.198,-.085).projection(.257).drip(.014,.009).projection(.024)
        .line(.005,.007).fillet(.049).weather(.163,.027).points)
    p.box(0,b-.017,-.298,w+.173,.046,.244,oak)
    p.cyl(0,b-.021,-.415,.022,.022,w+.169,oak,12,pi/2)
    p.box(0,rail-.026,-.136,w,.067,.18,ivory)
    const v=(rail+b)/2
    p.box(0,v,-.143,.072,rail-b,.142,ivory)
    p.box(0,v,-.065,.022,rail-b,.023,stone)
    for(const k of sides){
      p.box(k*(w/2-.039),v,-.137,.08,rail-b,.161,ivory)
      p.box(0,v+k*((rail-b)/2-.024),-.134,w,.048,.095,ivory)
      const u=k*(w/4-.02),h=rail-b-.123,d=w/2-.118
      frame(p,u,v,-.114,d,h,ivory,.012)
      frame(p,u,v,-.156,d,h,oak,.014)
      // Fine paired borders leave the middle of each plate clear.
      for(const j of sides){
        const a=d/2-.042,t=h/2-.046
        for(const r of [0,.012]){
          p.box(u+j*(a-r),v,-.127,.0035,2*(t-r-.033),.002,ivory)
          p.box(u,v+j*(t-r),-.127,2*(a-r-.033),.0035,.002,ivory)
          for(const m of sides)p.beam(u+j*(a-r-.033),v+m*(t-r),-.127,u+j*(a-r),v+m*(t-r-.033),-.127,.0035,ivory)
        }
        p.box(k*(w/2-.052),v+j*.336,-.051,.046,.078,.008,gold)
        for(const i of sides)screw(p,k*(w/2-.052),v+j*.336+i*.025,-.046)
      }
      p.cyl(k*.05,v,-.218,.022,.022,.029,gold,10,0,pi/2)
      p.beam(k*.05,v,-.235,k*.082,v-.087,-.247,.014,gold)
    }
  })
}

export function frontage(f,hand){
  const a=f.w/2
  if(!hand){
    f.door({id:'public',x:0,width:1.54,height:2.206,sill:rise,z:-.135,kind:'clear',
      paired:true,walkThrough:'both',trim:dark.tint,paint:wine.tint})
    window(f,'door-light',0,1.54,true)
    for(const k of sides){
      f.obstacle(k*.735,-.52,.07,.79)
      f.box(k*.833,1.253,-.046,.119,2.224,.131,dark)
      f.box(k*.879,1.254,.021,.014,2.225,.012,gold)
      for(const y of [.27,1.223,2.24])screw(f,k*.88,y,.028)
      dado(f,k<0?-a:.898,k<0?-.898:a)
    }
    pavedApron(f,-a,0,f.w,1.17,4,2,.131,.095)
    f.box(0,rise-.145,.012,1.768,.3,.656,stone)
    // A square of quarry tiles is set out from the hinge line.
    const tiles=['#873d2b','#562e28','#b6794c','#ddd2a4'].map(c=>material('tile',c))
    f.box(0,rise+.002,-1.091,1.685,.005,1.566,dark)
    for(let i=-6;i<=6;i++)for(let j=0;j<12;j++){
      const ring=Math.min(6-Math.abs(i),j,11-j)
      const colour=ring===0?1:ring===1?2+(i+j+6)%2:ring===2?1:(i+j+6)%2?0:2
      f.box(i*.129,rise+.006,-.381-.129*j,.126,.006,.126,tiles[colour])
    }
    for(const z of [.219,.245,.271,.297])f.box(0,rise+.006,z,1.61,.003,.006,dark)
    lantern(f)
  }else{
    // Three tall lights nearest the splay. The service end is less
    // legible in Taunt. Keep a separate door and two further lights.
    // The St Ebbe’s flags belong to its profiled street. Pembroke
    // has a strip of flags on the house side of the setts.
    if(hand>0)pavedApron(f,-a,0,f.w,1.078,14,2,.127,.095)
    const at=d=>hand*(d-a)
    const far=hand>0?[9.001,10.784]:[6.717,10.718]
    for(const [i,d] of [1.096,3.071,5.046,...far].entries())
      window(f,'plate-'+i,at(d),i<3?1.362:1.122)
    const x=at(hand>0?6.949:8.779)
    f.door({id:'private',x,width:1.12,sill:rise,height:2.206,kind:'panelled',paint:dark.tint,trim:wine.tint})
    window(f,'private-light',x,1.12,true)
    f.box(x,rise-.19,.042,1.39,.38,.403,stone)
    f.box(x,rise+1.103,-.203,1.12,2.206,.213,dark)
    for(const y of [.72,1.72])for(const k of sides)frame(f,x+k*.238,y,-.321,.379,.762,oak,.027)
    dado(f,-a,x-.613)
    dado(f,x+.613,a)
    for(const d of [2.083,4.059,6.034]){
      const x=at(d)
      f.box(x,3.133,.072,.259,.647,.181,stone)
      f.box(x,3.388,.107,.387,.131,.254,stone)
      f.box(x,3.259,.129,.324,.066,.227,stone)
      f.ball(x,3.098,.156,.104,.132,.071,wine)
      for(let j=0;j<8;j++){
        const t=j*pi/4
        f.ball(x+.077*Math.cos(t),3.098+.092*Math.sin(t),.198,.04,.044,.03,stone)
      }
      f.ball(x,3.098,.227,.048,.048,.036,stone)
    }
  }
  lineWall(f,{base:-.71,top:3.886,depth:.16,material:inside})
  wallPiers(f,.32)
}
