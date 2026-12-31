// Victoria Works, Park End Street. Reconstructed effects shared by Web
// Audio and the Apple sample bank. The broad hiss is the steam jacket.
// Give each bubble a short rising resonance as it breaks the surface.
const {exp,sin,random,PI}=Math
const tone=(hz,t)=>sin(2*PI*hz*t)
const swell=(t,length)=>t>0&&t<length?sin(PI*t/length)**2:0

export const cooperTakes={
  copperBoil(make){
    let start=0,next=0,hz=0,strength=0
    return [make(4.9,(t,l,m,h,a)=>{
      if(t>=next){
        start=t
        next=t+.018+.086*random()**2
        hz=132+478*random()**2
        strength=.08+.28*random()
      }
      const u=t-start
      const pop=strength*swell(u,.018)*(tone(hz*(1+18*u),u)+.62*m)
      return (1.19*l+.36*m+.12*h+.028*a)*(.83+.11*sin(8*t)+.05*sin(23*t))+pop
    })]
  },
  boilerFire(make){
    // Glowing coals spit in small groups over the steady draught.
    let start=0,next=0,crack=0
    return [make(3.8,(t,l,m,h,a)=>{
      if(t>=next){
        start=t
        next=t+.016+.58*random()**3
        crack=.19+.51*random()
      }
      const u=t-start
      return (1.84*l+.19*m+.057*h)*(.84+.11*sin(4*t)+.12*sin(14*t))+
        .051*tone(58,t)+.039*tone(117,t)+crack*exp(-135*u)*(.68*h+.38*a+.21*tone(219,u))
    })]
  },
  // A damped knock in the copper, followed by the paddle's heavy wake.
  paddle:make=>[226,249].map(hz=>make(.72,(t,l,m,h)=>
    exp(-15*t)*(.33*tone(hz,t)+.21*tone(2.78*hz,t)+.14*tone(5.96*hz,t)+.48*m)+
    swell(t,.66)*(1.57*l+.62*m+.22*h)*(.84+.16*sin(45*t)))),
  peel:make=>[312,349,281].map(hz=>make(.23,(t,l,m,h)=>
    exp(-49*t)*(.38*tone(hz,t)+.64*m)+swell(t,.21)*(.44*m+.38*h))),
  twine:make=>[.18,.24].map(length=>make(.35,(t,l,m,h,a)=>
    swell(t,length)*(.29*m+.48*h+.16*a+.08*tone(590+753*t,t))+
    .52*h*swell(t-length,.067))),
  // Two stoneware rims touch before the pot settles on its packing.
  crock:make=>[1154,1321,1490].map(hz=>make(.47,(t,l,m,h)=>{
    const ring=u=>exp(-18*u)*(.38*tone(hz,u)+.24*tone(hz*2.46,u)+.24*h)
    const u=t-.071
    return ring(t)+(u>0?.43*ring(u)+exp(-33*u)*(.36*tone(152,u)+.46*m):0)
  })),
  crate:make=>[93,107].map(hz=>make(.36,(t,l,m,h)=>{
    const knock=u=>exp(-23*u)*(.41*tone(hz,u)+.28*tone(hz*2.85,u)+.39*m+.51*l)
    return knock(t)+(t>.052?.58*knock(t-.052):0)+.27*h*swell(t,.13)
  })),
  axle:make=>[456,493].map(hz=>make(.23,(t,l,m,h)=>
    exp(-38*t)*(.36*tone(142,t)+.58*m)+
    swell(t,.17)*(.22*m+.18*tone(hz+410*t,t)+.075*tone(2.6*hz,t)))),
  nib:make=>[.48,.63].map(length=>make(.66,(t,l,m,h,a)=>
    (.32*h+.37*a)*swell(t,length)*(.49+.32*sin(86*t)+.19*sin(37*t)))),
  timeSlip:make=>[.21,.25].map(length=>make(.26,(t,l,m,h,a)=>
    (.26*m+.38*h+.22*a)*swell(t,length)*(.79+.21*sin(t*151)))),
  // The die strikes, the bell answers and the spring returns the lever.
  timePunch:make=>[.187,.209].map(delay=>make(.78,(t,l,m,h,a)=>{
    const stamp=(u,hz)=>u<0?0:exp(-47*u)*(.41*tone(hz,u)+.34*m+.35*h)+
      exp(-23*u)*.21*tone(3.73*hz,u)
    const u=Math.max(0,t-.046)
    const bell=.136*tone(2143,u)*exp(-6.5*u)+.069*tone(3509,u)*exp(-14*u)
    return stamp(t,189)+.62*stamp(t-.031,517)+.41*stamp(t-delay,354)+
      exp(-143*t)*.42*a+bell
  })),
  sugar:make=>[.66,.81].map(length=>make(1,(t,l,m,h,a)=>
    swell(t,length)*(.24*m+.41*h+.24*a+.072*tone(381+41*t,t)+
      (Math.abs(a)>.52?.42*a:0))*(.8+.14*sin(89*t)+.16*sin(23*t))+
    exp(-16*t)*(.23*tone(857,t)+.27*m)))
}
