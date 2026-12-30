import * as T from 'three'
import {coachbuilder,both,row,arc,axis,pi,brass,gold,patina,steel,iron,rubber,glass,oak,ash,
  hide,welting,tar,cloth} from './bullnoseMetal.js'
import {lamp} from './bullnoseBonnet.js'
import {handwheel,speedometer,motorControls} from './bullnoseCockpit.js'
import {motorGear,plate} from './motorGear.js'

// Common fittings on the four light cars. All stations measured from
// midway between axles. A seat datum is the crown of the stuffed cushion.
export function twoSeater(spec,build){
  const group=new T.Group(),b=coachbuilder(group)
  group.name=spec.make
  const {driver,number,front,rear}=spec,[x,y,z]=driver
  const rolling=motorGear(group,b,spec)
  const wheel=[x,y+.461,z-.444],wheelRadius=.178
  const rim=handwheel(group,b,wheel,wheelRadius,spec.tube)
  const needle=build(b,group,spec,rolling.wheel)
  plate(b,number,-1,...front)
  plate(b,number,1,...rear)
  b.finish()
  const controls=motorControls(rolling,rim,needle)
  return {...spec,group,...controls,wheel,wheelRadius,passengers:[[-x,y,z]]}
}

export function screw(b,at,dir=axis.z){
  const [x,y,z]=at
  b.turn(at,dir,brass,[[-.006,.0045],[.001,.0045],[.002,.0035],[.002,0]],10)
  b.bar([x-.002,y-.001+.002*dir[1],z+.002*dir[2]],
    [x+.002,y+.001+.002*dir[1],z+.002*dir[2]],.00058,iron,5)
}

// A run of bent sheet steel with a rolled bead. Use the normal to
// the longitudinal section to carry the edge around the break to the board.
export function wing(b,x,half,stations,colour,line,skirt=0){
  const curve=new T.CatmullRomCurve3(stations.map(([z,y])=>new T.Vector3(0,y,z)))
  const rows=row(56,t=>{
    const {y,z}=curve.getPoint(t),d=curve.getTangent(t)
    return (u,drop=0)=>{
      const offset=.012*(1-u*u)+.003*Math.exp(-((Math.abs(u)-.845)**2)/.001)-drop
      return [x+Math.sign(x)*half*u,y+d.z*offset,z-d.y*offset]
    }
  })
  const lip=rows.map(at=>at(-1,.004))
  b.sheet(colour,rows.map(at=>row(20,t=>at(2*t-1))))
  b.sheet(iron,rows.map(at=>row(8,t=>at(2*t-1,.004))))
  for(const k of both){
    b.pipe(rows.map(at=>at(k,.002)),.0036,colour,7,64)
    if(line)b.pipe(rows.map(at=>at(k*.839,-.0008)),.0016,line,6,64)
  }
  if(skirt){
    const hem=lip.map(([x,y,z],i)=>[x,y-skirt*Math.sin(pi*i/56)**.8,z])
    b.sheet(colour,[lip,hem])
    b.pipe(hem,.004,iron,6,60)
  }
  for(const at of [rows[0],rows.at(-1)])b.pipe(row(14,t=>at(2*t-1,.002)),.003,colour)
  return rows
}

export function brace(b,foot,at){
  b.pipe([foot,at(-1.26,.06),at(-.97,.019),at(-.25,.016),at(.84,.016)],.007,iron)
  for(const k of both){
    b.bar(at(k*.77,.017),at(k*.77),.0044,steel)
    screw(b,at(k*.77),axis.y)
  }
}

export function board(b,x,width,y,z1,z2,rim){
  const z=(z1+z2)/2,d=z2-z1,k=Math.sign(x)
  b.box(x,y,z,width,.023,d,iron)
  b.box(x+k*width/2,y,z,.006,.023,d+.003,rim)
  for(let i=1;i<21;i++)b.box(x+width*(i/21-.5),y+.012,z,.006,.004,d-.01,rubber)
  for(const u of [.07,.46,.93]){
    const h=z1+u*d
    b.pipe([[k*.265,.48,h],[x-k*width*.53,y-.029,h],[x+k*width*.39,y-.019,h]],.011,iron)
    for(const side of both)screw(b,[x+side*width*.39,y+.014,h],axis.y)
  }
}

