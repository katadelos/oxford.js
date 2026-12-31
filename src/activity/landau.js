import {foldingHead} from './foldingHead.js'
import {row,axis} from './coachMetal.js'
import {openBrake} from './openBrake.js'
import {sides,black,iron,gold,ivory,oak,trim} from './coachGear.js'
import {underframe,seat,lamps} from './coachTrim.js'
import {rearAxle} from './cabSeats.js'

// The Carriage Foundation, /item/canoe-landau-maidstone, McNaught.
// Yellow and black, red buttoned morocco, brown box cloth, broadlace,
// bone furniture and the two folding heads. A hire body with a short
// wheelbase, no heraldry. Shades, lace repeat and dimensions inferred.
const ochre='#b98638',cloth='#564131',morocco='#923538',cord='#3a2920'

// The doors, waist and lining all follow the same tumbling side. Run a
// second fine line back along the curve of the sill into each end panel.
const rocker=x=>.742+.218*((x+.21)/1.08)**4
const waist=x=>1.47+.073*((x+.21)/1.08)**2
const breadth=(x,y)=>.662-.088*(y-1.19)**2-.051*((x+.21)/1.08)**4
function side(s,d){
  const edge=(x,y,depth=0)=>[x,y,d*(breadth(x,y)+depth)]
  const line=(a,b,y,t,r,c)=>s.pipe(row(12,u=>{
    const x=a+(b-a)*u
    return edge(x,y(x),t)
  }),r,c,6,18)
  for(const [a,b,door] of [[-1.27,.039],[.045,.509,true],[.515,.842]]){
    const face=(t,u,offset=0)=>{
      const x=a+(b-a)*t
      return edge(x,rocker(x)+(waist(x)-rocker(x))*u,offset)
    }
    const skin=(u,v)=>row(14,t=>face(d>0?t:1-t,u,v))
    s.sheet(ochre,[skin(0,-.058),skin(0,-.006),skin(.015,0),skin(.13,0),skin(.38,0),
      skin(.62,0),skin(.88,0),skin(.987,0),skin(1,-.005),skin(1,-.058)])
    s.sheet(cloth,[1,.65,.3,0].map(u=>skin(u,-.058)))
    for(const t of [0,1]){
      const end=row(10,u=>face(t,u,-.03))
      s.pipe(end,.031,black,8,12)
    }
    line(a,b,waist,-.031,.033,black)
    // Broad black lining at the edge, a hairline just inboard.
    for(const [h,direction] of [[waist,-1],[rocker,1]]){
      const band=[.022,.049].map(v=>row(21,t=>{
        const x=a+(b-a)*t
        return edge(x,h(x)+v*direction,.0017)
      }))
      s.sheet(black,d*direction>0?band:band.reverse())
      line(a,b,x=>h(x)+.062*direction,.003,.0038,black)
    }
    // Covered roll along the sill, fitted to the rebate for the
    // lowered light. The dark line is its opening between the seals.
    line(a,b,x=>waist(x)+.028,-.028,.009,cord)
    line(a,b,x=>waist(x)+.027,-.052,.008,morocco)
    line(a,b,x=>waist(x)-.05,-.063,.011,morocco)
    line(a,b,x=>waist(x)-.061,-.065,.0028,trim)
    if(!door){
      for(const [t,sign] of [[0,1],[1,-1]]){
        const u=t+.021*sign/(b-a)
        const segment=row(12,k=>face(u,.054+.892*k,.003))
        s.pipe(segment,.005,black,6,16)
      }
    }
    if(!door)continue
    // Raised door field inside a narrow painted fillet.
    const rim=[[.07,.15],[.09,.12],[.9,.12],[.93,.15],[.93,.81],[.9,.85],[.1,.85],[.07,.81]]
    const inset=(u,v,h)=>rim.map(([x,y])=>face(.5+u*(x-.5),.49+v*(y-.49),h))
    s.sheet(ochre,[inset(1,1,.002),inset(.975,.987,.009),inset(.924,.959,.009),
      inset(.902,.941,.001)].map(r=>d>0?r:r.reverse()),true)
    s.pipe(inset(1,1,.005),.007,black,7,44,true)
    s.pipe(inset(.949,.973,.009),.0032,gold,6,44,true)
    s.pipe(inset(.87,.911,.003),.0033,black,6,44,true)
    for(const x of [.329,.456]){
      s.turn(edge(x,1.347),[0,0,d],gold,[[0,.025],[.009,.027],[.018,.016],[.042,.011]],12)
      s.ball(...edge(x,1.347,.044),.018,.018,.018,gold)
    }
    s.pipe([[.329,1.347],[.345,1.303],[.39,1.294],[.44,1.303],[.456,1.347]]
      .map(([x,y])=>edge(x,y,.046)),.009,gold)
    pocket(s,d)
  }
  // Half-round tread and a shallow box concealing the irons at the sill.
  for(const x of [.16,.4]){
    s.beam(x,.741,d*.478,x,.439,d*.713,.035,iron)
    s.beam(x,.439,d*.713,x,.439,d*.821,.035,iron)
  }
  const step=(t,y)=>[.28+.217*Math.cos(t),y,d*(.679+.231*Math.sin(t))]
  const outline=row(24,u=>step(Math.PI*u,.469))
  if(d>0)outline.reverse()
  const lower=outline.map(([x,,z])=>[x,.442,z])
  s.sheet(iron,[lower,outline],true)
  s.sheet(iron,[lower.map(()=>[.28,.442,d*.748]),lower],true)
  s.sheet(iron,[outline,outline.map(()=>[.28,.469,d*.748])],true)
  s.pipe(outline,.016,iron,8,44,true)
  for(let i=1;i<=6;i++){
    const v=.03*i,r=.202*Math.sqrt(1-(v/.231)**2)
    s.box(.28,.473,d*(.679+v),2*r,.009,.009,cord)
  }
  s.box(.278,.737,d*.716,.448,.051,.198,ochre)
  s.box(.278,.731,d*.816,.441,.008,.006,black)
  for(const x of [.101,.455]){
    s.turn([x,.739,d*.816],[0,0,d],gold,[[0,.011],[.006,.012],[.01,.006],[.01,0]],10)
    s.beam(x,.713,d*.78,x,.755,d*.647,.023,iron)
  }
  splash(s,d)
}

