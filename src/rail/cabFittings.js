// Turned fittings common to the small and large backheads. The mounting
// surface is behind +Z, so a bonnet can project towards a crew facing +Z.
// Dimensions are estimates against the gauge glasses and regulator handles.
import {rivets} from './boilerShop.js'
const pi=Math.PI,black='#231f1d',iron='#473e37',brass='#c99046',copper='#a66238',
  steel='#aba599',red='#9a311d',both=[-1,1]

export function valve(f,m,x,y,z,r=.074,paint=red){
  // Rim has a half-round underside, the flat is just under a finger wide.
  m.surface(32,8,paint,(i,j)=>{
    const a=i*pi/16,b=j*pi/4,u=r+.142*r*Math.sin(b)
    return [x+u*Math.cos(a),y+u*Math.sin(a),z+r*.167*Math.cos(b),.81-.23*Math.cos(b)]
  })
  for(let i=0;i<4;i++){
    const a=i*pi/2+.387,c=Math.cos(a),s=Math.sin(a)
    m.surface(4,6,paint,(j,t)=>{
      const u=j/4,v=r*[.205,.162,.087,.086,.149][j]*Math.cos(t*pi/3)
      return [x+u*r*c-v*s,y+u*r*s+v*c,z+r*(.151*(1-u)+.084*Math.sin(t*pi/3))]
    })
  }
  m.turn(x,y,z,[[.016,.077],[.016,.038],[.024,.031],[.023,-.004],[.019,-.011],[0,-.011]],brass,'z')
  f.cyl(x,y,z-.016,.015,.015,.017,steel,6,0,pi/2)
  f.box(x,y,z-.025,.014,.002,.002,black,0,.568)
}

// Stop valve with two unions, a gland round the spindle, and a cranked
// lever. The cap and its key lie just proud of the handle.
export function cock(f,m,x,y,z,tilt,lever=true){
  m.turn(x,y,z,[[.06,.194,.38],[.069,.175,.6],[.064,.154],[.043,.148],[.042,.137,.7],
    [.045,.127],[.048,.118],[.048,.083],[.041,.074],[.032,.07,.59],[.032,.041],
    [.022,.035,1.22],[.013,.034,.57],[.013,-.009]],brass,'z')
  for(const d of [.065,.14])f.cyl(x,y,z+d,.046,.046,.021,brass,6,0,pi/2)
  if(!lever)return
  const dx=Math.cos(tilt),dy=Math.sin(tilt)
  m.pipe([[-.05,.014],[.037,.014],[.084,.001],[.108,-.002]].map(([u,h])=>[x+u*dx,y+u*dy,z+h]),.011,steel)
  m.turn(x,y,z,[[.022,.026],[.022,.009],[.018,.004],[0,.004]],black,'z',16)
  f.cyl(x,y,z,.014,.014,.014,brass,6,0,pi/2)
  f.ball(x+.111*dx,y+.111*dy,z-.002,.014,.014,.014,iron)
}

export function gaugeGlass(f,m,x,y,z,h,k){
  const lo=y-h/2,hi=y+h/2
  for(const v of [lo,hi]){
    cock(f,m,x,v,z,k*.46)
    m.turn(x,v,z+.105,[[.025,-.067],[.033,-.063],[.033,-.053],[.032,-.052,.51],
      [.032,-.044],[.038,-.041],[.038,.041],[.032,.044],[.032,.052,.51],
      [.033,.053],[.033,.063],[.025,.067]],brass)
    for(const s of both)f.cyl(x,v+.054*s,z+.105,.036,.036,.021,brass,6)
  }
  for(const j of both){
    const u=x+j*.035
    m.pipe([[x+j*.012,lo,z+.089],[u,lo,z+.062],[u,y,z+.062],
      [u,hi,z+.062],[x+j*.012,hi,z+.089]],.005,steel)
  }
  // A white slotted card behind the tube gives a reading through the
  // water. The embossed marks continue just above the meniscus.
  f.box(x,y,z+.133,.058,h-.084,.009,'#c8bd99')
  for(let i=-3;i<=3;i++)f.box(x,y+.029*i,z+.126,.051,.008,.003,iron,0,.459*k)
  f.cyl(x,y,z+.105,.019,.019,h-.108,'#91a79a',16)
  f.cyl(x,y-.037,z+.105,.02,.02,h-.182,'#548582',16)
  f.cyl(x,y+h/2-.128,z+.105,.021,.021,.006,'#acc8b5',16)
  f.cyl(x-.008,y,z+.087,.002,.002,h-.123,'#cce5cf',6)
}