// Two knife-edged banks wind over one another at the bottom of the slot.
export function vent(b,at,colour){
  const lip=row(16,t=>{
    const d=Math.sqrt(1-(2*t-1)**6)
    return [at(t,-.019*d,0),at(t,-.015*d,.004*d),at(t,-.007*d,.009*d),
      at(t,.001*d,.011*d),at(t,.004*d,.01*d),at(t,.004*d,.007*d),at(t,.008*d,0)]
  })
  b.sheet(colour,lip.map(s=>s.slice(0,6)))
  b.sheet(tar,lip.map(s=>s.slice(5)))
}

export function crank(b,y,z){
  b.turn([0,y,z],axis.z,iron,[[-.012,0],[-.012,.012],[-.007,.015],[.016,.015],
    [.021,.012],[.157,.012],[.162,.021],[.198,.021],[.199,0]],18)
  b.bar([0,y,z],[.107,y-.056,z],.008,steel)
  b.turn([.107,y-.056,z],axis.z,ash,[[-.122,0],[-.122,.009],[-.117,.0125],
    [-.04,.014],[-.021,.011],[-.018,.008],[.009,.009],[.011,0]],16)
  b.ring([.107,y-.056,z-.112],axis.z,.012,.001,patina)
}

export function lamps(b,x,y,z,s,foot,head=true,colour=brass){
  for(const k of both){
    const base=[k*x,y-(head?.146:.08)*s,z+(head?.018:0)*s]
    b.pipe([[k*foot[0],foot[1],foot[2]],[k*x,foot[1],base[2]],base],.009,head?iron:brass)
    b.bar(base,[k*foot[0],foot[1]-.035,foot[2]+.055],.004,patina)
    lamp(b,k,head,k*x,y,z,s,colour)
  }
}

export function filler(b,x,y,z){
  const p=[x,y,z]
  b.turn(p,axis.y,brass,[[-.048,.027],[0,.027],[.004,.029],[.008,.026],[.025,.026],
    [.026,.032],[.04,.032],[.042,.025],[.045,0]],32)
  b.ring([x,y+.039,z],axis.y,.032,.0018,gold,32)
  for(const a of arc(28,t=>t)){
    const X=x+.032*Math.cos(a),Z=z+.032*Math.sin(a)
    b.bar([X,y+.028,Z],[X,y+.037,Z],.0009,patina,5)
  }
}

// Folded coach hood. The apron on the rear hoop hangs behind
// the body, between the fixing tabs, instead of crossing the seats.
export function hood(b,w,y,pivot,length,tilt){
  const rail=(t,i)=>{
    const c=Math.cos(t*pi),s=Math.sin(t*pi)
    const z=length*s**.44
    return [(w+.008*i)*Math.sign(c)*Math.abs(c)**.45,y+.033*i+tilt*z+.012*Math.cos(t*12*pi),pivot+z+.023*i]
  }
  for(let i=0;i<3;i++){
    const hoop=row(82,t=>rail(t,i))
    b.sheet(cloth,hoop.map(([x,h,z],j)=>{
      const f=Math.sin(j/82*pi),a=x*.033,d=f*.036
      return [[x,h,z,.48],[x+a,h+.012,z+d],[x+a,h+.006,z+d+.002],
        [x+a*.32,h-.028,z+d*.65,.62],[x,h-.063,z,.38]]
    }))
    b.pipe(hoop,.005,welting,7,94)
    if(i<2)b.sheet(cloth,[hoop,row(82,t=>rail(t,i+1))])
  }
  b.sheet(cloth,row(40,t=>{
    const [x,h,z]=rail(.105+t*.79,0)
    return [[x,h,z],[x,h-.059,z+.012],[x*.969,h-.12-.018*Math.sin(9*pi*t),z+.017,.57]]
  }))
  for(const k of both){
    const hinge=[k*w,y-.04,pivot-.068]
    b.bar([k*(w-.057),y-.04,pivot-.068],hinge,.012,iron)
    for(let i=0;i<3;i++){
      const [x,h,z]=rail(k===1?.185:.815,i)
      b.pipe([hinge,[k*(w+.01*i),y-.037+.029*i,pivot+.17],[x,h,z]],.008,iron)
      b.turn([k*(w+.01*i),y-.037+.029*i,pivot+.17],axis.x,brass,[[-.009,.005],[.009,.005],[.01,0]],10)
    }
    b.turn(hinge,[k,0,0],brass,[[-.015,.013],[.016,.014],[.019,.007],[.02,0]])
    b.bar([k*w,y+.009,pivot+.09],[k*(w-.014),y+tilt*length+.056,pivot+length*.81],.009,ash)
  }
}

