import * as T from 'three'
import {row,axis,arc} from './coachMetal.js'
import {runningGear,sides,iron,gold,oak,trim,silver,black,red} from './coachGear.js'

export const leather='#30251f',cloth='#273548',tan='#664432'

// Cambered panels are subdivided across the bend before the normals are
// calculated. Keep the roof lining visible from the passenger's seat.
export function panel(s,x,y,z,w,h,d,c,bend){
  const geo=new T.BoxGeometry(w,h,d,w>.3?10:1,h>.3?6:1,d>.3?12:1)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setXYZ(i,...bend(p.getX(i),p.getY(i),p.getZ(i)))
  s.surface(geo.translate(x,y,z),c)
}

// A continuous cover stitched into longitudinal flutes. Let the seams
// die into the welt at each end, keeping the driver's seat datum.
export function squab(s,x,y,depth,width,thickness,colour,flutes){
  const cover=new T.PlaneGeometry(depth,width,14,flutes*8).rotateX(-Math.PI/2)
  const p=cover.attributes.position,tones=[]
  const roll=(u,v)=>Math.min(1,Math.sqrt(Math.min((1-u*u)*2.6,(1-v*v)*4.8)))
  for(let i=0;i<p.count;i++){
    const u=T.MathUtils.clamp(2*p.getX(i)/depth,-1,1),v=T.MathUtils.clamp(2*p.getZ(i)/width,-1,1)
    const ridge=Math.abs(Math.cos(flutes*v*Math.PI/2))**.53
    const loft=roll(u,v)*(.43+.57*ridge),shade=.6+.4*loft
    p.setY(i,loft*.041)
    tones.push(shade,shade,shade)
  }
  cover.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  s.surface(cover.translate(x,y-.041,0),colour)
  s.box(x,y-(thickness+.041)/2,0,depth,thickness-.041,width,colour)
  for(const d of sides){
    const a=x+d*depth/2,z=d*width/2
    s.bar([a,y-.043,-width/2],[a,y-.043,width/2],.009,colour,8)
    s.bar([x-depth/2,y-.043,z],[x+depth/2,y-.043,z],.009,colour,8)
  }
}

export function seat(s,colour){
  const {box,ball}=s
  box(-.194,.955,0,.492,.29,1.16,leather)
  squab(s,-.184,1.203,.497,1.158,.1295,colour,9)
  // Draw the leather down to the buttons. Fade the pinches into a
  // continuous welt, taking the cover round both returns and over the
  // top of the inclined back frame.
  const pad=(z,h)=>{
    const a=z*Math.PI/.121,b=h*Math.PI/.115
    const tuft=Math.cos(a)*Math.cos(b),pin=Math.max(0,tuft)**8
    const fold=Math.abs(Math.sin(a+b)*Math.sin(a-b))
    const loft=.023*(1-tuft)+.018*Math.sqrt(fold)-.015*pin
    const w=T.MathUtils.smoothstep(Math.min(.555-Math.abs(z),.24-Math.abs(h)),0,.046)
    return [-.343-.15*h+.224*z*z+loft*w,1.435+h,z,1+(.68+loft*6.4-.23*pin-1)*w]
  }
  box(-.434,1.333,0,.119,.642,1.136,colour,0,.15)
  const bands=row(38,t=>row(80,u=>pad(.555-1.11*u,.48*t-.24)))
  s.sheet(colour,bands)
  for(const d of sides){
    const seam=bands.map(line=>d>0?line[0]:line.at(-1))
    const face=seam.map(([x,y,z])=>[[x,y,z],[x-.019,y,z+d*.016],
      [-.443-.15*(y-1.435),y,z+d*.016,.78]])
    s.sheet(colour,d>0?face.reverse():face)
    s.pipe(seam,.011,colour,7,24)
  }
  for(const d of sides){
    const seam=d>0?bands.at(-1):bands[0]
    const y=seam[0][1],rear=-.448-.15*(y-1.435)
    const roll=[seam,seam.map(([x,,z])=>[x-.023,y+.016*d,z]),
      seam.map(([x,,z])=>[rear,y+.013*d,z*1.018]),seam.map(([x,,z])=>[rear-.032,y-.032*d,z*1.018])]
    for(const side of sides){
      const cap=roll.map(line=>side>0?line[0]:line.at(-1))
      cap.push([rear,y-.032*d,.57*side],[rear+.004,y,.571*side],[cap[0][0]-.019,y,.571*side])
      const centre=cap.map(()=>[(cap[0][0]+rear)/2,y+.006*d,.568*side])
      s.sheet(colour,d*side>0?[cap,centre]:[centre,cap],true)
    }
    s.sheet(colour,d>0?roll:roll.reverse())
    s.pipe(seam,.012,colour,8,32)
  }
  for(let j=-4;j<=4;j++){
    for(let k=-1;k<=1;k++)if(!((j+k)&1))
      ball(-.351-.01725*k+.224*(j*.121)**2,1.435+.115*k,j*.121,.011,.012,.012,colour)
  }
  // Pleated seat fall, gathered tighter under the front roll.
  s.sheet(cloth,[.853,.869,1.016,1.084].map(y=>row(96,u=>{
    const wave=Math.cos(u*Math.PI*48)
    return [.058+(.011-.02*(y-.85))*wave,y,(.5-u)*1.135,.82+.18*wave]
  })))
  for(const y of [.867,.878,1.054])box(.068,y,0,.011,.006,1.12,colour)
  for(const d of sides){
    s.sheet(colour,[[-.328,.88],[-.278,1.11],[-.097,.95],[.062,.948],[.091,.857],[.099,.6],[.099,0]]
      .map(([x,r])=>arc(16,t=>[x,1.352+.41*(x+.117)**2+.043*r*Math.cos(t),d*.55+.045*r*Math.sin(t)])),true)
    s.pipe([[-.26,1.362,d*.595],[-.13,1.352,d*.593],[.055,1.364,d*.593],[.086,1.37,d*.59]],.004,leather)
    s.turn([.043,1.2,d*.55],axis.y,oak,[[0,.03],[.028,.028],[.037,.017],
      [.084,.016],[.101,.03],[.134,.031]],12)
    s.turn([.043,1.313,d*.55],axis.y,gold,[[0,.03],[.015,.032],[.021,.026]],12)
    ball(.099,1.37,d*.55,.01,.021,.021,gold)
  }
}

