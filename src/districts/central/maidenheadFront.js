// POX0108203, 28 May 1908. Light fascia between dark uprights,
// dark projecting rails under the sashes and two pale lamp crowns.
// Compare POX0070116 looking south. The plates don't resolve the
// lettering, the glass pattern or the details of the lamp irons.
import {face,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {halfCurtain} from '../../architecture/sittingRoom.js'
import {brass,black,old,elm,nut,edge,finish,frame,turned,pipe} from '../north/lambCabinet.js'
import {entry,rise} from '../../survey/maidenhead.js'

const wine=material('paint','#652e26'),oxblood=material('paint','#40221f')
const putty=material('paint','#e2cda5'),gilt=material('brass','#c9a45d')
const lead=material('lead','#716d68'),stone=material('ashlar','#bcae96')
const jade=material('paint','#286256'),frost=material('paint','#d7e1d6')
const plate=.082,stall=.855,head=2.907,rail=2.363

function glass(p,y,w,h,z){
  for(const k of sides)clearPane(face(p,0,z+k*.13,k<0?pi:0),0,y,w,h)
}

// A small coloured quarry in each border light. The drawn line in the
// plate below ends in a pinched corner outside the folded linen.
function light(p,w){
  const h=head-rail-.082,y=(rail+head)/2
  for(const k of sides){
    p.box(k*(w/2-.066),y,plate,.034,h,.019,jade)
    p.box(0,y+k*(h/2-.019),plate,w-.145,.038,.02,jade)
    p.box(k*(w/2-.092),y,plate+.002,.008,h,.016,gilt)
    for(const sign of sides){
      const u=k*(w/2-.067),v=y+sign*(h/2-.021)
      p.box(u,v,plate,.052,.052,.029,gilt,0,pi/4)
      p.box(u,v,plate,.039,.039,.032,wine,0,pi/4)
    }
    p.beam(0,y-.187,plate,k*.194,y,plate,.009,old)
    p.beam(0,y+.187,plate,k*.194,y,plate,.009,old)
  }
  p.box(0,y,plate,.121,.121,.018,jade,0,pi/4)
  p.box(0,y,plate,.067,.067,.022,gilt,0,pi/4)
  p.ball(0,y,plate,.032,.032,.022,wine)
}

function fixing(p,x,y,z,c=brass){
  p.cyl(x,y,z,.007,.007,.004,c,10,0,pi/2)
  p.box(x,y,z+.002,.01,.0017,.0015,oxblood,0,.67)
}

function caseLight(f,id,a,b){
  const w=b-a,x=(a+b)/2,y=(head+stall)/2,h=head-stall
  f.opening({id,x,y,width:w,height:h,lights:4,rows:2,kind:'fixed',trim:wine},()=>{
    const p=face(f,x,0),span=w/4
    glass(p,y,w-.042,h-.06,plate)
    for(const k of sides){
      p.box(k*(w/2-.021),y,-.097,.052,h,.431,nut)
      p.box(k*(w/2+.024),y,-.304,.106,h+.133,.078,nut)
      p.box(0,y+k*(h/2-.019),-.085,w,.044,.393,nut)
      p.box(0,y+k*(h/2+.02),-.311,w+.18,.091,.06,nut)
    }
    p.box(0,rail,.062,w,.086,.155,wine)
    edge(p,0,rail-.034,.132,w,wine)
    p.box(0,rail+.012,.168,w,.008,.009,gilt)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*span,g=face(p,u,0)
      if(i){
        const post=u-span/2
        p.box(post,y,.045,.081,h,.168,oxblood)
        p.box(post,y,.142,.045,h,.028,wine)
        for(const k of sides)p.cyl(post+k*.025,y,.153,.006,.006,h,gilt,8)
        for(const v of [stall+.071,rail-.078,head-.082]){
          p.box(post,v,.142,.088,.087,.051,wine)
          fixing(p,post,v,.169)
        }
      }
      light(g,span)
      const mid=(stall+rail)/2,H=rail-stall-.086
      frame(g,0,mid,plate+.002,span-.086,H,wine,.017)
      frame(g,0,mid,plate+.003,span-.113,H-.026,putty,.006)
      for(const k of sides){
        const U=span/2-.107,V=H/2-.063
        g.box(k*U,mid,plate,.005,2*V-.052,.004,frost)
        g.box(0,mid+k*V,plate,2*U-.052,.005,.004,frost)
        for(const t of sides){
          g.box(k*(U-.022),mid+t*(V-.022),plate,.029,.029,.005,frost,0,pi/4)
          g.box(k*(U-.063),mid+t*(V-.063),plate,.012,.012,.005,frost,0,pi/4)
        }
      }
    }
    p.box(0,stall-.025,-.211,w+.17,.054,.373,nut)
    p.cyl(0,stall-.027,-.401,.018,.018,w+.169,elm,12,pi/2)
    halfCurtain(face(p,0,.089),0,stall,w-.142,.491)
  })
  // A sloping sill with a drip cut behind the paint line. The board
  // turns down over the joint at the foot of the jamb.
  const p=face(f,x,0)
  p.box(0,.416,.054,w+.169,.758,.126,wine)
  p.box(0,.068,.084,w+.203,.249,.213,oxblood)
  course(p,finish(wine),[[-w/2-.089,.728,.073],[w/2+.089,.728,.073]],
    profile().ovolo(.061,.032).fillet(.023).projection(.033).drip(.018,.007)
      .projection(.033).fillet(.045).weather(.134,.027).points)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*w/4
    frame(p,u,.465,.113,w/4-.098,.422,oxblood,.032)
    frame(p,u,.465,.119,w/4-.177,.34,wine,.012)
    if(i!==1)continue
    p.box(u,.46,.121,.374,.138,.019,black)
    frame(p,u,.46,.133,.389,.155,old,.01)
    for(let j=-6;j<=6;j++)p.box(u+j*.027,.46,.137,.009,.131,.014,old,0,0,.13)
    for(const k of sides)fixing(p,u+k*.184,.46,.144)
  }
  p.obstacle(0,.097,w+.174,.194)
}

