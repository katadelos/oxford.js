import {sampler,rate} from '../activity/samples.js'

const {sin,cos,exp,sqrt,tanh,PI}=Math,tau=2*PI
const ring=(t,hz,decay)=>sin(tau*hz*t)*exp(-decay*t)

// A narrow band of turbulent air or wheel noise, normalised for equal
// power at different bandwidths. Keep the filter state in the sample.
function resonance(hz,width){
  const angle=tau*hz/rate,alpha=PI*width/rate
  const c=2*cos(angle)/(1+alpha),d=(1-alpha)/(1+alpha),gain=sqrt(alpha/(1+alpha))
  let a=0,b=0,p=0,q=0
  return noise=>{
    const next=gain*(noise-q)+c*a-d*b
    b=a;a=next;q=p;p=noise
    return next
  }
}

// The jet blows across the lip before the pipe speaks. The upper
// register breaks through again as the steam supply is cut off.
// Pitches, pressure envelopes and the reflected sound are illustrative.
function whistle(make,hold,edge){
  const lip=resonance(2580,770)
  let phase=0
  const pipe=make(hold+.73,(t,l,m,h,a)=>{
    const open=1-exp(-t*54),close=Math.max(0,t-hold)
    const breath=open*exp(-close*13)
    const pressure=(1-exp(-Math.max(0,t-.012)*32))*exp(-close*8)
    phase+=tau/rate*(476+57*pressure+2.3*sin(t*32)+1.3*sin(t*21)+31*l)
    const fundamental=sin(phase)+.12*sin(3*phase+.9)+.071*sin(4*phase)
    const edgeTone=sin(2*phase+.5)+.13*sin(5*phase+.3)
    return .37*pressure*(fundamental*pressure+edgeTone*(edge+.73*(1-pressure)))*(1+.16*m)
      +breath*(.13*lip(l+m+h+a)+.18*h+.08*a)
  })
  const data=pipe.getChannelData(0)
  for(const [delay,gain] of [[.087,.16],[.184,.115],[.321,.066]]){
    const lag=Math.round(rate*delay)
    for(let i=data.length-1;i>=lag;i--)data[i]+=gain*data[i-lag]
  }
  return pipe
}

function blast(make,bore,cutoff=1){
  const stack=resonance(122*bore,83),roar=resonance(394*bore,291)
  const draught=resonance(1080*bore,657),foot=resonance(73*bore,32)
  return make(.57,(t,l,m,h,a)=>{
    // Pressure at the port decays before the last of the draught
    // leaves the stack. Adjacent tails merge into a roar at speed.
    const u=t*cutoff,n=l+m+h+a
    const valve=(1-exp(-u*119))*exp(-u*16)
    const body=(1-exp(-u*69))*exp(-u*10.5)
    const air=(1-exp(-u*29))*exp(-u*7.8)
    const throat=.41*stack(n)+.23*foot(n)+1.18*l
    return tanh(throat*body+(.31*roar(n)+.75*m+.24*h)*valve+
      (.23*draught(n)+.34*m+.38*h+.19*a)*air)
  })
}

// Shared mono effects for the railway and native sound bank.
export function samples(context){
  const make=sampler(context)
  const blower=resonance(1190,580),fire=resonance(102,86)
  const hiss=make(3.7,(t,l,m,h,a)=>{
    const n=l+m+h+a
    return (.16*fire(n)+1.35*l)*(.91+.17*sin(t*9))+
      (.21*blower(n)+.55*m+.58*h+.31*a)*(.84+.11*sin(t*5)+.08*sin(t*11))
  })
  const rail=resonance(331,91),floor=resonance(71,42)
  const rolling=make(4.1,(t,l,m,h,a)=>{
    const n=l+m+h+a
    return tanh((.32*floor(n)+1.94*l+.43*m)*(.88+.12*sin(t*29)+.11*sin(t*12))+
      (.125*rail(n)+.13*h+.042*a)*(.74+.23*sin(t*45)))
  })
  const clack=make(.29,(t,l,m,h,a)=>{
    const rebound=Math.max(0,t-.012)
    const tyre=.37*ring(t,171,31)+.23*ring(t,507,38)+.15*ring(t,1261,23)+.073*ring(t,2684,51)
    const knock=.36*ring(rebound,99,26)+.18*ring(rebound,374,56)
    return tanh(tyre+knock+(.85*m+.69*h+.39*a)*exp(-t*164))
  })
  return {hiss,rolling,beat:blast(make,1),clack,whistle:whistle(make,1.08,.39)}
}

