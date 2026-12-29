import * as T from 'three'
import {metalwork} from './metalwork.js'

const iron='#393838',black='#1b1a19',steel='#89857b',brass='#d0a053',pi=Math.PI

// Round tops spring from a saddle pressed down over the cladding.
// Raise each ring under the fore and aft edges to meet the barrel,
// fading the correction to zero where the metal turns vertical.
export function saddle(m,z,h,R,profile,paint){
  m.surface(profile.length-1,56,paint,(i,j)=>{
    const [r,y,c=1]=profile[i],a=j*pi/28,x=r*Math.cos(a)
    const drop=R-Math.sqrt(R*R-x*x)
    const base=1-T.MathUtils.smoothstep(y,0,.175)
    return [x,h+R+y-base*drop,z+r*Math.sin(a),c*(1-.16*base)]
  })
}
export function safety(m,z,h,R){
  saddle(m,z,h,R,[[.343,-.008,.6],[.343,.011,.71],[.294,.024],[.267,.041],[.235,.069],
    [.201,.122],[.169,.216],[.152,.313],[.151,.361],[.154,.387],[.164,.405],[.183,.416],
    [.207,.422],[.208,.434,1.33],[.202,.444],[.134,.444,.82],[.13,.414,.56],[.13,.29,.34]],brass)
  m.turn(0,h+R+.358,z,[[0,0],[.138,0]],black)
  for(const k of [-1,1])m.turn(0,h+R+.384,z+.064*k,[[.036,-.042],[.039,.026],[.037,.037],[.021,.044],[.021,.072],[0,.072]],iron)
}

// Rivet heads sit above the seam, with a rolled shoulder and a dark
// annulus where the paint and grease collect against their base.
export function rivets(m,paint,positions,side='z',r=.014,k=1){
  const head=[[1.27,0,.41],[1.01,.18,.64],[.72,.63,1.31],[.19,.849,1.22],[0,.86,1.06]]
    .map(([a,b,c])=>[a*r,b*r*k,c])
  for(const point of positions)m.turn(...point,head,paint,side,8)
}

// Dish of the smokebox door, recessed joint, retaining ring, straps
// and square ends of the dogs. Frame points forward in local +Z.
export function smokebox(f,m,z,y,r,k){
  const turn=(profile,c)=>m.turn(0,y,z,profile.map(([a,b,l])=>[r*a,b,l]),c,'z',56)
  turn([[1,-.009,.69],[1,.013,.91],[.982,.023],[.899,.023],[.873,.017],[.87,.005,.49]],iron)
  turn([[.88,.004,.53],[.875,.034],[.842,.066],[.772,.084],[.543,.118],[.196,.136],[0,.14,.67]],black)
  turn([[.139,.123],[.135,.141],[.107,.153],[.082,.159],[.071,.217],[.059,.224],[0,.224]],iron)
  for(const j of [-1,1]){
    const h=y+j*r*.343
    m.surface(7,4,iron,(a,b)=>{
      const u=.246+.69*a/7,x=k*r*u
      return [x,h+r*(.048-.01*a/7)*(b/2-1),z+.142-.112*u*u+[.004,.016,.017,.016,.004][b],b===0?.42:1]
    })
    for(const u of [.31,.681])f.cyl(k*r*u,h,z+.164-.112*u*u,.018,.018,.027,steel,6,0,pi/2)
    m.turn(k*r*.927,h,z+.073,[[.04,-.062],[.046,-.051],[.046,.051],[.04,.062]],iron)
  }
  m.turn(k*r*.927,y,z+.073,[[.024,-.302],[.024,.302]],steel)
  m.turn(k*r*.927,y+.306,z+.073,[[.031,-.008],[.031,.008],[0,.012]],iron)
  // Curled dart handles diverge in plan so the straight one clears
  // the drooping one when the screw is tightened against the rim.
  m.pipe([[0,y,z+.201],[-.079*k,y+.002,z+.209],[-.223*k,y,z+.212],[-.287*k,y-.017,z+.204]],.014,steel)
  m.pipe([[0,y,z+.223],[-.041*k,y-.069,z+.241],[-.116*k,y-.229,z+.251],[-.113*k,y-.289,z+.268]],.017,iron)
  f.cyl(0,y,z+.229,.031,.031,.045,steel,6,0,pi/2)
  const rail=[],angle=Math.asin(.214/(r+.044))
  for(let i=0;i<=28;i++){
    const a=angle+(pi-2*angle)*i/28
    rail.push([(r+.044)*Math.cos(a),y+(r+.044)*Math.sin(a),z+.118])
  }
  m.pipe([[r+.097,y+.214,z-.164],[r+.097,y+.214,z+.062],...rail,
    [-r-.097,y+.214,z+.062],[-r-.097,y+.214,z-.164]],.016,steel)
}