function pilaster(f,x,w){
  const p=face(f,x,0)
  p.box(0,1.499,.09,w,2.948,.185,oxblood)
  p.box(0,1.697,.193,w-.041,2.033,.037,wine)
  frame(p,0,1.697,.213,w-.082,1.937,oxblood,.017)
  for(let i=-1;i<=1;i++)p.cyl(i*.027,1.697,.218,.006,.006,1.842,oxblood,8)
  for(const [y,h,d,extra,c] of [[.145,.341,.261,.041,black],[.464,.31,.226,.018,wine],
    [.628,.046,.25,.036,oxblood],[2.755,.095,.238,.015,wine],[2.836,.081,.291,.059,oxblood],
    [2.933,.123,.324,.091,wine]])p.box(0,y,d/2,w+extra,h,d,c)
  edge(p,0,.643,.207,w+.036,wine)
  for(const y of [.34,.584,2.716])for(const k of sides)fixing(p,k*(w/2-.027),y,y>2?.24:.228)
  p.obstacle(0,.124,w+.04,.248)
}

function entrance(f){
  const width=1.46,p=face(f,entry,0)
  f.door({id:'public',x:entry,sill:rise,width,height:2.16,kind:'clear',walkThrough:'right',
    trim:oxblood.tint,paint:wine.tint})
  p.obstacle(width/2-.036,-.77,.06,width-.012)
  const y=(2.437+head)/2
  f.opening({id:'transom',kind:'fixed',x:entry,y,width,height:head-2.437,lights:2,rows:1},()=>{
    glass(p,y,width,head-2.437,-.048)
    for(const k of sides)light(face(p,k*width/4,-.13),width/2)
    p.box(0,y,-.042,.053,.472,.068,wine)
    p.box(0,2.402,-.11,width,.079,.395,wine)
    p.box(0,head,-.11,width,.091,.395,wine)
  })
  for(const k of sides){
    p.box(k*.763,1.541,-.223,.079,2.799,.171,nut)
    p.box(k*.785,1.541,-.312,.109,2.817,.067,nut)
    p.box(k*.775,y,-.05,.086,.512,.207,wine)
    // The fixed part of the latch is flush in the opposite lining.
    if(k<0)p.box(k*.729,1.193,-.023,.004,.118,.046,old)
  }
  p.box(0,2.945,-.31,1.708,.094,.082,nut)
  p.box(0,rise-.165,.02,1.75,.33,.68,stone)
  p.box(0,rise+.002,.089,1.469,.006,.102,brass)
  for(const z of [.056,.063,.117,.124])p.box(0,rise+.005,z,1.441,.002,.003,old)
  for(let j=-5;j<=5;j++){
    p.cyl(j*.138,rise+.005,.09,.006,.006,.003,old,9)
    p.box(j*.138,rise+.007,.09,.009,.001,.002,black,.79)
  }
}

