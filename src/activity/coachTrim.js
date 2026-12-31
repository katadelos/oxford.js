import * as T from 'three'
import {row,axis,arc} from './coachMetal.js'
import {runningGear,sides,iron,gold,oak,trim,silver,ivory,black,red} from './coachGear.js'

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

// Turrill candle lamp NT 272873.5.2. Cylindrical body and three-tier
// chimney, front and side glasses. The small well behind each glass
// has a dark rim where the reflector returns into the door.
function lampGlass(s,c,normal,r){
  const bezel=(colour,section)=>s.turn(c,normal,colour,section,28)
  bezel(iron,[[.035,r-.006],[.064,r+.002],[.087,r+.002],[.095,r-.005]])
  bezel(gold,[[.077,r],[.08,r+.005],[.085,r+.005],[.088,r],
    [.096,r],[.101,r-.003],[.102,r-.009],[.097,r-.012],[.087,r-.012]])
  bezel(black,[[.094,r-.011],[.094,r-.015],[.085,r-.017]])
  bezel('#ffe4ad',[[.091,r-.014,.21],[.089,r-.016,.48],[.086,r*.6,.87],
    [.085,r*.3,1.29],[.085,0,1.05]])
  const x=c[0]+.091*normal[0],z=c[2]+.091*normal[2]
  s.turn([x,c[1],z],axis.y,trim,[[-r*.76,.01],[-r*.46,.009],[-r*.41,.015],[-r*.35,.014],[-r*.35,0]],12)
  s.turn([x,c[1],z],axis.y,ivory,[[-r*.36,.007],[-r*.07,.008],[-r*.05,0]],12)
  s.bar([x,c[1]-r*.08,z],[x,c[1]+.005,z],.002,black,6)
  s.lens(c,normal,[[.098,r-.01],[.104,r*.67],[.108,r*.36],[.109,0]],28)
}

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
      for(const point of arc(10,t=>[x+.046*Math.cos(t),h+y+.026,z+.046*Math.sin(t)]))
        s.turn(point,axis.y,trim,[[-.006,.003],[.007,.003]],6)
    }
    lathe(gold,[[.204,.012],[.22,.011],[.228,.018],[.239,.016],[.249,0]])
    lampGlass(s,[x,h,z],axis.x,.076)
    lampGlass(s,[x,h,z],[0,0,k],.052)
    const pivot=[x+.073,h,z+k*.075]
    s.bar([pivot[0],h-.063,pivot[2]],[pivot[0],h+.063,pivot[2]],.005,iron)
    for(const y of [-.059,.027]){
      s.turn(pivot,axis.y,gold,[[y,.005],[y,.009],[y+.007,.009],[y+.01,.007],
        [y+.029,.007],[y+.03,.009],[y+.034,.009],[y+.034,.005]],10)
    }
    s.turn([x+.071,h,z-k*.076],[0,0,-k],gold,[[-.006,.007],[.016,.006],[.018,.013],
      [.024,.013],[.025,0]],10)
    s.bar([x+.089,h-.031,z-k*.07],[x+.072,h+.013,z-k*.074],.006,trim)
  }
}