// The sliding glass is down in its case. Work the pocket up from a
// taut bottom edge into the slack mouth, gathering the cloth tightly
// behind the woven red band. Leave the inside of the mouth in shade.
function pocket(s,d){
  function point(u,v){
    const gather=Math.sin(u*13*Math.PI)*Math.sin(u*Math.PI)
    const t=Math.sin(Math.PI*u)
    return [.09+.366*u,.992+v*(.239-.034*t),
      d*(.595-.052*t*(.28+.72*v)-.008*gather*v),.83+.17*gather]
  }
  const section=v=>row(52,u=>point(d>0?1-u:u,v))
  const mouth=section(1)
  s.sheet(cloth,row(8,v=>section(v)))
  s.sheet(cord,[mouth,mouth.map(([x,y])=>[x,y-.036,d*.596])])
  for(const edge of [section(0),mouth])s.pipe(edge,.008,morocco,7,56)
  for(const u of [0,1])s.pipe(row(6,v=>point(u,v)),.007,morocco,6,8)
  const band=(u,v)=>{
    const [x,y,z]=point(u,1)
    return [x,y-.015+.011*v,z-d*.006]
  }
  const stripe=v=>row(60,u=>band(d>0?1-u:u,v))
  s.sheet(morocco,[stripe(-1),stripe(1)])
  for(const sign of sides){
    const lace=row(48,(u,i)=>{
      const [x,y,z]=band(u,sign*Math.sin(i*Math.PI/2)*.76)
      return [x,y,z-d*.0015]
    })
    s.pipe(lace,.0016,'#bd874e',5,96)
  }
  // Handle of polished wood between turned bone collars. The screw
  // sits in a dished socket so it cannot catch a passing sleeve.
  for(const x of [.14,.34]){
    s.turn([x,1.342,d*.601],[0,0,-d],oak,[[0,.026],[.009,.03],[.018,.021],[.044,.014],[.061,.017]],14)
    s.ball(x,1.342,d*.54,.019,.02,.019,ivory)
    s.turn([x,1.342,d*.522],[0,0,-d],gold,[[0,.009],[.004,.008],[.006,0]],10)
  }
  s.turn([.14,1.342,d*.54],axis.x,oak,[[0,.012],[.035,.017],[.094,.013],[.165,.017],[.2,.012]],14)
  for(const k of sides){
    s.turn([.24+k*.056,1.342,d*.54],[k,0,0],ivory,[[0,.014],[.003,.019],
      [.008,.02],[.011,.017],[.024,.016],[.026,.02],[.032,.02],[.034,.014]],14)
  }
}