// A gas pipe turns up through the shelf. The two iron scrolls end
// short of the collar so the basket can be lifted off the spindle.
function lamp(f,x){
  const p=face(f,x,0)
  p.box(0,3.852,.115,.161,.382,.244,black)
  p.box(0,3.552,.771,.05,.053,1.133,black)
  p.beam(0,3.961,.217,0,3.553,1.138,.029,black)
  pipe(p,[[0,3.604,.21],[0,3.604,1.175],[0,3.621,1.207],[0,3.788,1.207]],.014,old)
  for(const k of sides){
    p.beam(k*.195,3.583,.225,k*.014,3.564,.978,.017,black)
    const q=face(p,k*.026,0)
    pipe(q,Array.from({length:31},(_,j)=>{
      const a=j*pi/12,r=.176-.0046*j
      return [0,3.555-r*Math.sin(a),.914+r*Math.cos(a)]
    }),.012,black,[1,0,0])
    for(const v of [3.73,3.961])fixing(p,k*.053,v,.241,old)
  }
  const g=face(p,0,1.207)
  turned(g,0,3.435,0,black,[[0,.01],[.039,.052],[.098,.032],[.142,.075],[.166,.053],[.214,.098],[.24,.093]])
  g.ball(0,3.872,0,.22,.242,.22,{gas:'#ffe6ac',burner:0})
  for(let i=0;i<6;i++){
    const t=face(g,0,0,i*pi/3)
    pipe(t,Array.from({length:15},(_,j)=>{
      const a=-1.14+j*.15
      return [0,3.872+.244*Math.sin(a),.225*Math.cos(a)]
    }),.007,black,[1,0,0])
  }
  turned(g,0,4.061,0,black,[[0,.148],[.022,.205],[.045,.207],[.063,.15],
    [.146,.064],[.194,.058],[.198,.074],[.215,.072],[.237,.019]],24)
  g.ball(0,4.314,0,.029,.043,.029,brass)
}

function board(f,a,b){
  const x=(a+b)/2,w=b-a,p=face(f,x,0)
  p.box(0,3.241,.119,w,.618,.264,oxblood)
  p.box(0,3.232,.254,w-.141,.483,.033,putty)
  // Dark cut letters stand forward of the light board, so the lamp
  // brackets and the lettering share the same pool of light at night.
  nameboard(p)
  for(const k of sides){
    p.box(0,3.232+k*.225,.276,w-.105,.009,.008,wine)
    p.box(k*(w/2-.159),3.226,.277,.097,.097,.011,gilt,0,pi/4)
  }
  edge(p,0,2.941,.251,w,wine)
  course(p,finish(wine),[[-w/2,3.479,.16],[w/2,3.479,.16]],
    profile().projection(.119).fillet(.029).cavetto(.046,.043).projection(.038)
      .fillet(.018).cymaRecta(.051,.062).fillet(.022).points)
  p.box(0,3.677,.212,w+.043,.026,.446,lead,0,0,.088)
  for(let j=0;j<=6;j++)p.box((j/6-.5)*(w-.036),3.695,.214,.018,.017,.427,lead,0,0,.088)
}