// Turrill candle lamp NT 272873.5.2: cylindrical body and three-tier
// round chimney on a pillar iron. The warm convex reflectors stand in
// for glazing in the opaque street batches. No moving point lights.
export function lamps(s,x,h){
  for(const k of sides){
    const z=k*.748
    const lathe=(c,section,n=16)=>s.turn([x,h,z],axis.y,c,section,n)
    s.box(x,h-.244,k*.599,.052,.143,.026,iron)
    for(const u of [-.035,.035])
      s.turn([x,h-.217+u,k*.607],[0,0,k],gold,[[0,.007],[.01,.007],[.013,0]],8)
    s.pipe([[x,h-.219,k*.61],[x,h-.213,k*.682],[x,h-.168,k*.716],[x,h-.165,z]],.013,iron)
    lathe(gold,[[-.302,0],[-.298,.016],[-.284,.022],[-.257,.019],[-.12,.026],
      [-.111,.045],[-.099,.045],[-.086,.072],[-.079,.079],[-.073,.079]])
    lathe(iron,[[-.19,.029],[-.144,.03],[-.14,.025]])
    lathe(black,[[-.079,.078],[-.073,.084],[.081,.084],[.089,.076],[.13,.048],[.13,0]],24)
    for(const y of [-.074,.079])lathe(gold,[[y-.005,.081],[y-.004,.088],[y+.003,.088],[y+.006,.081]],24)
    lathe(iron,[[.108,.048],[.201,.042],[.207,0]])
    for(const y of [.119,.152,.185]){
      lathe(black,[[y,.046],[y,.061],[y+.005,.061],[y+.022,.044]])
      lathe(trim,[[y,.061],[y+.004,.062],[y+.006,.059]])
    }
    lathe(gold,[[.204,.012],[.22,.011],[.228,.018],[.239,.016],[.249,0]])
    for(const [normal,r,reflector] of [[axis.x,.068,'#ffe4ad'],[[0,0,k],.047,'#edc57d']]){
      s.turn([x,h,z],normal,gold,[[.04,r],[.086,r],[.092,r-.003],[.092,r-.009],[.084,r-.012]],20)
      s.turn([x,h,z],normal,reflector,
        [[.085,r-.008,.35],[.088,r-.014,.75],[.095,r*.55],[.097,0,1.31]],20)
    }
    s.turn([x+.067,h,z+k*.067],axis.y,trim,[[-.06,0],[-.06,.009],[.06,.009],[.06,0]],10)
  }
}