// The panel boot steps in at the axle, then rolls out to the full
// width of the seat board. The brackets meet the turned-up dashboard.
function drivingBox(s,body){
  const sections=[[.82,.91,1.322,.475],[.853,.888,1.325,.5],[.972,.847,1.327,.53],
    [1.211,.794,1.345,.576],[1.286,.791,1.376,.584],[1.304,.782,1.4,.596]]
  s.sheet(body,sections.map(([y,a,b,w])=>[
    [a,y,w-.028],[a+.012,y,w-.007],[a+.034,y,w],[b-.034,y,w],[b-.01,y,w-.006],[b,y,w-.028],
    [b,y,.4],[b+.027,y,0],[b,y,-.4],[b,y,-w+.028],[b-.01,y,-w+.006],[b-.034,y,-w],
    [a+.034,y,-w],[a+.012,y,-w+.007],[a,y,-w+.028],[a-.016,y,0]
  ]),true)
  s.box(1.125,.827,0,.413,.018,.947,iron)
  s.box(1.096,1.321,0,.652,.04,1.216,body)
  squab(s,1.162,1.433,.506,1.158,.098,leather,9)
  s.box(1.535,.947,0,.467,.065,1.166,iron)
  for(let i=0;i<11;i++)s.box(1.39+i*.028,.983,0,.014,.008,1.076,black)
  const dash=(y,z)=>1.735-.16*z*z-.34*(y-1.138)**2
  panel(s,0,1.071,0,.044,.342,1.18,black,(x,y,z)=>[x+dash(1.071+y,z),y,z])
  for(const y of [1.002,1.201,1.242])
    s.pipe(row(20,t=>{
      const z=(t-.5)*1.18
      return [dash(y,z)+(y===1.242?0:.022),y,z]
    }),y===1.242?.015:.004,y===1.242?leather:trim,6)
  for(const k of sides){
    // Fixed heelboard, forged footboard brackets and a single seat rail.
    s.pipe([[1.266,.912,k*.466],[1.384,.89,k*.51],[1.587,.894,k*.526],
      [1.683,.919,k*.542],[1.707,1.055,k*.542],[1.702,1.201,k*.542]],.018,iron)
    for(const y of [.935,1.174])
      s.turn([dash(y,.542)+.019,y,k*.542],axis.x,gold,[[0,.012],[.01,.012],[.013,0]],10)
    for(const x of [.849,1.363]){
      s.turn([x,1.32,k*.591],axis.y,gold,[[0,.022],[.029,.023],[.032,.017],
        [.049,.013],[.056,.017],[.063,.016],[.068,.011],[.113,.011]],14)
    }
    s.pipe([[.849,1.409,k*.591],[.849,1.464,k*.591],[.89,1.477,k*.591],
      [1.312,1.477,k*.591],[1.362,1.455,k*.591],[1.363,1.416,k*.591]],.014,black)
    s.box(1.096,1.319,k*.608,.647,.009,.006,red)
    s.bar([.909,1.476,k*.591],[1.296,1.476,k*.591],.018,leather)
    for(const x of [.909,1.296])
      s.turn([x,1.476,k*.591],axis.x,trim,[[-.012,.014],[-.011,.02],[.011,.02],[.012,.014]],10)
    // Lay a concave bead against the cheek, with a fine line of
    // vermilion inside it. Carry it round the sloping bottom edge.
    for(const [offset,r,c] of [[0,.014,body],[.02,.004,red],[.032,.002,trim]]){
      const end=([y,a,b,w],j)=>[j>0?b-.051-offset:a+.055+offset,y,k*(w+.005)]
      const points=sections.slice(1,-1).map((q,i)=>{
        if(i!==0&&i!==3)return q
        const next=sections[i===0?2:3],t=offset/Math.abs(q[0]-next[0])
        return q.map((v,j)=>v+t*(next[j]-v))
      })
      for(const j of sides)s.pipe(points.map(q=>end(q,j)),r,c,7,16)
      for(const q of [points[0],points.at(-1)])s.bar(end(q,-1),end(q,1),r,c,7)
    }
    // A short rolled strap steadies the driver climbing on the box.
    for(const x of [.93,1.235]){
      s.box(x,1.303,k*.604,.046,.061,.009,leather)
      for(const d of sides)s.ball(x+d*.014,1.304,k*.611,.006,.006,.004,gold)
    }
    s.pipe([[.93,1.313,k*.611],[.943,1.259,k*.633],[1.056,1.215,k*.634],
      [1.211,1.246,k*.634],[1.235,1.311,k*.611]],.013,tan,8,20)
    s.box(1.517,.985,k*.57,.45,.009,.024,trim)
    for(const x of [1.394,1.536,1.643])
      s.turn([x,.989,k*.57],axis.y,silver,[[0,.006],[.004,.006],[.005,0]],8)
  }
  s.pipe([[.852,1.458,-.595],[.816,1.46,-.55],[.807,1.466,0],
    [.816,1.46,.55],[.852,1.458,.595]],.016,black)
  s.box(1.353,1.134,0,.018,.292,1.09,leather)
  s.sheet(leather,[1.003,1.033,1.184,1.264,1.312].map(y=>row(90,t=>{
    const pleat=Math.cos(t*Math.PI*36)
    return [1.371+.012*pleat+.061*T.MathUtils.smoothstep(y,1.184,1.306),y,(.5-t)*1.074,.83+.17*pleat]
  })))
  for(const [x,y] of [[1.382,1.029],[1.403,1.235],[1.444,1.298]])s.box(x,y,0,.012,.013,1.078,tan)
  for(const z of [-.421,0,.421]){
    s.box(1.407,1.245,z,.013,.072,.031,trim,0,-.55)
    s.bar([1.421,1.255,z-.028],[1.421,1.255,z+.028],.009,gold)
  }
}

export function underframe(s,joint,body,wheelPaint,hansom=false,rear=0,canoe=false){
  runningGear(s,joint,body,wheelPaint,hansom,rear)
  if(!canoe)s.box(.13,.792,0,1.442,.107,1.256,body)
  s.box(.315,.86,0,.738,.031,1.119,hansom?'#625146':cloth)
  for(const k of sides){
    if(!canoe)s.box(.143,.744,k*.602,1.41,.031,.052,iron)
    s.box(.315,.876,k*.537,.739,.004,.018,tan)
  }
  if(!hansom)drivingBox(s,body)
}
