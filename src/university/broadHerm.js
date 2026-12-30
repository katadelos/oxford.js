import {carving} from '../architecture/ornament/relief.js'
import {carvedFace} from '../architecture/ornament/sculpture.js'
import {samples} from '../architecture/geometry/surfaces.js'

// POX0101367 (c.1900) and POX0109812 (1870). The earlier four on the
// museum are narrower, with a deeper fall to the mantle. No back-projection
// of the 1972 portraits. Turns, locks, lengths of beard and folds interpreted.
// Each stem ends INSIDE the block from which the shoulders are cut.
const {sin,cos,PI}=Math
const turns=[-.13,.08,.14,-.18,.04,.12,-.066,.105,-.095,-.14,.18,.03,-.11,.09,-.11,.138,-.08]
const lengths=[.37,.49,.44,.57,.405,.52,.475,.413,.56,.385,.455,.525,.435,.515,.46,.388,.429]
// Forehead above the brow, breadth of the jaw and parting of the
// beard. Keep the longer pointed heads next to shorter, broader ones.
const heads=[
  [.14,1.11,0],[.26,.93,.066],[.183,1.04,0],[.292,.87,.026],
  [.103,1.12,.044],[.22,.90,.102],[.162,1.01,0],[.129,1.08,.022],
  [.247,.882,.087],[.191,1.07,0],[.274,.961,.076],[.138,.922,.104],
  [.235,1.061,0],[.182,.94,.063],[.126,.98,0],[.278,1.07,.034],[.163,.915,.044]
]
const stroke={steps:6,scale:t=>1-.76*t}
export function herm(f,index){
  const old=index>=13,a=turns[index],h=lengths[index]
  const [forehead,jaw,cleft]=heads[index]
  const stone=old?'#d2c29e':'#ccb997',hair=old?'#bba887':'#b19d80'
  const g=carving(f,{colour:stone,range:380})
  const width=old?.38:.451
  // Gather at one shoulder. The rolled selvedge dives behind the beard
  // and reappears in the crease over the opposite shoulder.
  const seam=index%2?-1:1
  function mantle(t,v){
    const b=2*PI*t,u=sin(b),z=cos(b),fall=(old?.195:.148)*z*z
    const gather=.023*sin(16*b+2*v)+.009*cos(29*b-3*v)
    const r=1-.51*v**3+.09*sin(PI*v)+gather+.046*cos(4*PI*v+u)
    return [r*width*u,.017+.4*v+seam*.047*u-fall*(1-.56*v),r*.361*z]
  }
  g.skin(samples(14,v=>samples(60,t=>mantle(t,v),true)),true,true,true)
  for(const v of [.14,.57,.92]){
    g.tube(samples(44,t=>mantle(t,v),true),v>.8?.034:.017,{loop:true})
  }
  g.oval(0,.492,0,.217,.291,.237,16)
  const face=carving(f,{colour:stone,range:380,transform:([x,y,z])=>{
    const lean=.064+.13*(jaw-1),d=z+lean*y
    const u=x*(1+(jaw-1)*Math.min(1,Math.max(0,.54-2.65*y)))
    return [u*cos(a)+d*sin(a),.859+y-.092*z,.034+d*cos(a)-u*sin(a)]
  }})
  carvedFace(face,{brow:(jaw-1)*.25,gaze:.008*seam,smile:cleft*.38-.018})
  const lock=face.tint(hair),cut=face.tint('#948064')
  // Hairline retreats at the temples. Several rows of fluted curls,
  // flattened into the same stone as the cranium at their roots.
  lock.oval(0,.222,-forehead*.54,.323,.228,.312,18)
  // The stone crown is visible from the gallery and opposite attics.
  // Let the top locks turn over the first row, parting above the ear.
  for(let j=0;j<12;j++){
    const path=samples(10,t=>{
      const b=j*PI/6-seam*.82*(1-t),r=.017+.225*t
      return [r*sin(b),.433-.104*t*t+.016*sin(b*3),r*cos(b)-forehead*.46]
    })
    lock.tube(path,.047,{scale:t=>.52+.66*sin(t*PI),steps:8})
    cut.tube(path.map(([x,y,z],i)=>[x,y+.023+.029*sin(i*PI/10),z]),.005,stroke)
  }
  for(let j=0;j<17;j++){
    const b=j*2*PI/17,front=cos(b),low=-.016+(forehead+.016)*front
    const curl=t=>{
      const theta=b+.168*sin(5*t+.32*j)+(.83-forehead*2)*t*seam
      const r=.153+.165*sin(1.98*t)-Math.max(0,front)*t*(forehead-.139)*.5
      return [r*sin(theta),.405-(.414-low)*t,r*cos(theta)-.048]
    }
    const path=samples(9,curl)
    lock.tube(path,.072,{scale:t=>1-.77*t**4,steps:8})
    cut.tube(path.map(([x,y,z],i)=>[x+.069*sin(b)*(1-.77*(i/9)**4),y,z+.069*cos(b)*(1-.77*(i/9)**4)]),.006,stroke)
  }
  for(const k of [-1,1]){
    face.tube([[k*.059,.023,.24],[k*.125,.047,.258],[k*.183,.033,.223]],.009,stroke)
    face.tube([[k*.296,.045,.047],[k*.327,.014,.042],[k*.307,-.084,.032]],.016,stroke)
    cut.oval(k*.041,-.138,.287,.014,.008,.016,7)
    lock.tube([[k*.006,-.159,.258],[k*.084,-.166,.271],[k*.162,-.217,.226],
      [k*.203,-.215,.172],[k*.216,-.185,.161]],.034,stroke)
    face.tube([[k*.008,-.159,.291],[k*.08,-.166,.295],[k*.16,-.214,.239]],.006,stroke)
    lock.tube([[k*.282,.065,.032],[k*.258,-.139,.09],[k*.191,-.259,.13],
      [k*.119,-h+.08,.17],[k*.049,-h,.209]],.072,stroke)
  }
  // The chin sits within the beard. Carry separate ridges over it to
  // the tips, with the two halves parting above the turn of the cloth.
  lock.oval(0,-.322,.139,.176,.122,.101,15)
  for(let i=-5;i<=5;i++){
    const l=i/5
    const path=samples(10,t=>[l*(.204-(.142-cleft)*t)+.022*sin(7*t+l),
      -.208+.051*l*l-t*(h-.208-.036*l*l+.024*cos(i*2.4)-cleft*Math.exp(-12*l*l)),
      .178+.085*sin(t*2.53)-.104*l*l+.015*cos(8*t+l)])
    lock.tube(path,.042,{steps:7,scale:t=>1-.77*t**3})
    cut.tube(path.map(([x,y,z],j)=>[x+.005,y,z+.04*(1-.77*(j/10)**3)]),.005,stroke)
  }
}
