import {metalwork} from './metalwork.js'
const pi=Math.PI,both=[-1,1]
const black='#282527',rubber='#1c1918',brass='#ddab61',shadow='#331b14',steel='#928b79'
// The curved side dies into the solebar below the waist rail. The
// gold lining follows that curve even as it rounds a panel corner.
// Body plating and paired lining from the side of 93, P1260255. The
// roll, section of the bead and radii of the corners are inferred.
export const roll=y=>1.363-.128*Math.max(0,1.97-y)**2
export function lowerPanel(m,k,z,w,paint,door){
  const {surface}=m
  const {body,edge}=paint
  surface(12,2,body,(i,j)=>{
    const y=1.152+.904*i/12
    return [k*roll(y),y,z+w*(j-1)/2,(.76+.24*i/12)*(j===1?1:.86)]
  })
  for(const j of both)surface(12,1,edge,(i,a)=>{
    const y=1.152+.904*i/12
    return [k*(a?roll(y):1.248),y,z+w*j/2]
  })
  for(const y of [1.152,2.056])surface(1,1,body,(i,j)=>[k*(i?roll(y):1.248),y,z+w*(j-.5)])
  function panel(low,high,inset,r,depth,paint){
    const a=w/2-inset-r,b=(high-low)/2-r,mid=(high+low)/2
    // Quadrant returns, straight runs between their tangent points.
    // Subdivide both upright runs as well as their corners. Straight
    // chords would sink into the convex sheet between the tangent points.
    const path=[]
    for(let corner=0;corner<4;corner++){
      for(let i=0;i<=4;i++)path.push([(corner+i/4)*pi/2,corner<2?b:-b,corner===0||corner===3?a:-a])
      if(corner%2)for(let i=1;i<8;i++)path.push([(corner+1)*pi/2,(corner===1?1:-1)*b*(1-i/4),corner===1?-a:a])
    }
    surface(path.length,3,paint,(i,j)=>{
      const [angle,dy,dz]=path[i%path.length]
      const radius=r+depth*(j/3-.5)
      const y=mid+dy+Math.sin(angle)*radius
      return [k*(roll(y)+[.0008,.004,.005,.001][j]),y,
        z+dz+Math.cos(angle)*radius,[.4,.93,1,.56][j]]
    })
  }
  panel(1.205,1.771,.028,.074,.013,'#ddb162')
  panel(1.81,2.019,.028,.047,.012,'#e6c27b')
  if(door){
    for(const j of both)surface(12,1,edge,(i,a)=>{
      const y=1.156+.894*i/12
      return [k*(roll(y)+.002),y,z+j*(w/2-.013*a)]
    })
  }
}

// The shoulder is steeper than the shallow camber over the lamps.
// Run rafters through the full section so no sky can show between strips.
export const crown=x=>3.766-.147*x*x-.057*x**4
export function motorRoof(f,m,p,roof){
  const {half,datum,pivot,lights}=p
  const {surface,turn}=m
  const across=i=>1.397*Math.sin((i/48-.5)*2.35)/Math.sin(1.175)
  function arch(z,width,top,bottom,tint){
    surface(48,1,tint,(i,j)=>{
      const x=across(i)
      return [x,crown(x)+top,z+(j-.5)*width]
    })
    surface(48,1,tint,(i,j)=>{
      const x=across(i)
      return [x,crown(x)+bottom,z+(.5-j)*width]
    })
    for(const k of both)surface(48,1,tint,(i,j)=>{
      const x=across(i)
      return [x,crown(x)+(j?top:bottom),z+k*width/2]
    })
  }
  // The canvas seams follow the bow sticks. Soot builds towards the
  // chimney and under the edges of the boardwalk on the motor room.
  surface(48,84,roof,(i,j)=>{
    const x=across(i),z=datum+(j/42-1)*(half+.036),d=pivot+datum-z
    const c=1-.62*Math.exp(-x*x*1.89-d*d*.102)-.135*(Math.abs(x)/1.4)**3
    return [x,crown(x),z,c*(.976+.024*Math.cos(.944*i+j*.81))]
  })
  surface(48,1,'#fff2d9',(i,j)=>{
    const x=across(i)
    return [x,crown(x)-.14,datum+(1-2*j)*half,1-.18*x*x]
  })
  for(const z of lights){
    arch(z,.021,-.139,-.155,'#ccb89d')
    arch(z,.034,.003,-.005,roof)
  }
  for(const k of both){
    const z=datum+k*half
    surface(48,1,black,(i,j)=>{
      const x=across(i)
      return [x,j?crown(x):3.157,z+k*.004]
    })
    arch(z+k*.022,.058,.009,-.054,black)
    arch(z+k*.008,.013,-.088,-.098,brass)
    f.cyl(k*1.377,3.25,datum,.031,.031,2*half+.041,black,12,0,pi/2)
  }
  for(const z of lights){
    turn(0,3.754,z,[[.132,0,.3],[.132,.013],[.096,.026],[.074,.042],[.074,.088,.5],
      [.134,.092,.54],[.133,.114],[.113,.127],[.082,.136],[0,.141]],black)
    for(const k of both)turn(k*.453,3.724,z,[[.111,-.013,.51],[.086,.017],[.063,.035],
      [.063,.07,.4],[.078,.072],[.058,.091,.5],[.076,.096],[.058,.113,.5],
      [.074,.116],[.066,.129],[0,.139]],roof,'y',16)
  }
}