// Buttoned hide. Pull each pleat back to the timber at its studs,
// easing the tucked skin round the raised outer edge of the squab.
export function seat(b,[half,y,z],height,colour=hide,pleats=8,tuck=0){
  const depth=.429
  for(const k of both){
    const centre=k*(half-tuck)
    const bead=u=>.5+.5*Math.cos(2*pi*pleats*u)
    const roll=(u,t)=>{
      const x=2*u-1,v=2*t-1,r=bead(u)
      return [centre+(half-tuck)*x*(1-.072*v**8),y-.021*x**6-.028*v**8+.008*r,z-.307+depth*t,.79+.21*r]
    }
    const cover=row(24,t=>row(pleats*7,u=>roll(u,t)))
    b.sheet(colour,cover)
    for(const a of both){
      const end=cover[a<0?0:24]
      b.sheet(colour,[end,...[[.014,.025],[.018,.051],[.008,.089],[0,.107]].map(([d,h])=>
        end.map(([x,Y,Z])=>[x,Y-h,Z+d*a]))])
      b.pipe(end,.004,welting,6,44)
      const side=cover.map(r=>r[a<0?0:r.length-1])
      b.sheet(colour,[side,side.map(([x,Y,Z])=>[x+a*.009,Y-.05,Z]),side.map(([x,Y,Z])=>[x,Y-.11,Z])])
    }
    const back=(u,t)=>{
      const x=2*u-1,v=2*t-1,s=bead(u)
      const recess=.014*s*Math.exp(-((t-.541)**2)/.003)
      return [centre+(half-tuck)*x,y-.034+t*height,z+.094+.08*t+.02*x**6+.032*v**6+.013*s+recess,.99-.19*s-22*recess]
    }
    const rows=row(32,t=>row(pleats*8,u=>back(u,t)))
    b.sheet(colour,rows)
    for(let j=1;j<pleats;j++){
      const [x,h,v]=back(j/pleats,.541)
      b.ball([x,h,v-.008],.008,welting,8)
    }
    const top=rows.at(-1)
    b.sheet(colour,[top,...[[.019,.021],[.024,.037],[.019,.06],[0,.069],[-height,.006]].map(([h,d])=>
      top.map(([x,Y,Z])=>[x,Y+h,Z+d]))])
    b.pipe(top,.0045,welting,7,48)
    for(const a of both){
      const side=rows.map(r=>r[a<0?0:r.length-1])
      b.sheet(colour,[side,side.map(([x,Y,Z])=>[x+a*.011,Y,Z+.036]),side.map(([x,Y])=>[x,Y,z+.291])])
      b.pipe(side,.004,welting)
    }
  }
}

export function screen(b,w,y,z,h,slope,split=false){
  function pane(y,z,h,slope){
    const at=(x,v)=>[x,y+v,z+slope*v]
    const path=[at(-w,0),at(w,0),...row(10,t=>at(w-.047+.047*Math.cos(pi*t/2),h-.047+.047*Math.sin(pi*t/2))),
      ...row(10,t=>at(-w+.047-.047*Math.sin(pi*t/2),h-.047+.047*Math.cos(pi*t/2)))]
    b.sheet(glass,[path,path.map(()=>at(0,h*.5))],true)
    b.pipe(path.slice(1).concat([path[0]]),.009,brass,9,72)
    b.bar(path[0],path[1],.009,brass)
    for(const k of both){
      const p=at(k*w,0)
      b.turn(p,[k,0,0],brass,[[-.023,.013],[.018,.016],[.024,.009],[.043,.008],[.043,0]])
      b.bar([p[0]+k*.036,y-.017,z-.016],[p[0]+k*.036,y+.017,z+.016],.004,gold)
    }
  }
  if(split){
    pane(y,z,.121,-1.21)
    pane(y+.137,z-.146,h-.137,.071)
  }else pane(y,z,h,slope)
  for(const k of both){
    b.bar([k*w,y-.134,z],[k*w,y+(split?.163:.046),z],.0076,brass)
    b.bar([k*w,y-.126,z],[k*w,y,.122+z],.005,brass)
    b.bar([k*w,y,z],[k*w,y,.128+z],.0045,brass)
  }
}

