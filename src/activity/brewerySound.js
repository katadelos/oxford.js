// Leather running onto the pulley, two bearings taking up the load,
// barley striking the hopper and a thin sheet of wort on the cooler.
// Both hosts use the same sample recipes. The knocks and floats are
// single contacts timed to the drive by the simulation bridge.
const {sin,exp,PI}=Math
const tone=(hz,t)=>sin(2*PI*hz*t)
export const breweryTakes={
  brewBelt:make=>[make(5,(t,l,m,h)=>
    (.94*l+.32*m+.12*h+.072*tone(65,t)+.046*tone(132,t))*(.87+.13*tone(2.4,t)))],
  brewGrain:make=>[make(4,(t,l,m,h,a)=>
    (.69*l+.65*m+.34*h+.08*a)*(.77+.11*tone(4,t)+.06*tone(31,t)+.06*tone(83,t))+
    .055*tone(96,t)+.034*tone(191,t))],
  brewRunoff:make=>[make(5,(t,l,m,h,a)=>
    (.63*l+.49*m+.23*h+.11*a)*(.84+.09*tone(3,t)+.07*tone(8,t))+
    .17*m*tone(710+17*tone(2,t),t))],
  anvil:make=>[736,769,802].map(hz=>make(.71,(t,l,m,h)=>
    exp(-60*t)*(.71*h+.83*m+.13*tone(208,t))+
    exp(-9*t)*(.28*tone(hz,t)+.16*tone(hz*2.91,t)+.08*tone(hz*3.81,t)))),
  brewBearing:make=>[89,98,104].map(hz=>make(.41,(t,l,m,h)=>
    exp(-26*t)*(.41*tone(hz,t)+.26*tone(hz*2.43,t)+.73*l+.56*m)+
    exp(-12*t)*.12*tone(hz*5.3,t)+exp(-62*t)*.69*h)),
  brewFloat:make=>[.49,.52,.56].map(d=>make(d,(t,l,m,h)=>
    exp(-14*t)*(.36*tone(79,t)+.74*l)+sin(PI*t/d)**2*(1.41*l+.84*m+.36*h)))
}