// The panel boot steps in at the axle, then rolls out to the full
// width of the seat board. The brackets meet the turned-up dashboard.
function drivingBox(s,body){
  const sections=[[.82,.91,1.322,.475],[.853,.888,1.345,.5],[.972,.847,1.374,.53],
    [1.211,.794,1.383,.576],[1.286,.791,1.396,.584],[1.304,.782,1.4,.596]]
  s.sheet(body,sections.map(([y,a,b,w])=>[
    [a,y,w-.028],[a+.012,y,w-.007],[a+.034,y,w],[b-.034,y,w],[b-.01,y,w-.006],[b,y,w-.028],
    [b,y,.4],[b+.027,y,0],[b,y,-.4],[b,y,-w+.028],[b-.01,y,-w+.006],[b-.034,y,-w],
    [a+.034,y,-w],[a+.012,y,-w+.007],[a,y,-w+.028],[a-.016,y,0]
  ]),true)
  s.box(1.125,.827,0,.413,.018,.947,iron)
  s.box(1.096,1.321,0,.652,.04,1.216,body)
  squab(s,1.162,1.433,.506,1.158,.098,leather,9)
  s.box(1.516,.947,0,.429,.065,1.166,iron)
  for(let i=0;i<10;i++)s.box(1.39+i*.028,.983,0,.014,.008,1.076,black)
  const dash=(y,z)=>1.697-.16*z*z-.34*(y-1.138)**2
  panel(s,0,1.071,0,.044,.342,1.18,black,(x,y,z)=>[x+dash(1.071+y,z),y,z])
  for(const y of [1.002,1.201,1.242])
    s.pipe(row(20,t=>{
      const z=(t-.5)*1.18
      return [dash(y,z)+(y===1.242?0:.022),y,z]
    }),y===1.242?.015:.004,y===1.242?leather:trim,6)
  for(const k of sides){
    // Fixed heelboard, forged footboard brackets and a single seat rail.
    s.pipe([[1.266,.912,k*.466],[1.384,.89,k*.51],[1.587,.894,k*.526],
      [1.645,.919,k*.542],[1.669,1.055,k*.542],[1.664,1.201,k*.542]],.018,iron)
    for(const y of [.935,1.174])
      s.turn([dash(y,.542)+.019,y,k*.542],axis.x,gold,[[0,.012],[.01,.012],[.013,0]],10)
    for(const x of [.849,1.363]){
      s.turn([x,1.32,k*.591],axis.y,gold,[[0,.017],[.048,.017],[.053,.012],[.113,.011]],12)
    }
    s.pipe([[.849,1.409,k*.591],[.849,1.464,k*.591],[.89,1.477,k*.591],
      [1.312,1.477,k*.591],[1.362,1.455,k*.591],[1.363,1.416,k*.591]],.014,black)
    s.box(1.096,1.319,k*.608,.647,.009,.006,red)
    s.pipe(sections.map(([y,a,b,w])=>[a+.064,y,k*w]),.004,trim)
    s.pipe(sections.map(([y,a,b,w])=>[b-.054,y,k*w]),.004,trim)
    for(const [y,a,b,w] of [sections[1],sections[4]])
      s.bar([a+.064,y,k*w],[b-.054,y,k*w],.004,trim,6)
  }
  s.pipe([[.852,1.458,-.595],[.816,1.46,-.55],[.807,1.466,0],
    [.816,1.46,.55],[.852,1.458,.595]],.016,black)
  s.box(1.402,1.134,0,.035,.292,1.09,leather)
  for(const y of [1.029,1.235])s.box(1.421,y,0,.01,.013,1.078,tan)
  for(const z of [-.421,0,.421]){
    s.box(1.427,1.245,z,.013,.072,.031,trim)
    s.bar([1.438,1.255,z-.028],[1.438,1.255,z+.028],.009,gold)
  }
}

export function underframe(s,joint,body,wheelPaint,hansom=false,rear=0){
  runningGear(s,joint,body,wheelPaint,hansom,rear)
  s.box(.13,.792,0,1.442,.107,1.256,body)
  s.box(.315,.86,0,.738,.031,1.119,hansom?'#625146':cloth)
  for(const k of sides){
    s.box(.143,.744,k*.602,1.41,.031,.052,iron)
    s.box(.315,.876,k*.537,.739,.004,.018,tan)
  }
  if(!hansom)drivingBox(s,body)
}
