import {deck,rectangle,levels,lantern} from './sheldonianPlan.js'
import {both,pi,oak,edge,dark,cream,paint,brass,walnut} from './sheldonianFabric.js'

// The scanner cuts show a long central newel with a rounded south end,
// straight runs, tapered returns and the landing at the north-west corner
// (reflected across the theatre). Riser counts between landings and the
// change to a narrower wooden stair above the upper windows are inferred.
function stair(t,s,base,end,lines,side=1){
  const rise=(end-base)/(lines.length-1)
  const mirror=([x,z])=>[side*x,z]
  for(let i=1;i<lines.length;i++){
    const [a,b]=lines[i-1].map(mirror),[c,d]=lines[i].map(mirror)
    const p=[a,b,d,c],y=base+rise*i
    s.slab(p,y,Math.abs(rise)+.052,i%3?oak:edge,walnut)
    deck(p,y)
    t.beam(a[0],y,a[1],b[0],y,b[1],.035,edge)
    for(const [u,v] of [[a,c],[b,d]]){
      t.beam(u[0],y+.84,u[1],v[0],y+rise+.84,v[1],.069,dark)
      t.box(u[0],y+.41,u[1],.041,.86,.041,brass)
    }
  }
}
function turn(lines,x,z,r,w,a,b,n){
  for(let j=0;j<=n;j++){
    const u=a+(b-a)*j/n
    lines.push([r,w].map(d=>[x+d*Math.cos(u),z+d*Math.sin(u)]))
  }
}
function landing(t,x,z,u,v,h,col=oak){
  t.box((x+u)/2,h-.089,(z+v)/2,Math.abs(u-x),.178,Math.abs(v-z),col)
  rectangle(x,z,u,v,h)
}
function corner(t,s,k){
  const lines=[]
  for(let j=0;j<4;j++)lines.push([[9.9,10.9+j*.32],[8.48,10.9+j*.32]])
  turn(lines,10,12.18,.1,1.52,pi,0,7)
  for(let j=1;j<=3;j++)lines.push([[10.1,12.18-j*.32],[11.52,12.18-j*.32]])
  turn(lines,10,10.9,.1,1.52,0,-pi/2,3)
  for(let i=0;i<4;i++){
    const y=levels[i]
    landing(t,k*8.48,9.38,k*10,10.9,y)
    stair(t,s,y,levels[i+1],lines,k)
    t.box(k*10,y+1.38,11.54,.2,3.12,1.44,walnut)
    t.cyl(k*10,y+.97,10.9,.113,.134,2.1,dark,12)
    t.ball(k*10,y+2.12,10.9,.133,.155,.133,brass)
    for(let j=0;j<12;j++){
      const a=(j+.5)*pi/12
      t.box(k*(10+1.61*Math.cos(a)),y+1.52,12.18+1.61*Math.sin(a),.438,3.12,.183,paint,
        k*(pi/2-a))
    }
    t.box(k*11.56,y+1.44,11.29,.114,3,1.83,cream)
    const cut=i===2?.86:0
    t.box(k*8.36,y+1.44,11.21+cut/2,.22,3,2.41-cut,cream)
    t.box(k*8.486,y+.61,11.42+cut/4,.051,1.16,1.76-cut/2,oak)
    t.box(k*8.5,y+1.21,11.42+cut/4,.061,.086,1.79-cut/2,edge)
    t.box(k*10.06,y+2.42,9.21,3.35,.85,.24,cream)
    t.box(k*10.88,y+1.03,9.21,1.73,2.06,.24,cream)
    if(i===3)t.box(k*9.18,y+1.01,9.21,1.52,2.12,.24,cream)
    for(const x of [8.47,9.96])t.box(k*x,y+1.03,9.32,.103,2.08,.16,dark)
    t.box(k*9.215,y+2.04,9.32,1.59,.12,.16,oak)
    t.box(k*10.72,y+1.5,9.49,.12,.46,.23,brass)
    t.ball(k*10.72,y+1.68,9.7,.145,.218,.145,{gas:'#ffdf92'})
  }
  // Last return cuts inboard of the pitch. Leave the attic landing open
  // towards the central passage between the king posts.
  landing(t,k*8.48,9.38,k*10.45,10.9,11.4)
  const top=[]
  for(let i=0;i<6;i++)top.push([[9.49,10.9+i*.265],[10.45,10.9+i*.265]])
  turn(top,9.38,12.49,.11,1.07,0,pi/2,4)
  for(let i=1;i<=6;i++)top.push([[9.38-i*.3,12.6],[9.38-i*.3,13.56]])
  stair(t,s,11.4,14.28,top,k)
  t.box(8.39*k,11.23,10.93,.21,2.46,3.51,cream)
  t.box(7.65*k,12.8,11.03,.18,2.73,3.1,paint)
  t.box(8.42*k,12.84,9.24,1.72,2.95,.18,cream)
  // The front bench of the lower gallery is below the stair landing.
  const exit=[]
  for(let i=0;i<=3;i++)exit.push([[8.2,8.42+i*.32],[9.8,8.42+i*.32]])
  stair(t,s,2.56,3.08,exit,k)
  rectangle(8.38*k,8.38,9.85*k,9.38,5.88)
}
function basement(t,s){
  // Sections show the central room at -3.52, a shallow apse at the
  // north and two lateral passages and stair feet at -3.08.
  landing(t,-4.8,-1.52,4.8,9.12,-3.52,'#a5917d')
  t.box(0,-.765,3.8,9.7,.15,10.8,paint)
  t.box(0,-2.1,9.22,9.89,2.94,.2,cream)
  for(const k of both){
    for(const [z,d] of [[.74,4.55],[6.71,5.04]])t.box(k*4.92,-2.1,z,.24,2.94,d,cream)
    t.box(k*3.58,-2.1,-1.62,2.73,2.94,.2,paint)
    for(const z of [.18,2.56,7.1]){
      t.box(k*3.87,-.96,z,1.9,.28,.32,cream)
      t.beam(k*4.68,-1.98,z,k*3.51,-1.07,z,.18,cream)
      t.box(k*4.63,-2.2,z,.23,2.58,.33,cream)
    }
    landing(t,k*5.79,2.15,k*9.34,5,-3.08,'#b9a08b')
    landing(t,k*9.34,2.15,k*10.58,3.68,-3.08,'#b9a08b')
    t.box(k*9.94,-1.84,2.067,1.51,2.71,.18,cream)
    t.box(k*9.94,-.53,2.875,1.51,.23,1.721,cream)
    for(let i=1;i<=3;i++)landing(t,k*(4.8+(i-1)*.33),3.015,k*(4.8+i*.33),4.19,-3.52+i*.1467)
    for(const z of [2.07,5.07])t.box(k*7.42,-1.93,z,3.85,2.45,.16,cream)
    for(const z of [2.54,4.61])t.box(k*5.69,-1.94,z,.22,2.51,.94,paint)
    t.box(7.51*k,-.57,3.52,3.55,.16,2.89,cream)
    t.box(10.7*k,-1.44,5.05,.18,3.6,6.05,cream)
    const flight=[]
    for(let i=0;i<=17;i++)flight.push([[9.34,3.68+i*.26],[10.58,3.68+i*.26]])
    stair(t,s,-3.08,0,flight,k)
    t.box(k*9.25,-1.38,6.6,.16,3.05,3.24,paint)
    t.box(k*9.96,-1.38,8.17,1.38,2.9,.16,paint)
    for(const x of [9.26,10.67]){
      t.box(k*x,.48,5.91,.095,.99,4.52,walnut)
      t.box(k*x,1,5.91,.138,.09,4.52,oak)
    }
    t.box(9.94*k,.45,3.61,1.42,1,.12,oak)
    for(let i=0;i<6;i++){
      const a=i*pi/12,b=a+pi/12
      const arc=v=>[k*2.25*Math.sin(v),-1.52-1.41*Math.cos(v)]
      const [x,z]=arc(a),[u,v]=arc(b)
      t.box((x+u)/2,-2.1,(z+v)/2,Math.hypot(x-u,z-v)+.046,3.1,.18,paint,-Math.atan2(v-z,u-x))
      const p=[[0,-1.52],[x,z],[u,v]]
      s.slab(p,-3.52,.15,oak);s.slab(p,-.7,.15,cream);deck(p,-3.52)
    }
  }
  for(let i=-3;i<=3;i++)t.box(0,-.87,3.75+i*1.49,9.6,.13,.15,oak)
  for(let j=0;j<3;j++){
    t.cyl(0,-1.04,.7+j*3,.02,.02,.43,brass)
    t.ball(0,-1.34,.7+j*3,.16,.2,.16,{gas:'#ffebbd'})
  }
}
function attic(t,s){
  const h=levels[5]
  t.box(0,h-.09,4.4,15.18,.18,18.56,'#a27954')
  rectangle(-7.59,-4.88,7.59,1.34,h)
  rectangle(-7.59,1.34,-1.8,1.83,h)
  rectangle(-.73,1.34,7.59,1.83,h)
  rectangle(-7.59,1.83,7.59,13.68,h)
  for(const k of both){
    t.box(k*8.42,h-.18,1.84,1.67,.36,14.83,oak)
    t.box(k*7.98,h+.46,2.72,.17,1.08,13.14,walnut)
    for(const z of [-2.19,1.59,5.44,9.29]){
      const hip=z<0?.32:0
      t.box(k*4.56,h+1.43,z,.25,3,.27,oak)
      t.beam(k*4.56,h+.24,z,k*2.17,17.87,z,.232,walnut)
      t.beam(k*4.56,17.81-hip,z,k*7.92,h+.19,z,.218,edge)
      t.beam(k*.02,18.28-hip,z,k*4.65,17.59-hip,z,.238,oak)
      t.beam(k*4.65,17.59-hip,z,k*9.42,14.48,z,.26,oak)
      t.box(k*4.56,h+1.48,z,.33,.32,.35,dark)
      t.ball(k*4.56,h+1.48,z+.183,.047,.047,.023,brass)
    }
    t.box(k*2.05,17.11,4.24,.19,.29,18.34,walnut)
    t.box(k*6.68,15.82,2.54,.22,.33,13.33,walnut)
    for(const z of [-2.24,1.72]){
      t.box(k*1.94,18.18,z,.17,2.94,.19,oak)
      if(z>0)t.beam(k*1.92,17.36,z,k*.36,19.44,z,.12,walnut)
    }
  }
  for(let j=-12;j<12;j++){
    const x=j*.635,u=x+.635
    const ridge=x=>17.71-.617*(Math.hypot(x,5.02)-4.68)
    s.face(walnut,[x,14,-5.02],[u,14,-5.02],[u,ridge(u),-5.02],[x,ridge(x),-5.02])
    t.box(x,(14+ridge(x))/2,-4.98,.047,ridge(x)-14,.065,dark)
  }
  for(let j=-4;j<=4;j++){
    const a=j*pi/9
    t.box(7.2*Math.sin(a),14.17,-7.2*Math.cos(a),2.71,.23,5.06,oak,a)
  }
  for(let i=-19;i<=19;i++)t.box(i*.39,h+.002,4.4,.012,.008,18.45,dark)
  // Cupola stair along the west side of the central frame, then round
  // the north side under the octagonal opening. The tight top turn has
  // been widened slightly so it is practical to climb in first person.
  const steps=[]
  for(let i=0;i<13;i++)steps.push([[-.73,1.83-i*.22],[-1.79,1.83-i*.22]])
  turn(steps,-.64,-1.03,.09,1.15,pi,pi*1.5,4)
  for(let i=1;i<8;i++)steps.push([[-.64+i*.22,-1.12],[-.64+i*.22,-2.18]])
  turn(steps,1.12,-1.03,.09,1.15,-pi/2,0,3)
  for(let i=1;i<=5;i++)steps.push([[1.21,-1.03+i*.26],[2.27,-1.03+i*.26]])
  stair(t,s,h,lantern,steps)
  landing(t,-1.85,-.93,1.12,1.23,lantern)
  t.box(-1.22,lantern-.13,-1.56,1.12,.26,1.31,oak)
  t.box(-1.81,lantern-.13,-.93,.6,.26,1.25,oak)
  landing(t,-1.24,1.23,1.31,1.92,lantern)
  landing(t,1.12,.27,2.12,1.23,lantern)
  for(const [x,z,w,d] of [[1.13,-.36,.09,1.28],[0,-.98,2.36,.09]]){
    t.box(x,lantern+.96,z,w,.085,d,oak)
    for(let i=-4;i<=4;i++)t.box(x+w*i/8,lantern+.46,z+d*i/8,.042,.95,.042,dark)
  }
  for(const k of both){
    if(k<0)t.box(k*2.08,lantern-.105,.24,.432,.19,1.81,oak)
    t.box(k*1.47,lantern-.133,1.51,.45,.19,.7,oak)
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4
    t.box(2.21*Math.sin(a),lantern-.135,2.21*Math.cos(a)-.25,1.92,.27,.32,oak,a)
  }
}
export function theatreStairs(t,s){
  for(const k of both)corner(t,s,k)
  basement(t,s)
  attic(t,s)
}