export function dash(group,b,w,top,z,driver,colour=oak,dial=true){
  const [x,y,seatZ]=driver
  b.box(0,top-.097,z-.015,w*2,.194,.03,colour)
  b.sheet(colour,row(80,t=>row(30,u=>[w*(2*u-1),top-.191+.189*t,z+.0006,
    .99+.075*Math.sin(165*t+2*u+.94*Math.cos(7*u-4*t))])))
  for(const h of [top,top-.193])b.bar([-w,h,z],[w,h,z],.005,ash)
  for(const k of both){
    for(const h of [top-.033,top-.16])screw(b,[k*(w-.016),h,z])
    const X=k*.155
    b.box(X,top-.101,z+.006,.096,.077,.011,patina)
    b.box(X,top-.101,z+.012,.084,.065,.002,iron)
    for(const a of both){
      screw(b,[X+a*.042,top-.133,z+.011])
      screw(b,[X+a*.042,top-.071,z+.011])
      const at=[X+a*.022,top-.1,z+.012]
      b.turn(at,axis.z,brass,[[0,.016],[.006,.016],[.01,.008],[.021,.005],[.026,0]],16)
      b.bar([at[0],at[1],at[2]+.023],[at[0]+.008,at[1]+.017,at[2]+.023],.004,steel)
      b.ball([at[0]+.008,at[1]+.017,at[2]+.023],.006,tar,9)
    }
  }
  for(const u of [-.102,0,.105]){
    b.bar([x+u,y-.156,seatZ-.621],[x+u,y-.095,seatZ-.525],.008,iron)
    const p=[x+u,y-.095,seatZ-.525]
    b.turn(p,[0,1,1],iron,[[0,.024],[.01,.025],[.012,0]],16)
    b.ring([p[0],p[1]+.008,p[2]+.008],[0,1,1],.016,.0017,rubber,16,6)
  }
  if(dial)return speedometer(group,[0,top-.104,z+.042])
}

// The bulb is carried beside the driver's right hand. On the Hupmobile
// the hose drops to the sill before turning up to the dash-mounted bell.
export function horn(b,root,route){
  b.pipe([root,...route],.008,patina,9,38)
  b.turn(root,axis.z,brass,[[-.194,.058],[-.162,.037],[-.097,.021],[-.054,.015],
    [-.039,.019],[-.029,.019],[-.024,.01],[.006,.01]],32)
  b.turn(root,axis.z,patina,[[-.193,.055],[-.162,.035],[-.097,.018],[-.055,.011],[-.055,0]],32)
  b.ring([root[0],root[1],root[2]-.194],axis.z,.057,.0027,gold)
  b.turn(route.at(-1),axis.z,rubber,[[-.018,.011],[0,.017],[.016,.033],[.036,.046],
    [.057,.048],[.078,.041],[.093,.025],[.1,0]])
  b.bar([root[0]-.092,root[1]-.072,root[2]],root,.006,brass)
}

export function levers(b,x,y,z,count=2){
  for(let j=0;j<count;j++){
    const X=x-.044*j,h=y+.384-j*.084
    b.turn([X,y,z],axis.y,iron,[[0,.022],[.014,.022],[.019,.011],[.039,.011]],14)
    b.pipe([[X,y,z],[X,y+.153,z+.003],[X,h,z+.098]],.007,steel)
    b.ball([X,h,z+.098],.019,iron)
    b.ring([X,h-.013,z+.098],axis.y,.014,.0017,brass,18)
  }
}

export function tailLight(b,x,y,z){
  const p=[x,y,z]
  b.bar([x,y-.076,z-.052],p,.009,iron)
  b.turn(p,axis.y,iron,[[-.061,0],[-.061,.038],[-.048,.043],[.053,.041],[.062,.032],[.07,.029],[.076,0]])
  b.turn(p,axis.z,brass,[[.02,.037],[.047,.037],[.051,.031],[.058,.03]])
  b.turn(p,axis.z,'#b32b1a',[[.056,.031],[.062,.029],[.068,.019],[.071,0]],28)
  b.ring([x,y,z+.056],axis.z,.032,.0021,gold)
}