// Planted Roman capitals on a common cap line. The broad strokes are
// 44 mm, the hairlines 22 mm. Give the round letters a little overshoot.
function nameboard(p){
  const letters='MAIDENHEAD  HOTEL',ink=material('paint','#331e1a')
  for(const [i,ch] of [...letters].entries()){
    const g=face(p,(i-(letters.length-1)/2)*.454,.271)
    const stroke=(x,y,u,v,t=.022)=>g.beam(x,3.071+y,0,u,3.071+v,0,t,ink)
    const rule=(a,b,y)=>g.box((a+b)/2,3.071+y,.006,b-a,.022,.017,ink)
    function post(x){
      stroke(x,0,x,.318,.044)
      for(const y of [0,.318])rule(x-.056,x+.056,y)
    }
    function bowl(side){
      const arc=Array.from({length:15},(_,j)=>{
        const a=pi*(j/14-.5)
        return [side*.124*Math.cos(a),.159+.165*Math.sin(a)]
      })
      for(let j=0;j<14;j++)
        stroke(...arc[j],...arc[j+1],.023+.021*Math.sin((j+.5)*pi/14))
    }
    if(ch==='M'){
      post(-.138);post(.138)
      stroke(-.138,.317,0,.017,.038)
      stroke(.138,.317,0,.017)
    }else if(ch==='A'){
      stroke(-.128,0,-.004,.323)
      stroke(-.004,.323,.128,0,.044)
      rule(-.086,.086,.114)
      for(const k of sides)rule(k*.128-.048,k*.128+.048,0)
    }else if(ch==='I')post(0)
    else if(ch==='O'){bowl(-1);bowl(1)}
    else if(ch==='D'){
      post(-.108)
      bowl(1)
      for(const y of [0,.318])rule(-.108,.01,y)
    }else if(ch==='H'||ch==='N'){
      post(-.112);post(.112)
      if(ch==='H')rule(-.112,.112,.159)
      else stroke(-.112,.319,.112,0,.035)
    }else if(ch==='T'){
      post(0);rule(-.133,.133,.318)
      for(const k of sides)stroke(k*.122,.318,k*.133,.247)
    }else if(ch==='E'||ch==='L'){
      post(-.104);rule(-.104,.126,0)
      stroke(.115,0,.134,.071)
      if(ch==='E'){
        rule(-.104,.126,.318)
        stroke(.115,.318,.129,.254)
        rule(-.104,.069,.163)
        stroke(.064,.121,.064,.205)
      }
    }
  }
}

function guard(f,x,w){
  const p=face(f,x,0)
  p.box(0,3.929,.196,w+.062,.037,.436,black)
  for(const k of sides){
    p.beam(k*w*.384,3.721,.014,k*w*.384,3.915,.371,.031,black)
    p.cyl(k*w/2,4.093,.21,.016,.016,.426,black,10,0,pi/2)
    p.cyl(k*w/2,4.013,.399,.014,.014,.167,black,8)
  }
  p.cyl(0,4.093,.399,.017,.017,w,black,12,pi/2)
  const n=Math.floor(w/.145)
  for(let j=1;j<n;j++){
    const u=(j/n-.5)*w
    p.cyl(u,4.014,.398,.008,.008,.149,black,8)
    p.ball(u,4.056,.398,.013,.018,.013,old)
  }
}

export function hotelFront(f){
  const a=-f.w/4,b=f.w/2-.208
  entrance(f)
  caseLight(f,'smoking-room',a+.281,entry-1.054)
  caseLight(f,'bar-room',entry+1.054,b-.277)
  for(const x of [a+.135,entry-.921,entry+.921,b-.133])pilaster(f,x,.239)
  board(f,a,b)
  for(const x of [entry-2.26,entry+2.26])lamp(f,x)
  for(const i of [1,2,3])guard(f,(i-1.5)*f.w/4,i===1?1.403:2.368)
}