// A second leather splashguard ties the lower front of the canoe
// into the driving box. Maintain clearance above the steering wheels.
function splash(s,d){
  const point=(u,w,h=0)=>{
    const angle=-.97+1.218*u,r=.594+h
    return [1.38+r*Math.sin(angle),.47+r*Math.cos(angle),
      d*(.616+w*(.259+.055*Math.sin(u*Math.PI)))]
  }
  const sections=row(22,u=>[[0,.002],[.14,.011],[.71,.017],[1,.003],
    [1,-.014],[.68,-.006],[.14,-.011],[0,-.021]].map(([w,r])=>point(u,w,r)))
  s.sheet(black,d>0?sections:sections.reverse(),true)
  for(const [w,r,c] of [[1,.009,cord],[.934,.003,ochre]])
    s.pipe(row(22,u=>point(u,w,.014)),r,c,7,36)
  for(const u of [.167,.737]){
    const [x,y]=point(u,.8)
    s.bar([x,y-.018,d*.522],point(u,.933,-.019),.014,iron)
    s.ball(...point(u,.864,.013),.012,.009,.012,trim)
  }
}

// The rising underside and the walls must meet on the same curve.
// Carry it through the canted lower rail all the way to the end
// panels. A flat floor slab would show beneath the upturned ends.
function boat(s){
  const stations=row(38,u=>-1.27+2.112*u)
  const section=x=>{
    const y=rocker(x),w=breadth(x,y)-.009,H=Math.max(.852,y+.041)
    return [[x,y+.026,w],[x,y+.003,w],[x,y-.01,w-.013],[x,y-.018,.79*w],
      [x,y-.018,-.79*w],[x,y-.01,-w+.013],[x,y+.003,-w],[x,y+.026,-w],
      [x,H,-w+.034],[x,H,w-.034]]
  }
  const shell=stations.map(section)
  s.sheet(ochre,shell,true)
  for(const d of sides){
    const x=d<0?stations[0]:stations.at(-1),h=rocker(x),top=waist(x)
    const cap=section(x)
    if(d<0)cap.reverse()
    s.sheet(ochre,[cap,cap.map(()=>[x,h+.019,0])],true)
    s.pipe(stations.map(x=>[x,rocker(x)-.013,d*.469]),.019,iron,8,44)
    // A shallow crown to the end board. Start the arc at the exact
    // corner post at each height, including the rolled waist rail.
    const across=(y,depth)=>row(24,t=>{
      const u=1-2*t
      return [x+d*((.071+.027*(y-h))*(1-u*u)+depth),y,d*u*breadth(x,y)]
    })
    const panel=row(12,t=>across(h+t*(top-h),0))
    s.sheet(ochre,panel)
    s.sheet(cloth,panel.slice().reverse().map(line=>line.map(([x,y,z])=>[x-d*.059,y,z*.943])))
    s.sheet(ochre,[across(h,-.078),across(h,0)])
    s.sheet(black,[across(top,0),across(top,-.059)])
    s.pipe(across(top,-.026),.032,black,9,38)
    for(const [y,inset] of [[h+.034,.029],[top-.034,-.029]]){
      s.sheet(black,[across(y-.014,.0015),across(y+.014,.0015)])
      s.pipe(across(y+inset,.003),.0038,black,6,31)
    }
    side(s,d)
  }
}

export function landau(s,joint){
  underframe(s,joint,ochre,ochre,false,rearAxle('landau'),true)
  boat(s)
  // A bound carpet continues between the two pleated seat falls.
  s.box(-.316,.86,0,.524,.031,1.119,cloth)
  s.box(-.177,.878,0,.819,.014,1.127,'#733634')
  for(const d of sides){
    for(const k of [.0,.021]){
      s.box(-.177,.886,d*(.532-k),.777-2*k,.003,.007,cloth)
      s.box(-.177+d*(.386-k),.886,0,.007,.003,1.064-2*k,cloth)
    }
  }
  s.placed(-.65,0,0,0,()=>seat(s,morocco))
  s.placed(.298,0,0,Math.PI,()=>seat(s,morocco))
  foldingHead(s,-1,-.491,-1.357,cloth)
  foldingHead(s,1,.211,.837,cloth)
  openBrake(s,rearAxle('landau'),.851)
  lamps(s,1.006,1.633)
}