// A separately moulded cast number plate. Rounded corners, plain black
// inset, raised rim and fixing studs. The gilded numerals remain legible
// in deep shade under the platform canopies.
export function plate(f,number,w=.622,h=.281){
  const m=metalwork(f),r=.051
  m.surface(36,8,brass,(i,j)=>{
    const corner=Math.floor(i%36/9),a=(corner+(i%9)/8)*pi/2
    const [u,z,c]=[[.007,.002,.53],[.004,.026,.77],[0,.034,1.12],
      [-.008,.036],[-.013,.031,.84],[-.014,.027,.53],[-.022,.026,.53],[-.023,.017,.61],[-.039,.005,.52]][j]
    return [(corner===0||corner===3?1:-1)*(w/2-r)+(r+u)*Math.cos(a),
      (corner<2?1:-1)*(h/2-r)+(r+u)*Math.sin(a),z,c]
  })
  f.box(0,0,.016,w-.059,h-.018,.019,black)
  f.box(0,0,.018,w-.007,h-.081,.018,black)
  f.sign(number,0,0,.028,w-.05,h-.048,black,'#f4d59a',0,{font:'roman'})
  for(const k of [-1,1])for(const j of [-1,1]){
    const x=(w/2-.034)*k,y=(h/2-.034)*j
    m.turn(x,y,0,[[.011,.02],[.011,.032],[.009,.035],[0,.035]],brass,'z',8)
    f.box(x,y,.036,.012,.002,.003,iron,0,j*.43)
  }
  m.finish()
}

// Paired grease lines and service unions at the base of the tank.
// The pipe disappears through a coupling nut in the running board.
export function injector(f,m,k,front,deck,width){
  const x=k*(width-.1),z=front+.112
  m.pipe([[x,deck-.46,z-.23],[x,deck-.179,z-.15],[x,deck-.06,z-.029],
    [x,deck+.124,z],[k*(width-.179),deck+.221,z],[k*(width-.457),deck+.222,z],
    [k*(width-.522),deck+.349,z],[k*(width-.525),deck+.528,z]],.023,'#9f5e3a')
  m.turn(x,deck,z,[[.059,-.023],[.059,.006],[.046,.023],[.032,.03],[.032,.051]],iron)
  f.cyl(x,deck+.062,z,.041,.041,.048,brass,6)
  for(const j of [-1,1]){
    const u=k*(width-.342)+j*.071
    f.cyl(u,deck+.219,z,.037,.037,.029,brass,6,pi/2)
  }
  m.turn(k*(width-.519),deck+.456,z,[[.039,-.077],[.039,.021],[.046,.034],[.046,.051],[.022,.065]],iron)
}

// The steps have a rolled nosing above each pierced back. A half-round
// grab turns through its two wedges at the footboard and waist rubbing strip.
export function grab(f,m,k,width,z,bottom,top){
  const x=(width+.057)*k
  m.pipe([[k*width,bottom,z],[x,bottom,z],[x+k*.011,bottom+.024,z],
    [x+k*.011,top-.024,z],[x,top,z],[k*width,top,z]],.017,steel)
  for(const y of [bottom,top]){
    f.cyl(k*(width+.012),y,z,.038,.038,.032,brass,12,pi/2)
    f.cyl(x,y,z,.027,.027,.052,iron,8)
  }
}