export function endFittings(f,power){
  const m=metalwork(f)
  if(!power){
    m.turn(-.868,3.328,.01,[[.044,0],[.046,.051],[.138,.053,.43],[.146,.064],[.142,.093],
      [.126,.109],[.096,.12],[.036,.125],[.032,.132],[.011,.132],[0,.14]],brass,'z',36)
    m.pipe([[-1.03,3.195,.012],[-.996,3.228,.081],[-.994,3.261,.102]],.011,steel)
    f.ball(-.996,3.265,.098,.023,.023,.023,black)
  }
  for(const j of both){
    const x=j*1.003
    m.pipe([[x,1.264,0],[x,1.264,.054],[x,1.291,.078],[x,1.624,.078],
      [x,1.653,.055],[x,1.653,0]],.016,brass)
    for(const y of [1.264,1.653])m.turn(x,y,.009,[[.044,0],[.042,.008],[.02,.016]],brass,'z',12)
    // Jumper sockets, hose clips and the ribbed brake hose beside the hook.
    const u=j*.641
    m.turn(u,1.314,.019,[[.07,0],[.067,.038],[.047,.052],[.047,.112],[0,.112]],black,'z',16)
    if(j<0)m.pipe([[u,1.313,.14],[u,1.17,.184],[u+.11,.59,.258],[-.295,.572,.175],
      [-.238,.697,.051]],.031,rubber)
    f.cyl(u,1.316,.139,.033,.033,.072,steel,10,0,pi/2)
  }
  // Oil lamp's rolled bonnet, handle, lens retaining ring and bracket.
  f.box(0,1.835,.052,.059,.305,.053,ironGrey)
  m.turn(0,1.961,.12,[[.111,-.024],[.095,.004],[.039,.031],[.039,.061],
    [.052,.067],[.054,.075],[.037,.084],[0,.091]],black)
  m.turn(0,1.845,.197,[[.089,0],[.084,.024],[.08,.04],[.064,.04],[.058,.031]],brass,'z')
  m.pipe([[-.091,1.922,.123],[-.093,2.045,.123],[-.072,2.069,.123],
    [.072,2.069,.123],[.093,2.045,.123],[.091,1.922,.123]],.007,black)
  m.finish()
}
const ironGrey='#383635'

// Both driving ends have independently operable brakes. The pipework
// runs down clear of the regulator quadrant and the driver's right foot.
export function controls(f,power){
  const m=metalwork(f)
  for(const [x,y,z] of [[-.925,2.368,-.384],[.492,2.006,-.293],[.881,2.157,-.319]]){
    m.turn(x,y,z,[[.038,-.265],[.048,-.212],[.044,-.176],[.06,-.153],[.06,-.147,.58],
      [.083,-.125],[.081,-.097],[.106,-.079],[.101,-.066],[.066,-.048],[.072,.043],
      [.095,.06],[.096,.071],[.072,.077],[.059,.094],[.046,.101],[0,.101]],brass)
    m.turn(x,1.173,z,[[.105,0],[.098,.046],[.066,.059],[.056,.184],[.039,.206]],ironGrey)
    for(let i=0;i<6;i++){
      const a=i*pi/3
      f.cyl(x+.079*Math.cos(a),y+.077,z+.079*Math.sin(a),.009,.009,.017,steel,6)
    }
    m.pipe([[x,y-.111,z],[x-.107,y-.111,z],[x-.153,y-.166,z+.025],
      [x-.153,1.323,z+.026],[x-.171,1.242,z+.026],[x-.207,1.17,z+.055]],.015,'#bc754b')
    for(const yy of [1.39,1.555,1.717])f.cyl(x-.153,yy,z+.026,.022,.022,.026,brass,12)
  }
  m.pipe([[-.332,2.088,-.292],[-.332,1.945,-.313],[-.371,1.909,-.319],
    [-.601,1.906,-.319],[-.655,1.88,-.319],[-.655,1.181,-.319]],.012,'#ae6346')
  m.turn(-.712,2.44,-.382,[[.022,0],[.031,.016],[.023,.082],[.028,.108],[.02,.115],[0,.117]],shadow)
  // Quadrant plate with the handle stops and the rack cut along its edge.
  for(let i=0;i<19;i++){
    const a=(i-9)*.104
    f.box(-.925+.167*Math.cos(a),2.403,-.384+.167*Math.sin(a),.04,.018,.015,ironGrey,-a)
  }
  m.pipe(Array.from({length:10},(_,i)=>[-.925+.149*Math.cos(i*.2-.9),2.404,-.384+.149*Math.sin(i*.2-.9)]),.012,brass)
  if(power){
    for(const j of both){
      const x=.14+.068*j
      m.turn(x,3.761,-2.069,[[.052,0],[.044,.055],[.018,.069],[.019,.241],[.04,.244],
        [.042,.27],[.028,.286],[.038,.294],[.037,.379+.041*j],[0,.383+.041*j]],brass)
    }
  }
  m.finish()
}