export function regulator(f,m,y,z,end){
  const turn=(profile,paint)=>m.turn(0,y,z,profile,paint,'z',36)
  turn([[.19,.19,.52],[.187,.147,.78],[.178,.142],[.154,.142],[.151,.134,.45],
    [.143,.127],[.137,.108],[.111,.091],[.077,.087]],iron)
  turn([[.077,.104],[.086,.093],[.086,.079],[.079,.076],[.071,.071,.6],
    [.062,.067],[.052,.057],[.047,.041],[.042,.033],[.041,-.046],[0,-.046]],brass)
  for(let i=0;i<8;i++){
    const a=i*pi/4,x=Math.cos(a)*.165,b=Math.sin(a)*.165
    f.cyl(x,y+b,z+.133,.017,.017,.022,black,6,0,pi/2)
    f.cyl(x,y+b,z+.122,.009,.009,.005,steel,12,0,pi/2)
  }
  // Scored quadrant raised clear of the packing gland on the left.
  m.surface(32,6,steel,(i,j)=>{
    const a=-.529+1.264*i/32
    const [r,h,c]=[[.282,.086,.46],[.282,.039,.74],[.286,.035,.89],[.324,.035],
      [.328,.039,.86],[.328,.086,.49],[.282,.086,.45]][j]
    return [-r*Math.cos(a),y-r*Math.sin(a),z+h,c]
  })
  for(let i=0;i<17;i++){
    const a=-.487+.074*i
    f.box(-.313*Math.cos(a),y-.313*Math.sin(a),z+.034,i%4?.013:.028,.004,.004,black,0,a)
  }
  for(const a of [-.487,.697]){
    const x=-.305*Math.cos(a),b=y-.305*Math.sin(a)
    f.cyl(x,b,z+.111,.022,.022,.142,iron,12,0,pi/2)
    f.cyl(x,b,z+.028,.016,.016,.021,brass,6,0,pi/2)
  }
  const [ex,ey,ez]=end
  const arm=Math.hypot(ex,ey-y)-.147,angle=Math.atan2(y-ey,-ex)-.058
  const c=Math.cos(angle),s=Math.sin(angle)
  // Forging flares into the square on the spindle, then narrows and
  // cranks back into the polished grip in the driver's palm.
  m.surface(6,8,red,(i,j)=>{
    const d=[-.128,-.104,-.039,.051,.144,arm-.062,arm][i],w=[.024,.033,.039,.044,.031,.024,.019][i]
    const b=j*pi/4,v=w*Math.cos(b)
    return [-c*d+s*v,y-d*s-c*v,z+.021*Math.sin(b)-.032*(i/6)**3,.82-.21*Math.sin(b)]
  })
  m.pipe([[-c*(arm-.026),y-s*(arm-.026),z-.024],[-c*arm,y-s*arm,z-.04],
    [ex+.072,ey+.009,ez+.008],[ex-.035,ey-.002,ez-.005]],.021,steel)
  f.ball(ex-.037,ey-.002,ez-.005,.023,.023,.023,iron)
  turn([[.048,.011],[.049,-.026],[.044,-.032],[0,-.032]],red)
  f.cyl(0,y,z-.043,.032,.032,.024,steel,6,0,pi/2)
  f.cyl(0,y,z-.057,.017,.017,.009,black,10,0,pi/2)
}

export function instrumentPipes(f,m,k,x,y,z,bottom){
  // Steam traps curl back down behind the gauge rather than stopping
  // under the casing. The upper line is secured to the spectacle plate.
  m.pipe([[x,y,z],[x,y-.043,z],[x+.079*k,y-.106,z+.013],
    [x+.104*k,y-.171,z+.015],[x+.081*k,y-.213,z+.012],
    [x+.023*k,y-.212,z+.026],[x-.015*k,y-.154,z+.056],
    [x-.077*k,y-.143,z+.074],[x-.084*k,bottom,z+.077]],.011,copper)
  f.cyl(x,y-.031,z,.023,.023,.028,brass,6)
  f.cyl(x-.084*k,bottom,z+.077,.017,.017,.049,brass,6)
}

export function spectacle(f,m,x,y,z,r,k){
  // Two concentric lips, an inner opening frame, and a small swivel catch.
  m.turn(x,y,z,[[r+.038,.023*k,.52],[r+.038,-.015*k,.71],[r+.034,-.021*k],
    [r+.016,-.023*k],[r+.013,-.018*k,.42],[r+.011,-.017*k,.6],
    [r+.011,-.034*k],[r+.003,-.04*k],[r-.002,-.037*k],[r-.002,.028*k,.62]],brass,'z',40)
  for(const j of both){
    f.cyl(x,y+r*j,z-.043*k,.014,.014,.092,iron,12,pi/2)
    f.cyl(x,y+r*j,z-.048*k,.021,.021,.053,brass,16,pi/2)
  }
  const u=x+Math.sign(x)*r
  m.pipe([[u,y,z-.022*k],[u,y,z-.069*k],[u,y-.061,z-.069*k]],.009,brass)
  rivets(m,iron,Array.from({length:12},(_,i)=>{
    const a=i*pi/6
    return [x+(r+.025)*Math.cos(a),y+(r+.025)*Math.sin(a),z-.022*k]
  }),'z',.007,-k)
}