export function voices(context){
  const make=sampler(context)
  const release=make(1.9,(t,l,m,h,a)=>{
    const valve=(1-exp(-52*t))*exp(-2.25*t)
    return .24*ring(t,668,67)+valve*(1.3*l+.91*m+.88*h+.52*a)*(.9+.12*sin(42*t))
  })
  const rod=make(.14,(t,l,m,h)=>{
    const returnTap=Math.max(t-.022,0)
    return .28*ring(t,338,60)+.24*ring(t,1793,68)+(.6*h+.49*m)*exp(-t*166)
      +.34*ring(returnTap,195,51)+.145*ring(returnTap,2141,98)
  })
  // Wheel and brake block chatter. Allow the rim to ring intermittently
  // even at steady speed on a curve.
  const rim=resonance(1650,29),block=resonance(686,39)
  const scrape=make(2.67,(t,l,m,h,a)=>{
    const n=l+m+h+a,pulse=.45+.31*sin(17*t)+.19*sin(53*t)
    return (.33*rim(n)+.26*block(n)+.16*sin(8233*t+1.6*sin(44*t)))*pulse+.29*h+.36*m
  })
  const spring=make(.39,(t,l,m,h)=>{
    const r=Math.max(0,t-.053)
    return .41*ring(t,84,19)+.16*ring(t,218,31)+.15*ring(r,731,22)
      +(.71*m+.4*h)*(1-exp(-r*210))*exp(-r*32)*(.7+.3*sin(r*321))
  })
  const slam=make(.51,(t,l,m,h)=>{
    const latch=Math.max(0,t-.038)
    return tanh(.51*ring(t,92,24)+.37*ring(t,192,36)+.22*ring(t,443,48)+
      (.65*m+.36*h)*exp(-t*82)+.36*ring(latch,729,56)+.18*ring(latch,1897,34))
  })
  const buffer=make(.87,(t,l,m,h)=>{
    const chain=Math.max(0,t-.079),echo=Math.max(0,t-.157)
    return tanh(.68*ring(t,67,18)+.46*ring(t,157,21)+.29*ring(t,372,25)+.9*m*exp(-t*94)
      +.35*ring(chain,517,15)+.16*ring(chain,1641,14)+.23*ring(echo,821,21)+.15*ring(echo,253,12))
  })
  // The foot gong on the driving vestibule and the small electric
  // communication bells in both cabs are quite different instruments.
  const gong=make(2.7,(t,l,m,h)=>.38*ring(t,386,1.82)+.21*ring(t,389,2.6)+
    .27*ring(t,719,2.5)+.15*ring(t,1058,4)+.14*ring(t,1873,5)+.56*h*exp(-t*97))
  const bell=make(.54,(t,l,m,h)=>.38*ring(t,1210,11)+.22*ring(t,1241,13)+
    .24*ring(t,2064,14)+.17*ring(t,3421,22)+.49*h*exp(-t*162))
  const bank=samples(context)
  // Different releases from the two ends of each cylinder. Vary the
  // turbulence independently so it doesn't repeat on every revolution.
  function cylinder(bore,first){
    return Array.from({length:12},(_,i)=>!i&&first?first:blast(make,bore*[1,.97,1.035,1.018][i%4],
      [.9,1.12,.985,1.06][i%4]))
  }
  return {...bank,release,rod,scrape,spring,slam,buffer,gong,bell,
    heavy:cylinder(1,bank.beat),light:cylinder(1.46),crow:whistle(make,.28,.53)}
}
