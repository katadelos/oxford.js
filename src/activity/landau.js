import {foldingHead} from './foldingHead.js'
import {row} from './coachMetal.js'
import {underframe,seat,lamps,panel} from './coachTrim.js'
import {rearAxle} from './cabSeats.js'

// Open canoe landau. McNaught, Maidstone (Carriage Foundation,
// canoe-landau-maidstone), and Holmes, Calke Abbey NT 285882. Facing
// squabs, folding heads, loop furniture and step covers. A hire livery,
// shortened wheelbase and disposition of the stowed leather are inferred.
const sides=[-1,1],claret='#4e1727',iron='#202125',hide='#16181a',cord='#44332d'
const brass='#d8a651',cream='#edddb9',morocco='#923538',velvet='#773a39'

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
    s.sheet(claret,[skin(0,-.058),skin(0,-.006),skin(.015,0),skin(.13,0),skin(.38,0),
      skin(.62,0),skin(.88,0),skin(.987,0),skin(1,-.005),skin(1,-.058)])
    s.sheet(velvet,[1,.65,.3,0].map(u=>skin(u,-.058)))
    for(const t of [0,1]){
      const end=row(10,u=>face(t,u,-.03))
      s.pipe(end,.031,hide,8,12)
    }
    line(a,b,waist,-.031,.033,hide)
    line(a,b,x=>waist(x)-.057,.002,.006,brass)
    line(a,b,x=>rocker(x)+.054,.002,.005,brass)
    if(!door)continue
    // Raised door field inside a narrow painted fillet.
    const rim=[[.07,.15],[.09,.12],[.9,.12],[.93,.15],[.93,.81],[.9,.85],[.1,.85],[.07,.81]]
    s.pipe(rim.map(([x,y])=>face(x,y,.004)),.009,iron,7,40,true)
    s.pipe(rim.map(([x,y])=>face(.5+.95*(x-.5),.5+.94*(y-.5),.006)),.003,brass,6,40,true)
    for(const x of [.329,.456]){
      s.turn(edge(x,1.347),[0,0,d],brass,[[0,.025],[.009,.027],[.018,.016],[.042,.011]],12)
      s.ball(...edge(x,1.347,.044),.018,.018,.018,brass)
    }
    s.pipe([[.329,1.347],[.345,1.303],[.39,1.294],[.44,1.303],[.456,1.347]]
      .map(([x,y])=>edge(x,y,.046)),.009,brass)
    // Inside, a pocket with gathered top and a bone grip on two posts.
    panel(s,.28,1.11,d*.582,.365,.218,.022,velvet,(x,y,z)=>
      [x,y,z-d*(.025-.72*x*x)*(.72+2*y)])
    s.pipe(row(18,u=>[.10+.36*u,1.22-.032*Math.sin(Math.PI*u),
      d*(.578-.028*Math.sin(Math.PI*u))]),.009,morocco)
    s.pipe([[.133,1.349,d*.608],[.156,1.349,d*.556],[.299,1.349,d*.556],
      [.32,1.349,d*.608]],.011,brass)
    s.bar([.164,1.349,d*.555],[.294,1.349,d*.555],.016,cream)
  }
  // Half-round tread and a shallow box concealing the irons at the sill.
  for(const x of [.16,.4]){
    s.beam(x,.741,d*.478,x,.439,d*.713,.035,iron)
    s.beam(x,.439,d*.713,x,.439,d*.821,.035,iron)
  }
  const step=(t,y)=>[.28+.217*Math.cos(t),y,d*(.679+.231*Math.sin(t))]
  const outline=row(24,u=>step(Math.PI*u,.469))
  if(d>0)outline.reverse()
  s.sheet(iron,[outline,outline.map(()=>[.28,.469,d*.748])],true)
  s.pipe(outline,.016,iron,8,44,true)
  for(let i=1;i<=6;i++){
    const v=.03*i,r=.202*Math.sqrt(1-(v/.231)**2)
    s.box(.28,.473,d*(.679+v),2*r,.009,.009,cord)
  }
  s.box(.278,.737,d*.716,.448,.051,.198,claret)
  s.box(.278,.731,d*.816,.441,.008,.006,brass)
}

export function landau(s,joint){
  underframe(s,joint,claret,claret,false,rearAxle('landau'))
  s.box(-.837,.792,0,.492,.107,1.207,claret)
  s.box(-.316,.86,0,.524,.031,1.119,'#733634')
  for(const d of sides){
    const x=d<0?-1.226:.796
    panel(s,x,1.208,0,.063,.652,1.258,claret,(a,b,c)=>
      [a+d*(.064-.19*c*c-.63*b*b+.16*b),b,c])
    for(const y of [1.034,1.455]){
      const b=y-1.208
      s.pipe(row(12,t=>{
        const z=(t-.5)*1.242
        return [x+d*(.098-.19*z*z-.63*b*b+.16*b),y,z]
      }),.006,brass)
    }
    side(s,d)
  }
  s.placed(-.65,0,0,0,()=>seat(s,morocco))
  s.placed(.298,0,0,Math.PI,()=>seat(s,morocco))
  foldingHead(s,-1,-.491,-1.357)
  foldingHead(s,1,.211,.837)
  lamps(s,1.006,1.633)
}
