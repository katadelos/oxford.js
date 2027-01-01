// Short mechanical effects shared by the browser mixer and Apple exporter.
// Air escapes the bulb quickly. The reed falls in pitch as pressure dies.
const {exp,sin,PI}=Math
const tone=(f,t)=>sin(2*PI*f*t)
export const roadTakes={
  bulbHorn:make=>[314,326].map(f=>make(.41,(t,l,m,h)=>{
    const air=(1-exp(-80*t))*Math.min(1,exp(-20*(t-.2)))
    const reed=tone(f,t-.19*t*t-.002*exp(-67*t))
    return air*(.52*Math.tanh(3*reed)+.27*tone(2*f,t-.19*t*t)+.12*h)
  })),
  crankHandle:make=>[make(.84,(t,l,m,h)=>{
    const u=t%.38
    return (.72*m+.36*h+.41*tone(395,u))*exp(-53*u)+
      (.3*tone(46,u)+.9*l)*Math.sin(PI*u/.38)**2
  })],
  gearMesh:make=>[make(1,(t,l,m,h)=>
    .35*tone(311,t)+.12*tone(622,t)+.17*m+.08*h)],
  dogsEngage:make=>[164,187].map(f=>make(.19,(t,l,m,h)=>{
    const click=u=>(.4*tone(f,u)+.21*tone(4.27*f,u)+.55*m+.47*h)*exp(-47*u)
    return click(t)+(t>.046?.63*click(t-.046):0)
  })),
  wheelJoint:make=>[85,98].map(f=>make(.24,(t,l,m,h)=>{
    const wood=(.52*tone(f,t)+.26*tone(2.36*f,t)+.68*m+.85*l)*exp(-29*t)
    return wood+(t>.023?.4*h*exp(-45*(t-.023)):0)
  })),
  railClack:make=>[483,541].map(f=>make(.22,(t,l,m,h)=>
    (.32*tone(f,t)+.28*tone(2.53*f,t)+.19*tone(3.12*f,t))*exp(-28*t)
    +(.84*h+.56*m+.95*l)*exp(-68*t))),
  loosePane:make=>[make(.32,(t,l,m,h)=>{
    const u=t%.047
    return (.3*tone(1267,u)+.21*tone(1941,u)+.48*h)*exp(-91*u-17*t)
  })],
  roadGrit:make=>[make(2.3,(t,l,m,h,a)=>
    (.23*m+.19*h+.12*a)*(1+.63*tone(24,t)*tone(15,t))+.71*l)],
  wetWheels:make=>[make(2.7,(t,l,m,h,a)=>
    (1.16*m+.48*h+.11*a)*(.82+.12*sin(16*t)+.12*sin(47*t)))]
}
